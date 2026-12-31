import { SITE_CONFIG } from '../config/siteConfig';
import './SiteFooter.css';

interface SiteFooterProps {
  onOpenLegal: () => void;
}

export function SiteFooter({ onOpenLegal }: SiteFooterProps) {
  return (
    <footer className="bde-footer">
      <div className="container bde-footer__inner">
        <div className="bde-footer__left">
          <strong>{SITE_CONFIG.legalName}</strong>
          <span className="bde-footer__tagline">{SITE_CONFIG.tagline}</span>
          <span>{SITE_CONFIG.jurisdiction}</span>
        </div>

        <div className="bde-footer__right">
          <a href={`mailto:${SITE_CONFIG.contact.email}`}>{SITE_CONFIG.contact.email}</a>
          <button type="button" className="bde-footer__legal-btn" onClick={onOpenLegal}>
            Privacy &amp; Terms
          </button>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
