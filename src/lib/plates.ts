// Generative data plates: build-time SVG covers drawn from resume figures, one mark per real thing.
// No text inside any plate: every figure a visitor reads stays in HTML, where the gate-10 number check sees it.

// Each drawing is made once per theme; `paint` swaps the palette before a drawing runs.
let [BLUE, AMBER, BG, DIM, INK, SOFT] = ['', '', '', '', '', ''];
const paint = (light: boolean) => {
  [BLUE, AMBER, BG, DIM, INK, SOFT] = light ? ['#1f63bd', '#d9821c', '#e3e5e9', '#c9cdd4', '#3a3f49', '#8d98aa'] : ['#4f9ef0', '#eaa24a', '#111113', '#2a2b2f', '#f2f1ee', '#6f7f96'];
};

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

// 31 stores in seven groups, one per city, over 13 ticks, one per review category.
function storeMonitor() {
  let s = '';
  let left = 31;
  for (let g = 0; g < 7; g++) {
    const n = Math.ceil(left / (7 - g));
    left -= n;
    for (let i = 0; i < n; i++) s += sq(105 + g * 146, 420 - i * 66, 46);
  }
  let ticks = '';
  for (let i = 0; i < 13; i++) ticks += `<rect x="${f(105 + i * 77.2)}" y="560" width="46" height="70" fill="${INK}"/>`;
  return wrap(`<path fill="${AMBER}" d="${s}"/>${ticks}`);
}

// 86+ verified data points: 86 marks, at least that many.
function pricingTracker() {
  return wrap(markGrid(86, 86, { x: 150, y: 120, w: 900, h: 510 }, AMBER, 16));
}

// 28 pages audited and a 55-query gap analysis.
function seoAudit() {
  return wrap(markGrid(28, 28, { x: 90, y: 150, w: 440, h: 450 }, AMBER, 7) + markGrid(55, 4, { x: 640, y: 150, w: 470, h: 450 }, AMBER, 11));
}

// Seven invoice lines, billed amount left and base price right; one does not match (a sketch, not a sample).
function invoiceValidation() {
  const w = [380, 300, 430, 340, 260, 410, 320];
  let s = '';
  w.forEach((n, i) => {
    const y = 110 + i * 80;
    const over = i === 3 ? 90 : 0;
    s += `<rect x="${570 - n - over}" y="${y}" width="${n + over}" height="46" fill="${BLUE}"/><rect x="630" y="${y}" width="${n}" height="46" fill="${SOFT}"/>`;
    if (over) s += `<rect x="${570 - n - over}" y="${y}" width="${over}" height="46" fill="${INK}"/>`;
  });
  return wrap(s);
}

export const plates: Record<string, { svg: () => string; alt: string }> = {
  'store-reputation-monitor': { svg: storeMonitor, alt: '31 marks, one per store, in seven even groups for the seven cities, over 13 marks for the review categories. The split per city is only a drawing.' },
  'pricing-tracker': { svg: pricingTracker, alt: 'A grid of 86 marks, one per verified data point.' },
  'seo-audit': { svg: seoAudit, alt: 'Two grids: 28 marks for pages audited, 55 for searches in the gap analysis, 4 of them lit for the ones where Aukera is in Google’s top 10.' },
  'invoice-validation': { svg: invoiceValidation, alt: 'A sketch of seven invoice lines, billed amount against base price. One billed amount is longer than its base price.' },
};

export const drawPlate = (slug: string, light: boolean) => {
  paint(light);
  return plates[slug].svg();
};
