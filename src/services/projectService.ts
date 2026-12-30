import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  FIREBASE_DATABASE_ID,
  FIREBASE_PROJECT_ID,
  handleFirestoreError,
  isFirestoreOfflineOrUnavailable,
  OperationType,
} from '../firebase';
import { normalizeProjectCategory } from '../data/seedProjects';
import {
  Project,
  ProjectCategory,
  ProjectPhase,
  ProjectTimelineStep,
} from '../types/participation';

export interface NewProjectInput {
  title: string;
  neighborhood: string;
  municipality: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  closingDate: string;
  summary: string;
  description?: string;
  question: string;
  projectWebsiteUrl: string;
  address: string;
  latitude: number;
  longitude: number;
  initiatorName: string;
  initiatorRole: string;
  initiatorContactPerson: string;
  initiatorEmail: string;
  initiatorPhone: string;
  initiatorNote?: string;
  timeline: ProjectTimelineStep[];
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeDocId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
  const suffix = Date.now().toString(36);
  const id = `${base || 'project'}-${suffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return id.slice(0, 120);
}

function normalizeWebsiteUrl(raw: string): { url: string; label: string } {
  const trimmed = raw.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed || 'denkmee.com/voorbeelden/project'}`;
  const url = withProtocol.slice(0, 300);
  const label = url
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '')
    .slice(0, 160);
  return { url, label: label.length >= 3 ? label : 'denkmee.com' };
}

