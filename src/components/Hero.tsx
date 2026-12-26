import { useEffect, useRef, useState } from 'react';
import {
  Aperture,
  ArrowDown,
  Camera,
  Clapperboard,
  Film,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { HeroSculpture } from './HeroSculpture';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

export function Hero({
  onOpenCV,
  sigAnchorRef,
  signatureLanded,
}: {
  onOpenCV: () => void;
  sigAnchorRef?: React.RefObject<HTMLButtonElement | null>;
  signatureLanded?: boolean;
}) {
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const floatersRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const [titleScale, setTitleScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [sigKey, setSigKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  // Interactive silk distortion lines bending toward the cursor
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    resize();

    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = e.clientY / window.innerHeight;

      // Subtle parallax on frameless floating filmmaking emblems
      if (floatersRef.current) {
        const nx = (mouse.tx - 0.5) * 28;
        const ny = (mouse.ty - 0.5) * 20;
        const items = floatersRef.current.querySelectorAll<HTMLElement>('.hero-emblem');
        items.forEach((el, i) => {
          const depth = Number(el.dataset.depth || 1);
          el.style.transform = `translate3d(${nx * depth * (i % 2 === 0 ? 1 : -0.8)}px, ${ny * depth}px, 0)`;
        });
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    const draw = () => {
      t += 0.007;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const lines = 26;
      const mx = mouse.x * width;
      const my = mouse.y * height;

      for (let i = 0; i < lines; i++) {
        const norm = i / (lines - 1);
        const baseY = height * (0.04 + norm * 0.92);
        const isHeroLine = i === 12 || i === 13;

        ctx.beginPath();
        ctx.strokeStyle = isHeroLine
          ? 'rgba(232, 168, 72, 0.14)'
          : `rgba(255, 255, 255, ${0.02 + Math.sin(norm * Math.PI) * 0.048})`;
        ctx.lineWidth = isHeroLine ? 1.5 : 1;

        for (let x = 0; x <= width; x += 26) {
          const dx = x - mx;
          const dy = baseY - my;
          const dist = Math.hypot(dx, dy);
          const pull = Math.exp(-(dist * dist) / (width * width * 0.045)) * 58;
          const y =
            baseY +
            (x - width * 0.5) * -0.11 +
            Math.sin(x * 0.0026 + t + i * 0.34) * 30 +
            Math.cos(x * 0.0014 - t * 0.7 + i * 0.22) * 18 +
            (dy > 0 ? pull : -pull) * 0.65;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(true);
    const startX = e.clientX;
    const startScale = titleScale;

    const onMove = (ev: PointerEvent) => {
      const delta = (ev.clientX - startX) / 380;
      const next = Math.min(1.14, Math.max(0.72, startScale + delta));
      setTitleScale(next);
    };
    const onUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const toggleSound = () => {
    if (!soundOn) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) {
          const ctx = new AudioCtx();
          const gain = ctx.createGain();
          gain.gain.value = 0.028;

          const osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.value = 98;
          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.value = 146.83;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 240;

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc1.start();
          osc2.start();

          audioCtxRef.current = ctx;
          gainRef.current = gain;
        } else {
          audioCtxRef.current.resume();
          if (gainRef.current) gainRef.current.gain.value = 0.028;
        }
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else {
      if (gainRef.current) gainRef.current.gain.value = 0;
      audioCtxRef.current?.suspend();
      setSoundOn(false);
    }
  };

  return (
    <section id="home" className="hero">
      <div className="grain-layer" />
      <canvas ref={waveCanvasRef} className="hero-wave-canvas" />

      {/* Atmospheric spotlight halo behind the hero sculpture */}
      <div className="hero-spotlight" aria-hidden="true" />

      {/* Frameless floating monochrome filmmaking emblems with mouse parallax */}
      <div ref={floatersRef} className="hero-floaters" aria-hidden="true">
        <div className="hero-emblem em-1" data-depth="0.9">
          <Aperture size={48} strokeWidth={1.15} />
        </div>
        <div className="hero-emblem em-2 lime" data-depth="1.35">
          <Camera size={40} strokeWidth={1.25} />
        </div>
        <div className="hero-emblem em-3" data-depth="0.7">
          <Film size={44} strokeWidth={1.15} />
        </div>
        <div className="hero-emblem em-4" data-depth="1.15">
          <Scissors size={38} strokeWidth={1.2} />
        </div>
        <div className="hero-emblem em-5" data-depth="0.55">
          <Clapperboard size={42} strokeWidth={1.1} />
        </div>
        <div className="hero-emblem em-6 lime" data-depth="0.85">
          <SlidersHorizontal size={34} strokeWidth={1.25} />
        </div>
      </div>

      <div className="hero-stage">
        <div
          className={`selection-box ${dragging ? 'dragging' : ''}`}
          style={{ ['--title-scale' as string]: titleScale }}
        >
          {/* Figma selection resize handles */}
          <span className="grip grip-tl" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-tc" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-tr" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-ml" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-mr" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-bl" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-bc" onPointerDown={startDrag} data-cursor="DRAG" />
          <span className="grip grip-br" onPointerDown={startDrag} data-cursor="DRAG" />

          <div className="hero-eyebrow">
            <span>
              {PROFILE.roleLeft} <span className="amp">&amp;</span> {PROFILE.roleRight}
            </span>
          </div>

          <h1 className="hero-wordmark" aria-label="Portfolio">
            <span className="metallic-text">Portf</span>
            <span className="hero-orb-slot" aria-hidden="true">
              <HeroSculpture />
            </span>
            <span className="metallic-text">lio</span>
          </h1>

          {/* Calligraphic neon-lime signature landing target (full unclipped flourishes) */}
          <button
            ref={sigAnchorRef}
            key={sigKey}
            type="button"
            className={`hero-signature-script ${signatureLanded === false ? 'sig-awaiting' : 'sig-landed'}`}
            onClick={() => setSigKey((k) => k + 1)}
            title="Click to replay signature"
            aria-label="Hamdy Fayed signature"
            data-cursor="SIGN"
          >
            <span className={`sig-ink-full ${sigKey > 0 ? 'replay-draw' : ''}`}>
              {PROFILE.name}
            </span>
            <span className={`sig-swash-line ${sigKey > 0 ? 'replay-swash' : 'settled-swash'}`} aria-hidden="true" />
          </button>

          {/* Figma cursor + tilted acid-lime Drag me pill */}
          <div
            className="drag-badge"
            onPointerDown={startDrag}
            role="slider"
            aria-label="Resize portfolio title"
            aria-valuemin={72}
            aria-valuemax={114}
            aria-valuenow={Math.round(titleScale * 100)}
            tabIndex={0}
            data-cursor="DRAG"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 3l16 8.5-7 1.8L10 21 4 3z"
                fill="#fff"
                stroke="#0b0a09"
                strokeWidth="1.5"
              />
            </svg>
            <span className="drag-badge-pill">Drag me</span>
          </div>
        </div>

        <div className="hero-actions">
          <a href="#projects" className="pill pill-acid" data-cursor="VIEW">
            View projects
            <span className="arrow arrow-down">
              <ArrowDown size={17} />
            </span>
          </a>
          <button type="button" onClick={onOpenCV} className="pill pill-lg" data-cursor="CV">
            Download CV
            <span className="arrow arrow-down">
              <ArrowDown size={16} />
            </span>
          </button>
        </div>
      </div>

      <div className="hero-foot">
        <div className="hero-socials">
          <a
            href={PROFILE.socials[0].href}
            target="_blank"
            rel="noreferrer"
            className="social-icon"
            aria-label="Instagram"
          >
            <InstagramIcon size={17} />
          </a>
          <a
            href={PROFILE.socials[1].href}
            target="_blank"
            rel="noreferrer"
            className="social-icon"
            aria-label="TikTok"
          >
            <TikTokIcon size={16} />
          </a>
          <a
            href={PROFILE.socials[2].href}
            target="_blank"
            rel="noreferrer"
            className="social-icon"
            aria-label="Facebook"
          >
            <FacebookIcon size={17} />
          </a>
          <a
            href="https://wa.me/201029895895"
            target="_blank"
            rel="noreferrer"
            className="social-icon"
            aria-label="WhatsApp"
          >
            <WhatsAppIcon size={17} />
          </a>
        </div>

        <div className="scroll-cue">
          <span className="mouse-outline">
            <span className="mouse-wheel" />
          </span>
          Scroll to explore
        </div>

        <button
          type="button"
          className={`sound-toggle ${soundOn ? 'on' : ''}`}
          onClick={toggleSound}
          aria-pressed={soundOn}
        >
          <span className="eq-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {soundOn ? 'Sound on' : 'Ambient sound'}
        </button>
      </div>
    </section>
  );
}
