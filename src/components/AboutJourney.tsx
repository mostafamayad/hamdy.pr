import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { CV_DATA, JOURNEY_STOPS, PROFILE, SKILLS_LIST } from '../data/portfolio';
import { type FullCVData } from '../utils/cvStore';
import { FacebookIcon, InstagramIcon, TikTokIcon } from './SocialIcons';
import { TerrainScene } from './TerrainScene';

export function AboutJourney({
  onOpenCV,
  cv,
}: {
  onOpenCV: () => void;
  cv?: FullCVData;
}) {
  const displayLocation = cv?.location || PROFILE.location;
  const displayHandle = cv?.instagram || PROFILE.handle;
  const displayTiktok = cv?.tiktok || PROFILE.tiktokHandle;
  const displayPhoto = cv?.photoUrl || './images/portrait-hamdy.jpg';
  const displaySkills =
    cv?.skills?.length
      ? [
          ...cv.skills.map((s) => ({ group: s.label, items: s.items })),
          ...(cv.languages?.length
            ? [{ group: 'Languages', items: cv.languages.join(' · ') }]
            : []),
        ]
      : SKILLS_LIST;
  const primaryEdu = cv?.education?.[0] || {
    degree: CV_DATA.education.degree,
    institution: CV_DATA.education.school,
    period: CV_DATA.education.year,
    note: CV_DATA.education.note,
  };
  const displayCerts = cv?.certifications?.length ? cv.certifications : CV_DATA.certificates;
  const displayExhibitions = cv?.exhibitions?.length ? cv.exhibitions : CV_DATA.exhibitions;
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStop, setActiveStop] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el || window.innerWidth <= 980) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = raw;
      const idx = Math.min(JOURNEY_STOPS.length - 1, Math.floor(raw * JOURNEY_STOPS.length));
      setActiveStop(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToStop = (idx: number) => {
    setActiveStop(idx);
    const el = sectionRef.current;
    if (!el || window.innerWidth <= 980) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = el.offsetTop + (idx / JOURNEY_STOPS.length) * scrollable + 24;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const flip = activeStop % 2 === 1;

  return (
    <section id="about" ref={sectionRef} className="about-journey">
      <div className="journey-sticky">
        <div className="grain-layer" />
        {/* Real Three.js 3D dotted rolling terrain + neon-lime road */}
        <TerrainScene progressRef={progressRef} />

        <div className="journey-stage">
          <div className={`journey-grid ${flip ? 'flip' : ''}`} key={activeStop}>
            {/* Copy Column */}
            <div className="journey-copy">
              {activeStop === 0 && (
                <>
                  <span className="eyebrow-script">Hello!</span>
                  <h2 className="section-heading">
                    About me<span className="dot">.</span>
                  </h2>
                  <p className="journey-lead">
                    {PROFILE.bioLead}{' '}
                    <span className="accent">{displayLocation}</span>.
                  </p>
                  {PROFILE.bioParagraphs.map((p, i) => (
                    <p key={i} className="journey-body">
                      {p}
                    </p>
                  ))}
                  <div style={{ marginTop: 26 }}>
                    <button type="button" onClick={onOpenCV} className="pill pill-lg" data-cursor="CV">
                      View full CV
                      <span className="arrow arrow-down">
                        <ArrowDown size={16} />
                      </span>
                    </button>
                  </div>
                </>
              )}

              {activeStop === 1 && (
                <>
                  <span className="eyebrow-script">On camera</span>
                  <h2 className="section-heading">
                    Content<span className="dot">.</span>
                  </h2>
                  <p className="journey-lead">
                    Sharing behind-the-scenes lighting breakdowns, color grades &amp; reels on{' '}
                    <span className="accent">{displayHandle}</span> &amp;{' '}
                    <span className="accent">{displayTiktok}</span>.
                  </p>
                  <p className="journey-body">
                    I document real shoots, camera rigs, DaVinci Resolve node trees, and visual storytelling tips built for fellow filmmakers and brands looking to elevate their presence.
                  </p>
                </>
              )}

              {activeStop === 2 && (
                <>
                  <span className="eyebrow-script">My toolkit</span>
                  <h2 className="section-heading">
                    Skills<span className="dot">.</span>
                  </h2>
                  <dl className="skills-dl">
                    {displaySkills.map((s) => (
                      <div key={s.group}>
                        <dt>{s.group}</dt>
                        <dd>{s.items}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}

              {activeStop === 3 && (
                <>
                  <span className="eyebrow-script">Studies</span>
                  <h2 className="section-heading">
                    Education<span className="dot">.</span>
                  </h2>
                  <p className="journey-lead">
                    {primaryEdu.degree} —{' '}
                    <span className="accent">{primaryEdu.period}</span>
                  </p>
                  <p className="journey-body">{primaryEdu.institution}</p>
                  <p className="journey-body">{primaryEdu.note}</p>
                </>
              )}

              {activeStop === 4 && (
                <>
                  <span className="eyebrow-script">Training</span>
                  <h2 className="section-heading">
                    Certificates<span className="dot">.</span>
                  </h2>
                  <ul className="simple-list">
                    {displayCerts.map((cert, i) => (
                      <li key={`${cert}-${i}`}>
                        <span>{cert}</span>
                        <span className="year">Verified</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {activeStop === 5 && (
                <>
                  <span className="eyebrow-script">In person</span>
                  <h2 className="section-heading">
                    Exhibitions<span className="dot">.</span>
                  </h2>
                  <ul className="simple-list">
                    {displayExhibitions.map((ev, i) => (
                      <li key={`${ev}-${i}`}>
                        <span>{ev}</span>
                        <span className="year">Showcase</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* Visual Column */}
            <div className="journey-visual">
              {activeStop === 0 && (
                <FloatingMatrixPortrait src={displayPhoto} alt={cv?.fullName || 'Hamdy Fayed'} />
              )}

              {activeStop === 1 && (
                <div className="social-float-grid">
                  <TiltSocialTile
                    href={PROFILE.socials[0].href}
                    label="Instagram"
                    handle={displayHandle}
                    accent="#e8a848"
                    icon={<InstagramIcon size={34} />}
                    initialClass="tile-ig"
                  />
                  <TiltSocialTile
                    href={PROFILE.socials[1].href}
                    label="TikTok"
                    handle={displayTiktok}
                    accent="#64b5c6"
                    icon={<TikTokIcon size={34} />}
                    initialClass="tile-tt"
                  />
                  <TiltSocialTile
                    href={PROFILE.socials[2].href}
                    label="Facebook"
                    handle="Hamdy Fayed"
                    accent="#e8a848"
                    icon={<FacebookIcon size={32} />}
                    initialClass="tile-fb"
                  />
                </div>
              )}

              {activeStop >= 2 && (
                <div className="visual-ring-card">
                  <span className="ring-orbit" aria-hidden="true" />
                  <span className="meta" style={{ color: 'var(--muted)', marginBottom: 10 }}>
                    {JOURNEY_STOPS[activeStop].index} · {JOURNEY_STOPS[activeStop].label}
                  </span>
                  <div className="visual-ring-stat">
                    {activeStop === 2 && '4K'}
                    {activeStop === 3 && '5+'}
                    {activeStop === 4 && '04'}
                    {activeStop === 5 && '140+'}
                  </div>
                  <p style={{ color: 'var(--text-soft)', fontSize: 13.5, margin: '12px 0 0', maxWidth: 210 }}>
                    {activeStop === 2 && 'Full photo & video pipeline from capture to master.'}
                    {activeStop === 3 && 'Years mastering light, pacing & visual storytelling.'}
                    {activeStop === 4 && 'Specialized post-production & lighting certifications.'}
                    {activeStop === 5 && 'Commercial shoots, music visuals & cuts delivered.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Stepper Bar */}
        <div className="journey-stepper">
          <span className="meta" style={{ color: 'rgba(255,255,255,0.82)', minWidth: 64 }}>
            {JOURNEY_STOPS[activeStop].index} / 06
          </span>

          <div className="stepper-track">
            {JOURNEY_STOPS.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                className={`stepper-node ${idx === activeStop ? 'active' : ''}`}
                onClick={() => jumpToStop(idx)}
              >
                <span className="stepper-dot" />
                <span>{stop.label}</span>
              </button>
            ))}
          </div>

          <a
            href={activeStop === 5 ? '#services' : undefined}
            onClick={(e) => {
              if (activeStop < 5) {
                e.preventDefault();
                jumpToStop(activeStop + 1);
              }
            }}
            className="meta"
            style={{ color: 'var(--acid)', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            {activeStop === 5 ? 'Services ↓' : 'Next ↓'}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * High-Definition Photorealistic Halftone Dot-Matrix Portrait of Hamdy Fayed.
 * Uses a fine 3.5px micro-dot grid with TRUE RGB + contrast-boosted luminance
 * (never inverted!), so his face, glasses, hair, beard, shirt, and suit render
 * razor-sharp and unmistakably recognizable while reacting smoothly to the mouse.
 */
function FloatingMatrixPortrait({ src, alt }: { src: string; alt: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dotMode, setDotMode] = useState(false);

  useEffect(() => {
    // Only compute the high-detail dot-matrix when the user toggles Matrix View!
    if (!dotMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Dot {
      x: number;
      y: number;
      ox: number;
      oy: number;
      vx: number;
      vy: number;
      r: number;
      color: string;
    }

    let dots: Dot[] = [];
    let raf = 0;
    const isMobile = window.innerWidth <= 820 || window.matchMedia('(pointer: coarse)').matches;
    const mouse = { x: -999, y: -999, active: false };
    const W = isMobile ? 360 : 520;
    const H = W;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const img = new Image();
    img.src = src;
    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const octx = off.getContext('2d')!;
      // Preserve 1:1 aspect ratio with upper framing for head & shoulders
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) * 0.22;
      octx.drawImage(img, dx, dy, dw, dh);
      const data = octx.getImageData(0, 0, W, H).data;

      const step = isMobile ? 5 : 4;
      dots = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          const nx = (x / W - 0.5) * 2;
          const ny = (y / H - 0.48) * 2;
          // Soft organic vignette keeps subject centered & sky softly fading out
          const radial = Math.max(0, 1 - Math.pow(nx * nx * 0.92 + ny * ny * 0.88, 2.2));
          if (radial <= 0.06) continue;

          const idx = (y * W + x) * 4;
          const r0 = data[idx];
          const g0 = data[idx + 1];
          const b0 = data[idx + 2];
          const lum = (r0 * 0.299 + g0 * 0.587 + b0 * 0.114) / 255;

          // Keep true natural tonal contrast + subtle edge sharpen
          const rIdx = (y * W + Math.min(W - 1, x + step)) * 4;
          const dIdx = (Math.min(H - 1, y + step) * W + x) * 4;
          const lRight = (data[rIdx] * 0.299 + data[rIdx + 1] * 0.587 + data[rIdx + 2] * 0.114) / 255;
          const lDown = (data[dIdx] * 0.299 + data[dIdx + 1] * 0.587 + data[dIdx + 2] * 0.114) / 255;
          const edge = Math.min(1, (Math.abs(lum - lRight) + Math.abs(lum - lDown)) * 3.2);

          // Blend real image hue slightly graded toward Kodak Amber warmth
          const warmR = Math.min(255, Math.round(r0 * 1.06 + 10));
          const warmG = Math.min(255, Math.round(g0 * 1.01 + 4));
          const warmB = Math.min(255, Math.round(b0 * 0.92));

          // Dot size tracks true brightness + edge detail -> sharp face, glasses, collar & suit!
          // Smooth radial vignette with zero hard rectangular sky cuts!
          const vis = Math.max(0.24, lum * 0.9 + edge * 0.5);
          const radius = Math.max(0.55, Math.min(1.9, vis * (step * 0.46)));
          const alpha = Math.min(0.98, radial * (0.42 + lum * 0.42 + edge * 0.3));

          // Slightly lift dark navy/hair so the whole portrait keeps crisp tactile dot detail
          const liftR = Math.min(255, Math.round(warmR + (1 - lum) * 24));
          const liftG = Math.min(255, Math.round(warmG + (1 - lum) * 22));
          const liftB = Math.min(255, Math.round(warmB + (1 - lum) * 26));

          dots.push({
            x,
            y,
            ox: x,
            oy: y,
            vx: 0,
            vy: 0,
            r: radius,
            color:
              edge > 0.28
                ? `rgba(244, 196, 117, ${Math.min(1, alpha + 0.16)})`
                : `rgba(${liftR}, ${liftG}, ${liftB}, ${alpha.toFixed(2)})`,
          });
        }
      }
      renderStatic();
    };

    const renderStatic = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let settling = false;
    const draw = () => {
      if (!mouse.active && !settling) {
        raf = 0;
        return;
      }
      let moved = false;
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        if (mouse.active) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 56 && dist > 0) {
            const f = (56 - dist) / 56;
            d.vx += (dx / dist) * f * 3.4;
            d.vy += (dy / dist) * f * 3.4;
            moved = true;
          }
        }
        const rx = d.ox - d.x;
        const ry = d.oy - d.y;
        if (Math.abs(rx) > 0.08 || Math.abs(ry) > 0.08 || Math.abs(d.vx) > 0.08 || Math.abs(d.vy) > 0.08) {
          d.vx += rx * 0.14;
          d.vy += ry * 0.14;
          d.vx *= 0.78;
          d.vy *= 0.78;
          d.x += d.vx;
          d.y += d.vy;
          moved = true;
        } else {
          d.x = d.ox;
          d.y = d.oy;
          d.vx = 0;
          d.vy = 0;
        }
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      settling = moved;
      if (mouse.active || settling) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * W;
      mouse.y = ((e.clientY - r.top) / r.height) * H;
      mouse.active = true;
      kick();
    };
    const onLeave = () => {
      mouse.x = -999;
      mouse.y = -999;
      mouse.active = false;
      settling = true;
      kick();
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [src, dotMode]);

  return (
    <div
      className="frameless-portrait real-square"
      onClick={() => setDotMode((v) => !v)}
      data-cursor={dotMode ? 'PHOTO' : 'MATRIX'}
    >
      <img
        src={src}
        alt={alt}
        className="studio-portrait-reveal"
        style={{
          opacity: dotMode ? 0 : 1,
          inset: 0,
          width: '100%',
          height: '100%',
          objectPosition: 'center 20%',
          filter: 'contrast(1.06) saturate(0.95)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="matrix-portrait-canvas"
        style={{
          opacity: dotMode ? 1 : 0,
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          borderRadius: 30,
        }}
      />
      <span className="portrait-float-pill">
        {dotMode ? 'HD DOT MATRIX · TAP FOR PHOTO' : 'HAMDY FAYED · TAP FOR MATRIX'}
      </span>
    </div>
  );
}

function TiltSocialTile({
  href,
  label,
  handle,
  accent,
  icon,
  initialClass,
}: {
  href: string;
  label: string;
  handle: string;
  accent: string;
  icon: React.ReactNode;
  initialClass: string;
}) {
  const [rot, setRot] = useState({ rx: 0, ry: 0 });
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`social-glass-tile ${initialClass}`}
      style={{
        ['--tile-accent' as string]: accent,
        transform: `perspective(900px) rotateX(${rot.rx}deg) rotateY(${rot.ry}deg)`,
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        setRot({ rx: -ny * 18, ry: nx * 18 });
      }}
      onPointerLeave={() => setRot({ rx: 0, ry: 0 })}
      data-cursor="OPEN"
    >
      <div className="tile-icon-glow" style={{ color: accent }}>
        {icon}
      </div>
      <strong>{label}</strong>
      <span className="meta">
        {handle} <ArrowUpRight size={12} style={{ display: 'inline' }} />
      </span>
    </a>
  );
}
