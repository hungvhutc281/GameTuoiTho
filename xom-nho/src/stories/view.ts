// Sa bàn 3D: dựng cảnh, đưa máy quay theo lời kể, vuốt để xoay, chụm để phóng.
import { AdditiveBlending, CanvasTexture, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PointLight, Scene, Sprite, SpriteMaterial, Vector3, WebGLRenderer, type Object3D } from 'three';
import { createLoop } from '../engine/loop.ts';
import { clamp } from '../engine/util.ts';
import { Clay } from './clay.ts';

/** Góc nhìn: phương vị và độ cao tính bằng độ, khoảng cách, rồi điểm nhìn x, y, z. */
export type Cam = [number, number, number, number, number, number];
type Tick = (o: Object3D, t: number, beat: number, dt: number) => void;
export const R = 6;

export class Kit {
  readonly root = new Group();
  readonly clay = new Clay();
  readonly ticks: { o: Object3D; f: Tick }[] = [];
  night = false;
  sky: [string, string] = ['#7fc0d0', '#fbe6b4'];
  private hill: (x: number, z: number) => number = () => 0;

  /** Mặt đất theo hàm độ cao và màu. Chỗ nào thấp hơn mặt nước thì thành sông, hồ, biển. */
  land(color: string | ((x: number, z: number, h: number) => string), height: (x: number, z: number) => number = () => 0, water = '') {
    this.hill = height;
    const c = this.clay, col = (x: number, z: number, h: number) => (typeof color === 'string' ? color : color(x, z, h));
    const rings = 22, seg = 72, p = (i: number, j: number): [number, number, number] => { const r = (i / rings) * R, a = (j / seg) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, height(x, z), z]; };
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = p(i, j), b = p(i + 1, j), d = p(i + 1, j + 1), e = p(i, j + 1), x = (a[0] + d[0]) / 2, z = (a[2] + d[2]) / 2;
      c.quad(col(x, z, height(x, z)), a, e, d, b);
      if (i === rings - 1) c.quad('#a9713f', b, d, [d[0], -0.75, d[2]], [b[0], -0.75, b[2]], true);
    }
    // Khay gỗ
    for (let j = 0; j < 48; j++) { const a = (j / 48) * Math.PI * 2, b = ((j + 1) / 48) * Math.PI * 2, q = (r: number, y: number, k: number): [number, number, number] => [Math.cos(k) * r, y, Math.sin(k) * r]; c.quad('#8b4a2f', q(R + 0.3, -0.02, b), q(R + 0.3, -0.02, a), q(R + 0.3, -0.9, a), q(R + 0.3, -0.9, b), true); c.quad('#a85f3d', q(R - 0.02, 0.04, a), q(R + 0.3, 0.04, a), q(R + 0.3, 0.04, b), q(R - 0.02, 0.04, b), true); c.quad('#8b4a2f', q(R + 0.3, 0.04, b), q(R + 0.3, 0.04, a), q(R + 0.3, -0.1, a), q(R + 0.3, -0.1, b), true); }
    if (water) return this.water(water);
    return null;
  }
  water(color: string, y = -0.1) {
    const m = new Mesh(new CylinderGeometry(R - 0.03, R - 0.03, 0.02, 48), new MeshLambertMaterial({ color, transparent: true, opacity: 0.86 }));
    m.position.y = y; m.receiveShadow = true; this.root.add(m);
    return m;
  }
  y(x: number, z: number) { return this.hill(x, z); }
  /** Đặt mô hình đứng yên lên mặt đất. */
  put(x: number, z: number, ry: number, s: number, fn: (c: Clay) => void, y = this.y(x, z)) { this.clay.at(x, y, z, ry, s, () => fn(this.clay)); }
  /** Mô hình chuyển động: nặn riêng rồi mỗi khung hình gọi `tick`. */
  move(x: number, z: number, ry: number, s: number, fn: (c: Clay) => void, tick: Tick, y = this.y(x, z)) {
    const c = new Clay(); fn(c);
    const o = c.mesh(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s);
    this.root.add(o); this.ticks.push({ o, f: tick });
    return o;
  }
  /** Quầng sáng của đèn, lửa, màn hình tivi; ban đêm thì hắt sáng ra xung quanh. */
  glow(x: number, y: number, z: number, r: number, color: string, power = 6) {
    const s = new Sprite(new SpriteMaterial({ map: halo(), color, transparent: true, opacity: this.night ? 0.8 : 0.5, blending: AdditiveBlending, depthWrite: false }));
    s.position.set(x, y, z); s.scale.setScalar(r * 2.6); this.root.add(s);
    if (this.night) { const l = new PointLight(color, power, 5, 1.4); l.position.set(x, y + 0.25, z + 0.35); this.root.add(l); }
    return s;
  }
}

