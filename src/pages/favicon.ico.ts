import type { APIRoute } from 'astro';
import { renderPng } from '../lib/field-svg';

// One 32px PNG wrapped in an ICO container (ICONDIR + one ICONDIRENTRY + PNG bytes), same glyph as public/favicon.svg.
const SIZE = 32;

export const GET: APIRoute = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="4" fill="#0b0c0d"/>
  <path d="M5.5 5.5h7v7h-7v7v7h7v-7h7v7h7v-7v-7h-7v-7h7" fill="none" stroke="#398ad6" stroke-width="2.6" stroke-linecap="square"/>
</svg>`;
  const png = renderPng(svg, SIZE);
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type 1 = icon
  head.writeUInt16LE(1, 4); // image count
  head.writeUInt8(SIZE, 6); // width
  head.writeUInt8(SIZE, 7); // height
  head.writeUInt8(0, 8); // palette colours (none)
  head.writeUInt8(0, 9); // reserved
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14); // image data size
  head.writeUInt32LE(head.length, 18); // image data offset
  return new Response(new Uint8Array(Buffer.concat([head, png])), { headers: { 'Content-Type': 'image/x-icon' } });
};
