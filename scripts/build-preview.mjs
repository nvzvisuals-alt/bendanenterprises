import { execSync } from 'node:child_process';

execSync(
  'npx tsc --noEmit && npx vite build && node scripts/prepare-release-dist.mjs && node scripts/verify-build.mjs --mode=preview',
  {
    stdio: 'inherit',
    env: { ...process.env, PREVIEW_MODE: 'true' },
  }
);
