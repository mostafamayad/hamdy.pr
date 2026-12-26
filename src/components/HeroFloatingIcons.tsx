/**
 * Authentic, machined 3D dark-glass floating software & cinema badges for the Hero.
 * Features Adobe Premiere Pro (Pr), After Effects (Ae), Lightroom (Lr),
 * DaVinci Resolve color wheel, precision Cinema Camera, and Multi-Blade Aperture.
 */
export function HeroFloatingIcons() {
  return (
    <div className="hero-floaters" aria-hidden="true">
      {/* 1. Adobe Premiere Pro (Pr) */}
      <div className="hero-emblem pro-tile tile-pr" data-depth="1.05">
        <span className="tile-monogram">Pr</span>
        <span className="tile-micro">PREMIERE</span>
      </div>

      {/* 2. DaVinci Resolve Color Wheel Node */}
      <div className="hero-emblem pro-tile tile-dr" data-depth="1.25">
        <svg viewBox="0 0 48 48" className="davinci-svg">
          <circle cx="24" cy="14" r="8.2" fill="#ff5d6c" opacity="0.92" />
          <circle cx="15.2" cy="29" r="8.2" fill="#46e38f" opacity="0.92" />
          <circle cx="32.8" cy="29" r="8.2" fill="#4da6ff" opacity="0.92" />
          <circle cx="24" cy="24" r="4.2" fill="#131211" />
        </svg>
        <span className="tile-micro">RESOLVE</span>
      </div>

      {/* 3. Adobe After Effects (Ae) */}
      <div className="hero-emblem pro-tile tile-ae" data-depth="0.78">
        <span className="tile-monogram">Ae</span>
        <span className="tile-micro">EFFECTS</span>
      </div>

      {/* 4. Adobe Lightroom (Lr) */}
      <div className="hero-emblem pro-tile tile-lr" data-depth="0.92">
        <span className="tile-monogram">Lr</span>
        <span className="tile-micro">LIGHTROOM</span>
      </div>

      {/* 5. Custom Cinema Camera Line Body */}
      <div className="hero-emblem pro-tile tile-cam" data-depth="0.65">
        <svg viewBox="0 0 56 40" className="pro-glyph-svg" fill="none">
          <rect x="4" y="10" width="34" height="24" rx="4" stroke="currentColor" strokeWidth="2.1" />
          <path d="M10 10V7.5A2.5 2.5 0 0 1 12.5 5h12A2.5 2.5 0 0 1 27 7.5V10" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="21" cy="22" r="7.5" stroke="var(--acid)" strokeWidth="2.2" />
          <circle cx="21" cy="22" r="3.2" fill="var(--acid)" opacity="0.85" />
          <path d="M38 17l13-6v22l-13-6V17z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="10.5" cy="15.5" r="1.8" fill="#ff4d4f" />
        </svg>
        <span className="tile-micro">SONY FX3</span>
      </div>

      {/* 6. Precision 7-Blade Iris Diaphragm */}
      <div className="hero-emblem pro-tile tile-iris" data-depth="1.15">
        <svg viewBox="0 0 48 48" className="pro-glyph-svg" fill="none">
          <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2" />
          <circle cx="24" cy="24" r="13.5" stroke="var(--acid)" strokeWidth="1.2" opacity="0.6" strokeDasharray="2.5 3.5" />
          <path d="M24 6.5l7.5 14M38 14l-14 7.5M40.5 30l-14-7.5M30 40.5l-7.5-14M14 40l7.5-14M7.5 28l14-7.5M12 10.5l14 7.5" stroke="var(--acid)" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="24" cy="24" r="5" fill="#131211" stroke="var(--acid)" strokeWidth="1.8" />
        </svg>
        <span className="tile-micro">T1.4 PRIME</span>
      </div>
    </div>
  );
}
