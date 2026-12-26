// Starts the model when the device can show it, ties the camera to the page and stops drawing when nothing is visible.
import { City, type Theme } from './scene';
import { pose } from './path';

const root = document.documentElement;

export async function start(canvas: HTMLCanvasElement, lab = false) {
  const stops = [...document.querySelectorAll<HTMLElement>('section[data-stop]')];
  const covers = [...document.querySelectorAll<HTMLElement>('[data-cover]')];
  const portrait = () => innerWidth < 900;
  const small = Math.min(screen.width, screen.height) < 700;
  await Promise.race([document.fonts.load('600 40px Switzer'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  const city = new City(canvas, small);
  const theme = () => (root.dataset.theme === 'light' ? 'light' : 'dark') as Theme;
  const sharp = () => Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  let ratio = devicePixelRatio;
  let dpr = sharp();
  const fit = () => city.size(canvas.clientWidth, canvas.clientHeight, dpr);
  city.setTheme(theme());
  fit();

  // Page position to stop number: a stop is reached when its middle meets the middle of the screen.
  let marks: Array<[number, number]> = [];
  let drop = 0;
  const measure = () => {
    drop = (window as unknown as { heroDrop?: () => number }).heroDrop?.() ?? 0;
    marks = stops.map((el) => {
      const b = el.getBoundingClientRect();
      const n = Number(el.dataset.stop);
      return [n === 0 ? 0 : b.top + scrollY + b.height / 2 - innerHeight / 2, n] as [number, number];
    });
  };
  const where = () => {
    const y = scrollY;
    if (!marks.length || y <= marks[0][0]) return marks[0]?.[1] ?? 0;
    for (let i = 1; i < marks.length; i++) if (y < marks[i][0]) return marks[i - 1][1] + ((y - marks[i - 1][0]) / (marks[i][0] - marks[i - 1][0])) * (marks[i][1] - marks[i - 1][1]);
    return marks[marks.length - 1][1];
  };
  measure();
  let lost = false;
  const hidden = () => {
    if (document.hidden || lost) return true;
    return covers.some((c) => {
      const b = c.getBoundingClientRect();
      return b.top <= 0 && b.bottom >= innerHeight;
    });
  };

  let at = where();
  let [mx, my, px, py] = [0, 0, 0, 0];
  let last = 0;
  let clock = 0;
  let raf = 0;
  let slow = 0;
  let seen = 0;
  let off = false;
  const v: number[] = [];
  const frame = (now: number) => {
    raf = 0;
    if (hidden()) return;
    const ms = last ? now - last : 16;
    const dt = Math.min(0.05, ms / 1000);
    last = now;
    if (!off) clock += dt;
    const k = 1 - Math.exp(-dt * 5.2);
    at += (where() - at) * k;
    px += (mx - px) * k * 0.6;
    py += (my - py) * k * 0.6;
    pose(at, portrait(), v);
    v[3] += px * 5;
    v[4] += py * 2.4;
    const top = Math.max(0, 1 - at);
    v[7] += drop * top * top * (3 - 2 * top);
    city.view(v, clock, at);
    city.draw();
    // Step the resolution down once or twice if this device cannot keep up. 33 ms is normal: phones that save power draw 30 times a second.
    if (++seen > 20 && ms < 400) {
      slow = slow * 0.94 + ms * 0.06;
      if (slow > 38 && dpr > 0.8 && seen > 70) {
        dpr = Math.max(0.75, dpr * 0.78);
        fit();
        // A new size clears the canvas: draw this frame again so it never shows empty.
        city.view(v, clock, at);
        city.draw();
        seen = 21;
        slow = 16;
      }
    }
    // Paused: keep drawing only while the camera is still travelling.
    if (off && Math.abs(where() - at) < 0.0005 && Math.abs(px) + Math.abs(py) < 0.001) return;
    go();
  };
  const go = () => {
    if (!raf && !lab) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!raf) last = 0;
    go();
  };
  let w = innerWidth;
  let h = canvas.clientHeight;
  addEventListener('resize', () => {
    // Phones change the height when the address bar hides; the canvas is sized to the largest view, so that changes nothing here.
    // A split screen, a browser zoom or a move to a sharper screen does.
    const same = devicePixelRatio === ratio;
    if (small && same && innerWidth === w && canvas.clientHeight === h) return measure();
    if (!same) {
      ratio = devicePixelRatio;
      dpr = sharp();
    }
    w = innerWidth;
    h = canvas.clientHeight;
    fit();
    measure();
    wake();
  });
  new ResizeObserver(measure).observe(document.body);
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  if (matchMedia('(hover: hover)').matches)
    addEventListener('pointermove', (e) => {
      if (off) return;
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  new MutationObserver(() => {
    city.setTheme(theme());
    wake();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    lost = true;
    root.classList.remove('live');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    city.again();
    root.classList.add('live');
    wake();
  });

  // Pause and play. The choice is kept for the next visit.
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-motion]')];
  const setOff = (v: boolean) => {
    off = v;
    if (off) mx = my = 0;
    for (const b of buttons) {
      const text = off ? 'Play motion' : 'Pause motion';
      b.dataset.off = String(off);
      b.querySelector('[data-motion-label]')!.textContent = text;
      if (b.title) b.title = text;
    }
    wake();
  };
  const store = (v?: string) => {
    try {
      if (v) localStorage.setItem('motion', v);
      return localStorage.getItem('motion');
    } catch {
      return null;
    }
  };
  for (const b of buttons) {
    b.hidden = false;
    b.addEventListener('click', () => {
      setOff(!off);
      store(off ? 'off' : 'on');
    });
  }
  if (store() === 'off') setOff(true);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => e.matches && setOff(true));

  const still = (s: number, time = 20) => {
    pose(s, portrait(), v);
    if (s === 0) v[7] += drop;
    city.view(v, time, s);
    city.draw();
  };
  still(at);
  root.classList.add('live');
  if (lab) Object.assign(window, { city, still });
  wake();
}
