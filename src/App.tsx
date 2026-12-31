import { useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { ContactSection } from './components/ContactSection';
import { SiteFooter } from './components/SiteFooter';
import { LegalModal } from './components/LegalModal';
import { CORE_AREAS, SITE_CONFIG } from './config/siteConfig';
import './App.css';

export function App() {
  const [legalOpen, setLegalOpen] = useState(false);

  return (
    <div id="top" className="bde-page">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main id="main-content">
        {/* ====================================================================
            1. MONUMENTAL ARCHITECTURAL HERO
            ==================================================================== */}
        <section className="bde-hero" aria-labelledby="bde-hero-title">
          <div className="bde-hero__backdrop" aria-hidden="true">
            <img
              src="/images/hero-monolith-1280.webp"
              srcSet="/images/hero-monolith-768.webp 768w, /images/hero-monolith-1280.webp 1280w, /images/hero-monolith-1920.webp 1920w"
              sizes="100vw"
              width={1920}
              height={1080}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="bde-hero__art"
            />
            <div className="bde-hero__veil" />
          </div>

          <div className="container bde-hero__frame">
            <div className="bde-hero__grid">
              <div className="bde-hero__editorial">
                <span className="kicker">{SITE_CONFIG.legalName} &middot; Pennsylvania</span>

                <h1 id="bde-hero-title" className="bde-hero__title">
                  <span>{SITE_CONFIG.shortName}. </span>
                  <em>{SITE_CONFIG.tagline}</em>
                </h1>

                <p className="bde-hero__desc">
                  {SITE_CONFIG.legalName} is an independent Pennsylvania operating umbrella
                  overseeing focused work across technology and software, operational business
                  consulting, and visual media.
                </p>

                <div className="bde-hero__actions">
                  <a href="#contact" className="btn-primary">
                    Get in touch <span aria-hidden="true">&rarr;</span>
                  </a>
                  <a href="#operations" className="btn-secondary">
                    Core operations <span aria-hidden="true">&darr;</span>
                  </a>
                </div>
              </div>

              <div className="bde-hero__emblem-col">
                <div className="bde-hero__medallion">
                  <img
                    src={SITE_CONFIG.logo.src}
                    srcSet={SITE_CONFIG.logo.srcSet}
                    sizes="(max-width: 640px) 180px, 240px"
                    width={512}
                    height={512}
                    alt={SITE_CONFIG.logo.alt}
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </div>
            </div>

            <div className="bde-hero__floor">
              <span>TECHNOLOGY &amp; SOFTWARE</span>
              <span>CONSULTING &amp; BUSINESS SOLUTIONS</span>
              <span>MEDIA &amp; KNOWLEDGE</span>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. THREE CONCISE UMBRELLA AREAS
            ==================================================================== */}
        <section id="operations" className="ops-band" aria-labelledby="ops-heading">
          <div className="container">
            <header className="ops-head">
              <span className="kicker">Core Operations</span>
              <h2 id="ops-heading" className="ops-title">
                Three disciplines under <em>one foundation.</em>
              </h2>
              <p className="ops-lead">
                Rather than forcing every venture into a single mold, {SITE_CONFIG.legalName}{' '}
                provides the shared legal and operational structure behind focused software,
                consulting, and media work—built to remove recurring friction so you can reclaim
                time for what matters.
              </p>
            </header>

            <div className="ops-grid">
              {CORE_AREAS.map((area) => (
                <article key={area.index} className="ops-column">
                  <div className="ops-column__plate">
                    <img
                      src={`/images/${area.plateBase}-1280.webp`}
                      srcSet={`/images/${area.plateBase}-768.webp 768w, /images/${area.plateBase}-1280.webp 1280w, /images/${area.plateBase}-1920.webp 1920w`}
                      sizes="(max-width: 860px) 100vw, 32vw"
                      width={1280}
                      height={720}
                      alt={area.plateAlt}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="ops-column__index">{area.index}</span>
                  </div>

                  <h3>{area.title}</h3>
                  <p>{area.summary}</p>
                </article>
              ))}
            </div>

            <p className="ops-footnote">
              Individual projects, services, and products operate selectively under the{' '}
              {SITE_CONFIG.legalName} umbrella.
            </p>
          </div>
        </section>

        {/* ====================================================================
            3. LIVE CONTACT SECTION (ROLE-ROUTED: INFO, SALES & SUPPORT)
            ==================================================================== */}
        <ContactSection />
      </main>

      <SiteFooter onOpenLegal={() => setLegalOpen(true)} />
      <LegalModal open={legalOpen} onClose={() => setLegalOpen(false)} />
    </div>
  );
}
