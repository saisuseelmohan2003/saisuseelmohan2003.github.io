// Unit fields: one mark per real thing, laid along a generalised Hilbert curve.
// The bitmap is drawn once, in short time slices so the main thread never blocks, while the canvas is hidden.
// Then only camera (scale) and opacity animate, as a compositor transition on the canvas element.
import { gilbert, bucketColours, BUCKETS, rampLC, oklchHex } from '../lib/gilbert';

type Rect = { x: number; y: number; w: number; h: number };
type Grid = { cols: number; rows: number; pitch: number };
type Opts = { exact: boolean; pitch?: number; lit?: number };

const DATA_BLUE = '#398ad6';
const INK = '#ecedee';
const MUTED = '#8e9196';
const GREY = '#34373b';

function layoutGrid(count: number, w: number, h: number, exact: boolean): Grid {
  let best: Grid = { cols: count, rows: 1, pitch: 0 };
  let bestWaste = Infinity;
  for (let c = 1; c <= count; c++) {
    if (exact && count % c) continue;
    const r = Math.ceil(count / c);
    const pitch = Math.min(w / c, h / r);
    const waste = c * r - count;
    if (pitch > best.pitch + 1e-6 || (Math.abs(pitch - best.pitch) < 1e-6 && waste < bestWaste)) {
      best = { cols: c, rows: r, pitch };
      bestWaste = waste;
    }
  }
  return best;
}

const nextTask = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

// Draws `count` marks along the curve inside rect, yielding every ~10ms. Returns null if `stale()` turns true.
// With a fixed pitch every field on the page shares one unit size, so counts compare physically.
async function drawUnits(
  ctx: CanvasRenderingContext2D,
  count: number,
  rect: Rect,
  colour: (bucket: number) => string,
  opts: Opts,
  stale: () => boolean,
) {
  let g: Grid;
  if (opts.pitch) {
    const rows = Math.max(1, Math.min(count, Math.floor(rect.h / opts.pitch)));
    g = { cols: Math.ceil(count / rows), rows, pitch: opts.pitch };
  } else {
    g = layoutGrid(count, rect.w, rect.h, opts.exact);
  }
  const P = g.pitch;
  const ox = opts.pitch ? rect.x : rect.x + (rect.w - g.cols * P) / 2;
  const oy = opts.pitch ? rect.y : rect.y + (rect.h - g.rows * P) / 2;
  const curve = gilbert(g.cols, g.rows);
  const m = Math.max(1, Math.round(P * 0.56));
  const t = Math.max(1, Math.round(P * 0.3));
  const half = Math.floor(m / 2);
  const th = Math.floor(t / 2);
  const cx = new Float32Array(count);
  const cy = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    cx[i] = Math.round(ox + (curve[i * 2] + 0.5) * P);
    cy[i] = Math.round(oy + (curve[i * 2 + 1] + 0.5) * P);
  }
  // Every coordinate is integer-snapped, so marks are written straight into a pixel buffer and blitted once:
  // identical pixels to filled rects, at a fraction of the cost of software path rasterisation.
  const bx = Math.max(0, Math.floor(ox) - 1);
  const by = Math.max(0, Math.floor(oy) - 1);
  const bw = Math.min(ctx.canvas.width - bx, Math.ceil(g.cols * P) + 2);
  const bh = Math.min(ctx.canvas.height - by, Math.ceil(g.rows * P) + 2);
  const img = ctx.createImageData(bw, bh);
  const px = new Uint32Array(img.data.buffer);
  const rgba = (hex: string, a: number) => {
    const n = parseInt(hex.slice(1), 16);
    return ((Math.round(a * 255) << 24) | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };
  const fill = (x: number, y: number, w: number, h: number, c: number) => {
    const x0 = Math.max(0, x - bx), y0 = Math.max(0, y - by);
    const x1 = Math.min(bw, x - bx + w), y1 = Math.min(bh, y - by + h);
    for (let yy = y0; yy < y1; yy++) px.fill(c, yy * bw + x0, yy * bw + x1);
  };
  // Marks past `lit` (a rate drawn per 1,000) are drawn in the hairline grey.
  const lit = opts.lit ?? count;
  const per = count / BUCKETS;
  let slice = performance.now();
  for (let b = 0; b < BUCKETS; b++) {
    const start = Math.floor(b * per);
    const end = Math.min(count, Math.floor((b + 1) * per));
    const on = colour(b);
    const link = [rgba(on, 0.7), rgba(GREY, 0.7)];
    const node = [rgba(on, 1), rgba(GREY, 1)];
    for (let i = start; i < end; i++) {
      const k = i >= lit ? 1 : 0;
      if (i < count - 1 && i !== lit - 1) {
        if (cy[i] === cy[i + 1]) fill(Math.min(cx[i], cx[i + 1]), cy[i] - th, Math.abs(cx[i + 1] - cx[i]), t, link[k]);
        else fill(cx[i] - th, Math.min(cy[i], cy[i + 1]), t, Math.abs(cy[i + 1] - cy[i]), link[k]);
      }
      if (i > start) fill(cx[i - 1] - half, cy[i - 1] - half, m, m, node[(i - 1) >= lit ? 1 : 0]);
    }
    fill(cx[end - 1] - half, cy[end - 1] - half, m, m, node[end - 1 >= lit ? 1 : 0]);
    if (performance.now() - slice > 10) {
      await nextTask();
      if (stale()) return null;
      slice = performance.now();
    }
  }
  ctx.putImageData(img, bx, by);
  return {
    grid: g,
    fieldBox: { x: ox, y: oy, w: g.cols * P, h: g.rows * P },
    last: { x: cx[count - 1] - half, y: cy[count - 1] - half, s: m },
  };
}

