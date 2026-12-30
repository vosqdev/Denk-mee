import heroNeighborhoodImg from '../assets/images/hero_dutch_neighborhood_1798626722026.jpg';
import groeneKadeImg from '../assets/images/project_groene_kade_1798626724658.jpg';
import fietsrouteImg from '../assets/images/project_fietsroute_spoorzone_1798626723150.jpg';
import buurthuisImg from '../assets/images/project_buurthuis_loods_1798626725310.jpg';
import {
  Contribution,
  DemoStoreState,
  Project,
} from '../types/participation';

export const HERO_IMAGE = {
  src: heroNeighborhoodImg,
  alt: 'Illustratie van een Nederlandse grachtenbuurt waar bewoners op een houten bank gezamenlijk plannen voor de openbare ruimte bekijken',
};

export const RIETWEG_SKETCH_IMAGE = {
  src: '/assets/aistudio/Scherm_afbeelding_2026-12-30_om_10.23.02_8f079ffd.png',
  alt: 'Luchtfoto en projectschets van ontwikkellocatie De Rietweg',
};

export const ZEEWOLDE_SKETCH_IMAGE = {
  src: '/assets/aistudio/ossenkampweg_eindbeeld_3bf9c45f_3bf9c45f.png',
  alt: 'Inspiratiebeeld en projectschets Ossenkampweg in Zeewolde',
};

export const DE_REDE_SKETCH_IMAGE = {
  src: '/assets/aistudio/Scherm_afbeelding_2026-12-30_om_22.11.35_5f9c8e22.png',
  alt: 'Inspiratiebeeld en projectschets The Entree — De Rede 76-78 in Dronten',
};

function buildProjectHaystack(project: {
  id?: string;
  title?: string;
  neighborhood?: string;
  municipality?: string;
  location?: { address?: string };
}): string {
  return [
    project.id ?? '',
    project.title ?? '',
    project.neighborhood ?? '',
    project.municipality ?? '',
    project.location?.address ?? '',
  ]
    .join(' ')
    .toLowerCase();
}

export function resolveProjectSketchImage(project: {
  id?: string;
  title?: string;
  neighborhood?: string;
  municipality?: string;
  location?: { address?: string };
  imageUrl?: string;
  imageAlt?: string;
}): { imageUrl?: string; imageAlt?: string } {
  if (project.imageUrl) {
    return { imageUrl: project.imageUrl, imageAlt: project.imageAlt };
  }

  const haystack = buildProjectHaystack(project);

  if (
    haystack.includes('de rede') ||
    haystack.includes('the entree') ||
    haystack.includes('rede 76')
  ) {
    return {
      imageUrl: DE_REDE_SKETCH_IMAGE.src,
      imageAlt: DE_REDE_SKETCH_IMAGE.alt,
    };
  }

  if (haystack.includes('rietweg')) {
    return {
      imageUrl: RIETWEG_SKETCH_IMAGE.src,
      imageAlt: RIETWEG_SKETCH_IMAGE.alt,
    };
  }

  if (haystack.includes('zeewolde') || haystack.includes('ossenkampweg')) {
    return {
      imageUrl: ZEEWOLDE_SKETCH_IMAGE.src,
      imageAlt: ZEEWOLDE_SKETCH_IMAGE.alt,
    };
  }

  return {};
}

export function isDrontenProject(project: {
  id?: string;
  title?: string;
  neighborhood?: string;
  municipality?: string;
  location?: { address?: string };
}): boolean {
  const haystack = buildProjectHaystack(project);
  return haystack.includes('dronten');
}

export function normalizeProjectCategory(
  rawCategory: string | undefined,
  project: {
    id?: string;
    title?: string;
    neighborhood?: string;
    municipality?: string;
    location?: { address?: string };
  }
): Project['category'] {
  const haystack = buildProjectHaystack(project);
  const isDeRede =
    haystack.includes('de rede') ||
    haystack.includes('the entree') ||
    haystack.includes('rede 76');

  if (!isDeRede && isDrontenProject(project) && rawCategory === 'Ontmoeting') {
    return 'Energie';
  }
  if (
    rawCategory === 'Groen & Klimaat' ||
    rawCategory === 'Mobiliteit' ||
    rawCategory === 'Energie' ||
    rawCategory === 'Wonen & Werken'
  ) {
    return rawCategory;
  }
  if (!isDeRede && isDrontenProject(project)) {
    return 'Energie';
  }
  return 'Wonen & Werken';
}

