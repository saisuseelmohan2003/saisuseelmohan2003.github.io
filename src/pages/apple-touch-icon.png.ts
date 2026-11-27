import type { APIRoute } from 'astro';
import { renderPng } from '../lib/field-svg';

// Same glyph as public/favicon.svg, on a full-bleed #0b0c0d square: iOS applies its own corner mask.
export const GET: APIRoute = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#0b0c0d"/>
  <path d="M5.5 5.5h7v7h-7v7v7h7v-7h7v7h7v-7v-7h-7v-7h7" fill="none" stroke="#398ad6" stroke-width="2.6" stroke-linecap="square"/>
</svg>`;
  return new Response(new Uint8Array(renderPng(svg, 180)), { headers: { 'Content-Type': 'image/png' } });
};
