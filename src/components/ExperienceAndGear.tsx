import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Minus, Plus, X } from 'lucide-react';
import {
  EXPERIENCE_LIST,
  GEAR_AND_AWARDS,
  type ExperienceCredential,
  type ExperienceItem,
  type ProjectItem,
} from '../data/portfolio';
import { type FullCVData } from '../utils/cvStore';

export function ExperienceAndGear({
  projects,
  cv,
  onOpenCV,
  onSelectProject,
}: {
  projects: ProjectItem[];
  cv?: FullCVData;
  onOpenCV: () => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  // Reflect live CV Experience & Kit edits immediately across the Experience & Gear sections!
  const experienceList: ExperienceItem[] = cv?.experience?.length
    ? cv.experience.map((e) => ({
        id: e.id,
        period: e.period,
        role: e.role,
        company: e.company,
        location: e.location,
        description: e.summary,
        credentialsCount: `${e.highlights.length} highlight${e.highlights.length === 1 ? '' : 's'}`,
        credentials: e.highlights.map((h) => ({
          issuer: e.company || 'Highlight',
          title: h,
          year: e.period.split('–')[0]?.trim() || '',
          type: 'Highlight',
          summary: e.summary,
          details: [h],
        })),
      }))
    : EXPERIENCE_LIST;

  const gearList = cv
    ? [
        {
          ...GEAR_AND_AWARDS[0],
          specs: cv.equipment?.length ? cv.equipment : GEAR_AND_AWARDS[0].specs,
        },
        {
          ...GEAR_AND_AWARDS[1],
          specs: cv.software?.length ? cv.software : GEAR_AND_AWARDS[1].specs,
        },
      ]
    : GEAR_AND_AWARDS;

  const [openId, setOpenId] = useState<string>(experienceList[0]?.id || '');
  const [activeCred, setActiveCred] = useState<ExperienceCredential | null>(null);
  const lightSheetRef = useRef<HTMLElement>(null);
  const darkSheetRef = useRef<HTMLElement>(null);

  // Subtle scroll-linked tuck-under scale as incoming sheets glide over
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth <= 980) return;
      const updateTuck = (el: HTMLElement | null, nextEl: HTMLElement | null) => {
        if (!el || !nextEl) return;
        const nextTop = nextEl.getBoundingClientRect().top;
        const vh = window.innerHeight;
        const overlap = Math.min(1, Math.max(0, 1 - nextTop / vh));
        const scale = 1 - overlap * 0.045;
        const brightness = 1 - overlap * 0.24;
        el.style.transform = `scale(${scale.toFixed(4)})`;
        el.style.filter = `brightness(${brightness.toFixed(3)})`;
      };
      updateTuck(lightSheetRef.current, darkSheetRef.current);
      const contactEl = document.getElementById('contact');
      updateTuck(darkSheetRef.current, contactEl);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Stacked Sheet 1: Warm-Cream Light Experience Sheet */}
      <section
        id="experience"
        ref={lightSheetRef}
        className="stacked-sheet sheet-light tuck-sheet"
      >
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow-script">My journey</span>
              <h2 className="section-heading">
                Experience<span className="dot">.</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenCV}
              className="cv-btn-dark"
              style={{ height: 48, padding: '0 22px', fontSize: 14 }}
              data-cursor="CV"
            >
              Open Full CV / Resume
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="dashed-rule-cap" />

          <div>
            {experienceList.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className={`exp-row ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="exp-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                  >
                    <span className="exp-period">{item.period}</span>
                    <div>
                      <h3 className="exp-role">{item.role}</h3>
                      <div className="exp-sub">
                        <span>{item.company}</span>
                        <span className="count">{item.credentialsCount}</span>
                      </div>
                    </div>
                    <span className="exp-toggle-icon" aria-hidden="true">
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="exp-panel">
                      <div />
                      <div>
                        <p className="exp-desc">{item.description}</p>
                        <div className="cred-box">
                          {item.credentials.map((cred) => (
                            <button
                              key={cred.title}
                              type="button"
                              className="cred-row"
                              onClick={() => setActiveCred(cred)}
                              data-cursor="OPEN"
                            >
                              <div className="cred-row-left">
                                <span className="cred-issuer">{cred.issuer}</span>
                                <strong style={{ fontSize: 14.5 }}>{cred.title}</strong>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span className="meta" style={{ fontSize: 11, color: '#666' }}>
                                  {cred.year}
                                </span>
                                <Plus size={16} />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Original Client Trust Bar & Director Quotes inside Cream Sheet */}
        <div className="client-trust-block">
          <div className="client-logos-row">
            <span className="meta" style={{ color: 'var(--olive)', fontSize: 10.5 }}>TRUSTED BY</span>
            {['APEX MOTORS', 'NOIR ATELIER', 'PULSE RECORDS', 'MAISON KAYAN', 'FRAMEHOUSE'].map((brand) => (
              <span key={brand} className="client-wordmark">{brand}</span>
            ))}
          </div>

          <div className="quotes-grid">
            <blockquote className="dir-quote">
              <p>“Hamdy turned a late-night street shoot into the sharpest commercial film our brand has ever launched.”</p>
              <footer>— Karim M., Marketing Director · Apex Motors</footer>
            </blockquote>
            <blockquote className="dir-quote">
              <p>“Rare mix of lighting discipline on set and ruthless pacing in the edit suite. Always delivers ahead of schedule.”</p>
              <footer>— Salma N., Creative Lead · Noir Atelier</footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Stacked Sheet 2: Dark Kit & Post-Production Suite */}
      <section
        id="gear"
        ref={darkSheetRef}
        className="stacked-sheet sheet-dark tuck-sheet"
      >
        <div className="container">
          <div style={{ marginBottom: 'clamp(28px, 4vh, 48px)' }}>
            <span className="eyebrow-script">Production</span>
            <h2 className="section-heading">
              Kit &amp; Gear<span className="dot">.</span>
            </h2>
          </div>

          <div style={{ borderTop: '1px solid var(--line)' }}>
            {gearList.map((item) => (
              <div key={item.id} className="gear-row">
                <span className="meta" style={{ color: 'var(--acid)' }}>
                  {item.meta}
                </span>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.details}</p>
                  <div className="gear-specs-list">
                    {item.specs.map((sp) => (
                      <span key={sp}>{sp}</span>
                    ))}
                  </div>
                </div>

                <div>
                  {item.projectId ? (
                    <button
                      type="button"
                      className="pill"
                      onClick={() => {
                        const found = projects.find((p) => p.id === item.projectId) || projects[0];
                        if (found) onSelectProject(found);
                      }}
                      data-cursor="VIEW"
                    >
                      View result
                      <ArrowUpRight size={15} />
                    </button>
                  ) : (
                    <button type="button" className="pill" onClick={onOpenCV} data-cursor="CV">
                      Full kit in CV
                      <ArrowUpRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Light-mode Credential Viewer Modal */}
      {activeCred && (
        <div
          className="cv-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCred(null)}
        >
          <div
            className="cv-sheet"
            style={{ maxWidth: 560 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cv-toolbar">
              <span className="meta" style={{ color: 'var(--olive)' }}>
                {activeCred.type} · {activeCred.year}
              </span>
              <button
                type="button"
                className="cv-btn-outline"
                style={{ height: 36, padding: '0 12px' }}
                onClick={() => setActiveCred(null)}
              >
                <X size={15} />
                Close
              </button>
            </div>

            <span className="meta" style={{ color: '#666' }}>
              {activeCred.issuer}
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-space)',
                fontSize: 28,
                lineHeight: 1.15,
                margin: '8px 0 14px',
                letterSpacing: '-0.03em',
              }}
            >
              {activeCred.title}
            </h3>
            <p style={{ color: '#333', lineHeight: 1.65, fontSize: 15 }}>
              {activeCred.summary}
            </p>

            <div className="cv-section-title">Key deliverables &amp; skills</div>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#222', lineHeight: 1.85 }}>
              {activeCred.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
