import { ArrowRight, Check, Globe, Layers, MapPin } from 'lucide-react';
import type { ComponentType } from 'react';

export type PricingOptionName =
  | 'Optie 1: Project aanmelden op denkmee.com'
  | 'Optie 2: Participatie website maken'
  | 'Optie 3: Volledig participatie pakket vanuit denkmee.com';

interface PricingSectionProps {
  onSelectOption: (option: PricingOptionName) => void;
}

interface PricingTier {
  id: string;
  index: string;
  audience: string;
  title: string;
  optionValue: PricingOptionName;
  scopeLabel: string;
  description: string;
  features: string[];
  ctaLabel: string;
  icon: ComponentType<{ className?: string }>;
  featured?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'optie-1',
    index: '01',
    audience: 'Voor initiatiefnemers & wijkorganisaties',
    title: 'Project aanmelden op denkmee.com',
    optionValue: 'Optie 1: Project aanmelden op denkmee.com',
    scopeLabel: 'Per project',
    description:
      'Maak uw initiatief of gemeentelijk plan direct zichtbaar, overzichtelijk en vindbaar voor omwonenden op het centrale overzicht van DenkMee.com.',
    features: [
      'Volledige projectkaart op DenkMee.com',
      'Interactieve locatiekaart via OpenStreetMap',
      'Overzichtelijke projectinformatie en fase-tijdlijn',
      'Directe link naar uw projectwebsite en initiatiefnemer',
      'Plaatsing en redactiecontrole door beheer van DenkMee.com',
    ],
    ctaLabel: 'Project aanmelden',
    icon: MapPin,
  },
  {
    id: 'optie-2',
    index: '02',
    audience: 'Voor gemeenten & projectontwikkelaars',
    title: 'Participatie website maken',
    optionValue: 'Optie 2: Participatie website maken',
    scopeLabel: 'Eigen website',
    description:
      'Een eigen, toegankelijke participatiewebsite op maat voor uw buurtplan of gebiedsontwikkeling, volledig in de uitstraling van uw project.',
    features: [
      'Eigen responsieve participatiewebsite op uw domein',
      'Heldere uitleg over meedenken volgens de Omgevingswet',
      'Interactieve locatiekaart, planning, documenten en FAQ',
      'Inclusief vermelding en projectkaart op DenkMee.com',
      'Snelle livegang en realisatie door VOVON development',
    ],
    ctaLabel: 'Website aanvragen',
    icon: Globe,
    featured: true,
  },
  {
    id: 'optie-3',
    index: '03',
    audience: 'Voor integrale gebiedsontwikkeling',
    title: 'Volledig participatie pakket vanuit denkmee.com',
    optionValue: 'Optie 3: Volledig participatie pakket vanuit denkmee.com',
    scopeLabel: 'Volledig traject',
    description:
      'Volledige ontzorging van eerste verkenning en digitale participatie tot gestructureerde terugkoppeling richting buurt en bestuur.',
    features: [
      'Alles uit Optie 1 en Optie 2 in één samenhangend pakket',
      'Opzet van participatieplan, tijdlijn en buurtcommunicatie',
      'Inrichting van digitale reacties, vragenrondes en verslaglegging',
      'Heldere bundeling van inbreng voor het participatieverslag',
      'Persoonlijke begeleiding vanuit VOVON development uit Elburg',
    ],
    ctaLabel: 'Volledig pakket bespreken',
    icon: Layers,
  },
];

