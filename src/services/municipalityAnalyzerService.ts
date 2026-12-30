import type { User } from 'firebase/auth';
import type { NewProjectInput } from './projectService';

export interface AnalyzedProjectCandidate extends NewProjectInput {
  developmentStage: 'In voorbereiding' | 'In ontwikkeling';
  statusReason: string;
}

export interface GroundedSource {
  url: string;
  title: string;
}

export interface MunicipalityAnalysisResult {
  queryPlace: string;
  resolvedMunicipality: string;
  analysisSummary: string;
  excludedNote: string;
  projects: AnalyzedProjectCandidate[];
  sources: GroundedSource[];
}

export async function analyzeMunicipalityProjects(
  place: string,
  user: User
): Promise<MunicipalityAnalysisResult> {
  const idToken = await user.getIdToken();
  const response = await fetch('/api/analyze-municipality', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ place: place.trim() }),
  });

  const data = (await response.json().catch(() => ({}))) as Partial<
    MunicipalityAnalysisResult & { error?: string }
  >;

  if (!response.ok) {
    throw new Error(
      data.error ||
        'De dorp- of stadanalyse kon niet worden uitgevoerd. Probeer het opnieuw.'
    );
  }

  return {
    queryPlace: data.queryPlace ?? place.trim(),
    resolvedMunicipality: data.resolvedMunicipality ?? place.trim(),
    analysisSummary: data.analysisSummary ?? '',
    excludedNote: data.excludedNote ?? '',
    projects: Array.isArray(data.projects) ? data.projects : [],
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
