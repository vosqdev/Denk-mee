import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowRight, MapPin, Pencil, Search } from 'lucide-react';
import { Header } from './components/Header';
import { ProjectVisual } from './components/ProjectVisual';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ParticipationGuideSection } from './components/ParticipationGuideSection';
import {
  PricingSection,
  type PricingOptionName,
} from './components/PricingSection';
import { AdminDemoSection } from './components/AdminDemoSection';
import { ContactDraftSection } from './components/ContactDraftSection';
import {
  HERO_IMAGE,
  resolveProjectSketchImage,
  SEED_PROJECTS,
} from './data/seedProjects';
import {
  ADMIN_EMAIL,
  auth,
  isAuthorizedAdmin,
  signInAdminWithGoogle,
  signOutAdmin,
} from './firebase';
import {
  createAdminProject,
  deleteAdminProject,
  fetchHiddenSeedIds,
  fetchPublishedProjectsWithMigrations,
  hideSeedProject,
  type NewProjectInput,
  persistProjectCategoryUpdate,
  type ProjectCategoryMigration,
  updateAdminProject,
} from './services/projectService';
import { Project, ProjectCategory } from './types/participation';

const SEED_BY_ID = new Map(SEED_PROJECTS.map((project) => [project.id, project]));

const CATEGORY_FILTERS: Array<'Alle' | ProjectCategory> = [
  'Alle',
  'Groen & Klimaat',
  'Mobiliteit',
  'Energie',
  'Wonen & Werken',
];

