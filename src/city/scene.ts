// The model itself: a white architectural model in which only the data has colour.
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, EdgesGeometry, Fog,
  HemisphereLight, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial,
  Sphere, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { BALL_DATA, JAR } from './balls';
import { Build, K, Panels, Sheet } from './kit';
import {
  APPS, BALLS, BLOCK, BOARD_A, BOARD_B, BOARD_C, GATES, HALL, MACHINE, PARCELS, PARK, PLAZA, REPORTS, boutiques, centre, cityBlocks, cityShops, cx, cz,
  rng, sources, streets,
  PITCH,
  ROWS,
} from './layout';

export type Theme = 'light' | 'dark';
type Pal = Record<'bg' | 'plaster' | 'glass' | 'blue' | 'amber' | 'edge' | 'pave' | 'road' | 'tree' | 'dark' | 'ink' | 'paper' | 'pBlue' | 'pAmber' | 'ballOff' | 'ballRival', string>;
const PAL: Record<Theme, Pal> = {
  light: { bg: '#f1f2f4', plaster: '#eeeeec', glass: '#8f9bab', blue: '#4f86cf', amber: '#e59a3c', edge: '#cfd0d3', pave: '#e6e5e2', road: '#d3d4d6', tree: '#dcdeda', dark: '#50555f', ink: '#15161a', paper: '#fbfbfa', pBlue: '#1f63bd', pAmber: '#e08a1c', ballOff: '#aeb2b9', ballRival: '#fdfdfc' },
  dark: { bg: '#0a0a0b', plaster: '#9da3ad', glass: '#28303c', blue: '#3f7fcb', amber: '#e29a42', edge: '#5b5f67', pave: '#5a5e67', road: '#22252b', tree: '#767c86', dark: '#1a1c20', ink: '#f2f1ee', paper: '#262a32', pBlue: '#62aef8', pAmber: '#f0a648', ballOff: '#7d838e', ballRival: '#f2f1ee' },
};
const SLOTS: Array<keyof Pal> = ['plaster', 'glass', 'blue', 'amber', 'edge', 'pave', 'road', 'tree', 'dark'];
const TOP = 0; // street level
const AO = { x0: -56, x1: 116, z0: -38, z1: 64 };
const SUN = new Vector3(-0.62, 0.72, 0.5).normalize();

export class City {
  renderer: WebGLRenderer;
  scene = new Scene();
  camera = new PerspectiveCamera(24, 1, 5, 900);
  private pal = SLOTS.map(() => new Color());
  private uPal = { value: this.pal };
  private uNight = { value: 0 };
  private uTime = { value: 0 };
  private uAO = { value: null as CanvasTexture | null };
  private sun = new DirectionalLight('#fff', 1);
  private hemi = new HemisphereLight('#fff', '#ccc', 1);
  private amb = new AmbientLight('#fff', 0.2);
  private sheet = new Sheet(2048);
  private flowBlue!: ShaderMaterial;
  private flowAmber!: ShaderMaterial;
  private arcs!: ShaderMaterial;
  private quiet = new Color();
  private cards!: InstancedMesh;
  private cardFate: number[] = [];
  private balls!: InstancedMesh;
  private glass!: MeshBasicMaterial;
  private rim!: LineBasicMaterial;
  private table!: MeshBasicMaterial;
  private panelMat!: MeshStandardMaterial;
  theme: Theme = 'light';

