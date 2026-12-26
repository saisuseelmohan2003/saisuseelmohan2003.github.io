// The three demos. They run on this page only: nothing is sent anywhere and no AI model is called.
import { brands, files, questions, reviews, type Row } from '../data/demo.ts';

const el = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const make = (tag: string, cls = '', text = '') => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

// ---------- 1. Be the moderator ----------
function moderator(box: HTMLElement) {
  const card = el('[data-card]', box)!;
  const out = el('[data-verdict]', box)!;
  const count = el('[data-count]', box)!;
  const [keep, stop, next] = ['keep', 'reject', 'next'].map((k) => el<HTMLButtonElement>(`[data-${k}]`, box)!);
  let i = 0;
  let same = 0;
  // Only time with the card on screen counts: `from` is when it was last seen, `held` the time before that.
  let from = 0;
  let held = 0;
  let inView = true;
  let total = 0;
  const show = () => {
    const r = reviews[i];
    el('[data-product]', card)!.textContent = r.product;
    el('[data-text]', card)!.textContent = `“${r.text}”`;
    const stars = el('[data-stars]', card)!;
    stars.hidden = false;
    stars.textContent = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
    stars.setAttribute('aria-label', `${r.stars} of 5 stars`);
    count.textContent = `Review ${i + 1} of ${reviews.length}`;
    card.dataset.state = '';
    out.replaceChildren(make('p', 'demo__wait', 'Read it, then decide. Would you publish this review?'));
    keep.disabled = stop.disabled = false;
    next.hidden = true;
    held = 0;
    from = performance.now();
  };
  const choose = (ok: boolean) => {
    const r = reviews[i];
    const secs = (held + (inView ? performance.now() - from : 0)) / 1000;
    total += secs;
    if (ok === r.ok) same++;
    keep.disabled = stop.disabled = true;
    card.dataset.state = r.ok ? 'keep' : 'stop';
    const code = make('pre', 'demo__json mono');
    code.textContent = JSON.stringify({ decision: r.ok ? 'publish' : 'reject', failed_check: r.check || null, reason: r.why }, null, 2);
    out.replaceChildren(make('p', 'demo__say', `${ok === r.ok ? 'You and the rules agree.' : 'The rules say otherwise.'} You took ${secs.toFixed(1)} seconds.`), code);
    next.hidden = false;
    next.textContent = i === reviews.length - 1 ? 'See your result' : 'Next review';
    next.focus({ preventScroll: true });
  };
  const end = () => {
    card.dataset.state = '';
    el('[data-product]', card)!.textContent = 'Your result';
    el('[data-text]', card)!.textContent = `You matched the rules on ${same} of ${reviews.length}.`;
    el('[data-stars]', card)!.hidden = true;
    out.replaceChildren(make('p', 'demo__say', `${(total / reviews.length).toFixed(1)} seconds a review, for you. Now picture thousands of them, every week. That is why this work went to classifiers.`));
    count.textContent = 'Done';
    next.textContent = 'Start again';
    i = -1;
    same = 0;
    total = 0;
  };
  keep.addEventListener('click', () => choose(true));
  stop.addEventListener('click', () => choose(false));
  next.addEventListener('click', () => {
    if (i === reviews.length - 1) return end();
    i++;
    show();
    keep.focus({ preventScroll: true });
  });
  show();
  // The clock stops while the card is off the screen or the tab is hidden.
  if ('IntersectionObserver' in window) {
    let near = false;
    const tell = () => {
      const now = near && !document.hidden;
      if (now === inView) return;
      if (now) from = performance.now();
      else held += performance.now() - from;
      inView = now;
    };
    inView = false;
    new IntersectionObserver((e) => {
      near = e[e.length - 1].isIntersecting;
      tell();
    }, { threshold: 0.4 }).observe(card);
    document.addEventListener('visibilitychange', tell);
  }
}

