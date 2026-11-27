// Build-time SVG of the hero field, rendered to PNG by @resvg/resvg-js for og.png and the no-JS fallback.
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { gilbert, bucketColours, BUCKETS } from './gilbert';

type Rect = { x: number; y: number; w: number; h: number };

function bestPitch(count: number, w: number, h: number) {
  let best = { cols: count, rows: 1, pitch: 0 };
  for (let c = 1; c <= count; c++) {
    if (count % c) continue;
    const r = count / c;
    const pitch = Math.min(w / c, h / r);
    if (pitch > best.pitch) best = { cols: c, rows: r, pitch };
  }
  return best;
}

// Same geometry as src/scripts/field.ts: node squares at 50% of pitch, connectors at 20%, curve order.
export function fieldSvg(count: number, rect: Rect): string {
  const { cols, rows, pitch: P } = bestPitch(count, rect.w, rect.h);
  const ox = rect.x + (rect.w - cols * P) / 2;
  const oy = rect.y + (rect.h - rows * P) / 2;
  const curve = gilbert(cols, rows);
  const m = Math.max(1, P * 0.5);
  const t = Math.max(0.6, P * 0.2);
  const colours = bucketColours();
  const per = count / BUCKETS;
  const cx = (i: number) => ox + (curve[i * 2] + 0.5) * P;
  const cy = (i: number) => oy + (curve[i * 2 + 1] + 0.5) * P;
  const f = (n: number) => n.toFixed(2);
  let out = '';
  for (let b = 0; b < BUCKETS; b++) {
    const start = Math.floor(b * per);
    const end = Math.min(count, Math.floor((b + 1) * per));
    let links = '';
    let nodes = '';
    for (let i = start; i < end; i++) {
      if (i < count - 1) {
        const dx = Math.abs(cx(i + 1) - cx(i));
        const dy = Math.abs(cy(i + 1) - cy(i));
        if (dy < 1e-6) links += `M${f(Math.min(cx(i), cx(i + 1)))} ${f(cy(i) - t / 2)}h${f(dx)}v${f(t)}h${f(-dx)}z`;
        else links += `M${f(cx(i) - t / 2)} ${f(Math.min(cy(i), cy(i + 1)))}h${f(t)}v${f(dy)}h${f(-t)}z`;
      }
      nodes += `M${f(cx(i) - m / 2)} ${f(cy(i) - m / 2)}h${f(m)}v${f(m)}h${f(-m)}z`;
    }
    out += `<path fill="${colours[b]}" fill-opacity="0.5" d="${links}"/><path fill="${colours[b]}" d="${nodes}"/>`;
  }
  return out;
}

const FONT_DIR = join(process.cwd(), 'src', 'assets', 'fonts-ttf');

export function renderPng(svg: string, width: number): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      loadSystemFonts: false,
      fontFiles: ['Switzer-Regular.otf', 'Switzer-Medium.otf', 'Switzer-Semibold.otf', 'CommitMono-400-Regular.ttf'].map((f) => join(FONT_DIR, f)),
      defaultFontFamily: 'Switzer',
    },
  });
  return resvg.render().asPng();
}
