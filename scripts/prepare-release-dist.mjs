import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
// Public Release is the default for v3.0 launch; set PREVIEW_MODE=true for noindex staging.
const IS_PUBLIC_RELEASE = process.env.PREVIEW_MODE !== 'true';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://bendanenterprises.com')
  .trim()
  .replace(/\/$/, '');
const CORPORATE_EMAIL = (process.env.VITE_CORPORATE_EMAIL || 'info@bendanenterprises.com')
  .trim()
  .replace(/^mailto:/i, '');

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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

function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  let html = fs.readFileSync(indexPath, 'utf8');

  const safeEmail = escapeAttr(CORPORATE_EMAIL);
  const noscriptSummary =
    `<noscript><main style="max-width:44rem;margin:3rem auto;padding:0 1.25rem;font-family:system-ui,sans-serif"><h1>Ben-Dan Enterprises LLC</h1><p><em>Reclaim Time for What Matters.</em></p><p>Pennsylvania limited liability company serving as an independent operating umbrella across Technology &amp; Software, Consulting &amp; Business Solutions, and Media &amp; Knowledge.</p><p>Contact: <a href="mailto:${safeEmail}">${safeEmail}</a> &middot; <a href="mailto:sales@bendanenterprises.com">sales@bendanenterprises.com</a> &middot; <a href="mailto:support@bendanenterprises.com">support@bendanenterprises.com</a></p></main></noscript>`;
  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptSummary}`);

  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  const cnamePath = path.join(DIST_DIR, 'CNAME');

  if (IS_PUBLIC_RELEASE) {
    const canonicalUrl = `${SITE_URL}/`;
    const ogImageUrl = `${SITE_URL}/og-share.png`;

    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
    );

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Ben-Dan Enterprises LLC',
      slogan: 'Reclaim Time for What Matters.',
      url: SITE_URL,
      logo: `${SITE_URL}/images/bde-logo-512.webp`,
      email: CORPORATE_EMAIL,
      description:
        'Reclaim Time for What Matters. Pennsylvania-based operating umbrella across technology and software, consulting and business solutions, and media.',
    });

    const extraHeadTags = [
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
      `<script type="application/ld+json">${jsonLd}</script>`,
    ].join('\n    ');

    html = html.replace(/<\/head>/i, `    ${extraHeadTags}\n  </head>`);

    // GitHub Pages custom domain CNAME
    try {
      const hostname = new URL(SITE_URL).hostname;
      fs.writeFileSync(cnamePath, `${hostname}\n`, 'utf8');
    } catch {
      // Skip invalid URL
    }

    const robotsTxt = [
      '# Production release — verified search engines & social link previews',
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
    fs.writeFileSync(
      sitemapPath,
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${canonicalUrl}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        '  </url>',
        '</urlset>',
        '',
      ].join('\n'),
      'utf8'
    );
  } else {
    html = html.replace(
      /<\/head>/i,
      '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
    );
    fs.writeFileSync(robotsPath, 'User-agent: *\nDisallow: /\n', 'utf8');
    if (fs.existsSync(sitemapPath)) fs.unlinkSync(sitemapPath);
    if (fs.existsSync(cnamePath)) fs.unlinkSync(cnamePath);
  }

  fs.writeFileSync(indexPath, html, 'utf8');

  // Clean GitHub Pages 404 page
  const notFoundHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Page Not Found — Ben-Dan Enterprises LLC</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05070c;color:#f2f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:2rem}
    main{max-width:34rem}
    p{color:#b5c3d7;line-height:1.6}
    a{display:inline-block;margin-top:1rem;padding:0.7rem 1.4rem;border-radius:3px;background:#256ee0;color:#fff;text-decoration:none;font-weight:600}
  </style>
</head>
<body>
  <main>
    <h1>Page not found</h1>
    <p>The page you requested does not exist on Ben-Dan Enterprises LLC.</p>
    <a href="/">Return to homepage &rarr;</a>
  </main>
</body>
</html>`;
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  // Security headers (used if mirrored to Cloudflare/Netlify; harmless on GitHub Pages)
  const hashes = computeInlineScriptHashes(html);
  const contactEndpoint = (
    process.env.VITE_CONTACT_ENDPOINT || 'https://contact.bendanenterprises.com/contact'
  ).trim();
  const connectSet = new Set(["'self'", 'https://contact.bendanenterprises.com']);
  if (contactEndpoint) {
    try {
      connectSet.add(new URL(contactEndpoint).origin);
    } catch {
      // Ignore malformed origin
    }
  }
  const connectList = [...connectSet];

  const csp = [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    `connect-src ${connectList.join(' ')}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    `form-action ${connectList.join(' ')}`,
    'upgrade-insecure-requests',
  ].join('; ');

  const headers = [
    '/*',
    `  Content-Security-Policy: ${csp}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  X-Frame-Options: DENY',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers, 'utf8');

  console.log(
    `[prepare-release-dist:BenDanEnterprises] Mode=${IS_PUBLIC_RELEASE ? 'PUBLIC' : 'PREVIEW'} — dist/ ready${
      IS_PUBLIC_RELEASE ? ` (CNAME=${new URL(SITE_URL).hostname}, sitemap.xml, canonical)` : ' (noindex)'
    }.`
  );
}

main();
