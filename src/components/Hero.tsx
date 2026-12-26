import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { HeroSculpture } from './HeroSculpture';
import { HeroFloatingIcons } from './HeroFloatingIcons';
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
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const [titleScale, setTitleScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [sigKey, setSigKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  // Interactive silk distortion lines — paused off-screen & ultra-light on mobile
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth <= 820 || window.matchMedia('(pointer: coarse)').matches;
    let raf = 0;
    let isVisible = true;
    let t = 0;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const emblemNodes = floatersRef.current
      ? Array.from(floatersRef.current.querySelectorAll<HTMLElement>('.hero-emblem'))
      : [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    resize();

    const onMove = (e: PointerEvent) => {
      if (isMobile) return;
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = e.clientY / window.innerHeight;

      if (emblemNodes.length) {
        const nx = (mouse.tx - 0.5) * 28;
        const ny = (mouse.ty - 0.5) * 20;
        for (let i = 0; i < emblemNodes.length; i++) {
          const el = emblemNodes[i];
          const depth = Number(el.dataset.depth || 1);
          el.style.transform = `translate3d(${nx * depth * (i % 2 === 0 ? 1 : -0.8)}px, ${ny * depth}px, 0)`;
        }
      }
    };

    window.addEventListener('resize', resize);
    if (!isMobile) window.addEventListener('pointermove', onMove, { passive: true });

    const lines = isMobile ? 10 : 18;
    const stepX = isMobile ? 64 : 42;

    const draw = () => {
      if (!isVisible) {
        raf = 0;
        return;
      }
      t += 0.008;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const mx = mouse.x * width;
      const my = mouse.y * height;

      for (let i = 0; i < lines; i++) {
        const norm = i / (lines - 1);
        const baseY = height * (0.06 + norm * 0.88);
        const isHeroLine = i === Math.floor(lines / 2);

        ctx.beginPath();
        ctx.strokeStyle = isHeroLine
          ? 'rgba(232, 168, 72, 0.14)'
          : `rgba(255, 255, 255, ${0.02 + Math.sin(norm * Math.PI) * 0.048})`;
        ctx.lineWidth = isHeroLine ? 1.5 : 1;

        for (let x = 0; x <= width; x += stepX) {
          const dx = x - mx;
          const dy = baseY - my;
          const distSq = dx * dx + dy * dy;
          const pull = isMobile ? 0 : Math.exp(-distSq / (width * width * 0.045)) * 52;
          const y =
            baseY +
            (x - width * 0.5) * -0.1 +
            Math.sin(x * 0.0028 + t + i * 0.36) * 26 +
            (dy > 0 ? pull : -pull) * 0.6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !raf) draw();
      },
      { rootMargin: '100px' }
    );
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (!isMobile) window.removeEventListener('pointermove', onMove);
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

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
      audioElRef.current?.pause();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const clearFade = () => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const startSynthFallback = () => {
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
  };

  const toggleSound = async () => {
    clearFade();
    if (!soundOn) {
      const targetVol = PROFILE.audioVolume ?? 0.45;
      try {
        if (PROFILE.audioUrl) {
          if (!audioElRef.current) {
            const el = new Audio(PROFILE.audioUrl);
            el.loop = true;
            el.preload = 'none';
            el.volume = 0;
            audioElRef.current = el;
          }
          const el = audioElRef.current;
          el.volume = 0;
          await el.play();
          setSoundOn(true);
          fadeTimerRef.current = window.setInterval(() => {
            if (el.volume < targetVol - 0.03) {
              el.volume = Math.min(targetVol, el.volume + 0.04);
            } else {
              el.volume = targetVol;
              clearFade();
            }
          }, 55);
          return;
        }
      } catch {
        // No custom audio file placed at public/audio/theme.mp3 yet — fall back smoothly
        audioElRef.current?.pause();
      }
      try {
        startSynthFallback();
      } catch {
        setSoundOn(false);
      }
    } else {
      if (audioElRef.current && !audioElRef.current.paused) {
        const el = audioElRef.current;
        fadeTimerRef.current = window.setInterval(() => {
          if (el.volume > 0.04) {
            el.volume = Math.max(0, el.volume - 0.05);
          } else {
            el.volume = 0;
            el.pause();
            clearFade();
          }
        }, 45);
      }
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

      {/* Authentic machined 3D glass tool & cinema suite icons with parallax */}
      <div ref={floatersRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
        <HeroFloatingIcons />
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
              <HeroSculpture paused={signatureLanded === false} />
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