const STORAGE_KEY = 'denkmee_prototype_store_v1';

export const DUTCH_LOCATION_PRESETS = [
  {
    label: 'Utrecht — Oudegracht / Oost',
    address: 'Oosterkade 14, Utrecht (voorbeeldlocatie)',
    latitude: 52.0837,
    longitude: 5.1255,
  },
  {
    label: 'Amersfoort — Spoorzone',
    address: 'Spoorlaan 28, Amersfoort (voorbeeldlocatie)',
    latitude: 52.1536,
    longitude: 5.3748,
  },
  {
    label: 'Deventer — Havenkwartier',
    address: 'Scheepvaartstraat 7, Deventer (voorbeeldlocatie)',
    latitude: 52.2485,
    longitude: 6.1712,
  },
  {
    label: 'Zwolle — Sportpark Noord',
    address: 'Noorderveldlaan 10, Zwolle (voorbeeldlocatie)',
    latitude: 52.5262,
    longitude: 6.0914,
  },
  {
    label: 'Haarlem — Bomenbuurt',
    address: 'Lindenplein 1, Haarlem (voorbeeldlocatie)',
    latitude: 52.3935,
    longitude: 4.6428,
  },
  {
    label: 'Dronten — Centrum / Rietweg',
    address: 'Rietweg 3, Dronten (voorbeeldlocatie)',
    latitude: 52.5245,
    longitude: 5.7169,
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'groene-kade-oost',
    code: 'DM-2026-01',
    title: 'Herinrichting Groene Kade Oost',
    neighborhood: 'Oosterkade',
    municipality: 'Voorbeeldgemeente Waterland',
    category: 'Groen & Klimaat',
    phase: 'Meedenken open',
    closingDate: '18 mei 2026',
    summary:
      'Meer schaduw, regenwateropvang en rustige zitplekken langs 650 meter kademuur zonder doorgaand sluipverkeer.',
    description:
      'De kademuur aan de oostzijde is aan vernieuwing toe. Dit fictieve voorbeeldproject onderzoekt hoe we de straat tegelijk klimaatbestendig kunnen inrichten met wadi-plantvakken, klinkerbestrating en toegankelijke ontmoetingsplekken voor alle leeftijden.',
    question:
      'Waar op de kade hebben extra zitplekken, schaduwbomen of fietsparkeervakken volgens u de meeste waarde?',
    projectWebsiteUrl: 'https://denkmee.com/voorbeelden/groene-kade-oost',
    projectWebsiteLabel: 'denkmee.com/voorbeelden/groene-kade-oost',
    location: {
      address: 'Oosterkade 14–48, Oosterkade (voorbeeldlocatie)',
      latitude: 52.0837,
      longitude: 5.1255,
    },
    initiator: {
      name: 'Gemeente Waterland — Team Openbare Ruimte',
      role: 'Gemeentelijk projectteam (fictief voorbeeld)',
      contactPerson: 'Sanne van Dijk (Omgevingsmanager)',
      email: 'groenekade@voorbeeldgemeente.nl',
      phone: '030 – 000 01 01 (voorbeeld)',
      note: 'Heeft u een inhoudelijke vraag over het ontwerp, de planning of de bereikbaarheid tijdens de werkzaamheden? Neem dan rechtstreeks contact op met de initiatiefnemer.',
    },
    imageUrl: groeneKadeImg,
    imageAlt:
      'Voorbeeldbeeld van een vergroende Nederlandse kade met regentuinen, klinkerpaden en houten banken langs het water',
    visualTheme: 'canal',
    timeline: [
      { label: 'Wijkwandeling & inventarisatie', period: 'Feb 2026', completed: true },
      { label: 'Ideeën verzamelen', period: 'Mrt – Mei 2026', completed: false, current: true },
      { label: 'Voorlopig ontwerp toetsen', period: 'Jun 2026', completed: false },
      { label: 'Terugkoppeling aan bewoners', period: 'Jul 2026', completed: false },
    ],
  },
  {
    id: 'fietsroute-spoorzone',
    code: 'DM-2026-02',
    title: 'Veilige fietsroute Spoorzone-Zuid',
    neighborhood: 'Spoorwijk',
    municipality: 'Voorbeeldgemeente Waterland',
    category: 'Mobiliteit',
    phase: 'Meedenken open',
    closingDate: '2 juni 2026',
    summary:
      'Een vrijliggende doorfietsverbinding met overzichtelijke oversteken langs het spoor richting het station.',
    description:
      'Dagelijks rijden scholieren en forenzen over smalle parallelwegen langs het spoor. In dit fictieve voorstel verkennen we bredere rode asfaltstroken, betere verlichting en veilige aansluitingen bij drie wijkkruispunten.',
    question:
      'Welke oversteek of bocht langs het spoor ervaart u nu als onoverzichtelijk of te smal?',
    projectWebsiteUrl: 'https://denkmee.com/voorbeelden/fietsroute-spoorzone',
    projectWebsiteLabel: 'denkmee.com/voorbeelden/fietsroute-spoorzone',
    location: {
      address: 'Spoorlaan / Stationspassage, Spoorwijk (voorbeeldlocatie)',
      latitude: 52.1536,
      longitude: 5.3748,
    },
    initiator: {
      name: 'Samenwerkingsverband Fiets & Regio Midden',
      role: 'Regionaal mobiliteitsinitiatief (fictief voorbeeld)',
      contactPerson: 'Bram Vermeer (Projectleider Mobiliteit)',
      email: 'spoorzonefiets@voorbeeldregio.nl',
      phone: '033 – 000 02 02 (voorbeeld)',
      note: 'Voor vragen over verkeersveiligheid, kruispuntvarianten of omleidingsroutes kunt u terecht bij het projectteam van de initiatiefnemer.',
    },
    imageUrl: fietsrouteImg,
    imageAlt:
      'Voorbeeldbeeld van een brede rode fietsroute met berkenbomen en houten geluidsscherm langs het spoor',
    visualTheme: 'cycling',
    timeline: [
      { label: 'Knelpuntenanalyse', period: 'Jan 2026', completed: true },
      { label: 'Bewonersreacties', period: 'Apr – Jun 2026', completed: false, current: true },
      { label: 'Variantenkeuze', period: 'Aug 2026', completed: false },
    ],
  },
  {
    id: 'buurthuis-de-loods',
    code: 'DM-2026-03',
    title: 'Programmering Buurthuis De Loods',
    neighborhood: 'Havenkwartier',
    municipality: 'Voorbeeldgemeente Waterland',
    category: 'Wonen & Werken',
    phase: 'Uitwerking',
    closingDate: '25 mei 2026',
    summary:
      'Invulling van de vernieuwde buurtwerkplaats, leestafel en avondprogrammering voor bewonersinitiatieven.',
    description:
      'De voormalige havenloods wordt verbouwd tot open huiskamer voor de wijk. Bewoners denken in dit fictieve traject mee over openingstijden, gedeelde werktafels, reparatie-avonden en betaalbaar gebruik door lokale clubs.',
    question:
      'Welke activiteiten of voorzieningen mogen in De Loods absoluut niet ontbreken?',
    projectWebsiteUrl: 'https://denkmee.com/voorbeelden/buurthuis-de-loods',
    projectWebsiteLabel: 'denkmee.com/voorbeelden/buurthuis-de-loods',
    location: {
      address: 'Scheepvaartstraat 7, Havenkwartier (voorbeeldlocatie)',
      latitude: 52.2485,
      longitude: 6.1712,
    },
    initiator: {
      name: 'Stichting Buurthuis De Loods',
      role: 'Bewonersinitiatief & wijkstichting (fictief voorbeeld)',
      contactPerson: 'Fatima El-Amrani (Coördinator Programmering)',
      email: 'bestuur@deloods-voorbeeld.nl',
      phone: '0570 – 000 03 03 (voorbeeld)',
      note: 'Wilt u een activiteit organiseren, vrijwilliger worden of heeft u een opmerking over de ruimte? Neem direct contact op met Stichting Buurthuis De Loods.',
    },
    imageUrl: buurthuisImg,
    imageAlt:
      'Voorbeeldbeeld van een gerenoveerde bakstenen loods ingericht als licht buurthuis met lange eiken tafels en maquettes',
    visualTheme: 'warehouse',
    timeline: [
      { label: 'Eerste wensenronde', period: 'Feb 2026', completed: true },
      { label: 'Concept-programma', period: 'Apr – Mei 2026', completed: false, current: true },
      { label: 'Opening en proefkwartaal', period: 'Sep 2026', completed: false },
    ],
  },
  {
    id: 'zonnedak-sportpark-noord',
    code: 'DM-2026-04',
    title: 'Coöperatief zonnedak Sportpark Noord',
    neighborhood: 'Noorderveld',
    municipality: 'Voorbeeldgemeente Waterland',
    category: 'Energie',
    phase: 'Verkenning',
    closingDate: '12 juni 2026',
    summary:
      'Samen met sportverenigingen en omwonenden lokaal stroom opwekken op de daken van de sporthal en kleedkamers.',
    description:
      'De daken van Sportpark Noord bieden ruimte voor circa 420 zonnepanelen. Dit fictieve verkenningsproject brengt in beeld hoe buurtbewoners met een kleine inleg kunnen deelnemen en hoe opbrengsten terugvloeien naar jeugdsport en verduurzaming.',
    question:
      'Onder welke voorwaarden zou u als buurtbewoner of vereniging willen meedoen aan een lokaal zonnedak?',
    projectWebsiteUrl: 'https://denkmee.com/voorbeelden/zonnedak-sportpark-noord',
    projectWebsiteLabel: 'denkmee.com/voorbeelden/zonnedak-sportpark-noord',
    location: {
      address: 'Noorderveldlaan 10, Noorderveld (voorbeeldlocatie)',
      latitude: 52.5262,
      longitude: 6.0914,
    },
    initiator: {
      name: 'Energiecoöperatie Noorderveld i.o.',
      role: 'Lokale energiecoöperatie & sportverenigingen (fictief voorbeeld)',
      contactPerson: 'Joost Bakker (Werkgroep Zonnedak)',
      email: 'info@noorderveld-energie-voorbeeld.nl',
      phone: '038 – 000 04 04 (voorbeeld)',
      note: 'Vragen over deelname, rendement of dakconstructie? Stel ze rechtstreeks aan de initiatiefnemer van het zonnedak.',
    },
    visualTheme: 'solar',
    timeline: [
      { label: 'Dakscan en haalbaarheid', period: 'Mrt 2026', completed: true },
      { label: 'Interessepeiling buurt', period: 'Mei – Jun 2026', completed: false, current: true },
      { label: 'Oprichting werkgroep', period: 'Sep 2026', completed: false },
    ],
  },
];

