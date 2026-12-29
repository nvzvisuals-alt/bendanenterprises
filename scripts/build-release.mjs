import { execSync } from 'node:child_process';

if (process.env.PUBLIC_RELEASE !== 'true') {
  console.error(
    '[build-release:BenDanEnterprises] Refused: set PUBLIC_RELEASE=true (plus VITE_CORPORATE_EMAIL and optional VITE_BUILTBYKBD_URL) for public production builds.'
  );
  process.exit(1);
}

const env = {
  ...process.env,
  PUBLIC_RELEASE: 'true',
  VITE_PUBLIC_RELEASE: 'true',
  VITE_SITE_URL: (process.env.VITE_SITE_URL || 'https://bendanenterprises.com').trim(),
};

execSync(
  'npx tsc --noEmit && npx vite build && node scripts/prepare-release-dist.mjs && node scripts/verify-build.mjs --mode=public',
  { stdio: 'inherit', env }
);
