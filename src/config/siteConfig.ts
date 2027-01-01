/**
 * Single source of truth for Ben-Dan Enterprises LLC public site settings.
 *
 * TO UPDATE ROLE CONTACT EMAILS LATER:
 *   Edit `CONTACT_CHANNELS` below (and update `worker/wrangler.jsonc` + `worker/src/index.js`).
 *
 * CONTACT FORM BACKEND:
 *   Defaults to the first-party Cloudflare Worker (`bendan-contact-api`) at
 *   `https://contact.bendanenterprises.com/contact` powered by Cloudflare Email Sending.
 *   Override via `VITE_CONTACT_ENDPOINT` at build time if switching backends later.
 */

const DEFAULT_PRIMARY_EMAIL = 'info@bendanenterprises.com';
const DEFAULT_CONTACT_ENDPOINT = 'https://contact.bendanenterprises.com/contact';

const configuredPrimaryEmail =
  (import.meta.env.VITE_CORPORATE_EMAIL ?? '').trim() || DEFAULT_PRIMARY_EMAIL;
const configuredContactEndpoint =
  (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim() || DEFAULT_CONTACT_ENDPOINT;
const configuredSiteUrl = (import.meta.env.VITE_SITE_URL ?? 'https://bendanenterprises.com')
  .trim()
  .replace(/\/$/, '');

export type ContactChannelKey = 'info' | 'sales' | 'support';

export interface ContactChannel {
  key: ContactChannelKey;
  label: string;
  email: string;
  summary: string;
}

export const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    key: 'info',
    label: 'General Inquiries',
    email: configuredPrimaryEmail,
    summary: 'Company correspondence, media, and general questions',
  },
  {
    key: 'sales',
    label: 'Sales & Consulting',
    email: 'sales@bendanenterprises.com',
    summary: 'New projects, software engagements, and business solutions',
  },
  {
    key: 'support',
    label: 'Client Support',
    email: 'support@bendanenterprises.com',
    summary: 'Active client assistance and operational support',
  },
] as const;

export interface InquiryTopicOption {
  label: string;
  channel: ContactChannelKey;
}

export const INQUIRY_TOPICS: readonly InquiryTopicOption[] = [
  { label: 'General Inquiry', channel: 'info' },
  { label: 'Sales & New Projects', channel: 'sales' },
  { label: 'Client Support', channel: 'support' },
  { label: 'Technology & Software', channel: 'sales' },
  { label: 'Consulting & Business Solutions', channel: 'sales' },
  { label: 'Media & Knowledge', channel: 'info' },
] as const;

export function getChannelEmail(channelKey: ContactChannelKey): string {
  return CONTACT_CHANNELS.find((c) => c.key === channelKey)?.email ?? configuredPrimaryEmail;
}

export const SITE_CONFIG = {
  siteUrl: configuredSiteUrl,
  legalName: 'Ben-Dan Enterprises LLC',
  shortName: 'Ben-Dan Enterprises',
  tagline: 'Reclaim Time for What Matters.',
  jurisdiction: 'Pennsylvania Limited Liability Company',
  contact: {
    email: configuredPrimaryEmail,
    channels: CONTACT_CHANNELS,
    endpoint: configuredContactEndpoint,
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
