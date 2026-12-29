import { Link } from 'react-router-dom';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { SITE_CONFIG } from '../config/siteConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import './NotFoundPage.css';

export default function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found — Ben-Dan Enterprises LLC',
    description: 'The requested page could not be found on Ben-Dan Enterprises.',
    path: '/404',
  });

  return (
    <div className="corp-notfound">
      <SiteHeader />
      <main className="corp-notfound__main">
        <div className="container corp-notfound__inner">
          <span className="corp-kicker">Error 404 · Route Not Found</span>
          <h1 className="corp-heading">
            This address does <em>not exist.</em>
          </h1>
          <p className="corp-lead">
            The requested route is not part of {SITE_CONFIG.legalName}. Return to the corporate
            overview or view our three divisions directly.
          </p>
          <div className="corp-notfound__actions">
            <Link to="/" className="corp-btn-primary">
              Return to overview &rarr;
            </Link>
            <Link to="/divisions" className="corp-btn-secondary">
              View divisions
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
