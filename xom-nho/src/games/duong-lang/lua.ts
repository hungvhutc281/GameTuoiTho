// Lửa và khói của đống rơm: những lưỡi lửa uốn éo nhiều lớp, cột khói cuộn lên, quầng sáng. Lửa nhỏ ở đầu diêm, đầu bật lửa cũng dùng chung.
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, Euler, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { mayYeu } from '../../engine/loop.ts';
import type { V3 } from '../../stories/clay.ts';
import type { KhungDuong } from './khung-duong.ts';
import { toonUon, uon } from './vat-lieu.ts';

const { sin, cos, min, max, random } = Math;
/** Giọt lửa: đáy tròn, ngọn nhọn, cao một đơn vị tính từ đáy. */
function giot(n = 9) { const g = new SphereGeometry(1, n, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = (p.getY(i) + 1) / 2, r = y < 0.3 ? 1 : (1 - (y - 0.3) / 0.7) ** 0.8; p.setXYZ(i, p.getX(i) * r * 0.5, y * y * 0.35 + y * 0.65, p.getZ(i) * r * 0.5); } return g; }
interface Luoi { x: number; y: number; z: number; r: number; h: number; p: number; lop: number; /** Bắt lửa khi `k` vượt qua mức này. */ tu: number }
const MAU = ['#f0451c', '#ff8a1f', '#ffc93a', '#fff2a6'];

