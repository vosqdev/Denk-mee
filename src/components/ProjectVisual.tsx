import { useEffect, useState } from 'react';
import { resolveProjectSketchImage } from '../data/seedProjects';
import { Project } from '../types/participation';

interface ProjectVisualProps {
  project: Project;
  className?: string;
}

export function ProjectVisual({
  project,
  className = 'aspect-[4/3]',
}: ProjectVisualProps) {
  const { imageUrl, imageAlt } = resolveProjectSketchImage(project);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EEF4F3] ${className}`}>
        <img
          src={imageUrl}
          alt={imageAlt ?? `Projectschets voor ${project.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#EEF5F4] border-b border-[#E2ECEB] flex items-center justify-center ${className}`}
      aria-label={`Architectuurschets voor ${project.title}`}
    >
      {project.visualTheme === 'solar' ? (
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="#EEF5F4" />
          <line x1="0" y1="226" x2="400" y2="226" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="322" cy="72" r="28" fill="#DDF0EC" stroke="#007A6E" strokeWidth="1.5" />
          <circle cx="322" cy="72" r="14" fill="#007A6E" fillOpacity="0.16" />
          <polygon
            points="54,226 54,154 198,108 342,154 342,226"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <g fill="#0B1324" fillOpacity="0.9" stroke="#EEF5F4" strokeWidth="1.5">
            <polygon points="88,150 186,118 192,135 94,167" />
            <polygon points="204,118 302,150 296,167 198,135" />
            <polygon points="100,174 192,144 198,160 106,190" />
            <polygon points="204,144 296,174 290,190 198,160" />
          </g>
          <rect x="86" y="198" width="46" height="28" fill="#E2ECEB" stroke="#94A3B8" strokeWidth="1" />
          <rect x="148" y="198" width="104" height="28" fill="#F8FAFA" stroke="#94A3B8" strokeWidth="1" />
          <rect x="268" y="198" width="46" height="28" fill="#E2ECEB" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="34" cy="204" r="16" fill="#D1EAE4" stroke="#007A6E" strokeWidth="1.2" />
          <line x1="34" y1="212" x2="34" y2="226" stroke="#007A6E" strokeWidth="1.5" />
          <circle cx="368" cy="206" r="14" fill="#D1EAE4" stroke="#007A6E" strokeWidth="1.2" />
          <line x1="368" y1="214" x2="368" y2="226" stroke="#007A6E" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-hidden="true"
        >
          <rect width="400" height="300" fill="#EEF5F4" />
          <g stroke="#DCE8E6" strokeWidth="1">
            <line x1="80" y1="0" x2="80" y2="300" />
            <line x1="160" y1="0" x2="160" y2="300" />
            <line x1="240" y1="0" x2="240" y2="300" />
            <line x1="320" y1="0" x2="320" y2="300" />
            <line x1="0" y1="75" x2="400" y2="75" />
            <line x1="0" y1="150" x2="400" y2="150" />
            <line x1="0" y1="225" x2="400" y2="225" />
          </g>
          <rect x="64" y="68" width="112" height="84" fill="#FFFFFF" stroke="#0B1324" strokeWidth="1.5" />
          <rect x="196" y="68" width="140" height="52" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="196" y="138" width="140" height="94" fill="#D1EAE4" fillOpacity="0.65" stroke="#007A6E" strokeWidth="1.5" />
          <rect x="64" y="172" width="112" height="60" fill="#E6F0EE" stroke="#007A6E" strokeWidth="1.5" />
          <circle cx="120" cy="110" r="18" fill="#0B1324" fillOpacity="0.1" stroke="#0B1324" strokeWidth="1.5" />
          <circle cx="266" cy="185" r="22" fill="#007A6E" fillOpacity="0.16" stroke="#007A6E" strokeWidth="1.5" />
        </svg>
      )}

      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#475569]">
        <span className="font-mono">{project.neighborhood}</span>
        <span>Projectschets</span>
      </div>
    </div>
  );
}
