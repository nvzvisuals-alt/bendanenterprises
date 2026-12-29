import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { CanvasErrorBoundary } from '../components/CanvasErrorBoundary';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { VideoShowcaseSection } from '../components/media/VideoShowcaseSection';
import type { KineticStageMode } from '../components/kinetic/MonolithHeroCanvas';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  CORPORATE_HERO,
  CORPORATE_PRINCIPLES,
  DIVISIONS,
  getDivisionPlate,
  type CorporateDivision,
} from '../data/divisionsData';
import { BRAND_REGISTRY } from '../data/brandRegistry';
import { usePageMeta } from '../hooks/usePageMeta';
import { useTheme } from '../hooks/useTheme';
import { useVisualPrefs } from '../hooks/useVisualPrefs';
import { trackCorporateEvent } from '../utils/telemetry';
import './HomePage.css';

gsap.registerPlugin(ScrollTrigger);

const MonolithHeroCanvas = lazy(() => import('../components/kinetic/MonolithHeroCanvas'));

const STAGE_MODES: { id: KineticStageMode; label: string }[] = [
  { id: 'monolith', label: 'Monolith' },
  { id: 'tri-axis', label: 'Tri-Axis' },
  { id: 'aperture', label: 'Aperture' },
];

export default function HomePage() {
  usePageMeta({
    title: 'Ben-Dan Enterprises LLC — Technology, Advisory & Media',
    description: CORPORATE_HERO.description,
    path: '/',
  });

  const { isLight } = useTheme();
  const { canUseWebGL, reducedEffects, tabVisible } = useVisualPrefs();

  const [stageMode, setStageMode] = useState<KineticStageMode>('monolith');
  const [pulseSignal, setPulseSignal] = useState(0);
  const [heroInView, setHeroInView] = useState(true);
  const [webglReady, setWebglReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [activeDivId, setActiveDivId] = useState<CorporateDivision['id']>('technology');

  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({});

  const use3D = canUseWebGL && !contextLost;
  const activeDiv = DIVISIONS.find((d) => d.id === activeDivId) ?? DIVISIONS[0];
  const activePlate = getDivisionPlate(activeDiv.plateBase);

  useEffect(() => {
    if (canUseWebGL) setContextLost(false);
    else setWebglReady(false);
  }, [canUseWebGL]);

  // Pause WebGL loop cleanly when hero scrolls out of view
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setHeroInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 }
    );
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  // GSAP Hero Stagger + Scroll-Linked Kinetic Progress
  useEffect(() => {
    const page = pageRef.current;
    const hero = heroRef.current;
    if (!page || !hero) return;

    const ctx = gsap.context(() => {
      if (!reducedEffects) {
        gsap.fromTo(
          '.hero-reveal',
          { y: 22, opacity: 0.001 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, page);

    return () => ctx.revert();
  }, [reducedEffects]);

  // Scrollytelling: switch sticky artwork plate as user scrolls past each Division chapter
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-div-chapter') as CorporateDivision['id'] | null;
            if (id) setActiveDivId(id);
          }
        }
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.05 }
    );

    Object.values(chapterRefs.current).forEach((el) => {
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedEffects) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const jumpToDivision = (id: CorporateDivision['id']) => {
    setActiveDivId(id);
    trackCorporateEvent('division_select', { division: id });
    chapterRefs.current[id]?.scrollIntoView({ behavior: reducedEffects ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div ref={pageRef} className="monolith-home" data-webgl={use3D ? 'active' : 'static'}>
      <a href="#corp-main" className="skip-link">
        Skip to Ben-Dan Enterprises overview
      </a>
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main id="corp-main">
        {/* ====================================================================
            1. FULL-BLEED KINETIC MONOLITH HERO (3D + BESPOKE ARCHITECTURE ART)
            ==================================================================== */}
        <section ref={heroRef} className="mono-hero" aria-labelledby="corp-hero-title">
          {/* Layer 1: Bespoke Nano Banana Architectural Foundation (Instant LCP) */}
          <div className="mono-hero__backdrop" aria-hidden="true">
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
              className="mono-hero__art"
            />
            <div className="mono-hero__veil" />
          </div>

          {/* Layer 2: Interactive Three.js / R3F Brushed-Titanium Tri-Axis Monolith */}
          {use3D && (
            <div className={`mono-hero__webgl ${webglReady ? 'is-ready' : ''}`} aria-hidden="true">
              <CanvasErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <MonolithHeroCanvas
                    mode={stageMode}
                    isLight={isLight}
                    active={heroInView && tabVisible}
                    reducedMotion={reducedEffects}
                    scrollProgressRef={scrollProgressRef}
                    pulseSignal={pulseSignal}
                    onReady={() => setWebglReady(true)}
                    onContextLost={() => setContextLost(true)}
                  />
                </Suspense>
              </CanvasErrorBoundary>
            </div>
          )}

          {/* Layer 3: Monumental Editorial Foreground */}
          <div className="container mono-hero__frame">
            <div className="mono-hero__editorial">
              <div className="mono-hero__seal-row hero-reveal">
                <span className="mono-hero__crest">
                  <img
                    src="/images/bde-logo-256.webp"
                    width={46}
                    height={46}
                    alt={SITE_CONFIG.logo.alt}
                  />
                </span>
                <span className="corp-kicker">{CORPORATE_HERO.kicker}</span>
              </div>

              <h1 id="corp-hero-title" className="mono-hero__title hero-reveal">
                <span className="mono-hero__line">{CORPORATE_HERO.headlineTop} </span>
                <span className="mono-hero__line">{CORPORATE_HERO.headlineMid} </span>
                <em className="mono-hero__accent">{CORPORATE_HERO.headlineAccent}</em>
              </h1>

              <p className="mono-hero__desc hero-reveal">{CORPORATE_HERO.description}</p>

              <div className="mono-hero__actions hero-reveal">
                <a
                  href="#divisions"
                  className="corp-btn-primary"
                  onClick={() => trackCorporateEvent('navigation_cta', { target: 'divisions' })}
                >
                  Explore divisions <span aria-hidden="true">&darr;</span>
                </a>
                <a
                  href="#demonstrations"
                  className="corp-btn-secondary"
                  onClick={() => trackCorporateEvent('navigation_cta', { target: 'demonstrations' })}
                >
                  Watch demonstrations <span aria-hidden="true">&#9654;</span>
                </a>
                <Link to="/contact" className="corp-link">
                  Inquire &rarr;
                </Link>
              </div>
            </div>

            {/* Precision Architectural Floor Bar + 3D Stage Controls */}
            <div className="mono-hero__dock hero-reveal">
              <div className="stage-controls" role="group" aria-label="3D monolith formation mode">
                <span className="stage-controls__label">3D Stage</span>
                {STAGE_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`stage-ctrl-btn ${stageMode === m.id ? 'is-active' : ''}`}
                    aria-pressed={stageMode === m.id}
                    onClick={() => {
                      setStageMode(m.id);
                      trackCorporateEvent('stage_mode_change', { mode: m.id });
                    }}
                  >
                    {m.label}
                  </button>
                ))}
                {use3D && !reducedEffects && (
                  <button
                    type="button"
                    className="stage-pulse-btn"
                    onClick={() => setPulseSignal((n) => n + 1)}
                  >
                    Pulse &#8634;
                  </button>
                )}
              </div>

              <div className="mono-hero__coords">
                <span>3 DIVISIONS</span>
                <span>7 DEFINED LINES</span>
                <span>{SITE_CONFIG.jurisdiction.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. ARCHITECTURAL KINETIC TICKER BAND
            ==================================================================== */}
        <div className="kinetic-ticker" aria-hidden="true">
          <div className="kinetic-ticker__track">
            {[0, 1].map((dup) => (
              <div key={dup} className="kinetic-ticker__group">
                <span>TECHNOLOGY &amp; SOFTWARE</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>SAAS &amp; STANDALONE TOOLS</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>CONSULTING &amp; BUSINESS SOLUTIONS</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>OPERATIONAL SYSTEMS</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>MEDIA &amp; KNOWLEDGE</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>VIDEOGRAPHY · EDITING · INFOPRODUCTS</span>
                <span className="kinetic-ticker__sep">/</span>
                <span>BEN-DAN ENTERPRISES LLC</span>
                <span className="kinetic-ticker__sep">/</span>
              </div>
            ))}
          </div>
        </div>

        {/* ====================================================================
            3. UNBOXED SPLIT-SCREEN SCROLLYTELLING DIVISION CHAPTERS
            ==================================================================== */}
        <section id="divisions" className="scrolly-divisions" aria-labelledby="divisions-heading">
          <div className="container">
            <div className="scrolly-head">
              <div>
                <span className="corp-kicker">Operating Architecture · 01—03</span>
                <h2 id="divisions-heading" className="corp-heading">
                  Three divisions spanning <em>seven structured lines.</em>
                </h2>
                <p className="corp-lead">
                  A disciplined operating umbrella built to launch focused ventures selectively.
                  Each line carries its real activation status—separating active commercial focus
                  from selective capabilities and software under development.
                </p>
              </div>

              <div className="scrolly-jump-bar" role="tablist" aria-label="Jump to division">
                {DIVISIONS.map((div) => (
                  <button
                    key={div.id}
                    type="button"
                    role="tab"
                    aria-selected={activeDivId === div.id}
                    className={`scrolly-jump-btn ${activeDivId === div.id ? 'is-active' : ''}`}
                    onClick={() => jumpToDivision(div.id)}
                  >
                    <span>{div.code}</span>
                    <strong>{div.name}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="scrolly-split">
              {/* Left Sticky Bespoke Visual Cinema Stage */}
              <div className="scrolly-visual-col">
                <div className="scrolly-viewport">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeDiv.id}
                      className="scrolly-plate"
                      initial={reducedEffects ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedEffects ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
                      transition={{ duration: reducedEffects ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <img
                        src={activePlate.src}
                        srcSet={activePlate.srcSet}
                        sizes="(max-width: 980px) 100vw, 46vw"
                        width={activePlate.width}
                        height={activePlate.height}
                        alt={activeDiv.plateAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div className="scrolly-viewport__overlay" aria-hidden="true">
                    <div className="scrolly-viewport__top">
                      <span>{activeDiv.code}</span>
                      <span>{activeDiv.shortIndex}</span>
                    </div>
                    <div className="scrolly-viewport__bottom">
                      <strong>{activeDiv.name}</strong>
                      <span>{activeDiv.lines.length} structured business lines</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Unboxed Editorial Division Chapters */}
              <div className="scrolly-chapters-col">
                {DIVISIONS.map((div) => {
                  const isActive = activeDivId === div.id;
                  const mobilePlate = getDivisionPlate(div.plateBase);
                  return (
                    <article
                      key={div.id}
                      ref={(el) => {
                        chapterRefs.current[div.id] = el;
                      }}
                      data-div-chapter={div.id}
                      className={`div-chapter ${isActive ? 'is-focused' : ''}`}
                      onMouseEnter={() => setActiveDivId(div.id)}
                    >
                      <div className="div-chapter__mobile-plate">
                        <img
                          src={mobilePlate.src}
                          srcSet={mobilePlate.srcSet}
                          sizes="100vw"
                          width={mobilePlate.width}
                          height={mobilePlate.height}
                          alt={div.plateAlt}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>

                      <div className="div-chapter__head">
                        <span className="div-chapter__code">{div.code}</span>
                        <h3>{div.name}</h3>
                        <p className="div-chapter__tagline">{div.tagline}</p>
                        <p className="div-chapter__overview">{div.overview}</p>
                      </div>

                      {/* Unboxed Hairline-Ruled Spec Rows for Each Line */}
                      <div className="div-chapter__lines">
                        {div.lines.map((line) => (
                          <div key={line.id} className="spec-line">
                            <div className="spec-line__top">
                              <div className="spec-line__id-wrap">
                                <span className="spec-line__code">{line.code}</span>
                                <div>
                                  <h4>{line.name}</h4>
                                  <span className="spec-line__mode">{line.deliveryMode}</span>
                                </div>
                              </div>
                              <span className={`line-status line-status--${line.statusTone}`}>
                                {line.statusLabel}
                              </span>
                            </div>
                            <p className="spec-line__desc">{line.description}</p>
                            <p className="spec-line__note">{line.readinessNote}</p>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Magazine Specification Ledger: All 7 Business Lines at a Glance */}
            <div className="master-spec-ledger" aria-label="All seven business lines index">
              <div className="master-spec-ledger__bar">
                <span>MASTER ARCHITECTURE INDEX</span>
                <span>ALL 7 OWNER-SPECIFIED LINES &middot; CURRENT STATUS</span>
              </div>
              <div className="master-spec-table">
                {DIVISIONS.flatMap((div) =>
                  div.lines.map((line) => (
                    <div key={line.id} className="master-spec-row">
                      <span className="master-spec-row__code">{line.code}</span>
                      <span className="master-spec-row__div">{div.name}</span>
                      <strong className="master-spec-row__name">{line.name}</strong>
                      <span className="master-spec-row__mode">{line.deliveryMode}</span>
                      <span className={`line-status line-status--${line.statusTone}`}>
                        {line.statusLabel}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. DEMONSTRATIONS & YOUTUBE MEDIA REEL CINEMA THEATER
            ==================================================================== */}
        <VideoShowcaseSection />

        {/* ====================================================================
            5. OPERATING DOCTRINE — CURSOR-SPOTLIGHT ARCHITECTURAL LEDGER
            ==================================================================== */}
        <section id="principles" className="corp-section" aria-labelledby="principles-heading">
          <div className="container">
            <div className="doctrine-head">
              <span className="corp-kicker">Operating Doctrine</span>
              <h2 id="principles-heading" className="corp-heading">
                Built on discipline, <em>not speculation.</em>
              </h2>
            </div>

            <ol className="spotlight-grid">
              {CORPORATE_PRINCIPLES.map((item) => (
                <li
                  key={item.index}
                  className="spotlight-cell"
                  onPointerMove={handleCardPointerMove}
                >
                  <span className="spotlight-cell__num">{item.index}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ====================================================================
            6. INTERACTIVE BRAND & INITIATIVES REGISTRY (UNBOXED EDITORIAL ROWS)
            ==================================================================== */}
        <section id="initiatives" className="corp-section corp-section--panel" aria-labelledby="registry-heading">
          <div className="container">
            <div className="registry-head">
              <div>
                <span className="corp-kicker">Brands &amp; Initiatives Registry</span>
                <h2 id="registry-heading" className="corp-heading">
                  One legal foundation. <em>Audience-fit identities.</em>
                </h2>
              </div>
              <p className="corp-lead">
                Ben-Dan Enterprises LLC serves as the flexible legal umbrella while allowing
                individual initiatives to carry identities tailored to their audience.
              </p>
            </div>

            <div className="registry-ledger">
              {BRAND_REGISTRY.map((entry, idx) => (
                <article key={entry.id} className="registry-row">
                  <div className="registry-row__index">0{idx + 1}</div>

                  <div className="registry-row__identity">
                    <span className="registry-row__div">{entry.divisionLink}</span>
                    <h3>{entry.name}</h3>
                    <span className="registry-row__role">{entry.role}</span>
                  </div>

                  <div className="registry-row__copy">
                    <p>{entry.description}</p>
                    <p className="registry-row__disclosure">{entry.relationshipDisclosure}</p>
                  </div>

                  <div className="registry-row__action">
                    <span
                      className={`line-status ${
                        entry.status === 'active-initiative'
                          ? 'line-status--active'
                          : entry.status === 'active-entity'
                            ? 'line-status--selective'
                            : 'line-status--development'
                      }`}
                    >
                      {entry.statusLabel}
                    </span>

                    {entry.href ? (
                      <a
                        href={entry.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="corp-link"
                        onClick={() =>
                          trackCorporateEvent('initiative_click', { id: entry.id, external: true })
                        }
                      >
                        {entry.actionLabel} ↗
                      </a>
                    ) : entry.internalRoute ? (
                      <Link
                        to={entry.internalRoute}
                        className="corp-link"
                        onClick={() =>
                          trackCorporateEvent('initiative_click', { id: entry.id, external: false })
                        }
                      >
                        {entry.actionLabel} &rarr;
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            7. MONUMENTAL CLOSING HORIZON + SUPPLIED BDE CREST
            ==================================================================== */}
        <section className="horizon-closing" aria-labelledby="routing-heading">
          <div className="horizon-closing__glow" aria-hidden="true" />
          <div className="container horizon-closing__inner">
            <div className="horizon-closing__crest">
              <img
                src="/images/bde-logo-512.webp"
                srcSet="/images/bde-logo-256.webp 256w, /images/bde-logo-512.webp 512w"
                sizes="150px"
                width={150}
                height={150}
                alt={SITE_CONFIG.logo.alt}
                loading="lazy"
                decoding="async"
              />
            </div>

            <span className="corp-kicker">Initiate a Conversation</span>
            <h2 id="routing-heading" className="horizon-closing__title">
              Ready to build something <em>built to last?</em>
            </h2>
            <p className="horizon-closing__desc">
              Route an operational consulting inquiry, discuss selective media production, or
              explore a corporate partnership directly with {SITE_CONFIG.legalName}.
            </p>

            <div className="horizon-closing__actions">
              <Link to="/contact" className="corp-btn-primary">
                Contact Ben-Dan Enterprises &rarr;
              </Link>
              <Link to="/divisions" className="corp-btn-secondary">
                Full division reference
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
