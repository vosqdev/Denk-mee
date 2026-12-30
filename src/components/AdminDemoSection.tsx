import { FormEvent, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Compass,
  ExternalLink,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';
import {
  buildOpenStreetMapEmbedUrl,
  DUTCH_LOCATION_PRESETS,
} from '../data/seedProjects';
import { NewProjectInput } from '../services/projectService';
import {
  Project,
  ProjectCategory,
  ProjectPhase,
  ProjectTimelineStep,
} from '../types/participation';
import { MunicipalityAnalyzerPanel } from './MunicipalityAnalyzerPanel';

interface AdminDemoSectionProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  projects: Project[];
  savedProjectIds: Set<string>;
  savingProject: boolean;
  deletingProjectId: string | null;
  editingProject: Project | null;
  onStartEditProject: (project: Project) => void;
  onCancelEditProject: () => void;
  onCreateProject: (input: NewProjectInput) => Promise<void>;
  onCreateProjectsBatch: (inputs: NewProjectInput[]) => Promise<Project[]>;
  onUpdateProject: (
    existingProject: Project,
    input: NewProjectInput
  ) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onOpenProject: (projectId: string) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'Groen & Klimaat',
  'Mobiliteit',
  'Ontmoeting',
  'Energie',
  'Wonen & Werken',
];

const PHASES: ProjectPhase[] = [
  'Verkenning',
  'Meedenken open',
  'Uitwerking',
  'Terugkoppeling',
];

const DEFAULT_TIMELINE: ProjectTimelineStep[] = [
  { label: 'Verkenning & wijkwandeling', period: 'Mei 2026', completed: true },
  {
    label: 'Meedenken & reacties ophalen',
    period: 'Jun 2026',
    completed: false,
    current: true,
  },
  { label: 'Terugkoppeling & vervolg', period: 'Jul 2026', completed: false },
];

