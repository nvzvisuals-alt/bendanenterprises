import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import './SiteFooter.css';

export function SiteFooter() {
  const { legalName, jurisdiction, builtByKbd, channels } = SITE_CONFIG;

  return (
    <footer className="corp-footer">
      <div className="container corp-footer__inner">
        <div className="corp-footer__entity">
          <strong>{legalName}</strong>
          <span className="corp-footer__jurisdiction">{jurisdiction}</span>
          <p className="corp-footer__note">
            An independent operating umbrella spanning technology and software, operational
            consulting, and structured media and knowledge assets. Individual initiatives activate
            selectively based on validated demand and documented readiness.
          </p>
        </div>

        <div className="corp-footer__cols">
          <nav className="corp-footer__col" aria-label="Corporate navigation">
            <span className="corp-footer__label">Company</span>
            <Link to="/">Overview</Link>
            <Link to="/divisions">Divisions &amp; Lines</Link>
            <Link to="/demonstrations">Demonstrations</Link>
            <Link to="/contact">Corporate Inquiries</Link>
            <Link to="/legal">Governance &amp; Legal</Link>
          </nav>

          <div className="corp-footer__col">
            <span className="corp-footer__label">Routing &amp; Channels</span>
            {builtByKbd.href ? (
              <a href={builtByKbd.href} target="_blank" rel="noopener noreferrer">
                {builtByKbd.name} ({builtByKbd.displayDomain}) ↗
              </a>
            ) : (
              <Link to="/contact">Commercial Systems Inquiries</Link>
            )}
            {channels.corporateEmail && (
              <a href={`mailto:${channels.corporateEmail}`}>{channels.corporateEmail}</a>
            )}
            <a href={channels.founderLinkedInUrl} target="_blank" rel="noopener noreferrer">
              Founder LinkedIn ↗
            </a>
          </div>
        </div>
      </div>

      <div className="container corp-footer__bottom">
        <span>&copy; {new Date().getFullYear()} {legalName}. All rights reserved.</span>
        <span>
          {SITE_CONFIG.isPublicRelease
            ? 'bendanenterprises.com'
            : 'Local preview build · indexing disabled'}
        </span>
      </div>
    </footer>
  );
}
