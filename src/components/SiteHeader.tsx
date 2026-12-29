import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useTheme } from '../hooks/useTheme';
import './SiteHeader.css';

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
  const { isLight, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const themeLabel = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="bde-header">
      <div className="container bde-header__inner">
        <a href="#top" className="bde-brand" aria-label="Ben-Dan Enterprises LLC">
          <span className="bde-brand__seal" aria-hidden="true">
            <img src="/images/bde-logo-256.webp" width={36} height={36} alt="" />
          </span>
          <span className="bde-brand__copy">
            <strong>{SITE_CONFIG.shortName}</strong>
            <span>LLC &middot; PENNSYLVANIA</span>
          </span>
        </a>

        <nav className="bde-nav-desktop" aria-label="Primary navigation">
          <a href="#operations" className="bde-nav-link">
            Operations
          </a>
          <a href="#contact" className="bde-nav-link">
            Contact
          </a>

          <button
            type="button"
            className="bde-theme-btn"
            aria-pressed={isLight}
            aria-label={themeLabel}
            onClick={toggleTheme}
          >
            {isLight ? <MoonIcon /> : <SunIcon />}
            <span>{isLight ? 'Dark' : 'Light'}</span>
          </button>

          <a href="#contact" className="bde-header__cta">
            Get in touch
          </a>
        </nav>

        <div className="bde-nav-mobile">
          <button
            type="button"
            className="bde-theme-btn"
            aria-pressed={isLight}
            aria-label={themeLabel}
            onClick={toggleTheme}
          >
            {isLight ? <MoonIcon /> : <SunIcon />}
          </button>

          <button
            type="button"
            className="bde-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="bde-mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="bde-mobile-menu" className="bde-mobile-drawer" aria-label="Mobile navigation">
          <div className="container bde-mobile-drawer__inner">
            <a href="#operations" className="bde-mobile-link" onClick={() => setMenuOpen(false)}>
              Core Operations
            </a>
            <a href="#contact" className="bde-mobile-link" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
