import { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  X,
} from 'lucide-react';
import {
  buildOpenStreetMapDirectUrl,
  buildOpenStreetMapEmbedUrl,
} from '../data/seedProjects';
import { Project } from '../types/participation';
import { ProjectVisual } from './ProjectVisual';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  isAdmin?: boolean;
  onEditProject?: (project: Project) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  isAdmin = false,
  onEditProject,
}: ProjectDetailModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const mapEmbedUrl = buildOpenStreetMapEmbedUrl(
    project.location.latitude,
    project.location.longitude
  );
  const mapDirectUrl = buildOpenStreetMapDirectUrl(
    project.location.latitude,
    project.location.longitude
  );

  const handleCopyInitiatorEmail = async () => {
    try {
      await navigator.clipboard.writeText(project.initiator.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0B1324]/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white border border-[#E2ECEB] rounded-3xl shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky modal header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#E8EFEF] px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#475569] truncate">
              <span className="font-mono font-semibold text-[#007A6E]">
                Projectkaart · {project.code}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{project.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{project.neighborhood}</span>
              <span aria-hidden="true"> · </span>
              <span>{project.phase}</span>
            </p>
            <h2
              id="project-modal-title"
              className="text-lg sm:text-xl font-bold text-[#0B1324] truncate"
            >
              {project.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && onEditProject && (
              <button
                type="button"
                onClick={() => onEditProject(project)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1324] bg-[#F7FAFA] border border-[#DCE5E4] hover:border-[#007A6E] hover:text-[#007A6E] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Bewerken</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Sluit projectkaart"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#475569] hover:text-[#0B1324] hover:bg-[#F2F7F6] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Stamkaart top grid: Project information + OpenStreetMap location */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Visual + Project summary + Stamgegevens */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
                <div className="sm:col-span-5 rounded-2xl overflow-hidden border border-[#E8EFEF]">
                  <ProjectVisual
                    project={project}
                    className="aspect-[4/3] sm:h-full"
                  />
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <p className="text-xs font-semibold text-[#007A6E]">
                    Projectinformatie
                  </p>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    {project.description}
                  </p>
                  <div className="pt-1">
                    <a
                      href={project.projectWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007A6E] hover:text-[#006359] underline underline-offset-4 break-all"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Bezoek projectwebsite ({project.projectWebsiteLabel})
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Structured Stamgegevens list */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-b border-[#E8EFEF] py-4 text-sm">
                <div>
                  <dt className="text-xs text-[#64748B]">Projectkenmerk</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#0B1324] mt-0.5">
                    {project.code}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Status & fase</dt>
                  <dd className="font-semibold text-[#007A6E] mt-0.5">
                    {project.phase} · Reageren t/m {project.closingDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Buurt & gemeente</dt>
                  <dd className="text-[#0F172A] mt-0.5">
                    {project.neighborhood}, {project.municipality}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Thema</dt>
                  <dd className="text-[#0F172A] mt-0.5">{project.category}</dd>
                </div>
              </dl>

              <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-2xl p-4">
                <p className="text-xs font-semibold text-[#007A6E] mb-1">
                  Centrale participatievraag
                </p>
                <p className="text-sm leading-relaxed text-[#0F172A]">
                  {project.question}
                </p>
              </div>
            </div>

            {/* Right: Interactive OpenStreetMap card */}
            <div className="lg:col-span-5 flex flex-col border border-[#E2ECEB] rounded-2xl overflow-hidden bg-[#F7FAFA]">
              <div className="px-4 py-3 bg-white border-b border-[#E8EFEF] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-[#007A6E] shrink-0" />
                  <span className="text-xs font-semibold text-[#0B1324] truncate">
                    Locatie op OpenStreetMap
                  </span>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-[#64748B] shrink-0">
                  {project.location.latitude.toFixed(4)},{' '}
                  {project.location.longitude.toFixed(4)}
                </span>
              </div>

              <div className="relative flex-1 min-h-[240px] bg-[#EEF5F4]">
                <iframe
                  title={`OpenStreetMap locatiekaart voor ${project.title}`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full min-h-[240px] border-0"
                />
              </div>

              <div className="px-4 py-3 bg-white border-t border-[#E8EFEF] space-y-1.5">
                <p className="text-xs font-medium text-[#0B1324]">
                  {project.location.address}
                </p>
                <a
                  href={mapDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007A6E] hover:text-[#006359] underline underline-offset-4"
                >
                  <span>Open grotere kaart in OpenStreetMap</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Initiatiefnemer & Vragen/opmerkingen referral block */}
          <div className="bg-[#0B1324] text-white rounded-2xl p-6 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-2.5">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#2DD4BF]">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Initiatiefnemer & contact bij vragen of opmerkingen</span>
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {project.initiator.name}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {project.initiator.role} · Contactpersoon:{' '}
                  <span className="font-medium text-white">
                    {project.initiator.contactPerson}
                  </span>
                </p>
                <p className="text-sm leading-relaxed text-[#CBD5E1] pt-1">
                  {project.initiator.note}
                </p>
              </div>

              <div className="lg:col-span-5 bg-white text-[#0F172A] rounded-2xl p-4 space-y-3 text-xs">
                <p className="font-semibold text-[#0B1324]">
                  Vragen of opmerkingen over dit project?
                </p>
                <div className="space-y-2 text-[#334155]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
                      <span className="font-mono truncate">
                        {project.initiator.email}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyInitiatorEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#007A6E] border border-[#DCE5E4] hover:bg-[#F2F7F6] rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3 h-3 text-[#007A6E]" />
                          <span>Gekopieerd</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Kopieer</span>
                        </>
                      )}
                    </button>
                  </div>

                  {project.initiator.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#007A6E] shrink-0" />
                      <span className="font-mono tabular-nums">
                        {project.initiator.phone}
                      </span>
                    </p>
                  )}

                  <a
                    href={project.projectWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold text-[#007A6E] hover:text-[#006359] underline underline-offset-4 pt-1"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>Projectwebsite openen</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Project Timeline */}
          <div className="border-t border-[#E8EFEF] pt-5">
            <h3 className="text-sm font-semibold text-[#0B1324] mb-4">
              Tijdlijn van dit project
            </h3>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {project.timeline.map((step, index) => (
                <li
                  key={`${step.label}-${index}`}
                  className="flex flex-col gap-1.5 pr-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-mono font-semibold tabular-nums shrink-0 ${
                        step.current
                          ? 'bg-[#007A6E] text-white'
                          : step.completed
                          ? 'bg-[#E6F4F1] text-[#007A6E]'
                          : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#64748B]">
                      {step.period}
                    </span>
                  </div>
                  <span
                    className={`text-sm ${
                      step.current
                        ? 'font-semibold text-[#007A6E]'
                        : step.completed
                        ? 'font-medium text-[#0B1324]'
                        : 'text-[#475569]'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {step.current
                      ? 'Huidige stap'
                      : step.completed
                      ? 'Afgerond'
                      : 'Gepland'}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
