const isPublicRelease = import.meta.env.VITE_PUBLIC_RELEASE === 'true';

export const TARGET_PRODUCTION_DOMAIN = 'https://bendanenterprises.com';

const configuredSiteUrl = (import.meta.env.VITE_SITE_URL ?? '').trim().replace(/\/$/, '');
const configuredCorporateEmail = (import.meta.env.VITE_CORPORATE_EMAIL ?? '').trim();
const configuredContactEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim();
const configuredBuiltByKbdUrl = (import.meta.env.VITE_BUILTBYKBD_URL ?? '').trim();

export const SITE_CONFIG = {
  isPublicRelease,
  targetProductionDomain: TARGET_PRODUCTION_DOMAIN,
  siteUrl: isPublicRelease ? configuredSiteUrl || TARGET_PRODUCTION_DOMAIN : '',
  legalName: 'Ben-Dan Enterprises LLC',
  shortName: 'Ben-Dan Enterprises',
  jurisdiction: 'Pennsylvania Limited Liability Company',
  founderName: 'Khanan Ben-Dan',
  /**
   * Configurable link and disclosure for BuiltByKBD.
   * Exact public routing URL activates when VITE_BUILTBYKBD_URL is provided
   * (e.g. https://builtbykbd.com once deployed). Contracting and trade-name
   * relationships are stated conservatively pending owner confirmation.
   */
  builtByKbd: {
    name: 'BuiltByKBD',
    displayDomain: 'builtbykbd.com',
    href: configuredBuiltByKbdUrl,
    relationshipNote:
      'Founder-led commercial systems portfolio and educational platform by Khanan Ben-Dan. Contracting and billing structure for engagements is confirmed directly prior to work.',
  },
  channels: {
    corporateEmail: configuredCorporateEmail,
    contactEndpoint: configuredContactEndpoint,
    founderLinkedInUrl: 'https://www.linkedin.com/in/khanan-ben-dan-a717322b1/',
  },
  logo: {
    src: '/images/bde-logo-512.webp',
    srcSet: '/images/bde-logo-256.webp 256w, /images/bde-logo-512.webp 512w, /images/bde-logo-1024.webp 1024w',
    width: 512,
    height: 512,
    alt: 'Ben-Dan Enterprises LLC emblem',
  },
} as const;
