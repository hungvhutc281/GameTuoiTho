// Khung xương và gương mặt của một người. Tư thế gốc: đứng thẳng, hai tay buông xuôi, mặt nhìn về +z.
// Xoay x âm thì tay chân đưa ra trước, đầu gối xoay x dương thì gập ra sau, giống khung xương cũ của game 9x.
import { Bone, BufferAttribute, type BufferGeometry, Group, Matrix4, type Material, Quaternion, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { type P3, type TenDang, diem, layChung, layDang } from './kho.ts';

const v = (a: P3) => new Vector3(...a), I4 = new Matrix4();
const CHA: Record<string, string> = { lung: 'hong', bung: 'lung', nguc: 'bung', co: 'nguc', dau: 'co', mat: 'dau', don: 'nguc', bap: 'don', khuyu: 'bap', tay: 'khuyu', cai1: 'tay', cai2: 'cai1', tro1: 'tay', tro2: 'tro1', ngon1: 'tay', ngon2: 'ngon1', dui: 'hong', goi: 'dui', chan: 'goi' };
interface Goc { vi: Vector3; q: Quaternion }
interface Khung { goc: Goc[]; nghich: Matrix4[]; cha: number[]; cao: number; day: number; tay: [number, number]; chan: [number, number] }
const khungs = new Map<TenDang, Khung>();
/** Trục riêng của từng xương lúc lưới còn dang tay: Y ngược hướng xương, Z hướng ra trước. */
export function khung(d: TenDang): Khung {
  let k = khungs.get(d); if (k) return k; const c = layChung(), h = layDang(d).h.khop, ten = c.h.xuong, goc: Goc[] = [], cha: number[] = [], nghich: Matrix4[] = [];
  const truc = (tu: P3, den: P3, truoc: Vector3) => { const y = v(tu).sub(v(den)).normalize(), z = truoc.clone().addScaledVector(y, -truoc.dot(y)).normalize(), x = y.clone().cross(z); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z)); }, Z = new Vector3(0, 0, 1);
  ten.forEach((t, i) => { const s = /[TP]$/.test(t) && t !== 'hong' ? t.slice(-1) : '', b = s ? t.slice(0, -1) : t; let q = new Quaternion();
    const tro = () => v(h['tro1' + s]).sub(v(h['ut' + s])).normalize();
    if (b === 'bap') q = truc(h['bap' + s], h['khuyu' + s], Z); else if (b === 'khuyu') q = truc(h['khuyu' + s], h['tay' + s], Z.clone().add(tro()).multiplyScalar(0.5)); else if (b === 'tay') q = truc(h['tay' + s], h['giua' + s], tro());
    else if (/^(cai|tro|ngon)[12]$/.test(b)) { const g = b.slice(0, -1), n = +b.slice(-1); q = truc(h[g + n + s], h[g + (n + 1) + s], tro()); } else if (b === 'dui') q = truc(h['dui' + s], h['goi' + s], Z); else if (b === 'goi') q = truc(h['goi' + s], h['chan' + s], Z);
    goc[i] = { vi: v(h[t]), q }; cha[i] = ten.indexOf(CHA[b] ? (ten.includes(CHA[b] + s) ? CHA[b] + s : CHA[b]) : ''); nghich[i] = new Matrix4().compose(goc[i].vi, q, new Vector3(1, 1, 1)).invert(); });
  const dai = (a: string, b: string) => v(h[a]).distanceTo(v(h[b])); k = { goc, nghich, cha, cao: h.dinh[1] - h.day[1], day: h.day[1], tay: [dai('bapT', 'khuyuT'), dai('khuyuT', 'tayT')], chan: [dai('duiT', 'goiT'), dai('goiT', 'chanT')] }; khungs.set(d, k); return k;
}
export type Net = 'nham' | 'cuoi' | 'ha' | 'tron' | 'be' | 'maylen' | 'maycau' | 'maybuon' | 'buon' | 'momat' | 'nheo';

export class Than {
  /** Gốc đặt ở mặt đất giữa hai bàn chân, đơn vị trong là đề-xi-mét rồi thu về chiều cao `cao`. */
  readonly root = new Group(); readonly x: Record<string, Bone> = {}; readonly bo: Skeleton; readonly k: Khung; readonly luoi: SkinnedMesh[] = []; readonly hongY: number; private ds: Bone[] = []; private da: BufferGeometry | null = null; private netCu = ''; readonly dang: TenDang;
  constructor(dang: TenDang, cao: number) {
    this.dang = dang; const k = (this.k = khung(dang)), c = layChung(); this.root.scale.setScalar(cao / k.cao);
    c.h.xuong.forEach((t, i) => { const b = new Bone(); this.ds[i] = this.x[t] = b; const p = k.cha[i]; if (p < 0) { b.position.copy(k.goc[i].vi); b.position.y -= k.day; this.root.add(b); } else { b.position.copy(k.goc[i].vi).sub(k.goc[p].vi).applyQuaternion(k.goc[p].q.clone().invert()); this.ds[p].add(b); } });
    this.hongY = this.x.hong.position.y; this.bo = new Skeleton(this.ds, k.nghich);
  }
  /** Gắn một lưới có xương: da, áo. */
  mac(g: BufferGeometry, m: Material | Material[], laDa = false) { if (laDa) { const r = g.clone(); r.setAttribute('position', new BufferAttribute(diem(this.dang).slice(), 3)); g = this.da = r; } const o = new SkinnedMesh(g, m); o.bind(this.bo, I4); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; this.root.add(o); this.luoi.push(o); return o; }
  /** Gắn một lưới cứng vào xương, toạ độ theo lưới gốc (tóc, nón). */
  gan(xuong: string, o: { position: Vector3; quaternion: Quaternion }) { const i = layChung().h.xuong.indexOf(xuong), g = this.k.goc[i], q = g.q.clone().invert(); o.position.sub(g.vi).applyQuaternion(q); o.quaternion.premultiply(q); this.ds[i].add(o as unknown as Bone); }
  /** Đặt nét mặt, mỗi nét từ 0 tới 1. Chỉ tính lại khi có thay đổi thấy được. */
  mat(n: Partial<Record<Net, number>>) {
    if (!this.da) return; const c = layChung(), h = layDang(this.dang), md = c.l('md'), ten = c.h.net, q = ten.map((t) => Math.round((n[t as Net] ?? 0) * 40) / 40), key = q.join(); if (key === this.netCu) return; this.netCu = key;
    const P = this.da.attributes.position as BufferAttribute, a = P.array as Float32Array, p0 = diem(this.dang), m = h.l('m'), s = h.h.mt, N = md.length; for (let j = 0; j < N; j++) { const i = md[j] * 3; a[i] = p0[i]; a[i + 1] = p0[i + 1]; a[i + 2] = p0[i + 2]; }
    q.forEach((w, k) => { if (!w) return; const f = w * s, o = k * N * 3; for (let j = 0; j < N; j++) { const i = md[j] * 3, e = o + j * 3; a[i] += m[e] * f; a[i + 1] += m[e + 1] * f; a[i + 2] += m[e + 2] * f; } }); P.needsUpdate = true;
  }
  /** Nhìn về một hướng: `x` trái phải, `y` lên xuống, tính bằng radian. */
  nhin(x: number, y: number) { for (const s of ['matT', 'matP']) this.x[s].rotation.set(-y, x, 0); }
  don() { this.da?.dispose(); this.bo.dispose(); }
}
