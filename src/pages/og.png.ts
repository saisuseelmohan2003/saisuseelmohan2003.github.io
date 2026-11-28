import type { APIRoute } from 'astro';
import { fieldSvg, renderPng } from '../lib/field-svg';
import { person } from '../data/site';

export const GET: APIRoute = () => {
  const W = 1200;
  const H = 630;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#0b0c0d"/>
  <text x="56" y="76" font-family="Switzer" font-weight="500" font-size="34" fill="#ecedee">${person.name}</text>
  <text x="54" y="150" font-family="Switzer" font-weight="500" font-size="58" letter-spacing="-2" fill="#ecedee">${person.thesis[0]}</text>
  <text x="54" y="208" font-family="Switzer" font-weight="500" font-size="58" letter-spacing="-2" fill="#ecedee">${person.thesis[1]}</text>
  <text x="1144" y="76" text-anchor="end" font-family="CommitMono" font-size="20" fill="#8e9196">AI Solutions &amp; Business Analyst, Bengaluru</text>
  ${fieldSvg(19800, { x: 56, y: 250, w: 1088, h: 322 })}
  <text x="56" y="606" font-family="CommitMono" font-size="20" fill="#8e9196">19.8M delivery records, Reliance Retail. 1 mark = 1,000 records.</text>
</svg>`;
  return new Response(new Uint8Array(renderPng(svg, W)), { headers: { 'Content-Type': 'image/png' } });
};
