import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');

const modeArg = process.argv.find((a) => a.startsWith('--mode='));
const requestedMode = modeArg
  ? modeArg.split('=')[1]
  : process.env.PUBLIC_RELEASE === 'true'
    ? 'public'
    : 'preview';

if (requestedMode !== 'preview' && requestedMode !== 'public') {
  console.error(`[verify-build] Unsupported mode "${requestedMode}".`);
  process.exit(1);
}

const IS_PUBLIC = requestedMode === 'public';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://bendanenterprises.com').trim().replace(/\/$/, '');
const APPROVED_EMAIL = (process.env.VITE_CORPORATE_EMAIL || '').trim().replace(/^mailto:/i, '');

const PUBLIC_ROUTES = ['/', '/divisions', '/demonstrations', '/contact', '/legal'];
const ARTWORK_BASES = ['hero-monolith', 'div-technology', 'div-consulting', 'div-media'];

const FORBIDDEN_PATTERNS = [
  { label: 'Unannounced prospective brand names', regex: /\b(Kautomize|KBD Systems|CarsForReel|IntelliDock|iDAi)\b/i },
  { label: 'Sensitive banking/tax data (EIN / Relay)', regex: /\b(Relay\b|EIN\b|routing number|account number)\b/i },
  { label: 'Employer name / excluded references', regex: /\b(Kollins|forklift|reach truck|order picker)\b/i },
  { label: 'Personal Portfolio visual/domain spillover', regex: /khananbendan\.com|Midnight Prism|Cathedral of Light|Daniel Mercer/i },
  { label: 'Dead placeholder anchor href="#"', regex: /href="#"/i },
  { label: 'Unapproved checkout or Stripe link', regex: /checkout\.stripe\.com/i },
  { label: 'Potential secret or private key', regex: /(CF_API_TOKEN|CLOUDFLARE_API_TOKEN|GEMINI_API_KEY|BEGIN PRIVATE KEY|ghp_[A-Za-z0-9]{20,})/ },
];

const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.html', '.txt', '.svg', '.json', '.xml']);

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else results.push(full);
  }
  return results;
}

const failures = [];

for (const [label, dir] of [
  ['public/', PUBLIC_DIR],
  ['dist/', DIST_DIR],
]) {
  for (const file of walkFiles(dir)) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const lower = rel.toLowerCase();
    if (
      lower.endsWith('.md') ||
      lower.endsWith('.zip') ||
      lower.endsWith('.env') ||
      lower.includes('/.env') ||
      lower.includes('stateless') ||
      lower.includes('internal/') ||
      lower.includes('claim_ledger')
    ) {
      failures.push(`Non-publishable file leaked into ${label}: ${rel}`);
    }
  }
}

const LITERAL_MAILTO_RE = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;
for (const [label, dir] of [
  ['src/', SRC_DIR],
  ['dist/', DIST_DIR],
]) {
  for (const file of walkFiles(dir)) {
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTS.has(ext)) continue;
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(dir, file).replace(/\\/g, '/');

    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(content)) {
        failures.push(`Forbidden match [${rule.label}] in ${label}${rel}`);
      }
    }

    let m;
    LITERAL_MAILTO_RE.lastIndex = 0;
    while ((m = LITERAL_MAILTO_RE.exec(content))) {
      const foundEmail = m[1].toLowerCase();
      if (!APPROVED_EMAIL || foundEmail !== APPROVED_EMAIL.toLowerCase()) {
        failures.push(`Unapproved mailto address "${foundEmail}" in ${label}${rel}`);
      }
    }
  }
}

// Verify supplied logo derivatives + 12 bespoke artwork WebPs + GitHub Pages .nojekyll + OG PNG
for (const size of [256, 512, 1024]) {
  const logoPath = path.join(DIST_DIR, 'images', `bde-logo-${size}.webp`);
  if (!fs.existsSync(logoPath) || fs.statSync(logoPath).size < 1024) {
    failures.push(`Missing or empty dist/images/bde-logo-${size}.webp.`);
  }
}

