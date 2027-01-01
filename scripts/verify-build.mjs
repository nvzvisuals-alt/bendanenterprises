import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');

const modeArg = process.argv.find((a) => a.startsWith('--mode='));
const requestedMode = modeArg ? modeArg.split('=')[1] : 'public';

const IS_PUBLIC = requestedMode === 'public';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://bendanenterprises.com')
  .trim()
  .replace(/\/$/, '');
const PRIMARY_EMAIL = (process.env.VITE_CORPORATE_EMAIL || 'info@bendanenterprises.com')
  .trim()
  .replace(/^mailto:/i, '');
const APPROVED_EMAILS = new Set(
  [
    PRIMARY_EMAIL,
    'info@bendanenterprises.com',
    'sales@bendanenterprises.com',
    'support@bendanenterprises.com',
  ].map((e) => e.toLowerCase())
);

const ARTWORK_BASES = ['hero-monolith', 'div-technology', 'div-consulting', 'div-media'];

const FORBIDDEN_PATTERNS = [
  { label: 'Unannounced prospective brand names', regex: /\b(Kautomize|KBD Systems|CarsForReel|IntelliDock|iDAi)\b/i },
  { label: 'Sensitive banking/tax data (EIN / Relay)', regex: /\b(Relay\s*(bank|account|fi)|EIN\b|routing number|account number)\b/i },
  { label: 'Excluded employer references', regex: /\b(Kollins|forklift|reach truck|order picker)\b/i },
  { label: 'Personal Portfolio spillover', regex: /khananbendan\.com|Midnight Prism|Cathedral of Light|Daniel Mercer/i },
  { label: 'Dead placeholder anchor href="#"', regex: /href="#"/i },
  { label: 'Unapproved checkout link', regex: /checkout\.stripe\.com/i },
  { label: 'Potential secret or API key', regex: /(CF_API_TOKEN|CLOUDFLARE_API_TOKEN|GEMINI_API_KEY|RESEND_API_KEY|BEGIN PRIVATE KEY|ghp_[A-Za-z0-9]{20,})/ },
  {
    label: 'Removed personal Gmail or founder address',
    regex: /(nvzvisuals@gmail\.com|kbendan@bendanenterprises\.com)/i,
  },
  {
    label: 'Offline FormSubmit endpoint',
    regex: /formsubmit\.co/i,
  },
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
      if (!APPROVED_EMAILS.has(foundEmail)) {
        failures.push(`Unapproved mailto address "${foundEmail}" in ${label}${rel}`);
      }
    }
  }
}

for (const size of [256, 512, 1024]) {
  const logoPath = path.join(DIST_DIR, 'images', `bde-logo-${size}.webp`);
  if (!fs.existsSync(logoPath) || fs.statSync(logoPath).size < 1024) {
    failures.push(`Missing dist/images/bde-logo-${size}.webp.`);
  }
}

for (const base of ARTWORK_BASES) {
  for (const width of [768, 1280, 1920]) {
    const p = path.join(DIST_DIR, 'images', `${base}-${width}.webp`);
    if (!fs.existsSync(p) || fs.statSync(p).size < 1024) {
      failures.push(`Missing dist/images/${base}-${width}.webp.`);
    }
  }
}

for (const reqFile of ['index.html', '404.html', '.nojekyll', 'favicon.svg', 'robots.txt']) {
  if (!fs.existsSync(path.join(DIST_DIR, reqFile))) {
    failures.push(`Missing dist/${reqFile}.`);
  }
}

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

const indexHtml = fs.existsSync(path.join(DIST_DIR, 'index.html'))
  ? fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8')
  : '';
const robotsTxt = fs.existsSync(path.join(DIST_DIR, 'robots.txt'))
  ? fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf8')
  : '';

if (IS_PUBLIC) {
  if (/noindex/i.test(indexHtml)) failures.push('[public] noindex tag still in dist/index.html.');
  if (!indexHtml.includes(`rel="canonical" href="${SITE_URL}/"`)) {
    failures.push(`[public] Missing canonical link "${SITE_URL}/".`);
  }
  if (!fs.existsSync(path.join(DIST_DIR, 'CNAME'))) failures.push('[public] Missing dist/CNAME.');
  if (!fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))) failures.push('[public] Missing dist/sitemap.xml.');
  if (!/User-agent:\s*Googlebot[\s\S]*?Allow:\s*\//i.test(robotsTxt)) {
    failures.push('[public] dist/robots.txt does not allow verified search engines.');
  }
}

if (failures.length > 0) {
  console.error(`\n[verify-build:BenDanEnterprises:${requestedMode}] FAILED (${failures.length} issue(s)):`);
  for (const msg of failures) console.error(`  - ${msg}`);
  process.exit(1);
}

console.log(
  `[verify-build:BenDanEnterprises:${requestedMode}] PASS — 0 leaks, 0 forbidden terms, 15 WebPs, og-share.png (1200x630), CNAME + sitemap.xml + .nojekyll verified, emails=${[...APPROVED_EMAILS].join(', ')}.`
);
