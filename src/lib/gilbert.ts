// Generalised Hilbert curve (gilbert2d, after Jakub Červený) over any w x h rectangle.
// Returns cell coordinates in curve order: index i is the i-th cell visited.
// Shared by the hero canvas and the build-time PNG renders, so both draw the same field.

export function gilbert(width: number, height: number): Int16Array {
  const out = new Int16Array(width * height * 2);
  let n = 0;
  const push = (x: number, y: number) => {
    out[n++] = x;
    out[n++] = y;
  };

  const gen = (x: number, y: number, ax: number, ay: number, bx: number, by: number): void => {
    const w = Math.abs(ax + ay);
    const h = Math.abs(bx + by);
    const dax = Math.sign(ax), day = Math.sign(ay);
    const dbx = Math.sign(bx), dby = Math.sign(by);

    if (h === 1) {
      for (let i = 0; i < w; i++) { push(x, y); x += dax; y += day; }
      return;
    }
    if (w === 1) {
      for (let i = 0; i < h; i++) { push(x, y); x += dbx; y += dby; }
      return;
    }

    let ax2 = Math.floor(ax / 2), ay2 = Math.floor(ay / 2);
    let bx2 = Math.floor(bx / 2), by2 = Math.floor(by / 2);
    const w2 = Math.abs(ax2 + ay2);
    const h2 = Math.abs(bx2 + by2);

    if (2 * w > 3 * h) {
      if (w2 % 2 && w > 2) { ax2 += dax; ay2 += day; }
      gen(x, y, ax2, ay2, bx, by);
      gen(x + ax2, y + ay2, ax - ax2, ay - ay2, bx, by);
    } else {
      if (h2 % 2 && h > 2) { bx2 += dbx; by2 += dby; }
      gen(x, y, bx2, by2, ax2, ay2);
      gen(x + bx2, y + by2, ax, ay, bx - bx2, by - by2);
      gen(
        x + (ax - dax) + (bx2 - dbx),
        y + (ay - day) + (by2 - dby),
        -bx2, -by2,
        -(ax - ax2), -(ay - ay2),
      );
    }
  };

  if (width >= height) gen(0, 0, width, 0, 0, height);
  else gen(0, 0, 0, height, width, 0);
  return out;
}

// Sequential ramp, hue 250, DESIGN.md q4 → q1. t in [0, 1]: 0 = first record, 1 = last.
const STOPS: Array<[number, number]> = [
  [0.44, 0.12],
  [0.62, 0.14],
  [0.76, 0.09],
  [0.92, 0.03],
];

export function rampLC(t: number): [number, number] {
  const x = Math.min(1, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(x));
  const f = x - i;
  const [l0, c0] = STOPS[i];
  const [l1, c1] = STOPS[i + 1];
  return [l0 + (l1 - l0) * f, c0 + (c1 - c0) * f];
}

// oklch → sRGB hex, so the canvas and the PNG renderer get identical colours.
export function oklchHex(L: number, C: number, hDeg: number): string {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return (
    '#' +
    rgb
      .map((v) => {
        const c = Math.min(1, Math.max(0, v));
        const g = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
        return Math.round(g * 255).toString(16).padStart(2, '0');
      })
      .join('')
  );
}

export const BUCKETS = 48;

export function bucketColours(): string[] {
  return Array.from({ length: BUCKETS }, (_, i) => {
    const [L, C] = rampLC(i / (BUCKETS - 1));
    return oklchHex(L, C, 250);
  });
}