export class LuaRom {
  private K: KhungDuong; private m: InstancedMesh; private khoi: InstancedMesh; private quang: Mesh; private ds: Luoi[] = []; private kh: { t: number; dai: number; x: number; z: number; r: number; p: number }[] = []; private mt = new Matrix4(); private q = new Quaternion(); private e = new Euler(); private p = new Vector3(); private s = new Vector3(); private mau = new Color(); private tam: V3; private R: number; private H: number; private map: CanvasTexture;
  /** `tam` là chân đống rơm, `R` bán kính, `H` chiều cao. */
  constructor(K: KhungDuong, tam: V3, R: number, H: number) {
    this.K = K; this.tam = tam; this.R = R; this.H = H; const yeu = mayYeu(), n = yeu ? 72 : 128;
    // Mỗi ngọn gồm bốn lớp lồng nhau, đỏ ngoài cùng, vàng nhạt trong lõi
    for (let i = 0; i < n; i += 4) { const v = ((i / 4 + random()) / (n / 4)) ** 0.62, y = v * H * 0.9, ban = R * (y < H * 0.45 ? 0.98 : 0.98 * (1 - (y / H - 0.45) / 0.62)), a = i * 0.6 + random() * 0.6, r = 0.62 + random() * 0.5, h = (1.5 + random() * 1.3) * (0.85 + v * 0.5), p = random() * 9, tu = 0.1 + (cos(a) > 0 ? (y / H) * 0.6 : 0.3 + (y / H) * 0.5); for (let lop = 0; lop < 4; lop++) { const s = [1, 0.74, 0.5, 0.27][lop], d = ban + (1 - s) * r * 0.62; this.ds.push({ x: sin(a) * d, y: y * 0.96 - 0.12, z: cos(a) * d, r: r * s, h: h * s, p, lop, tu: tu + lop * 0.03 }); } }
    this.m = new InstancedMesh(giot(), uon(new MeshBasicMaterial({ transparent: true, opacity: 0.93, fog: false })), n); this.khoi = new InstancedMesh(new SphereGeometry(1, 9, 7), toonUon({ transparent: true, opacity: 0.72 }), yeu ? 20 : 34); this.ds.forEach((d, i) => this.m.setColorAt(i, this.mau.set(MAU[d.lop])));
    for (let i = 0; i < this.khoi.count; i++) { this.kh.push({ t: 9, dai: 1, x: 0, z: 0, r: 1, p: random() * 9 }); this.khoi.setColorAt(i, this.mau.set(i % 3 ? '#6f6863' : '#8f8883')); }
    const el = document.createElement('canvas'); el.width = el.height = 64; const g = el.getContext('2d')!, w = g.createRadialGradient(32, 32, 1, 32, 32, 32); w.addColorStop(0, 'rgba(255,190,90,1)'); w.addColorStop(0.35, 'rgba(255,130,40,.45)'); w.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = w; g.fillRect(0, 0, 64, 64); this.map = new CanvasTexture(el); this.map.colorSpace = SRGBColorSpace;
    this.quang = new Mesh(new PlaneGeometry(2, 2), uon(new MeshBasicMaterial({ map: this.map, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }))); for (const o of [this.m, this.khoi, this.quang]) { o.frustumCulled = false; o.castShadow = false; o.visible = false; K.scene.add(o); } this.quang.renderOrder = 2; this.m.renderOrder = 3; this.khoi.renderOrder = 4;
  }
  /** `k` từ 0 (chưa cháy) tới 1 (cháy ngùn ngụt). `nho` là những đốm đang âm ỉ khi chưa bùng lên. */
  buoc(k: number, dt: number, t: number, nho: { x: number; y: number; z: number; k: number }[] = []) {
    const [tx, ty, tz] = this.tam; this.m.visible = k > 0 || nho.some((o) => o.k > 0.02); this.khoi.visible = this.m.visible; this.quang.visible = k > 0.03;
    if (!this.m.visible) return; const soNho = nho.length * 4;
    this.ds.forEach((d, i) => {
      const o = k <= 0 && i < soNho ? nho[i >> 2] : null; let x: number, y: number, z: number, r: number, h: number;
      if (o) { const j = i % 4, n = o.k * (0.85 + 0.15 * sin(t * 13 + (i >> 2) * 2)); x = o.x; y = o.y - 0.3; z = o.z + 0.05 + j * 0.05; r = 0.3 * n * [1, 0.7, 0.5, 0.3][j]; h = 0.7 * [1, 0.72, 0.5, 0.3][j] * n * (0.85 + 0.25 * sin(t * 11 + d.p * 3)); }
      else { const v = min(1, max(0, (k - d.tu) * 3.4)), lac = 0.72 + 0.28 * sin(t * (8 + d.p) + d.p * 5) + 0.14 * sin(t * 23 + d.p * 7); x = tx + d.x + sin(t * 5 + d.p) * 0.08; y = ty + d.y; z = tz + d.z; r = d.r * v * (0.88 + lac * 0.2); h = d.h * v * lac * (0.75 + k * 0.5); }
      if (h < 0.02) { this.mt.makeScale(0, 0, 0); this.m.setMatrixAt(i, this.mt); return; } this.e.set(sin(t * 4.3 + d.p * 2) * 0.16, d.p, sin(t * 3.7 + d.p) * 0.18); this.mt.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e), this.s.set(r, h, r)); this.m.setMatrixAt(i, this.mt);
    }); this.m.instanceMatrix.needsUpdate = true;
    const nhieu = k > 0 ? 0.35 + k * 0.65 : 0.12; this.kh.forEach((h, i) => { h.t += dt; if (h.t > h.dai) { if (random() > nhieu * dt * 26 || (k <= 0 && !nho.some((o) => o.k > 0.3))) { this.mt.makeScale(0, 0, 0); this.khoi.setMatrixAt(i, this.mt); return; } h.t = 0; h.dai = 2.6 + random() * 1.6; const o = k <= 0 ? nho.filter((q) => q.k > 0.3)[0] : null; h.x = o ? o.x : tx + (random() - 0.5) * this.R * 1.1; h.z = o ? o.z : tz + (random() - 0.5) * this.R * 1.1; h.r = o ? 0.16 : 0.5 + random() * 0.45; } const u = h.t / h.dai, y = (k > 0 ? this.H * 0.8 : 0.7) + h.t * (1.7 + k * 1.2), r = h.r * (0.5 + u * 1.9) * min(1, (1 - u) * 3); this.mt.compose(this.p.set(h.x + sin(t * 0.8 + h.p) * 0.3 + h.t * 0.42, y, h.z - h.t * 0.25), this.q.identity(), this.s.set(r, r * 0.86, r)); this.khoi.setMatrixAt(i, this.mt); }); this.khoi.instanceMatrix.needsUpdate = true;
    if (k > 0) { this.quang.position.set(tx, ty + this.H * 0.55, tz + 0.4); this.quang.scale.setScalar((3 + k * 4.4) * (1 + sin(t * 12) * 0.03)); (this.quang.material as MeshBasicMaterial).opacity = min(0.85, k); this.quang.rotation.y = Math.atan2(this.K.cam.position.x - tx, this.K.cam.position.z - tz); if (random() < dt * 34 * k) this.K.tron.them(tx + (random() - 0.5) * this.R * 1.8, 0.6 + random() * this.H, tz + (random() - 0.5) * this.R * 1.8, (random() - 0.5) * 1.6, 2.4 + random() * 3, (random() - 0.5) * 1.6, 0.035 + random() * 0.045, random() < 0.5 ? '#ffd23f' : '#ff7a2a', 1.2, -1.2); }
  }
  don() { for (const o of [this.m, this.khoi, this.quang]) { o.removeFromParent(); o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose(); } this.m.dispose(); this.khoi.dispose(); this.map.dispose(); }
}
/** Ngọn lửa bé ở đầu que diêm hay đầu bật lửa. */
export function luaBe() { const g = giot(7), a = new Mesh(g, uon(new MeshBasicMaterial({ color: '#ff9a2a', fog: false }))), b = new Mesh(g, uon(new MeshBasicMaterial({ color: '#fff2a6', fog: false }))); b.scale.set(0.55, 0.62, 0.55); b.position.set(0, 0.02, 0.12); a.add(b); a.frustumCulled = b.frustumCulled = false; return a; }

