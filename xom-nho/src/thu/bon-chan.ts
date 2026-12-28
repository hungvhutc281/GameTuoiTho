// Khung chung cho con vật bốn chân: thân, đầu, hàm, đuôi, tai, mỗi chân ba đốt; da liền một khối phủ bên ngoài.
import { Color, DoubleSide, Group, type Material, Mesh, MeshLambertMaterial, type MeshLambertMaterialParameters, type Bone, Skeleton, SkinnedMesh, SphereGeometry, BufferGeometry, BufferAttribute, Matrix4 } from 'three';
import { mayYeu, nacVe } from '../engine/loop.ts';
import { nhaChung } from '../nguoi/kho.ts';
import { nan, thanhLuoi, toiDa, toLong, toLop, type Da, type Khoi, type P3 } from './nan.ts';

export const X = { than: 0, dau: 1, ham: 2, duoi: 3, duoi2: 4, taiT: 5, taiP: 6, dui: 7, cang: 11, co: 15 } as const;
export type RGB = readonly [number, number, number];
/** Mọi toạ độ là của con vật đứng yên, chân ở 0, mặt quay về +z. Chân xếp: trước trái (x âm), trước phải, sau trái, sau phải. */
export interface Giong {
  than: P3; dau: P3; ham: P3; duoi: P3; duoi2: P3; tai: P3;
  /** Khớp của một bên, x dương: [trước, sau]. */ dui: readonly [P3, P3]; goi: readonly [P3, P3]; co: readonly [P3, P3];
  /** Khối cơ; `doi` true thì thêm bên kia. Khớp chân viết theo số 0 (trước) và 1 (sau). */ khoi: (Omit<Khoi, 'x'> & { x: 'than' | 'dau' | 'ham' | 'duoi' | 'duoi2' | 'tai' | 'dui0' | 'dui1' | 'goi0' | 'goi1' | 'co0' | 'co1' | 'gay' | `+${string}`; doi?: boolean })[];
  /** Khớp cổ cho con vật cổ dài: cúi xuống ăn cỏ, uống nước. */ gay?: P3;
  /** Khớp phụ như vòi voi: tên, gắn vào khớp nào, ở đâu. */ phu?: readonly (readonly [string, string, P3])[];
  /** Mặt đất nằm ở độ cao này trong bản nặn. */ nen?: number;
  /** Hai chân sau gắn vào khớp phụ này thay vì thân (rồng). */ sau?: string; /** Bề mặt: lông thú, lông vũ, vảy, da trơn. */ be?: 'long' | 'vu' | 'vay' | 'tron';
  buoc: number; mem?: number; day?: number;
  mat: { p: P3; r: number; mau: string; ngang?: number };
}
export const rgb = (c: string): RGB => { const k = new Color(c); return [k.r, k.g, k.b]; };
export const pha = (a: RGB, b: RGB, k: number): RGB => { k = Math.min(1, Math.max(0, k)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
/** Đốm loang tự nhiên trên lông. */
export const loang = (x: number, y: number, z: number) => Math.sin(x * 9.1 + y * 5.3 + 1.7) * Math.sin(z * 7.7 - y * 3.1) + 0.5 * Math.sin(z * 17.3 + x * 11 + y * 9);

export interface Khuon { d: Da; /** Hàm dưới rời ra để há miệng được. */ h: Da | null; mat: number }
const da = new Map<string, Khuon>();
/** Nạp sẵn khuôn đã nặn từ trước, khỏi phải nặn trong máy người chơi. */
export const napKhuon = (ten: string, yeu: boolean, k: Khuon) => { da.set(ten + +yeu, k); };
export const coKhuon = (ten: string, yeu = mayYeu() || nacVe() >= 2) => da.has(ten + +yeu);
export const layKhuon = (ten: string, yeu: boolean) => da.get(ten + +yeu);
export const khoiCua = (g: Giong) => { const ks: Khoi[] = []; for (const { doi, x, ...q } of g.khoi) for (const s of doi ? [-1, 1] : [1]) { const l = (p: P3): P3 => [p[0] * s, p[1], p[2]], n = s > 0 ? 1 : 0, ch = /^(dui|goi|co)([01])$/.exec(x), so = ch ? X[ch[1] === 'goi' ? 'cang' : (ch[1] as 'dui' | 'co')] + 2 * +ch[2] + n : x === 'tai' ? X.taiT + n : x === 'gay' ? 19 : x[0] === '+' ? 20 + (g.phu ?? []).findIndex((e) => e[0] === x.slice(1)) : X[x as 'than']; ks.push({ ...q, a: l(q.a), b: q.b && l(q.b), x: so }); } return ks; };
/** Nặn một con: da liền, hàm rời, và độ lồi của mắt. */
export function nanKhuon(g: Giong, yeu: boolean, min_ = 1): Khuon {
  const ks = khoiCua(g), dau = ks.filter((q) => q.x !== X.ham), ham = ks.filter((q) => q.x === X.ham), m = g.mat, a = m.ngang ?? 0.6, mem = g.mem ?? 0.022; let e = -0.06; while (e < 0.09 && toiDa(dau, mem, m.p[0] + Math.sin(a) * e, m.p[1], m.p[2] + Math.cos(a) * e) < -m.r * 0.42) e += 0.0015; /* con mắt nằm đúng mặt da, lộ chừng một phần ba */
  return { d: nan(dau, g.buoc * (yeu ? 1.6 : 1) * min_, mem), h: ham.length ? nan(ham, g.buoc * (yeu ? 0.75 : 0.5), mem * 0.45) : null, mat: e };
}
export class BonChan {
  readonly root = new Group(); readonly than = new Group(); readonly dau = new Group(); readonly ham = new Group(); readonly duoi = new Group(); readonly duoi2 = new Group(); readonly tai: Group[] = []; readonly dui: Group[] = []; readonly cang: Group[] = []; readonly co: Group[] = []; readonly gay = new Group(); readonly phu: Record<string, Group> = {};
  readonly g: Giong; readonly da: SkinnedMesh; private bo: Skeleton; private rieng: { dispose(): void }[] = []; readonly boc: <T extends Material>(m: T) => T; private mi: Mesh[] = []; private cauMat: Group[] = []; /** Cánh chim đang xoè; gập lại thì ẩn đi. */ readonly canh: Group[] = []; readonly chuan: number[] = [];
  constructor(ten: string, g: Giong, mau: Parameters<typeof thanhLuoi>[1], boc: <T extends Material>(m: T) => T = (m) => m, mi: string = '#8a5a2e', nhe = false) {
    this.g = g; this.boc = boc; const tru = (a: P3, b: P3): [number, number, number] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], K = (o: Group, p: P3, cha: Group, pc: P3) => { o.position.set(...tru(p, pc)); cha.add(o); };
    this.than.position.set(...g.than); this.root.add(this.than); if (g.gay) { K(this.gay, g.gay, this.than, g.than); K(this.dau, g.dau, this.gay, g.gay); } else { K(this.dau, g.dau, this.than, g.than); this.than.add(this.gay); } K(this.ham, g.ham, this.dau, g.dau); K(this.duoi, g.duoi, this.than, g.than); K(this.duoi2, g.duoi2, this.duoi, g.duoi); for (const s of [-1, 1]) { const o = new Group(); K(o, [g.tai[0] * s, g.tai[1], g.tai[2]], this.dau, g.dau); this.tai.push(o); }
    const sau: [Group, P3][] = []; for (const k of [0, 1]) for (const s of [-1, 1]) { const q = (p: P3): P3 => [p[0] * s, p[1], p[2]], a = new Group(), b = new Group(), c = new Group(); K(a, q(g.dui[k]), this.than, g.than); if (k && g.sau) sau.push([a, q(g.dui[k])]); K(b, q(g.goi[k]), a, q(g.dui[k])); K(c, q(g.co[k]), b, q(g.goi[k])); this.dui.push(a); this.cang.push(b); this.co.push(c); }
    const cho = new Map<string, [Group, P3]>([['than', [this.than, g.than]], ['dau', [this.dau, g.dau]], ['ham', [this.ham, g.ham]], ['duoi', [this.duoi, g.duoi]], ['duoi2', [this.duoi2, g.duoi2]], ['gay', [this.gay, g.gay ?? g.than]]]); for (const [t, cha, p] of g.phu ?? []) { const o = new Group(), [c, pc] = cho.get(cha)!; K(o, p, c, pc); this.phu[t] = o; cho.set(t, [o, p]); } for (const [a, p] of sau) { const [c, pc] = cho.get(g.sau!)!; K(a, p, c, pc); }
    const yeu = nhe || mayYeu() || nacVe() >= 2, khoa = ten + +yeu; let o = da.get(khoa);
    if (!o) { o = nanKhuon(g, yeu); da.set(khoa, o); }
    // Mặt trên của hàm và vòm miệng tô đỏ sẫm, há ra mới thấy
    const hk = khoiCua(g).filter((q) => q.x === X.ham), DO = rgb('#6d2420'), hm = (g.mem ?? 0.022) * 0.45, mau2: typeof mau = hk.length ? (x, y, z, m, ny, nx, nz) => { const c = mau(x, y, z, m, ny, nx, nz); const k = ny > -0.3 ? 0 : Math.min(1, (-0.3 - ny) * 3) * Math.min(1, Math.max(0, 1.1 - toiDa(hk, hm, x, y, z) / (g.buoc * 0.6))); return k ? pha(c, DO, k) : c; } : mau;
    const hinh = thanhLuoi(o.d, mau2, g.day, g.be === 'vay'); this.rieng.push(hinh); this.root.updateMatrixWorld(true); const xs = [this.than, this.dau, this.ham, this.duoi, this.duoi2, ...this.tai, ...this.dui, ...this.cang, ...this.co, this.gay, ...Object.values(this.phu)] as unknown as Bone[]; this.bo = new Skeleton(xs, xs.map((b) => b.matrixWorld.clone().invert())); this.da = new SkinnedMesh(hinh, this.chat({ map: g.be === 'vu' || g.be === 'vay' ? toLop(g.be) : g.be === 'tron' ? null : toLong(), vertexColors: true })); this.da.bind(this.bo, new Matrix4()); this.root.add(this.da); this.vao(this.da); this.than.position.y -= g.nen ?? 0;
    if (o.h) { const nm = 1 + Math.max(...g.khoi.map((q) => q.m ?? 0)), hh = thanhLuoi(o.h, (x, y, z, m, ny, nx, nz) => (ny > 0.75 ? DO : mau(x, y, z, (k) => (k < nm ? m(k) : 0), ny, nx, nz)), g.day, g.be === 'vay'); hh.deleteAttribute('skinIndex'); hh.deleteAttribute('skinWeight'); this.gan(this.ham, g.ham, hh, this.da.material as Material, [0, 0, 0]); }
    // Mắt: nhãn cầu ướt có con ngươi, đốm sáng, mí khép xuống được
    const m = g.mat, e = o.mat, qc = new SphereGeometry(1, 14, 10), mk = this.chat({ color: m.mau, emissive: new Color(m.mau).multiplyScalar(0.12) }), den = this.chat({ color: '#0d0806' }), sang = this.chat({ color: '#ffffff', emissive: '#ffffff' }), lv = this.chat({ color: mi, side: DoubleSide }), nua = new SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2); this.rieng.push(qc, nua);
    for (const s of [-1, 1]) { const o = new Group(); o.position.set(...tru([(m.p[0] + Math.sin(m.ngang ?? 0.6) * e) * s, m.p[1], m.p[2] + Math.cos(m.ngang ?? 0.6) * e], g.dau)); o.rotation.y = s * (m.ngang ?? 0.6); const them = (h: BufferGeometry, v: Material, x: number, y: number, z: number, r: number | P3) => { const e = new Mesh(h, v); e.position.set(x * m.r, y * m.r, z * m.r); if (typeof r === 'number') e.scale.setScalar(r * m.r); else e.scale.set(r[0] * m.r, r[1] * m.r, r[2] * m.r); this.vao(e); e.castShadow = false; o.add(e); return e; }; them(qc, mk, 0, 0, 0, 1); them(qc, den, 0, 0, 0.52, [0.56, 0.6, 0.56]); them(qc, sang, -0.3 * s + 0.1, 0.36, 0.95, 0.15); const vien = them(qc, den, 0, 0, -0.16, [1.2, 1.08, 0.98]); void vien; const tren = them(nua, lv, 0, 0, 0, 1.12); tren.rotation.x = -0.5; this.mi.push(tren); this.dau.add(o); this.cauMat.push(o); }
  }
  chat(o: MeshLambertMaterialParameters) { const m = this.boc(new MeshLambertMaterial(o)); this.rieng.push(m); return m; }
  nho(...o: { dispose(): void }[]) { this.rieng.push(...o); }
  vao(m: Mesh) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = m === this.da; return m; }
  /** Gắn thêm một món đã tô màu vào khớp, toạ độ theo con vật đứng yên. */
  gan(k: Group, goc: P3, h: BufferGeometry, v: Material, p: P3 = goc) { const m = this.vao(new Mesh(h, v)); m.position.set(p[0] - goc[0], p[1] - goc[1], p[2] - goc[2]); k.add(m); this.rieng.push(h); return m; }
  /** Mí mắt: 0 mở to, 1 nhắm; `gian` thì mí xệ chéo vào trong. */
  matNham(nham: number, gian = 0) { this.mi.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.set(-0.62 + nham * 1.75 + Math.max(0, gian) * 0.22, 0, s * gian * 0.42); }); }
  liecMat(x: number, y: number) { this.cauMat.forEach((o, i) => { o.rotation.y = (i ? 1 : -1) * (this.g.mat.ngang ?? 0.6) + x; o.rotation.x = y; }); }
  /** Xoè cánh: 0 gập sát mình, 1 dang hết. */
  xoe(k: number) { for (const c of this.canh) { c.visible = k > 0.03; const r = 0.2 + 0.8 * k; c.scale.set(r, 1, 0.45 + 0.55 * k); c.position.x = -((c.userData.lui as number) ?? 0) * (1 - r); } }
  don() { this.bo.dispose(); for (const r of this.rieng) r.dispose(); }
}
/** Vành tai mỏng: hai mặt, mặt trong hồng. Gốc ở (0,0,0), ngọn lên +y, lòng tai quay về +z. */
export function vanhTai(rong: number, cao: number, cong = 0.5, cup = 0): BufferGeometry {
  const nu = 8, nv = 7, P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = []; for (const mat of [0, 1]) { const b = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * 2, v = j / nv, w = rong * (1 - v ** 1.7) * (0.92 + 0.35 * Math.sin(v * 2.6)), a = u * (1.25 - v * 0.4), cu = cup * v * v; P.push(Math.sin(a) * w, v * cao * Math.cos(cu * 0.8), -Math.cos(a) * w * cong + (mat ? 0.004 : 0) + cu * cao * 0.6 + w * cong * 0.4); N.push((mat ? -1 : 1) * Math.sin(a) * 0.8, 0.15, (mat ? 1 : -1) * Math.cos(a)); U.push(v * 0.4, i / nu); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + j * (nu + 1) + i, t = [q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1]; I.push(...(mat ? t : [t[0], t[2], t[1], t[3], t[5], t[4]])); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); const n = P.length / 6; g.setIndex(I); g.addGroup(0, (I.length / 2) | 0, 0); g.addGroup((I.length / 2) | 0, (I.length / 2) | 0, 1); void n; void nhaChung; return g;
}
