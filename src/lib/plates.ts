// Generative data plates: build-time SVG covers drawn from resume figures, one mark per real thing.
// No text inside any plate: every figure a visitor reads stays in HTML, where the gate-10 number check sees it.
import { gilbert } from './gilbert';

export const BLUE = '#4f9ef0';
export const AMBER = '#eaa24a';
const BG = '#111113';
const DIM = '#2a2b2f';
const INK = '#f2f1ee';

const W = 1200;
const H = 750;
const f = (n: number) => (Math.round(n * 10) / 10).toString();
const sq = (x: number, y: number, s: number) => `M${f(x)} ${f(y)}h${f(s)}v${f(s)}h${f(-s)}z`;
const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${body}</svg>`;

// A grid of `count` square marks inside a box; the first `lit` are coloured, the rest dim.
function markGrid(count: number, lit: number, box: { x: number; y: number; w: number; h: number }, colour: string, cols?: number) {
  const c = cols ?? Math.ceil(Math.sqrt((count * box.w) / box.h));
  const r = Math.ceil(count / c);
  const p = Math.min(box.w / c, box.h / r);
  const s = p * 0.62;
  const ox = box.x + (box.w - c * p) / 2;
  const oy = box.y + (box.h - r * p) / 2;
  let on = '';
  let off = '';
  for (let i = 0; i < count; i++) {
    const x = ox + (i % c) * p + (p - s) / 2;
    const y = oy + Math.floor(i / c) * p + (p - s) / 2;
    if (i < lit) on += sq(x, y, s);
    else off += sq(x, y, s);
  }
  return `<path fill="${colour}" d="${on}"/>${off ? `<path fill="${DIM}" d="${off}"/>` : ''}`;
}

// 96.2% classifier accuracy against 60% manual: two fields of 1,000 marks each (scale, not sample size).
function reviewModeration() {
  const gap = 80;
  const bw = (W - 160 - gap) / 2;
  return wrap(
    markGrid(1000, 962, { x: 80, y: 95, w: bw, h: 560 }, BLUE) +
      markGrid(1000, 600, { x: 80 + bw + gap, y: 95, w: bw, h: 560 }, "#6f7f96"),
  );
}

// 842 stores: one continuous line through 842 points, one per store, along a generalised Hilbert curve.
function pnlReporting() {
  const cols = 44;
  const rows = 20;
  const curve = gilbert(cols, rows);
  const p = Math.min((W - 160) / cols, (H - 160) / rows);
  const ox = (W - cols * p) / 2;
  const oy = (H - rows * p) / 2;
  let line = '';
  let dots = '';
  for (let i = 0; i < 842; i++) {
    const x = ox + (curve[i * 2] + 0.5) * p;
    const y = oy + (curve[i * 2 + 1] + 0.5) * p;
    line += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`;
    dots += sq(x - p * 0.2, y - p * 0.2, p * 0.4);
  }
  return wrap(`<path d="${line}" fill="none" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="${f(p * 0.14)}"/><path fill="${BLUE}" d="${dots}"/>`);
}

// 9+ raw sources merged daily into one report that feeds every store (31 stores, resume summary); 6+ internal apps.
function merchandising() {
  const hubX = 560;
  const hubY = 300;
  let lines = '';
  let srcs = '';
  for (let i = 0; i < 9; i++) {
    const y = 90 + i * 52.5;
    lines += `<path d="M70 ${f(y)}C330 ${f(y)} 330 ${hubY} ${hubX} ${hubY}" fill="none" stroke="${AMBER}" stroke-opacity="0.75" stroke-width="3"/>`;
    srcs += `<circle cx="70" cy="${f(y)}" r="8" fill="${AMBER}"/>`;
  }
  let fan = '';
  let stores = '';
  for (let i = 0; i < 31; i++) {
    const y = 60 + i * 15.5;
    fan += `M${hubX + 14} ${hubY}C900 ${hubY} 900 ${f(y)} 1112 ${f(y)}`;
    stores += sq(1112, y - 4, 8);
  }
  let apps = '';
  for (let i = 0; i < 6; i++) apps += `<rect x="${f(hubX - 205 + i * 72)}" y="600" width="52" height="52" fill="none" stroke="${INK}" stroke-width="2"/>`;
  return wrap(
    `${lines}${srcs}<path d="${fan}" fill="none" stroke="${AMBER}" stroke-opacity="0.35" stroke-width="1.6"/><path fill="${AMBER}" d="${stores}"/>` +
      `<rect x="${hubX - 14}" y="${hubY - 40}" width="28" height="80" fill="${INK}"/>${apps}`,
  );
}

