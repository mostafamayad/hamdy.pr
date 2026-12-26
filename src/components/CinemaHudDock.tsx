import { useEffect, useState } from 'react';
import { Palette } from 'lucide-react';

export type FilmLutId = 'kodak' | 'silver' | 'teal' | 'crimson';

interface FilmLut {
  id: FilmLutId;
  label: string;
  code: string;
  accent: string;
  hover: string;
  olive: string;
  oliveBright: string;
  oliveDark: string;
  glow: string;
}

export const FILM_LUTS: FilmLut[] = [
  {
    id: 'kodak',
    label: 'Kodak Amber',
    code: 'LUT-01',
    accent: '#e8a848',
    hover: '#f4c475',
    olive: '#8c5e1a',
    oliveBright: '#b87b1e',
    oliveDark: '#6b4510',
    glow: 'rgba(232, 168, 72, 0.44)',
  },
  {
    id: 'silver',
    label: 'Leica Silver',
    code: 'LUT-02',
    accent: '#ece8df',
    hover: '#ffffff',
    olive: '#5c5852',
    oliveBright: '#7d7870',
    oliveDark: '#36332f',
    glow: 'rgba(236, 232, 223, 0.38)',
  },
  {
    id: 'teal',
    label: 'Anamorphic',
    code: 'LUT-03',
    accent: '#64b5c6',
    hover: '#8dd2e0',
    olive: '#2d6c7a',
    oliveBright: '#3d8f9e',
    oliveDark: '#1d4d57',
    glow: 'rgba(100, 181, 198, 0.44)',
  },
  {
    id: 'crimson',
    label: 'Darkroom 500T',
    code: 'LUT-04',
    accent: '#e36452',
    hover: '#f28b7c',
    olive: '#8a3226',
    oliveBright: '#b54636',
    oliveDark: '#612119',
    glow: 'rgba(227, 100, 82, 0.44)',
  },
];

const REEL_SECTIONS = [
  { id: 'home', code: 'REEL 01 · INTRO' },
  { id: 'projects', code: 'REEL 02 · WORKS' },
  { id: 'contact-sheet', code: 'REEL 03 · 35MM' },
  { id: 'about', code: 'REEL 04 · STORY' },
  { id: 'services', code: 'REEL 05 · SUITE' },
  { id: 'experience', code: 'REEL 06 · CREDITS' },
  { id: 'gear', code: 'REEL 07 · KIT' },
  { id: 'contact', code: 'REEL 08 · BOOK' },
];

export function CinemaHudDock({ onOpenBooking }: { onOpenBooking: () => void }) {
  const [lut, setLut] = useState<FilmLutId>('silver');
  const [open, setOpen] = useState(false);
  const [reel, setReel] = useState(REEL_SECTIONS[0].code);
  const [tc, setTc] = useState('00:00:00:00');

  useEffect(() => {
    const selected = FILM_LUTS.find((l) => l.id === lut) || FILM_LUTS[0];
    const root = document.documentElement;
    root.style.setProperty('--acid', selected.accent);
    root.style.setProperty('--acid-hover', selected.hover);
    root.style.setProperty('--olive', selected.olive);
    root.style.setProperty('--olive-bright', selected.oliveBright);
    root.style.setProperty('--olive-dark', selected.oliveDark);
    root.style.setProperty('--lut-glow', selected.glow);
    root.dataset.lut = lut;
  }, [lut]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, y / total);
      const totalFrames = Math.floor(frac * 24 * 64);
      const secs = Math.floor(totalFrames / 24);
      const mins = Math.floor(secs / 60);
      const frms = totalFrames % 24;
      setTc(
        `00:${String(mins).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}:${String(
          frms
        ).padStart(2, '0')}`
      );

      let found = REEL_SECTIONS[0].code;
      for (const s of REEL_SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          found = s.code;
        }
      }
      setReel(found);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeLut = FILM_LUTS.find((l) => l.id === lut) || FILM_LUTS[0];

  return (
    <div className="cinema-hud-dock" aria-label="Cinema color look & timecode HUD">
      <div className="hud-tc-pill">
        <span className="hud-dot" />
        <span className="hud-reel">{reel}</span>
        <span className="hud-sep">|</span>
        <span className="hud-tc">{tc}</span>
      </div>

      <div className="hud-right-group">
        {open && (
          <div className="lut-popover" role="menu">
            <span className="lut-pop-title">COLOR GRADE LOOK</span>
            {FILM_LUTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lut-option ${lut === item.id ? 'active' : ''}`}
                onClick={() => {
                  setLut(item.id);
                  setOpen(false);
                }}
              >
                <span className="lut-swatch" style={{ background: item.accent }} />
                <span>{item.label}</span>
                <small>{item.code}</small>
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="hud-lut-btn"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          title="Switch site color grade LUT"
          data-cursor="LUT"
        >
          <Palette size={13} />
          <span className="lut-swatch-mini" style={{ background: activeLut.accent }} />
          <span>{activeLut.label}</span>
        </button>

        <button
          type="button"
          className="hud-book-mini"
          onClick={onOpenBooking}
          data-cursor="BOOK"
        >
          Estimate Shoot
        </button>
      </div>
    </div>
  );
}
