// Diều sáo dựng 3D: vải chụp từ con diều thật, sống và khung bằng tre, chồng ống sáo gắn trên đỉnh, dây lèo chụm về một nút.
// Trong trò Thả diều thì vải, số sáo, màu sáo lấy theo mẫu người chơi tự làm (art/dieu-ve.ts). Không có mẫu thì dùng ảnh vải thật,
// để in hình diều vào tờ public/vat/vat.webp. Một đơn vị là nửa sải cánh.
import { DAI, DUOI, GOC as GOC2, HX, HY, LA_DUOI, LA_TREN, SAO, TREN, cong, miengOng, uvCanh, uvLa, veVai, type MauDieu } from '../art/dieu-ve.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BufferAttribute, CanvasTexture, BufferGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshLambertMaterial, MeshPhongMaterial, Quaternion, SRGBColorSpace, Texture, Vector2, Vector3 } from 'three';

const { sin, cos, abs, PI } = Math;
type V3 = [number, number, number];
const GOC: V3 = [GOC2[0], GOC2[1], -0.01];
/** Nút buộc dây diều, trước mặt vải. */
export const NUT: V3 = [0, 0.03, 0.3];

let anh: HTMLImageElement | null = null, dang: Promise<boolean> | null = null, vai: Texture | null = null;
/** Tải ảnh vải diều, gọi mấy lần cũng chỉ tải một lần. */
export const napDieu = () => (dang ??= new Promise<boolean>((xong) => { const a = new Image(); a.onload = () => { anh = a; xong(true); }; a.onerror = () => { dang = null; xong(false); }; a.src = './vat/dieu.webp'; }));
/** Mỗi con diều giữ một tờ vải riêng, vì tờ trong kho có thể bị vẽ đè cho mẫu khác. */
const mauVai = (d: MauDieu) => { const e = document.createElement('canvas'); veVai(e, d); return e; };

/** Một miếng vải căng giữa hai viền, `f` cho biết điểm (u, v) nằm đâu lúc `t`. */
interface Mieng { g: BufferGeometry; nu: number; nv: number; f: (u: number, v: number, t: number, gio: number) => V3 }

export class Dieu3D {
  readonly root = new Group();
  private mieng: Mieng[] = [];
  private bo: { dispose(): void }[] = [];
  private canhTay: { g: Group; ben: number }[] = [];

