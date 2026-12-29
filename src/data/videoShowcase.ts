export interface VideoDemoSlot {
  id: string;
  index: string;
  division: 'Technology & Software' | 'Consulting & Business Solutions' | 'Media & Knowledge';
  title: string;
  subtitle: string;
  description: string;
  /**
   * Paste any standard YouTube URL here once published:
   * - https://www.youtube.com/watch?v=XXXXXXXXXXX
   * - https://youtu.be/XXXXXXXXXXX
   * - https://www.youtube.com/shorts/XXXXXXXXXXX
   * Leave empty ('') to display the art-directed placeholder slate & live URL preview tester.
   */
  youtubeUrl: string;
  durationLabel: string;
  posterBase: 'div-consulting' | 'div-technology' | 'div-media';
  posterAlt: string;
  featured?: boolean;
}

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Bare 11-character video ID support
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live'].includes(parts[0])) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1`;
}

export function getPosterImage(base: VideoDemoSlot['posterBase']) {
  return {
    src: `/images/${base}-1280.webp`,
    srcSet: `/images/${base}-768.webp 768w, /images/${base}-1280.webp 1280w, /images/${base}-1920.webp 1920w`,
    width: 1280,
    height: 720,
  };
}

/**
 * Editable YouTube Demonstrations Registry.
 * Drop confirmed YouTube URLs into `youtubeUrl` below and rebuild to activate live embeds.
 */
export const VIDEO_SHOWCASE_SLOTS: VideoDemoSlot[] = [
  {
    id: 'ops-automation-demo',
    index: 'REEL · 01',
    division: 'Consulting & Business Solutions',
    title: 'Operational Systems & Workflow Automation Walkthrough',
    subtitle: 'End-to-end demonstration of turning fragmented manual inputs into verified operational output.',
    description:
      'Reserved cinema slot for a recorded live demonstration walking through real workflow scoping, deterministic reconciliation, exception surfacing, and clean team handoff.',
    youtubeUrl: '',
    durationLabel: 'Demo Slot · YouTube Ready',
    posterBase: 'div-consulting',
    posterAlt: 'Dark slate and brushed titanium architectural calibration planes converging into a luminous sapphire focal point',
    featured: true,
  },
  {
    id: 'software-architecture-demo',
    index: 'REEL · 02',
    division: 'Technology & Software',
    title: 'Software Architecture & Internal Tooling Demo',
    subtitle: 'Focused software engineering built for reliability, speed, and zero unnecessary bloat.',
    description:
      'Reserved cinema slot for showcasing standalone utilities, internal business applications, and productized software prototypes as they reach release readiness.',
    youtubeUrl: '',
    durationLabel: 'Demo Slot · YouTube Ready',
    posterBase: 'div-technology',
    posterAlt: 'Precision-milled matte obsidian blocks, optical sapphire glass cubes, and brushed chrome mechanical modules',
  },
  {
    id: 'media-production-reel',
    index: 'REEL · 03',
    division: 'Media & Knowledge',
    title: 'Visual Production, Editing & Motion Craft Reel',
    subtitle: 'Structured commercial videography, digital post-production, and motion storytelling.',
    description:
      'Reserved cinema slot for curated videography, editing, and educational motion pieces produced under the Media & Knowledge division.',
    youtubeUrl: '',
    durationLabel: 'Demo Slot · YouTube Ready',
    posterBase: 'div-media',
    posterAlt: 'Black anodized aluminum anamorphic cinema lens barrel illuminated by a sapphire and cyan optical streak',
  },
];
