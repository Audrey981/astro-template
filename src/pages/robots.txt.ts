import type { APIRoute } from 'astro';
import { withBase } from '../utils/url.ts';

// PUBLIC_NOINDEX=true (préproduction) : tout le site est fermé aux robots.
export const GET: APIRoute = ({ site }) => {
  if (import.meta.env.PUBLIC_NOINDEX === 'true') {
    return new Response('User-agent: *\nDisallow: /\n');
  }
  const sitemapURL = new URL(withBase('sitemap-index.xml'), site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL.href}\n`);
};