function relRect(el: Element, host: DOMRect, dpr: number): Rect {
  const r = el.getBoundingClientRect();
  return { x: (r.left - host.left) * dpr, y: (r.top - host.top) * dpr, w: r.width * dpr, h: r.height * dpr };
}

const live = new Set<() => void>();
// Where each probe-able field's marks sit, in CSS px relative to its host (written after every render).
type Layout = { x: number; y: number; P: number; cols: number; rows: number; count: number };
const layouts = new WeakMap<HTMLCanvasElement, Layout>();
const fmt = new Intl.NumberFormat('en-US');

// The hero field is an instrument: pointer, touch or arrow keys pick a mark and the readout names it.
// The readout states scale only (mark n of 19,800; each mark is 1,000 records), never an ordering of the data.
function probe(host: HTMLElement, canvas: HTMLCanvasElement) {
  const box = host.querySelector<HTMLElement>('.field__probe');
  const now = document.querySelector<HTMLElement>('[data-probe-now]');
  let curve: Int16Array | null = null;
  let inv: Int32Array | null = null;
  let key = '';
  let current = Number(canvas.dataset.count) - 1;
  let frame = 0;
  const ensure = (L: Layout) => {
    const k = `${L.cols}x${L.rows}`;
    if (k === key && curve && inv) return;
    key = k;
    curve = gilbert(L.cols, L.rows);
    inv = new Int32Array(L.cols * L.rows).fill(-1);
    for (let i = 0; i < L.count; i++) inv[curve[i * 2 + 1] * L.cols + curve[i * 2]] = i;
  };
  const show = (i: number, announce: boolean) => {
    const L = layouts.get(canvas);
    if (!L || !box) return;
    ensure(L);
    current = Math.max(0, Math.min(L.count - 1, i));
    const x = L.x + (curve![current * 2] + 0.5) * L.P;
    const y = L.y + (curve![current * 2 + 1] + 0.5) * L.P;
    box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    host.dataset.probing = '';
    const n = fmt.format(current + 1);
    if (now) now.textContent = n;
    if (announce) {
      host.setAttribute('aria-valuenow', String(current + 1));
      host.setAttribute('aria-valuetext', `Mark ${n} of ${fmt.format(L.count)}. Each mark stands for 1,000 delivery records.`);
    }
  };
  const onMove = (e: PointerEvent) => {
    const L = layouts.get(canvas);
    if (!L) return;
    const r = host.getBoundingClientRect();
    const col = Math.floor((e.clientX - r.left - L.x) / L.P);
    const row = Math.floor((e.clientY - r.top - L.y) / L.P);
    if (col < 0 || row < 0 || col >= L.cols || row >= L.rows) return;
    ensure(L);
    const i = inv![row * L.cols + col];
    if (i < 0) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => show(i, false));
  };
  const onLeave = () => {
    cancelAnimationFrame(frame);
    delete host.dataset.probing;
  };
  const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 100, PageDown: -100 };
  const onKey = (e: KeyboardEvent) => {
    const L = layouts.get(canvas);
    if (!L) return;
    let next: number | null = null;
    if (e.key in steps) next = current + steps[e.key];
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = L.count - 1;
    if (next === null) return;
    e.preventDefault();
    show(next, true);
  };
  const onBlur = () => delete host.dataset.probing;
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerdown', onMove);
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('keydown', onKey);
  host.addEventListener('blur', onBlur);
  live.add(() => {
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerdown', onMove);
    host.removeEventListener('pointerleave', onLeave);
    host.removeEventListener('keydown', onKey);
    host.removeEventListener('blur', onBlur);
    cancelAnimationFrame(frame);
  });
}
const ramped = bucketColours();
const tone = Array.from({ length: BUCKETS }, (_, b) => {
  const [L, C] = rampLC(0.86 + (0.14 * b) / (BUCKETS - 1));
  return oklchHex(L, C, 250);
});

