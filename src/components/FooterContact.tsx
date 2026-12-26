import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Lock } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

export function FooterContact({ cv }: { cv?: { fullName?: string; email?: string; phone?: string } }) {
  const displayEmail = cv?.email || PROFILE.email;
  const displayPhone = (cv?.phone || PROFILE.phone).replace(/[^\d]/g, '');
  const displayName = cv?.fullName || PROFILE.name;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  // Architectural Particle Dot-Matrix "LET'S TALK." — lazy-starts on scroll & sleeps when settled
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth <= 820 || window.matchMedia('(pointer: coarse)').matches;

    interface Particle {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      isAccent: boolean;
      size: number;
    }

    let particles: Particle[] = [];
    let raf = 0;
    let isVisible = false;
    let settled = false;
    let mouse = { x: -9999, y: -9999 };
    let assembled = false;

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(w * 0.145, h * 0.72);
      octx.fillStyle = '#fff';
      octx.font = `800 ${fontSize}px Poppins, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      const label = "LET'S TALK";
      octx.fillText(label, w * 0.48, h * 0.52);

      const textMetrics = octx.measureText(label);
      const periodX = w * 0.48 + textMetrics.width / 2 + fontSize * 0.11;
      const periodY = h * 0.52 + fontSize * 0.25;
      const periodSize = Math.max(12, fontSize * 0.17);

      const data = octx.getImageData(0, 0, w, h).data;
      const gap = isMobile ? 6 : 7;
      particles = [];

      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          const alpha = data[(y * w + x) * 4 + 3];
          if (alpha > 155) {
            particles.push({
              x: isMobile || assembled ? x : x + (Math.random() - 0.5) * 180,
              y: isMobile || assembled ? y : y + (Math.random() - 0.5) * 140,
              tx: x,
              ty: y,
              vx: 0,
              vy: 0,
              isAccent: false,
              size: isMobile ? 2.1 : 2.5,
            });
          }
        }
      }

      for (let dy = -periodSize / 2; dy <= periodSize / 2; dy += Math.max(5, gap)) {
        for (let dx = -periodSize / 2; dx <= periodSize / 2; dx += Math.max(5, gap)) {
          particles.push({
            x: isMobile || assembled ? periodX + dx : periodX + dx + (Math.random() - 0.5) * 120,
            y: isMobile || assembled ? periodY + dy : periodY + dy + (Math.random() - 0.5) * 90,
            tx: periodX + dx,
            ty: periodY + dy,
            vx: 0,
            vy: 0,
            isAccent: true,
            size: isMobile ? 2.4 : 3.0,
          });
        }
      }
      assembled = true;
      settled = false;
    };

    const drawStatic = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      for (const p of particles) {
        ctx.fillStyle = p.isAccent ? getComputedStyle(document.documentElement).getPropertyValue('--acid').trim() || '#ece8df' : '#f7f7f2';
        ctx.fillRect(p.tx - p.size / 2, p.ty - p.size / 2, p.size, p.size);
      }
    };

    const tick = () => {
      if (!isVisible) {
        raf = 0;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      let moving = false;
      for (const p of particles) {
        if (!isMobile) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 88 && dist > 0) {
            const force = (88 - dist) / 88;
            p.vx += (dx / dist) * force * 5.6;
            p.vy += (dy / dist) * force * 5.6;
            moving = true;
          }
        }
        const rx = p.tx - p.x;
        const ry = p.ty - p.y;
        if (Math.abs(rx) > 0.25 || Math.abs(ry) > 0.25 || Math.abs(p.vx) > 0.2 || Math.abs(p.vy) > 0.2) {
          p.vx += rx * 0.1;
          p.vy += ry * 0.1;
          p.vx *= 0.8;
          p.vy *= 0.8;
          p.x += p.vx;
          p.y += p.vy;
          moving = true;
        } else {
          p.x = p.tx;
          p.y = p.ty;
          p.vx = 0;
          p.vy = 0;
        }

        ctx.fillStyle = p.isAccent ? getComputedStyle(document.documentElement).getPropertyValue('--acid').trim() || '#ece8df' : '#f7f7f2';
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }

      if (moving) {
        raf = requestAnimationFrame(tick);
      } else {
        settled = true;
        raf = 0;
      }
    };

    const kick = () => {
      if (isVisible && !raf) {
        settled = false;
        raf = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          if (!assembled) {
            init();
            if (isMobile) {
              drawStatic();
              settled = true;
            } else {
              kick();
            }
          } else if (!settled) {
            kick();
          }
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(canvas);

    const onMove = (e: PointerEvent) => {
      if (isMobile) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      kick();
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      kick();
    };
    const onResize = () => {
      if (!assembled) return;
      init();
      if (isMobile) drawStatic();
      else kick();
    };

    if (!isMobile) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
    }
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (!isMobile) {
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerleave', onLeave);
      }
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(displayEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer id="contact" className="contact-sheet">
      <div className="container">
        <div style={{ textAlign: 'center' }}>
          <span className="eyebrow-script" style={{ transform: 'rotate(-6deg)' }}>
            Contact
          </span>
        </div>

        <div className="contact-particle-wrap" data-cursor="HOVER">
          {/* Architectural Figma cap-height side guides */}
          <span className="guide-v left" aria-hidden="true" />
          <span className="guide-v right" aria-hidden="true" />
          <span className="cap-corner tl" aria-hidden="true" />
          <span className="cap-corner tr" aria-hidden="true" />
          <span className="cap-corner bl" aria-hidden="true" />
          <span className="cap-corner br" aria-hidden="true" />

          <canvas ref={canvasRef} className="particle-canvas" aria-label="Let's talk" />
          <span className="cap-guide-label">109</span>
        </div>

        <div className="email-row">
          <a href={`mailto:${displayEmail}`} className="email-display" data-cursor="MAIL">
            {displayEmail}
          </a>
          <button
            type="button"
            className="circle-btn"
            onClick={copyEmail}
            aria-label="Copy email address"
            title="Copy email"
            data-cursor="COPY"
          >
            {copied ? <Check size={18} /> : <Copy size={17} />}
          </button>
        </div>

        <div className="footer-bottom">
          <div className="hero-socials">
            <a href={PROFILE.socials[0].href} target="_blank" rel="noreferrer" className="social-icon" aria-label="Instagram">
              <InstagramIcon size={16} />
            </a>
            <a href={PROFILE.socials[1].href} target="_blank" rel="noreferrer" className="social-icon" aria-label="TikTok">
              <TikTokIcon size={15} />
            </a>
            <a href={PROFILE.socials[2].href} target="_blank" rel="noreferrer" className="social-icon" aria-label="Facebook">
              <FacebookIcon size={16} />
            </a>
            <a href={`https://wa.me/${displayPhone}`} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="WhatsApp">
              <WhatsAppIcon size={16} />
            </a>
          </div>

          <span className="footer-copy">© 2026 {displayName} — Photographer &amp; Video Editor</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a
              href="#admin"
              className="social-icon"
              aria-label="Admin Panel"
              title="Admin Dashboard"
              style={{ width: 38, height: 38 }}
            >
              <Lock size={14} />
            </a>
            <a href="#home" className="pill" style={{ height: 40, padding: '0 18px', fontSize: 13 }}>
              Back to top
              <ArrowUp size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