export const SEED_CONTRIBUTIONS: Contribution[] = [
  {
    id: 'contrib-1',
    projectId: 'groene-kade-oost',
    authorLabel: 'Bewoner Oosterkade (voorbeeld)',
    topic: 'Zitplekken & toegankelijkheid',
    body: 'Graag bankjes met armleuningen en voldoende opstelruimte voor een rollator of kinderwagen bij de middelste brug, in de schaduw van de bestaande lindes.',
    createdAt: '2026-04-12',
    votes: 19,
    status: 'Opgenomen',
  },
  {
    id: 'contrib-2',
    projectId: 'groene-kade-oost',
    authorLabel: 'Fietsende buurtgenoot (voorbeeld)',
    topic: 'Fietsparkeren',
    body: 'Cluster fietsparkeerbeugels bij de zijstraten in plaats van midden op het smalle wandelpad langs het water, zodat het zicht op de gracht open blijft.',
    createdAt: '2026-04-15',
    votes: 14,
    status: 'In behandeling',
  },
  {
    id: 'contrib-3',
    projectId: 'fietsroute-spoorzone',
    authorLabel: 'Ouder basisschool De Brug (voorbeeld)',
    topic: 'Oversteek Spoorlaan',
    body: 'Tussen 08:10 en 08:35 ontstaan opstoppingen bij de oversteek naar het tunneltje. Een bredere wachtruimte en duidelijke voorrangstekens helpen enorm.',
    createdAt: '2026-04-18',
    votes: 27,
    status: 'Opgenomen',
  },
  {
    id: 'contrib-4',
    projectId: 'buurthuis-de-loods',
    authorLabel: 'Vrijwilliger Repair Café (voorbeeld)',
    topic: 'Werkplaats & gereedschap',
    body: 'Een afsluitbare gereedschapskast en twee stevige werkbanken maken het mogelijk om elke tweede zaterdag een vrij toegankelijk Repair Café te draaien.',
    createdAt: '2026-04-20',
    votes: 22,
    status: 'Opgenomen',
  },
  {
    id: 'contrib-5',
    projectId: 'zonnedak-sportpark-noord',
    authorLabel: 'Lid hockeyclub Noord (voorbeeld)',
    topic: 'Deelname drempel',
    body: 'Houd de minimale instap laag (bijvoorbeeld vanaf 1 paneeldeel) zodat ook huurders zonder eigen dak eenvoudig kunnen meedoen.',
    createdAt: '2026-04-21',
    votes: 16,
    status: 'Nieuw',
  },
];

