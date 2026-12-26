import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Lock } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

export function FooterContact() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  // Architectural Particle Dot-Matrix "LET'S TALK." canvas with spring physics
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    let mouse = { x: -9999, y: -9999 };
    let assembled = false;

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(130, Math.floor(rect.height));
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
      const gap = w < 640 ? 4.5 : 6;
      particles = [];

      for (let y = 0; y < h; y += Math.floor(gap)) {
        for (let x = 0; x < w; x += Math.floor(gap)) {
          const alpha = data[(y * w + x) * 4 + 3];
          if (alpha > 155) {
            particles.push({
              x: x + (Math.random() - 0.5) * (assembled ? 20 : 280),
              y: y + (Math.random() - 0.5) * (assembled ? 20 : 220),
              tx: x,
              ty: y,
              vx: 0,
              vy: 0,
              isAccent: false,
              size: w < 640 ? 1.85 : 2.3,
            });
          }
        }
      }

      for (let dy = -periodSize / 2; dy <= periodSize / 2; dy += Math.max(4, gap * 0.85)) {
        for (let dx = -periodSize / 2; dx <= periodSize / 2; dx += Math.max(4, gap * 0.85)) {
          particles.push({
            x: periodX + dx + (Math.random() - 0.5) * 180,
            y: periodY + dy + (Math.random() - 0.5) * 140,
            tx: periodX + dx,
            ty: periodY + dy,
            vx: 0,
            vy: 0,
            isAccent: true,
            size: w < 640 ? 2.2 : 2.9,
          });
        }
      }
      assembled = true;
    };

    const tick = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 88 && dist > 0) {
          const force = (88 - dist) / 88;
          p.vx += (dx / dist) * force * 5.6;
          p.vy += (dy / dist) * force * 5.6;
        }
        p.vx += (p.tx - p.x) * 0.085;
        p.vy += (p.ty - p.y) * 0.085;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.isAccent ? '#e8a848' : '#f7f7f2';
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }

      raf = requestAnimationFrame(tick);
    };

    init();
    tick();

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', init);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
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
          <a href={`mailto:${PROFILE.email}`} className="email-display" data-cursor="MAIL">
            {PROFILE.email}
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
            <a href="https://wa.me/201029895895" target="_blank" rel="noreferrer" className="social-icon" aria-label="WhatsApp">
              <WhatsAppIcon size={16} />
            </a>
          </div>

          <span className="footer-copy">© 2026 {PROFILE.name} — Photographer &amp; Video Editor</span>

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
