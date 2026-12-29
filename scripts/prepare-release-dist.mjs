import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const IS_PUBLIC_RELEASE = process.env.PUBLIC_RELEASE === 'true';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://bendanenterprises.com').trim().replace(/\/$/, '');

const PUBLIC_ROUTES = [
  {
    route: '/',
    title: 'Ben-Dan Enterprises LLC — Technology, Advisory & Media',
    description:
      'Ben-Dan Enterprises LLC is an independent operating umbrella engineering practical software, resolving operational bottlenecks, and crafting structured media assets.',
    noscriptSummary:
      'Ben-Dan Enterprises LLC (Pennsylvania LLC) — Corporate umbrella across Technology & Software (SaaS, Software), Consulting & Business Solutions (Business Consulting, General Consulting), and Media & Knowledge (Videography, Video Editing, Infoproducts).',
  },
  {
    route: '/divisions',
    title: 'Divisions & Business Lines — Ben-Dan Enterprises LLC',
    description:
      'Detailed structure of Ben-Dan Enterprises LLC across Technology & Software, Consulting & Business Solutions, and Media & Knowledge.',
    noscriptSummary:
      'Complete breakdown of all three operating divisions and seven defined business lines within Ben-Dan Enterprises LLC.',
  },
  {
    route: '/demonstrations',
    title: 'Demonstrations & Media Reel — Ben-Dan Enterprises LLC',
    description:
      'Recorded system walkthroughs, software demonstrations, and selective visual production reels hosted via YouTube.',
    noscriptSummary:
      'Video demonstration theater spanning operational systems automation, standalone software architecture, and selective visual production.',
  },
  {
    route: '/contact',
    title: 'Contact & Service Routing — Ben-Dan Enterprises LLC',
    description:
      'Initiate a corporate, consulting, partnership, or selective media inquiry with Ben-Dan Enterprises LLC.',
    noscriptSummary:
      'Route consulting, software, selective media, or partnership inquiries directly to Ben-Dan Enterprises LLC.',
  },
  {
    route: '/legal',
    title: 'Governance, Privacy & Legal Information — Ben-Dan Enterprises LLC',
    description:
      'Entity governance disclosures, privacy posture, and terms review status for Ben-Dan Enterprises LLC.',
    noscriptSummary:
      'Corporate identity, privacy-first site posture, and legal disclosures for Ben-Dan Enterprises LLC.',
  },
];

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildRouteHtml(baseHtml, { route, title, description, noscriptSummary, isNotFound = false }) {
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`
  );

  if (noscriptSummary) {
    const noscriptBlock = `<noscript><main style="max-width:48rem;margin:3rem auto;padding:0 1.25rem;font-family:system-ui,sans-serif"><h1>${escapeHtml(
      title
    )}</h1><p>${escapeHtml(noscriptSummary)}</p></main></noscript>`;
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptBlock}`);
  }

  if (IS_PUBLIC_RELEASE && !isNotFound) {
    const canonicalUrl = `${SITE_URL}${route === '/' ? '/' : route}`;
    const ogImageUrl = `${SITE_URL}/og-share.png`;

    html = html.replace(/\s*<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i, '\n    ');
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
    );

    const jsonLd =
      route === '/'
        ? JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Ben-Dan Enterprises LLC',
            url: SITE_URL,
            logo: `${SITE_URL}/images/bde-logo-512.webp`,
            description,
          })
        : '';

    const extraHeadTags = [
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
      jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : '',
    ]
      .filter(Boolean)
      .join('\n    ');
    html = html.replace(/<\/head>/i, `    ${extraHeadTags}\n  </head>`);
  } else if (!/<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i.test(html)) {
    html = html.replace(/<\/head>/i, '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
  }

  return html;
}

function computeInlineScriptHashes(html) {
  const hashes = [];
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    const body = match[1];
    if (body.length > 0) {
      const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
      hashes.push(`'sha256-${digest}'`);
    }
  }
  return hashes;
}

