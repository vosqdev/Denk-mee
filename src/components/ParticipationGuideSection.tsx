import { useState } from 'react';
import { CheckCircle2, Play, ShieldCheck } from 'lucide-react';

interface ParticipationGuideSectionProps {
  onJumpToProjects: () => void;
}

interface ParticipationStep {
  number: string;
  title: string;
  description: string;
  application: string;
}

const PARTICIPATION_STEPS: ParticipationStep[] = [
  {
    number: '01',
    title: 'Vertellen wat er speelt',
    description:
      'We leggen op tijd en in gewone taal uit welke plannen en opties er in de straat, buurt of wijk worden verkend, zodat niemand voor verrassingen komt te staan.',
    application:
      'Via heldere projectkaarten, planningen en openbare kaders op DenkMee.com blijft iedereen in de omgeving op de hoogte.',
  },
  {
    number: '02',
    title: 'Luisteren & ophalen',
    description:
      'We vragen bewoners, fietsers, sporters en ondernemers wat zij belangrijk vinden voor groen, mobiliteit, ontmoetingsplekken en lokale energie.',
    application:
      'Met gerichte participatievragen per project, directe verwijzing naar de initiatiefnemer en de vraag wat behouden moet blijven.',
  },
  {
    number: '03',
    title: 'Samen verkennen & combineren',
    description:
      'Buurtbewoners, initiatiefnemers en ontwerpers kijken samen welke ideeën en combinaties het beste passen op de plek in de wijk.',
    application:
      'Door buurtideeën zichtbaar naast elkaar te zetten ontstaan slimme combinaties, zoals regenwateropvang samen met schaduwrijke zitplekken.',
  },
  {
    number: '04',
    title: 'Samen verbeteren',
    description:
      'Samen kijken we hoe een voorstel nog groener, veiliger en toegankelijker kan worden ingepast voor directe omwonenden en dagelijkse gebruikers.',
    application:
      'Denk aan veilige fietsoversteken, toegankelijke bankjes met armleuningen, overzichtelijke verlichting en passende vergroening.',
  },
  {
    number: '05',
    title: 'Eerlijk terugkoppelen',
    description:
      'Je krijgt duidelijk te horen wat er met alle ideeën en meningen is gedaan — en waarom sommige keuzes wel of juist niet passen.',
    application:
      'Via transparante projectwebsites en een openbaar participatieverslag ziet de buurt exact wat er met de inbreng is gebeurd.',
  },
  {
    number: '06',
    title: 'Betrokken blijven',
    description:
      'Ook bij verdere uitwerking, uitvoering en dagelijks gebruik blijft de buurt betrokken bij voorzieningen en afspraken in de omgeving.',
    application:
      'Volg elke fase in de projecttijdlijn en denk ook na aanleg mee over beheer, buurthuisprogrammering of lokale energieopwekking.',
  },
];

const CITIZEN_PROMISES = [
  {
    number: '01',
    title: 'Alles komt in één verslag',
    description:
      'Elke stem, elk idee en elke reactie wordt netjes verzameld in een openbaar participatieverslag.',
  },
  {
    number: '02',
    title: 'Duidelijke uitleg terug',
    description:
      'Het ontwerpteam, de initiatiefnemer en de gemeente laten eerlijk zien wát er met alle ideeën is gedaan en waarom.',
  },
  {
    number: '03',
    title: 'Iedereen telt even zwaar',
    description:
      'Jong en oud, huurder of huiseigenaar, directe buur of lokale ondernemer: ieders stem weegt even zwaar mee.',
  },
];

