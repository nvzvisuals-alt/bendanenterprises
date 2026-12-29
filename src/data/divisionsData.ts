export type LineStatusTone = 'active' | 'selective' | 'development';

export interface BusinessLine {
  id: string;
  code: string;
  name: string;
  deliveryMode: string;
  statusLabel: string;
  statusTone: LineStatusTone;
  description: string;
  readinessNote: string;
}

export interface CorporateDivision {
  id: 'technology' | 'consulting' | 'media';
  code: string;
  shortIndex: string;
  name: string;
  tagline: string;
  overview: string;
  plateBase: 'div-technology' | 'div-consulting' | 'div-media';
  plateAlt: string;
  lines: BusinessLine[];
}

export const CORPORATE_HERO = {
  kicker: 'Ben-Dan Enterprises LLC · Pennsylvania',
  headlineTop: 'Precision Technology.',
  headlineMid: 'Disciplined Advisory.',
  headlineAccent: 'Structured Media.',
  description:
    'An independent operating umbrella engineering practical software, resolving operational bottlenecks, and crafting structured visual and knowledge assets.',
} as const;

export const DIVISIONS: CorporateDivision[] = [
  {
    id: 'technology',
    code: 'DIV · 01',
    shortIndex: '01 / 03',
    name: 'Technology & Software',
    tagline: 'Focused tools and software products built from repeatable operational reality.',
    overview:
      'Software initiatives within Ben-Dan Enterprises emerge from proven operational friction—prioritizing reliability, crisp architecture, and transparent boundaries over bloated feature lists.',
    plateBase: 'div-technology',
    plateAlt:
      'Macro studio photograph of precision-milled matte obsidian blocks, translucent sapphire glass prisms, and brushed chrome mechanical modules',
    lines: [
      {
        id: 'saas',
        code: '01.A',
        name: 'SaaS (Subscriptions)',
        deliveryMode: 'Digital · Recurring Software',
        statusLabel: 'In Validation & Exploration',
        statusTone: 'development',
        description:
          'Narrow, self-service software products targeting repeatable B2B workflow problems with explicit security controls, documentation, and clear subscription boundaries.',
        readinessNote:
          'Products activate individually only after demand, reliability, and support capacity are validated; no public subscription storefront is open yet.',
      },
      {
        id: 'software-onetime',
        code: '01.B',
        name: 'Software (One-Time Purchases)',
        deliveryMode: 'Digital · Standalone Utilities',
        statusLabel: 'In Development',
        statusTone: 'development',
        description:
          'Installable or self-contained operational software tools released with clear licensing, clean runbooks, and defined support limits.',
        readinessNote:
          'Released individually only when a specific utility demonstrates durable standalone value.',
      },
    ],
  },
  {
    id: 'consulting',
    code: 'DIV · 02',
    shortIndex: '02 / 03',
    name: 'Consulting & Business Solutions',
    tagline: 'Pinpointing operational bottlenecks and engineering systems teams actually keep using.',
    overview:
      'Our primary active commercial focus: working directly with business owners and operational leaders to eliminate recurring manual friction, unify reporting, and hand off maintainable workflows.',
    plateBase: 'div-consulting',
    plateAlt:
      'Dark slate and brushed titanium architectural planes converging cleanly into an illuminated silver and sapphire calibration crosshair',
    lines: [
      {
        id: 'business-consulting',
        code: '02.A',
        name: 'Business Consulting',
        deliveryMode: 'Physical & Digital Advisory / Systems',
        statusLabel: 'Primary Active Focus',
        statusTone: 'active',
        description:
          'Operational workflow assessments, reporting and spreadsheet automation, custom internal software, system integration, and practical AI systems anchored to real baselines.',
        readinessNote:
          'Engagements start with a focused problem conversation and measurable acceptance test; founder-led work is showcased through BuiltByKBD.',
      },
      {
        id: 'general-consulting',
        code: '02.B',
        name: 'General Consulting',
        deliveryMode: 'Physical & Digital Advisory',
        statusLabel: 'Selective · Scope-Verified',
        statusTone: 'selective',
        description:
          'Targeted advisory engagements outside narrow software builds when the subject directly matches verified operational and technical expertise.',
        readinessNote:
          'Evaluated case by case—declined or referred plainly whenever a request falls outside verified capability.',
      },
    ],
  },
  {
    id: 'media',
    code: 'DIV · 03',
    shortIndex: '03 / 03',
    name: 'Media & Knowledge',
    tagline: 'Cinematic visual capture, disciplined post-production, and practical educational assets.',
    overview:
      'Visual production and structured knowledge capabilities supporting clear storytelling—from selective on-location videography and editing to standalone operational guides.',
    plateBase: 'div-media',
    plateAlt:
      'Black anodized aluminum cinema anamorphic lens barrel emerging from obsidian shadow with a sapphire-cyan optical flare',
    lines: [
      {
        id: 'videography',
        code: '03.A',
        name: 'Videography',
        deliveryMode: 'Physical Production Service',
        statusLabel: 'Selective Capability',
        statusTone: 'selective',
        description:
          'On-location visual capture and structured production taken on selectively for scoped commercial or creative engagements.',
        readinessNote:
          'Available on a scoped, project-by-project basis rather than an open retail booking calendar.',
      },
      {
        id: 'video-editing',
        code: '03.B',
        name: 'Video Editing',
        deliveryMode: 'Digital Post-Production',
        statusLabel: 'Selective Capability',
        statusTone: 'selective',
        description:
          'Digital post-production, narrative pacing, visual effects integration, and delivery mastering for clearly defined media projects.',
        readinessNote:
          'Scoped independently based on source material review, deliverable format, and schedule.',
      },
      {
        id: 'infoproducts',
        code: '03.C',
        name: 'Infoproducts',
        deliveryMode: 'Digital One-Time Purchases',
        statusLabel: 'In Preparation',
        statusTone: 'development',
        description:
          'Practical operational templates, structured worksheets, and educational products derived strictly from original or authorized operational work.',
        readinessNote:
          'Standalone digital products are released individually only once demand and fulfillment are confirmed.',
      },
    ],
  },
];

export const CORPORATE_PRINCIPLES = [
  {
    index: '01',
    title: 'Problem-first execution',
    detail:
      'Every product, advisory scope, or media asset begins by isolating the real constraint and objective—never layering complexity for show.',
  },
  {
    index: '02',
    title: 'Security & integrity before convenience',
    detail:
      'Least-privilege access, explicit data boundaries, transparent ownership, and truthful scope disclosures govern every engagement.',
  },
  {
    index: '03',
    title: 'Evidence over claims',
    detail:
      'We separate active commercial focus from exploratory capabilities, prove deliverables against concrete acceptance criteria, and avoid hype.',
  },
  {
    index: '04',
    title: 'Flexible umbrella architecture',
    detail:
      'Ben-Dan Enterprises LLC anchors governance and contracting while letting individual ventures carry identities engineered for their exact audience.',
  },
] as const;

export function getDivisionPlate(base: CorporateDivision['plateBase']) {
  return {
    src: `/images/${base}-1280.webp`,
    srcSet: `/images/${base}-768.webp 768w, /images/${base}-1280.webp 1280w, /images/${base}-1920.webp 1920w`,
    width: 1280,
    height: 720,
  };
}
