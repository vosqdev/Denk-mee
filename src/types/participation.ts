export type ProjectCategory =
  | 'Groen & Klimaat'
  | 'Mobiliteit'
  | 'Ontmoeting'
  | 'Energie'
  | 'Wonen & Werken';

export type ProjectPhase =
  | 'Verkenning'
  | 'Meedenken open'
  | 'Uitwerking'
  | 'Terugkoppeling';

export type ContributionStatus = 'Nieuw' | 'In behandeling' | 'Opgenomen';

export interface ProjectTimelineStep {
  label: string;
  period: string;
  completed: boolean;
  current?: boolean;
}

export interface ProjectInitiator {
  name: string;
  role: string;
  contactPerson: string;
  email: string;
  phone?: string;
  note: string;
}

export interface ProjectLocation {
  address: string;
  latitude: number;
  longitude: number;
}

export interface Project {
  id: string;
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
  location: ProjectLocation;
  initiator: ProjectInitiator;
  imageUrl?: string;
  imageAlt?: string;
  visualTheme: 'canal' | 'cycling' | 'warehouse' | 'solar' | 'civic';
  isLocalExample?: boolean;
  timeline: ProjectTimelineStep[];
}

export interface Contribution {
  id: string;
  projectId: string;
  authorLabel: string;
  topic: string;
  body: string;
  createdAt: string;
  votes: number;
  votedByUser?: boolean;
  status: ContributionStatus;
  isLocal?: boolean;
}

export interface DemoStoreState {
  projects: Project[];
  contributions: Contribution[];
}
