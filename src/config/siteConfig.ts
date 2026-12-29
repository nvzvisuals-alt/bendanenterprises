/**
 * Single source of truth for Ben-Dan Enterprises LLC public site settings.
 *
 * TO UPDATE THE CONTACT EMAIL LATER:
 *   Change `DEFAULT_CONTACT_EMAIL` below (or set `VITE_CORPORATE_EMAIL` at build time).
 *   Both the direct mailto link, copy button, and FormSubmit forwarding update automatically.
 *
 * TO SWITCH TO A CLOUDFLARE WORKER / RESEND BACKEND LATER:
 *   Set `VITE_CONTACT_ENDPOINT="https://your-worker.bendanenterprises.com/contact"`
 *   (or populate `customEndpoint` below). When set, the contact form posts JSON
 *   directly to your backend instead of FormSubmit with zero UI changes.
 */

const DEFAULT_CONTACT_EMAIL = 'Kbendan@bendanenterprises.com';

const configuredEmail = (import.meta.env.VITE_CORPORATE_EMAIL ?? '').trim() || DEFAULT_CONTACT_EMAIL;
const configuredCustomEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim();
const configuredSiteUrl = (import.meta.env.VITE_SITE_URL ?? 'https://bendanenterprises.com')
  .trim()
  .replace(/\/$/, '');

export const SITE_CONFIG = {
  siteUrl: configuredSiteUrl,
  legalName: 'Ben-Dan Enterprises LLC',
  shortName: 'Ben-Dan Enterprises',
  jurisdiction: 'Pennsylvania Limited Liability Company',
  contact: {
    email: configuredEmail,
    /**
     * Optional custom backend URL (e.g. Cloudflare Worker + Resend API).
     * When empty, falls back cleanly to FormSubmit AJAX forwarding -> `contact.email`.
     */
    customEndpoint: configuredCustomEndpoint,
    formSubmitEndpoint: `https://formsubmit.co/ajax/${encodeURIComponent(configuredEmail)}`,
  },
  logo: {
    src: '/images/bde-logo-512.webp',
    srcSet: '/images/bde-logo-256.webp 256w, /images/bde-logo-512.webp 512w, /images/bde-logo-1024.webp 1024w',
    alt: 'Ben-Dan Enterprises LLC emblem',
  },
} as const;

export interface CoreArea {
  index: string;
  title: string;
  summary: string;
  plateBase: 'div-technology' | 'div-consulting' | 'div-media';
  plateAlt: string;
}

export const CORE_AREAS: CoreArea[] = [
  {
    index: '01',
    title: 'Technology & Software',
    summary:
      'Developing focused digital tools, internal business systems, and practical software built around real-world reliability.',
    plateBase: 'div-technology',
    plateAlt:
      'Macro studio view of precision-milled matte obsidian blocks, translucent sapphire prisms, and brushed chrome modules',
  },
  {
    index: '02',
    title: 'Consulting & Business Solutions',
    summary:
      'Operational advisory, workflow automation, and practical systems design focused on removing recurring business friction.',
    plateBase: 'div-consulting',
    plateAlt:
      'Minimalist dark slate and brushed titanium architectural planes converging on an illuminated sapphire focal point',
  },
  {
    index: '03',
    title: 'Media & Knowledge',
    summary:
      'Visual production, digital editing, and structured educational resources grounded in practical execution.',
    plateBase: 'div-media',
    plateAlt:
      'Dark anodized aluminum cinema anamorphic lens catching a crisp sapphire and cyan optical streak',
  },
];
