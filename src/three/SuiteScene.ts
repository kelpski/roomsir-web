import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BRAND } from '../config/brand';

/**
 * "From Suitcase to Suite" — Roomsir's signature scroll sequence.
 *
 * Everything on screen is a pure function of the journey progress `p` (0–1):
 *   0.00 suitcase on a stone plinth in an ivory arcade
 *   0.05 the suitcase opens, products rise out of it
 *   0.17 the arcade sinks; a miniature city rises; a pin marks the hotel
 *   0.30 products float in a calm arc (discovery)
 *   0.41 a phone emerges; products fly into its screen (marketplace)
 *   0.51 dates are selected on the phone; booking confirmed
 *   0.61 a route draws from a local vendor to the hotel; a parcel travels it
 *   0.71 the city recedes; a hotel room assembles; products take their places
 *   0.85 the room comes alive (warm lamp light)
 *   0.93 the scene dissolves into deep teal for the app section that follows
 * Scrolling backwards replays it exactly in reverse.
 */

// ------------------------------------------------------------------ helpers
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const e = (p: number, a: number, b: number) => ease(seg(p, a, b));
const bounce = (t: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Mat = THREE.Material;
function std(color: string, roughness = 0.8, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
function rbox(w: number, h: number, d: number, r: number, mat: Mat, base = false) {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
  if (base) g.translate(0, h / 2, 0); // origin at the bottom face
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function cyl(rt: number, rb: number, h: number, mat: Mat, seg = 32, base = false) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  if (base) g.translate(0, h / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0): T {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}

// ------------------------------------------------------------- the scene
export interface SuiteOptions {
  tier: 'high' | 'low';
  reducedMotion: boolean;
  portrait: () => boolean;
  /** Fraction of the width reserved for text on wide screens (scene shifts right). */
  textSide: () => number;
}

interface Product {
  obj: THREE.Group;
  inside: THREE.Vector3;
  arc: THREE.Vector3;
  float: THREE.Vector3;
  discover: THREE.Vector3;
  slot: THREE.Vector3;
  slotRot: number;
  baseRot: number;
}

interface Piece {
  obj: THREE.Object3D;
  delay: number;
}

export class SuiteScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  private target = 0;
  private p = 0;
  private time = 0;
  private last = performance.now();
  private raf = 0;
  private running = false;
  private dpr: number;
  private frames: number[] = [];

  private M = {
    ivory: std(BRAND.ivory, 0.95),
    wall: std('#EFEAE0', 0.95),
    sand: std(BRAND.sand, 0.85),
    stone: std('#CDB99C', 0.9),
    stoneLight: std('#E4D8C6', 0.9),
    teal: std(BRAND.teal, 0.5),
    tealSoft: std('#2A5C57', 0.7),
    mint: std(BRAND.mint, 0.45),
    charcoal: std(BRAND.charcoal, 0.45),
    leather: std('#A9895F', 0.6),
    metal: std('#C9CCCA', 0.32, 0.85),
    white: std('#FBFAF6', 0.55),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#DCEDE8',
      roughness: 0.18,
      metalness: 0,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1,
    }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#0E2523', roughness: 0.05, clearcoat: 1 }),
    route: new THREE.MeshStandardMaterial({ color: BRAND.mint, emissive: BRAND.mint, emissiveIntensity: 0.35, roughness: 0.4 }),
    shade: new THREE.MeshStandardMaterial({ color: '#F4E9D6', emissive: '#FFC98A', emissiveIntensity: 0, roughness: 0.9 }),
  };

  private floorMat = std(BRAND.ivory, 1);
  private bg = new THREE.Color(BRAND.ivory);
  private ivoryC = new THREE.Color(BRAND.ivory);
  private tealC = new THREE.Color(BRAND.teal);

  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private lamp!: THREE.PointLight;

  private arcade = new THREE.Group();
  private lid = new THREE.Group();
  private city = new THREE.Group();
  private platform!: THREE.Mesh;
  private blocks: { obj: THREE.Object3D; d: number }[] = [];
  private pin = new THREE.Group();
  private ring!: THREE.Mesh;
  private hotelTop = V(0.6, 1.72, -0.6);
  private vendorTop = V(-1.2, 0.86, 1.2);
  private routeCurve!: THREE.CatmullRomCurve3;
  private route!: THREE.Mesh;
  private routeCount = 0;
  private parcel = new THREE.Group();
  private phone = new THREE.Group();
  private screenCanvas = document.createElement('canvas');
  private screenTex!: THREE.CanvasTexture;
  private screenKey = '';
  private room = new THREE.Group();
  private pieces: Piece[] = [];
  private products: Product[] = [];
  private phoneHome = V(0, 2.0, 1.0);

  constructor(canvas: HTMLCanvasElement, private opts: SuiteOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.dpr = Math.min(window.devicePixelRatio || 1, opts.tier === 'high' ? 2 : 1.5);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    this.scene.background = this.bg;
    this.scene.fog = new THREE.Fog(this.bg.getHex(), 18, 42);

    this.buildLights();
    this.buildFloor();
    this.buildArcade();
    this.buildCity();
    this.buildRoute();
    this.buildPhone();
    this.buildRoom();
    this.buildProducts();

    this.resize();
    window.addEventListener('resize', this.resize);
  }

  /* ------------------------------------------------------------ building */

  private buildLights() {
    this.hemi = new THREE.HemisphereLight('#FFFFFF', BRAND.sand, 1.1);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#FFF4E2', 2.4);
    this.sun.position.set(4.5, 8, 3.5);
    this.sun.castShadow = true;
    const s = this.sun.shadow;
    s.mapSize.set(this.opts.tier === 'high' ? 2048 : 1024, this.opts.tier === 'high' ? 2048 : 1024);
    s.camera.left = -6;
    s.camera.right = 6;
    s.camera.top = 6;
    s.camera.bottom = -6;
    s.camera.near = 1;
    s.camera.far = 24;
    s.bias = -0.0004;
    s.normalBias = 0.02;
    s.radius = 5;
    this.scene.add(this.sun, this.sun.target);
    this.lamp = new THREE.PointLight('#FFC98A', 0, 5, 1.6);
    this.lamp.position.set(-1.7, 1.55, -1.7);
    this.scene.add(this.lamp);
  }

  private buildFloor() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  /** Ivory arcade: arched wall, a sand niche, stone plinth and the suitcase. */
  private buildArcade() {
    const M = this.M;
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-4.5, 0).lineTo(4.5, 0).lineTo(4.5, 4.4).lineTo(-4.5, 4.4).lineTo(-4.5, 0);
    for (const cx of [-2.4, 0, 2.4]) {
      const hole = new THREE.Path();
      const w = cx === 0 ? 0.95 : 0.7;
      const base = cx === 0 ? 0.0 : 0.9;
      const spring = cx === 0 ? 2.5 : 2.7;
      hole.moveTo(cx - w, base).lineTo(cx + w, base).lineTo(cx + w, spring);
      hole.absarc(cx, spring, w, 0, Math.PI, false);
      hole.lineTo(cx - w, base);
      wallShape.holes.push(hole);
    }
    const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.3, bevelEnabled: false }), M.wall);
    wall.castShadow = wall.receiveShadow = true;
    wall.position.set(0, 0, -2.9);
    // niche behind the central arch: warm sand, lit from the side
    const niche = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.4), M.sand);
    niche.position.set(0, 2.2, -3.6);
    niche.receiveShadow = true;
    // a low teal bench and a stone sphere add scale and colour
    const bench = rbox(1.3, 0.32, 0.5, 0.06, M.teal, true);
    at(bench, 2.3, 0, -1.6, -0.25);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 32), M.stoneLight);
    orb.castShadow = true;
    orb.position.set(-2.2, 0.32, -1.3);
    const plinth = rbox(2.1, 0.5, 1.5, 0.05, M.stone, true);

    // suitcase: teal hard shell lying on the plinth, hinged at the back
    const suit = new THREE.Group();
    suit.position.set(0, 0.5, 0);
    const base = rbox(1.32, 0.26, 0.88, 0.08, M.teal, true);
    const lining = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.76), M.sand);
    lining.position.y = 0.25;
    lining.receiveShadow = true;
    const seam = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.014, 0.9), M.mint);
    seam.position.y = 0.262;
    this.lid.position.set(0, 0.27, -0.44);
    const lidShell = rbox(1.32, 0.22, 0.88, 0.08, M.teal);
    lidShell.position.set(0, 0.11, 0.44);
    const lidLining = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.76), M.sand);
    lidLining.position.set(0, 0.012, 0.44);
    const ribs = [-0.3, 0, 0.3].map((x) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.8), M.tealSoft);
      r.position.set(x, 0.222, 0.44);
      return r;
    });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.024, 10, 28, Math.PI), M.leather);
    handle.position.set(0, 0.11, 0.9);
    handle.rotation.x = Math.PI / 2;
    handle.castShadow = true;
    const tag = rbox(0.16, 0.1, 0.02, 0.01, M.mint);
    tag.position.set(0.42, 0.05, 0.9);
    this.lid.add(lidShell, lidLining, ...ribs, handle, tag);
    suit.add(base, lining, seam, this.lid);
    suit.rotation.y = -0.35;
    plinth.rotation.y = -0.35;

    this.arcade.add(wall, niche, bench, orb, plinth, suit);
    this.scene.add(this.arcade);
  }

  /** Miniature architectural city on a round stone platform. */
  private buildCity() {
    const M = this.M;
    this.platform = cyl(3.1, 3.2, 0.3, M.stoneLight, 96, true);
    this.city.add(this.platform);
    const rand = rng(7);
    const blockMats = [M.ivory, M.white, M.sand, M.stoneLight];
    for (let i = -5; i <= 5; i++) {
      for (let j = -5; j <= 5; j++) {
        const x = i * 0.56;
        const z = j * 0.56;
        const d = Math.hypot(x, z);
        if (d > 2.7 || d < 0.45) continue;
        const hotel = Math.abs(x - 0.56) < 0.01 && Math.abs(z + 0.56) < 0.01;
        const vendor = Math.abs(x + 1.12) < 0.01 && Math.abs(z - 1.12) < 0.01;
        if (rand() < 0.18 && !hotel && !vendor) continue; // little squares / parks
        let h = 0.18 + rand() * 0.75 * (1 - d / 3.2);
        let mat: Mat = blockMats[Math.floor(rand() * blockMats.length)];
        if (rand() < 0.08) mat = M.tealSoft;
        const g = new THREE.Group();
        if (hotel) {
          h = 1.42;
          const tower = rbox(0.42, h, 0.42, 0.03, M.teal, true);
          const cap = rbox(0.46, 0.06, 0.46, 0.02, M.mint, true);
          cap.position.y = h;
          // window bands
          for (let k = 0; k < 6; k++) {
            const band = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.025, 0.43), M.sand);
            band.position.y = 0.25 + k * 0.2;
            g.add(band);
          }
          g.add(tower, cap);
          this.hotelTop.set(x, 0.3 + h + 0.06, z);
        } else if (vendor) {
          h = 0.5;
          const shop = rbox(0.44, h, 0.44, 0.03, M.white, true);
          const awning = rbox(0.5, 0.05, 0.2, 0.02, M.mint, true);
          awning.position.set(0, h * 0.62, 0.26);
          g.add(shop, awning);
          this.vendorTop.set(x, 0.3 + h + 0.05, z);
        } else {
          g.add(rbox(0.44, h, 0.44, 0.03, mat, true));
          if (rand() < 0.25) {
            const tree = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), M.mint);
            tree.position.set(0.3, 0.09, 0.3);
            tree.castShadow = true;
            g.add(tree);
          }
        }
        g.position.set(x, 0.3, z);
        this.city.add(g);
        this.blocks.push({ obj: g, d: d / 2.7 });
      }
    }

    // destination pin + pulse ring on the hotel
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), M.teal);
    head.position.y = 0.42;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 32), M.teal);
    tip.rotation.x = Math.PI;
    tip.position.y = 0.2;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), M.mint);
    dot.position.set(0, 0.42, 0.11);
    head.castShadow = tip.castShadow = true;
    this.pin.add(head, tip, dot);
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.32, 48),
      new THREE.MeshBasicMaterial({ color: BRAND.mint, transparent: true, side: THREE.DoubleSide }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.city.add(this.pin, this.ring);
    this.scene.add(this.city);
  }

  private buildRoute() {
    const a = this.vendorTop;
    const b = this.hotelTop;
    this.routeCurve = new THREE.CatmullRomCurve3([
      a.clone(),
      V(a.x + 0.2, a.y + 0.7, a.z - 0.2),
      V(-0.2, 2.0, 0.4),
      V(b.x - 0.1, b.y + 0.7, b.z + 0.2),
      b.clone(),
    ]);
    const geo = new THREE.TubeGeometry(this.routeCurve, 160, 0.028, 8, false);
    this.routeCount = geo.index!.count;
    this.route = new THREE.Mesh(geo, this.M.route);
    this.route.castShadow = true;
    const box = rbox(0.24, 0.17, 0.24, 0.03, this.M.sand);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.04, 0.245), this.M.teal);
    this.parcel.add(box, band);
    this.scene.add(this.route, this.parcel);
  }

  private buildPhone() {
    const M = this.M;
    const body = rbox(0.82, 1.66, 0.09, 0.1, M.charcoal);
    const rim = rbox(0.84, 1.68, 0.07, 0.11, M.metal);
    this.screenCanvas.width = 540;
    this.screenCanvas.height = 1120;
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.anisotropy = 4;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.54), new THREE.MeshBasicMaterial({ map: this.screenTex, toneMapped: false }));
    screen.position.z = 0.047;
    const cam = cyl(0.05, 0.05, 0.02, M.lens, 24);
    cam.rotation.x = Math.PI / 2;
    cam.position.set(-0.24, 0.62, -0.05);
    this.phone.add(rim, body, screen, cam);
    this.scene.add(this.phone);
    this.drawScreen('grid');
  }

  /** Hotel room assembled from architectural pieces (origins at their bases). */
  private buildRoom() {
    const M = this.M;
    const add = (obj: THREE.Object3D, delay: number) => {
      this.room.add(obj);
      this.pieces.push({ obj, delay });
      return obj;
    };
    add(rbox(4.4, 0.1, 4.4, 0.03, M.stoneLight, true), 0);
    const backWall = new THREE.Group();
    const bw = rbox(4.4, 2.6, 0.14, 0.02, M.wall, true);
    const win = rbox(1.3, 1.25, 0.03, 0.02, M.glass);
    win.castShadow = false;
    win.position.set(1.05, 1.65, 0.08);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.05), M.teal);
    frame.position.set(1.05, 1.01, 0.09);
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.25, 0.05), M.teal);
    mull.position.set(1.05, 1.65, 0.09);
    backWall.add(bw, win, frame, mull);
    add(at(backWall, 0, 0.1, -2.2), 0.08);
    const leftWall = new THREE.Group();
    leftWall.add(rbox(0.14, 2.6, 4.4, 0.02, M.wall, true));
    const tv = rbox(0.05, 0.62, 1.1, 0.02, M.charcoal);
    tv.position.set(0.1, 1.5, 0.1);
    leftWall.add(tv);
    add(at(leftWall, -2.2, 0.1, 0), 0.14);
    // rug
    const rug = cyl(1.05, 1.05, 0.02, M.sand, 64, true);
    add(at(rug, 0.35, 0.1, 0.85), 0.2);
    // bed
    const bed = new THREE.Group();
    bed.add(rbox(1.55, 0.3, 2.0, 0.05, M.teal, true));
    const mattress = rbox(1.5, 0.15, 1.92, 0.06, M.white, true);
    mattress.position.y = 0.3;
    const throwB = rbox(1.56, 0.04, 0.6, 0.02, M.sand, true);
    throwB.position.set(0, 0.44, 0.55);
    const head = rbox(1.7, 1.0, 0.1, 0.04, M.tealSoft, true);
    head.position.set(0, 0, -1.02);
    const pl = rbox(0.55, 0.14, 0.32, 0.07, M.ivory, true);
    pl.position.set(-0.36, 0.45, -0.72);
    const pr = pl.clone();
    pr.position.x = 0.36;
    bed.add(mattress, throwB, head, pl, pr);
    add(at(bed, -0.55, 0.1, -1.1), 0.28);
    // nightstand
    add(at(rbox(0.42, 0.5, 0.4, 0.03, M.sand, true), 0.5, 0.1, -1.9), 0.34);
    // tv console
    add(at(rbox(0.45, 0.45, 1.6, 0.03, M.sand, true), -1.88, 0.1, 0.1), 0.38);
    // desk + chair
    const desk = new THREE.Group();
    desk.add(at(rbox(1.0, 0.05, 0.55, 0.02, M.sand, true), 0, 0.72, 0));
    for (const [x, z] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) desk.add(at(cyl(0.02, 0.02, 0.72, M.charcoal, 12, true), x, 0, z));
    add(at(desk, 1.45, 0.1, -1.8), 0.44);
    const chair = new THREE.Group();
    chair.add(rbox(0.46, 0.08, 0.46, 0.04, M.teal, true));
    chair.children[0].position.y = 0.44;
    chair.add(at(rbox(0.46, 0.45, 0.06, 0.03, M.teal, true), 0, 0.5, 0.22));
    chair.add(at(cyl(0.025, 0.025, 0.44, M.charcoal, 12, true), 0, 0, 0));
    add(at(chair, 1.45, 0.1, -1.2, Math.PI), 0.5);
    // armchair
    const arm = new THREE.Group();
    arm.add(rbox(0.9, 0.42, 0.85, 0.12, M.teal, true));
    arm.add(at(rbox(0.9, 0.5, 0.18, 0.08, M.teal, true), 0, 0.4, -0.34));
    arm.add(at(rbox(0.7, 0.1, 0.62, 0.05, M.ivory, true), 0, 0.42, 0.05));
    add(at(arm, 1.45, 0.1, 1.15, -2.3), 0.56);
    // floor lamp
    const lamp = new THREE.Group();
    lamp.add(cyl(0.16, 0.18, 0.03, M.charcoal, 32, true));
    lamp.add(cyl(0.015, 0.015, 1.3, M.metal, 12, true));
    const shade = cyl(0.17, 0.22, 0.3, this.M.shade, 32, true);
    shade.position.y = 1.3;
    shade.castShadow = false;
    lamp.add(shade);
    add(at(lamp, -1.7, 0.1, -1.7), 0.62);
    this.scene.add(this.room);
  }

  /** Stylised rental products, each built around its own origin. */
  private buildProducts() {
    const M = this.M;
    const mk = (...objs: THREE.Object3D[]) => {
      const g = new THREE.Group();
      g.add(...objs);
      return g;
    };
    const camera = mk(
      rbox(0.36, 0.22, 0.14, 0.03, M.charcoal),
      at(rbox(0.1, 0.05, 0.1, 0.01, M.metal), -0.1, 0.13, 0),
      (() => {
        const l = cyl(0.075, 0.08, 0.13, M.charcoal, 32);
        l.rotation.x = Math.PI / 2;
        l.position.set(0.03, 0, 0.12);
        const g = cyl(0.06, 0.06, 0.01, M.lens, 32);
        g.rotation.x = Math.PI / 2;
        g.position.set(0.03, 0, 0.19);
        return mk(l, g);
      })(),
    );
    const controller = (() => {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 8, 24), M.white);
      body.rotation.z = Math.PI / 2;
      body.scale.set(1, 1, 0.55);
      body.castShadow = true;
      const s1 = cyl(0.025, 0.025, 0.03, M.charcoal, 16);
      s1.position.set(-0.07, 0.04, 0);
      const s2 = s1.clone();
      s2.position.x = 0.07;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), M.mint);
      b.position.set(0.12, 0.035, 0.02);
      return mk(body, s1, s2, b);
    })();
    const headphones = (() => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 10, 32, Math.PI), M.charcoal);
      band.castShadow = true;
      const cupL = cyl(0.07, 0.07, 0.06, M.sand, 32);
      cupL.rotation.z = Math.PI / 2;
      cupL.position.set(-0.15, -0.02, 0);
      const cupR = cupL.clone();
      cupR.position.x = 0.15;
      return mk(band, cupL, cupR);
    })();
    const dumbbell = (() => {
      const bar = cyl(0.018, 0.018, 0.34, M.metal, 16);
      bar.rotation.z = Math.PI / 2;
      const w1 = cyl(0.07, 0.07, 0.07, M.teal, 6);
      w1.rotation.z = Math.PI / 2;
      w1.position.x = -0.13;
      const w2 = w1.clone();
      w2.position.x = 0.13;
      return mk(bar, w1, w2);
    })();
    const laptop = (() => {
      const base = rbox(0.42, 0.02, 0.3, 0.01, M.metal);
      const hinge = new THREE.Group();
      hinge.position.set(0, 0.01, -0.15);
      const lidL = rbox(0.42, 0.29, 0.015, 0.01, M.metal);
      lidL.position.set(0, 0.145, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.25), M.tealSoft);
      scr.position.set(0, 0.145, 0.009);
      hinge.add(lidL, scr);
      hinge.rotation.x = -0.25;
      return mk(base, hinge);
    })();
    const speaker = mk(cyl(0.09, 0.09, 0.26, M.sand, 32), at(cyl(0.092, 0.092, 0.03, M.teal, 32), 0, 0.1, 0));
    const adapter = mk(
      rbox(0.16, 0.16, 0.12, 0.03, M.white),
      at(rbox(0.02, 0.07, 0.02, 0.005, M.metal), -0.04, 0.1, 0),
      at(rbox(0.02, 0.07, 0.02, 0.005, M.metal), 0.04, 0.1, 0),
    );

    // [object, slot in room, slot rotation, lift above surface]
    const defs: [THREE.Group, THREE.Vector3, number][] = [
      [camera, V(1.25, 0.98, -1.78), -0.4],
      [controller, V(-1.85, 0.62, 0.45), 1.2],
      [headphones, V(-0.35, 0.75, -0.55), 0.3],
      [dumbbell, V(0.55, 0.18, -0.95), 0.5],
      [laptop, V(1.68, 0.88, -1.78), -0.2],
      [speaker, V(0.5, 0.74, -1.9), 0],
      [adapter, V(-1.85, 0.64, -0.35), 0.9],
    ];
    const n = defs.length;
    defs.forEach(([obj, slot, slotRot], i) => {
      const t = i / (n - 1); // 0..1
      const a = -Math.PI * 0.85 + t * Math.PI * 0.7; // arc behind/above suitcase
      const inside = V(-0.42 + (i % 4) * 0.28, 0.82, -0.18 + Math.floor(i / 4) * 0.34).applyAxisAngle(V(0, 1, 0), -0.35);
      const arc = V(Math.cos(a) * 1.35, 1.55 + Math.sin(t * Math.PI) * 0.55, 0.3 + Math.sin(a) * 0.55);
      const fa = t * Math.PI * 2;
      const float = V(Math.cos(fa) * 2.4, 2.7 + (i % 2) * 0.45, Math.sin(fa) * 2.4);
      const discover = V(-1.65 + t * 3.3, 1.9 + Math.sin(t * Math.PI) * 0.35, 1.2 - Math.sin(t * Math.PI) * 0.3);
      obj.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true;
        }
      });
      this.scene.add(obj);
      this.products.push({ obj, inside, arc, float, discover, slot, slotRot, baseRot: i * 0.9 });
    });
  }

  /* --------------------------------------------------------- phone screen */

  private drawScreen(key: string) {
    if (key === this.screenKey) return;
    this.screenKey = key;
    const c = this.screenCanvas.getContext('2d')!;
    const W = this.screenCanvas.width;
    const H = this.screenCanvas.height;
    const serif = '"Fraunces Variable", Georgia, serif';
    const sans = '"Manrope Variable", system-ui, sans-serif';
    c.fillStyle = BRAND.ivory;
    c.fillRect(0, 0, W, H);
    // status bar + header
    c.fillStyle = BRAND.charcoal;
    c.font = `600 22px ${sans}`;
    c.fillText('9:41', 36, 50);
    c.fillStyle = BRAND.teal;
    c.font = `600 46px ${serif}`;
    c.fillText('roomsir', 36, 128);
    const pill = (x: number, y: number, w: number, h: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(x, y, w, h, Math.min(h / 2, 28));
      c.fill();
    };
    pill(36, 158, W - 72, 64, '#ECE6DA');
    c.fillStyle = '#4A5654';
    c.font = `600 24px ${sans}`;
    c.fillText('City-centre hotel · 4 nights', 64, 199);

    if (key === 'grid') {
      c.fillStyle = BRAND.charcoal;
      c.font = `600 34px ${serif}`;
      c.fillText('Available near you', 36, 290);
      const names = ['Camera', 'Console', 'Headphones', 'Fitness', 'Laptop', 'Speaker'];
      names.forEach((n, i) => {
        const x = 36 + (i % 2) * 240;
        const y = 320 + Math.floor(i / 2) * 250;
        pill(x, y, 228, 230, i % 3 === 0 ? '#E3EFEB' : '#EFE7DA');
        c.fillStyle = i % 2 ? BRAND.teal : '#2A5C57';
        c.beginPath();
        c.arc(x + 114, y + 92, 46, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = BRAND.charcoal;
        c.font = `700 24px ${sans}`;
        c.fillText(n, x + 22, y + 190);
      });
    } else if (key.startsWith('cal')) {
      const k = Number(key.slice(4));
      c.fillStyle = BRAND.charcoal;
      c.font = `600 34px ${serif}`;
      c.fillText('Select rental dates', 36, 290);
      const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      c.font = `600 20px ${sans}`;
      days.forEach((d, i) => {
        c.fillStyle = '#7A8583';
        c.fillText(d, 52 + i * 66, 345);
      });
      for (let d = 1; d <= 30; d++) {
        const idx = d + 1;
        const x = 36 + (idx % 7) * 66;
        const y = 370 + Math.floor(idx / 7) * 66;
        const sel = d >= 12 && d < 12 + k;
        if (sel) pill(x, y, 58, 52, BRAND.teal);
        c.fillStyle = sel ? BRAND.ivory : BRAND.charcoal;
        c.font = `${sel ? 700 : 500} 22px ${sans}`;
        c.fillText(String(d), x + (d < 10 ? 22 : 16), y + 34);
      }
      pill(36, 740, W - 72, 210, '#EFE7DA');
      c.fillStyle = '#4A5654';
      c.font = `600 22px ${sans}`;
      c.fillText(`${k} day${k === 1 ? '' : 's'} selected`, 64, 790);
      c.fillText('Example — fees shown before you book', 64, 830);
      c.fillStyle = BRAND.charcoal;
      c.font = `700 40px ${sans}`;
      c.fillText(k ? `€${k * 9 + 5}` : '—', 64, 905);
      pill(36, 980, W - 72, 80, k === 4 ? BRAND.teal : '#B9C4C1');
      c.fillStyle = BRAND.ivory;
      c.font = `700 26px ${sans}`;
      c.fillText('Book securely', W / 2 - 82, 1029);
    } else {
      c.fillStyle = BRAND.mint;
      c.beginPath();
      c.arc(W / 2, 460, 110, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = BRAND.teal;
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(W / 2 - 48, 462);
      c.lineTo(W / 2 - 10, 500);
      c.lineTo(W / 2 + 54, 424);
      c.stroke();
      c.fillStyle = BRAND.charcoal;
      c.font = `600 44px ${serif}`;
      c.textAlign = 'center';
      c.fillText('Booking confirmed', W / 2, 660);
      c.fillStyle = '#4A5654';
      c.font = `600 24px ${sans}`;
      c.fillText('Delivering to your room', W / 2, 710);
      c.textAlign = 'start';
    }
    this.screenTex.needsUpdate = true;
  }

  /* ------------------------------------------------------------- update */

  private place(p: number) {
    const t = this.opts.reducedMotion ? 0 : this.time;

    // 1 · arcade + suitcase
    const open = e(p, 0.05, 0.13);
    this.lid.rotation.x = -open * 1.95;
    const sink = e(p, 0.17, 0.25);
    this.arcade.position.y = -sink * 4.8;
    this.arcade.visible = sink < 1;

    // 2 · city
    const rise = e(p, 0.17, 0.26);
    const fall = e(p, 0.72, 0.79);
    const cityOn = rise * (1 - fall);
    this.city.visible = cityOn > 0.001;
    this.platform.scale.set(0.25 + 0.75 * cityOn, Math.max(0.001, cityOn), 0.25 + 0.75 * cityOn);
    for (const b of this.blocks) {
      const up = e(p, 0.19 + b.d * 0.06, 0.25 + b.d * 0.06) * (1 - e(p, 0.71 + (1 - b.d) * 0.03, 0.75 + (1 - b.d) * 0.03));
      b.obj.scale.set(1, Math.max(0.001, up), 1);
      b.obj.visible = up > 0.002;
    }
    const drop = bounce(seg(p, 0.245, 0.29));
    this.pin.visible = p > 0.245 && fall < 1;
    this.pin.position.set(this.hotelTop.x, this.hotelTop.y + (1 - drop) * 2.4, this.hotelTop.z);
    this.pin.scale.setScalar(1 - fall);
    const pulse = p > 0.28 ? ((t * 0.6) % 1) : 0;
    this.ring.visible = p > 0.28 && fall < 1;
    this.ring.position.set(this.hotelTop.x, this.hotelTop.y + 0.01, this.hotelTop.z);
    this.ring.scale.setScalar(1 + pulse * 1.6);
    (this.ring.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.9 * (1 - fall);

    // 3–5 · phone
    const pr = e(p, 0.41, 0.47);
    const away = e(p, 0.605, 0.655);
    const gone = e(p, 0.67, 0.71);
    this.phone.visible = pr > 0.001 && gone < 1;
    const home = this.phoneHome;
    this.phone.position.set(
      THREE.MathUtils.lerp(home.x, -2.3, away),
      THREE.MathUtils.lerp(-1.4, home.y, pr) + away * 0.7,
      THREE.MathUtils.lerp(home.z, 0.4, away),
    );
    this.phone.rotation.set(0, (1 - pr) * -0.9 + away * 0.5 + Math.sin(t * 0.6) * 0.03 * pr, 0);
    this.phone.scale.setScalar(Math.max(0.001, (1 - away * 0.4) * (1 - gone)));
    if (p < 0.505) this.drawScreen('grid');
    else if (p < 0.585) this.drawScreen(`cal-${Math.min(4, Math.floor(e(p, 0.515, 0.575) * 4.999))}`);
    else this.drawScreen('booked');

    // 6 · route + parcel
    const draw = e(p, 0.625, 0.675);
    this.route.visible = draw > 0 && fall < 1;
    this.route.geometry.setDrawRange(0, Math.floor((draw * this.routeCount) / 3) * 3);
    this.route.scale.setScalar(1);
    const travel = e(p, 0.665, 0.71);
    this.parcel.visible = p > 0.66 && fall < 0.95;
    const pt = this.routeCurve.getPointAt(travel);
    this.parcel.position.set(pt.x, pt.y + 0.12, pt.z);
    this.parcel.rotation.y = travel * 3;
    this.parcel.scale.setScalar(1 - fall);

    // 7 · room assembles
    this.room.visible = p > 0.72;
    for (const piece of this.pieces) {
      const b = e(p, 0.73 + piece.delay * 0.075, 0.765 + piece.delay * 0.075);
      piece.obj.scale.set(1, Math.max(0.001, b), 1);
      piece.obj.visible = b > 0.002;
    }

    // products
    const n = this.products.length;
    this.products.forEach((pd, i) => {
      const st = (i / n) * 0.035;
      const o = pd.obj;
      if (p < 0.5) {
        const u1 = e(p, 0.085 + st, 0.17 + st);
        const u2 = e(p, 0.19 + st * 0.5, 0.27 + st * 0.5);
        const u3 = e(p, 0.3 + st * 0.5, 0.37 + st * 0.5);
        const u4 = e(p, 0.43 + st, 0.485 + st);
        const v = pd.inside.clone().lerp(pd.arc, u1).lerp(pd.float, u2).lerp(pd.discover, u3);
        const screen = V(home.x, home.y + 0.1, home.z + 0.06);
        v.lerp(screen, u4);
        const floating = u1 * (1 - u4);
        v.y += Math.sin(t * 1.1 + i) * 0.05 * floating;
        o.position.copy(v);
        o.rotation.set(Math.sin(t * 0.7 + i) * 0.08 * floating, pd.baseRot * (1 - u3) + u1 * 0.5 + t * 0.25 * floating * (1 - u3), 0);
        const s = (0.55 + 0.45 * u1 + 0.35 * u3 * (1 - u4)) * (1 - u4);
        o.scale.setScalar(Math.max(0.001, s));
        o.visible = open > 0.05 && s > 0.002;
      } else {
        const u5 = e(p, 0.775 + st * 1.4, 0.835 + st * 1.4);
        const entry = V(2.6, 2.4, 2.6);
        const v = entry.clone().lerp(pd.slot, u5);
        v.y += Math.sin(u5 * Math.PI) * 0.8;
        o.position.copy(v);
        o.rotation.set(0, THREE.MathUtils.lerp(pd.baseRot + 2, pd.slotRot, u5), 0);
        o.scale.setScalar(Math.max(0.001, u5));
        o.visible = u5 > 0.002;
      }
    });

    // 8 · lighting comes alive
    const live = e(p, 0.85, 0.89);
    this.lamp.intensity = live * 6;
    (this.M.shade as THREE.MeshStandardMaterial).emissiveIntensity = live * 1.4;
    this.sun.color.setRGB(1, 0.96 - live * 0.05, 0.89 - live * 0.1);

    // 9 · dissolve to teal
    const teal = e(p, 0.925, 0.965);
    this.bg.copy(this.ivoryC).lerp(this.tealC, teal);
    this.floorMat.color.copy(this.bg);
    (this.scene.fog as THREE.Fog).color.copy(this.bg);
    this.hemi.intensity = 1.1 - teal * 0.4;

    this.placeCamera(p);
  }

  private keys: [number, [number, number, number], [number, number, number]][] = [
    [0.0, [4.6, 2.9, 6.2], [0, 0.75, -0.2]],
    [0.04, [4.4, 2.8, 6.0], [0, 0.75, -0.2]],
    [0.15, [3.0, 3.2, 5.4], [0, 1.15, 0]],
    [0.27, [8.4, 7.6, 9.6], [0, 0.9, 0]],
    [0.37, [0.0, 4.2, 11.0], [0, 1.65, 0.4]],
    [0.47, [1.1, 2.7, 6.4], [0, 1.95, 1.0]],
    [0.565, [0.35, 2.3, 5.4], [0, 2.0, 1.0]],
    [0.69, [6.0, 8.6, 7.6], [-0.2, 0.7, 0.1]],
    [0.82, [7.4, 6.0, 7.4], [0, 0.6, -0.3]],
    [0.9, [5.2, 3.2, 6.4], [-0.3, 0.8, -0.6]],
    [0.975, [10, 9.5, 12], [0, 0.6, 0]],
    [1.0, [10.5, 10, 12.5], [0, 0.6, 0]],
  ];
  private camPos = V(0, 0, 0);
  private camTgt = V(0, 0, 0);

  private placeCamera(p: number) {
    const k = this.keys;
    let i = 0;
    while (i < k.length - 2 && p > k[i + 1][0]) i++;
    const [p0, a0, t0] = k[i];
    const [p1, a1, t1] = k[i + 1];
    const u = ease(seg(p, p0, p1));
    this.camPos.set(...a0).lerp(V(...a1), u);
    this.camTgt.set(...t0).lerp(V(...t1), u);
    // gentle drift during the experience stage
    if (!this.opts.reducedMotion && p > 0.85 && p < 0.95) {
      const a = Math.sin(this.time * 0.15) * 0.25;
      this.camPos.sub(this.camTgt).applyAxisAngle(V(0, 1, 0), a * e(p, 0.85, 0.88)).add(this.camTgt);
    }
    // narrow screens: step back so the composition still fits
    const aspect = this.camera.aspect;
    if (aspect < 1.2) {
      const f = 1 + (1.2 - aspect) * 0.75;
      this.camPos.sub(this.camTgt).multiplyScalar(f).add(this.camTgt);
    }
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTgt);
  }

  /* ----------------------------------------------------------- lifecycle */

  setProgress(p: number) {
    this.target = clamp01(p);
    if (this.opts.reducedMotion) {
      this.p = this.target;
      if (!this.running) this.render();
    }
  }

  private resize = () => {
    const w = this.renderer.domElement.clientWidth || window.innerWidth;
    const h = this.renderer.domElement.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Reserve room for the captions: shift the subject right (wide) or up (portrait).
    if (this.opts.portrait()) {
      this.camera.setViewOffset(w, h * 1.5, 0, h * 0.42, w, h);
    } else {
      const side = this.opts.textSide();
      this.camera.setViewOffset(w * (1 + side), h, 0, 0, w, h);
    }
    this.camera.updateProjectionMatrix();
    if (!this.running) this.render();
  };

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      this.time += dt;
      const k = 1 - Math.exp(-dt * 8);
      this.p += (this.target - this.p) * k;
      if (Math.abs(this.target - this.p) < 1e-5) this.p = this.target;
      this.render();
      this.adapt(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  render() {
    this.place(this.p);
    this.renderer.render(this.scene, this.camera);
  }

  private adapt(dt: number) {
    this.frames.push(dt);
    if (this.frames.length < 90) return;
    const avg = this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
    this.frames.length = 0;
    if (avg > 0.026 && this.dpr > 1) {
      this.dpr = Math.max(1, this.dpr - 0.25);
      this.renderer.setPixelRatio(this.dpr);
      this.resize();
    }
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this.resize);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });
    Object.values(this.M).forEach((m) => m.dispose());
    this.screenTex.dispose();
    this.renderer.dispose();
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