interface FirestoreProjectDoc {
  code: string;
  title: string;
  neighborhood: string;
  municipality: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  closingDate: string;
  summary: string;
  description: string;
  question: string;
  projectWebsiteUrl: string;
  projectWebsiteLabel: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  initiator: {
    name: string;
    role: string;
    contactPerson: string;
    email: string;
    phone?: string;
    note: string;
  };
  visualTheme: Project['visualTheme'];
  timeline: ProjectTimelineStep[];
  visibility: 'public';
  createdByUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function buildSanitizedEditableFields(
  input: NewProjectInput,
  fallbackTheme?: Project['visualTheme']
) {
  const title = clampString(input.title, 140);
  const neighborhood = clampString(input.neighborhood, 100);
  const municipality = clampString(input.municipality || 'Nederland', 100);
  const closingDate = clampString(input.closingDate || '30 juni 2026', 40);
  const summary = clampString(input.summary, 400);
  const rawDescription =
    input.description && input.description.trim().length >= 15
      ? input.description
      : summary;
  const description = clampString(rawDescription, 2000);
  const question = clampString(
    input.question ||
      'Welke aandachtspunten wilt u meegeven aan de initiatiefnemer van dit project?',
    300
  );
  const { url: projectWebsiteUrl, label: projectWebsiteLabel } =
    normalizeWebsiteUrl(input.projectWebsiteUrl);

  const address = clampString(
    input.address || `${neighborhood}, ${municipality}`,
    200
  );
  const latitude = Math.min(54.0, Math.max(50.0, input.latitude));
  const longitude = Math.min(7.5, Math.max(3.0, input.longitude));

  const initiatorName = clampString(input.initiatorName, 140);
  const initiatorRole = clampString(
    input.initiatorRole || 'Initiatiefnemer',
    120
  );
  const initiatorContactPerson = clampString(
    input.initiatorContactPerson || 'Contactpersoon project',
    120
  );
  const initiatorEmail = clampString(
    input.initiatorEmail || 'contact@initiatief-voorbeeld.nl',
    160
  );
  const initiatorPhone = clampString(input.initiatorPhone || '', 60);
  const defaultInitiatorNote = `Voor vragen of opmerkingen over ${title} kunt u rechtstreeks contact opnemen met ${initiatorName}.`;
  const initiatorNote = clampString(
    input.initiatorNote && input.initiatorNote.trim().length >= 5
      ? input.initiatorNote
      : defaultInitiatorNote,
    500
  );

  const sanitizedTimeline: ProjectTimelineStep[] = input.timeline
    .slice(0, 8)
    .map((step) => {
      const base: ProjectTimelineStep = {
        label: clampString(step.label || 'Projectstap', 120),
        period: clampString(step.period || '2026', 60),
        completed: Boolean(step.completed),
      };
      if (step.current) {
        base.current = true;
      }
      return base;
    });

  const visualTheme: Project['visualTheme'] =
    fallbackTheme ?? (input.category === 'Energie' ? 'solar' : 'civic');

  const initiatorPayload: FirestoreProjectDoc['initiator'] = {
    name: initiatorName,
    role: initiatorRole,
    contactPerson: initiatorContactPerson,
    email: initiatorEmail,
    note: initiatorNote,
    ...(initiatorPhone ? { phone: initiatorPhone } : {}),
  };

  return {
    title,
    neighborhood,
    municipality,
    category: input.category,
    phase: input.phase,
    closingDate,
    summary,
    description,
    question,
    projectWebsiteUrl,
    projectWebsiteLabel,
    location: {
      address,
      latitude,
      longitude,
    },
    initiator: initiatorPayload,
    visualTheme,
    timeline: sanitizedTimeline,
  };
}

export interface ProjectCategoryMigration {
  projectId: string;
  targetCategory: ProjectCategory;
}

export async function fetchPublishedProjectsWithMigrations(): Promise<{
  projects: Project[];
  migrations: ProjectCategoryMigration[];
}> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const migrations: ProjectCategoryMigration[] = [];
    const items = snapshot.docs.map((docSnap) => {
      const data = docSnap.data() as FirestoreProjectDoc;
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
      const rawCategory = data.category as string;
      const normalizedCategory = normalizeProjectCategory(rawCategory, {
        id: docSnap.id,
        title: data.title,
        neighborhood: data.neighborhood,
        municipality: data.municipality,
        location: data.location,
      });
      if (rawCategory !== normalizedCategory) {
        migrations.push({
          projectId: docSnap.id,
          targetCategory: normalizedCategory,
        });
      }
      const project: Project = {
        id: docSnap.id,
        code: data.code,
        title: data.title,
        neighborhood: data.neighborhood,
        municipality: data.municipality,
        category: normalizedCategory,
        phase: data.phase,
        closingDate: data.closingDate,
        summary: data.summary,
        description: data.description,
        question: data.question,
        projectWebsiteUrl: data.projectWebsiteUrl,
        projectWebsiteLabel: data.projectWebsiteLabel,
        location: data.location,
        initiator: data.initiator,
        visualTheme: data.visualTheme,
        timeline: data.timeline,
        isLocalExample: false,
      };
      return { project, createdAtMs };
    });

    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return {
      projects: items.map((entry) => entry.project),
      migrations,
    };
  } catch (error) {
    if (isFirestoreOfflineOrUnavailable(error)) {
      return { projects: [], migrations: [] };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedProjects(): Promise<Project[]> {
  const { projects } = await fetchPublishedProjectsWithMigrations();
  return projects;
}

export async function persistProjectCategoryUpdate(
  projectId: string,
  category: ProjectCategory
): Promise<void> {
  await updateDoc(doc(db, 'projects', projectId), {
    category,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchHiddenSeedIds(): Promise<string[]> {
  const path = 'catalogSettings/defaults';
  try {
    const snap = await getDoc(doc(db, 'catalogSettings', 'defaults'));
    if (!snap.exists()) {
      return [];
    }
    const data = snap.data() as { hiddenSeedIds?: unknown };
    if (!Array.isArray(data.hiddenSeedIds)) {
      return [];
    }
    return data.hiddenSeedIds.filter(
      (item): item is string => typeof item === 'string' && item.length > 0
    );
  } catch (error) {
    if (isFirestoreOfflineOrUnavailable(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

const FIRESTORE_WRITE_TIMEOUT_MS = 10000;

async function withFirestoreTimeout<T>(operation: Promise<T>): Promise<T> {
  let timeoutId: number | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(() => {
      reject(
        new Error(
          `Geen reactie van Firestore (project "${FIREBASE_PROJECT_ID}", database "${FIREBASE_DATABASE_ID}"). Controleer in de Firebase Console of deze database bestaat en de juiste database-ID gekoppeld is.`
        )
      );
    }, FIRESTORE_WRITE_TIMEOUT_MS);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
  }
}

export async function hideSeedProject(
  seedId: string,
  currentHiddenIds: string[],
  adminUid: string
): Promise<string[]> {
  const path = 'catalogSettings/defaults';
  const nextIds = Array.from(new Set([...currentHiddenIds, seedId])).slice(
    0,
    20
  );
  try {
    await withFirestoreTimeout(
      setDoc(doc(db, 'catalogSettings', 'defaults'), {
        hiddenSeedIds: nextIds,
        updatedByUid: adminUid,
        updatedAt: serverTimestamp(),
      })
    );
    return nextIds;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Geen reactie van Firestore')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createAdminProject(
  input: NewProjectInput,
  adminUid: string,
  sequenceNumber: number
): Promise<Project> {
  const projectId = sanitizeDocId(input.title);
  const path = `projects/${projectId}`;

  const code = `DM-2026-${String(sequenceNumber).padStart(2, '0')}`;
  const fields = buildSanitizedEditableFields(input);

  const payload = {
    code,
    ...fields,
    visibility: 'public' as const,
    createdByUid: adminUid,
    createdAt: serverTimestamp(),
  };

  try {
    await withFirestoreTimeout(setDoc(doc(db, 'projects', projectId), payload));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Geen reactie van Firestore')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: projectId,
    code,
    ...fields,
    isLocalExample: false,
  };
}

export async function updateAdminProject(
  existingProject: Project,
  input: NewProjectInput,
  isSavedInDb: boolean,
  adminUid: string
): Promise<Project> {
  const projectId = existingProject.id;
  const path = `projects/${projectId}`;
  const fields = buildSanitizedEditableFields(input, existingProject.visualTheme);

  if (isSavedInDb) {
    try {
      await withFirestoreTimeout(
        updateDoc(doc(db, 'projects', projectId), {
          ...fields,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.startsWith('Geen reactie van Firestore')
      ) {
        throw error;
      }
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    // Persist edited built-in example project directly into Firestore under its original ID
    const payload = {
      code: existingProject.code,
      ...fields,
      visibility: 'public' as const,
      createdByUid: adminUid,
      createdAt: serverTimestamp(),
    };
    try {
      await withFirestoreTimeout(
        setDoc(doc(db, 'projects', projectId), payload)
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.startsWith('Geen reactie van Firestore')
      ) {
        throw error;
      }
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  return {
    ...existingProject,
    ...fields,
    isLocalExample: false,
  };
}

export async function deleteAdminProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await withFirestoreTimeout(deleteDoc(doc(db, 'projects', projectId)));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Geen reactie van Firestore')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
