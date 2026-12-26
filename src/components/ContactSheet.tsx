import { Film } from 'lucide-react';
import { type ProjectItem } from '../data/portfolio';
import { getImageFallback } from '../utils/drive';

/**
 * Original 35mm Darkroom Contact Sheet Strip — driven dynamically by live projects!
 * Hovering lights up any negative frame like a studio lightbox loupe; clicking opens the project.
 */
export function ContactSheet({
  projects,
  onSelectProject,
}: {
  projects: ProjectItem[];
  onSelectProject: (p: ProjectItem) => void;
}) {
  if (!projects.length) return null;
  const filmFrames = projects.slice(0, 8).map((p, idx) => ({
    frame: `${String(idx + 1).padStart(2, '0')}A`,
    meta: p.gear?.[0] ? `${p.gear[0]}${p.gear[1] ? ` · ${p.gear[1]}` : ''}` : 'FX3 · 35MM',
    project: p,
    label: p.title.toUpperCase(),
  }));
  const repeated = [...filmFrames, ...filmFrames];

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fbApplied) return;
    const fb = getImageFallback(img.src);
    if (fb) {
      img.dataset.fbApplied = '1';
      img.src = fb;
    }
  };

  return (
    <section id="contact-sheet" className="contact-sheet-strip" aria-label="35mm Contact Sheet">
      <div className="container cs-head">
        <div className="cs-title-group">
          <span className="meta" style={{ color: 'var(--acid)' }}>
            <Film size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
            35MM ARCHIVE · CONTACT SHEET
          </span>
          <h3>
            Hover to inspect negatives<span style={{ color: 'var(--acid)' }}>.</span>
          </h3>
        </div>
        <span className="meta" style={{ color: 'rgba(255,255,255,0.45)' }}>
          KODAK 2383 · ISO 800 · ROLL #26
        </span>
      </div>

      {/* Perforated filmstrip track */}
      <div className="filmstrip-viewport">
        <div className="sprocket-row top" aria-hidden="true" />

        <div className="filmstrip-marquee">
          {repeated.map((item, idx) => (
            <button
              key={`${item.frame}-${idx}`}
              type="button"
              className="negative-frame"
              onClick={() => onSelectProject(item.project)}
              data-cursor="INSPECT"
            >
              <div className="neg-meta-top">
                <span>▸ {item.frame}</span>
                <span>{item.meta}</span>
              </div>
              <div className="neg-img-wrap">
                <img src={item.project.cover} alt={item.label} loading="lazy" onError={handleImgError} />
                <span className="neg-loupe-tag">OPEN FRAME</span>
              </div>
              <div className="neg-meta-bottom">
                <span>{item.label}</span>
                <span style={{ color: 'var(--acid)' }}>{item.project.year}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="sprocket-row bottom" aria-hidden="true" />
      </div>
    </section>
  );
}
