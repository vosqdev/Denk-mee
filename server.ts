import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAIL = 'vosqdevelopment@gmail.com';
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface FirebaseAppletConfig {
  projectId: string;
}

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
) as FirebaseAppletConfig;

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
  )
);

const ALLOWED_CATEGORIES = [
  'Groen & Klimaat',
  'Mobiliteit',
  'Ontmoeting',
  'Energie',
  'Wonen & Werken',
] as const;

const ALLOWED_PHASES = [
  'Verkenning',
  'Meedenken open',
  'Uitwerking',
  'Terugkoppeling',
] as const;

type ProjectCategory = (typeof ALLOWED_CATEGORIES)[number];
type ProjectPhase = (typeof ALLOWED_PHASES)[number];

interface AnalyzedTimelineStep {
  label: string;
  period: string;
  completed: boolean;
  current?: boolean;
}

interface AnalyzedProjectCandidate {
  title: string;
  neighborhood: string;
  municipality: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  developmentStage: 'In voorbereiding' | 'In ontwikkeling';
  statusReason: string;
  closingDate: string;
  summary: string;
  description: string;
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
  initiatorNote: string;
  timeline: AnalyzedTimelineStep[];
}

interface GroundedSource {
  url: string;
  title: string;
}

interface AnalysisResponsePayload {
  queryPlace: string;
  resolvedMunicipality: string;
  analysisSummary: string;
  excludedNote: string;
  projects: AnalyzedProjectCandidate[];
  sources: GroundedSource[];
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY ontbreekt op de server. Controleer de API-sleutel in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function verifyAdminRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res
      .status(401)
      .json({ error: 'Inloggen als beheerder is vereist voor deze analyse.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length > 8192) {
    res.status(401).json({ error: 'Ongeldige authenticatietoken.' });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
      audience: firebaseConfig.projectId,
    });

    const email =
      typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    const emailVerified = payload.email_verified === true;

    if (!emailVerified || email !== ADMIN_EMAIL) {
      res.status(403).json({
        error: `Alleen de geverifieerde beheerder (${ADMIN_EMAIL}) mag de gemeente-analyse uitvoeren.`,
      });
      return;
    }

    next();
  } catch {
    res.status(401).json({
      error:
        'Uw beheerderssessie kon niet worden geverifieerd. Log opnieuw in en probeer het nogmaals.',
    });
  }
}

function sanitizeSafeHttpUrl(raw: unknown, fallbackSlug: string): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString().slice(0, 300);
      }
    } catch {
      // Fall through to safe fallback
    }
  }
  const safeSlug = fallbackSlug
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
  return `https://denkmee.com/projecten/${safeSlug || 'nieuwbouwplan'}`;
}

function clampText(value: unknown, fallback: string, minLen: number, maxLen: number): string {
  const cleaned =
    typeof value === 'string'
      ? value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim()
      : '';
  const chosen = cleaned.length >= minLen ? cleaned : fallback;
  return chosen.slice(0, maxLen);
}

function isDisqualifiedStageText(text: string): boolean {
  const lower = text.toLowerCase();
  const explicitDisqualifiers = [
    'in verkoop',
    'start verkoop',
    'nu in verkoop',
    'verkoop gestart',
    'uitverkocht',
    'in aanbouw',
    'bouw gestart',
    'in realisatie',
    'realisatiefase',
    'opgeleverd',
    'reeds gebouwd',
  ];
  // Only disqualify when the stage label itself says in verkoop / aanbouw / realisatie
  return explicitDisqualifiers.some((term) => lower.includes(term));
}