export default function App() {
  const [firestoreProjects, setFirestoreProjects] = useState<Project[]>([]);
  const [pendingCategoryMigrations, setPendingCategoryMigrations] = useState<
    ProjectCategoryMigration[]
  >([]);
  const [hiddenSeedIds, setHiddenSeedIds] = useState<string[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null
  );
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    'Alle' | ProjectCategory
  >('Alle');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [selectedPricingOption, setSelectedPricingOption] =
    useState<PricingOptionName | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProjects() {
      try {
        const [{ projects: remote, migrations }, hiddenIds] = await Promise.all([
          fetchPublishedProjectsWithMigrations(),
          fetchHiddenSeedIds().catch(() => [] as string[]),
        ]);
        if (active) {
          const hydratedRemote = remote.map((project) => {
            const seed = SEED_BY_ID.get(project.id);
            const resolvedSketch = resolveProjectSketchImage(project);
            return {
              ...project,
              imageUrl:
                project.imageUrl ?? resolvedSketch.imageUrl ?? seed?.imageUrl,
              imageAlt:
                project.imageAlt ?? resolvedSketch.imageAlt ?? seed?.imageAlt,
            };
          });
          setFirestoreProjects(hydratedRemote);
          setPendingCategoryMigrations(migrations);
          setHiddenSeedIds(hiddenIds);
          setProjectsError('');
        }
      } catch (error) {
        if (active) {
          console.error(error);
          setProjectsError(
            'Extra beheerprojecten konden tijdelijk niet worden geladen; voorbeeldprojecten worden wel getoond.'
          );
        }
      } finally {
        if (active) {
          setLoadingProjects(false);
        }
      }
    }
    void loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const isAdmin = isAuthorizedAdmin(user);

  useEffect(() => {
    if (!isAdmin || pendingCategoryMigrations.length === 0) return;
    const toRun = pendingCategoryMigrations;
    setPendingCategoryMigrations([]);
    void Promise.allSettled(
      toRun.map((item) =>
        persistProjectCategoryUpdate(item.projectId, item.targetCategory)
      )
    );
  }, [isAdmin, pendingCategoryMigrations]);

  const savedProjectIds = useMemo(
    () => new Set(firestoreProjects.map((p) => p.id)),
    [firestoreProjects]
  );

  const hiddenSeedIdSet = useMemo(
    () => new Set(hiddenSeedIds),
    [hiddenSeedIds]
  );

  const allProjects = useMemo(() => {
    const visibleSeeds = SEED_PROJECTS.filter(
      (seed) => !savedProjectIds.has(seed.id) && !hiddenSeedIdSet.has(seed.id)
    );
    return [...firestoreProjects, ...visibleSeeds];
  }, [firestoreProjects, savedProjectIds, hiddenSeedIdSet]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'Alle' || project.category === selectedCategory;
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.neighborhood.toLowerCase().includes(q) ||
        project.initiator.name.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allProjects, selectedCategory, searchQuery]);

  const activeProject: Project | null = useMemo(
    () => allProjects.find((p) => p.id === activeProjectId) ?? null,
    [allProjects, activeProjectId]
  );

  const openProjectCount = useMemo(
    () => allProjects.filter((p) => p.phase === 'Meedenken open').length,
    [allProjects]
  );

  const categoryCount = useMemo(
    () => new Set(allProjects.map((p) => p.category)).size,
    [allProjects]
  );

  const handleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInAdminWithGoogle();
    } catch (error) {
      const msg =
        error instanceof Error && error.message.includes('popup-closed-by-user')
          ? 'Het inlogvenster is gesloten voordat u was ingelogd.'
          : 'Inloggen met Google is niet gelukt. Probeer het opnieuw.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signOutAdmin();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateProject = async (input: NewProjectInput) => {
    if (!user || !isAdmin) {
      throw new Error(
        `Alleen ${ADMIN_EMAIL} mag nieuwe projecten toevoegen.`
      );
    }
    setSavingProject(true);
    try {
      const created = await createAdminProject(
        input,
        user.uid,
        allProjects.length + 1
      );
      setFirestoreProjects((prev) => [created, ...prev]);
      setSelectedCategory('Alle');
    } finally {
      setSavingProject(false);
    }
  };

  const handleCreateProjectsBatch = async (
    inputs: NewProjectInput[]
  ): Promise<Project[]> => {
    if (!user || !isAdmin) {
      throw new Error(
        `Alleen ${ADMIN_EMAIL} mag nieuwe projecten toevoegen.`
      );
    }
    if (inputs.length === 0) return [];

    setSavingProject(true);
    const createdList: Project[] = [];
    let nextSeq = allProjects.length + 1;
    try {
      for (const input of inputs) {
        const created = await createAdminProject(input, user.uid, nextSeq);
        nextSeq += 1;
        createdList.push(created);
      }
      setFirestoreProjects((prev) => [...[...createdList].reverse(), ...prev]);
      setSelectedCategory('Alle');
      return createdList;
    } finally {
      setSavingProject(false);
    }
  };

  const handleStartEditProject = (project: Project) => {
    setActiveProjectId(null);
    setEditingProject(project);
    document
      .getElementById('beheer')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpdateProject = async (
    existingProject: Project,
    input: NewProjectInput
  ) => {
    if (!user || !isAdmin) {
      throw new Error(`Alleen ${ADMIN_EMAIL} mag projecten bewerken.`);
    }
    setSavingProject(true);
    try {
      const alreadyInDb = savedProjectIds.has(existingProject.id);
      const updated = await updateAdminProject(
        existingProject,
        input,
        alreadyInDb,
        user.uid
      );
      const seed = SEED_BY_ID.get(updated.id);
      const resolvedSketch = resolveProjectSketchImage(updated);
      const hydrated: Project = {
        ...updated,
        imageUrl: updated.imageUrl ?? resolvedSketch.imageUrl ?? seed?.imageUrl,
        imageAlt: updated.imageAlt ?? resolvedSketch.imageAlt ?? seed?.imageAlt,
      };

      setFirestoreProjects((prev) => {
        const exists = prev.some((item) => item.id === hydrated.id);
        if (exists) {
          return prev.map((item) => (item.id === hydrated.id ? hydrated : item));
        }
        return [hydrated, ...prev];
      });
      setEditingProject(null);
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user || !isAdmin) {
      throw new Error(`Alleen ${ADMIN_EMAIL} mag projecten verwijderen.`);
    }
    setDeletingProjectId(projectId);
    try {
      if (savedProjectIds.has(projectId)) {
        await deleteAdminProject(projectId);
        setFirestoreProjects((prev) => prev.filter((p) => p.id !== projectId));
      }
      if (SEED_BY_ID.has(projectId)) {
        const nextHidden = await hideSeedProject(
          projectId,
          hiddenSeedIds,
          user.uid
        );
        setHiddenSeedIds(nextHidden);
      }
      if (activeProjectId === projectId) {
        setActiveProjectId(null);
      }
      if (editingProject?.id === projectId) {
        setEditingProject(null);
      }
    } finally {
      setDeletingProjectId(null);
    }
  };

  const scrollToProjects = () => {
    document
      .getElementById('projecten')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToContact = () => {
    document
      .getElementById('contact')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToAdmin = () => {
    document
      .getElementById('beheer')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPricingOption = (option: PricingOptionName) => {
    setSelectedPricingOption(option);
    scrollToContact();
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      <Header
        onJumpToContact={scrollToContact}
        onJumpToAdmin={scrollToAdmin}
        isAdmin={isAdmin}
      />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="pt-14 pb-14 sm:pt-20 sm:pb-18 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-1 space-y-7">
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#007A6E]">
                    DenkMee.com · het platform
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B1324] leading-[1.1] [text-wrap:balance]">
                    Samen bouwen aan plannen voor de buurt
                  </h1>
                  <p className="text-base sm:text-[17px] leading-relaxed text-[#475569] max-w-xl">
                    Denkmee brengt lokale plannen voor groen, fietsroutes,
                    wonen &amp; werken en energie overzichtelijk samen. Bewoners
                    kunnen vanuit lokale initiatieven laagdrempelig, meedenken en
                    bijdragen met hun inbreng.
                  </p>
                  <p className="text-[15px] sm:text-base font-medium leading-relaxed text-[#0F172A] max-w-xl">
                    Denk mee een platform waar participatie in uw straat, buurt en
                    wijk zichtbaar worden.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={scrollToProjects}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-full transition-colors whitespace-nowrap cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
                  >
                    <span>Bekijk open projecten</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#hoe-werkt-het"
                    className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-[#0B1324] hover:text-[#007A6E] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#007A6E] transition-colors whitespace-nowrap"
                  >
                    Hoe werkt het?
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full rounded-3xl overflow-hidden border border-[#E2ECEB] bg-[#EEF5F4] shadow-[0_20px_50px_-24px_rgba(11,19,36,0.18)]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE.src}
                      alt={HERO_IMAGE.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full min-h-[280px] object-cover"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[280px] flex items-center justify-center p-8 text-sm text-[#475569]">
                      Illustratie buurtparticipatie — DenkMee.com
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width overview strip below hero */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E2ECEB] border border-[#E2ECEB] rounded-2xl overflow-hidden">
              <div className="bg-[#F7FAFA] px-6 py-4">
                <p className="text-xs text-[#64748B]">Zichtbare projecten</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1324]">
                  {allProjects.length}
                </p>
              </div>
              <div className="bg-[#F7FAFA] px-6 py-4">
                <p className="text-xs text-[#64748B]">Nu open voor reacties</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#007A6E]">
                  {openProjectCount}
                </p>
              </div>
              <div className="bg-[#F7FAFA] px-6 py-4">
                <p className="text-xs text-[#64748B]">Thema&apos;s in beeld</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1324]">
                  {categoryCount}
                </p>
              </div>
              <div className="bg-[#F7FAFA] px-6 py-4">
                <p className="text-xs text-[#64748B]">Locaties op de kaart</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1324]">
                  {allProjects.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Projects Explorer */}
        <section
          id="projecten"
          className="py-18 sm:py-22 border-t border-[#E8EFEF] bg-[#F7FAFA]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#007A6E]">
                  Projectkaarten · Straat, buurt en wijk
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1324] [text-wrap:balance]">
                  Waar gaat het meedenken over?
                </h2>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="project-search" className="sr-only">
                  Zoek op project, buurt of initiatiefnemer
                </label>
                <input
                  id="project-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Zoek op project, buurt of initiatief..."
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                />
              </div>
            </div>

            {projectsError && (
              <p role="status" className="text-xs text-[#475569]">
                {projectsError}
              </p>
            )}

            {/* Interactive category filter buttons */}
            <div
              role="group"
              aria-label="Filter op thema"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORY_FILTERS.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E] ${
                      active
                        ? 'bg-[#0B1324] text-white'
                        : 'bg-white text-[#475569] border border-[#E2ECEB] hover:border-[#007A6E] hover:text-[#0B1324]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {loadingProjects && allProjects.length === 0 ? (
              <div className="py-12 text-center border border-[#E2ECEB] rounded-2xl bg-white">
                <p className="text-sm text-[#475569]">Projecten laden...</p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="py-12 text-center border border-[#E2ECEB] rounded-2xl bg-white space-y-3">
                <p className="text-sm text-[#334155]">
                  Geen projecten gevonden voor deze selectie.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Alle');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#007A6E] border border-[#DCE5E4] bg-white hover:bg-[#F2F7F6] rounded-xl cursor-pointer"
                >
                  Toon alle projecten
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map((project, idx) => {
                  const isLead =
                    idx === 0 && selectedCategory === 'Alle' && !searchQuery;
                  return (
                    <article
                      key={project.id}
                      className={`group bg-white border border-[#E2ECEB] rounded-2xl overflow-hidden flex flex-col transition-all hover:border-[#007A6E]/50 shadow-[0_12px_36px_-18px_rgba(11,19,36,0.08)] ${
                        isLead ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
                      }`}
                    >
                      <div className={isLead ? 'md:col-span-6' : ''}>
                        <ProjectVisual
                          project={project}
                          className={
                            isLead ? 'aspect-[4/3] md:h-full' : 'aspect-[4/3]'
                          }
                        />
                      </div>

                      <div
                        className={`p-6 flex flex-col justify-between gap-5 ${
                          isLead ? 'md:col-span-6 md:p-8' : ''
                        }`}
                      >
                        <div className="space-y-3">
                          <p className="text-xs text-[#64748B]">
                            <span className="font-mono font-medium text-[#007A6E]">
                              {project.code}
                            </span>
                            <span aria-hidden="true"> · </span>
                            <span>{project.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span
                              className={
                                project.phase === 'Meedenken open'
                                  ? 'font-semibold text-[#007A6E]'
                                  : 'font-semibold text-[#0B1324]'
                              }
                            >
                              {project.phase}
                            </span>
                          </p>

                          <h3
                            className={`font-bold text-[#0B1324] tracking-tight ${
                              isLead ? 'text-xl sm:text-2xl' : 'text-lg'
                            }`}
                          >
                            {project.title}
                          </h3>

                          <p className="text-sm leading-relaxed text-[#475569]">
                            {project.summary}
                          </p>

                          <div className="pt-1 space-y-1 text-xs text-[#475569]">
                            <p className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
                              <span className="truncate">
                                {project.location.address}
                              </span>
                            </p>
                            <p className="truncate">
                              Initiatiefnemer:{' '}
                              <span className="font-semibold text-[#0B1324]">
                                {project.initiator.name}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#EDF3F2] flex items-center justify-between gap-4">
                          <span className="text-xs font-mono tabular-nums text-[#64748B]">
                            Reageren t/m {project.closingDate}
                          </span>
                          <div className="flex items-center gap-3 shrink-0">
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleStartEditProject(project)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#0B1324] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A6E]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Bewerken</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setActiveProjectId(project.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007A6E] hover:text-[#006359] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A6E]"
                            >
                              <span>Open projectkaart</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* What is participation — Omgevingswet video, 6 steps, and citizen rights */}
        <ParticipationGuideSection onJumpToProjects={scrollToProjects} />

        {/* Pricing / Tarieven — 3 DenkMee.com options */}
        <PricingSection onSelectOption={handleSelectPricingOption} />

        {/* Admin-only project management (vosqdevelopment@gmail.com) */}
        <AdminDemoSection
          authReady={authReady}
          user={user}
          isAdmin={isAdmin}
          authBusy={authBusy}
          authError={authError}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          projects={allProjects}
          savedProjectIds={savedProjectIds}
          savingProject={savingProject}
          deletingProjectId={deletingProjectId}
          editingProject={editingProject}
          onStartEditProject={handleStartEditProject}
          onCancelEditProject={() => setEditingProject(null)}
          onCreateProject={handleCreateProject}
          onCreateProjectsBatch={handleCreateProjectsBatch}
          onUpdateProject={handleUpdateProject}
          onDeleteProject={handleDeleteProject}
          onOpenProject={(id) => setActiveProjectId(id)}
        />

        {/* Signature split contact card */}
        <ContactDraftSection selectedOption={selectedPricingOption} />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E8EFEF] bg-[#F7FAFA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-display text-base font-bold text-[#0B1324]">
              DenkMee.com
            </p>
            <p className="text-xs leading-relaxed text-[#475569]">
              DenkMee.com is bedacht door{' '}
              <span className="font-semibold text-[#0B1324]">
                VOVON development uit Elburg
              </span>
              . Een participatieplatform waar initiatieven in straat, buurt en
              wijk zichtbaar worden gemaakt.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475569] shrink-0">
            <a href="#projecten" className="hover:text-[#007A6E]">
              Projecten
            </a>
            <a href="#participatie" className="hover:text-[#007A6E]">
              Participatie
            </a>
            <a href="#hoe-werkt-het" className="hover:text-[#007A6E]">
              Hoe werkt het
            </a>
            <a href="#beheer" className="hover:text-[#007A6E]">
              Beheer
            </a>
            <a href="#contact" className="hover:text-[#007A6E]">
              Contact
            </a>
          </div>
        </div>
      </footer>

      {activeProject && (
        <ProjectDetailModal
          project={activeProject}
          onClose={() => setActiveProjectId(null)}
          isAdmin={isAdmin}
          onEditProject={handleStartEditProject}
        />
      )}
    </div>
  );
}
