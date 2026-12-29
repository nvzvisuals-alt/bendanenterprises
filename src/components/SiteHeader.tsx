import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import { useTheme } from '../hooks/useTheme';
import { useVisualPrefs } from '../hooks/useVisualPrefs';
import './SiteHeader.css';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/divisions', label: 'Divisions', end: false },
  { to: '/demonstrations', label: 'Demos', end: false },
  { to: '/contact', label: 'Contact', end: true },
  { to: '/legal', label: 'Governance', end: true },
];

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.4 9.9A5.7 5.7 0 0 1 6.1 2.6a5.8 5.8 0 1 0 7.3 7.3Z" />
    </svg>
  );
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const { isLight, toggleTheme } = useTheme();
  const { reducedEffects, osReducedMotion, toggleReducedEffects } = useVisualPrefs();
  const [menuOpen, setMenuOpen] = useState(false);

  const themeActionLabel = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="corp-header">
      <div className="container corp-header__inner">
        <Link to="/" className="corp-brand" aria-label="Ben-Dan Enterprises LLC Home">
          <span className="corp-brand__seal" aria-hidden="true">
            <img src="/images/bde-logo-256.webp" width={38} height={38} alt="" />
          </span>
          <span className="corp-brand__copy">
            <strong>{SITE_CONFIG.shortName}</strong>
            <span>LLC &middot; PENNSYLVANIA</span>
          </span>
        </Link>

        <nav className="corp-nav-desktop" aria-label="Primary navigation">
          <div className="corp-nav-links">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `corp-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="corp-header__controls">
            <button
              type="button"
              className="corp-ctrl-btn"
              aria-pressed={isLight}
              aria-label={themeActionLabel}
              onClick={toggleTheme}
            >
              {isLight ? <MoonIcon /> : <SunIcon />}
              <span>{isLight ? 'Dark' : 'Light'}</span>
            </button>

            {!osReducedMotion && (
              <button
                type="button"
                className={`corp-ctrl-btn ${reducedEffects ? 'is-active' : ''}`}
                aria-pressed={reducedEffects}
                onClick={toggleReducedEffects}
                title="Toggle 3D & smooth-motion effects"
              >
                {reducedEffects ? 'Static' : 'Calm'}
              </button>
            )}
          </div>
        </nav>

        <div className="corp-nav-mobile-bar">
          <button
            type="button"
            className="corp-ctrl-btn"
            aria-pressed={isLight}
            aria-label={themeActionLabel}
            onClick={toggleTheme}
          >
            {isLight ? <MoonIcon /> : <SunIcon />}
          </button>

          <button
            type="button"
            className="corp-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="corp-mobile-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="corp-mobile-drawer" className="corp-mobile-drawer" aria-label="Mobile navigation">
          <div className="container corp-mobile-drawer__inner">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `corp-mobile-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}

            {!osReducedMotion && (
              <button
                type="button"
                className="corp-ctrl-btn corp-ctrl-btn--full"
                aria-pressed={reducedEffects}
                onClick={() => {
                  toggleReducedEffects();
                  setMenuOpen(false);
                }}
              >
                {reducedEffects ? 'Enable 3D & kinetic motion' : 'Switch to calm static view'}
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
