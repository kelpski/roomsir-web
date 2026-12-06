import * as THREE from 'three';
import { journey } from '../lib/motion';

/**
 * The persistent Roomsir universe: one WebGL canvas behind the whole page.
 *
 * A single glowing pathway (the customer's journey) winds through a field of
 * cyan and amber particles. The camera rides the pathway; its position is a
 * pure function of the scroll position, so scrolling forwards, backwards or
 * jumping with the scrubber always yields the matching camera state.
 *
 * Along the way the path passes: a destination gate, a cluster of network
 * nodes (hotels / vendors / travelers), a delivery stretch with travelling
 * pulses, and finally a closed loop representing returns and reuse.
 */

const CYAN = new THREE.Color('#58e8ff');
const AMBER = new THREE.Color('#ffb547');

// Background tint per chapter — subtle shifts of navy, calmer near the FAQ.
const CHAPTER_TINT: Record<string, string> = {
  arrival: '#03050c',
  problem: '#050813',
  network: '#040a17',
  how: '#050a18',
  room: '#0a0a16',
  explore: '#060b19',
  travelers: '#070a16',
  partners: '#050a16',
  app: '#040914',
  about: '#04070f',
  faq: '#03060c',
  destination: '#050912',
  contact: '#03050b',
};

export interface UniverseOptions {
  tier: 'high' | 'low';
  reducedMotion: boolean;
}

