import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { DEFAULT_CV, type FullCVData } from '../utils/cvStore';

/**
 * Swiss-Editorial Print-Ready Curriculum Vitae
 * Designed like an authentic Adobe InDesign A4 publication:
 * crisp pure white paper, deep charcoal ink, hairline rules, zero AI pills/cards.
 */
export function CVModal({
  open,
  onClose,
  cv = DEFAULT_CV,
}: {
  open: boolean;
  onClose: () => void;
  cv?: FullCVData;
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="cv2-backdrop cv2-printable"
      role="dialog"
      aria-modal="true"
      aria-label={`${cv.fullName} Curriculum Vitae`}
      onClick={onClose}
    >
      {/* Floating clean action bar (hidden on print) */}
      <div className="cv2-actionbar cv2-no-print" onClick={(e) => e.stopPropagation()}>
        <span className="cv2-action-label">
          CURRICULUM VITAE · A4 PRINT READY
        </span>
        <div className="cv2-action-btns">
          <button type="button" className="cv2-btn-primary" onClick={() => window.print()}>
            <Printer size={14} />
            Print / Save as PDF
          </button>
          <button
            type="button"
            className="cv2-btn-ghost"
            onClick={() => window.print()}
            title="Download PDF via Print dialog"
          >
            <Download size={14} />
            PDF
          </button>
          <button type="button" className="cv2-btn-ghost" onClick={onClose} aria-label="Close CV">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Crisp A4 White Publication Sheet */}
      <article className="cv2-paper" onClick={(e) => e.stopPropagation()}>
        {/* Editorial Masthead */}
        <header className="cv2-masthead">
          <div className="cv2-identity">
            {cv.showPhoto && cv.photoUrl && (
              <img
                src={cv.photoUrl}
                alt={cv.fullName}
                className="cv2-portrait"
              />
            )}
            <div>
              <h1 className="cv2-name">{cv.fullName}</h1>
              <p className="cv2-headline">{cv.headline}</p>
              {cv.availability && (
                <p className="cv2-avail">{cv.availability}</p>
              )}
            </div>
          </div>

          <address className="cv2-contact">
            <div>
              <span>Location</span>
              <strong>{cv.location}</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{cv.email}</strong>
            </div>
            <div>
              <span>Phone / WhatsApp</span>
              <strong dir="ltr">{cv.phone}</strong>
            </div>
            {(cv.instagram || cv.tiktok) && (
              <div>
                <span>Social</span>
                <strong>
                  {[cv.instagram && `IG ${cv.instagram}`, cv.tiktok && `TT ${cv.tiktok}`]
                    .filter(Boolean)
                    .join(' · ')}
                </strong>
              </div>
            )}
          </address>
        </header>

        {/* Double-hairline editorial rule */}
        <div className="cv2-rule-heavy" />

        {/* Two-column Swiss Grid */}
        <div className="cv2-body">
          {/* LEFT MAIN COLUMN (65%) */}
          <div className="cv2-main">
            {cv.summary && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Profile</h2>
                <p className="cv2-summary">{cv.summary}</p>
              </section>
            )}

            <section className="cv2-sec">
              <h2 className="cv2-sec-label">Experience</h2>
              <div className="cv2-exp-list">
                {cv.experience.map((exp) => (
                  <div key={exp.id} className="cv2-exp-item">
                    <div className="cv2-exp-top">
                      <div>
                        <h3 className="cv2-role">{exp.role}</h3>
                        <p className="cv2-company">
                          {exp.company}
                          {exp.location ? ` — ${exp.location}` : ''}
                        </p>
                      </div>
                      <span className="cv2-period">{exp.period}</span>
                    </div>
                    {exp.summary && <p className="cv2-exp-summary">{exp.summary}</p>}
                    {exp.highlights && exp.highlights.length > 0 && (
                      <ul className="cv2-bullets">
                        {exp.highlights.filter(Boolean).map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {cv.exhibitions && cv.exhibitions.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Exhibitions &amp; Selected Credits</h2>
                <ul className="cv2-plain-list cv2-cols-2">
                  {cv.exhibitions.filter(Boolean).map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* RIGHT INDEX SIDEBAR (35%) */}
          <aside className="cv2-aside">
            {cv.education && cv.education.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Education</h2>
                {cv.education.map((edu) => (
                  <div key={edu.id} className="cv2-edu-item">
                    <span className="cv2-period-sm">{edu.period}</span>
                    <h3 className="cv2-aside-title">{edu.degree}</h3>
                    <p className="cv2-aside-sub">{edu.institution}</p>
                    {edu.note && <p className="cv2-aside-note">{edu.note}</p>}
                  </div>
                ))}
              </section>
            )}

            {cv.skills && cv.skills.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Core Disciplines</h2>
                <div className="cv2-stack">
                  {cv.skills.map((sk) => (
                    <div key={sk.id}>
                      <h4 className="cv2-micro-head">{sk.label}</h4>
                      <p className="cv2-aside-text">{sk.items}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {cv.software && cv.software.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Post-Production Suite</h2>
                <p className="cv2-aside-text">{cv.software.filter(Boolean).join(' · ')}</p>
              </section>
            )}

            {cv.equipment && cv.equipment.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Primary Kit</h2>
                <ul className="cv2-plain-list">
                  {cv.equipment.filter(Boolean).map((eq, i) => (
                    <li key={i}>{eq}</li>
                  ))}
                </ul>
              </section>
            )}

            {cv.certifications && cv.certifications.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Certifications</h2>
                <ul className="cv2-plain-list">
                  {cv.certifications.filter(Boolean).map((cert, i) => (
                    <li key={i}>{cert}</li>
                  ))}
                </ul>
              </section>
            )}

            {cv.languages && cv.languages.length > 0 && (
              <section className="cv2-sec">
                <h2 className="cv2-sec-label">Languages</h2>
                <ul className="cv2-plain-list">
                  {cv.languages.filter(Boolean).map((lang, i) => (
                    <li key={i}>{lang}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>

        {/* Crisp Colophon Footer */}
        <footer className="cv2-footer">
          <span>{cv.fullName} — Curriculum Vitae</span>
          <span>Updated {cv.updatedYear || '2026'}</span>
        </footer>
      </article>
    </div>
  );
}
