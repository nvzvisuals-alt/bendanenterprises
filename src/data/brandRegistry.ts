import { SITE_CONFIG } from '../config/siteConfig';

export type RegistryStatus = 'active-entity' | 'active-initiative' | 'disciplined-pipeline';

export interface BrandInitiativeEntry {
  id: string;
  name: string;
  role: string;
  divisionLink: string;
  status: RegistryStatus;
  statusLabel: string;
  description: string;
  relationshipDisclosure: string;
  actionLabel?: string;
  href?: string;
  internalRoute?: string;
}

/**
 * Typed corporate Brand & Initiatives Registry.
 * Future ventures or product brands can be added, activated, or retired here
 * without changing page architecture. Unconfirmed prospective domains are
 * intentionally omitted until formally approved and launched.
 */
export const BRAND_REGISTRY: BrandInitiativeEntry[] = [
  {
    id: 'ben-dan-enterprises',
    name: SITE_CONFIG.legalName,
    role: 'Legal Umbrella & Operating Entity',
    divisionLink: 'All Three Divisions',
    status: 'active-entity',
    statusLabel: 'Formed Legal Entity (PA LLC)',
    description:
      'Provides the institutional governance, administrative structure, and umbrella foundation across software, consulting, and media initiatives.',
    relationshipDisclosure:
      'Parent legal entity; individual projects or future brands are not separate legal entities unless formally established and disclosed.',
    internalRoute: '/divisions',
    actionLabel: 'Inspect division structure',
  },
  {
    id: 'builtbykbd',
    name: SITE_CONFIG.builtByKbd.name,
    role: 'Founder Commercial Authority & Systems Portfolio',
    divisionLink: 'Consulting & Business Solutions · Knowledge',
    status: 'active-initiative',
    statusLabel: 'Founder Platform · Commercial Focus',
    description:
      'Khanan Ben-Dan\u2019s founder-led platform for operational systems case studies, live workflow demonstrations, educational content, and direct business problem inquiries.',
    relationshipDisclosure: SITE_CONFIG.builtByKbd.relationshipNote,
    href: SITE_CONFIG.builtByKbd.href || undefined,
    internalRoute: SITE_CONFIG.builtByKbd.href ? undefined : '/contact',
    actionLabel: SITE_CONFIG.builtByKbd.href
      ? `Visit ${SITE_CONFIG.builtByKbd.displayDomain}`
      : 'Route a commercial systems inquiry',
  },
  {
    id: 'selective-ventures',
    name: 'Focused Product & Venture Pipeline',
    role: 'Disciplined Expansion Model',
    divisionLink: 'Technology & Software · Media & Knowledge',
    status: 'disciplined-pipeline',
    statusLabel: 'Activated Selectively',
    description:
      'New standalone software tools, digital products, and specialized service brands are introduced under Ben-Dan Enterprises only when real user demand, clear ownership, and support readiness are verified.',
    relationshipDisclosure:
      'Prospective names and internal experiments are intentionally kept private until validated and formally released.',
    internalRoute: '/contact',
    actionLabel: 'Discuss a partnership or opportunity',
  },
];
