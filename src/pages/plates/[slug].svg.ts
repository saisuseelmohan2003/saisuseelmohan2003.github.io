import type { APIRoute } from 'astro';
import { drawPlate, plates } from '../../lib/plates';

export function getStaticPaths() {
  return Object.keys(plates).flatMap((slug) => ['light', 'dark'].map((t) => ({ params: { slug: `${slug}-${t}` }, props: { slug, light: t === 'light' } })));
}

export const GET: APIRoute = ({ props }) => new Response(drawPlate(props.slug, props.light), { headers: { 'Content-Type': 'image/svg+xml' } });