function normalizeCandidate(
  raw: Record<string, unknown>,
  queryPlace: string,
  resolvedMunicipality: string
): AnalyzedProjectCandidate | null {
  const title = clampText(raw.title, '', 4, 140);
  if (title.length < 4) return null;

  const rawStage = typeof raw.developmentStage === 'string' ? raw.developmentStage : '';
  if (isDisqualifiedStageText(rawStage)) {
    return null;
  }

  const developmentStage: 'In voorbereiding' | 'In ontwikkeling' =
    rawStage.toLowerCase().includes('ontwikkeling')
      ? 'In ontwikkeling'
      : 'In voorbereiding';

  const category: ProjectCategory = ALLOWED_CATEGORIES.includes(
    raw.category as ProjectCategory
  )
    ? (raw.category as ProjectCategory)
    : 'Wonen & Werken';

  const phase: ProjectPhase = ALLOWED_PHASES.includes(raw.phase as ProjectPhase)
    ? (raw.phase as ProjectPhase)
    : developmentStage === 'In voorbereiding'
    ? 'Verkenning'
    : 'Meedenken open';

  const neighborhood = clampText(raw.neighborhood, queryPlace, 2, 100);
  const municipality = clampText(
    raw.municipality,
    resolvedMunicipality || queryPlace,
    2,
    100
  );
  const closingDate = clampText(raw.closingDate, 'Nader te bepalen', 3, 40);
  const summary = clampText(
    raw.summary,
    `Nieuwbouwproject ${title} in ${neighborhood} (${municipality}), momenteel ${developmentStage.toLowerCase()}.`,
    15,
    400
  );
  const description = clampText(raw.description, summary, 15, 2000);
  const question = clampText(
    raw.question,
    `Welke aandachtspunten over wonen, groen en bereikbaarheid wilt u meegeven voor ${title}?`,
    5,
    300
  );
  const statusReason = clampText(
    raw.statusReason,
    `Project bevindt zich ${developmentStage.toLowerCase()} (nog niet in verkoop of aanbouw).`,
    5,
    260
  );

  const projectWebsiteUrl = sanitizeSafeHttpUrl(raw.projectWebsiteUrl, title);
  const address = clampText(
    raw.address,
    `${neighborhood}, ${municipality}`,
    2,
    200
  );

  const latNum =
    typeof raw.latitude === 'number'
      ? raw.latitude
      : Number.parseFloat(String(raw.latitude ?? ''));
  const lonNum =
    typeof raw.longitude === 'number'
      ? raw.longitude
      : Number.parseFloat(String(raw.longitude ?? ''));
  const latitude = Number.isFinite(latNum)
    ? Math.min(54.0, Math.max(50.0, Number(latNum.toFixed(4))))
    : 52.1561;
  const longitude = Number.isFinite(lonNum)
    ? Math.min(7.5, Math.max(3.0, Number(lonNum.toFixed(4))))
    : 5.3878;

  const initiatorName = clampText(
    raw.initiatorName,
    `Gemeente ${municipality}`,
    2,
    140
  );
  const initiatorRole = clampText(
    raw.initiatorRole,
    'Gemeente / projectontwikkelaar',
    2,
    120
  );
  const initiatorContactPerson = clampText(
    raw.initiatorContactPerson,
    'Projectteam nieuwbouw',
    2,
    120
  );
  const initiatorEmail = clampText(
    raw.initiatorEmail,
    `info@gemeente-${municipality.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'lokaal'}.nl`,
    5,
    160
  );
  const initiatorPhone = clampText(raw.initiatorPhone, '', 0, 60);
  const initiatorNote = clampText(
    raw.initiatorNote,
    `Voor vragen of opmerkingen over ${title} kunt u rechtstreeks contact opnemen met ${initiatorName}.`,
    5,
    500
  );

  const rawTimeline = Array.isArray(raw.timeline) ? raw.timeline : [];
  const timeline: AnalyzedTimelineStep[] = rawTimeline
    .slice(0, 6)
    .map((item) => {
      const rec =
        item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
      const step: AnalyzedTimelineStep = {
        label: clampText(rec.label, 'Planvoorbereiding', 1, 120),
        period: clampText(rec.period, '2026', 1, 60),
        completed: Boolean(rec.completed),
      };
      if (rec.current === true) {
        step.current = true;
      }
      return step;
    });

  const finalTimeline: AnalyzedTimelineStep[] =
    timeline.length >= 1
      ? timeline
      : [
          {
            label: 'Verkenning & haalbaarheid',
            period: '2026',
            completed: developmentStage === 'In ontwikkeling',
            ...(developmentStage === 'In voorbereiding' ? { current: true } : {}),
          },
          {
            label: 'Planuitwerking & participatie',
            period: '2026 – 2027',
            completed: false,
            ...(developmentStage === 'In ontwikkeling' ? { current: true } : {}),
          },
          {
            label: 'Omgevingsplan & vervolgbesluit',
            period: '2027',
            completed: false,
          },
        ];

  return {
    title,
    neighborhood,
    municipality,
    category,
    phase,
    developmentStage,
    statusReason,
    closingDate,
    summary,
    description,
    question,
    projectWebsiteUrl,
    address,
    latitude,
    longitude,
    initiatorName,
    initiatorRole,
    initiatorContactPerson,
    initiatorEmail,
    initiatorPhone,
    initiatorNote,
    timeline: finalTimeline,
  };
}

