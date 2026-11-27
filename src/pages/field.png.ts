import type { APIRoute } from 'astro';
import { fieldSvg, renderPng } from '../lib/field-svg';

// Static render of the hero field for readers without JavaScript (shown inside <noscript>).
export const GET: APIRoute = () => {
  const W = 1360;
  const H = 560;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fieldSvg(19800, { x: 0, y: 0, w: W, h: H })}</svg>`;
  return new Response(new Uint8Array(renderPng(svg, W)), { headers: { 'Content-Type': 'image/png' } });
};
