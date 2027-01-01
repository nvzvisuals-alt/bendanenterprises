# Ben-Dan Enterprises LLC (`bendanenterprises.com`)

Streamlined, launch-ready single-page corporate site for **Ben-Dan Enterprises LLC** (Pennsylvania LLC), hosted on **GitHub Pages** with a first-party **Cloudflare Worker + Cloudflare Email Sending** contact API.

> **Note:** The full v2.0 kinetic 3D/scrollytelling/YouTube-theater redesign is preserved intact on Git branch `v2-monolith-redesign`.

## Contact Form Architecture (`contact.bendanenterprises.com`)
- **Frontend Config:** `src/config/siteConfig.ts` points to `https://contact.bendanenterprises.com/contact` (overrideable via `VITE_CONTACT_ENDPOINT`) and routes inquiries across `info@`, `sales@`, and `support@bendanenterprises.com`.
- **Cloudflare Worker (`worker/`):** `bendan-contact-api` (`worker/src/index.js`, `worker/wrangler.jsonc`) validates CORS origin, payload bounds, honeypot, and allowlisted recipients, then delivers via Cloudflare's native `send_email` binding from `noreply@mail.bendanenterprises.com` with `Reply-To` set to the visitor's email.
- **Sending Subdomain:** `mail.bendanenterprises.com` carries isolated SPF/DKIM/DMARC records on Cloudflare Email Sending so the apex `bendanenterprises.com` Google Workspace MX/SPF/DKIM records stay untouched.

## Local Commands
```bash
npm install
npm run dev       # http://127.0.0.1:5175
npm run build     # Public release build (CNAME, sitemap.xml, canonical, leak/asset checks)
npm run preview   # http://127.0.0.1:4175
```

## Deploying
- **Frontend:** Pushing to `main` runs `.github/workflows/deploy.yml` and publishes `dist/` to GitHub Pages (`bendanenterprises.com`).
- **Contact Worker:** Source lives in `worker/` (`wrangler.jsonc` + `src/index.js`), deployed to `contact.bendanenterprises.com`.