  /** `mau`: con diều người chơi tự làm. */
  constructor(tho = false, mau?: MauDieu) {
    if (!mau && !vai && anh) { vai = new Texture(anh); vai.colorSpace = SRGBColorSpace; vai.anisotropy = 8; vai.needsUpdate = true; }
    const giu = <T extends { dispose(): void }>(x: T) => { this.bo.push(x); return x; };
    const to = mau && giu(new CanvasTexture(mauVai(mau))); if (to) { to.colorSpace = SRGBColorSpace; to.anisotropy = 8; } const hinh = to || vai;
    // Vải mỏng nên nắng lọt qua: tự sáng thêm đúng màu của nó
    const mVai = giu(new MeshLambertMaterial({ map: hinh, color: mau ? '#d9d4ca' : '#cfc9bd', emissive: mau ? '#77726a' : '#524d42', emissiveMap: hinh, side: DoubleSide }));
    const tre = giu(new MeshLambertMaterial({ color: '#8d6a3a', emissive: '#1c1206' })), chi = giu(new MeshLambertMaterial({ color: '#e9dfc6', emissive: '#4a4436' })), ong = giu(new MeshPhongMaterial({ color: mau?.ong ?? '#a5713a', specular: '#6a5030', shininess: 46, emissive: '#241405' })), mieng = giu(new MeshPhongMaterial({ color: mau ? miengOng(mau.ong) : '#7d3519', specular: '#4a2a1a', shininess: 50, emissive: '#1c0a04' })), mat = giu(new MeshLambertMaterial({ color: '#8a5a24' })), den = giu(new MeshLambertMaterial({ color: '#1d0c05' }));
    const nu = tho ? 12 : 26, nv = tho ? 4 : 8, W = 660, H = 360;
    for (const ben of [-1, 1]) this.vai(nu, nv, mVai, (u, v) => { if (!mau) return [(2 + u * 656) / W, 1 - (1.5 + v * 253) / H]; const a = cong(TREN, u), [p, q] = uvCanh(ben * u, a + (cong(DUOI, u) - a) * v); return [p, 1 - q]; }, (u, v, t, gio) => this.diem(ben * u, v, t, gio), ben);
    for (const ben of [-1, 1]) { // hai lá lái ở đuôi, xoay nhẹ quanh gốc
      const g = new Group(); g.position.set(GOC[0] * ben, GOC[1], GOC[2]); this.root.add(g); this.canhTay.push({ g, ben });
      this.vai(tho ? 6 : 12, tho ? 2 : 4, mVai, (u, v) => { if (!mau) return [(2 + u * 236) / W, 1 - (265 + v * 93) / H]; const a = cong(LA_TREN, u), [p, q] = uvLa(u * DAI, a + (cong(LA_DUOI, u) - a) * v); return [p, 1 - q]; }, (u, v, t, gio) => { const a = cong(LA_TREN, u), b = cong(LA_DUOI, u), y = a + (b - a) * v, x = u * DAI, z = -0.035 * u * u - 0.02 * sin(v * PI) * sin(u * PI) + sin(t * 9 - u * 5 + ben) * 0.012 * u * gio; return [ben * (x * HX - y * HY), x * HY + y * HX, z]; }, ben, g);
      this.thanh(tre, [0, 0, 0.004], [ben * DAI * HX, DAI * HY, -0.028], 0.0035, 0.002, g);
    }
    { const z = mau ? -0.055 : 0; this.thanh(tre, [0, mau ? 0.21 : 0.345, 0.014 + z], [0, -0.295, 0.004 + z], 0.0085, 0.006); } // sống diều, diều tự làm thì nằm sau vải cho khỏi che hình vẽ
    this.thanh(tre, [-GOC[0], GOC[1], GOC[2]], [GOC[0], GOC[1], GOC[2]], 0.004); for (const b of [-1, 1]) this.thanh(tre, [b * 0.022, -0.162, 0], [b * GOC[0], GOC[1], GOC[2]], 0.0036);
    // Chồng sáo: ống tre, hai đầu là miệng gỗ khum có khe hở cho gió lùa vào
    const dan = mau ? SAO.slice(0, mau.so) : SAO, dinh = (dan[dan.length - 1]?.[0] ?? 0.24) + 0.012; this.thanh(tre, [0, 0.2, 0.02], [0, dinh, 0.02 - 0.008 * ((dinh - 0.2) / 0.34)], 0.0045, 0.002); this.thanh(tre, [-0.075, 0.226, 0.022], [0.075, 0.226, 0.022], 0.004);
    for (const [i, [y, dai, r]] of dan.entries()) {
      if (tho && i > 6 && !mau) break; const g = new Group(), n = tho ? 8 : 16, than = giu(new CylinderGeometry(r, r, dai * 0.9, n)), o = new Mesh(than, ong); o.rotation.z = PI / 2; g.add(o);
      const nap = giu(new LatheGeometry([new Vector2(r * 1.02, -r * 0.9), new Vector2(r * 1.5, -r * 0.55), new Vector2(r * 1.55, -r * 0.1), new Vector2(r * 1.15, r * 0.6), new Vector2(r * 0.5, r * 1.05), new Vector2(0.0001, r * 1.15)], n)); for (const b of [-1, 1]) { const m = new Mesh(nap, mieng); m.rotation.z = (-b * PI) / 2; m.position.x = (b * dai) / 2 - b * r * 0.5; g.add(m); if (i < 5) { const khe = giu(new CylinderGeometry(r * 0.24, r * 0.24, r * 1.1, 6)), k = new Mesh(khe, den); k.rotation.z = PI / 2; k.position.set((b * dai) / 2 - b * r * 0.2, r * 0.25, r * 1.32); g.add(k); } }
      const dot = giu(new CylinderGeometry(r * 1.07, r * 1.07, r * 0.22, n)); for (const x of i < 4 ? [-0.1, 0.1] : [0]) { const m = new Mesh(dot, mat); m.rotation.z = PI / 2; m.position.x = x * dai; g.add(m); }
      g.position.set(0, y, 0.02 + r + 0.006); g.rotation.z = ((i * 7) % 5 - 2) * 0.006; this.root.add(g);
    }
    for (const b of [-1, 1]) this.thanh(chi, [b * 0.062, 0.226, 0.03], [b * 0.075, SAO[0][0] + 0.02, 0.05], 0.0028);
    // Dây lèo: từ hai chỗ trên sống diều chụm về một nút, dây chính buộc vào đó
    if (mau?.so !== 0) for (const y of [0.17, -0.13]) this.thanh(chi, [0, y, 0.016], NUT, mau ? 0.0018 : 0.0026); // đang làm dở thì chưa buộc dây
    this.gop();
    this.root.traverse((o) => { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; }); this.dat(0, 0.5);
  }

