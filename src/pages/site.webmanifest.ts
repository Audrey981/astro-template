import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site.ts';
import { withBase } from '../utils/url.ts';

// Manifeste généré à partir de src/config/site.ts
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        name: siteConfig.name,
        short_name: siteConfig.name,
        start_url: withBase(''),
        icons: [
          { src: withBase('web-app-manifest-192x192.png'), sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: withBase('web-app-manifest-512x512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        theme_color: siteConfig.themeColor,
        background_color: '#ffffff',
        display: 'standalone'
      },
      null,
      2
    ),
    { headers: { 'Content-Type': 'application/manifest+json' } }
  );
