# Ben-Dan Enterprises LLC (`bendanenterprises.com`)

Streamlined, launch-ready single-page corporate site for **Ben-Dan Enterprises LLC** (Pennsylvania LLC), configured for immediate **GitHub Pages** deployment.

> **Note:** The full v2.0 kinetic 3D/scrollytelling/YouTube-theater redesign is preserved intact on Git branch `v2-monolith-redesign`.

## Switching Contact Email or Backend Later
Everything is controlled in one file: `src/config/siteConfig.ts` (or via GitHub repository variables):
1. **Change destination email (e.g. from `nvzvisuals@gmail.com` to `contact@bendanenterprises.com`):**
   Update `DEFAULT_CONTACT_EMAIL` in `src/config/siteConfig.ts` (or set `VITE_CORPORATE_EMAIL` in GitHub Actions variables). The direct `mailto:` link, copy button, and FormSubmit relay update automatically.
2. **Switch to a Cloudflare Worker + Resend API backend later:**
   Set `VITE_CONTACT_ENDPOINT` (or `customEndpoint` in `src/config/siteConfig.ts`). When configured, the form sends JSON `{ name, email, topic, message }` directly to your Worker endpoint instead of FormSubmit with zero UI edits.

### First-Time FormSubmit Activation Note
On the very first test submission from the live site via FormSubmit, FormSubmit sends a one-time confirmation email to `nvzvisuals@gmail.com`. Click that activation link once, and every subsequent inquiry delivers straight to your inbox.

## Local Commands
```bash
npm install
npm run dev       # http://127.0.0.1:5175
npm run build     # Public release build (CNAME, sitemap.xml, canonical, leak/asset checks)
npm run preview   # http://127.0.0.1:4175
```

## Deploying Live Today on GitHub Pages
1. Create a GitHub repository and push `main` (`git remote add origin ... && git push -u origin main`).
2. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Point your `bendanenterprises.com` DNS A / CNAME records to GitHub Pages (GitHub reads `dist/CNAME` automatically).
