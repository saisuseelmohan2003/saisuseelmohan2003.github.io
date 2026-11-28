// V3: keyboard walk-through and reduced-motion screenshots against the built dist/.
// Usage: node scripts/kbd.mjs <tag>   → qa/<tag>/kbd.json and qa/<tag>/rm-*.png
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const tag = process.argv[2] || 'v3';
const OUT = path.join('qa', tag);
fs.mkdirSync(OUT, { recursive: true });
const D = path.resolve('dist');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.pdf': 'application/pdf' };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  let f = path.join(D, p);
  if (p.endsWith('/')) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(4191);
const BASE = 'http://127.0.0.1:4191';
const ROUTES = ['/', '/work/merchandising-pipeline/', '/work/pnl-reporting/', '/work/review-moderation/', '/work/ai-share-of-voice/', '/archive/', '/404.html'];

const browser = await chromium.launch();
const result = { tabs: {}, slider: null, palette: null, fails: [] };

// 1. Tab walk on every route: each stop must be visible, show a focus indicator, and have an accessible name.
for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  const stops = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
        || (el.closest('.wrow') && getComputedStyle(el.closest('.wrow')).outlineStyle !== 'none');
      const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 50);
      return { tag: el.tagName.toLowerCase(), name, ring, inView: r.bottom > 0 && r.top < innerHeight && r.width > 0, key: el.outerHTML.slice(0, 80) };
    });
    if (!s) break;
    if (stops.length && stops[0].key === s.key) break; // wrapped around
    stops.push(s);
  }
  result.tabs[route] = stops.map(({ key, ...rest }) => rest);
  for (const s of stops) {
    if (!s.ring) result.fails.push(`${route}: no focus ring on ${s.tag} "${s.name}"`);
    if (!s.inView) result.fails.push(`${route}: focused ${s.tag} "${s.name}" not scrolled into view`);
    if (!s.name) result.fails.push(`${route}: ${s.tag} with no accessible name`);
  }
  await ctx.close();
}

// 2. The field slider answers arrow keys and PageUp/PageDown.
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500); // the probe attaches on idle
  await page.focus('[data-field-host]');
  const read = () => page.evaluate(() => ({ now: document.querySelector('[data-field-host]').getAttribute('aria-valuenow'), shown: document.querySelector('[data-probe-now]').textContent }));
  const start = await read();
  await page.keyboard.press('ArrowLeft');
  const left = await read();
  await page.keyboard.press('PageDown');
  const pgdn = await read();
  result.slider = { start, left, pgdn };
  if (Number(left.now) !== Number(start.now) - 1) result.fails.push(`slider: ArrowLeft ${start.now} -> ${left.now}`);
  if (Number(pgdn.now) !== Number(left.now) - 100) result.fails.push(`slider: PageDown ${left.now} -> ${pgdn.now}`);
  if (left.shown.replace(/,/g, '') !== String(left.now)) result.fails.push(`slider: readout "${left.shown}" != valuenow ${left.now}`);
  await page.screenshot({ path: path.join(OUT, 'kbd-slider.png') });

  // 3. Command palette: Ctrl+K opens, Escape closes.
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(200);
  const open = await page.evaluate(() => { const d = document.querySelector('dialog'); return !!d && d.open; });
  await page.screenshot({ path: path.join(OUT, 'kbd-palette.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const closed = await page.evaluate(() => { const d = document.querySelector('dialog'); return !d || !d.open; });
  result.palette = { open, closed };
  if (!open) result.fails.push('palette: Ctrl+K did not open');
  if (!closed) result.fails.push('palette: Escape did not close');
  await ctx.close();
}

// 4. Reduced motion: every route renders its final state with no animation running.
for (const [w, h] of [[375, 667], [1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const route of ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.constructor.name));
    const hidden = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,a')].filter((el) => {
      const cs = getComputedStyle(el); return el.getClientRects().length && parseFloat(cs.opacity) < 0.99;
    }).length);
    if (running.length) result.fails.push(`reduced ${w} ${route}: running animations ${running.join(',')}`);
    if (hidden) result.fails.push(`reduced ${w} ${route}: ${hidden} text elements below full opacity`);
    const slug = route === '/' ? 'home' : route.replace(/\/|\.html/g, ' ').trim().replace(/ /g, '-');
    await page.screenshot({ path: path.join(OUT, `rm-${w}-${slug}.png`), fullPage: true });
  }
  await ctx.close();
}

await browser.close();
server.close();
fs.writeFileSync(path.join(OUT, 'kbd.json'), JSON.stringify(result, null, 2));
for (const [r, s] of Object.entries(result.tabs)) console.log(`${r}: ${s.length} tab stops`);
console.log('slider', JSON.stringify(result.slider));
console.log('palette', JSON.stringify(result.palette));
console.log(result.fails.length ? `FAILS (${result.fails.length}):\n` + result.fails.join('\n') : 'V3 PASS');
