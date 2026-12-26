import { useEffect, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Sparkles, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

const SERVICES_OPTS = [
  { id: 'commercial', label: 'Commercial Film', baseUsd: 650 },
  { id: 'photo', label: 'Editorial Photography', baseUsd: 400 },
  { id: 'music', label: 'Music Video / Reels', baseUsd: 520 },
  { id: 'edit', label: 'Color Grade & Edit Only', baseUsd: 260 },
];

const SCOPE_OPTS = [
  { id: 'single', label: 'Single Shoot / Cut', mult: 1 },
  { id: 'campaign', label: 'Full Campaign Pack', mult: 1.85 },
  { id: 'retainer', label: 'Monthly Retainer', mult: 2.6 },
];

const ADDONS = [
  { id: 'lighting', label: 'Studio Lighting Rig', usd: 140 },
  { id: 'cutdowns', label: '3× Vertical 9:16 Cutdowns', usd: 110 },
  { id: 'sfx', label: 'Custom Sound Design', usd: 95 },
  { id: 'rush', label: '48h Priority Delivery', usd: 160 },
];

import { type FullCVData } from '../utils/cvStore';

export function BookingModal({
  open,
  onClose,
  cv,
}: {
  open: boolean;
  onClose: () => void;
  cv?: FullCVData;
}) {
  const contactEmail = cv?.email || PROFILE.email;
  const contactPhone = cv?.phone || PROFILE.phone;
  const contactName = cv?.fullName?.split(' ')[0] || 'Hamdy';
  const [service, setService] = useState(SERVICES_OPTS[0].id);
  const [scope, setScope] = useState(SCOPE_OPTS[0].id);
  const [addons, setAddons] = useState<string[]>(['cutdowns']);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const svcObj = SERVICES_OPTS.find((s) => s.id === service) || SERVICES_OPTS[0];
  const scopeObj = SCOPE_OPTS.find((s) => s.id === scope) || SCOPE_OPTS[0];
  const addonsTotal = addons.reduce(
    (sum, id) => sum + (ADDONS.find((a) => a.id === id)?.usd || 0),
    0
  );
  const estimateLow = Math.round(svcObj.baseUsd * scopeObj.mult + addonsTotal);
  const estimateHigh = Math.round(estimateLow * 1.25);

  const toggleAddon = (id: string) =>
    setAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const addonNames = addons
    .map((id) => ADDONS.find((a) => a.id === id)?.label)
    .filter(Boolean)
    .join(', ');

  const briefText = `Hi ${contactName}! My name is ${name || '[Your Name]'}.\nI'd like to book: ${svcObj.label} (${scopeObj.label}).\nAdd-ons: ${addonNames || 'None'}.\nEstimated range: $${estimateLow} – $${estimateHigh}.\nNotes: ${notes || 'Let’s discuss details!'}`;

  const mailHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Shoot Booking: ${svcObj.label}`
  )}&body=${encodeURIComponent(briefText)}`;

  const waDigits = contactPhone.replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(briefText)}`;

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="cv-overlay" role="dialog" aria-modal="true" aria-label="Book a Shoot & Estimator" onClick={onClose}>
      <div className="booking-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="booking-head">
          <div>
            <span className="meta" style={{ color: 'var(--acid)' }}>
              <Sparkles size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
              INTERACTIVE BRIEF &amp; ESTIMATOR
            </span>
            <h2>
              Plan your shoot<span style={{ color: 'var(--acid)' }}>.</span>
            </h2>
          </div>
          <button type="button" className="circle-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="booking-grid">
          <div className="booking-controls">
            <div>
              <label className="bk-label">1. Select Service</label>
              <div className="bk-chips">
                {SERVICES_OPTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`bk-chip ${service === s.id ? 'active' : ''}`}
                    onClick={() => setService(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="bk-label">2. Production Scope</label>
              <div className="bk-chips">
                {SCOPE_OPTS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`bk-chip ${scope === sc.id ? 'active' : ''}`}
                    onClick={() => setScope(sc.id)}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="bk-label">3. Optional Add-ons</label>
              <div className="bk-chips">
                {ADDONS.map((ad) => (
                  <button
                    key={ad.id}
                    type="button"
                    className={`bk-chip ${addons.includes(ad.id) ? 'active' : ''}`}
                    onClick={() => toggleAddon(ad.id)}
                  >
                    {ad.label} <small>+${ad.usd}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="bk-inputs">
              <input
                type="text"
                placeholder="Your name or brand"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <textarea
                rows={3}
                placeholder="Shoot date, location, vibe, or reference link..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="booking-summary">
            <span className="meta" style={{ color: 'rgba(255,255,255,0.58)' }}>
              ESTIMATED INVESTMENT
            </span>
            <div className="bk-price">
              ${estimateLow.toLocaleString()} – ${estimateHigh.toLocaleString()}
            </div>
            <p className="bk-note">
              Indicative starting range in USD (flexible EGP equivalent). Final quote confirmed after call.
            </p>

            <div className="bk-recap">
              <div>
                <span>Service</span>
                <strong>{svcObj.label}</strong>
              </div>
              <div>
                <span>Scope</span>
                <strong>{scopeObj.label}</strong>
              </div>
              <div>
                <span>Add-ons</span>
                <strong>{addons.length ? `${addons.length} selected` : 'None'}</strong>
              </div>
            </div>

            <div className="bk-actions">
              <a href={waHref} target="_blank" rel="noreferrer" className="pill pill-acid" style={{ width: '100%' }}>
                <MessageCircle size={16} />
                Send via WhatsApp
              </a>
              <a href={mailHref} className="pill" style={{ width: '100%' }}>
                <Mail size={16} />
                Send via Email
              </a>
              <button type="button" className="pill" style={{ width: '100%' }} onClick={copyBrief}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Brief copied!' : 'Copy project brief'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