function hydrateProject(raw: Partial<Project>, index: number): Project {
  const seedMatch = SEED_PROJECTS.find((p) => p.id === raw.id);
  if (seedMatch) {
    return {
      ...seedMatch,
      ...raw,
      code: raw.code ?? seedMatch.code,
      projectWebsiteUrl: raw.projectWebsiteUrl ?? seedMatch.projectWebsiteUrl,
      projectWebsiteLabel:
        raw.projectWebsiteLabel ?? seedMatch.projectWebsiteLabel,
      location: raw.location ?? seedMatch.location,
      initiator: raw.initiator ?? seedMatch.initiator,
      imageUrl: seedMatch.imageUrl,
      imageAlt: seedMatch.imageAlt,
    };
  }

  const preset = DUTCH_LOCATION_PRESETS[index % DUTCH_LOCATION_PRESETS.length];
  return {
    id: raw.id ?? `local-${index}`,
    code: raw.code ?? `DM-2026-${String(index + 10).padStart(2, '0')}`,
    title: raw.title ?? 'Lokaal voorbeeldproject',
    neighborhood: raw.neighborhood ?? 'Buurt',
    municipality: raw.municipality ?? 'Voorbeeldgemeente Waterland',
    category: raw.category ?? 'Groen & Klimaat',
    phase: raw.phase ?? 'Meedenken open',
    closingDate: raw.closingDate ?? '30 juni 2026',
    summary: raw.summary ?? '',
    description: raw.description ?? raw.summary ?? '',
    question:
      raw.question ??
      'Welke aandachtspunten wilt u meegeven voor dit lokale initiatief?',
    projectWebsiteUrl:
      raw.projectWebsiteUrl ?? 'https://denkmee.com/voorbeelden/lokaal-project',
    projectWebsiteLabel:
      raw.projectWebsiteLabel ?? 'denkmee.com/voorbeelden/lokaal-project',
    location: raw.location ?? {
      address: `${raw.neighborhood ?? 'Centrum'} (voorbeeldlocatie)`,
      latitude: preset.latitude,
      longitude: preset.longitude,
    },
    initiator: raw.initiator ?? {
      name: 'Lokaal bewonersinitiatief (voorbeeld)',
      role: 'Initiatiefnemer',
      contactPerson: 'Contactpersoon initiatief',
      email: 'initiatief@voorbeeld.nl',
      note: 'Neem voor inhoudelijke vragen of opmerkingen over dit project rechtstreeks contact op met de initiatiefnemer.',
    },
    visualTheme: raw.visualTheme ?? 'civic',
    isLocalExample: raw.isLocalExample ?? true,
    timeline:
      raw.timeline && raw.timeline.length > 0
        ? raw.timeline
        : [
            { label: 'Start initiatief', period: 'Actueel', completed: true },
            {
              label: 'Meedenken open',
              period: `T/m ${raw.closingDate ?? '30 juni 2026'}`,
              completed: false,
              current: true,
            },
            { label: 'Terugkoppeling', period: 'Volgende fase', completed: false },
          ],
  };
}

