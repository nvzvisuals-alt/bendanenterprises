import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

export function usePageMeta({ title, description, path }: PageMetaOptions) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    const existingCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, '');
    const isNotFound = path === '/404';

    if (baseUrl && !isNotFound) {
      const normalizedPath = path === '/' ? '/' : path;
      const canonicalHref = `${baseUrl}${normalizedPath}`;
      if (existingCanonical) {
        existingCanonical.href = canonicalHref;
      } else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = canonicalHref;
        document.head.appendChild(link);
      }
      upsertMeta('property', 'og:url', canonicalHref);
      upsertMeta('property', 'og:image', `${baseUrl}/og-share.png`);
      upsertMeta('name', 'twitter:image', `${baseUrl}/og-share.png`);
    } else if (existingCanonical) {
      existingCanonical.remove();
    }
  }, [title, description, path]);
}
