import { Link } from 'react-router-dom';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { SITE_CONFIG } from '../config/siteConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import './LegalPage.css';

export default function LegalPage() {
  usePageMeta({
    title: 'Governance, Privacy & Legal Information — Ben-Dan Enterprises LLC',
    description:
      'Entity governance disclosures, privacy posture, and terms review status for Ben-Dan Enterprises LLC.',
    path: '/legal',
  });

  return (
    <div className="legal-page">
      <a href="#legal-main" className="skip-link">
        Skip to governance and legal information
      </a>
      <SiteHeader />

      <main id="legal-main">
        <header className="corp-subhero">
          <div className="container">
            <span className="corp-kicker">Corporate Governance · {SITE_CONFIG.legalName}</span>
            <h1 className="corp-heading">
              Entity information, privacy &amp; <em>disclosures.</em>
            </h1>
            <p className="corp-lead">
              Clear, plain-language corporate notices regarding entity structure, privacy posture,
              and terms governing future engagements.
            </p>
          </div>
        </header>

        <section className="corp-section">
          <div className="container legal-prose">
            <article className="legal-block">
              <h2>01 · Legal Entity Identity</h2>
              <p>
                <strong>{SITE_CONFIG.legalName}</strong> is a {SITE_CONFIG.jurisdiction}. It acts
                as the legal operating umbrella for approved software, consulting, and media
                initiatives. Unless expressly stated in a signed written agreement, individual
                project names or founder platforms do not constitute separate legal entities.
              </p>
            </article>

            <article className="legal-block">
              <h2>02 · Privacy Posture</h2>
              <p>
                This website is engineered with a strict privacy-first architecture. No third-party
                advertising scripts, behavioral tracking cookies, or external analytics networks
                are loaded on this site. Local browser storage is used solely to remember your
                chosen light/dark theme and reduced-motion preference.
              </p>
              <p>
                If you submit an inquiry once a live contact destination is enabled, the
                information you voluntarily provide will be used solely to evaluate and respond to
                your request. Please never include confidential client files, credentials, or
                regulated personal data in initial website messages.
              </p>
            </article>

            <article className="legal-block">
              <h2>03 · Commercial Terms &amp; Activation Notice</h2>
              <p>
                Descriptions of divisions, software directions, or consulting capabilities on this
                website are informational only and do not constitute a binding offer, service-level
                commitment, or active online storefront. All commercial engagements require
                explicit written scope, acceptance criteria, and agreed terms prior to
                commencement.
              </p>
              {!SITE_CONFIG.isPublicRelease && (
                <p className="legal-review-flag">
                  <strong>Preview review notice:</strong> Formal Privacy Policy and Website Terms
                  of Use will undergo final owner and legal review prior to public release.
                </p>
              )}
            </article>

            <div className="legal-back">
              <Link to="/" className="corp-link">
                &larr; Return to corporate overview
              </Link>
              <Link to="/contact" className="corp-link">
                Corporate inquiries &rarr;
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
