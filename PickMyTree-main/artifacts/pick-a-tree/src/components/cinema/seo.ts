import { mediaUrl } from '@/lib/cinema-media';
import { useEffect } from 'react';

function publicOrigin() {
  const value = import.meta.env.VITE_PUBLIC_ORIGIN;
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      url.pathname === '/' && !url.search && !url.hash ? url.origin : null;
  } catch { return null; }
}

export function useCinemaMetadata(title: string, description: string, language: 'en' | 'ta') {
  useEffect(() => {
    const restore: (() => void)[] = [];
    function updateMeta(attribute: 'property' | 'name', name: string, content: string) {
      const existing = document.head.querySelector(`meta[${attribute}="${name}"]`);
      const meta = existing ?? document.createElement('meta');
      const previous = meta.getAttribute('content');
      meta.setAttribute(attribute, name);
      meta.setAttribute('content', content);
      if (!existing) document.head.append(meta);
      restore.push(() => {
        if (!existing) meta.remove();
        else if (previous !== null) meta.setAttribute('content', previous);
        else meta.removeAttribute('content');
      });
    }

    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('property', 'og:locale', language === 'ta' ? 'ta_IN' : 'en_IN');
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    const origin = publicOrigin();
    if (origin) {
      const url = new URL(import.meta.env.BASE_URL, origin).href;
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = url;
      document.head.append(canonical);
      restore.push(() => canonical.remove());
      updateMeta('property', 'og:url', url);
      updateMeta('property', 'og:image', new URL(mediaUrl('opening', 'webp'), origin).href);
      const website = document.createElement('script');
      website.type = 'application/ld+json';
      website.textContent = JSON.stringify({
        '@context': 'https://schema.org', '@type': 'WebSite', name: 'Pick My Tree', url, inLanguage: ['en-IN', 'ta-IN'],
      });
      document.head.append(website);
      restore.push(() => website.remove());
    }

    return () => { restore.forEach((undo) => undo()); };
  }, [title, description, language]);
}
