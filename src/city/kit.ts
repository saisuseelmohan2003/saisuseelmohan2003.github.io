// Small tools for building the model: a merged low-poly builder and a drawn texture sheet.
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three';

// Material slots. One shader colours everything, so a theme change is one set of colours.
export const K = { plaster: 0, glass: 1, blue: 2, amber: 3, edge: 4, pave: 5, road: 6, tree: 7, dark: 8 } as const;

export class Build {
  p: number[] = [];
  n: number[] = [];
  k: number[] = [];
  quad(a: number[], b: number[], c: number[], d: number[], kind: number) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    for (const q of [a, b, c, a, c, d]) {
      this.p.push(q[0], q[1], q[2]);
      this.n.push(n[0] / l, n[1] / l, n[2] / l);
      this.k.push(kind);
    }
    return this;
  }
  // Box standing on y, centred on x and z. The underside is never seen, so it is left out.
  box(x: number, y: number, z: number, w: number, h: number, d: number, kind: number) {
    const [a, b, c, e, f, g] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
    this.quad([a, c, g], [b, c, g], [b, e, g], [a, e, g], kind);
    this.quad([b, c, f], [a, c, f], [a, e, f], [b, e, f], kind);
    this.quad([b, c, g], [b, c, f], [b, e, f], [b, e, g], kind);
    this.quad([a, c, f], [a, c, g], [a, e, g], [a, e, f], kind);
    this.quad([a, e, g], [b, e, g], [b, e, f], [a, e, f], kind);
    return this;
  }
  // Box with a small chamfer round the top: the thin bright edge that makes it read as a made object.
  slab(x: number, y: number, z: number, w: number, h: number, d: number, kind: number, c = 0.06) {
    const [a, b, e, f, g] = [x - w / 2, x + w / 2, y + h, z - d / 2, z + d / 2];
    const s = e - c;
    this.quad([a, y, g], [b, y, g], [b, s, g], [a, s, g], kind);
    this.quad([b, y, f], [a, y, f], [a, s, f], [b, s, f], kind);
    this.quad([b, y, g], [b, y, f], [b, s, f], [b, s, g], kind);
    this.quad([a, y, f], [a, y, g], [a, s, g], [a, s, f], kind);
    this.quad([a, s, g], [b, s, g], [b - c, e, g - c], [a + c, e, g - c], kind);
    this.quad([b, s, f], [a, s, f], [a + c, e, f + c], [b - c, e, f + c], kind);
    this.quad([b, s, g], [b, s, f], [b - c, e, f + c], [b - c, e, g - c], kind);
    this.quad([a, s, f], [a, s, g], [a + c, e, g - c], [a + c, e, f + c], kind);
    this.quad([a + c, e, g - c], [b - c, e, g - c], [b - c, e, f + c], [a + c, e, f + c], kind);
    return this;
  }
  // Sloped awning with two cheeks and a short front edge.
  awning(x: number, y: number, z: number, w: number, depth: number, drop: number, kind: number) {
    const [a, b] = [x - w / 2, x + w / 2];
    const [t, m, o] = [y, y - drop, z + depth];
    this.quad([a, m, o], [b, m, o], [b, t, z], [a, t, z], kind);
    this.quad([a, m - 0.06, o], [b, m - 0.06, o], [b, m, o], [a, m, o], kind);
    this.quad([b, m, o], [b, m - 0.02, z], [b, t, z], [b, t, z], kind);
    this.quad([a, m - 0.02, z], [a, m, o], [a, t, z], [a, t, z], kind);
    return this;
  }
  disc(x: number, y: number, z: number, r: number, h: number, kind: number, seg = 48, c = 0.08) {
    for (let i = 0; i < seg; i++) {
      const [s, e] = [(i / seg) * Math.PI * 2, ((i + 1) / seg) * Math.PI * 2];
      const at = (t: number, q: number, yy: number) => [x + Math.sin(t) * q, yy, z + Math.cos(t) * q];
      this.quad(at(s, r, y), at(e, r, y), at(e, r, y + h - c), at(s, r, y + h - c), kind);
      this.quad(at(s, r, y + h - c), at(e, r, y + h - c), at(e, r - c, y + h), at(s, r - c, y + h), kind);
      this.quad(at(s, r - c, y + h), at(e, r - c, y + h), [x, y + h, z], [x, y + h, z], kind);
    }
    return this;
  }
  done() {
    // Drop the empty triangles that folded quads leave behind.
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('kind', new BufferAttribute(new Float32Array(this.k), 1));
    return g;
  }
}

export type Cell = { u0: number; v0: number; u1: number; v1: number };
export class Sheet {
  c = document.createElement('canvas');
  g: CanvasRenderingContext2D;
  tex: CanvasTexture;
  private x = 4;
  private y = 4;
  private row = 0;
  jobs: Array<() => void> = [];
  constructor(public size: number) {
    this.c.width = this.c.height = size;
    this.g = this.c.getContext('2d')!;
    this.tex = new CanvasTexture(this.c);
    this.tex.colorSpace = SRGBColorSpace;
    this.tex.anisotropy = 8;
  }
  // Reserves a w x h patch; `draw` runs again on every theme change.
  cell(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): Cell {
    if (this.x + w + 4 > this.size) {
      this.x = 4;
      this.y += this.row + 6;
      this.row = 0;
    }
    const [x, y] = [this.x, this.y];
    this.x += w + 6;
    this.row = Math.max(this.row, h);
    this.jobs.push(() => {
      this.g.save();
      this.g.translate(x, y);
      this.g.beginPath();
      this.g.rect(-2, -2, w + 4, h + 4);
      this.g.clip();
      draw(this.g, w, h);
      this.g.restore();
    });
    const s = this.size;
    return { u0: x / s, v0: 1 - (y + h) / s, u1: (x + w) / s, v1: 1 - y / s };
  }
  paint() {
    this.g.clearRect(0, 0, this.size, this.size);
    this.jobs.forEach((j) => j());
    this.tex.needsUpdate = true;
  }
}

// Flat drawn panels (labels, report sheets, screens), all in one mesh.
export class Panels {
  p: number[] = [];
  n: number[] = [];
  uv: number[] = [];
  add(c: Cell, x: number, y: number, z: number, w: number, h: number, opt: { lean?: number; turn?: number; flat?: boolean } = {}) {
    const lean = opt.flat ? -Math.PI / 2 : -(opt.lean ?? 0);
    const turn = opt.turn ?? 0;
    const at = (lx: number, ly: number) => {
      const yy = ly * Math.cos(lean);
      const zz = ly * Math.sin(lean);
      return [x + lx * Math.cos(turn) + zz * Math.sin(turn), y + yy, z - lx * Math.sin(turn) + zz * Math.cos(turn)];
    };
    const n = [-Math.sin(lean) * Math.sin(turn), -Math.sin(lean), Math.cos(lean) * Math.cos(turn)];
    if (Math.abs(lean) < 1.5) n[0] = Math.cos(lean) * Math.sin(turn);
    const q: Array<[number[], number, number]> = [
      [at(-w / 2, -h / 2), c.u0, c.v0],
      [at(w / 2, -h / 2), c.u1, c.v0],
      [at(w / 2, h / 2), c.u1, c.v1],
      [at(-w / 2, h / 2), c.u0, c.v1],
    ];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.p.push(...q[i][0]);
      this.n.push(...n);
      this.uv.push(q[i][1], q[i][2]);
    }
  }
  done() {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2));
    return g;
  }
}