export function AdminDemoSection({
  authReady,
  user,
  isAdmin,
  authBusy,
  authError,
  onSignIn,
  onSignOut,
  projects,
  savedProjectIds,
  savingProject,
  deletingProjectId,
  editingProject,
  onStartEditProject,
  onCancelEditProject,
  onCreateProject,
  onCreateProjectsBatch,
  onUpdateProject,
  onDeleteProject,
  onOpenProject,
}: AdminDemoSectionProps) {
  const [activeTab, setActiveTab] = useState<'form' | 'projects' | 'analyze'>(
    'projects'
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [overviewFeedback, setOverviewFeedback] = useState('');
  const [overviewError, setOverviewError] = useState('');

  const defaultPreset = DUTCH_LOCATION_PRESETS[4];
  const [title, setTitle] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [municipality, setMunicipality] = useState('Voorbeeldgemeente Waterland');
  const [category, setCategory] = useState<ProjectCategory>('Groen & Klimaat');
  const [phase, setPhase] = useState<ProjectPhase>('Meedenken open');
  const [closingDate, setClosingDate] = useState('30 juni 2026');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [question, setQuestion] = useState('');
  const [projectWebsiteUrl, setProjectWebsiteUrl] = useState(
    'https://denkmee.com/voorbeelden/nieuw-buurtplan'
  );
  const [address, setAddress] = useState(defaultPreset.address);
  const [latitude, setLatitude] = useState(String(defaultPreset.latitude));
  const [longitude, setLongitude] = useState(String(defaultPreset.longitude));
  const [initiatorName, setInitiatorName] = useState('');
  const [initiatorRole, setInitiatorRole] = useState(
    'Bewonersinitiatief / gemeente'
  );
  const [initiatorContactPerson, setInitiatorContactPerson] = useState('');
  const [initiatorEmail, setInitiatorEmail] = useState('');
  const [initiatorPhone, setInitiatorPhone] = useState('');
  const [initiatorNote, setInitiatorNote] = useState('');
  const [timeline, setTimeline] =
    useState<ProjectTimelineStep[]>(DEFAULT_TIMELINE);

  const [formError, setFormError] = useState('');
  const [formFeedback, setFormFeedback] = useState('');

  const resetFormToEmpty = () => {
    setTitle('');
    setNeighborhood('');
    setMunicipality('Voorbeeldgemeente Waterland');
    setCategory('Groen & Klimaat');
    setPhase('Meedenken open');
    setClosingDate('30 juni 2026');
    setSummary('');
    setDescription('');
    setQuestion('');
    setProjectWebsiteUrl('https://denkmee.com/voorbeelden/nieuw-buurtplan');
    setAddress(defaultPreset.address);
    setLatitude(String(defaultPreset.latitude));
    setLongitude(String(defaultPreset.longitude));
    setInitiatorName('');
    setInitiatorRole('Bewonersinitiatief / gemeente');
    setInitiatorContactPerson('');
    setInitiatorEmail('');
    setInitiatorPhone('');
    setInitiatorNote('');
    setTimeline(DEFAULT_TIMELINE);
    setFormError('');
  };

  useEffect(() => {
    if (!editingProject) return;
    setActiveTab('form');
    setTitle(editingProject.title);
    setNeighborhood(editingProject.neighborhood);
    setMunicipality(editingProject.municipality);
    setCategory(editingProject.category);
    setPhase(editingProject.phase);
    setClosingDate(editingProject.closingDate);
    setSummary(editingProject.summary);
    setDescription(editingProject.description);
    setQuestion(editingProject.question);
    setProjectWebsiteUrl(editingProject.projectWebsiteUrl);
    setAddress(editingProject.location.address);
    setLatitude(String(editingProject.location.latitude));
    setLongitude(String(editingProject.location.longitude));
    setInitiatorName(editingProject.initiator.name);
    setInitiatorRole(editingProject.initiator.role);
    setInitiatorContactPerson(editingProject.initiator.contactPerson);
    setInitiatorEmail(editingProject.initiator.email);
    setInitiatorPhone(editingProject.initiator.phone ?? '');
    setInitiatorNote(editingProject.initiator.note);
    setTimeline(
      editingProject.timeline.length > 0
        ? editingProject.timeline.map((s) => ({ ...s }))
        : DEFAULT_TIMELINE
    );
    setFormError('');
    setFormFeedback('');
  }, [editingProject]);

  const parsedLat = Number.parseFloat(latitude);
  const parsedLon = Number.parseFloat(longitude);
  const hasValidCoords =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLon) &&
    parsedLat >= 50.0 &&
    parsedLat <= 54.0 &&
    parsedLon >= 3.0 &&
    parsedLon <= 7.5;

  const handleApplyPreset = (presetIndex: number) => {
    const preset = DUTCH_LOCATION_PRESETS[presetIndex];
    if (!preset) return;
    setAddress(preset.address);
    setLatitude(String(preset.latitude));
    setLongitude(String(preset.longitude));
  };

  const handleUpdateTimelineStep = (
    index: number,
    patch: Partial<ProjectTimelineStep>
  ) => {
    setTimeline((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, ...patch } : step))
    );
  };

  const handleSetTimelineStatus = (
    index: number,
    status: 'completed' | 'current' | 'planned'
  ) => {
    setTimeline((prev) =>
      prev.map((step, idx) => {
        if (idx !== index) {
          if (status === 'current' && step.current) {
            return { label: step.label, period: step.period, completed: step.completed };
          }
          return step;
        }
        if (status === 'completed') {
          return { label: step.label, period: step.period, completed: true };
        }
        if (status === 'current') {
          return {
            label: step.label,
            period: step.period,
            completed: false,
            current: true,
          };
        }
        return { label: step.label, period: step.period, completed: false };
      })
    );
  };

  const handleAddTimelineStep = () => {
    if (timeline.length >= 8) return;
    setTimeline((prev) => [
      ...prev,
      { label: 'Nieuwe mijlpaal', period: '2026', completed: false },
    ]);
  };

  const handleRemoveTimelineStep = (index: number) => {
    if (timeline.length <= 1) return;
    setTimeline((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCancelEdit = () => {
    onCancelEditProject();
    resetFormToEmpty();
    setFormFeedback('');
  };

  const handleSwitchToNewProject = () => {
    if (editingProject) {
      onCancelEditProject();
    }
    resetFormToEmpty();
    setFormFeedback('');
    setActiveTab('form');
  };

  const handleSubmitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;

    if (title.trim().length < 4 || neighborhood.trim().length < 2) {
      setFormError(
        'Vul minimaal een projecttitel (4+ tekens) en wijknaam in.'
      );
      return;
    }
    if (summary.trim().length < 15) {
      setFormError('Geef een korte samenvatting van minimaal 15 tekens.');
      return;
    }
    if (initiatorName.trim().length < 2) {
      setFormError(
        'Vul de naam van de initiatiefnemer in zodat bewoners weten waar ze vragen kunnen stellen.'
      );
      return;
    }
    if (!hasValidCoords) {
      setFormError(
        'Vul geldige Nederlandse coördinaten in (of kies een locatievoorbeeld voor OpenStreetMap).'
      );
      return;
    }

    const cleanedTimeline = timeline
      .filter((s) => s.label.trim().length > 0)
      .slice(0, 8);
    if (cleanedTimeline.length === 0) {
      setFormError('Voeg minimaal één tijdlijnstap met een naam toe.');
      return;
    }

    const payload: NewProjectInput = {
      title: title.trim(),
      neighborhood: neighborhood.trim(),
      municipality: municipality.trim() || 'Voorbeeldgemeente Waterland',
      category,
      phase,
      closingDate: closingDate.trim() || '30 juni 2026',
      summary: summary.trim(),
      description:
        description.trim().length >= 15 ? description.trim() : summary.trim(),
      question:
        question.trim() ||
        'Welke wensen of aandachtspunten wilt u meegeven aan de initiatiefnemer?',
      projectWebsiteUrl: projectWebsiteUrl.trim(),
      address: address.trim() || `${neighborhood.trim()} (locatie)`,
      latitude: parsedLat,
      longitude: parsedLon,
      initiatorName: initiatorName.trim(),
      initiatorRole: initiatorRole.trim() || 'Initiatiefnemer',
      initiatorContactPerson:
        initiatorContactPerson.trim() || 'Projectcontact initiatiefnemer',
      initiatorEmail:
        initiatorEmail.trim() || 'contact@initiatief-voorbeeld.nl',
      initiatorPhone: initiatorPhone.trim(),
      initiatorNote: initiatorNote.trim() || undefined,
      timeline: cleanedTimeline,
    };

    setFormError('');
    setFormFeedback('');
    setOverviewFeedback('');
    setOverviewError('');

    try {
      if (editingProject) {
        const updatedTitle = payload.title;
        await onUpdateProject(editingProject, payload);
        resetFormToEmpty();
        setActiveTab('projects');
        setOverviewFeedback(
          `Project "${updatedTitle}" is bijgewerkt en direct zichtbaar op DenkMee.com.`
        );
      } else {
        await onCreateProject(payload);
        resetFormToEmpty();
        setFormFeedback(
          'Nieuw project inclusief projectkaart en OpenStreetMap-locatie opgeslagen en direct zichtbaar voor alle bezoekers.'
        );
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Opslaan mislukt. Controleer of u bent ingelogd als beheerder.';
      setFormError(msg);
    }
  };

  const handleConfirmDelete = async (project: Project) => {
    setOverviewError('');
    setOverviewFeedback('');
    try {
      await onDeleteProject(project.id);
      setConfirmDeleteId(null);
      setOverviewFeedback(`Project "${project.title}" is verwijderd.`);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Verwijderen is mislukt. Probeer het opnieuw.';
      setOverviewError(msg);
    }
  };

  return (
    <section
      id="beheer"
      className="py-16 sm:py-20 border-t border-[#E8EFEF] bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#007A6E]">
              Beheeromgeving · Websitebeheerder
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1324] [text-wrap:balance]">
              Projecten toevoegen, bewerken en verwijderen
            </h2>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              Uitsluitend de websitebeheerder (
              <span className="font-mono text-xs text-[#0B1324]">
                {ADMIN_EMAIL}
              </span>
              ) heeft toegang om projecten met projectkaart,
              OpenStreetMap-locatie, tijdlijn en initiatiefnemer op DenkMee.com
              toe te voegen, te wijzigen of te verwijderen.
            </p>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="text-xs text-[#475569] font-mono">
                {user.email}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0B1324] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Uitloggen</span>
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-6 text-sm text-[#475569]">
            Beheerstatus controleren...
          </div>
        ) : !user ? (
          <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#007A6E]">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Beveiligd beheergedeelte</span>
              </p>
              <h3 className="text-lg font-bold text-[#0B1324]">
                Log in als beheerder om projecten te beheren
              </h3>
              <p className="text-sm leading-relaxed text-[#475569]">
                Bezoekers kunnen alle projecten en projectkaarten vrij bekijken.
                Het toevoegen, bewerken en verwijderen van projecten is
                exclusief voorbehouden aan{' '}
                <span className="font-mono text-xs text-[#0B1324]">
                  {ADMIN_EMAIL}
                </span>
                .
              </p>
              {authError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#991B1B] pt-1"
                >
                  {authError}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void onSignIn()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {authBusy ? 'Bezig met inloggen...' : 'Inloggen als beheerder'}
              </span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#991B1B]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Geen beheerdersrechten</span>
              </p>
              <h3 className="text-lg font-bold text-[#0B1324]">
                Dit account mag geen projecten beheren
              </h3>
              <p className="text-sm leading-relaxed text-[#334155]">
                U bent ingelogd met{' '}
                <span className="font-mono text-xs font-medium text-[#0B1324]">
                  {user.email ?? 'onbekend e-mailadres'}
                </span>
                . Alleen de beheerder{' '}
                <span className="font-mono text-xs font-medium text-[#0B1324]">
                  {ADMIN_EMAIL}
                </span>{' '}
                kan projecten op DenkMee.com toevoegen, bewerken of verwijderen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onSignIn()}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                Ander account kiezen
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onSignOut()}
                className="px-4 py-2 text-sm font-medium text-[#0B1324] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                Uitloggen
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EFEF] pb-4">
              <div
                role="tablist"
                aria-label="Beheeronderdelen"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2F7F6] rounded-xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'projects'}
                  onClick={() => setActiveTab('projects')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'projects'
                      ? 'bg-white text-[#0B1324] shadow-xs'
                      : 'text-[#475569] hover:text-[#0B1324]'
                  }`}
                >
                  Projectenoverzicht ({projects.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'analyze'}
                  onClick={() => setActiveTab('analyze')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'analyze'
                      ? 'bg-white text-[#0B1324] shadow-xs'
                      : 'text-[#475569] hover:text-[#0B1324]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Dorp / stad analyse</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'form' && !editingProject}
                  onClick={handleSwitchToNewProject}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'form' && !editingProject
                      ? 'bg-white text-[#0B1324] shadow-xs'
                      : 'text-[#475569] hover:text-[#0B1324]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nieuw project toevoegen</span>
                </button>
                {editingProject && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'form' && Boolean(editingProject)}
                    onClick={() => setActiveTab('form')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'form'
                        ? 'bg-[#0B1324] text-white shadow-xs'
                        : 'text-[#007A6E] hover:text-[#0B1324]'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Bewerken: {editingProject.code}</span>
                  </button>
                )}
              </div>

              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Beheerder geverifieerd · {ADMIN_EMAIL}</span>
              </p>
            </div>

            {activeTab === 'form' ? (
              <div className="space-y-4">
                {editingProject && (
                  <div className="bg-[#0B1324] text-white rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-mono text-[#2DD4BF]">
                        Project bewerken · {editingProject.code}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">
                        {editingProject.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Bewerken annuleren</span>
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleSubmitForm(e)}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  noValidate
                >
                  <div className="lg:col-span-8 bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-6 space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-[#0B1324]">
                        01. Basisgegevens project
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="new-proj-title"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Projecttitel *
                          </label>
                          <input
                            id="new-proj-title"
                            type="text"
                            required
                            maxLength={140}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Bijv. Vergroening Lindenplein"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-neighborhood"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Straat, buurt of wijk *
                          </label>
                          <input
                            id="new-proj-neighborhood"
                            type="text"
                            required
                            maxLength={100}
                            value={neighborhood}
                            onChange={(e) => setNeighborhood(e.target.value)}
                            placeholder="Bijv. Bomenbuurt"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div>
                          <label
                            htmlFor="new-proj-municipality"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Gemeente
                          </label>
                          <input
                            id="new-proj-municipality"
                            type="text"
                            maxLength={100}
                            value={municipality}
                            onChange={(e) => setMunicipality(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-category"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Thema
                          </label>
                          <select
                            id="new-proj-category"
                            value={category}
                            onChange={(e) =>
                              setCategory(e.target.value as ProjectCategory)
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          >
                            {CATEGORIES.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-phase"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Fase
                          </label>
                          <select
                            id="new-proj-phase"
                            value={phase}
                            onChange={(e) =>
                              setPhase(e.target.value as ProjectPhase)
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          >
                            {PHASES.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-closing"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Reageren t/m
                          </label>
                          <input
                            id="new-proj-closing"
                            type="text"
                            maxLength={40}
                            value={closingDate}
                            onChange={(e) => setClosingDate(e.target.value)}
                            placeholder="30 juni 2026"
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="new-proj-website"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Link naar projectwebsite
                        </label>
                        <input
                          id="new-proj-website"
                          type="url"
                          maxLength={300}
                          value={projectWebsiteUrl}
                          onChange={(e) => setProjectWebsiteUrl(e.target.value)}
                          placeholder="https://voorbeeldproject.nl"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-proj-summary"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Korte samenvatting (projectkaart) *
                        </label>
                        <textarea
                          id="new-proj-summary"
                          rows={2}
                          required
                          maxLength={400}
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          placeholder="Waar gaat dit plan over en wat betekent het voor de buurt?"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-proj-description"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Uitgebreide projectbeschrijving (projectkaart, optioneel)
                        </label>
                        <textarea
                          id="new-proj-description"
                          rows={3}
                          maxLength={2000}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Laat leeg om de korte samenvatting ook op de projectkaart te gebruiken."
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-proj-question"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Centrale participatievraag (optioneel)
                        </label>
                        <input
                          id="new-proj-question"
                          type="text"
                          maxLength={300}
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="Bijv. Welke speeltoestellen en groenstroken passen het best op het plein?"
                          className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                        />
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#E2ECEB] space-y-4">
                      <h3 className="text-sm font-semibold text-[#0B1324]">
                        02. Initiatiefnemer (voor vragen en opmerkingen)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="new-proj-initiator"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Naam initiatiefnemer *
                          </label>
                          <input
                            id="new-proj-initiator"
                            type="text"
                            required
                            maxLength={140}
                            value={initiatorName}
                            onChange={(e) => setInitiatorName(e.target.value)}
                            placeholder="Bijv. Wijkstichting Bomenbuurt"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-initiator-role"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Type organisatie
                          </label>
                          <input
                            id="new-proj-initiator-role"
                            type="text"
                            maxLength={120}
                            value={initiatorRole}
                            onChange={(e) => setInitiatorRole(e.target.value)}
                            placeholder="Bijv. Bewonersinitiatief / gemeente"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-contact-person"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Contactpersoon
                          </label>
                          <input
                            id="new-proj-contact-person"
                            type="text"
                            maxLength={120}
                            value={initiatorContactPerson}
                            onChange={(e) =>
                              setInitiatorContactPerson(e.target.value)
                            }
                            placeholder="Bijv. Lotte Hendriks"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-initiator-email"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Contact e-mailadres
                          </label>
                          <input
                            id="new-proj-initiator-email"
                            type="email"
                            maxLength={160}
                            value={initiatorEmail}
                            onChange={(e) => setInitiatorEmail(e.target.value)}
                            placeholder="info@initiatief-voorbeeld.nl"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-initiator-phone"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Telefoonnummer (optioneel)
                          </label>
                          <input
                            id="new-proj-initiator-phone"
                            type="text"
                            maxLength={60}
                            value={initiatorPhone}
                            onChange={(e) => setInitiatorPhone(e.target.value)}
                            placeholder="023 – 000 00 00"
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-proj-initiator-note"
                            className="block text-xs font-semibold text-[#334155] mb-1"
                          >
                            Toelichting contact initiatiefnemer (optioneel)
                          </label>
                          <input
                            id="new-proj-initiator-note"
                            type="text"
                            maxLength={500}
                            value={initiatorNote}
                            onChange={(e) => setInitiatorNote(e.target.value)}
                            placeholder="Voor vragen of opmerkingen kunt u terecht bij..."
                            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#E2ECEB] space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#0B1324]">
                          03. Tijdlijn ({timeline.length} mijlpalen)
                        </h3>
                        {timeline.length < 8 && (
                          <button
                            type="button"
                            onClick={handleAddTimelineStep}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#007A6E] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Stap toevoegen</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {timeline.map((step, index) => {
                          const currentStatus: 'completed' | 'current' | 'planned' =
                            step.current
                              ? 'current'
                              : step.completed
                              ? 'completed'
                              : 'planned';

                          return (
                            <div
                              key={index}
                              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white border border-[#E2ECEB] rounded-xl p-2.5"
                            >
                              <div className="sm:col-span-5">
                                <input
                                  aria-label={`Tijdlijn stap ${index + 1} naam`}
                                  type="text"
                                  maxLength={120}
                                  value={step.label}
                                  onChange={(e) =>
                                    handleUpdateTimelineStep(index, {
                                      label: e.target.value,
                                    })
                                  }
                                  placeholder="Naam van de stap"
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#FAFDFD] border border-[#DCE5E4] rounded-lg text-[#0F172A]"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <input
                                  aria-label={`Tijdlijn stap ${index + 1} periode`}
                                  type="text"
                                  maxLength={60}
                                  value={step.period}
                                  onChange={(e) =>
                                    handleUpdateTimelineStep(index, {
                                      period: e.target.value,
                                    })
                                  }
                                  placeholder="Periode"
                                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAFDFD] border border-[#DCE5E4] rounded-lg text-[#475569]"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <select
                                  aria-label={`Tijdlijn stap ${index + 1} status`}
                                  value={currentStatus}
                                  onChange={(e) =>
                                    handleSetTimelineStatus(
                                      index,
                                      e.target.value as
                                        | 'completed'
                                        | 'current'
                                        | 'planned'
                                    )
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#FAFDFD] border border-[#DCE5E4] rounded-lg text-[#0F172A]"
                                >
                                  <option value="completed">Afgerond</option>
                                  <option value="current">Huidige stap</option>
                                  <option value="planned">Gepland</option>
                                </select>
                              </div>
                              <div className="sm:col-span-1 flex justify-end">
                                {timeline.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveTimelineStep(index)
                                    }
                                    aria-label={`Verwijder tijdlijnstap ${index + 1}`}
                                    className="inline-flex items-center justify-center p-1.5 text-[#64748B] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[#991B1B]"
                      >
                        {formError}
                      </p>
                    )}

                    {formFeedback && (
                      <p
                        role="status"
                        className="text-xs font-semibold text-[#007A6E]"
                      >
                        {formFeedback}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={savingProject}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {savingProject
                            ? 'Opslaan...'
                            : editingProject
                            ? 'Wijzigingen opslaan'
                            : 'Project met projectkaart toevoegen'}
                        </span>
                      </button>

                      {editingProject && (
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-4 py-2.5 text-sm font-medium text-[#0B1324] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-xl transition-colors cursor-pointer"
                        >
                          Annuleren
                        </button>
                      )}

                      <span className="text-xs text-[#64748B]">
                        Wordt veilig opgeslagen in Firestore
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-4 bg-white border border-[#E2ECEB] rounded-2xl overflow-hidden space-y-4 p-5">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>04. Locatie op OpenStreetMap</span>
                      </p>
                      <p className="text-xs text-[#475569]">
                        Kies een Nederlandse locatie of vul eigen adres en
                        coördinaten in voor de projectkaart.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="location-preset"
                        className="block text-xs font-semibold text-[#334155] mb-1"
                      >
                        Snelkeuze Nederlandse locatie
                      </label>
                      <select
                        id="location-preset"
                        defaultValue="4"
                        onChange={(e) =>
                          handleApplyPreset(Number(e.target.value))
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F7FAFA] border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
                      >
                        {DUTCH_LOCATION_PRESETS.map((preset, index) => (
                          <option key={preset.label} value={index}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="new-proj-address"
                        className="block text-xs font-semibold text-[#334155] mb-1"
                      >
                        Adres of plekomschrijving
                      </label>
                      <input
                        id="new-proj-address"
                        type="text"
                        maxLength={200}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="new-proj-lat"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Breedtegraad (lat)
                        </label>
                        <input
                          id="new-proj-lat"
                          type="text"
                          value={latitude}
                          onChange={(e) => setLatitude(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="new-proj-lon"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          Lengtegraad (lon)
                        </label>
                        <input
                          id="new-proj-lon"
                          type="text"
                          value={longitude}
                          onChange={(e) => setLongitude(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="border border-[#E2ECEB] rounded-xl overflow-hidden bg-[#EEF5F4]">
                      {hasValidCoords ? (
                        <iframe
                          title="Voorbeeld OpenStreetMap locatie"
                          src={buildOpenStreetMapEmbedUrl(parsedLat, parsedLon)}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-52 border-0"
                        />
                      ) : (
                        <div className="h-52 flex items-center justify-center p-4 text-center text-xs text-[#475569]">
                          Vul geldige Nederlandse coördinaten in om het
                          kaartvoorbeeld te laden.
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            ) : activeTab === 'analyze' ? (
              <MunicipalityAnalyzerPanel
                user={user}
                existingProjects={projects}
                onAddProjectsBatch={onCreateProjectsBatch}
                onOpenProject={onOpenProject}
                onStartEditProject={onStartEditProject}
              />
            ) : (
              <div className="space-y-4">
                {overviewFeedback && (
                  <p
                    role="status"
                    className="text-xs font-semibold text-[#007A6E]"
                  >
                    {overviewFeedback}
                  </p>
                )}
                {overviewError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#991B1B]"
                  >
                    {overviewError}
                  </p>
                )}

                {projects.length === 0 ? (
                  <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-8 text-center space-y-3">
                    <p className="text-sm text-[#475569]">
                      Er staan momenteel geen projecten op DenkMee.com.
                    </p>
                    <button
                      type="button"
                      onClick={handleSwitchToNewProject}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Eerste project toevoegen</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-[#E2ECEB] rounded-2xl">
                    <table className="w-full text-left border-collapse min-w-[740px]">
                      <thead>
                        <tr className="bg-[#F7FAFA] border-b border-[#E2ECEB] text-xs font-semibold text-[#475569]">
                          <th className="py-3.5 px-4">Code & project</th>
                          <th className="py-3.5 px-4">Initiatiefnemer</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Fase</th>
                          <th className="py-3.5 px-4 text-right">Acties</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8EFEF] text-sm">
                        {projects.map((project) => {
                          const isSavedInDb = savedProjectIds.has(project.id);
                          const isConfirming = confirmDeleteId === project.id;
                          const isDeleting = deletingProjectId === project.id;

                          return (
                            <tr
                              key={project.id}
                              className="hover:bg-[#FAFDFD] align-top"
                            >
                              <td className="py-3.5 px-4">
                                <p className="text-xs font-mono tabular-nums text-[#007A6E]">
                                  {project.code}
                                </p>
                                <p className="font-semibold text-[#0B1324] mt-0.5">
                                  {project.title}
                                </p>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                  {project.neighborhood}, {project.municipality}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[#334155]">
                                <p className="font-medium text-[#0B1324]">
                                  {project.initiator.name}
                                </p>
                                <p className="text-[#64748B] mt-0.5">
                                  {project.initiator.email}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[#334155] whitespace-nowrap">
                                {isSavedInDb ? 'Opgeslagen' : 'Voorbeeld'}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[#334155] whitespace-nowrap">
                                {project.phase}
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                {isConfirming ? (
                                  <div className="inline-flex items-center gap-2">
                                    <span className="text-xs font-medium text-[#991B1B]">
                                      Verwijderen?
                                    </span>
                                    <button
                                      type="button"
                                      disabled={isDeleting}
                                      onClick={() =>
                                        void handleConfirmDelete(project)
                                      }
                                      className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                                    >
                                      {isDeleting ? 'Bezig...' : 'Ja, verwijder'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isDeleting}
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2.5 py-1.5 text-xs font-medium text-[#334155] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors cursor-pointer"
                                    >
                                      Annuleren
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onOpenProject(project.id)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#007A6E] border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors cursor-pointer"
                                    >
                                      <span>Projectkaart</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteId(null);
                                        onStartEditProject(project);
                                      }}
                                      aria-label={`Bewerk project ${project.title}`}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B1324] bg-white border border-[#DCE5E4] hover:border-[#0B1324] hover:bg-[#F7FAFA] rounded-lg transition-colors cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Bewerken</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteId(project.id)
                                      }
                                      aria-label={`Verwijder project ${project.title}`}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#991B1B] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Verwijderen</span>
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
