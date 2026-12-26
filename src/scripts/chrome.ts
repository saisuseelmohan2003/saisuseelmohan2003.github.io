// Status-strip clock, platform key label and click-to-copy email.
let clock: number | undefined;

function tick() {
  const els = document.querySelectorAll<HTMLTimeElement>('[data-clock]');
  if (!els.length) return;
  const now = new Date();
  const hm = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  els.forEach((el) => {
    el.textContent = `${hm} IST`;
    el.dateTime = now.toISOString();
  });
}

function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.hidden = false;
    const label = btn.textContent ?? 'Copy email';
    const status = document.querySelector<HTMLElement>('[data-copy-status]');
    let labelTimer: number | undefined;
    let statusTimer: number | undefined;
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy ?? '';
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied';
        if (status) status.textContent = `Copied ${value} to the clipboard.`;
      } catch {
        btn.textContent = 'Copy failed';
        if (status) status.textContent = `Copy failed. The address is ${value}.`;
      }
      window.clearTimeout(labelTimer);
      window.clearTimeout(statusTimer);
      labelTimer = window.setTimeout(() => {
        btn.textContent = label;
      }, 1800);
      // The live-region message goes away too, so it never sits on screen as stale text.
      statusTimer = window.setTimeout(() => {
        if (status) status.textContent = '';
      }, 4000);
    });
  });
}

// Light/dark toggle. The head script already set data-theme before paint; this keeps the button,
// the saved choice and the browser theme colour in step, and follows the system while nothing is saved.
function initTheme() {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const saved = () => {
    try {
      return localStorage.getItem('theme');
    } catch {
      return null;
    }
  };
  const sync = () => {
    const light = root.dataset.theme === 'light';
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(light)));
    if (meta) meta.content = light ? '#f1f2f4' : '#0a0a0b';
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {
        /* storage blocked: the choice lasts for this page only */
      }
      sync();
    }),
  );
  window.matchMedia?.('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (saved()) return;
    root.dataset.theme = e.matches ? 'light' : 'dark';
    sync();
  });
  // Back and Forward can bring back a page as it was left: show the choice made since then.
  window.addEventListener('pageshow', (e) => {
    const t = e.persisted && saved();
    if (!t) return;
    root.dataset.theme = t;
    sync();
  });
  sync();
}

function init() {
  initTheme();
  window.clearInterval(clock);
  tick();
  clock = window.setInterval(tick, 20_000);
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll<HTMLElement>('[data-kbd]').forEach((k) => {
    k.textContent = mac ? '⌘K' : 'Ctrl K';
  });
  initCopy();
}

// Each page is a full document load (native cross-document view transitions, no client router).
init();
export {};
