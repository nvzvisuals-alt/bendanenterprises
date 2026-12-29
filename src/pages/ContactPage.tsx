import { useState, type FormEvent } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { SITE_CONFIG } from '../config/siteConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import { trackCorporateEvent } from '../utils/telemetry';
import './ContactPage.css';

interface CorporateFormState {
  name: string;
  email: string;
  organization: string;
  division: string;
  message: string;
  honeypot: string;
}

const INITIAL_FORM: CorporateFormState = {
  name: '',
  email: '',
  organization: '',
  division: 'Consulting & Business Solutions',
  message: '',
  honeypot: '',
};

type SubmitState = 'idle' | 'submitting' | 'sent' | 'preview_ready' | 'error';

export default function ContactPage() {
  usePageMeta({
    title: 'Contact & Service Routing — Ben-Dan Enterprises LLC',
    description:
      'Initiate a corporate, consulting, partnership, or selective media inquiry with Ben-Dan Enterprises LLC.',
    path: '/contact',
  });

  const [form, setForm] = useState<CorporateFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CorporateFormState, string>>>({});
  const [status, setStatus] = useState<SubmitState>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const hasEndpoint = SITE_CONFIG.channels.contactEndpoint.length > 0;
  const corporateEmail = SITE_CONFIG.channels.corporateEmail;

  const formatSummary = () =>
    [
      `Entity: ${SITE_CONFIG.legalName}`,
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      form.organization.trim() ? `Organization: ${form.organization.trim()}` : null,
      `Division / Topic: ${form.division}`,
      '',
      'Inquiry Details:',
      form.message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

  const validate = () => {
    const next: Partial<Record<keyof CorporateFormState, string>> = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid contact email.';
    }
    if (form.message.trim().length < 15) {
      next.message = 'Please share a concise summary of your inquiry or objective.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.honeypot.trim().length > 0) return;
    if (!validate()) return;

    trackCorporateEvent('corporate_inquiry_attempt', {
      mode: hasEndpoint ? 'live_endpoint' : 'preview_local',
      division: form.division,
    });

    if (!hasEndpoint) {
      setStatus('preview_ready');
      setStatusMessage(
        'Local preview mode: no live corporate intake endpoint is configured yet, so nothing was transmitted. Your structured inquiry is formatted below to copy or route once the corporate email is confirmed.'
      );
      return;
    }

    setStatus('submitting');
    try {
      const res = await fetch(SITE_CONFIG.channels.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          organization: form.organization.trim(),
          division: form.division,
          message: form.message.trim(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
      setStatusMessage('Thank you. Your inquiry has been received for review.');
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
      setStatusMessage(
        'The corporate form endpoint did not respond. Please copy your formatted inquiry below or use the direct channel listed.'
      );
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatSummary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="corp-contact-page">
      <a href="#corp-contact-main" className="skip-link">
        Skip to corporate inquiry form
      </a>
      <SiteHeader />

      <main id="corp-contact-main">
        <header className="corp-subhero">
          <div className="container">
            <span className="corp-kicker">Corporate Routing · {SITE_CONFIG.legalName}</span>
            <h1 className="corp-heading">
              Direct your inquiry to the <em>right division.</em>
            </h1>
            <p className="corp-lead">
              Share your objective, context, and preferred pathway below. Please avoid submitting
              confidential customer records, sensitive credentials, or proprietary files through
              an initial contact form.
            </p>
          </div>
        </header>

        <section className="corp-section">
          <div className="container corp-contact-grid">
            <div className="corp-form-card">
              {!hasEndpoint && (
                <div className="corp-preview-banner" role="note">
                  <strong>Preview Mode Notice:</strong> Live corporate form routing awaits
                  confirmed production contact settings. Submitting validates locally and formats
                  your inquiry cleanly without simulating email transmission.
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="corp-form">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="corp-hp">Leave empty</label>
                  <input
                    id="corp-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) => setForm((p) => ({ ...p, honeypot: e.target.value }))}
                  />
                </div>

                <div className="corp-form-two">
                  <div className="corp-field">
                    <label htmlFor="corp-name">Your name *</label>
                    <input
                      id="corp-name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.name)}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                    {errors.name && <span className="corp-error">{errors.name}</span>}
                  </div>

                  <div className="corp-field">
                    <label htmlFor="corp-email">Contact email *</label>
                    <input
                      id="corp-email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    />
                    {errors.email && <span className="corp-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="corp-form-two">
                  <div className="corp-field">
                    <label htmlFor="corp-org">Organization (optional)</label>
                    <input
                      id="corp-org"
                      type="text"
                      autoComplete="organization"
                      value={form.organization}
                      onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                    />
                  </div>

                  <div className="corp-field">
                    <label htmlFor="corp-div">Relevant division or topic</label>
                    <select
                      id="corp-div"
                      value={form.division}
                      onChange={(e) => setForm((p) => ({ ...p, division: e.target.value }))}
                    >
                      <option>Consulting &amp; Business Solutions</option>
                      <option>Technology &amp; Software</option>
                      <option>Media &amp; Knowledge (Selective)</option>
                      <option>Corporate / Partnership Inquiry</option>
                    </select>
                  </div>
                </div>

                <div className="corp-field">
                  <label htmlFor="corp-msg">Describe your inquiry or objective *</label>
                  <textarea
                    id="corp-msg"
                    rows={5}
                    required
                    aria-invalid={Boolean(errors.message)}
                    placeholder="Outline the business need, proposed scope, or partnership question."
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  />
                  {errors.message && <span className="corp-error">{errors.message}</span>}
                </div>

                <button
                  type="submit"
                  className="corp-btn-primary"
                  disabled={status === 'submitting'}
                >
                  {status === 'submitting'
                    ? 'Submitting…'
                    : hasEndpoint
                      ? 'Submit corporate inquiry →'
                      : 'Validate & prepare inquiry summary →'}
                </button>
              </form>

              {status !== 'idle' && (
                <div className={`corp-feedback corp-feedback--${status}`} role="status" aria-live="polite">
                  <p>{statusMessage}</p>
                  {(status === 'preview_ready' || status === 'error') && (
                    <div className="corp-feedback__box">
                      <pre>{formatSummary()}</pre>
                      <div className="corp-feedback__actions">
                        <button type="button" className="corp-btn-secondary" onClick={handleCopy}>
                          {copied ? 'Copied inquiry ✓' : 'Copy formatted inquiry'}
                        </button>
                        {corporateEmail && (
                          <a
                            href={`mailto:${corporateEmail}?subject=${encodeURIComponent(
                              'Inquiry — Ben-Dan Enterprises LLC'
                            )}&body=${encodeURIComponent(formatSummary())}`}
                            className="corp-link"
                          >
                            Open in email client ↗
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <aside className="corp-contact-side">
              <div className="corp-side-card">
                <span className="corp-kicker">Commercial Systems Routing</span>
                <h2>Operational automation or custom software?</h2>
                <p>{SITE_CONFIG.builtByKbd.relationshipNote}</p>
                {SITE_CONFIG.builtByKbd.href ? (
                  <a
                    href={SITE_CONFIG.builtByKbd.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="corp-link"
                  >
                    Visit {SITE_CONFIG.builtByKbd.name} ({SITE_CONFIG.builtByKbd.displayDomain}) ↗
                  </a>
                ) : (
                  <span className="corp-side-note">
                    {SITE_CONFIG.builtByKbd.name} ({SITE_CONFIG.builtByKbd.displayDomain}) — direct
                    link enabled once production domain goes live.
                  </span>
                )}
              </div>

              <div className="corp-side-card">
                <span className="corp-kicker">Corporate Channels</span>
                <dl className="corp-channel-list">
                  <div>
                    <dt>Legal Entity</dt>
                    <dd>{SITE_CONFIG.legalName} ({SITE_CONFIG.jurisdiction})</dd>
                  </div>
                  <div>
                    <dt>Corporate Email</dt>
                    <dd>
                      {corporateEmail ? (
                        <a href={`mailto:${corporateEmail}`} className="corp-link">
                          {corporateEmail} ↗
                        </a>
                      ) : (
                        'Confirmed before public launch'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Founder Profile</dt>
                    <dd>
                      <a
                        href={SITE_CONFIG.channels.founderLinkedInUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="corp-link"
                      >
                        Khanan Ben-Dan on LinkedIn ↗
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