function mount(canvas: HTMLCanvasElement) {
  const host = (canvas.closest('[data-field-host]') as HTMLElement | null) ?? canvas.parentElement!;
  const count = Number(canvas.dataset.count);
  const ramp = canvas.dataset.ramp === 'sequential';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let token = 0;
  let lastW = 0;
  let lastH = 0;
  let shown = false;
  let resizeTimer: number | undefined;
  // The accessible name starts as the markup's sentence; the inset sentence is added only when the loupe is drawn.
  const baseLabel = canvas.getAttribute('aria-label') ?? '';
  const insetLabel = canvas.dataset.insetLabel;

  const render = async () => {
    const my = ++token;
    // Reads first, then writes: no forced layout between canvases.
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const hr = host.getBoundingClientRect();
    const slot = host.querySelector('[data-field-slot]');
    const loupe = host.querySelector('[data-loupe-slot]');
    const W = Math.round(hr.width * dpr);
    const H = Math.round(hr.height * dpr);
    if (W < 2 || H < 2) return;
    const fieldRect = slot ? relRect(slot, hr, dpr) : { x: 0, y: 0, w: W, h: H };
    const lr = loupe ? relRect(loupe, hr, dpr) : null;

    canvas.dataset.renders = String(Number(canvas.dataset.renders ?? 0) + 1);
    canvas.dataset.state = 'drawing';
    if (!shown) canvas.style.opacity = '0';
    canvas.width = W;
    canvas.height = H;
    const o = canvas.getContext('2d')!;
    const flat = canvas.dataset.colour ?? DATA_BLUE;
    const pitch = canvas.dataset.pitch ? Number(canvas.dataset.pitch) * dpr : undefined;
    const lit = canvas.dataset.lit ? Number(canvas.dataset.lit) : undefined;
    const stale = () => my !== token;
    const drawn = await drawUnits(o, count, fieldRect, ramp ? (b) => ramped[b] : () => flat, { exact: ramp, pitch, lit }, stale);
    if (!drawn) return;

    const loupeShown = !!(lr && lr.w > 8 && lr.h > 8);
    if (insetLabel) canvas.setAttribute('aria-label', loupeShown ? `${baseLabel} ${insetLabel}` : baseLabel);
    if (lr && loupeShown) {
      // The last mark, opened: exactly 1,000 records, in the same curve order, at the bright end of the ramp.
      const inner = { x: lr.x + 6 * dpr, y: lr.y + 6 * dpr, w: lr.w - 12 * dpr, h: lr.h - 12 * dpr };
      if (!(await drawUnits(o, 1000, inner, (b) => tone[b], { exact: true }, stale))) return;
      o.lineWidth = Math.max(1, Math.round(dpr));
      o.strokeStyle = MUTED;
      o.globalAlpha = 0.6;
      o.strokeRect(lr.x + 0.5, lr.y + 0.5, lr.w - 1, lr.h - 1);
      const L = drawn.last;
      o.beginPath();
      o.moveTo(lr.x + 0.5, lr.y + lr.h);
      o.lineTo(L.x - 2 * dpr, L.y - 2 * dpr);
      o.moveTo(lr.x + lr.w - 0.5, lr.y + lr.h);
      o.lineTo(L.x + L.s + 2 * dpr, L.y - 2 * dpr);
      o.stroke();
      o.globalAlpha = 1;
      o.strokeStyle = INK;
      o.strokeRect(L.x - 2 * dpr + 0.5, L.y - 2 * dpr + 0.5, L.s + 4 * dpr - 1, L.s + 4 * dpr - 1);
    }

    // Measurements for QA, in CSS px relative to the host.
    const f = drawn.fieldBox;
    canvas.dataset.fx = String(Math.round(f.x / dpr));
    canvas.dataset.fy = String(Math.round(f.y / dpr));
    canvas.dataset.fw = String(Math.round(f.w / dpr));
    canvas.dataset.fh = String(Math.round(f.h / dpr));
    canvas.dataset.grid = `${drawn.grid.cols}x${drawn.grid.rows}`;
    canvas.dataset.marks = String(count);
    if ('probe' in canvas.dataset) layouts.set(canvas, { x: f.x / dpr, y: f.y / dpr, P: drawn.grid.pitch / dpr, cols: drawn.grid.cols, rows: drawn.grid.rows, count });

    if (shown || reduce) {
      shown = true;
      canvas.style.opacity = '';
      canvas.dataset.state = 'static';
      return;
    }
    shown = true;
    canvas.style.transformOrigin = `${(f.x + f.w) / dpr}px ${f.y / dpr}px`;
    canvas.style.transform = 'scale(1.03)';
    canvas.dataset.state = 'intro';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        canvas.style.transition = 'opacity 450ms cubic-bezier(0, 0, 0.2, 1), transform 450ms cubic-bezier(0, 0, 0.2, 1)';
        canvas.style.opacity = '';
        canvas.style.transform = '';
        window.setTimeout(() => {
          if (my === token) canvas.dataset.state = 'static';
        }, 470);
      }),
    );
  };

  // The first callback (fired on observe) draws at once so the hero intro is not delayed;
  // later resizes are debounced by 150ms so a window drag redraws once, not on every frame.
  const ro = new ResizeObserver(() => {
    const r = host.getBoundingClientRect();
    if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 1) return;
    const first = lastW === 0 && lastH === 0;
    lastW = r.width;
    lastH = r.height;
    window.clearTimeout(resizeTimer);
    if (first) {
      keyed();
      return;
    }
    resizeTimer = window.setTimeout(keyed, 150);
  });
  // Fonts change the hero's text block, which can move the field slot without resizing the host.
  const slotKey = () => {
    const s = host.querySelector('[data-field-slot]')?.getBoundingClientRect();
    return s ? `${Math.round(s.top)}:${Math.round(s.height)}` : '';
  };
  let drawnKey = '';
  const firstRender = render;
  const keyed = () => {
    drawnKey = slotKey();
    return firstRender();
  };
  document.fonts?.ready.then(() => {
    if (lastW && slotKey() !== drawnKey) keyed();
  });
  // Below-the-fold fields draw when they come within reach.
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      ro.observe(host);
    },
    { rootMargin: '300px 0px' },
  );
  // The drawing is a reward, not content: start it when the main thread is idle, after first paint and input readiness.
  const start = () => io.observe(host);
  const idle = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  let idleId = 0;
  if (idle) idleId = idle(start, { timeout: 2000 });
  else idleId = window.setTimeout(start, 300);
  if ('probe' in canvas.dataset) probe(host, canvas);
  live.add(() => {
    (window as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idleId);
    window.clearTimeout(idleId);
    io.disconnect();
    ro.disconnect();
    window.clearTimeout(resizeTimer);
    token++;
  });
}

const mounted = new WeakSet<HTMLCanvasElement>();

function init() {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-field]').forEach((c) => {
    if (mounted.has(c)) return;
    mounted.add(c);
    mount(c);
  });
}

// Mount as soon as the module runs (the DOM is parsed by then). Every navigation is a full document load,
// so listeners die with the page; `live` only matters if a field is ever re-mounted in place.
init();
