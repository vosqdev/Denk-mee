import { FormEvent, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Compass,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
} from 'lucide-react';
import {
  analyzeMunicipalityProjects,
  type AnalyzedProjectCandidate,
  type MunicipalityAnalysisResult,
} from '../services/municipalityAnalyzerService';
import type { NewProjectInput } from '../services/projectService';
import type { Project } from '../types/participation';

interface MunicipalityAnalyzerPanelProps {
  user: User;
  existingProjects: Project[];
  onAddProjectsBatch: (inputs: NewProjectInput[]) => Promise<Project[]>;
  onOpenProject: (projectId: string) => void;
  onStartEditProject: (project: Project) => void;
}

const QUICK_PLACES = ['Elburg', 'Dronten', 'Harderwijk', 'Kampen', 'Zwolle'];

function normalizeTitleKey(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function MunicipalityAnalyzerPanel({
  user,
  existingProjects,
  onAddProjectsBatch,
  onOpenProject,
  onStartEditProject,
}: MunicipalityAnalyzerPanelProps) {
  const [placeQuery, setPlaceQuery] = useState('');
  const [autoAdd, setAutoAdd] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [addingAll, setAddingAll] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [result, setResult] = useState<MunicipalityAnalysisResult | null>(null);

  const existingByTitle = useMemo(() => {
    const map = new Map<string, Project>();
    for (const project of existingProjects) {
      map.set(normalizeTitleKey(project.title), project);
    }
    return map;
  }, [existingProjects]);

  const runAnalysisForPlace = async (targetPlace: string) => {
    const cleaned = targetPlace.trim();
    if (cleaned.length < 2) {
      setErrorMessage('Vul eerst een dorps-, stads- of gemeentenaam in.');
      return;
    }

    setAnalyzing(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const analysis = await analyzeMunicipalityProjects(cleaned, user);
      setResult(analysis);

      if (analysis.projects.length === 0) {
        setStatusMessage(
          `Geen kwalificerende nieuwbouwprojecten in voorbereiding of ontwikkeling gevonden voor ${analysis.resolvedMunicipality}.`
        );
        return;
      }

      if (autoAdd) {
        const freshCandidates = analysis.projects.filter(
          (candidate) => !existingByTitle.has(normalizeTitleKey(candidate.title))
        );

        if (freshCandidates.length > 0) {
          const created = await onAddProjectsBatch(freshCandidates);
          const skippedCount = analysis.projects.length - freshCandidates.length;
          setStatusMessage(
            skippedCount > 0
              ? `${created.length} nieuwe projecten automatisch toegevoegd aan DenkMee.com (${skippedCount} bestonden al).`
              : `${created.length} gevonden ${
                  created.length === 1 ? 'project is' : 'projecten zijn'
                } direct toegevoegd aan DenkMee.com en zichtbaar op de website.`
          );
        } else {
          setStatusMessage(
            'Alle gevonden projecten stonden al op DenkMee.com.'
          );
        }
      } else {
        setStatusMessage(
          `${analysis.projects.length} kwalificerende ${
            analysis.projects.length === 1 ? 'project' : 'projecten'
          } gevonden. Klik op "Toevoegen" om ze op DenkMee.com te plaatsen.`
        );
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'De analyse kon niet worden afgerond. Probeer het opnieuw.';
      setErrorMessage(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runAnalysisForPlace(placeQuery);
  };

  const handleAddSingle = async (candidate: AnalyzedProjectCandidate) => {
    const key = normalizeTitleKey(candidate.title);
    if (existingByTitle.has(key)) return;
    setAddingKey(key);
    setErrorMessage('');
    try {
      await onAddProjectsBatch([candidate]);
      setStatusMessage(
        `Project "${candidate.title}" is toegevoegd aan DenkMee.com.`
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Toevoegen van het project is mislukt.';
      setErrorMessage(msg);
    } finally {
      setAddingKey(null);
    }
  };

  const handleAddAllRemaining = async () => {
    if (!result) return;
    const remaining = result.projects.filter(
      (candidate) => !existingByTitle.has(normalizeTitleKey(candidate.title))
    );
    if (remaining.length === 0) return;

    setAddingAll(true);
    setErrorMessage('');
    try {
      const created = await onAddProjectsBatch(remaining);
      setStatusMessage(
        `${created.length} ${
          created.length === 1 ? 'project is' : 'projecten zijn'
        } toegevoegd aan DenkMee.com.`
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Toevoegen van de projecten is mislukt.';
      setErrorMessage(msg);
    } finally {
      setAddingAll(false);
    }
  };

  const remainingCount = result
    ? result.projects.filter(
        (candidate) => !existingByTitle.has(normalizeTitleKey(candidate.title))
      ).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-6 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
            <Compass className="w-4 h-4 shrink-0" />
            <span>Dorp- of stadanalyse · Nieuwbouwprojecten per gemeente</span>
          </p>
          <h3 className="text-lg font-bold text-[#0B1324]">
            Zoek nieuwbouwprojecten in voorbereiding of ontwikkeling
          </h3>
          <p className="text-sm leading-relaxed text-[#475569]">
            Vul een Nederlands dorp, stad of gemeente in. De analyse zoekt in
            actuele gemeentelijke en publieke bronnen uitsluitend naar
            nieuwbouwprojecten die{' '}
            <span className="font-semibold text-[#0B1324]">
              in voorbereiding of in ontwikkeling
            </span>{' '}
            zijn. Projecten die al in verkoop, in aanbouw of in realisatie zijn
            worden automatisch uitgesloten.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="municipality-place-input" className="sr-only">
                Dorp, stad of gemeente
              </label>
              <input
                id="municipality-place-input"
                type="text"
                maxLength={100}
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="Bijv. Elburg, Dronten, Harderwijk of Nunspeet..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gemeente analyseren...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyseer & zoek projecten</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#64748B] mr-1">Snelkeuze:</span>
              {QUICK_PLACES.map((city) => (
                <button
                  key={city}
                  type="button"
                  disabled={analyzing}
                  onClick={() => {
                    setPlaceQuery(city);
                    void runAnalysisForPlace(city);
                  }}
                  className="px-3 py-1 text-xs font-medium text-[#334155] bg-white border border-[#DCE5E4] hover:border-[#007A6E] hover:text-[#007A6E] rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  {city}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1324] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoAdd}
                onChange={(e) => setAutoAdd(e.target.checked)}
                className="w-4 h-4 rounded border-[#DCE5E4] accent-[#007A6E] cursor-pointer"
              />
              <span>
                Gevonden projecten direct toevoegen aan DenkMee.com
              </span>
            </label>
          </div>
        </form>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-[#991B1B]">
            {errorMessage}
          </p>
        )}

        {statusMessage && (
          <p role="status" className="text-xs font-semibold text-[#007A6E]">
            {statusMessage}
          </p>
        )}
      </div>

      {analyzing && (
        <div className="bg-white border border-[#E2ECEB] rounded-2xl p-8 text-center space-y-2">
          <Loader2 className="w-6 h-6 text-[#007A6E] animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#0B1324]">
            Bezig met analyseren van nieuwbouwprojecten in {placeQuery || 'de gemeente'}...
          </p>
          <p className="text-xs text-[#64748B]">
            We doorzoeken actuele gemeentelijke en projectbronnen en filteren
            projecten in verkoop of aanbouw direct uit.
          </p>
        </div>
      )}

      {!analyzing && result && (
        <div className="space-y-6">
          <div className="bg-[#0B1324] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-mono text-[#2DD4BF]">
                Resultaat · Gemeente {result.resolvedMunicipality} ·{' '}
                {result.projects.length} kwalificerende{' '}
                {result.projects.length === 1 ? 'project' : 'projecten'}
              </p>
              <p className="text-sm leading-relaxed text-[#E2E8F0]">
                {result.analysisSummary}
              </p>
              <p className="text-xs text-[#94A3B8]">{result.excludedNote}</p>
            </div>

            {remainingCount > 0 && (
              <button
                type="button"
                disabled={addingAll}
                onClick={() => void handleAddAllRemaining()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#007A6E] hover:bg-[#008F81] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {addingAll
                    ? 'Projecten toevoegen...'
                    : `Alle ${remainingCount} toevoegen aan DenkMee.com`}
                </span>
              </button>
            )}
          </div>

          {result.projects.length === 0 ? (
            <div className="bg-white border border-[#E2ECEB] rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0B1324]">
                Geen projecten in voorbereiding of ontwikkeling gevonden
              </p>
              <p className="text-xs text-[#64748B] max-w-lg mx-auto">
                Mogelijk zijn de actuele nieuwbouwprojecten in{' '}
                {result.resolvedMunicipality} al in verkoop of aanbouw, of zijn
                nieuwe plannen nog niet publiekelijk gepubliceerd.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {result.projects.map((candidate) => {
                const key = normalizeTitleKey(candidate.title);
                const savedProject = existingByTitle.get(key);
                const isAddingThis = addingKey === key;

                return (
                  <article
                    key={key}
                    className="bg-white border border-[#E2ECEB] rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <p className="text-xs text-[#64748B]">
                        <span className="font-semibold text-[#007A6E]">
                          {candidate.developmentStage}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{candidate.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{candidate.phase}</span>
                      </p>

                      <div>
                        <h4 className="text-base font-bold text-[#0B1324] tracking-tight">
                          {candidate.title}
                        </h4>
                        <p className="flex items-center gap-1.5 text-xs text-[#475569] mt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
                          <span>
                            {candidate.neighborhood}, {candidate.municipality}
                          </span>
                        </p>
                      </div>

                      <p className="text-sm leading-relaxed text-[#334155]">
                        {candidate.summary}
                      </p>

                      <div className="pt-2 border-t border-[#EDF3F2] space-y-1 text-xs text-[#475569]">
                        <p>
                          <span className="font-semibold text-[#0B1324]">
                            Fase-onderbouwing:
                          </span>{' '}
                          {candidate.statusReason}
                        </p>
                        <p>
                          <span className="font-semibold text-[#0B1324]">
                            Initiatiefnemer:
                          </span>{' '}
                          {candidate.initiatorName}
                        </p>
                        {candidate.projectWebsiteUrl && (
                          <a
                            href={candidate.projectWebsiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#007A6E] hover:text-[#006359] underline underline-offset-4 break-all pt-0.5"
                          >
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            <span>{candidate.projectWebsiteUrl}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EDF3F2] flex flex-wrap items-center justify-between gap-3">
                      {savedProject ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
                            <Check className="w-4 h-4" />
                            <span>Toegevoegd ({savedProject.code})</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenProject(savedProject.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#007A6E] border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg cursor-pointer"
                            >
                              <span>Projectkaart</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onStartEditProject(savedProject)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B1324] bg-white border border-[#DCE5E4] hover:border-[#0B1324] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Bewerken</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="text-xs text-[#64748B]">
                            Nog niet op DenkMee.com
                          </span>
                          <button
                            type="button"
                            disabled={isAddingThis || addingAll}
                            onClick={() => void handleAddSingle(candidate)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>
                              {isAddingThis ? 'Toevoegen...' : 'Toevoegen'}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {result.sources.length > 0 && (
            <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-5 space-y-2.5">
              <p className="text-xs font-semibold text-[#0B1324]">
                Geraadpleegde publieke bronnen
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {result.sources.map((source) => (
                  <li key={source.url} className="truncate">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#007A6E] hover:text-[#006359] underline underline-offset-4 max-w-full"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{source.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
