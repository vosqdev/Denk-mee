/**
 * Security Rules Specification Verification Suite (Dirty Dozen)
 * Verifies that all 12 adversarial payloads against /projects/{projectId}
 * and /admins/{adminId} are rejected with PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_PROJECT_BASE = {
  code: 'DM-2026-05',
  title: 'Vergroening Lindenplein',
  neighborhood: 'Bomenbuurt',
  municipality: 'Haarlem',
  category: 'Groen & Klimaat',
  phase: 'Meedenken open',
  closingDate: '30 juni 2026',
  summary: 'Vergroening van het plein met schaduwbomen en zitplekken.',
  description:
    'Uitgebreide vergroening van het Lindenplein met regenwateropvang en bankjes.',
  question: 'Waar ziet u het liefst extra schaduw en zitplekken?',
  projectWebsiteUrl: 'https://denkmee.com/voorbeelden/lindenplein',
  projectWebsiteLabel: 'denkmee.com/voorbeelden/lindenplein',
  location: {
    address: 'Lindenplein 1, Haarlem',
    latitude: 52.3935,
    longitude: 4.6428,
  },
  initiator: {
    name: 'Wijkstichting Bomenbuurt',
    role: 'Bewonersinitiatief',
    contactPerson: 'Lotte Hendriks',
    email: 'info@bomenbuurt-voorbeeld.nl',
    note: 'Neem voor vragen contact op met de wijkstichting.',
  },
  visualTheme: 'civic',
  timeline: [
    { label: 'Verkenning', period: 'Mei 2026', completed: true },
    { label: 'Meedenken', period: 'Jun 2026', completed: false, current: true },
  ],
  visibility: 'public',
  createdByUid: 'admin-uid-1',
};

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on /projects',
    operation: 'create',
    path: 'projects/p-1',
    auth: null,
    payload: VALID_PROJECT_BASE,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-admin authenticated create on /projects',
    operation: 'create',
    path: 'projects/p-2',
    auth: { uid: 'user-2', email: 'burger@example.com', email_verified: true },
    payload: { ...VALID_PROJECT_BASE, createdByUid: 'user-2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email spoofing with email_verified=false',
    operation: 'create',
    path: 'projects/p-3',
    auth: {
      uid: 'spoof-uid',
      email: 'vosqdevelopment@gmail.com',
      email_verified: false,
    },
    payload: { ...VALID_PROJECT_BASE, createdByUid: 'spoof-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection by admin',
    operation: 'create',
    path: 'projects/p-4',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: { ...VALID_PROJECT_BASE, isFeatured: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID poisoning with invalid characters',
    operation: 'create',
    path: 'projects/invalid$id!with*spaces',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: VALID_PROJECT_BASE,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized title string (>140 chars)',
    operation: 'create',
    path: 'projects/p-6',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: { ...VALID_PROJECT_BASE, title: 'A'.repeat(250) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Invalid out-of-bounds latitude',
    operation: 'create',
    path: 'projects/p-7',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: {
      ...VALID_PROJECT_BASE,
      location: { address: 'Test', latitude: 999, longitude: 5.1 },
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unbounded timeline array (>8 items)',
    operation: 'create',
    path: 'projects/p-8',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: {
      ...VALID_PROJECT_BASE,
      timeline: Array.from({ length: 9 }, (_, i) => ({
        label: `Stap ${i + 1}`,
        period: '2026',
        completed: false,
      })),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Identity spoofing via mismatched createdByUid',
    operation: 'create',
    path: 'projects/p-9',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: { ...VALID_PROJECT_BASE, createdByUid: 'someone-else' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: 'projects/p-10',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: { ...VALID_PROJECT_BASE, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Mutation of immutable createdByUid on update',
    operation: 'update',
    path: 'projects/p-11',
    auth: {
      uid: 'admin-uid-1',
      email: 'vosqdevelopment@gmail.com',
      email_verified: true,
    },
    payload: { createdByUid: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Privilege escalation attempt on /admins',
    operation: 'create',
    path: 'admins/user-2',
    auth: { uid: 'user-2', email: 'burger@example.com', email_verified: true },
    payload: { email: 'burger@example.com' },
    expected: 'PERMISSION_DENIED',
  },
];