  constructor(canvas: HTMLCanvasElement, private small: boolean) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.background = new Color();
    this.scene.fog = new Fog('#fff', 100, 300);
    this.lights();
    this.uAO.value = this.groundShade();
    this.boards();
    this.shops();
    this.trees();
    this.flows();
    this.hallCards();
    this.shopLines();
    this.fadeSheet();
    this.jar();
  }

  // ---------- light ----------
  private lights() {
    const s = this.sun;
    s.castShadow = true;
    const q = this.small ? 2048 : 4096;
    s.shadow.mapSize.set(q, q);
    s.shadow.bias = -0.0006;
    s.shadow.normalBias = 0.05;
    s.shadow.radius = 2.2;
    this.scene.add(s, s.target, this.hemi, this.amb);
  }

  // One material for the whole model: colour from the slot, soft darkening towards the ground, lit windows at night.
  private paint() {
    const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uPal: this.uPal, uNight: this.uNight, uAO: this.uAO });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float kind; varying float vKind; varying vec3 vW; varying float vR;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vKind = kind; vec4 wq = vec4(position, 1.0); vR = 0.5;
          #ifdef USE_INSTANCING
            wq = instanceMatrix * wq; vR = fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 43758.5);
          #endif
          vW = (modelMatrix * wq).xyz;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uPal[9]; uniform float uNight; uniform sampler2D uAO; varying float vKind; varying vec3 vW; varying float vR;')
        .replace(
          '#include <color_fragment>',
          `int kk = int(vKind + 0.5);
          vec3 base = uPal[kk];
          float ao = 1.0;
          if (kk == 0 || kk == 7) { base *= 0.87 + 0.17 * vR; ao = mix(0.66, 1.0, smoothstep(-0.1, 1.5, vW.y)); }
          if ((kk == 5 || kk == 6) && vW.y < 0.6) {
            vec2 uvA = vec2((vW.x - ${AO.x0.toFixed(1)}) / ${(AO.x1 - AO.x0).toFixed(1)}, 1.0 - (vW.z - ${AO.z0.toFixed(1)}) / ${(AO.z1 - AO.z0).toFixed(1)});
            ao = texture2D(uAO, uvA).r;
          }
          diffuseColor.rgb = base * ao;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `if (kk == 1) {
            float on = step(0.42, fract(vR * 7.3 + floor(vW.y * 1.25) * 0.37 + floor(vW.x * 0.9) * 0.21));
            totalEmissiveRadiance += uNight * on * vec3(0.62, 0.70, 0.80);
          }
          if (kk == 2 || kk == 3) totalEmissiveRadiance += uNight * base * 0.55;`,
        );
    };
    return m;
  }

  // Soft contact shade on the ground, drawn once with blurred rectangles.
  private groundShade() {
    const W = 2048;
    const H = Math.round((W * (AO.z1 - AO.z0)) / (AO.x1 - AO.x0));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    const s = W / (AO.x1 - AO.x0);
    const blot = (x: number, z: number, w: number, d: number, blur: number, a: number) => {
      g.shadowColor = `rgba(38,44,58,${a})`;
      g.shadowBlur = blur * s;
      g.shadowOffsetX = 5000;
      g.fillStyle = '#000';
      g.fillRect((x - w / 2 - AO.x0) * s - 5000, (z - d / 2 - AO.z0) * s, w * s, d * s);
    };
    for (const b of cityBlocks()) for (const f of [-1, 1]) blot(cx(b.c), cz(b.r) + f * 1.42, BLOCK - 0.5, 1.6, 1.5, 0.62);
    for (const b of boutiques().shops) blot(b.x, b.z, 1.6, 1.7, 1.5, 0.6);
    blot(MACHINE.x, MACHINE.z, 5, 6, 2.6, 0.6);
    sources.forEach((q) => blot(q.x, q.z, 2.4, 2, 1.4, 0.55));
    const h = centre(HALL);
    blot(h.x, h.z, 18, 2.6, 2.4, 0.4);
    const p = centre(PLAZA);
    blot(p.x, p.z - 1, 17, 8, 2.6, 0.5);
    blot(BOARD_C.x, BOARD_C.z, 7, 7, 4, 0.5);
    const t = new CanvasTexture(c);
    t.anisotropy = 8;
    return t;
  }

  // ---------- fixed parts ----------
  private boards() {
    const b = new Build();
    const panels = new Panels();
    const boards = [BOARD_A, BOARD_B];
    for (const q of boards) {
      b.slab(q.x, -0.5, q.z, q.w, 0.5, q.d, q === BOARD_A ? K.road : K.pave, 0.08);
      b.box(q.x, -1.0, q.z, q.w - 0.5, 0.5, q.d - 0.5, K.edge);
      b.slab(q.x, -2.0, q.z, q.w, 1.0, q.d, K.plaster, 0.08);
    }
    b.disc(BOARD_C.x, -0.5, BOARD_C.z, BOARD_C.r, 0.5, K.pave, 128);
    b.disc(BOARD_C.x, -1.0, BOARD_C.z, BOARD_C.r - 0.25, 0.5, K.edge, 128);
    b.disc(BOARD_C.x, -2.0, BOARD_C.z, BOARD_C.r, 1.0, K.plaster, 128);
    for (const q of cityBlocks()) b.slab(cx(q.c), TOP, cz(q.r), BLOCK, 0.14, BLOCK, K.pave, 0.05);
    this.hall(b, panels);
    this.plaza(b, panels);
    const park = centre(PARK);
    b.slab(park.x, TOP, park.z, BLOCK + 7.2, 0.14, BLOCK, K.pave, 0.05);
    this.quarter(b, panels);
    const jar = BOARD_C;
    b.disc(jar.x, 0, jar.z, 3.2, 0.55, K.plaster, 48);
    b.disc(jar.x, 0.55, jar.z, 1.5, 0.75, K.plaster, 40);

    const fixed = new Mesh(b.done(), this.paint());
    fixed.castShadow = fixed.receiveShadow = true;
    this.scene.add(fixed);
    this.panelMat = new MeshStandardMaterial({ map: this.sheet.tex, roughness: 0.95, emissiveMap: this.sheet.tex, emissive: '#fff', emissiveIntensity: 0, transparent: true, alphaTest: 0.04 });
    const pm = new Mesh(panels.done(), this.panelMat);
    pm.receiveShadow = true;
    this.scene.add(pm);

    // The shadow the boards cast on the table.
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const g = c.getContext('2d')!;
    const s = 1024 / 240;
    g.shadowColor = '#000';
    g.shadowOffsetX = 4000;
    for (const [blur, grow] of [[14, -2], [5, -1.5]]) {
      g.shadowBlur = blur * s;
      for (const q of boards) g.fillRect((q.x + 92 - q.w / 2 - grow / 2 + 2) * s - 4000, (q.z + 84 - q.d / 2 - grow / 2) * s, (q.w + grow) * s, (q.d + grow) * s);
      g.beginPath();
      g.arc((BOARD_C.x + 94) * s - 4000, (BOARD_C.z + 84) * s, BOARD_C.r * s, 0, 7);
      g.fill();
    }
    this.table = new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, fog: true });
    const t = new Mesh(new PlaneGeometry(240, 180).rotateX(-Math.PI / 2), this.table);
    t.position.set(-92 + 120, -2.05, -84 + 90);
    this.scene.add(t);
  }

  private text(g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, colour: string, weight = 600, align: CanvasTextAlign = 'left') {
    g.font = `${weight} ${size}px Switzer, "Segoe UI", Arial, sans-serif`;
    g.fillStyle = colour;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(s, x, y);
  }

  private hall(b: Build, panels: Panels) {
    const h = centre(HALL);
    const names = [['Relevance', '95%'], ['Inappropriate', '94%'], ['Unclear', '92%'], ['Non-English', '86%'], ['Seller, service', '90%']];
    b.slab(h.x, TOP, h.z, 2 * 7.2 + BLOCK, 0.2, BLOCK, K.pave, 0.06);
    b.slab(h.x, 0.2, h.z - 0.35, 18.6, 0.5, 1.15, K.plaster, 0.05); // the belt
    b.box(h.x, 0.7, h.z - 0.35, 18.4, 0.02, 0.8, K.dark);
    for (let i = 0; i < GATES; i++) {
      const x = h.x + this.gateX(i);
      b.slab(x, 0.2, h.z - 1.22, 0.34, 2.5, 0.34, K.plaster, 0.04);
      b.slab(x, 0.2, h.z + 0.52, 0.34, 2.5, 0.34, K.plaster, 0.04);
      b.slab(x, 2.7, h.z - 0.35, 0.44, 0.34, 2.3, K.plaster, 0.04);
      b.slab(x, 3.04, h.z + 0.34, 2.75, 0.98, 0.14, K.plaster, 0.03); // sign
      // The bin in front of each gate.
      b.box(x, 0.2, h.z + 1.75, 1.5, 0.08, 1.1, K.edge);
      for (const [dx, dz, w, d] of [[-0.75, 0, 0.08, 1.18], [0.75, 0, 0.08, 1.18], [0, 0.55, 1.5, 0.08], [0, -0.55, 1.5, 0.08]]) b.box(x + dx, 0.2, h.z + 1.75 + dz, w, 0.46, d, K.plaster);
      const c = this.sheet.cell(352, 124, (g, w, hh) => {
        const p = PAL[this.theme];
        g.fillStyle = p.paper;
        g.fillRect(-2, -2, w + 4, hh + 4);
        this.text(g, names[i][0], w / 2, 36, 40, p.ink, 600, 'center');
        this.text(g, names[i][1], w / 2, 88, 56, p.pBlue, 600, 'center');
      });
      panels.add(c, x, 3.53, h.z + 0.43, 2.62, 0.9);
    }
  }
  private gateX(i: number) {
    return -6.4 + i * 3.2;
  }

  private plaza(b: Build, panels: Panels) {
    const p = centre(PLAZA);
    b.slab(p.x, TOP, p.z, 2 * 7.2 + BLOCK, 0.2, 7.2 + BLOCK, K.pave, 0.06);
    const rows = 4;
    for (let r = 0; r < rows; r++) b.slab(p.x, 0.2, p.z + 1.6 - r * 1.9 - (rows - r - 1) * 0, 16.6, 0.45 + r * 0.95, 1.9, K.plaster, 0.05);
    for (let i = 0; i < REPORTS; i++) {
      const r = Math.floor(i / 4);
      const k = i % 4;
      const x = p.x + (k - 1.5) * 4.05;
      const y = 0.65 + r * 0.95;
      const z = p.z + 1.7 - r * 1.9;
      b.slab(x, y, z - 0.1, 3.5, 2.05, 0.12, K.plaster, 0.03);
      const c = this.sheet.cell(280, 160, (g, w, h) => this.report(g, w, h, i));
      panels.add(c, x, y + 1.03, z - 0.02, 3.34, 1.9);
    }
  }
  // Sixteen different sheet layouts: drawn shapes, not real accounts.
  private report(g: CanvasRenderingContext2D, w: number, h: number, i: number) {
    const p = PAL[this.theme];
    const rnd = rng(50 + i);
    const soft = this.theme === 'light' ? '#cdd3dc' : '#3a414d';
    g.fillStyle = p.paper;
    g.fillRect(-2, -2, w + 4, h + 4);
    g.fillStyle = p.ink;
    g.fillRect(16, 15, 60 + rnd() * 60, 9);
    g.fillStyle = soft;
    g.fillRect(16, 31, 40 + rnd() * 40, 6);
    g.fillStyle = p.pBlue;
    const type = i % 5;
    if (type === 0) for (let k = 0; k < 9; k++) g.fillRect(16 + k * 28, h - 16 - (18 + rnd() * 68), 18, 90), g.clearRect(0, h - 14, w, 0);
    else if (type === 1) {
      for (let r = 0; r < 6; r++) {
        g.fillStyle = soft;
        g.fillRect(16, 52 + r * 17, 70, 7);
        g.fillStyle = r === 2 || r === 5 ? p.pBlue : soft;
        g.fillRect(110, 52 + r * 17, 40 + rnd() * 108, 7);
      }
    } else if (type === 2) {
      g.strokeStyle = p.pBlue;
      g.lineWidth = 6;
      g.lineJoin = 'round';
      g.beginPath();
      for (let k = 0; k < 9; k++) g.lineTo(18 + k * 30, h - 24 - k * 6 - rnd() * 34);
      g.stroke();
      g.fillStyle = soft;
      g.fillRect(16, h - 14, w - 32, 4);
    } else if (type === 3) {
      let y = h - 20;
      for (let k = 0; k < 7; k++) {
        const s = 12 + rnd() * 24;
        const down = k === 3 || k === 5;
        if (!down) y -= s;
        g.fillStyle = down ? soft : p.pBlue;
        g.fillRect(18 + k * 36, y, 26, s);
        if (down) y += s;
      }
    } else {
      for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) {
        g.globalAlpha = 0.18 + rnd() * 0.82;
        g.fillRect(16 + k * 28, 50 + r * 20, 24, 16);
      }
      g.globalAlpha = 1;
    }
    g.fillStyle = p.paper;
    g.fillRect(-2, h - 12, w + 4, 16);
  }

  private quarter(b: Build, panels: Panels) {
    const { x: mx, z: mz } = MACHINE;
    const names = ['Stock', 'Stock, stones', 'Sales', 'Sales, stones', 'Transit voucher', 'Transit labels', 'Master sheet', 'Categories', 'Day before'];
    sources.forEach((q, i) => {
      b.slab(q.x, 0, q.z, 3.6, 0.14, 2.5, K.pave, 0.04);
      b.slab(q.x, 0.14, q.z, 2.5, 1.0, 1.7, K.plaster, 0.05);
      for (let s = 0; s < 3; s++) b.box(q.x + (s - 1) * 0.12, 1.14 + s * 0.16, q.z - 0.1 + s * 0.05, 1.9, 0.12, 1.25, s === 2 ? K.amber : K.plaster);
      const c = this.sheet.cell(260, 74, (g, w, h) => {
        const p = PAL[this.theme];
        g.fillStyle = p.paper;
        g.fillRect(-2, -2, w + 4, h + 4);
        this.text(g, names[i], w / 2, h / 2, 34, p.ink, 600, 'center');
      });
      panels.add(c, q.x, 0.66, q.z + 0.87, 2.36, 0.67);
    });
    // The combiner: three builders and one press.
    b.slab(mx, 0, mz, 7.4, 0.2, 9.4, K.pave, 0.06);
    b.slab(mx - 0.6, 0.2, mz, 3.4, 2.4, 7.4, K.plaster, 0.08);
    b.slab(mx + 1.6, 0.2, mz, 2.4, 3.4, 4.2, K.plaster, 0.08);
    for (const k of [-1, 0, 1]) b.slab(mx - 0.6, 2.6, mz + k * 2.3, 1.9, 0.9, 1.5, K.plaster, 0.06), b.box(mx - 0.6, 3.5, mz + k * 2.3, 0.7, 0.35, 0.7, K.amber);
    b.box(mx - 0.6, 0.7, mz + 3.71, 2.6, 1.2, 0.04, K.glass);
    b.box(mx + 1.6, 1.7, mz + 2.11, 1.8, 1.2, 0.04, K.glass);
    b.slab(mx + 3.4, 0.2, mz, 1.3, 0.9, 2.2, K.plaster, 0.05);
    const sign = this.sheet.cell(470, 100, (g, w, h) => {
      const p = PAL[this.theme];
      g.fillStyle = p.paper;
      g.fillRect(-2, -2, w + 4, h + 4);
      this.text(g, 'Stock & Sales Report', w / 2, h / 2, 42, p.ink, 600, 'center');
    });
    b.slab(mx + 1.6, 3.6, mz + 1.6, 9.4, 2.1, 0.16, K.plaster, 0.04);
    panels.add(sign, mx + 1.6, 4.65, mz + 1.7, 9.1, 1.94);
    // Three signs large enough to read, one per group.
    for (const [name, x, z] of [['9 files', -21.6, 18.9], ['31 stores', 15, 18.9], ['6 apps', this.small ? 8.4 : 6.4, -18.4]] as Array<[string, number, number]>) {
      const c = this.sheet.cell(300, 100, (g, w, h) => {
        g.fillStyle = PAL[this.theme].paper;
        g.fillRect(-2, -2, w + 4, h + 4);
        this.text(g, name, w / 2, h / 2, 60, PAL[this.theme].ink, 600, 'center');
      });
      const k = this.small ? 1.9 : 1; // phones: signs almost twice the size
      b.slab(BOARD_B.x + x, 0, BOARD_B.z + z, 6.4 * k, 2.3 * k, 0.2, K.plaster, 0.04);
      panels.add(c, BOARD_B.x + x, 1.16 * k, BOARD_B.z + z + 0.11, 6.1 * k, 2.03 * k);
    }

    // 31 boutiques in seven groups.
    const { shops, spots } = boutiques();
    spots.forEach((s, g) => {
      const n = shops.filter((q) => q.g === g).length;
      b.slab(s.x, 0, s.z + 0.15, n * 1.75 + 0.9, 0.14, 3.3, K.pave, 0.05);
    });

    // Six app screens on stands along the back edge.
    const apps = ['Stock lookup', 'Stock dashboard', 'Compliance', 'Recommender', 'Recommender 2', 'Reputation'];
    for (let i = 0; i < APPS; i++) {
      const x = BOARD_B.x - 22.6 + i * 4.3;
      const z = BOARD_B.z - 18.2;
      b.slab(x, 0, z, 2.6, 0.2, 1.4, K.plaster, 0.05);
      b.box(x, 0.2, z - 0.1, 0.3, 0.8, 0.2, K.plaster);
      b.slab(x, 0.95, z - 0.1, 3.7, 2.6, 0.16, K.dark, 0.03);
      const c = this.sheet.cell(300, 206, (g, w, h) => this.screen(g, w, h, i, apps[i]));
      panels.add(c, x, 2.25, z, 3.5, 2.4);
    }
  }
  private screen(g: CanvasRenderingContext2D, w: number, h: number, i: number, name: string) {
    const p = PAL[this.theme];
    const soft = this.theme === 'light' ? '#dcdfe4' : '#343a44';
    const rnd = rng(90 + i);
    g.fillStyle = p.paper;
    g.fillRect(-2, -2, w + 4, h + 4);
    this.text(g, name, 16, 28, 30, p.ink);
    g.fillStyle = soft;
    if (i === 0) {
      g.fillRect(16, 54, w - 32, 28);
      for (let r = 0; r < 4; r++) g.fillStyle = r === 1 ? p.pAmber : soft, g.fillRect(16, 96 + r * 25, w - 32, 16);
    } else if (i === 1) for (let k = 0; k < 8; k++) g.fillStyle = k === 2 ? p.pAmber : soft, g.fillRect(16 + (k % 4) * 69, 54 + Math.floor(k / 4) * 70, 60, 60);
    else if (i === 2) for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) g.fillStyle = rnd() > 0.2 ? soft : p.pAmber, g.fillRect(16 + k * 39, 54 + r * 28, 31, 20);
    else if (i < 5) for (let k = 0; k < 4; k++) g.fillStyle = k === i - 2 ? p.pAmber : soft, g.fillRect(16 + (k % 2) * 138, 54 + Math.floor(k / 2) * 70, 130, 60);
    else for (let k = 0; k < 10; k++) g.fillStyle = k === 6 ? p.pAmber : soft, g.fillRect(16 + k * 27, 190 - (40 + rnd() * 90), 19, 130), (g.fillStyle = p.paper), g.fillRect(0, 190, w, 30);
  }

  // ---------- repeated parts ----------
  private shopShape(kind: number) {
    const b = new Build();
    const storeys = kind === 2 ? 3 : kind === 1 ? 2 : 1;
    const h = 0.95 + (storeys - 1) * 0.72;
    b.box(0, 0, 0, 0.955, h, 1.6, K.plaster);
    for (const [x, z, w, d] of [[0, 0.76, 0.955, 0.08], [0, -0.76, 0.955, 0.08], [-0.44, 0, 0.075, 1.6], [0.44, 0, 0.075, 1.6]]) b.box(x, h, z, w, 0.12, d, K.plaster);
    // Each kind has its own roof: a dark deck, a terrace, or a set-back top floor.
    b.box(0, h, 0, 0.81, 0.02, 1.44, kind === 1 ? K.pave : K.road);
    if (kind === 2) b.box(0, h, -0.12, 0.6, 0.5, 0.9, K.plaster), b.box(0, h + 0.5, -0.12, 0.66, 0.06, 0.96, K.edge);
    else b.box(kind === 1 ? 0.18 : -0.16, h, -0.3, 0.3, 0.2, 0.36, K.plaster);
    b.box(-0.13, 0.1, 0.8, 0.52, 0.42, 0.012, K.glass);
    b.box(0.3, 0, 0.8, 0.2, 0.52, 0.012, K.dark);
    b.awning(0, 0.72, 0.8, 0.9, 0.36, 0.13, K.blue);
    for (let s = 1; s < storeys; s++) for (const x of kind === 2 ? [-0.28, 0, 0.28] : [-0.2, 0.2]) b.box(x, 0.32 + s * 0.72, 0.8, kind === 2 ? 0.16 : 0.24, 0.36, 0.012, K.glass);
    if (kind === 1) b.box(0, 0.98, 0.86, 0.8, 0.05, 0.14, K.plaster);
    return b.done();
  }
  private boutiqueShape() {
    const b = new Build();
    b.box(0, 0, 0, 1.5, 0.12, 1.6, K.plaster);
    b.box(0, 0.12, -0.05, 1.36, 1.75, 1.4, K.plaster);
    b.box(0, 1.87, -0.05, 1.5, 0.1, 1.54, K.plaster);
    b.box(0, 1.97, -0.05, 1.2, 0.18, 1.2, K.plaster);
    b.box(0, 0.12, 0.65, 0.34, 0.9, 0.02, K.glass);
    for (const x of [-0.44, 0.44]) b.box(x, 0.34, 0.65, 0.36, 0.66, 0.02, K.glass);
    b.awning(0, 1.3, 0.65, 1.3, 0.42, 0.16, K.amber);
    for (const x of [-0.62, 0.62]) b.box(x, 0.12, 0.7, 0.09, 1.75, 0.09, K.plaster);
    b.box(0, 2.15, -0.05, 0.3, 0.3, 0.3, K.amber);
    return b.done();
  }
  private shops() {
    const list = cityShops();
    const m = new Matrix4();
    const q = new Quaternion();
    const up = new Vector3(0, 1, 0);
    for (const kind of [0, 1, 2]) {
      const some = list.filter((s) => s.kind === kind);
      const im = new InstancedMesh(this.shopShape(kind), this.paint(), some.length);
      some.forEach((s, i) => im.setMatrixAt(i, m.compose(new Vector3(s.x, 0.14, s.z), q.setFromAxisAngle(up, s.face === 1 ? 0 : Math.PI), new Vector3(s.w, 0.9 + s.h * 0.35, 1))));
      im.castShadow = im.receiveShadow = true;
      this.scene.add(im);
    }
    const bs = boutiques().shops;
    const im = new InstancedMesh(this.boutiqueShape(), this.paint(), bs.length);
    bs.forEach((s, i) => im.setMatrixAt(i, m.compose(new Vector3(s.x, 0.14, s.z), q.identity(), new Vector3(1, 1, 1))));
    im.castShadow = im.receiveShadow = true;
    this.scene.add(im);
  }

  private trees() {
    const at: Array<[number, number, number]> = [];
    const rnd = rng(12);
    for (const b of cityBlocks()) for (const [sx, sz] of [[-1, 0], [1, 0]]) if (rnd() < 0.55) at.push([cx(b.c) + sx * 2.42, cz(b.r) + sz + (rnd() - 0.5) * 0.4, 0.75 + rnd() * 0.4]);
    const p = centre(PARK);
    for (let i = 0; i < 26; i++) at.push([p.x + (rnd() - 0.5) * 11.4, p.z + (rnd() - 0.5) * 4.6, 0.8 + rnd() * 0.75]);
    for (let i = 0; i < 24; i++) at.push([BOARD_B.x + 27 - rnd() * 1.2, BOARD_B.z - 20 + i * 1.75, 0.8 + rnd() * 0.5]);
    const crown = new IcosahedronGeometry(0.42, 1);
    crown.translate(0, 0.95, 0);
    crown.setAttribute('kind', new BufferAttribute(new Float32Array(crown.attributes.position.count).fill(K.tree), 1));
    const stem = new BoxGeometry(0.07, 0.6, 0.07).toNonIndexed();
    stem.translate(0, 0.3, 0);
    stem.setAttribute('kind', new BufferAttribute(new Float32Array(stem.attributes.position.count).fill(K.edge), 1));
    const m = new Matrix4();
    for (const g of [crown, stem]) {
      const im = new InstancedMesh(g, this.paint(), at.length);
      at.forEach(([x, z, s], i) => im.setMatrixAt(i, m.makeScale(s, s, s).setPosition(x, 0.12, z)));
      im.castShadow = true;
      im.receiveShadow = true;
      this.scene.add(im);
    }
  }

  // ---------- moving data ----------
  // Small boxes that follow a curve in the vertex shader, so nothing is uploaded per frame.
  private flow(paths: Array<{ p: number[]; n: number; speed: number; lanes: number; gap: number; two?: boolean }>, size: number, seed: number) {
    const total = paths.reduce((a, q) => a + q.n, 0);
    const pts = [0, 1, 2, 3].map(() => new Float32Array(total * 3));
    const run = new Float32Array(total * 4);
    const rnd = rng(seed);
    let i = 0;
    for (const q of paths)
      for (let k = 0; k < q.n; k++, i++) {
        const lane = k % q.lanes;
        const side = q.two ? (lane < q.lanes / 2 ? -1 : 1) : 1;
        const off = q.two ? side * (0.18 + (lane % (q.lanes / 2)) * q.gap) : (lane - (q.lanes - 1) / 2) * q.gap;
        for (let j = 0; j < 4; j++) pts[j].set(q.p.slice(j * 3, j * 3 + 3), i * 3);
        const per = Math.ceil(q.n / q.lanes);
        run.set([(Math.floor(k / q.lanes) + lane * 0.37 + rnd() * 0.22) / per, side * q.speed * (1 + (lane % 3) * 0.12), off, 0.82 + rnd() * 0.36], i * 4);
      }
    const box = new BoxGeometry(size * 1.5, size, size);
    const g = new InstancedBufferGeometry();
    g.index = box.index;
    g.attributes.position = box.attributes.position;
    g.attributes.normal = box.attributes.normal;
    pts.forEach((a, j) => g.setAttribute('a' + j, new InstancedBufferAttribute(a, 3)));
    g.setAttribute('run', new InstancedBufferAttribute(run, 4));
    g.instanceCount = total;
    g.boundingSphere = new Sphere(new Vector3(30, 0, 0), 160);
    const mat = new ShaderMaterial({
      uniforms: { uTime: this.uTime, uC: { value: new Color() }, uNight: this.uNight, uSun: { value: SUN }, fogColor: { value: new Color() }, fogNear: { value: 1 }, fogFar: { value: 2 } },
      vertexShader: `attribute vec3 a0, a1, a2, a3; attribute vec4 run; uniform float uTime; varying vec3 vN; varying float vD; varying float vS;
        void main() {
          float t = fract(run.x + uTime * run.y); float s = 1.0 - t;
          vec3 p = s*s*s*a0 + 3.0*s*s*t*a1 + 3.0*s*t*t*a2 + t*t*t*a3;
          vec3 d = normalize(3.0*s*s*(a1-a0) + 6.0*s*t*(a2-a1) + 3.0*t*t*(a3-a2) + vec3(1e-5));
          vec2 f = normalize(d.xz); vec2 r = vec2(-f.y, f.x);
          float e = smoothstep(0.0, 0.02, t) * smoothstep(0.0, 0.02, s);
          vec3 q = position * e * run.w;
          vec3 w = p + vec3(f.x*q.x + r.x*(q.z + run.z), q.y + ${(size / 2).toFixed(3)} * e, f.y*q.x + r.y*(q.z + run.z));
          vN = vec3(f.x*normal.x + r.x*normal.z, normal.y, f.y*normal.x + r.y*normal.z); vS = run.w;
          vec4 mv = viewMatrix * vec4(w, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uC, uSun, fogColor; uniform float uNight, fogNear, fogFar; varying vec3 vN; varying float vD; varying float vS;
        void main() {
          float l = mix(0.62 + 0.46 * max(dot(vN, uSun), 0.0) + 0.1 * vN.y, 0.92 + 0.16 * vN.y, uNight);
          vec3 c = uC * l * (0.86 + 0.16 * vS);
          gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new Mesh(g, mat);
    this.scene.add(mesh);
    return mat;
  }
  private flows() {
    const segs = streets();
    const sum = segs.reduce((a, s) => a + s.len, 0);
    let left = PARCELS;
    const line = (a: number[], b: number[]) => [0, 1, 2, 3].flatMap((k) => a.map((v, j) => v + ((b[j] - v) * k) / 3));
    this.flowBlue = this.flow(
      segs.map((s, i) => {
        const n = i === segs.length - 1 ? left : Math.round((PARCELS * s.len) / sum);
        left -= n;
        return { p: line([s.ax, 0.04, s.az], [s.bx, 0.04, s.bz]), n, speed: 1.5 / s.len, lanes: 6, gap: 0.24, two: true };
      }),
      0.125,
      198,
    );
    const { x: mx, z: mz } = MACHINE;
    const into = sources.map((q, i) => ({ p: [q.x + 1.6, 0.05, q.z, q.x + 9, 0.05, q.z, mx - 10, 0.05, mz + (i - 4) * 0.8, mx - 2.4, 0.05, mz + (i - 4) * 0.8], n: 44, speed: 0.07, lanes: 2, gap: 0.34 }));
    const out = boutiques().shops.map((q) => ({ p: [mx + 4.1, 0.05, mz, mx + 10, 0.05, mz + (q.z - mz) * 0.2, q.x, 0.05, q.z + (q.z > mz ? -6 : 8), q.x, 0.05, q.z + (q.z > mz ? -1 : 1.5)], n: 22, speed: 0.06, lanes: 1, gap: 0 }));
    this.flowAmber = this.flow([...into, ...out], 0.24, 31);
  }

  // Reviews on the belt. Which gate stops which card is an illustration, not a measured rate.
  private hallCards() {
    const n = 13;
    const g = new BoxGeometry(1.22, 0.9, 0.06);
    const c = this.sheet.cell(150, 110, (q, w, h) => {
      q.fillStyle = '#ffffff';
      q.fillRect(-2, -2, w + 4, h + 4);
      q.fillStyle = '#20242c';
      for (let s = 0; s < 5; s++) q.fillRect(14 + s * 19, 16, 13, 13);
      q.fillStyle = 'rgba(32,36,44,.45)';
      [118, 104, 72].forEach((l, r) => q.fillRect(14, 46 + r * 18, l, 8));
    });
    const uv = g.attributes.uv as BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const front = i >= 16 && i < 20;
      uv.setXY(i, front ? c.u0 + uv.getX(i) * (c.u1 - c.u0) : c.u0 + 0.0008, front ? c.v0 + uv.getY(i) * (c.v1 - c.v0) : c.v0 + 0.0008);
    }
    const mat = new MeshStandardMaterial({ map: this.sheet.tex, roughness: 0.9, emissive: '#fff', emissiveMap: this.sheet.tex, emissiveIntensity: 0 });
    this.cards = new InstancedMesh(g, mat, n);
    this.cards.instanceMatrix.setUsage(DynamicDrawUsage);
    this.cards.frustumCulled = false;
    const fates = [5, 0, 5, 2, 5, 1, 5, 3, 5, 4, 5, 5, 0];
    for (let i = 0; i < n; i++) {
      this.cardFate.push(fates[i % fates.length]);
      this.cards.setColorAt(i, new Color('#fff'));
    }
    this.scene.add(this.cards);
  }
  private moveCards(t: number) {
    const h = centre(HALL);
    const m = new Matrix4();
    const n = this.cards.count;
    const pal = PAL[this.theme];
    const [blue, off] = [new Color(pal.blue).lerp(new Color('#fff'), this.theme === 'light' ? 0.5 : 0.3), new Color(this.theme === 'light' ? '#d5d7db' : '#6a707b')];
    const start = -9.1;
    const span = 18.2;
    for (let i = 0; i < n; i++) {
      const u = (((i + t * 0.24) / n) % 1 + 1) % 1;
      let x = start + u * span;
      let y = 1.18;
      let z = -0.35;
      let tilt = -0.12;
      let s = Math.min(1, u * 26, (1 - u) * 26);
      const f = this.cardFate[i];
      let c = blue;
      if (f < GATES) {
        const gx = this.gateX(f);
        if (x > gx) {
          const k = Math.min(1, (x - gx) / 1.7);
          const e = k * k * (3 - 2 * k);
          z = -0.35 + e * 2.1;
          y = 1.18 + Math.sin(k * Math.PI) * 0.5 - e * 0.7;
          tilt = -0.12 - e * 1.3;
          x = gx + 0.1 * e;
          c = off;
          s = Math.min(s, Math.max(0, 1 - ((start + u * span - gx) / 2.6 - 0.72) * 4));
        } else c = blue;
      }
      s = Math.max(0.0001, s);
      m.makeRotationX(tilt).scale(new Vector3(s, s, s)).setPosition(h.x + x, y, h.z + z);
      this.cards.setMatrixAt(i, m);
      this.cards.setColorAt(i, c);
    }
    this.cards.instanceMatrix.needsUpdate = true;
    this.cards.instanceColor!.needsUpdate = true;
  }

  // A sheet over the whole view for the fade.
  private fadeSheet() {
    const m = new Mesh(new PlaneGeometry(1, 1), this.fade);
    m.frustumCulled = false;
    m.renderOrder = 999;
    this.scene.add(m);
  }

  // One line from each of the 842 shops: it rises to its block, joins the other lines of that city, and runs to a board as one strand.
  private shopLines() {
    const p = centre(PLAZA);
    const list = cityShops();
    const seg = 18;
    const pos = new Float32Array(list.length * seg * 6);
    const run = new Float32Array(list.length * seg * 4);
    const rnd = rng(16);
    const strand = new Map<string, number[]>();
    let o = 0;
    let r = 0;
    for (const s of list) {
      const [hx, hz] = [Math.round(s.x / PITCH) * PITCH, cz(Math.round(s.z / PITCH + (ROWS - 1) / 2))];
      const id = `${hx}|${hz}`;
      if (!strand.has(id)) strand.set(id, [Math.floor(rnd() * REPORTS), rnd(), rnd() * 0.45]);
      const [, jit, lag] = strand.get(id)!;
      // Strands land around the foot of the stand, so none of them crosses a board.
      const end = [p.x + Math.max(-9, Math.min(9, (hx - p.x) * 0.45)) + (jit - 0.5) * 1.2, 0.55, hz > p.z + 2 ? p.z + 4.3 : Math.max(p.z - 6.6, Math.min(p.z + 3.4, hz))];
      if (hz <= p.z + 2 && hz >= p.z - 5) end[0] = p.x + (hx < p.x ? -9 : 9);
      const lift = 1.2 + Math.hypot(end[0] - hx, end[2] - hz) * 0.11;
      const at = (u: number) => {
        const HUB = 3.9;
        if (u < 4 / seg) {
          const q = (u * seg) / 4;
          return [s.x + (hx - s.x) * q, 1.4 + (HUB - 1.4) * Math.sin((q * Math.PI) / 2), s.z + (hz - s.z) * q];
        }
        const t = (u - 4 / seg) / (1 - 4 / seg);
        return [hx + (end[0] - hx) * t, HUB + (end[1] - HUB) * t + Math.sin(Math.PI * t) * lift, hz + (end[2] - hz) * t];
      };
      for (let i = 0; i < seg; i++) {
        for (const t of [i / seg, (i + 1) / seg]) {
          pos.set(at(t), o);
          o += 3;
          run.set([t, lag], r);
          r += 2;
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('run', new BufferAttribute(run, 2));
    this.arcs = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uC: { value: new Color() }, uShow: { value: 0 }, uTime: this.uTime, uA: { value: 0.5 } },
      vertexShader: 'attribute vec2 run; varying vec2 vR; void main(){ vR = run; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 uC; uniform float uShow, uTime, uA; varying vec2 vR;
        void main(){ float head = uShow * 1.5 - vR.y; float on = 1.0 - smoothstep(head - 0.12, head, vR.x);
          float beat = smoothstep(0.9, 1.0, 1.0 - abs(fract(uTime * 0.16 + vR.y * 5.0) - vR.x) * 1.6);
          float a = on * uShow * (uA + 0.22 * beat); if (a < 0.004) discard; gl_FragColor = vec4(uC, a);
          #include <colorspace_fragment>
        }`,
    });
    const l = new LineSegments(g, this.arcs);
    l.frustumCulled = false;
    this.scene.add(l);
  }

  // The jar: 1,000 balls settled offline; the lowest 361 are the brand, the next 166 the nearest rival.
  private jar() {
    const raw = Uint8Array.from(atob(BALL_DATA), (c) => c.charCodeAt(0));
    const d = new Int16Array(raw.buffer);
    const base = 1.35;
    const im = new InstancedMesh(new SphereGeometry(JAR.r, this.small ? 12 : 18, this.small ? 8 : 12), new MeshStandardMaterial({ roughness: 0.55 }), BALLS.total);
    const m = new Matrix4();
    for (let i = 0; i < BALLS.total; i++) {
      im.setMatrixAt(i, m.makeTranslation(BOARD_C.x + d[i * 3] / 1000, base + d[i * 3 + 1] / 1000, BOARD_C.z + d[i * 3 + 2] / 1000));
      im.setColorAt(i, new Color('#fff'));
    }
    im.castShadow = true;
    this.balls = im;
    this.scene.add(im);
    // A cut gem as the glass: 16 sides at the widest line, eight at the top.
    const ring = (n: number, r: number, y: number, o = 0) => Array.from({ length: n }, (_, k) => [Math.sin(((k + o) / n) * Math.PI * 2) * r, y, Math.cos(((k + o) / n) * Math.PI * 2) * r]);
    const [G, T, B] = [ring(16, JAR.girdleR + 0.12, JAR.girdleY), ring(8, JAR.tableR + 0.1, JAR.tableY + 0.1), ring(16, 0.62, -0.05)];
    const tri: number[] = [];
    const put = (...v: number[][]) => v.forEach((q) => tri.push(...q));
    for (let k = 0; k < 16; k++) put(B[k], B[(k + 1) % 16], G[(k + 1) % 16]), put(B[k], G[(k + 1) % 16], G[k]);
    for (let k = 0; k < 8; k++) {
      const [a, b, c] = [G[(k * 2 + 15) % 16], G[k * 2], G[(k * 2 + 1) % 16]];
      put(a, b, T[k]);
      put(b, c, T[k]);
      put(c, T[(k + 1) % 8], T[k]);
      put([0, JAR.tableY + 0.1, 0], T[k], T[(k + 1) % 8]);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(tri), 3));
    g.computeVertexNormals();
    this.glass = new MeshBasicMaterial({ transparent: true, opacity: 0.09, depthWrite: false, side: DoubleSide });
    this.rim = new LineBasicMaterial({ transparent: true, opacity: 0.7 });
    const body = new Mesh(g, this.glass);
    const lines = new LineSegments(new EdgesGeometry(g, 4), this.rim);
    for (const o of [body, lines]) {
      o.position.set(BOARD_C.x, base, BOARD_C.z);
      o.renderOrder = 3;
      this.scene.add(o);
    }
  }

  // The shadow map covers only the part of the model on show, so close views keep crisp edges.
  private zone = -1;
  private shade(stop: number) {
    const z = Math.min(5, Math.max(0, Math.round(stop)));
    if (z === this.zone) return;
    this.zone = z;
    const h = centre(HALL);
    const [x, zz, r] = [[2, 0, 58], [h.x, h.z - 8, 34], [0, -2, 58], [BOARD_B.x, BOARD_B.z, 36], [BOARD_C.x - 4, BOARD_C.z - 8, 30], [32, 6, 92]][z];
    const s = this.sun;
    s.target.position.set(x, 0, zz);
    s.target.updateMatrixWorld();
    s.position.copy(SUN).multiplyScalar(190).add(s.target.position);
    Object.assign(s.shadow.camera, { left: -r, right: r, top: r * 0.8, bottom: -r * 0.8, near: 60, far: 330 });
    s.shadow.camera.updateProjectionMatrix();
    this.renderer.shadowMap.needsUpdate = true;
  }

  // ---------- state ----------
  setTheme(t: Theme) {
    this.theme = t;
    const p = PAL[t];
    const night = t === 'dark';
    SLOTS.forEach((k, i) => this.pal[i].set(p[k]));
    this.uNight.value = night ? 1 : 0;
    (this.scene.background as Color).set(p.bg);
    this.scene.fog!.color.set(p.bg);
    this.sun.color.set(night ? '#dfe5ef' : '#fff8ef');
    this.sun.intensity = night ? 1.9 : 3.0;
    this.hemi.color.set(night ? '#c3cbd9' : '#e6eefb');
    this.hemi.groundColor.set(night ? '#50545c' : '#d6d6d8');
    this.hemi.intensity = night ? 1.05 : 1.3;
    this.amb.intensity = night ? 0.3 : 0.36;
    this.flowBlue.uniforms.uC.value.set(p.pBlue);
    this.flowAmber.uniforms.uC.value.set(p.pAmber);
    for (const m of [this.flowBlue, this.flowAmber]) m.uniforms.fogColor.value.set(p.bg);
    this.arcs.uniforms.uC.value.set(p.pBlue);
    this.fade.uniforms.uC.value.set(p.bg);
    this.arcs.uniforms.uA.value = night ? 0.09 : 0.1;
    this.panelMat.emissiveIntensity = night ? 0.8 : 0.12;
    (this.cards.material as MeshStandardMaterial).emissiveIntensity = night ? 0.45 : 0.05;
    this.glass.color.set(night ? '#a9c4e8' : '#7f93ad');
    this.rim.color.set(night ? '#c9dcf5' : '#5d6c80');
    this.table.opacity = night ? 0.75 : 0.3;
    const cs = [p.pAmber, p.ballRival, p.ballOff].map((c) => new Color(c));
    for (let i = 0; i < BALLS.total; i++) this.balls.setColorAt(i, cs[i < BALLS.brand ? 0 : i < BALLS.brand + BALLS.rival ? 1 : 2]);
    this.balls.instanceColor!.needsUpdate = true;
    this.sheet.paint();
    this.renderer.shadowMap.needsUpdate = true;
  }

  size(w: number, h: number, dpr: number) {
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
  }

  private dir = new Vector3();
  private vp = new Vector2();
  // v: target x y z, azimuth, elevation (degrees), distance, sideways shift, vertical shift (parts of the screen).
  view(v: number[], time: number, stop: number) {
    const [x, y, z, az, el, far, ox, oy] = v;
    this.renderer.getSize(this.vp);
    // The words stand beside the model from 900 px up; in tall windows the camera steps back so the model fits next to them.
    const wide = this.vp.x >= 900;
    const dist = far * (wide ? Math.max(1, (1.5 * this.vp.y) / this.vp.x) : 1);
    const [a, e] = [(az * Math.PI) / 180, (el * Math.PI) / 180];
    this.dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    this.camera.position.set(x, y, z).addScaledVector(this.dir, dist);
    this.camera.near = Math.max(1, dist * 0.12);
    this.camera.far = dist * 2.6 + 160;
    this.camera.lookAt(x, y, z);
    this.camera.setViewOffset(this.vp.x, this.vp.y, -ox * this.vp.x, -oy * this.vp.y, this.vp.x, this.vp.y);
    const f = this.scene.fog as Fog;
    // On the first view the far blocks step back, so the report stand is the centre of the picture.
    const first = Math.max(0, 1 - stop * 2.5);
    f.near = dist * (1.12 - 0.2 * first) + 6;
    f.far = dist * (1.75 - 0.2 * first) + 75;
    for (const m of [this.flowBlue, this.flowAmber]) {
      m.uniforms.fogNear.value = f.near;
      m.uniforms.fogFar.value = f.far;
    }
    this.uTime.value = time;
    this.shade(stop);
    const ramp = Math.min(1, Math.max(0, (stop - 0.06) / 0.24));
    const out = 1 - Math.min(1, Math.max(0, (stop - 4.4) / 0.5));
    this.fade.uniforms.uAmt.value = wide ? ramp * ramp * (3 - 2 * ramp) * out * out * (3 - 2 * out) : 0;
    // At the merchandising stop the fade ends just before the source files, wherever this window's shape puts them.
    const w3 = Math.max(0, 1 - Math.abs(stop - 3) / 0.6);
    const edge = 0.695 - 0.515 / Math.max(1.5, this.vp.x / this.vp.y);
    this.fade.uniforms.uE.value.set(0.27 + (edge - 0.09 - 0.27) * w3, 0.47 + (edge - 0.47) * w3);
    this.fade.uniforms.uW.value = this.renderer.domElement.width;
    const near = Math.max(0, 1 - Math.abs(stop - 2) / 0.62);
    const show = Math.max(near * near * (3 - 2 * near), first * 0.5);
    this.arcs.uniforms.uShow.value = show;
    // The parcels step back while the report lines are drawn.
    this.flowBlue.uniforms.uC.value.set(PAL[this.theme].pBlue).lerp(this.quiet.set(PAL[this.theme].road), (show - first * 0.5) * 0.8);
    if (Math.abs(stop - 1) < 0.95) this.moveCards(time);
  }
  // The words stand on the left on wide screens: the model fades into the page there, dithered so no bands show.
  private fade = new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uC: { value: new Color() }, uW: { value: 1 }, uE: { value: new Vector2(0.27, 0.47) }, uAmt: { value: 0 } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
    fragmentShader: `uniform vec3 uC; uniform vec2 uE; uniform float uW, uAmt;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ float x = gl_FragCoord.x / uW; float a = uAmt * (1.0 - smoothstep(uE.x, uE.y, x)); a += (h(gl_FragCoord.xy) - 0.5) * 0.05 * step(0.004, a) * step(a, 0.996);
        if (a < 0.004) discard; gl_FragColor = vec4(uC, clamp(a, 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
  });
  // After the graphics memory was lost and given back: draw the shadows again.
  again() {
    this.zone = -1;
    this.renderer.shadowMap.needsUpdate = true;
  }
  draw() {
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    this.renderer.dispose();
  }
}
