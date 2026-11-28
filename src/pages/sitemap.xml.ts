import type { APIRoute } from 'astro';
import { cases } from '../data/site';

// One sitemap at the exact path /sitemap.xml. The 404 page is left out: GitHub Pages serves it with HTTP 404.
export const GET: APIRoute = ({ site }) => {
  const paths = ['/', ...cases.map((c) => `/work/${c.slug}/`), '/archive/'];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
