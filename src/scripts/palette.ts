import { navigate } from 'astro:transitions/client';

type Item = { label: string; hint: string; href?: string; action?: 'copy' };

let bound = false;
let items: Item[] = [];
let shown: Item[] = [];
let active = 0;

const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel);

function render() {
  const list = $<HTMLUListElement>('[data-palette-list]');
  const input = $<HTMLInputElement>('[data-palette-input]');
  if (!list || !input) return;
  const q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  shown = items.filter((it) => {
    const hay = `${it.label} ${it.hint}`.toLowerCase();
    return q.every((w) => hay.includes(w));
  });
  active = Math.min(active, Math.max(0, shown.length - 1));
  list.replaceChildren(
    ...shown.map((it, i) => {
      const li = document.createElement('li');
      li.className = 'palette__opt';
      li.id = `palette-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === active));
      const a = document.createElement('span');
      a.textContent = it.label;
      const b = document.createElement('span');
      b.className = 'mono muted';
      b.textContent = it.hint;
      li.append(a, b);
      li.addEventListener('mousemove', () => select(i));
      li.addEventListener('click', () => run(i));
      return li;
    }),
  );
  input.setAttribute('aria-expanded', String(shown.length > 0));
  if (shown.length) input.setAttribute('aria-activedescendant', `palette-opt-${active}`);
  else input.removeAttribute('aria-activedescendant');
  const hint = $<HTMLElement>('[data-palette-hint]');
  if (hint) {
    hint.textContent = shown.length
      ? `${shown.length} ${shown.length === 1 ? 'result' : 'results'}. Arrow keys to move, Enter to open, Esc to close`
      : 'No match. Try a project, an employer or a section.';
  }
}

function select(i: number) {
  if (i === active) return;
  active = i;
  const list = $<HTMLUListElement>('[data-palette-list]');
  list?.querySelectorAll('[role="option"]').forEach((el, k) => el.setAttribute('aria-selected', String(k === active)));
  $<HTMLInputElement>('[data-palette-input]')?.setAttribute('aria-activedescendant', `palette-opt-${active}`);
  list?.querySelector(`#palette-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
}

async function run(i: number) {
  const it = shown[i];
  const dialog = $<HTMLDialogElement>('[data-palette]');
  if (!it || !dialog) return;
  if (it.action === 'copy') {
    const hint = $<HTMLElement>('[data-palette-hint]');
    try {
      await navigator.clipboard.writeText(it.hint);
      if (hint) hint.textContent = `Copied ${it.hint}`;
    } catch {
      if (hint) hint.textContent = `Copy failed. The address is ${it.hint}`;
    }
    return;
  }
  dialog.close();
  if (!it.href) return;
  // Pages go through the client router; files (resume.pdf, llms.txt) and external links are full navigations.
  const isFile = /\.[a-z0-9]+$/i.test(it.href.split(/[?#]/)[0]);
  if (it.href.startsWith('/') && !isFile) navigate(it.href);
  else window.location.href = it.href;
}

function open() {
  const dialog = $<HTMLDialogElement>('[data-palette]');
  const input = $<HTMLInputElement>('[data-palette-input]');
  if (!dialog || !input || dialog.open) return;
  const raw = $<HTMLScriptElement>('[data-palette-items]')?.textContent ?? '[]';
  items = JSON.parse(raw) as Item[];
  input.value = '';
  active = 0;
  render();
  dialog.showModal();
  input.focus();
}

function init() {
  const btn = $<HTMLButtonElement>('[data-palette-open]');
  const input = $<HTMLInputElement>('[data-palette-input]');
  const dialog = $<HTMLDialogElement>('[data-palette]');
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', open);
  }
  input?.addEventListener('input', () => {
    active = 0;
    render();
  });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!shown.length) return;
      select(Math.min(shown.length - 1, active + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!shown.length) return;
      select(Math.max(0, active - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(active);
    }
  });
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  if (!bound) {
    bound = true;
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    });
  }
}

document.addEventListener('astro:page-load', init);
