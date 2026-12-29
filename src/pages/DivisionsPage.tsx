import { Link } from 'react-router-dom';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { DIVISIONS, getDivisionPlate } from '../data/divisionsData';
import { usePageMeta } from '../hooks/usePageMeta';
import './DivisionsPage.css';

export default function DivisionsPage() {
  usePageMeta({
    title: 'Divisions & Business Lines — Ben-Dan Enterprises LLC',
    description:
      'Detailed structure of Ben-Dan Enterprises LLC across Technology & Software, Consulting & Business Solutions, and Media & Knowledge.',
    path: '/divisions',
  });

  return (
    <div className="divisions-page">
      <a href="#divisions-main" className="skip-link">
        Skip to divisions
      </a>
      <div className="film-grain" aria-hidden="true" />
      <SiteHeader />

      <main id="divisions-main">
        <header className="corp-subhero">
          <div className="container">
            <span className="corp-kicker">Ben-Dan Enterprises LLC · Corporate Structure</span>
            <h1 className="corp-heading">
              Three divisions. <em>Seven structured lines.</em>
            </h1>
            <p className="corp-lead">
              Every line below reflects a defined capability area within Ben-Dan Enterprises LLC.
              Status indicators clearly distinguish our current primary commercial focus from
              selective project capabilities and software lines still in development.
            </p>
          </div>
        </header>

        <section className="corp-section">
          <div className="container divisions-stack">
            {DIVISIONS.map((div) => {
              const plate = getDivisionPlate(div.plateBase);
              return (
                <article key={div.id} id={div.id} className="division-block">
                  <div className="division-block__head">
                    <div className="division-block__plate">
                      <img
                        src={plate.src}
                        srcSet={plate.srcSet}
                        sizes="(max-width: 960px) 100vw, 42vw"
                        width={plate.width}
                        height={plate.height}
                        alt={div.plateAlt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <span className="corp-kicker">{div.code}</span>
                    <h2>{div.name}</h2>
                    <p className="division-block__tagline">{div.tagline}</p>
                    <p className="division-block__overview">{div.overview}</p>
                  </div>

                  <div className="division-block__lines">
                    {div.lines.map((line) => (
                      <div key={line.id} className="division-line-item">
                        <div className="division-line-item__top">
                          <div>
                            <span className="division-line-item__code">{line.code}</span>
                            <h3>{line.name}</h3>
                            <span className="division-line-item__mode">{line.deliveryMode}</span>
                          </div>
                          <span className={`line-status line-status--${line.statusTone}`}>
                            {line.statusLabel}
                          </span>
                        </div>
                        <p>{line.description}</p>
                        <p className="division-line-item__note">
                          <strong>Activation &amp; scope note:</strong> {line.readinessNote}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}

            <div className="divisions-foot-cta">
              <div>
                <h3>Looking for the right engagement path?</h3>
                <p>
                  Start a corporate or commercial inquiry and we will clarify scope, readiness,
                  and contracting entity before any commitment.
                </p>
              </div>
              <Link to="/contact" className="corp-btn-primary">
                Route an inquiry &rarr;
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