// 36.1% AI share of voice against 16.6% for the nearest rival, drawn as 1,000 dots (scale only).
function shareOfVoice() {
  const cx = W / 2;
  const cy = H / 2;
  const golden = Math.PI * (3 - Math.sqrt(5));
  let a = '';
  let r = '';
  let d = '';
  for (let i = 0; i < 1000; i++) {
    const rad = 10.4 * Math.sqrt(i + 0.5);
    const th = i * golden;
    const x = cx + rad * Math.cos(th);
    const y = cy + rad * Math.sin(th);
    const c = `M${f(x + 4.4)} ${f(y)}a4.4 4.4 0 1 0 -8.8 0a4.4 4.4 0 1 0 8.8 0z`;
    if (i < 361) a += c;
    else if (i < 527) r += c;
    else d += c;
  }
  return wrap(`<path fill="${AMBER}" d="${a}"/><path fill="${INK}" fill-opacity="0.75" d="${r}"/><path fill="${DIM}" d="${d}"/>`);
}

// Also built: 31 stores in a ring, with 13 complaint categories as ticks around it.
function storeMonitor() {
  const cx = 600;
  const cy = 375;
  let s = '';
  for (let i = 0; i < 31; i++) {
    const t = (i / 31) * Math.PI * 2 - Math.PI / 2;
    s += sq(cx + 230 * Math.cos(t) - 9, cy + 230 * Math.sin(t) - 9, 18);
  }
  let ticks = '';
  for (let i = 0; i < 13; i++) {
    const t = (i / 13) * Math.PI * 2 - Math.PI / 2;
    ticks += `M${f(cx + 290 * Math.cos(t))} ${f(cy + 290 * Math.sin(t))}L${f(cx + 335 * Math.cos(t))} ${f(cy + 335 * Math.sin(t))}`;
  }
  return wrap(`<path fill="${AMBER}" d="${s}"/><path d="${ticks}" stroke="${INK}" stroke-width="4" fill="none"/>`);
}

// 86+ verified data points: 86 marks, at least that many.
function pricingTracker() {
  return wrap(markGrid(86, 86, { x: 150, y: 120, w: 900, h: 510 }, AMBER, 16));
}

// 28 pages audited and a 55-query gap analysis.
function seoAudit() {
  return wrap(markGrid(28, 28, { x: 90, y: 150, w: 440, h: 450 }, AMBER, 7) + markGrid(55, 55, { x: 640, y: 150, w: 470, h: 450 }, INK, 11));
}

// 7 GB of vendor billing data a month: seven bands, one per gigabyte.
function invoiceValidation() {
  let s = '';
  for (let g = 0; g < 7; g++) s += `<rect x="90" y="${110 + g * 80}" width="1020" height="46" fill="${BLUE}" fill-opacity="${f(0.35 + g * 0.09)}"/>`;
  return wrap(s);
}

// 40% accuracy improvement: two bands on one pitch, the second 40% longer (scale only, not a sample).
function ragQa() {
  const p = (W - 160) / 28;
  const band = (cols: number, y: number, colour: string) => markGrid(cols * 5, cols * 5, { x: 80, y, w: cols * p, h: 5 * p }, colour, cols);
  const top = (H - (10 * p + 70)) / 2;
  return wrap(band(20, top, '#6f7f96') + band(28, top + 5 * p + 70, BLUE));
}

// 70%+ fewer vague reviews: a grid of 100 marks, scale only; the first 30 stay lit, the other 70 go dark.
function keywordSuggestion() {
  const side = 560;
  return wrap(markGrid(100, 30, { x: (W - side) / 2, y: (H - side) / 2, w: side, h: side }, '#6f7f96', 10));
}

// crop: the marks sit inside the middle 600px, so case pages may show the plate at 2:1 on desktop.
export const plates: Record<string, { svg: () => string; alt: string; crop?: boolean }> = {
  'review-moderation': {
    svg: reviewModeration,
    crop: true,
    alt: 'Two fields of marks drawn to scale: the left lit to 96.2% for classifier accuracy, the right to 60% for manual moderation.',
  },
  'pnl-reporting': { svg: pnlReporting, crop: true, alt: 'One continuous line through 842 marks, one per store reported every month.' },
  'merchandising-pipeline': {
    svg: merchandising,
    alt: 'Nine source lines merging into one report that fans out to every store, with six app squares below.',
  },
  'ai-share-of-voice': {
    svg: shareOfVoice,
    alt: 'A spiral of dots drawn to scale: the amber share is Aukera’s 36.1% share of voice, the light share the nearest rival’s 16.6%.',
  },
  'store-reputation-monitor': { svg: storeMonitor, alt: 'A ring of 31 marks, one per store, with 13 ticks for the complaint categories.' },
  'pricing-tracker': { svg: pricingTracker, alt: 'A grid of 86 marks, one per verified data point.' },
  'seo-audit': { svg: seoAudit, alt: 'Two grids: 28 marks for pages audited, 55 for queries in the gap analysis.' },
  'keyword-suggestion': { svg: keywordSuggestion, alt: 'A grid of marks, scale only: under a third stay lit, for 70%+ fewer vague reviews.' },
  'rag-qa': { svg: ragQa, alt: 'Two bands of marks on one pitch: the lower band is 40% longer, for the accuracy improvement.' },
  'invoice-validation': { svg: invoiceValidation, alt: 'Seven bands, one per gigabyte of monthly vendor billing data.' },
};