export class Universe {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private curve: THREE.CatmullRomCurve3;
  private last = performance.now();
  private elapsed = 0;
  private raf = 0;
  private running = false;
  private t = 0; // smoothed camera progress along curve
  private pointer = new THREE.Vector2();
  private pointerSmooth = new THREE.Vector2();
  private bg = new THREE.Color(CHAPTER_TINT.arrival);
  private bgTarget = new THREE.Color(CHAPTER_TINT.arrival);
  private frameTimes: number[] = [];
  private dpr: number;
  private lastRender = 0;
  private intro = 0;
  private materials: THREE.ShaderMaterial[] = [];
  private networkMat!: THREE.ShaderMaterial;
  private networkLineMat!: THREE.LineBasicMaterial;
  private loopMat!: THREE.ShaderMaterial;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, private opts: UniverseOptions) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: opts.tier === 'high',
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.dpr = Math.min(window.devicePixelRatio || 1, opts.tier === 'high' ? 1.75 : 1.25);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(this.bg);

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    this.scene.fog = new THREE.FogExp2(this.bg.getHex(), 0.018);

    this.curve = this.buildCurve();
    this.buildPathway();
    this.buildParticles();
    this.buildGates();
    this.buildNetwork();
    this.buildLoop();

    this.intro = opts.reducedMotion ? 1 : 0;
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /* ---------------------------------------------------------------- build */

  private buildCurve() {
    // A long, gently winding route. z goes negative as the journey advances.
    const pts: THREE.Vector3[] = [];
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const k = i / N;
      const z = -k * 330;
      const x = Math.sin(k * Math.PI * 3.1) * 9 + Math.sin(k * 17.0) * 1.5;
      const y = Math.cos(k * Math.PI * 2.3) * 3.2 - k * 2;
      pts.push(new THREE.Vector3(x, y, z));
    }
    // End inside a horizontal loop (returns & reuse).
    const end = pts[pts.length - 1];
    pts.push(new THREE.Vector3(end.x + 2, end.y, end.z - 10));
    return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
  }

  private pathMaterial(width: number, intensity: number) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uHead: { value: 0 },
        uIntensity: { value: intensity },
        uWidth: { value: width },
        uCyan: { value: CYAN },
        uAmber: { value: AMBER },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying float vDepth;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vDepth = -mv.z;
          vNormalV = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uReveal, uHead, uIntensity, uWidth;
        uniform vec3 uCyan, uAmber;
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying float vDepth;
        void main() {
          float along = vUv.x;
          if (along > uReveal) discard;
          // soft edge where the path is still being drawn
          float tip = smoothstep(uReveal, uReveal - 0.012, along);
          float rim = pow(1.0 - abs(dot(vNormalV, vViewDir)), uWidth);
          // travelling pulses (amber every so often)
          float p = fract(along * 38.0 - uTime * 0.35);
          float pulse = smoothstep(0.0, 0.03, p) * smoothstep(0.09, 0.03, p);
          float amberMix = step(0.82, fract(floor(along * 38.0 - uTime * 0.35) * 0.618));
          vec3 col = mix(uCyan, uAmber, pulse * amberMix);
          // brighter close to the camera head, fading far behind
          float behind = smoothstep(uHead - 0.12, uHead, along);
          float a = (0.35 + 0.65 * rim) * uIntensity * tip * (0.35 + 0.65 * behind);
          a += pulse * 0.6 * uIntensity * tip;
          // keep the stretch right under the camera subtle so it never fights the text
          a *= smoothstep(2.5, 14.0, vDepth);
          gl_FragColor = vec4(col * a, a);
        }`,
    });
    this.materials.push(mat);
    return mat;
  }

  private buildPathway() {
    const segs = this.opts.tier === 'high' ? 1400 : 700;
    const core = new THREE.Mesh(new THREE.TubeGeometry(this.curve, segs, 0.035, 6, false), this.pathMaterial(0.6, 0.95));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(this.curve, segs / 2, 0.28, 8, false), this.pathMaterial(2.6, 0.32));
    core.renderOrder = 2;
    glow.renderOrder = 1;
    this.scene.add(core, glow);

    // Two faint companion trails — "other journeys" in the network.
    for (const off of [-1, 1]) {
      const pts = this.curve.getSpacedPoints(160).map((p, i) =>
        p.clone().add(new THREE.Vector3(off * (4 + Math.sin(i * 0.11) * 2), -2.5 + Math.cos(i * 0.07) * 1.2, 0)),
      );
      const c = new THREE.CatmullRomCurve3(pts);
      const m = this.pathMaterial(1.2, 0.18);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(c, 500, 0.02, 4, false), m);
      this.scene.add(mesh);
    }
  }

  private buildParticles() {
    const count = this.opts.tier === 'high' ? 9000 : 3200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const white = new THREE.Color('#dfe9ff');
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const k = Math.random();
      const c = this.curve.getPointAt(Math.min(k, 1));
      const r = 6 + Math.pow(Math.random(), 0.6) * 60;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = c.x + Math.cos(a) * r;
      pos[i * 3 + 1] = c.y + Math.sin(a) * r * 0.6;
      pos[i * 3 + 2] = c.z + (Math.random() - 0.5) * 20;
      const roll = Math.random();
      tmp.copy(roll < 0.62 ? white : roll < 0.9 ? CYAN : AMBER);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: { uTime: { value: 0 }, uPixel: { value: this.dpr }, uIntensity: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float seed;
        uniform float uTime, uPixel;
        varying vec3 vColor;
        varying float vTw;
        void main() {
          vColor = color;
          vec3 p = position;
          p.y += sin(uTime * 0.2 + seed * 40.0) * 0.25;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vTw = 0.55 + 0.45 * sin(uTime * (0.6 + seed * 1.8) + seed * 60.0);
          float size = mix(1.2, 3.6, pow(seed, 3.0));
          gl_PointSize = size * uPixel * (34.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying vec3 vColor;
        varying float vTw;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float a = smoothstep(0.5, 0.0, d);
          a = a * a * vTw * uIntensity;
          gl_FragColor = vec4(vColor * a, a);
        }`,
    });
    this.materials.push(mat);
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    this.scene.add(pts);
  }

  /** Thin glowing rings marking key moments: the destination marker and chapter gates. */
  private buildGates() {
    const stops = [0.075, 0.33, 0.5, 0.64, 0.78];
    for (const [i, s] of stops.entries()) {
      const p = this.curve.getPointAt(s);
      const tan = this.curve.getTangentAt(s);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 2.24, 96),
        new THREE.MeshBasicMaterial({
          color: i === 0 ? AMBER : CYAN,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      ring.position.copy(p);
      ring.lookAt(p.clone().add(tan));
      this.scene.add(ring);
    }
  }

  /** Abstract nodes and links around the "network" stretch of the journey. */
  private buildNetwork() {
    const count = this.opts.tier === 'high' ? 90 : 50;
    const pos: number[] = [];
    const col: number[] = [];
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const s = 0.16 + Math.random() * 0.17;
      const c = this.curve.getPointAt(s);
      const v = new THREE.Vector3(
        c.x + (Math.random() - 0.5) * 26,
        c.y + (Math.random() - 0.5) * 12,
        c.z + (Math.random() - 0.5) * 18,
      );
      nodes.push(v);
      pos.push(v.x, v.y, v.z);
      const cc = Math.random() < 0.35 ? AMBER : CYAN;
      col.push(cc.r, cc.g, cc.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.networkMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: { uTime: { value: 0 }, uPixel: { value: this.dpr }, uIntensity: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPixel;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (7.0 + 2.0 * sin(uTime * 1.5 + position.x)) * uPixel * (30.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.18, 0.0, d);
          float halo = smoothstep(0.5, 0.1, d) * 0.35;
          float a = (core + halo) * uIntensity;
          gl_FragColor = vec4(vColor * a, a);
        }`,
    });
    this.materials.push(this.networkMat);
    const pts = new THREE.Points(g, this.networkMat);
    pts.frustumCulled = false;
    this.scene.add(pts);

    // connect near neighbours
    const lp: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 7.5) lp.push(...nodes[i].toArray(), ...nodes[j].toArray());
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    this.networkLineMat = new THREE.LineBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.scene.add(new THREE.LineSegments(lg, this.networkLineMat));
  }

  /** The closing circle: returns and reuse. */
  private buildLoop() {
    const end = this.curve.getPointAt(1);
    const geo = new THREE.TorusGeometry(7, 0.05, 8, 220);
    this.loopMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 }, uCyan: { value: CYAN }, uAmber: { value: AMBER } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uIntensity;
        uniform vec3 uCyan, uAmber;
        varying vec2 vUv;
        void main() {
          float p = fract(vUv.x - uTime * 0.05);
          float head = smoothstep(0.0, 0.25, p) * smoothstep(0.32, 0.25, p);
          vec3 col = mix(uCyan, uAmber, head);
          float a = (0.45 + head) * uIntensity;
          gl_FragColor = vec4(col * a, a);
        }`,
    });
    this.materials.push(this.loopMat);
    const ring = new THREE.Mesh(geo, this.loopMat);
    ring.position.set(end.x, end.y, end.z - 14);
    this.scene.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(10, 0.02, 6, 220), this.loopMat);
    ring2.position.copy(ring.position);
    this.scene.add(ring2);
  }

  /* ----------------------------------------------------------- lifecycle */

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // wider FOV on portrait screens keeps the pathway in frame
    this.camera.fov = w < h ? 72 : 58;
    this.camera.updateProjectionMatrix();
    if (!this.running) this.renderFrame(0);
  };

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      // When the camera has settled and nothing is moving, drop to ~30fps.
      const idle = Math.abs(this.t - this.targetT()) < 0.0004 && Math.abs(journey.velocity) < 0.5;
      if (idle && now - this.lastRender < 32) return;
      const dt = Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      this.elapsed += dt;
      this.lastRender = now;
      this.renderFrame(dt);
      this.adapt(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** Static mode (reduced motion): render once now and on demand. */
  renderStill() {
    this.renderFrame(0);
  }

  private targetT() {
    return Math.min(Math.max(journey.progress, 0), 1) * 0.985;
  }

  private adapt(dt: number) {
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 90) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 0.024 && this.dpr > 0.9) {
      this.dpr = Math.max(0.75, this.dpr - 0.25);
      this.renderer.setPixelRatio(this.dpr);
      this.resize();
    }
  }

  private renderFrame(dt: number) {
    const reduced = this.opts.reducedMotion;
    const time = reduced ? 8 : this.elapsed;

    // Intro: the path draws itself toward the centre of the screen.
    if (this.intro < 1) this.intro = Math.min(1, this.intro + dt / 2.4);
    const introEase = 1 - Math.pow(1 - this.intro, 3);

    const target = reduced ? 0.004 : this.targetT();
    // critically damped follow so the camera glides but never lags far behind
    const k = dt > 0 ? 1 - Math.exp(-dt * 7) : 1;
    this.t += (target - this.t) * k;
    const t = Math.max(0.0005, this.t);

    const pos = this.curve.getPointAt(t);
    const ahead = this.curve.getPointAt(Math.min(t + 0.018, 1));
    const up = new THREE.Vector3(0, 1, 0);

    this.pointerSmooth.lerp(this.pointer, k * 0.5);
    const lift = 1.6 + Math.sin(t * 40) * 0.15;
    this.camera.position.set(
      pos.x + this.pointerSmooth.x * 0.6,
      pos.y + lift - this.pointerSmooth.y * 0.35,
      pos.z + 3.2,
    );
    this.camera.up.copy(up);
    this.camera.lookAt(ahead.x, ahead.y + 0.6, ahead.z);
    // gentle banking on curves
    const tan = this.curve.getTangentAt(t);
    this.camera.rotateZ(-tan.x * 0.12);

    // Path reveal: draws ahead of the camera; during intro it grows from the camera.
    const reveal = Math.min(1, t + 0.02 + 0.2 * introEase);
    for (const m of this.materials) {
      m.uniforms.uTime.value = time;
      if (m.uniforms.uReveal) {
        m.uniforms.uReveal.value = reveal;
        m.uniforms.uHead.value = t;
      }
    }

    // Network cluster fades in around chapter 3; the loop near the end.
    const net = smoothWindow(t, 0.12, 0.17, 0.32, 0.38);
    this.networkMat.uniforms.uIntensity.value = 0.25 + net * 0.9;
    this.networkLineMat.opacity = net * 0.28;
    this.loopMat.uniforms.uIntensity.value = smoothstep(0.82, 0.96, t);

    // Background tint follows the active chapter.
    this.bgTarget.set(CHAPTER_TINT[journey.chapter] ?? CHAPTER_TINT.arrival);
    this.bg.lerp(this.bgTarget, k * 0.3);
    this.renderer.setClearColor(this.bg);
    (this.scene.fog as THREE.FogExp2).color.copy(this.bg);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.renderer.dispose();
  }
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}
function smoothWindow(x: number, a: number, b: number, c: number, d: number) {
  return smoothstep(a, b, x) * (1 - smoothstep(c, d, x));
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
