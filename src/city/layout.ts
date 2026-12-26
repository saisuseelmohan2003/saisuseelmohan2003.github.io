// Where everything in the model stands. Every count is a real figure from src/data/site.ts; the arrangement is a drawing,
// not a map: stores are spread evenly over the blocks because the real spread per city is not public.
export const STORES = 842;
export const CITIES = 93;
export const PARCELS = 19800; // 19.8M delivery records, 1 parcel = 1,000
export const GATES = 5;
export const REPORTS = 16;
export const SOURCES = 9;
export const BOUTIQUES = 31;
export const BOUTIQUE_CITIES = 7;
export const APPS = 6;
export const BALLS = { total: 1000, brand: 361, rival: 166 };

export const COLS = 13;
export const ROWS = 8;
export const PITCH = 7.2;
export const BLOCK = 5.3;
export const cx = (c: number) => (c - (COLS - 1) / 2) * PITCH;
export const cz = (r: number) => (r - (ROWS - 1) / 2) * PITCH;
export const lineX = (v: number) => (v - COLS / 2) * PITCH;
export const lineZ = (h: number) => (h - ROWS / 2) * PITCH;

// Plots kept free of shops: the review hall, the finance plaza and one park.
export const HALL = { c0: 8, c1: 10, r0: 7, r1: 7 };
export const PLAZA = { c0: 4, c1: 6, r0: 2, r1: 3 };
export const PARK = { c0: 1, c1: 2, r0: 5, r1: 5 };
const inside = (p: typeof HALL, c: number, r: number) => c >= p.c0 && c <= p.c1 && r >= p.r0 && r <= p.r1;
export const centre = (p: typeof HALL) => ({ x: (cx(p.c0) + cx(p.c1)) / 2, z: (cz(p.r0) + cz(p.r1)) / 2 });

export const BOARD_A = { x: 0, z: 0, w: COLS * PITCH + 2.4, d: ROWS * PITCH + 2.4 };
export const BOARD_B = { x: 83, z: -2, w: 56, d: 44 };
export const BOARD_C = { x: 78, z: 47, r: 11 };

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Shop = { x: number; z: number; face: 1 | -1; w: number; h: number; kind: 0 | 1 | 2 };

export function cityBlocks() {
  const blocks: Array<{ c: number; r: number }> = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) if (!inside(HALL, c, r) && !inside(PLAZA, c, r) && !inside(PARK, c, r)) blocks.push({ c, r });
  return blocks;
}

export function cityShops(): Shop[] {
  const rnd = rng(842);
  const blocks = cityBlocks();
  const out: Shop[] = [];
  const spare = STORES - blocks.length * 9; // this many blocks hold a tenth shop
  blocks.forEach((b, i) => {
    const n = 9 + (i % 19 === 4 && Math.floor(i / 19) < spare ? 1 : 0);
    const front = 5;
    const back = n - front;
    for (const [count, face] of [[front, 1], [back, -1]] as const) {
      const w = (BLOCK - 0.5) / count;
      for (let k = 0; k < count; k++) {
        const tall = rnd();
        out.push({
          x: cx(b.c) - (BLOCK - 0.5) / 2 + w * (k + 0.5),
          z: cz(b.r) + face * 1.42,
          face,
          w,
          h: 0.82 + rnd() * 0.45,
          kind: tall > 0.8 ? 2 : tall > 0.42 ? 1 : 0,
        });
      }
    }
  });
  return out;
}

// Streets, cut where they would run through a plot.
export type Seg = { ax: number; az: number; bx: number; bz: number; len: number };
export function streets(): Seg[] {
  const segs: Seg[] = [];
  const plots = [HALL, PLAZA, PARK];
  const add = (ax: number, az: number, bx: number, bz: number) => segs.push({ ax, az, bx, bz, len: Math.hypot(bx - ax, bz - az) });
  for (let h = 0; h <= ROWS; h++) {
    let from = 0;
    for (let c = 0; c <= COLS; c++) {
      const cut = c === COLS || plots.some((p) => c >= p.c0 && c <= p.c1 && h > p.r0 && h <= p.r1);
      if (cut) {
        if (c > from) add(lineX(from), lineZ(h), lineX(c), lineZ(h));
        from = c + 1;
      }
    }
  }
  for (let v = 0; v <= COLS; v++) {
    let from = 0;
    for (let r = 0; r <= ROWS; r++) {
      const cut = r === ROWS || plots.some((p) => r >= p.r0 && r <= p.r1 && v > p.c0 && v <= p.c1);
      if (cut) {
        if (r > from) add(lineX(v), lineZ(from), lineX(v), lineZ(r));
        from = r + 1;
      }
    }
  }
  return segs;
}

// The Aukera board: nine files on the left, one machine, 31 boutiques in seven groups on the right.
export const MACHINE = { x: BOARD_B.x - 7, z: BOARD_B.z + 3 };
export const sources = Array.from({ length: SOURCES }, (_, i) => ({ x: BOARD_B.x - 24, z: MACHINE.z + (i - 4) * 3.6 }));
export function boutiques() {
  const out: Array<{ x: number; z: number; g: number }> = [];
  const spots = [[7, -13], [18, -14], [12, -4.5], [22, -5], [7.5, 5], [18.5, 5.5], [13, 14.5]];
  let left = BOUTIQUES;
  spots.forEach(([sx, sz], g) => {
    const n = Math.ceil(left / (BOUTIQUE_CITIES - g));
    left -= n;
    for (let i = 0; i < n; i++) out.push({ x: BOARD_B.x + sx + (i - (n - 1) / 2) * 1.75, z: BOARD_B.z + sz, g });
  });
  return { shops: out, spots: spots.map(([x, z]) => ({ x: BOARD_B.x + x, z: BOARD_B.z + z })) };
}
