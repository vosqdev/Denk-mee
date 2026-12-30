import { FormEvent, useEffect, useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  Copy,
  FileDown,
  MapPin,
  Send,
} from 'lucide-react';
import {
  buildContactDraftText,
  downloadContactDraftTxt,
} from '../data/seedProjects';
import type { PricingOptionName } from './PricingSection';

interface ContactDraftSectionProps {
  selectedOption?: PricingOptionName | null;
}

const INQUIRY_CATEGORIES = [
  'Hoe werkt DenkMee.com?',
  'Optie 1: Project aanmelden op denkmee.com',
  'Optie 2: Participatie website maken',
  'Optie 3: Volledig participatie pakket vanuit denkmee.com',
  'Toelichting of kennismaking aanvragen',
  'Algemene vraag over het platform',
];

const VISITOR_ROLES = [
  'Geïnteresseerde bewoner',
  'Initiatiefnemer / wijkorganisatie',
  'Gemeente of overheid',
  'Ontwerper of adviseur',
  'Anders',
];

export function ContactDraftSection({
  selectedOption,
}: ContactDraftSectionProps) {
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(VISITOR_ROLES[1]);
  const [category, setCategory] = useState(INQUIRY_CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedOption) {
      setCategory(selectedOption);
    }
  }, [selectedOption]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (senderName.trim().length < 2) {
      setErrorMessage('Vul uw naam in zodat we u persoonlijk kunnen aanspreken.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Vul een geldig e-mailadres in (of laat dit veld leeg).');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMessage(
        'Beschrijf uw vraag of verzoek om toelichting in minimaal 10 tekens.'
      );
      return;
    }

    setErrorMessage('');
    const draft = buildContactDraftText({
      senderName,
      email,
      phone,
      role,
      organization,
      category,
      subject: category,
      message,
    });
    setGeneratedDraft(draft);
    downloadContactDraftTxt(draft);
  };

  const handleCopy = async () => {
    if (!generatedDraft) return;
    try {
      await navigator.clipboard.writeText(generatedDraft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 border-t border-[#E8EFEF] bg-white"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Signature split contact card inspired by the reference design */}
        <div className="rounded-3xl overflow-hidden border border-[#E2ECEB] bg-white shadow-[0_24px_64px_-24px_rgba(11,19,36,0.16)] grid grid-cols-1 lg:grid-cols-12">
          {/* Left Midnight Navy Panel */}
          <div className="lg:col-span-5 bg-[#0B1324] text-white p-8 sm:p-10 flex flex-col justify-between gap-10 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#007A6E]/25 blur-3xl"
            />

            <div className="relative space-y-7">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#2DD4BF]">
                  Contact · DenkMee.com
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Meer weten of direct starten?
                </h2>
                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  Vul het formulier in voor een korte toelichting op hoe
                  DenkMee.com werkt, een vraag over het platform of om een van
                  de drie pakketten te bespreken.
                </p>
              </div>

              <div className="space-y-5 pt-2">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#007A6E]/20 border border-[#007A6E]/40 text-[#2DD4BF] shrink-0">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Ontwikkeld door</p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      VOVON development
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#007A6E]/20 border border-[#007A6E]/40 text-[#2DD4BF] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs text-[#94A3B8]">Vestigingsplaats</p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      Elburg, Nederland
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#007A6E]/20 border border-[#007A6E]/40 text-[#2DD4BF] shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs text-[#94A3B8]">
                      Vraag over een lopend project?
                    </p>
                    <p className="text-sm font-medium text-[#E2E8F0] mt-0.5">
                      Neem contact op met de initiatiefnemer op de projectkaart
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative pt-6 border-t border-white/10 text-xs text-[#94A3B8]">
              DenkMee.com is bedacht door{' '}
              <span className="text-white font-medium">
                VOVON development uit Elburg
              </span>
              .
            </div>
          </div>

          {/* Right Crisp Form Panel */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-[#FBFCFC] p-8 sm:p-10 space-y-5"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Uw naam *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Sanne de Vries"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-org"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Organisatie, gemeente of buurt
                </label>
                <input
                  id="contact-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Bijv. Gemeente Elburg / Wijkraad"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  E-mailadres
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="naam@voorbeeld.nl"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Telefoonnummer{' '}
                  <span className="font-normal text-[#64748B]">(Optioneel)</span>
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06 – 0000 0000"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-role"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Uw rol
                </label>
                <select
                  id="contact-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                >
                  {VISITOR_ROLES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="contact-category"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Gewenste optie of onderwerp
                </label>
                <select
                  id="contact-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
                >
                  {INQUIRY_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Uw vraag of verzoek om toelichting *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Vertel kort over uw vraag, project of welke optie uw interesse heeft..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E] focus:ring-2 focus:ring-[#007A6E]/15"
              />
              <p className="text-[11px] text-[#64748B] mt-1.5">
                Uw aanvraag wordt direct als overzichtelijk .txt-concept op uw
                apparaat gegenereerd.
              </p>
            </div>

            {errorMessage && (
              <p role="alert" className="text-xs font-medium text-[#991B1B]">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
            >
              <span>Aanvraag of vraag opstellen</span>
              <Send className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-[#64748B]">
              Geen ongevraagde opslag op een server — u behoudt volledige regie
              over uw bericht.
            </p>
          </form>
        </div>

        {generatedDraft && (
          <div className="bg-[#F7FAFA] border border-[#DCE5E4] rounded-2xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#007A6E]">
                Uw contactbericht staat klaar en is gedownload
                (denkmee-contactaanvraag.txt)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#007A6E]" />
                      <span>Gekopieerd</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopieer tekst</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadContactDraftTxt(generatedDraft)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#007A6E] bg-white border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Opnieuw downloaden</span>
                </button>
              </div>
            </div>
            <pre className="p-4 bg-white border border-[#E2ECEB] rounded-xl text-xs font-mono text-[#1E293B] whitespace-pre-wrap overflow-x-auto leading-relaxed">
              {generatedDraft}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