const VIDEO_KEY_POINTS = [
  {
    time: '0:00 – 0:30',
    title: 'Vroegtijdig betrekken van de omgeving',
    text: 'Onder de Omgevingswet begint participatie voordat een plan vaststaat, zodat buren en gebruikers echt invloed kunnen uitoefenen.',
  },
  {
    time: '0:30 – 1:05',
    title: 'Initiatiefnemer, overheid en bewoner',
    text: 'Zowel overheden als particuliere initiatiefnemers geven aan wie zij hebben betrokken en welke wensen of zorgen zijn opgehaald.',
  },
  {
    time: '1:05 – 1:35',
    title: 'Ruimte voor maatwerk per locatie',
    text: 'Een kleine aanpassing in een straat vraagt een andere aanpak dan een grote wijkontwikkeling — participatie is altijd maatwerk.',
  },
  {
    time: '1:35 – 2:00',
    title: 'Zichtbare afweging in het besluit',
    text: 'Alle opgehaalde belangen worden meegewogen in het definitieve plan en helder teruggekoppeld aan iedereen die heeft meegedacht.',
  },
];

export function ParticipationGuideSection({
  onJumpToProjects,
}: ParticipationGuideSectionProps) {
  const [selectedStep, setSelectedStep] = useState<string>('03');
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  return (
    <section
      id="participatie"
      className="py-20 sm:py-24 border-t border-[#E8EFEF] bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Part 1: What is participation + Omgevingswet animation video */}
        <div className="space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold text-[#007A6E]">
              Simpel uitgelegd · Wat is participatie?
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1324] leading-[1.15] [text-wrap:balance]">
              Hoe werkt meedenken volgens de Omgevingswet?
            </h2>
            <p className="text-base leading-relaxed text-[#334155]">
              Participatie betekent dat inwoners, buren, verenigingen en
              ondernemers vroegtijdig meepraten en meedenken over plannen in hun
              eigen straat, buurt of wijk — nog voordat definitieve besluiten
              worden genomen.
            </p>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              In Nederland is in de Omgevingswet afgesproken dat buren en
              inwoners vroeg mogen meepraten over veranderingen in hun
              leefomgeving. Hieronder leggen we in 2 minuten uit hoe dat werkt.
            </p>
          </div>

          {/* Video container */}
          <div className="bg-white border border-[#E2ECEB] rounded-3xl overflow-hidden shadow-[0_16px_48px_-20px_rgba(11,19,36,0.12)]">
            <div className="aspect-video w-full relative bg-[#0B1324]">
              {isPlayingVideo ? (
                <iframe
                  src="https://www.youtube-nocookie.com/embed/-yfLzLLbXXw?autoplay=1&rel=0"
                  title="Animatie Participatie volgens de Omgevingswet"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlayingVideo(true)}
                  aria-label="Speel video af: Animatie Participatie volgens de Omgevingswet"
                  className="group relative w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#007A6E]"
                >
                  <svg
                    viewBox="0 0 960 540"
                    className="w-full h-full object-cover"
                    role="img"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1E293B" />
                        <stop offset="55%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#3B534B" />
                      </linearGradient>
                    </defs>
                    <rect width="960" height="540" fill="url(#skyGrad)" />
                    <rect x="0" y="210" width="960" height="330" fill="#4D7C5F" />
                    <rect x="0" y="210" width="960" height="65" fill="#5A8E6E" />
                    <path
                      d="M0 300 H360 Q400 300 400 340 V540 M400 365 H960 M170 300 V540 M670 365 V540"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="22"
                    />
                    <path
                      d="M0 300 H360 Q400 300 400 340 V540 M400 365 H960 M170 300 V540 M670 365 V540"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2"
                      strokeDasharray="10 10"
                    />
                    {[
                      [80, 260],
                      [250, 250],
                      [465, 255],
                      [555, 260],
                      [825, 255],
                      [890, 265],
                      [120, 420],
                      [510, 455],
                      [860, 440],
                    ].map(([cx, cy], i) => (
                      <g key={i}>
                        <rect
                          x={cx - 3}
                          y={cy}
                          width="6"
                          height="24"
                          fill="#2F4A3B"
                        />
                        <circle cx={cx} cy={cy - 8} r="18" fill="#275D48" />
                        <circle cx={cx - 5} cy={cy - 12} r="11" fill="#357A5F" />
                      </g>
                    ))}
                    <g>
                      <rect x="135" y="150" width="58" height="128" fill="#CBD5E1" />
                      <rect x="145" y="166" width="14" height="18" fill="#475569" />
                      <rect x="168" y="166" width="14" height="18" fill="#475569" />
                      <rect x="145" y="196" width="14" height="18" fill="#475569" />
                      <rect x="168" y="196" width="14" height="18" fill="#475569" />
                      <rect x="145" y="226" width="14" height="18" fill="#475569" />
                      <rect x="168" y="226" width="14" height="18" fill="#475569" />
                    </g>
                    <g>
                      <rect x="650" y="192" width="52" height="146" fill="#CBD5E1" />
                      <rect x="712" y="192" width="52" height="146" fill="#E2E8F0" />
                      {[210, 240, 270, 300].map((y) => (
                        <g key={y}>
                          <rect x="660" y={y} width="12" height="16" fill="#475569" />
                          <rect x="680" y={y} width="12" height="16" fill="#475569" />
                          <rect x="722" y={y} width="12" height="16" fill="#475569" />
                          <rect x="742" y={y} width="12" height="16" fill="#475569" />
                        </g>
                      ))}
                    </g>
                    {[
                      [280, 250],
                      [335, 250],
                      [425, 275],
                      [240, 395],
                      [305, 395],
                      [560, 415],
                      [740, 415],
                    ].map(([x, y], i) => (
                      <g key={i}>
                        <rect x={x} y={y} width="46" height="36" fill="#F1F5F9" />
                        <polygon
                          points={`${x - 5},${y} ${x + 23},${y - 24} ${x + 51},${y}`}
                          fill="#9A4530"
                        />
                        <rect x={x + 8} y={y + 10} width="10" height="12" fill="#475569" />
                        <rect x={x + 26} y={y + 10} width="10" height="12" fill="#475569" />
                      </g>
                    ))}
                    {[
                      { cx: 165, cy: 132, color: '#007A6E' },
                      { cx: 315, cy: 205, color: '#007A6E' },
                      { cx: 365, cy: 222, color: '#991B1B' },
                      { cx: 452, cy: 235, color: '#007A6E' },
                      { cx: 676, cy: 170, color: '#007A6E' },
                      { cx: 738, cy: 158, color: '#007A6E' },
                      { cx: 738, cy: 122, color: '#991B1B' },
                      { cx: 266, cy: 360, color: '#007A6E' },
                      { cx: 584, cy: 375, color: '#007A6E' },
                    ].map((pin, idx) => (
                      <g key={idx}>
                        <circle
                          cx={pin.cx}
                          cy={pin.cy}
                          r="15"
                          fill="#FFFFFF"
                          fillOpacity="0.94"
                          stroke={pin.color}
                          strokeWidth="3"
                        />
                        <circle
                          cx={pin.cx}
                          cy={pin.cy}
                          r="5"
                          fill={pin.color}
                        />
                      </g>
                    ))}
                    <rect
                      width="960"
                      height="130"
                      fill="#0B1324"
                      fillOpacity="0.62"
                    />
                    <rect
                      y="430"
                      width="960"
                      height="110"
                      fill="#0B1324"
                      fillOpacity="0.56"
                    />
                  </svg>

                  <div className="absolute top-0 left-0 right-0 p-5 sm:p-6 flex items-start justify-between gap-4 text-white">
                    <div className="space-y-0.5">
                      <p className="font-display text-base sm:text-lg font-semibold leading-snug">
                        Animatie Participatie volgens de Omgevingswet
                      </p>
                      <p className="text-xs sm:text-sm text-white/80">
                        Digitaal Stelsel Omgevingswet LV (DSO-LV) · 2 min
                      </p>
                    </div>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#007A6E] border-2 border-white text-white shadow-xl transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#006359]">
                      <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1 fill-current" />
                    </span>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 px-5 py-4 sm:px-6 flex items-center justify-between gap-4 text-xs text-white/90">
                    <span>
                      Klik om de officiële uitleganimatie te starten (YouTube
                      NoCookie)
                    </span>
                    <span className="hidden sm:inline font-mono">Afspelen</span>
                  </div>
                </button>
              )}
            </div>

            <div className="px-5 py-4 sm:px-6 bg-white border-t border-[#E8EFEF] flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#64748B]">
                Bron: Aan de slag met de Omgevingswet / Digitaal Stelsel
                Omgevingswet LV (DSO-LV)
              </p>
              <button
                type="button"
                onClick={() => setShowTranscript((prev) => !prev)}
                aria-expanded={showTranscript}
                className="text-xs font-semibold text-[#007A6E] hover:text-[#006359] underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                {showTranscript
                  ? 'Verberg samenvatting van de video'
                  : 'Liever lezen? Bekijk de 4 kernpunten uit de video'}
              </button>
            </div>

            {showTranscript && (
              <div className="px-5 py-6 sm:px-6 bg-[#F7FAFA] border-t border-[#E8EFEF]">
                <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {VIDEO_KEY_POINTS.map((point) => (
                    <li key={point.time} className="space-y-1.5">
                      <p className="text-xs font-mono tabular-nums text-[#007A6E]">
                        {point.time}
                      </p>
                      <p className="text-sm font-semibold text-[#0B1324]">
                        {point.title}
                      </p>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        {point.text}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Part 2: Stap voor stap — 6 manieren waarop je kunt meedenken */}
        <div className="space-y-8 pt-6 border-t border-[#E8EFEF]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#007A6E]">
                Stap voor stap
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1324] [text-wrap:balance]">
                6 manieren waarop je kunt meedenken
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-[#475569] max-w-md">
              In elke stap van een plan in straat, buurt of wijk laten we vooraf
              duidelijk zien hoe jij kunt meedoen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PARTICIPATION_STEPS.map((step) => {
              const isSelected = selectedStep === step.number;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setSelectedStep(step.number)}
                  aria-pressed={isSelected}
                  className={`text-left p-6 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E] ${
                    isSelected
                      ? 'bg-[#F7FAFA] border-[#007A6E] ring-1 ring-[#007A6E]'
                      : 'bg-white border-[#E2ECEB] hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-xl text-xs font-mono font-semibold tabular-nums shrink-0 ${
                          isSelected
                            ? 'bg-[#007A6E] text-white'
                            : 'bg-[#E6F4F1] text-[#007A6E]'
                        }`}
                      >
                        {step.number}
                      </span>
                      <h4 className="text-lg font-semibold text-[#0B1324]">
                        {step.title}
                      </h4>
                    </div>
                    <p className="text-sm leading-relaxed text-[#334155] pl-11">
                      {step.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8EFEF] pl-11 space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Toepassing op DenkMee.com</span>
                    </p>
                    <p className="text-xs leading-relaxed text-[#475569]">
                      {step.application}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 3: Jouw rechten als inwoner — Midnight Navy Accent Banner */}
        <div className="bg-[#0B1324] text-white rounded-3xl p-7 sm:p-10 space-y-8 shadow-[0_24px_60px_-24px_rgba(11,19,36,0.32)]">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#2DD4BF]">
              Jouw rechten als inwoner
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Eerlijke uitleg wat er met jouw mening gebeurt
            </h3>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
              De wet zorgt ervoor dat meedenken geen loos praatje is. Dit zijn
              de drie beloftes waar je op mag rekenen:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/10 border-t border-b border-white/10 py-6">
            {CITIZEN_PROMISES.map((promise, idx) => (
              <div
                key={promise.number}
                className={`space-y-2 ${
                  idx === 0
                    ? 'md:pr-6'
                    : idx === 1
                    ? 'md:px-6'
                    : 'md:pl-6'
                }`}
              >
                <p className="text-xs font-mono font-semibold tabular-nums text-[#2DD4BF]">
                  {promise.number}.
                </p>
                <h4 className="text-base font-semibold text-white">
                  {promise.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  {promise.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0" />
              <span>
                DenkMee.com · Participatie in uw straat, buurt en wijk
              </span>
            </p>

            <button
              type="button"
              onClick={onJumpToProjects}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#008F81] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              Bekijk alle projecten
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