export function loadDemoState(): DemoStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        projects: SEED_PROJECTS,
        contributions: SEED_CONTRIBUTIONS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.contributions)) {
      return {
        projects: SEED_PROJECTS,
        contributions: SEED_CONTRIBUTIONS,
      };
    }
    const hydratedProjects = parsed.projects.map((project, idx) =>
      hydrateProject(project, idx)
    );
    return {
      projects: hydratedProjects,
      contributions: parsed.contributions,
    };
  } catch {
    return {
      projects: SEED_PROJECTS,
      contributions: SEED_CONTRIBUTIONS,
    };
  }
}

export function saveDemoState(state: DemoStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browser contexts
  }
}

export function resetDemoState(): DemoStoreState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return {
    projects: SEED_PROJECTS,
    contributions: SEED_CONTRIBUTIONS,
  };
}

export function buildOpenStreetMapEmbedUrl(
  latitude: number,
  longitude: number,
  delta = 0.0085
): string {
  const minLon = (longitude - delta * 1.4).toFixed(5);
  const minLat = (latitude - delta).toFixed(5);
  const maxLon = (longitude + delta * 1.4).toFixed(5);
  const maxLat = (latitude + delta).toFixed(5);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${latitude.toFixed(
    5
  )}%2C${longitude.toFixed(5)}`;
}

export function buildOpenStreetMapDirectUrl(
  latitude: number,
  longitude: number
): string {
  return `https://www.openstreetmap.org/?mlat=${latitude.toFixed(
    5
  )}&mlon=${longitude.toFixed(5)}#map=16/${latitude.toFixed(
    5
  )}/${longitude.toFixed(5)}`;
}

function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportContributionsJson(
  projects: Project[],
  contributions: Contribution[]
): void {
  const projectMap = new Map(projects.map((p) => [p.id, p.title]));
  const payload = {
    exportedAt: new Date().toISOString(),
    source: 'DenkMee.com prototype (lokale browseropslag)',
    note: 'Fictieve voorbeeldgegevens en lokale bijdragen uit de browser; geen productie-export.',
    totalContributions: contributions.length,
    contributions: contributions.map((c) => ({
      id: c.id,
      projectId: c.projectId,
      projectTitle: projectMap.get(c.projectId) ?? c.projectId,
      authorLabel: c.authorLabel,
      topic: c.topic,
      body: c.body,
      status: c.status,
      votes: c.votes,
      createdAt: c.createdAt,
      isLocalEntry: Boolean(c.isLocal),
    })),
  };
  triggerFileDownload(
    'denkmee-lokale-bijdragen.json',
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8'
  );
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportContributionsCsv(
  projects: Project[],
  contributions: Contribution[]
): void {
  const projectMap = new Map(projects.map((p) => [p.id, p.title]));
  const headers = [
    'ID',
    'Project',
    'Auteur (label)',
    'Onderwerp',
    'Bijdrage',
    'Status',
    'Steunbetuigingen',
    'Datum',
    'Lokaal toegevoegd',
  ];
  const rows = contributions.map((c) => [
    c.id,
    projectMap.get(c.projectId) ?? c.projectId,
    c.authorLabel,
    c.topic,
    c.body,
    c.status,
    c.votes,
    c.createdAt,
    c.isLocal ? 'Ja' : 'Voorbeeld',
  ]);
  const csv = [
    headers.map(escapeCsvCell).join(';'),
    ...rows.map((row) => row.map(escapeCsvCell).join(';')),
  ].join('\r\n');

  triggerFileDownload(
    'denkmee-lokale-bijdragen.csv',
    '\uFEFF' + csv,
    'text/csv;charset=utf-8'
  );
}

export function buildContactDraftText(input: {
  senderName: string;
  email: string;
  phone?: string;
  role: string;
  organization: string;
  category: string;
  subject: string;
  message: string;
}): string {
  const dateStr = new Date().toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return [
    'DENKMEE.COM — CONTACTAANVRAAG / TOELICHTING (CONCEPT)',
    '=====================================================',
    `Datum: ${dateStr}`,
    `Platform: DenkMee.com (initiatief van VOVON development uit Elburg)`,
    '',
    `Naam: ${input.senderName.trim() || 'Niet ingevuld'}`,
    `E-mailadres: ${input.email.trim() || 'Niet ingevuld'}`,
    `Telefoonnummer: ${input.phone?.trim() || 'Niet ingevuld'}`,
    `Rol: ${input.role}`,
    `Organisatie / gemeente / buurt: ${input.organization.trim() || 'Niet ingevuld'}`,
    `Gekozen optie / onderwerp: ${input.category}`,
    '',
    'Vraag of verzoek om toelichting:',
    input.message.trim(),
    '',
    '-----------------------------------------------------',
    'Opmerking: Dit bericht is lokaal op uw apparaat opgesteld zonder',
    'automatische serveropslag. U kunt dit tekstconcept bewaren of direct',
    'gebruiken in uw contact met VOVON development (Elburg).',
  ].join('\n');
}

export function downloadContactDraftTxt(draftText: string): void {
  triggerFileDownload(
    'denkmee-contactaanvraag.txt',
    draftText,
    'text/plain;charset=utf-8'
  );
}
