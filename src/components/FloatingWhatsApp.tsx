import { WhatsAppIcon } from './SocialIcons';
import { PROFILE } from '../data/portfolio';

/**
 * Creative Floating WhatsApp Aperture Orb
 * Matches the luxury Kodak Amber / Obsidian cinema aesthetic with a spinning
 * dashed aperture ring, subtle live availability pulse, and smooth hover label expand.
 */
export function FloatingWhatsApp({ phone }: { phone?: string }) {
  const displayPhone = phone || PROFILE.phone;
  const digits = displayPhone.replace(/[^\d]/g, '');
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    'أهلاً يا حمدي! حابب استفسر عن حجز تصوير / مونتاج.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float-orb"
      aria-label="Chat with Hamdy Fayed on WhatsApp"
      data-cursor="CHAT"
    >
      <span className="wa-expand-label">
        <strong>WhatsApp</strong>
        <small dir="ltr">{displayPhone}</small>
      </span>

      <span className="wa-core">
        <svg className="wa-orbit-ring" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="29"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="4 6"
          />
        </svg>
        <span className="wa-pulse-wave" aria-hidden="true" />
        <WhatsAppIcon size={22} />
        <span className="wa-live-dot" aria-hidden="true" />
      </span>
    </a>
  );
}
