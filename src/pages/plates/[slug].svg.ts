import type { APIRoute } from 'astro';
import { plates } from '../../lib/plates';

export function getStaticPaths() {
  return Object.keys(plates).map((slug) => ({ params: { slug } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(plates[params.slug as string].svg(), { headers: { 'Content-Type': 'image/svg+xml' } });
