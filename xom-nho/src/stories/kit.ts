// Bộ đồ nghề dựng cảnh: nặn đất, đổ nước, đặt mô hình, thắp đèn, làm mưa.
import { AdditiveBlending, BufferGeometry, CanvasTexture, CircleGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, PointLight, Points, PointsMaterial, Sprite, SpriteMaterial, type Material, type Object3D } from 'three';
import { Clay, dungChung, ink, material } from './clay.ts';

/** Góc nhìn: phương vị và độ cao tính bằng độ, khoảng cách, rồi điểm nhìn x, y, z. */
export type Cam = [number, number, number, number, number, number];
export type Tick = (o: Object3D, t: number, beat: number, dt: number) => void;
export const R = 6;
const FAR = [6.6, 7.6, 9.2, 11.6, 15, 20, 28];

export class Kit {
  readonly root = new Group();
  readonly clay = new Clay();
  readonly ticks: { o: Object3D; f: Tick }[] = [];
  /** Việc dọn riêng khi rời cảnh. */ readonly don: (() => void)[] = [];
  night = false;
  indoor = false;
  sky: [string, string] = ['#7fc0d0', '#fbe6b4'];
  private hill: (x: number, z: number) => number = () => 0;

  /** Mặt đất theo hàm độ cao và màu, kéo xa tới chân trời. Chỗ nào thấp hơn mặt nước thì thành sông, hồ, biển. */
  land(color: string | ((x: number, z: number, h: number) => string), height: (x: number, z: number) => number = () => 0, water = '') {
    this.hill = height;
    const c = this.clay, col = (x: number, z: number, h: number) => (typeof color === 'string' ? color : color(x, z, h));
    const near = 22, rings = [...Array.from({ length: near + 1 }, (_, i) => (i / near) * R), ...FAR], seg = 72;
    const p = (i: number, j: number): [number, number, number] => { const r = rings[i], a = (j / seg) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, Math.min(4, height(x, z)), z]; };
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = p(i, j), b = p(i + 1, j), d = p(i + 1, j + 1), e = p(i, j + 1), x = (a[0] + d[0]) / 2, z = (a[2] + d[2]) / 2; c.quad(col(x, z, height(x, z)), a, e, d, b); }
    if (water) return this.water(water);
    return null;
  }
  water(color: string, y = -0.1) {
    const m = new Mesh(new CircleGeometry(27.5, 40), new MeshLambertMaterial({ color, transparent: true, opacity: 0.86 }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; this.root.add(m);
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
    const s = new Sprite(new SpriteMaterial({ map: halo(), color, transparent: true, opacity: this.night ? 0.8 : 0.5, blending: AdditiveBlending, depthWrite: false, fog: false }));
    s.position.set(x, y, z); s.scale.setScalar(r * 2.6); this.root.add(s);
    if (this.night || this.indoor) { const l = new PointLight(color, power, 5, 1.4); l.position.set(x, y + 0.25, z + 0.35); this.root.add(l); }
    return s;
  }
  /** Hạt bay: mưa, cánh hoa, đom đóm, tàn lửa, sao. `step` dời từng hạt mỗi khung hình. */
  dust(n: number, size: number, color: string, place: (i: number) => [number, number, number], step?: (p: Float32Array, i: number, t: number, dt: number) => void, glow = false) {
    const g = new BufferGeometry(), a = new Float32BufferAttribute(Array.from({ length: n }, (_, i) => place(i)).flat(), 3); g.setAttribute('position', a);
    const o = new Points(g, new PointsMaterial({ size, color: new Color(color), map: halo(), transparent: true, opacity: glow ? 1 : 0.85, depthWrite: false, blending: glow ? AdditiveBlending : 1, fog: false })); o.frustumCulled = false; this.root.add(o);
    if (step) this.ticks.push({ o, f: (_o, t, _b, dt) => { const p = a.array as Float32Array; for (let i = 0; i < n; i++) step(p, i * 3, t, dt); a.needsUpdate = true; } });
    return o;
  }
  drop() {
    for (const f of this.don) f(); this.don.length = 0;
    this.root.traverse((o) => { if (o instanceof Mesh || o instanceof Points || o instanceof Sprite) { o.geometry.dispose(); for (const m of [o.material].flat() as Material[]) if (m !== ink && m !== material) m.dispose(); } });
  }
}

let haloMap: CanvasTexture | null = null;
function halo() {
  if (haloMap) return haloMap;
  const el = document.createElement('canvas'); el.width = el.height = 64; const c = el.getContext('2d')!, g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  dungChung.add(haloMap = new CanvasTexture(el));
  return haloMap;
}