let haloMap: CanvasTexture | null = null;
function halo() {
  if (haloMap) return haloMap;
  const el = document.createElement('canvas'); el.width = el.height = 64; const c = el.getContext('2d')!, g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.4, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return (haloMap = new CanvasTexture(el));
}

export interface View { go(beat: number): void; stop(): void; snapshot(w: number, h: number): string; readonly triangles: number }

export function createView(canvas: HTMLCanvasElement, build: (k: Kit) => Cam[], still = false): View {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  const kit = new Kit(), scene = new Scene(), cam = new PerspectiveCamera(34, 1, 0.5, 60), cams = build(kit);
  let quality = Math.min(devicePixelRatio || 1, 2);
  scene.add(kit.root); kit.root.add(kit.clay.mesh());
  const sun = new DirectionalLight(kit.night ? '#c3d4ff' : '#fff0d2', kit.night ? 1.9 : 2.6);
  sun.position.set(5, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 2, far: 26 }); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03;
  scene.add(sun, new HemisphereLight(kit.night ? '#a9bdf5' : '#e4f4ff', kit.night ? '#5b5068' : '#c79a6a', kit.night ? 2.2 : 1.75));
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const sky = `linear-gradient(${kit.sky[0]}, ${kit.sky[1]})`; canvas.style.background = sky;

  const at = new Vector3(), now = [...cams[0]] as Cam; let beat = 0, turn = 0, tilt = 0, zoom = 1, t = 0, n = 0, idle = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(quality); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const aim = (dt: number) => {
    const to = cams[beat] ?? cams[0], k = still ? 1 : 1 - Math.exp(-dt * 2.6);
    for (let i = 0; i < 6; i++) { let d = to[i] - now[i]; if (i === 0) d = ((((d + 180) % 360) + 360) % 360) - 180; now[i] += d * k; }
    const sway = calm || still ? 0 : Math.sin(idle * 0.35) * 7, az = ((now[0] + turn + sway) * Math.PI) / 180, el = (clamp(now[1] + tilt, 6, 78) * Math.PI) / 180, far = now[2] * zoom * (beat ? 1 : 1.1) * Math.max(1, 1.12 / cam.aspect);
    at.set(now[3], now[4], now[5]);
    cam.position.set(at.x + Math.sin(az) * Math.cos(el) * far, at.y + Math.sin(el) * far, at.z + Math.cos(az) * Math.cos(el) * far); cam.lookAt(at);
  };
  const draw = (dt: number) => {
    t += dt; idle += dt;
    for (const { o, f } of kit.ticks) f(o, t, beat, dt);
    gl.shadowMap.needsUpdate = n++ % 3 === 0; // bóng đổ cập nhật thưa hơn hình
    aim(dt); gl.render(scene, cam);
  };
  const loop = createLoop((dt) => draw(dt), () => { if (quality > 0.8) { quality = Math.max(0.8, quality - 0.4); size(); } });

  // Vuốt để xoay, chụm hai ngón để phóng
  const touches = new Map<number, [number, number]>(); let gap = 0;
  const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const down = (e: PointerEvent) => { touches.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } if (touches.size === 2) gap = spread(); };
  const move = (e: PointerEvent) => {
    const p = touches.get(e.pointerId); if (!p) return;
    if (touches.size === 1) { turn -= (e.clientX - p[0]) * 0.42; tilt = clamp(tilt + (e.clientY - p[1]) * 0.25, -40, 50); }
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const g = spread(); zoom = clamp((zoom * gap) / Math.max(20, g), 0.45, 1.5); gap = g; }
  };
  const up = (e: PointerEvent) => { touches.delete(e.pointerId); };
  const wheel = (e: WheelEvent) => { e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * 0.001), 0.45, 1.5); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false });

  let seen = true;
  const wake = () => { if (seen && !document.hidden && !still) loop.start(); else loop.stop(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); if (!still) io.observe(canvas);
  const ro = new ResizeObserver(() => { size(); if (!loop.running) draw(0); }); ro.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  size(); draw(0); wake();

  return {
    go(b) { beat = clamp(b, 0, cams.length - 1); turn = tilt = 0; zoom = 1; idle = 0; },
    stop() {
      loop.stop(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake);
      kit.root.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(); });
      sun.shadow.map?.dispose(); gl.dispose(); gl.forceContextLoss();
    },
    snapshot(w, h) {
      gl.setPixelRatio(1); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      for (let i = 0; i < 40; i++) { t += 0.05; for (const { o, f } of kit.ticks) f(o, t, beat, 0.05); }
      gl.shadowMap.needsUpdate = true; aim(9); gl.render(scene, cam);
      const el = document.createElement('canvas'); el.width = w; el.height = h; const c = el.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, kit.sky[0]); g.addColorStop(1, kit.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.drawImage(canvas, 0, 0, w, h);
      return el.toDataURL('image/webp', 0.82);
    },
    get triangles() { return gl.info.render.triangles; },
  };
}
