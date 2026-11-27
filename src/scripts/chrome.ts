// Status-strip clock, platform key label, click-to-copy email and the contact form.
let clock: number | undefined;

function tick() {
  const el = document.querySelector<HTMLTimeElement>('[data-clock]');
  if (!el) return;
  const now = new Date();
  const hm = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  el.textContent = `${hm} IST`;
  el.dateTime = now.toISOString();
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

function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const set = (state: string, text: string) => {
    if (!status) return;
    status.dataset.state = state;
    status.textContent = text;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // aria-disabled, not disabled: the button keeps keyboard focus while a message is sending.
    if (submit?.getAttribute('aria-disabled') === 'true') return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (String(data.access_key ?? '').startsWith('REPLACE_')) {
      set('error', `The form is not connected yet. Email ${form.dataset.email} directly.`);
      return;
    }
    submit?.setAttribute('aria-disabled', 'true');
    set('pending', 'Sending…');
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15_000),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (res.ok && json.success) {
        form.reset();
        set('success', 'Sent. Thank you.');
      } else {
        set('error', `Not sent: ${json.message ?? `server returned ${res.status}`}. Email ${form.dataset.email} instead.`);
      }
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'TimeoutError';
      set(
        'error',
        timedOut
          ? `Not sent: no reply after 15 seconds. Email ${form.dataset.email} instead.`
          : `Not sent: the network request failed. Email ${form.dataset.email} instead.`,
      );
    } finally {
      submit?.removeAttribute('aria-disabled');
    }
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
  initForm();
}

document.addEventListener('astro:page-load', init);
