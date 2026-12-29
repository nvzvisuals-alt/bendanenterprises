# Ben-Dan Enterprises LLC (`bendanenterprises.com`) — v2.0

Kinetic architectural corporate website for **Ben-Dan Enterprises LLC** (Pennsylvania LLC), engineered for **GitHub Pages** hosting with real-time 3D WebGL geometry, scroll-choreographed division chapters, bespoke art-directed photography, and a YouTube Demonstrations cinema theater.

## Stack & Craft
- **Core:** React 19 + TypeScript (strict) + Vite 6 + React Router 7
- **3D & Kinetic Motion:** Three.js + `@react-three/fiber` + `@react-three/drei` (interactive brushed-titanium & sapphire Tri-Axis Monolith stage), `GSAP` + `ScrollTrigger`, `Motion`, and `Lenis` smooth scrolling — all gracefully disabled under `prefers-reduced-motion` or the header `Calm` toggle.
- **Visual Assets:** Supplied `BDE` metallic emblem (`public/images/bde-logo-{256,512,1024}.webp`) + 4 bespoke art-directed architectural plates compiled into 12 responsive WebP sizes (`hero-monolith`, `div-technology`, `div-consulting`, `div-media`).
- **YouTube Demonstrations Theater:** Configured in one place (`src/data/videoShowcase.ts`). Paste any YouTube URL (`watch?v=`, `youtu.be/`, or `shorts/`) into `youtubeUrl` to activate privacy-enhanced `youtube-nocookie.com` playback inside the cinema modal. Placeholder slots also include an in-modal local preview tester.
- **GitHub Pages Ready:** `.github/workflows/deploy.yml`, `public/.nojekyll`, static per-route HTML shells, `404.html`, and automatic `CNAME` emission on public release builds.

## Commands
```bash
npm install
npm run dev          # Local dev server (http://127.0.0.1:5175)
npm run typecheck    # Strict TypeScript validation
npm run build        # Preview build (noindex) + static routes + leak/asset verification
npm run preview      # Preview built dist/ (http://127.0.0.1:4175)
```

## Adding YouTube Demonstration Videos
Open `src/data/videoShowcase.ts` and paste your published YouTube URL into any slot's `youtubeUrl` property, then rebuild (`npm run build`).

## Deploying to GitHub Pages
1. Push this directory to your GitHub repository (`main` branch).
2. Enable **Settings → Pages → Source: GitHub Actions**.
3. For a public production release on `bendanenterprises.com`, configure repository variables (`PUBLIC_RELEASE=true`, `VITE_CORPORATE_EMAIL`, `VITE_BUILTBYKBD_URL`) or run locally:
```powershell
$env:PUBLIC_RELEASE="true"
$env:VITE_CORPORATE_EMAIL="contact@bendanenterprises.com"
$env:VITE_BUILTBYKBD_URL="https://builtbykbd.com"
npm run build:public
```
