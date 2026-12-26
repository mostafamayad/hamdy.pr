import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'gear', label: 'Kit & Gear' },
];

export function Navbar({ onOpenContact }: { onOpenContact: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, y / max));

      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.36) {
            current = item.id;
          }
        }
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`site-nav ${scrolled ? 'filled' : ''}`}>
        <div className="nav-inner">
          <a href="#home" className="nav-brand" aria-label="Hamdy Fayed Home">
            <svg width="80" height="34" viewBox="0 0 104 44" fill="none" aria-hidden="true">
              {/* Geometric H */}
              <path d="M4 4h10v14h15V4h10v36H29V26H14v14H4V4z" fill="#FFFFFF" />
              <rect x="17.5" y="19" width="8" height="6" rx="1" fill="var(--acid)" />
              {/* Accent separator dot */}
              <circle cx="48.5" cy="35.5" r="4" fill="var(--acid)" />
              {/* Geometric F */}
              <path d="M58 4h32v9H68v7h19v8.5H68V40H58V4z" fill="#FFFFFF" />
            </svg>
          </a>

          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="nav-link"
                  aria-current={active === item.id ? 'true' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <button type="button" onClick={onOpenContact} className="pill nav-cta">
              Let&apos;s talk
              <span className="arrow arrow-ur">
                <ArrowUpRight size={15} />
              </span>
            </button>

            <button
              type="button"
              className="nav-burger"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      </header>

      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={active === item.id ? 'active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