function extractJsonObject(rawText: string): Record<string, unknown> {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;
  const parsed = JSON.parse(jsonSlice);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Onverwachte JSON-structuur ontvangen van de analyse.');
  }
  return parsed as Record<string, unknown>;
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    resolvedMunicipality: {
      type: 'string',
      description: 'De volledige Nederlandse gemeentenaam waar het dorp of de stad onder valt.',
    },
    analysisSummary: {
      type: 'string',
      description: 'Korte Nederlandse samenvatting van de bevindingen voor deze gemeente.',
    },
    excludedNote: {
      type: 'string',
      description:
        'Korte toelichting welke soorten projecten (in verkoop, in aanbouw, realisatie of opgeleverd) buiten deze selectie zijn gelaten.',
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          neighborhood: { type: 'string' },
          municipality: { type: 'string' },
          category: {
            type: 'string',
            enum: [
              'Wonen & Werken',
              'Groen & Klimaat',
              'Mobiliteit',
              'Ontmoeting',
              'Energie',
            ],
          },
          phase: {
            type: 'string',
            enum: ['Verkenning', 'Meedenken open', 'Uitwerking'],
          },
          developmentStage: {
            type: 'string',
            enum: ['In voorbereiding', 'In ontwikkeling'],
          },
          statusReason: {
            type: 'string',
            description:
              'Korte onderbouwing uit publieke bronnen waarom dit project in voorbereiding of ontwikkeling is en nog niet in verkoop of aanbouw.',
          },
          closingDate: { type: 'string' },
          summary: { type: 'string' },
          description: { type: 'string' },
          question: { type: 'string' },
          projectWebsiteUrl: { type: 'string' },
          address: { type: 'string' },
          latitude: { type: 'number' },
          longitude: { type: 'number' },
          initiatorName: { type: 'string' },
          initiatorRole: { type: 'string' },
          initiatorContactPerson: { type: 'string' },
          initiatorEmail: { type: 'string' },
          initiatorPhone: { type: 'string' },
          initiatorNote: { type: 'string' },
          timeline: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                period: { type: 'string' },
                completed: { type: 'boolean' },
                current: { type: 'boolean' },
              },
              required: ['label', 'period', 'completed'],
            },
          },
        },
        required: [
          'title',
          'neighborhood',
          'municipality',
          'category',
          'phase',
          'developmentStage',
          'statusReason',
          'summary',
          'description',
          'address',
          'latitude',
          'longitude',
          'initiatorName',
        ],
      },
    },
  },
  required: ['resolvedMunicipality', 'analysisSummary', 'excludedNote', 'projects'],
};

