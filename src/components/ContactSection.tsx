import { useState, type FormEvent } from 'react';
import {
  CONTACT_CHANNELS,
  INQUIRY_TOPICS,
  SITE_CONFIG,
  getChannelEmail,
  getFormSubmitEndpoint,
} from '../config/siteConfig';
import './ContactSection.css';

interface FormState {
  name: string;
  email: string;
  topic: string;
  message: string;
  honeypot: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  topic: INQUIRY_TOPICS[0].label,
  message: '',
  honeypot: '',
};

type SubmitStatus = 'idle' | 'submitting' | 'sent' | 'error';

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [feedback, setFeedback] = useState('');
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const selectedTopic =
    INQUIRY_TOPICS.find((item) => item.label === form.topic) ?? INQUIRY_TOPICS[0];
  const routedEmail = getChannelEmail(selectedTopic.channel);

  const { customEndpoint } = SITE_CONFIG.contact;
  const usingCustomBackend = Boolean(customEndpoint);
  const activeEndpoint = customEndpoint || getFormSubmitEndpoint(routedEmail);

  const mailtoFallbackHref = `mailto:${routedEmail}?subject=${encodeURIComponent(
    `[${form.topic}] Inquiry — ${SITE_CONFIG.legalName}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name.trim()}\nReply Email: ${form.email.trim()}\n\n${form.message.trim()}`
  )}`;

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please include a short message so we know how to help.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.honeypot.trim().length > 0) return;
    if (!validate()) return;

    setStatus('submitting');
    setFeedback('');

    try {
      const payload = usingCustomBackend
        ? {
            name: form.name.trim(),
            email: form.email.trim(),
            topic: form.topic,
            targetEmail: routedEmail,
            message: form.message.trim(),
          }
        : {
            name: form.name.trim(),
            email: form.email.trim(),
            topic: form.topic,
            message: form.message.trim(),
            _subject: `[Ben-Dan Enterprises] ${form.topic} from ${form.name.trim()}`,
            _template: 'table',
            _captcha: 'false',
            _honey: '',
          };

      const res = await fetch(activeEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      const isOk = res.ok && data?.success !== 'false' && data?.success !== false;

      if (!isOk) {
        throw new Error(typeof data?.message === 'string' ? data.message : `HTTP ${res.status}`);
      }

      setStatus('sent');
      setFeedback(
        `Message sent to ${routedEmail}. Thank you for reaching out—we will review your inquiry and reply directly.`
      );
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
      setFeedback(
        `We couldn't submit through the form right now. Please email ${routedEmail} directly or use the email button below.`
      );
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      window.setTimeout(() => {
        setCopiedEmail((current) => (current === email ? null : current));
      }, 2400);
    } catch {
      setCopiedEmail(null);
    }
  };

  return (
    <section id="contact" className="contact-band" aria-labelledby="contact-heading">
      <div className="container contact-grid">
        {/* Left Editorial Contact Directory */}
        <div className="contact-copy">
          <span className="kicker">Direct Inquiries</span>
          <h2 id="contact-heading" className="contact-title">
            Get in <em>touch.</em>
          </h2>
          <p className="contact-lead">
            Reach the right inbox directly or send a note through the form. Every inquiry is
            routed cleanly so we can help you reclaim time for what matters.
          </p>

          <div className="contact-directory" aria-label="Department email addresses">
            {CONTACT_CHANNELS.map((channel) => {
              const isCopied = copiedEmail === channel.email;
              return (
                <div key={channel.key} className="contact-channel">
                  <div className="contact-channel__meta">
                    <span className="contact-channel__label">{channel.label}</span>
                    <a href={`mailto:${channel.email}`} className="contact-channel__email">
                      {channel.email}
                    </a>
                    <span className="contact-channel__desc">{channel.summary}</span>
                  </div>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    onClick={() => handleCopyEmail(channel.email)}
                    aria-label={`Copy ${channel.email}`}
                  >
                    {isCopied ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
              );
            })}
            <span className="sr-only" aria-live="polite">
              {copiedEmail ? `${copiedEmail} copied to clipboard.` : ''}
            </span>
          </div>

          <p className="contact-safety-note">
            Please do not include confidential customer records, credentials, or sensitive personal
            files in an initial inquiry.
          </p>
        </div>

        {/* Right Live Role-Routed Email Form */}
        <div className="contact-form-wrap">
          <form onSubmit={handleSubmit} noValidate className="contact-form">
            {/* Spam Honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="bde-honey">Leave blank</label>
              <input
                id="bde-honey"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.honeypot}
                onChange={(e) => setForm((p) => ({ ...p, honeypot: e.target.value }))}
              />
            </div>

            <div className="contact-form-two">
              <div className="field">
                <label htmlFor="bde-name">Name *</label>
                <input
                  id="bde-name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="field">
                <label htmlFor="bde-email">Email *</label>
                <input
                  id="bde-email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="bde-topic">Inquiry area</label>
              <select
                id="bde-topic"
                value={form.topic}
                onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
              >
                {INQUIRY_TOPICS.map((item) => (
                  <option key={item.label} value={item.label}>
                    {item.label}
                  </option>
                ))}
              </select>
              <span className="field-route-hint">
                Routes to <strong>{routedEmail}</strong>
              </span>
            </div>

            <div className="field">
              <label htmlFor="bde-message">Message *</label>
              <textarea
                id="bde-message"
                rows={5}
                required
                aria-invalid={Boolean(errors.message)}
                placeholder="How can we help?"
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>

            <div className="contact-form-foot">
              <button type="submit" className="btn-primary" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending…' : 'Send message →'}
              </button>
            </div>
          </form>

          {status !== 'idle' && feedback && (
            <div className={`form-status form-status--${status}`} role="status" aria-live="polite">
              <p>{feedback}</p>
              {status === 'error' && (
                <a href={mailtoFallbackHref} className="form-status__fallback">
                  Open prefilled email to {routedEmail} ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