function writeDistHeaders(sampleHtmls) {
  const hashSet = new Set();
  for (const h of sampleHtmls) {
    for (const digest of computeInlineScriptHashes(h)) {
      hashSet.add(digest);
    }
  }

  const contactEndpoint = (process.env.VITE_CONTACT_ENDPOINT || '').trim();
  const connectSources = ["'self'"];
  if (contactEndpoint) {
    try {
      connectSources.push(new URL(contactEndpoint).origin);
    } catch {
      // Ignore invalid origin
    }
  }

  // Explicitly permits privacy-enhanced YouTube demonstration embeds while keeping strict defaults
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${[...hashSet].join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://i.ytimg.com",
    "font-src 'self' data:",
    `connect-src ${connectSources.join(' ')}`,
    "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');

  const lines = [
    '# Optional static host headers (GitHub Pages serves dist/ natively; Cloudflare/Netlify mirror compatible)',
    '/*',
    `  Content-Security-Policy: ${csp}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  X-Frame-Options: DENY',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()',
    '  Cross-Origin-Opener-Policy: same-origin-allow-popups',
    '  Cross-Origin-Resource-Policy: same-origin',
  ];

  if (!IS_PUBLIC_RELEASE) {
    lines.push('  X-Robots-Tag: noindex, nofollow');
  }

  lines.push(
    '',
    '/404.html',
    '  X-Robots-Tag: noindex, nofollow',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/images/*',
    '  Cache-Control: public, max-age=2592000',
    ''
  );

  fs.writeFileSync(path.join(DIST_DIR, '_headers'), lines.join('\n'), 'utf8');
}

function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(indexPath, 'utf8');
  const renderedHtmls = [];

  for (const item of PUBLIC_ROUTES) {
    const rendered = buildRouteHtml(baseHtml, item);
    renderedHtmls.push(rendered);
    if (item.route === '/') {
      fs.writeFileSync(indexPath, rendered, 'utf8');
    } else {
      const targetDir = path.join(DIST_DIR, item.route.replace(/^\//, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
    }
  }

  const notFoundHtml = buildRouteHtml(baseHtml, {
    route: '/404',
    title: 'Page Not Found — Ben-Dan Enterprises LLC',
    description: 'The requested page could not be found on Ben-Dan Enterprises.',
    noscriptSummary: 'Page not found on Ben-Dan Enterprises LLC.',
    isNotFound: true,
  });
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');

  // Ensure .nojekyll exists in dist/ for GitHub Pages
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  const cnamePath = path.join(DIST_DIR, 'CNAME');

  if (IS_PUBLIC_RELEASE) {
    // Emit GitHub Pages custom domain CNAME automatically in public release mode
    try {
      const hostname = new URL(SITE_URL).hostname;
      fs.writeFileSync(cnamePath, `${hostname}\n`, 'utf8');
    } catch {
      // Skip malformed SITE_URL
    }

    const robotsTxt = [
      '# Production public release — verified search & social crawlers',
      'User-agent: Googlebot',
      'Allow: /',
      '',
      'User-agent: Bingbot',
      'Allow: /',
      '',
      'User-agent: DuckDuckBot',
      'Allow: /',
      '',
      'User-agent: Applebot',
      'Allow: /',
      '',
      'User-agent: LinkedInBot',
      'Allow: /',
      '',
      'User-agent: Twitterbot',
      'Allow: /',
      '',
      'User-agent: *',
      'Disallow: /',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n');
    fs.writeFileSync(robotsPath, robotsTxt, 'utf8');

    const today = new Date().toISOString().slice(0, 10);
    const urls = PUBLIC_ROUTES.map(
      (r) =>
        `  <url>\n    <loc>${SITE_URL}${r.route === '/' ? '/' : r.route}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
    ).join('\n');
    fs.writeFileSync(
      sitemapPath,
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      'utf8'
    );
  } else {
    fs.writeFileSync(
      robotsPath,
      '# Preview build — indexing disabled until explicit owner publication approval.\nUser-agent: *\nDisallow: /\n',
      'utf8'
    );
    if (fs.existsSync(sitemapPath)) fs.unlinkSync(sitemapPath);
    if (fs.existsSync(cnamePath)) fs.unlinkSync(cnamePath);
  }

  writeDistHeaders(renderedHtmls);

  console.log(
    `[prepare-release-dist:BenDanEnterprises] Mode=${IS_PUBLIC_RELEASE ? 'PUBLIC' : 'PREVIEW'} — generated ${PUBLIC_ROUTES.length} static route HTML shells, 404.html, .nojekyll, robots.txt, _headers${IS_PUBLIC_RELEASE ? ', CNAME, sitemap.xml' : ''}.`
  );
}

main();