  /** Khung tre, chồng sáo, dây lèo không cựa quậy: gộp các mảnh cùng chất liệu làm một, vẽ vài lượt thay cho mấy chục lượt mỗi khung hình. */
  private gop() {
    const dong = new Set<unknown>([...this.mieng.map((q) => q.g)]), tay = new Set(this.canhTay.map((q) => q.g)), nhom = new Map<Mesh['material'], Mesh[]>(); this.root.updateMatrixWorld(true);
    this.root.traverse((o) => { if (!(o instanceof Mesh) || dong.has(o.geometry) || tay.has(o.parent as Group)) return; const ds = nhom.get(o.material); if (ds) ds.push(o); else nhom.set(o.material, [o]); });
    for (const [m, ds] of nhom) { const rieng = ds.map((o) => (o.geometry as BufferGeometry).clone().applyMatrix4(o.matrixWorld)), g = mergeGeometries(rieng); for (const r of rieng) r.dispose(); if (!g) continue; for (const o of ds) o.removeFromParent(); this.bo.push(g); this.root.add(new Mesh(g, m)); }
    for (const o of [...this.root.children]) if (o instanceof Group && !tay.has(o) && !o.children.length) this.root.remove(o);
  }
  /** Điểm trên cánh: `x` từ mũi trái -1 tới mũi phải 1, `v` từ viền trên xuống viền dưới. Hai cánh bị gió đẩy cong về sau, vải phồng giữa hai viền. */
  private diem(x: number, v: number, t: number, gio: number): V3 {
    const u = abs(x), a = cong(TREN, u), b = cong(DUOI, u), y = a + (b - a) * v, day = sin(v * PI), rong = (a - b) / 0.38;
    const cong_ = -(0.13 + 0.05 * gio) * u ** 1.8 - 0.012 * sin(t * 2.1 + x * 1.3) * u * u, phong = -(0.022 + 0.024 * gio) * day * rong * (0.55 + 0.45 * sin(u * PI)), rung = (sin(t * 13 - u * 11 + v * 2.4 + (x > 0 ? 0.8 : 0)) * 0.006 + sin(t * 21 + u * 17) * 0.0025) * v * v * (0.3 + gio) * Math.min(1, u * 4) * rong;
    return [x * (1 - 0.035 * u * u), y, cong_ + phong + rung];
  }
  private vai(nu: number, nv: number, m: MeshLambertMaterial, uv: (u: number, v: number) => [number, number], f: Mieng['f'], ben: number, cha: Group = this.root) {
    const n = (nu + 1) * (nv + 1), U = new Float32Array(n * 2), I: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; U.set(uv(i / nu, j / nv), k * 2); if (i < nu && j < nv) { const q = [k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2]; I.push(...(ben > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]])); } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(I); this.bo.push(g); this.mieng.push({ g, nu, nv, f }); cha.add(new Mesh(g, m));
  }
  private thanh(m: MeshLambertMaterial, a: V3, b: V3, r: number, r2 = r, cha: Group = this.root) { const p = new Vector3(...a), q = new Vector3(...b), d = q.clone().sub(p), L = d.length(), g = new CylinderGeometry(r2, r, L, 7), o = new Mesh(g, m); this.bo.push(g); o.position.copy(p).add(q).multiplyScalar(0.5); o.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())); cha.add(o); }

  /** Đặt vải theo lúc `t`; `gio` từ 0 (dây chùng, gió lặng) tới 1 (căng gió). */
  dat(t: number, gio: number) {
    for (const { g, nu, nv, f } of this.mieng) { const p = g.attributes.position as BufferAttribute; for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const q = f(i / nu, j / nv, t, gio); p.setXYZ(k, q[0], q[1], q[2]); } p.needsUpdate = true; g.computeVertexNormals(); }
    for (const { g, ben } of this.canhTay) g.rotation.set(sin(t * 3.1 + ben) * 0.14 * (0.4 + gio), 0, ben * sin(t * 2.3 + ben * 0.7) * 0.035 * (0.4 + gio) + cos(t * 1.1) * 0.01);
  }
  don() { for (const x of this.bo) x.dispose(); this.bo = []; }
}