async function runMunicipalityAnalysis(
  place: string
): Promise<AnalysisResponsePayload> {
  const ai = getGeminiClient();

  const systemInstruction = [
    'Je bent een nauwkeurige Nederlandse gebieds- en planologie-onderzoeker voor het participatieplatform DenkMee.com.',
    'Gebruik Google Search om actuele, bestaande nieuwbouwprojecten en woningbouw- of gebiedsontwikkelingen te vinden binnen de opgegeven Nederlandse plaats (dorp, stad of gemeente).',
    'STRIKTE FILTERREGELS:',
    '- Neem UITSLUITEND projecten op die nu aantoonbaar IN VOORBEREIDING of IN ONTWIKKELING zijn (bijv. verkenning, stedenbouwkundig plan, haalbaarheidsonderzoek, participatiefase, concept-omgevingsplan, bestemmingsplanprocedure, planvorming).',
    '- SLUIT ALLE projecten UIT die al IN VERKOOP zijn, uitverkocht zijn, IN AANBOUW zijn, IN REALISATIE zijn of al zijn opgeleverd.',
    '- Verzin GEEN fictieve projecten. Als je minder of geen kwalificerende projecten vindt, geef dan alleen de echte gevonden projecten (of een lege lijst) terug.',
    '- Lever maximaal 6 concrete, goed onderbouwde projecten terug met echte gemeentelijke of project-URLs waar beschikbaar, realistische Nederlandse WGS84-coördinaten (lat 50.7–53.6, lon 3.3–7.2), initiatiefnemer en een beknopte tijdlijn.',
    '- Gebruik standaard categorie "Wonen & Werken" voor nieuwbouw- en woningbouwprojecten.',
    '- Schrijf alles in helder, zakelijk Nederlands.',
  ].join('\n');

  const userPrompt = [
    `Analyseer nieuwbouwprojecten binnen de gemeente van: "${place}" (Nederland).`,
    'Bepaal eerst tot welke Nederlandse gemeente deze plaats behoort en zoek vervolgens via actuele gemeentelijke projectoverzichten, nieuwbouwportalen en gebiedsontwikkelingspagina’s naar nieuwbouwprojecten die in voorbereiding of in ontwikkeling zijn.',
    'Filter nadrukkelijk alles weg dat al in verkoop, in aanbouw of in realisatie is.',
    'Geef een strikt JSON-object terug met velden: resolvedMunicipality, analysisSummary, excludedNote en projects (array van maximaal 6 objecten).',
  ].join('\n');

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      tools: [{ type: 'google_search' }],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ANALYSIS_RESPONSE_SCHEMA,
      },
      store: false,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    // Fallback if google_search + structured schema combination is rejected with 400
    if (errMsg.includes('400') || errMsg.includes('INVALID_ARGUMENT')) {
      interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `${userPrompt}\n\nAntwoord uitsluitend met een geldig JSON-object zonder extra tekst.`,
        system_instruction: systemInstruction,
        tools: [{ type: 'google_search' }],
        store: false,
      });
    } else {
      throw err;
    }
  }

  const outputText = interaction.output_text?.trim();
  if (!outputText) {
    throw new Error('De analyse leverde geen resultaat op. Probeer het opnieuw.');
  }

  const parsed = extractJsonObject(outputText);
  const resolvedMunicipality = clampText(
    parsed.resolvedMunicipality,
    place,
    2,
    100
  );
  const analysisSummary = clampText(
    parsed.analysisSummary,
    `Analyse uitgevoerd voor ${place} (gemeente ${resolvedMunicipality}).`,
    5,
    600
  );
  const excludedNote = clampText(
    parsed.excludedNote,
    'Projecten die al in verkoop, in aanbouw of in realisatie zijn, zijn buiten deze selectie gehouden.',
    5,
    400
  );

  const rawProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
  const seenTitles = new Set<string>();
  const normalizedProjects: AnalyzedProjectCandidate[] = [];

  for (const item of rawProjects) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const normalized = normalizeCandidate(
      item as Record<string, unknown>,
      place,
      resolvedMunicipality
    );
    if (!normalized) continue;
    const key = normalized.title.toLowerCase();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    normalizedProjects.push(normalized);
    if (normalizedProjects.length >= 6) break;
  }

  // Extract grounded Google Search url_citation annotations
  const sourcesByUrl = new Map<string, GroundedSource>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url) {
              try {
                const parsedUrl = new URL(ann.url);
                if (
                  (parsedUrl.protocol === 'https:' ||
                    parsedUrl.protocol === 'http:') &&
                  !sourcesByUrl.has(parsedUrl.toString())
                ) {
                  sourcesByUrl.set(parsedUrl.toString(), {
                    url: parsedUrl.toString(),
                    title: clampText(ann.title, parsedUrl.hostname, 2, 160),
                  });
                }
              } catch {
                // Skip malformed URL citations
              }
            }
          }
        }
      }
    }
  }

  return {
    queryPlace: place,
    resolvedMunicipality,
    analysisSummary,
    excludedNote,
    projects: normalizedProjects,
    sources: Array.from(sourcesByUrl.values()).slice(0, 12),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post(
    '/api/analyze-municipality',
    verifyAdminRequest,
    async (req: Request, res: Response) => {
      const body =
        req.body && typeof req.body === 'object'
          ? (req.body as Record<string, unknown>)
          : {};
      const rawPlace = typeof body.place === 'string' ? body.place : '';
      const place = rawPlace
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (place.length < 2 || place.length > 100) {
        res.status(400).json({
          error:
            'Vul een geldige plaats- of gemeentenaam in (tussen 2 en 100 tekens).',
        });
        return;
      }

      try {
        const result = await runMunicipalityAnalysis(place);
        res.json(result);
      } catch (error) {
        console.error('Municipality analysis error:', error);
        const rawMessage =
          error instanceof Error ? error.message : 'Onbekende fout bij analyse.';

        if (
          rawMessage.includes('API_KEY_INVALID') ||
          rawMessage.includes('PERMISSION_DENIED') ||
          rawMessage.includes('GEMINI_API_KEY')
        ) {
          res.status(503).json({
            error:
              'De AI-zoekdienst is tijdelijk niet beschikbaar. Controleer de API-sleutel in Settings > Secrets.',
          });
          return;
        }
        if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
          res.status(429).json({
            error:
              'De zoeklimiet is tijdelijk bereikt. Probeer het over een minuut nogmaals.',
          });
          return;
        }

        res.status(502).json({
          error:
            'De gemeente-analyse kon op dit moment niet worden afgerond. Probeer het opnieuw.',
        });
      }
    }
  );

  interface NominatimAddress {
    road?: string;
    pedestrian?: string;
    footway?: string;
    cycleway?: string;
    square?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    quarter?: string;
    village?: string;
    town?: string;
    city?: string;
    municipality?: string;
  }

  interface NominatimPlace {
    lat?: string;
    lon?: string;
    display_name?: string;
    address?: NominatimAddress;
  }

  function formatDutchOsmAddress(item: NominatimPlace): {
    label: string;
    shortAddress: string;
    municipality: string;
    neighborhood: string;
  } {
    const addr = item.address ?? {};
    const street =
      addr.road ||
      addr.pedestrian ||
      addr.square ||
      addr.cycleway ||
      addr.footway ||
      '';
    const streetLine = [street, addr.house_number].filter(Boolean).join(' ').trim();
    const locality =
      addr.village || addr.town || addr.city || addr.municipality || '';
    const neighborhood =
      addr.neighbourhood || addr.quarter || addr.suburb || locality || '';
    const municipality = addr.municipality || addr.city || addr.town || locality || '';

    const parts = [streetLine, locality].filter(Boolean);
    const shortAddress =
      parts.length > 0
        ? parts.join(', ').slice(0, 200)
        : clampText(item.display_name, 'Nederland', 2, 200);
    const label = clampText(item.display_name, shortAddress, 2, 240);

    return {
      label,
      shortAddress,
      municipality: clampText(municipality, '', 0, 100),
      neighborhood: clampText(neighborhood, '', 0, 100),
    };
  }

  app.get(
    '/api/osm/search',
    verifyAdminRequest,
    async (req: Request, res: Response) => {
      const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
      const q = rawQuery
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (q.length < 2 || q.length > 160) {
        res.status(400).json({
          error: 'Vul een adres, straatnaam of plaats in (2 tot 160 tekens).',
        });
        return;
      }

      try {
        const params = new URLSearchParams({
          q,
          format: 'jsonv2',
          addressdetails: '1',
          countrycodes: 'nl',
          limit: '5',
          'accept-language': 'nl',
        });

        const upstream = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          {
            headers: {
              'User-Agent': 'DenkMee.com/1.0 (VOVON development, Elburg)',
              Accept: 'application/json',
            },
            signal: AbortSignal.timeout(8000),
          }
        );

        if (!upstream.ok) {
          res.status(502).json({
            error:
              'OpenStreetMap adreszoeker reageert tijdelijk niet. Probeer het zo opnieuw.',
          });
          return;
        }

        const rawList = (await upstream.json()) as unknown;
        const items = Array.isArray(rawList)
          ? (rawList as NominatimPlace[])
          : [];

        const results = items
          .map((item) => {
            const lat = Number.parseFloat(String(item.lat ?? ''));
            const lon = Number.parseFloat(String(item.lon ?? ''));
            if (
              !Number.isFinite(lat) ||
              !Number.isFinite(lon) ||
              lat < 50.0 ||
              lat > 54.0 ||
              lon < 3.0 ||
              lon > 7.5
            ) {
              return null;
            }
            const formatted = formatDutchOsmAddress(item);
            return {
              latitude: Number(lat.toFixed(5)),
              longitude: Number(lon.toFixed(5)),
              ...formatted,
            };
          })
          .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

        res.json({ results });
      } catch (error) {
        console.error('OSM search error:', error);
        res.status(502).json({
          error:
            'Adres opzoeken via OpenStreetMap is tijdelijk niet gelukt. Probeer het opnieuw.',
        });
      }
    }
  );

  app.get(
    '/api/osm/reverse',
    verifyAdminRequest,
    async (req: Request, res: Response) => {
      const lat = Number.parseFloat(String(req.query.lat ?? ''));
      const lon = Number.parseFloat(String(req.query.lon ?? ''));

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < 50.0 ||
        lat > 54.0 ||
        lon < 3.0 ||
        lon > 7.5
      ) {
        res.status(400).json({
          error: 'Kies een locatie binnen Nederland op de kaart.',
        });
        return;
      }

      try {
        const params = new URLSearchParams({
          lat: lat.toFixed(5),
          lon: lon.toFixed(5),
          format: 'jsonv2',
          addressdetails: '1',
          zoom: '18',
          'accept-language': 'nl',
        });

        const upstream = await fetch(
          `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
          {
            headers: {
              'User-Agent': 'DenkMee.com/1.0 (VOVON development, Elburg)',
              Accept: 'application/json',
            },
            signal: AbortSignal.timeout(8000),
          }
        );

        if (!upstream.ok) {
          res.status(502).json({
            error: 'Adres ophalen bij deze kaartlocatie is mislukt.',
          });
          return;
        }

        const item = (await upstream.json()) as NominatimPlace;
        const formatted = formatDutchOsmAddress(item);
        res.json({
          latitude: Number(lat.toFixed(5)),
          longitude: Number(lon.toFixed(5)),
          ...formatted,
        });
      } catch (error) {
        console.error('OSM reverse error:', error);
        res.status(502).json({
          error: 'Adres ophalen bij deze kaartlocatie is tijdelijk niet gelukt.',
        });
      }
    }
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API-route niet gevonden.' });
        return;
      }
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DenkMee server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