// ---------- 2. Merge nine files ----------
export const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
export function merge(src: typeof files, broken = false) {
  const f = (n: string): Row[] => (broken && n === 'Stock' ? src.find((x) => x.name === n)!.rows.slice(0, 1) : src.find((x) => x.name === n)!.rows);
  const read = src.reduce((a, x) => a + f(x.name).length, 0);
  const stones = new Map([...f('Stock, stones'), ...f('Sales, stones'), ...f('Transit labels')].map((r) => [clean(r.label), r.stone]));
  const items = new Map(f('Master sheet').map((r) => [r.design, r.item]));
  const cats = new Map(f('Categories').map((r) => [r.item, r.category]));
  const vouchers = new Map(f('Transit voucher').map((r) => [r.voucher, r.branch]));
  const seen = new Set<string>();
  let twice = 0;
  const fixed = src.reduce((a, x) => a + f(x.name).filter((r) => r.label && clean(r.label) !== r.label).length, 0);
  const rows: Row[] = [];
  const put = (label: string, branch: string, status: string) => {
    const id = clean(label);
    if (seen.has(id)) return void twice++;
    seen.add(id);
    const item = items.get(id.slice(0, 2)) ?? '';
    rows.push({ label: id, item, category: cats.get(item) ?? '', stone: stones.get(id) ?? '', branch, status });
  };
  f('Stock').forEach((r) => put(r.label, r.branch, 'In stock'));
  f('Sales').forEach((r) => put(r.label, r.branch, 'Sold'));
  f('Transit labels').forEach((r) => put(r.label, vouchers.get(r.voucher) ?? '', 'In transit'));
  const before = new Set(f('Day before').map((r) => clean(r.label)));
  const added = rows.filter((r) => !before.has(r.label)).map((r) => r.label);
  const gone = [...before].filter((l) => !seen.has(l));
  return { rows, read, twice, fixed, added, gone, pass: gone.length <= 1 };
}
function pipeline(box: HTMLElement) {
  const run = el<HTMLButtonElement>('[data-run]', box)!;
  const bad = el<HTMLButtonElement>('[data-break]', box)!;
  const out = el('[data-out]', box)!;
  const list = el('[data-files]', box)!;
  let broken = false;
  let timer = 0;
  const go = () => {
    const m = merge(files, broken);
    box.dataset.state = 'run';
    out.setAttribute('aria-busy', 'true');
    window.clearTimeout(timer);
    timer = window.setTimeout(
      () => {
        box.dataset.state = 'done';
        out.removeAttribute('aria-busy');
        const log = make('ul', 'demo__log');
        log.setAttribute('role', 'list');
        const say = (t: string, k = '') => log.append(make('li', k, t));
        say(`${m.read} rows read from ${files.length} files`);
        say(`${m.fixed} labels rewritten to one style`);
        say(`${m.twice} ${m.twice === 1 ? 'duplicate' : 'duplicates'} removed`);
        if (m.pass) say(`Checked against the day before: ${m.added.length} new (${m.added.join(', ')}), ${m.gone.length ? `${m.gone.length} gone (${m.gone.join(', ')})` : 'nothing missing'}`, 'good');
        else say(`Stopped. ${m.gone.length} pieces from the day before are missing: ${m.gone.join(', ')}. The report is not sent.`, 'bad');
        const wrap = make('div', 'demo__scroll');
        wrap.tabIndex = 0;
        wrap.setAttribute('role', 'region');
        wrap.setAttribute('aria-label', 'Merged report');
        const t = document.createElement('table');
        const head = t.createTHead().insertRow();
        ['Label', 'Item', 'Category', 'Stone', 'Branch', 'Status'].forEach((h) => {
          const th = make('th', '', h);
          th.setAttribute('scope', 'col');
          head.append(th);
        });
        const body = t.createTBody();
        for (const r of m.rows) {
          const tr = body.insertRow();
          for (const k of ['label', 'item', 'category', 'stone', 'branch', 'status']) tr.insertCell().textContent = r[k];
        }
        wrap.append(t);
        out.replaceChildren(log, ...(m.pass ? [wrap] : []));
        run.textContent = 'Merge again';
        // Small screens: the report starts below the files, so bring it into view.
        if (out.getBoundingClientRect().top > innerHeight * 0.7) out.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700,
    );
  };
  run.addEventListener('click', go);
  bad.addEventListener('click', () => {
    broken = !broken;
    bad.setAttribute('aria-pressed', String(broken));
    list.dataset.broken = String(broken);
    el('[data-stock-n]', list)!.textContent = broken ? '1 row' : `${files[0].rows.length} rows`;
    el('.files__peek', list)!.textContent = files[0].rows.slice(0, broken ? 1 : 2).map((r) => r.label).join(', ');
    go();
  });
}

// ---------- 3. Share of voice ----------
export function share(grid: number[][], use: boolean[]) {
  const per = brands.map((_, b) => grid.reduce((a, row, q) => a + (use[q] ? row[b] : 0), 0));
  const all = per.reduce((a, b) => a + b, 0);
  return { per, all, pct: per.map((n) => (all ? (n / all) * 100 : 0)) };
}
function voice(box: HTMLElement) {
  const grid = questions.map((q) => [...q.hit]);
  const only = el<HTMLInputElement>('[data-only]', box)!;
  const say = el('[data-say]', box)!;
  const draw = () => {
    const use = questions.map((q) => !only.checked || !q.named);
    const s = share(grid, use);
    box.querySelectorAll<HTMLElement>('[data-q]').forEach((r) => (r.dataset.off = String(!use[Number(r.dataset.q)])));
    box.querySelectorAll<HTMLButtonElement>('[data-cell]').forEach((b) => {
      const [q, c] = b.dataset.cell!.split(',').map(Number);
      b.setAttribute('aria-pressed', String(!!grid[q][c]));
      b.disabled = !use[q];
    });
    box.querySelectorAll<HTMLElement>('[data-bar]').forEach((b, i) => {
      b.style.setProperty('--v', s.pct[i].toFixed(1));
      el('[data-pct]', b)!.textContent = `${s.pct[i].toFixed(1)}%`;
    });
    const top = Math.max(...s.per);
    const lead = brands.filter((_, i) => s.per[i] === top);
    say.textContent = s.all
      ? `Norra has ${s.per[0]} of ${s.all} mentions. ${lead.length > 1 ? `${new Intl.ListFormat('en', { type: 'conjunction' }).format(lead)} share the lead.` : `${lead[0]} leads.`}`
      : 'No brand is named in these answers.';
  };
  only.addEventListener('change', draw);
  box.querySelectorAll<HTMLButtonElement>('[data-cell]').forEach((b) =>
    b.addEventListener('click', () => {
      const [q, c] = b.dataset.cell!.split(',').map(Number);
      grid[q][c] = grid[q][c] ? 0 : 1;
      draw();
    }),
  );
  draw();
}

if (typeof document !== 'undefined') {
  const m = el('[data-demo="review"]');
  const p = el('[data-demo="merge"]');
  const v = el('[data-demo="voice"]');
  if (m) moderator(m);
  if (p) pipeline(p);
  if (v) voice(v);
}
