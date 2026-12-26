import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Camera, Pause, Play, RotateCcw } from 'lucide-react';
import { type ProjectItem } from '../data/portfolio';

export function Services({
  projects,
  onSelectProject,
}: {
  projects: ProjectItem[];
  onSelectProject: (p: ProjectItem) => void;
}) {
  // Service 01: DaVinci Resolve / Premiere Studio Timeline
  const [playing, setPlaying] = useState(true);
  const [playhead, setPlayhead] = useState(22);
  const [graded, setGraded] = useState(true);
  const [reelIdx, setReelIdx] = useState(0);
  const waveRef = useRef<HTMLCanvasElement>(null);
  const scopeRef = useRef<HTMLCanvasElement>(null);

  // Service 02: Interactive Strobe Lighting Rig & Viewfinder
  const [lightPos, setLightPos] = useState({ x: 74, y: 24 });
  const [exposure, setExposure] = useState(106);
  const [warmth, setWarmth] = useState(0);
  const [aspect, setAspect] = useState<'16/9.4' | '21/9' | '4/3'>('16/9.4');
  const [shutterFlash, setShutterFlash] = useState(false);
  const histRef = useRef<HTMLCanvasElement>(null);
  const padDragRef = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  const editClips = projects.length >= 3 ? [projects[0], projects[Math.min(3, projects.length - 1)], projects[Math.min(2, projects.length - 1)]] : projects;
  const currentReel = editClips[reelIdx % Math.max(1, editClips.length)] || projects[0];
  const fashionRef = projects[1] || projects[0];

  // Pause timeline timer completely when Services section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Auto-play timeline (only when visible!)
  useEffect(() => {
    if (!playing || !inView) return;
    const id = window.setInterval(() => {
      setPlayhead((p) => {
        if (p >= 99) {
          setReelIdx((r) => (r + 1) % editClips.length);
          return 0;
        }
        return p + 1.4;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, inView, editClips.length]);

  // Real animated audio waveform canvas for Track A1
  useEffect(() => {
    const canvas = waveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 540;
    const h = 36;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const bars = 92;
    for (let i = 0; i < bars; i++) {
      const x = (i / bars) * w;
      const pct = (i / bars) * 100;
      const active = pct <= playhead;
      const amp =
        0.22 +
        Math.abs(Math.sin(i * 0.42 + reelIdx * 1.4)) * 0.55 +
        Math.abs(Math.cos(i * 1.15)) * 0.23;
      const bh = Math.max(3, amp * (h - 6));
      ctx.fillStyle = active ? '#e8a848' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(x, (h - bh) / 2, 3, bh);
    }
  }, [playhead, reelIdx]);

  // Live simulated RGB Parade Color Scope canvas
  useEffect(() => {
    const canvas = scopeRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 160;
    const h = 54;
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, w, h);

    // Subtle IRE grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    for (let y = 10; y < h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const channels = [
      { col: '#ff5d6c', off: 0, gain: graded ? 1.18 : 0.65 },
      { col: '#e8a848', off: 54, gain: graded ? 1.24 : 0.68 },
      { col: '#69b8ff', off: 108, gain: graded ? 1.05 : 0.66 },
    ];
    channels.forEach((ch, ci) => {
      ctx.fillStyle = ch.col;
      for (let x = 0; x < 48; x += 2) {
        const wave = Math.sin(x * 0.22 + playhead * 0.08 + ci * 1.7 + reelIdx) * 0.5 + 0.5;
        const spread = graded ? 26 : 10;
        const yCenter = h * 0.55 - (wave - 0.5) * spread * ch.gain;
        ctx.globalAlpha = 0.68;
        ctx.fillRect(ch.off + x + 2, Math.max(3, yCenter - 3), 1.6, 5);
        ctx.globalAlpha = 0.28;
        ctx.fillRect(ch.off + x + 2, Math.max(3, yCenter - 8), 1.6, 14);
      }
    });
    ctx.globalAlpha = 1;
  }, [playhead, graded, reelIdx]);

  // Live exposure histogram canvas for Service 02
  useEffect(() => {
    const canvas = histRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 132;
    const h = 38;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const shift = (exposure - 100) / 80;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      const g1 = Math.exp(-Math.pow((u - (0.28 + shift * 0.28)) / 0.14, 2));
      const g2 = Math.exp(-Math.pow((u - (0.62 + shift * 0.3)) / 0.18, 2)) * 0.72;
      const y = h - (g1 + g2) * (h - 6);
      ctx.lineTo(x, Math.max(2, y));
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(100, 181, 198, 0.32)';
    ctx.fill();
    ctx.strokeStyle = '#64b5c6';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }, [exposure, warmth]);

  const updateLightPad = (clientX: number, clientY: number, rect: DOMRect) => {
    const x = Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(92, Math.max(8, ((clientY - rect.top) / rect.height) * 100));
    setLightPos({ x, y });
  };

  const snapShutter = () => {
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);
  };

  const sec = Math.floor(playhead * 0.6);
  const frm = Math.floor((playhead * 24) % 24);
  const timecode = `01:04:${String(sec).padStart(2, '0')}:${String(frm).padStart(2, '0')}`;

  if (!currentReel) return null;

  return (
    <section id="services" ref={sectionRef} className="services-section">
      <div className="container">
        <div style={{ marginBottom: 'clamp(28px, 4vh, 52px)' }}>
          <span className="eyebrow-script">What I offer</span>
          <h2 className="section-heading">
            Services<span className="dot">.</span>
          </h2>
        </div>

        {/* Service 01 — Lime Accent Studio NLE Monitor */}
        <div className="service-row">
          <div className="service-copy">
            <span className="meta" style={{ color: 'var(--acid)' }}>
              01 / Video Editing &amp; Post-Production
            </span>
            <h3>High-retention video edits.</h3>
            <p>
              From fast-paced commercial spots and music videos to vertical reels that stop the scroll — every timeline is cut with precision rhythm, immersive sound design, and cinema-grade DaVinci Resolve color.
            </p>
            <div className="service-actions">
              <a href="#contact" className="pill pill-acid" data-cursor="BOOK">
                Book an edit
              </a>
              <button
                type="button"
                className="pill"
                onClick={() => onSelectProject(currentReel)}
                data-cursor="OPEN"
              >
                View project
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          <div className="demo-backdrop-wrap">
            <div className="demo-frame">
              <div className="demo-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="live-rec-dot" />
                  TIMELINE · {currentReel.title.toUpperCase()}
                </span>
                <span style={{ color: 'var(--acid)' }}>{timecode}</span>
              </div>

              <div className="timeline-preview-studio">
                <img
                  src={currentReel.cover}
                  alt={currentReel.title}
                  style={{ filter: graded ? currentReel.gradedFilter : currentReel.rawFilter }}
                />
                {/* Live RGB Parade Scope Overlay */}
                <div className="scope-widget">
                  <span className="meta" style={{ fontSize: 8.5, color: 'rgba(255,255,255,0.62)' }}>
                    RGB PARADE · {graded ? 'REC.709' : 'S-LOG3'}
                  </span>
                  <canvas ref={scopeRef} className="scope-canvas" />
                </div>
              </div>

              {/* Studio NLE Timeline with Filmstrips + Real Waveform */}
              <div
                className="timeline-tracks"
                style={{ cursor: 'ew-resize' }}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const pct = ((e.clientX - r.left - 44) / (r.width - 56)) * 100;
                  setPlayhead(Math.min(99, Math.max(0, pct)));
                }}
                data-cursor="SCRUB"
              >
                <div className="playhead" style={{ left: `calc(46px + ${(playhead / 100) * 86}%)` }} />

                <div className="track-row">
                  <span className="track-label">LUT</span>
                  <div className="track-lane">
                    <div className={`clip lut ${graded ? '' : 'bypassed'}`} style={{ width: '100%' }}>
                      {graded ? currentReel.gradeLabel : 'Color Node Bypassed · Flat LOG'}
                    </div>
                  </div>
                </div>

                <div className="track-row">
                  <span className="track-label">V1</span>
                  <div className="track-lane filmstrip-lane">
                    {editClips.map((c, idx) => (
                      <div
                        key={c.id}
                        className={`filmstrip-clip ${idx === reelIdx ? 'selected' : ''}`}
                        style={{
                          backgroundImage: `url(${c.cover})`,
                          filter: graded ? c.gradedFilter : c.rawFilter,
                        }}
                      >
                        <span>{c.code}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="track-row">
                  <span className="track-label">A1</span>
                  <div className="track-lane" style={{ height: 36, background: 'rgba(10,12,10,0.9)' }}>
                    <canvas ref={waveRef} style={{ width: '100%', height: '100%', display: 'block' }} />
                  </div>
                </div>
              </div>

              <div className="demo-controls">
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="pill"
                    style={{ height: 38, padding: '0 14px', fontSize: 12 }}
                    onClick={() => setPlaying((v) => !v)}
                  >
                    {playing ? <Pause size={13} /> : <Play size={13} />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    className="pill"
                    style={{ height: 38, padding: '0 14px', fontSize: 12 }}
                    onClick={() => {
                      setPlayhead(0);
                      setReelIdx((r) => (r + 1) % editClips.length);
                    }}
                  >
                    <RotateCcw size={13} />
                    Next cut
                  </button>
                </div>

                <button
                  type="button"
                  className="pill"
                  style={{
                    height: 38,
                    padding: '0 14px',
                    fontSize: 12,
                    borderColor: graded ? 'rgba(232, 168, 72,0.55)' : undefined,
                    color: graded ? 'var(--acid)' : undefined,
                  }}
                  onClick={() => setGraded((g) => !g)}
                >
                  {graded ? 'LUT: Graded' : 'LUT: Flat RAW'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Service 02 — Lavender Accent Interactive Strobe Rig & Viewfinder */}
        <div className="service-row flip">
          <div className="demo-backdrop-wrap violet-glow">
            <div className="demo-frame violet">
              <div className="demo-head">
                <span>STUDIO LIGHTING RIG · DRAG KEY LIGHT</span>
                <span style={{ color: 'var(--violet)' }}>
                  {((exposure - 100) / 20).toFixed(1)} EV · {5400 + warmth * 22}K
                </span>
              </div>

              <div className="photo-sim-stage" style={{ aspectRatio: aspect }}>
                <img
                  src="./images/project-fashion.jpg"
                  alt="Commercial fashion studio lighting simulation"
                  style={{
                    filter: `brightness(${exposure / 100}) contrast(${0.92 + (exposure - 60) * 0.0028}) sepia(${Math.max(0, warmth / 100) * 0.25}) hue-rotate(${Math.min(0, warmth) * 0.25}deg)`,
                  }}
                />
                {/* Interactive dynamic directional strobe lighting overlay */}
                <div
                  className="strobe-beam-overlay"
                  style={{
                    background: `radial-gradient(circle at ${lightPos.x}% ${lightPos.y}%, rgba(255,255,255,0.28) 0%, rgba(100, 181, 198,0.12) 26%, rgba(8,8,12,0.55) 72%)`,
                  }}
                />
                {shutterFlash && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: '#fff',
                      opacity: 0.85,
                      zIndex: 8,
                    }}
                  />
                )}
                <div className="viewfinder-overlay">
                  <span className="vf-corner vf-tl" />
                  <span className="vf-corner vf-tr" />
                  <span className="vf-corner vf-bl" />
                  <span className="vf-corner vf-br" />
                  <div className="vf-grid" />
                </div>

                {/* Live Exposure Histogram */}
                <div className="hist-widget">
                  <canvas ref={histRef} style={{ width: '100%', height: '100%', display: 'block' }} />
                </div>

                <div className="vf-hud">
                  <span>f/1.4 · 1/250s</span>
                  <span>ISO {Math.round(100 + (exposure - 60) * 6)}</span>
                  <span>85mm GM</span>
                </div>
              </div>

              <div className="lighting-controls-grid">
                {/* Interactive Strobe Position Radar */}
                <div
                  className="strobe-radar"
                  data-cursor="DRAG"
                  onPointerDown={(e) => {
                    padDragRef.current = true;
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    updateLightPad(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
                  }}
                  onPointerMove={(e) => {
                    if (!padDragRef.current) return;
                    updateLightPad(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
                  }}
                  onPointerUp={() => {
                    padDragRef.current = false;
                  }}
                >
                  <span className="radar-label">KEY LIGHT</span>
                  <span className="radar-subject" title="Subject" />
                  <span
                    className="radar-strobe-dot"
                    style={{ left: `${lightPos.x}%`, top: `${lightPos.y}%` }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="meta" style={{ fontSize: 10, color: 'var(--muted)', width: 64 }}>
                      Exposure
                    </span>
                    <input
                      type="range"
                      min={65}
                      max={145}
                      value={exposure}
                      onChange={(e) => setExposure(Number(e.target.value))}
                      className="violet-slider"
                      aria-label="Adjust exposure"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="meta" style={{ fontSize: 10, color: 'var(--muted)', width: 64 }}>
                      Kelvin
                    </span>
                    <input
                      type="range"
                      min={-50}
                      max={60}
                      value={warmth}
                      onChange={(e) => setWarmth(Number(e.target.value))}
                      className="violet-slider"
                      aria-label="Adjust white balance warmth"
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['16/9.4', '21/9', '4/3'] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          className="pill"
                          style={{
                            height: 32,
                            padding: '0 10px',
                            fontSize: 11,
                            borderColor: aspect === ratio ? 'var(--violet)' : undefined,
                            color: aspect === ratio ? 'var(--violet)' : undefined,
                          }}
                          onClick={() => setAspect(ratio)}
                        >
                          {ratio === '16/9.4' ? '16:9' : ratio === '21/9' ? '2.39:1' : '4:3'}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="pill pill-violet"
                      style={{ height: 34, padding: '0 15px', fontSize: 12 }}
                      onClick={snapShutter}
                    >
                      <Camera size={13} />
                      Snap
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="service-copy">
            <span className="meta" style={{ color: 'var(--violet)' }}>
              02 / Commercial Photography
            </span>
            <h3>Editorial &amp; brand visuals.</h3>
            <p>
              Sculpted studio lighting, architectural framing, and tack-sharp retouching for fashion lookbooks, automotive campaigns, luxury products, and live events — delivered ready for print, billboards, and social.
            </p>
            <div className="service-actions">
              <a href="#contact" className="pill pill-violet" data-cursor="BOOK">
                Get in touch
              </a>
              <button
                type="button"
                className="pill"
                onClick={() => onSelectProject(fashionRef)}
                data-cursor="OPEN"
              >
                View lookbook
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
