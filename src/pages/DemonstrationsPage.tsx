import { Link } from 'react-router-dom';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { VideoShowcaseSection } from '../components/media/VideoShowcaseSection';
import { usePageMeta } from '../hooks/usePageMeta';
import './DemonstrationsPage.css';

export default function DemonstrationsPage() {
  usePageMeta({
    title: 'Demonstrations & Media Reel — Ben-Dan Enterprises LLC',
    description:
      'Recorded system walkthroughs, software demonstrations, and selective visual production reels hosted via YouTube.',
    path: '/demonstrations',
  });

  return (
    <div className="demos-page">
      <a href="#demos-main" className="skip-link">
        Skip to demonstrations
      </a>
      <div className="film-grain" aria-hidden="true" />
      <SiteHeader />

      <main id="demos-main">
        <header className="corp-subhero">
          <div className="container">
            <span className="corp-kicker">Ben-Dan Enterprises LLC · Cinema Showcase</span>
            <h1 className="corp-heading">
              Demonstrations &amp; <em>visual proof.</em>
            </h1>
            <p className="corp-lead">
              Video walkthroughs spanning operational systems automation, standalone software
              prototypes, and selective visual production. Click any slot below to launch the
              cinema player—or preview any YouTube URL locally right inside the theater.
            </p>
          </div>
        </header>

        <VideoShowcaseSection compactHeading />

        <section className="corp-section">
          <div className="container demos-guide">
            <div className="demos-guide__copy">
              <span className="corp-kicker">Owner Configuration Note</span>
              <h2>Drop in any YouTube URL in seconds</h2>
              <p>
                Open <code>src/data/videoShowcase.ts</code> and paste any{' '}
                <code>youtube.com/watch?v=...</code>, <code>youtu.be/...</code>, or Shorts link
                into the <code>youtubeUrl</code> field of any slot. The player automatically uses
                privacy-enhanced <code>youtube-nocookie.com</code> embeds with zero tracking
                scripts loaded until a visitor presses Play.
              </p>
            </div>
            <Link to="/contact" className="corp-btn-primary">
              Discuss a demonstration &rarr;
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
