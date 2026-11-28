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

function init() {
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