export function PricingSection({ onSelectOption }: PricingSectionProps) {
  return (
    <section
      id="hoe-werkt-het"
      className="py-22 sm:py-28 border-t border-[#DCE6E4] bg-gradient-to-b from-[#F4F8F7] via-[#F8FBFA] to-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-2xl mx-auto text-center space-y-3.5">
          <p className="text-xs font-semibold tracking-wide text-[#007A6E]">
            Hoe werkt het · VOVON development, Elburg
          </p>
          <h2 className="text-3xl sm:text-[2.5rem] font-bold tracking-tight text-[#0B1324] leading-[1.12] [text-wrap:balance]">
            Kies de aanpak die past bij uw project
          </h2>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569]">
            Elk participatietraject heeft een eigen schaal en ritme. Kies de
            vorm die aansluit op uw plan en neem contact op voor een passend
            voorstel op maat.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch pt-2">
          {PRICING_TIERS.map((tier) => {
            const isDark = Boolean(tier.featured);
            const Icon = tier.icon;

            return (
              <article
                key={tier.id}
                className={`relative rounded-[28px] overflow-hidden flex flex-col justify-between transition-transform duration-200 ease-out hover:-translate-y-1 ${
                  isDark
                    ? 'bg-gradient-to-b from-[#0F1B33] via-[#0B1324] to-[#070D19] text-white ring-1 ring-inset ring-white/10 shadow-[0_32px_72px_-24px_rgba(11,19,36,0.48)] lg:-my-3'
                    : 'bg-white text-[#0F172A] border border-[#DCE6E4] shadow-[0_1px_2px_rgba(11,19,36,0.04),0_20px_48px_-24px_rgba(11,19,36,0.11)]'
                }`}
              >
                {/* Delicate top edge highlight */}
                <div
                  aria-hidden="true"
                  className={`h-[3px] w-full ${
                    isDark
                      ? 'bg-gradient-to-r from-[#007A6E] via-[#2DD4BF] to-[#007A6E]'
                      : 'bg-gradient-to-r from-transparent via-[#007A6E]/35 to-transparent'
                  }`}
                />

                {isDark && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,_rgba(45,212,191,0.16),_transparent_68%)]"
                  />
                )}

                <div className="relative p-8 sm:p-9 flex-1 flex flex-col justify-between gap-8">
                  <div className="space-y-6">
                    {/* Architectural card header: machined icon + editorial index */}
                    <div className="flex items-center justify-between gap-4">
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl shrink-0 ${
                          isDark
                            ? 'bg-[#007A6E]/25 border border-[#2DD4BF]/30 text-[#2DD4BF]'
                            : 'bg-[#F2F8F7] border border-[#DCE8E6] text-[#007A6E]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>

                      <p
                        className={`text-xs font-mono tabular-nums tracking-wide ${
                          isDark ? 'text-[#2DD4BF]' : 'text-[#64748B]'
                        }`}
                      >
                        <span>Optie {tier.index}</span>
                        {isDark && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-sans font-semibold text-white">
                              Meest gekozen
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    {/* Title & target audience */}
                    <div className="space-y-2">
                      <h3
                        className={`text-[22px] font-bold tracking-tight leading-snug ${
                          isDark ? 'text-white' : 'text-[#0B1324]'
                        }`}
                      >
                        {tier.title}
                      </h3>
                      <p
                        className={`text-xs font-medium ${
                          isDark ? 'text-[#94A3B8]' : 'text-[#007A6E]'
                        }`}
                      >
                        {tier.audience}
                      </p>
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        isDark ? 'text-[#CBD5E1]' : 'text-[#475569]'
                      }`}
                    >
                      {tier.description}
                    </p>

                    {/* Deliverables list */}
                    <div
                      className={`pt-6 border-t space-y-3.5 ${
                        isDark ? 'border-white/10' : 'border-[#EBF1F0]'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
                        }`}
                      >
                        Inbegrepen
                      </p>
                      <ul className="space-y-3">
                        {tier.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-3 text-sm leading-snug"
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${
                                isDark
                                  ? 'bg-[#007A6E]/30 text-[#2DD4BF]'
                                  : 'bg-[#E6F4F1] text-[#007A6E]'
                              }`}
                            >
                              <Check className="w-3 h-3" strokeWidth={2.5} />
                            </span>
                            <span
                              className={
                                isDark ? 'text-[#E2E8F0]' : 'text-[#334155]'
                              }
                            >
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Dignified bespoke tariff footer + primary/secondary action */}
                  <div
                    className={`pt-6 border-t space-y-4 ${
                      isDark ? 'border-white/10' : 'border-[#EBF1F0]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isDark ? 'text-white' : 'text-[#0B1324]'
                          }`}
                        >
                          Tarief op aanvraag
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${
                            isDark ? 'text-[#2DD4BF]' : 'text-[#007A6E]'
                          }`}
                        >
                          Voor tarieven: neem contact op
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
                        }`}
                      >
                        {tier.scopeLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectOption(tier.optionValue)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E] ${
                        isDark
                          ? 'bg-gradient-to-r from-[#007A6E] to-[#008F81] hover:from-[#008F81] hover:to-[#00A393] text-white shadow-[0_14px_28px_-10px_rgba(0,122,110,0.65)]'
                          : 'bg-white text-[#0B1324] border border-[#0B1324]/18 hover:bg-[#0B1324] hover:text-white hover:border-[#0B1324]'
                      }`}
                    >
                      <span>{tier.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Quiet architectural reassurance strip */}
        <div className="pt-8 border-t border-[#DCE6E4] grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0B1324]">
              Helder voorstel op maat
            </p>
            <p className="text-xs leading-relaxed text-[#64748B]">
              Geen vaste standaardtarieven — neem contact op voor een passend
              tarief afgestemd op de omvang van uw project.
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0B1324]">
              VOVON development uit Elburg
            </p>
            <p className="text-xs leading-relaxed text-[#64748B]">
              DenkMee.com is bedacht en ontwikkeld in Elburg met korte lijnen,
              persoonlijk contact en oog voor kwaliteit.
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0B1324]">
              Aansluitend op de Omgevingswet
            </p>
            <p className="text-xs leading-relaxed text-[#64748B]">
              Elke optie ondersteunt transparante, laagdrempelige participatie
              voor straat, buurt en wijk.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
