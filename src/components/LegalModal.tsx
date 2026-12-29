import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import './LegalModal.css';

interface LegalModalProps {
  open: boolean;
  onClose: () => void;
}

export function LegalModal({ open, onClose }: LegalModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => closeRef.current?.focus(), 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="legal-backdrop" onClick={onClose} role="presentation">
      <div
        className="legal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="legal-dialog__head">
          <div>
            <span className="kicker">Governance &amp; Privacy</span>
            <h2 id="legal-dialog-title">{SITE_CONFIG.legalName}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="legal-dialog__close"
            onClick={onClose}
            aria-label="Close legal information"
          >
            Close &times;
          </button>
        </header>

        <div className="legal-dialog__body">
          <h3>Entity Overview</h3>
          <p>
            {SITE_CONFIG.legalName} is a {SITE_CONFIG.jurisdiction} serving as an operating
            umbrella across software, business consulting, and media initiatives. Content on this
            website is informational only and does not constitute a binding offer or agreement.
          </p>

          <h3>Privacy</h3>
          <p>
            This website installs no advertising scripts, third-party analytics trackers, or
            marketing cookies. Local browser storage is used only to remember your light/dark theme
            preference. Information submitted via the contact form is forwarded directly to our
            contact inbox solely to respond to your inquiry.
          </p>
        </div>
      </div>
    </div>
  );
}