for (const base of ARTWORK_BASES) {
  for (const width of [768, 1280, 1920]) {
    const p = path.join(DIST_DIR, 'images', `${base}-${width}.webp`);
    if (!fs.existsSync(p) || fs.statSync(p).size < 1024) {
      failures.push(`Missing or empty dist/images/${base}-${width}.webp.`);
    }
  }
}

if (!fs.existsSync(path.join(DIST_DIR, 'favicon.svg'))) failures.push('Missing dist/favicon.svg.');
if (!fs.existsSync(path.join(DIST_DIR, '.nojekyll'))) failures.push('Missing dist/.nojekyll for GitHub Pages.');

const ogPath = path.join(DIST_DIR, 'og-share.png');
if (!fs.existsSync(ogPath) || fs.statSync(ogPath).size < 1024) {
  failures.push('Missing or empty dist/og-share.png.');
} else {
  const buf = fs.readFileSync(ogPath);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== 1200 || h !== 630) {
    failures.push(`dist/og-share.png dimensions are ${w}x${h}; expected 1200x630.`);
  }
}

for (const route of PUBLIC_ROUTES) {
  const htmlPath =
    route === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, route.replace(/^\//, ''), 'index.html');
  if (!fs.existsSync(htmlPath)) {
    failures.push(`Missing static route HTML shell: ${path.relative(ROOT, htmlPath)}`);
  }
}

if (!fs.existsSync(path.join(DIST_DIR, '404.html'))) failures.push('Missing dist/404.html.');

const indexHtml = fs.existsSync(path.join(DIST_DIR, 'index.html'))
  ? fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8')
  : '';
const robotsTxt = fs.existsSync(path.join(DIST_DIR, 'robots.txt'))
  ? fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf8')
  : '';
const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');

if (!IS_PUBLIC) {
  if (!/noindex,\s*nofollow/i.test(indexHtml)) failures.push('[preview] dist/index.html missing noindex, nofollow.');
  if (!/Disallow:\s*\//i.test(robotsTxt)) failures.push('[preview] dist/robots.txt missing Disallow: /.');
  if (fs.existsSync(sitemapPath)) failures.push('[preview] dist/sitemap.xml must not exist in preview mode.');
} else {
  if (process.env.PUBLIC_RELEASE !== 'true' || process.env.VITE_PUBLIC_RELEASE !== 'true') {
    failures.push('[public] PUBLIC_RELEASE=true and VITE_PUBLIC_RELEASE=true required.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(APPROVED_EMAIL)) {
    failures.push('[public] Missing approved VITE_CORPORATE_EMAIL.');
  }
  if (!fs.existsSync(sitemapPath)) failures.push('[public] Missing dist/sitemap.xml.');
  if (!fs.existsSync(path.join(DIST_DIR, 'CNAME'))) failures.push('[public] Missing dist/CNAME for GitHub Pages.');
  if (/noindex/i.test(indexHtml)) failures.push('[public] Staging noindex tag still in dist/index.html.');
  if (!indexHtml.includes(`rel="canonical" href="${SITE_URL}/"`)) {
    failures.push(`[public] Missing canonical link "${SITE_URL}/".`);
  }
}

if (failures.length > 0) {
  console.error(`\n[verify-build:BenDanEnterprises:${requestedMode}] FAILED (${failures.length} issue(s)):`);
  for (const msg of failures) console.error(`  - ${msg}`);
  process.exit(1);
}

console.log(
  `[verify-build:BenDanEnterprises:${requestedMode}] PASS — 0 leaks, 0 forbidden terms, 15 WebP assets verified, ${PUBLIC_ROUTES.length} static routes, .nojekyll & og-share.png (1200x630) verified, ${
    IS_PUBLIC ? `canonical=${SITE_URL} + CNAME` : 'preview noindex active'
  }.`
);
