// Sự kiện ven đường: mỗi bãi trống bày hai cảnh tuổi thơ, người trong cảnh cử động thật, bé bước lại gần thì họ chào và mời xem cùng.
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3, type Object3D } from 'three';
import type { Ctx } from '../art/figures.ts';
import { not, phat, type Kieu, type Ten } from '../audio.ts';
import { mayYeu, nacVe } from '../engine/loop.ts';
import { DAN, ng as danNung, type TenDan } from '../games/duong-lang/canh-9x.ts';
import type { KhungDuong } from '../games/duong-lang/khung-duong.ts';
import type { Dang, Nguoi } from '../games/duong-lang/nguoi3d.ts';
import { luoi, uon } from '../games/duong-lang/vat-lieu.ts';
import { doiMu } from '../nguoi/mu.ts';
import { Clay } from '../stories/clay.ts';
import type { Net } from '../stories/dien-vien.ts';
import { gomManh } from '../thu/gom.ts';
import { coThu } from '../thu/kho-thu.ts';
import { ThuSong, TuDo, type ViecThu } from '../thu/song.ts';
import type { TenThu } from '../thu/thu.ts';
import { CHO_BAI } from './dat.ts';

const { PI, sin, cos, abs, min, max, hypot, random, atan2 } = Math;
/** Ai trong làng: ông, bà, chú, cô, bạn trai, bạn gái. */
export type Vai = 'ong' | 'ba' | 'chu' | 'me' | 'trai' | 'gai';
/** Đồ cầm tay: nặn ra sao, tay nào ('H' là giữa hai tay), nghiêng thế nào, lắc theo thời gian ra sao. */
export interface DoCam { ve: (c: Clay) => void; ben?: 'P' | 'T' | 'H'; g?: [number, number, number]; lac?: (t: number) => [number, number, number]; d?: [number, number, number] }
/** Một người trong cảnh. Trục z dương là phía mặt đường, `g` 0 là quay mặt ra đường. */
export interface NgO {
  v: Vai; x: number; z: number; g: number; /** Dáng trong tu-the.ts; \`tay\` mượn tay của dáng khác. */ d: string; tay?: string; y?: number; cam?: DoCam | DoCam[]; /** Mũ trong mu.ts, có thể kèm màu sau dấu hai chấm. */ mu?: string; net?: Net; /** Không ngoái nhìn bé, vì đang mải việc. */ mai?: boolean;
  /** Tự đi lại: sửa x, z, g, v, y, d ngay trên người ấy mỗi khung hình. */ theo?: (n: NgSong, t: number, dt: number) => void;
}
export interface NgSong { ng: Nguoi; o: NgO; x: number; y: number; z: number; g: number; /** Đang bước nhanh cỡ nào, 0 là đứng làm việc. */ v: number; d: string; tay?: string; /** Ngả người ra sau hay chúi về trước. */ nga: number; lech: number; net: Net; cam: { o: DoCam; m: Object3D }[]; mu: Group | null }
/** Con vật thật trong cảnh. */
export interface ThuO { ten: TenThu; cao: number; x: number; z: number; y?: number; g?: number; r?: number; viec: ViecThu[]; di?: ViecThu; mau?: string }
export type Nhac = readonly (readonly [string, number])[];
export interface SuKien {
  id: string; ten: string; /** Lời kể trong sổ kỷ niệm. */ loi: string;
  /** Câu nói: số là người thứ mấy trong \`ng\`, -1 là bạn đi cùng. */ noi: [number, string][];
  ng: NgO[]; /** Đồ vật đứng yên, nặn chung vào nền bãi. */ ve?: (c: Clay, r: () => number) => void; /** Đồ vật động đậy. */ dong?: (S: San) => void;
  thu?: ThuO[]; /** Đèn: x, y, z, quầng to mấy mét, màu. */ den?: [number, number, number, number, string][]; khoi?: [number, number, number][];
  /** Tiếng động lặp lại: tên, to, cao thêm mấy nửa cung, cách nhau từ mấy tới mấy giây. */ tieng?: [Ten, number, number, number, number][];
  /** Điệu nhạc trong cảnh: tên nốt, dài mấy giây; tên trống là nghỉ. */ nhac?: Nhac; /** Chỗ ngồi xem và dáng xem. */ xem?: [number, number, string]; /** Chỗ mọi người cùng nhìn vào. */ tam?: [number, number, number];
}

/** Người trong làng thay nhau vào các cảnh. Ai đang ở cảnh xa thì được mời sang cảnh gần. */
const DAN_LANG: Record<Vai, Dang[]> = {
  ong: [{ lon: true, gia: true, ao: '#d9cfb8', quan: '#3b3f4a', cao: 1.7 }, { lon: true, gia: true, ao: '#7a6a55', quan: '#2f2a33', cao: 1.74 }],
  ba: [{ lon: true, gia: true, nu: true, ao: '#6b4a5c', quan: '#221d1b', toc: 'bui', cao: 1.6 }, { lon: true, gia: true, nu: true, ao: '#7d5a3c', quan: '#221d1b', toc: 'bui', cao: 1.63 }],
  chu: [{ lon: true, ao: '#5f84a8', quan: '#3b3f4a', cao: 1.8 }, { lon: true, ao: '#5d6f48', quan: '#33362c', cao: 1.77 }, { lon: true, ao: '#e9e2d0', quan: '#4a4038', cao: 1.82 }],
  me: [{ lon: true, nu: true, ao: '#c9607a', quan: '#221d1b', toc: 'bui', cao: 1.66 }, { lon: true, nu: true, ao: '#4f8f8a', quan: '#221d1b', toc: 'bui', cao: 1.68 }, { lon: true, nu: true, ao: '#d98a4a', quan: '#221d1b', toc: 'bui', cao: 1.64 }],
  trai: [{ ao: '#e8a530', aoIn: '#c23a24', quan: '#2f57a4', toc: 'ngan', cao: 1.28 }, { ao: '#fffdf6', balo: true, quan: '#2f6a5a', toc: 'dinh', cao: 1.22 }, { ao: '#4f9d6a', aoIn: '#fff3c4', quan: '#5a4632', toc: 'ngan', cao: 1.32 }, { ao: '#c4523a', aoIn: '#ffd23f', quan: '#3b3f63', toc: 'dinh', cao: 1.18 }],
  gai: [{ ao: '#f3a9bd', aoIn: '#c23a5a', quan: '#4a3a5a', nu: true, toc: 'bim', cao: 1.26 }, { ao: '#fff3dc', aoIn: '#3f8fd0', quan: '#8a3a4a', nu: true, toc: 'duoi', cao: 1.3 }, { ao: '#8fc7d8', aoIn: '#ffd23f', quan: '#3b3f63', nu: true, toc: 'bim', cao: 1.2 }, { ao: '#e8705a', aoIn: '#fff3dc', quan: '#2b4a3a', nu: true, cao: 1.24 }],
};
/** Máy yếu thì ít người cử động hơn, số còn lại là hình đứng yên. */
const SO_NGUOI = (): Record<Vai, number> => (mayYeu() ? { ong: 1, ba: 1, chu: 2, me: 2, trai: 2, gai: 2 } : { ong: 2, ba: 2, chu: 3, me: 3, trai: 4, gai: 4 });
/** Mỗi cảnh nhiều nhất mấy người cử động. */
const TOI_DA = () => (mayYeu() ? 4 : 8);
const NGOI = /^(ngoi|chum|ghe|quy|cuoi|nam)$/;
const nungCua = (o: NgO): TenDan => { const n = NGOI.test(o.d), reo = /^(reo|nhay|vay|gio)$/.test(o.d); return o.v === 'ong' ? (n ? 'ongNgoi' : 'ong') : o.v === 'ba' ? (n ? 'baNgoi' : 'ba') : o.v === 'chu' ? (n ? 'chuNgoi' : 'chu') : o.v === 'me' ? (n ? 'meNgoi' : 'me') : o.v === 'trai' ? (n ? 'traiNgoi' : reo ? 'traiReo' : 'trai') : n ? 'gaiNgoi' : reo ? 'gaiReo' : 'gai'; };
void DAN;
/** Hai cảnh trong một bãi chia nhau người biết cử động: lần lượt mỗi bên lấy một, hết người thì ai còn lại là hình đứng yên. */
export function chiaNguoi(cap: readonly (SuKien | undefined)[]): Set<number>[] {
  const con = { ...SO_NGUOI() }, T = TOI_DA(), ra = cap.map(() => new Set<number>()); for (let i = 0; i < 20; i++) cap.forEach((e, k) => { const o = e?.ng[i]; if (o && ra[k].size < T && con[o.v] > 0) { con[o.v]--; ra[k].add(i); } }); return ra;
}

/** Phần đứng yên của một sự kiện, nặn vào nền bãi. `j` là bên nào của đường, `song` là những người sẽ cử động nên không nặn. */
export function nanSuKien(c: Clay, e: SuKien, j: 0 | 1, r: () => number, song: Set<number>) {
  const { x, z } = CHO_BAI[j]; c.at(x, 0.05, z, j ? -PI / 2 : PI / 2, 1, () => { e.ve?.(c, r); e.ng.forEach((o, i) => { if (!song.has(i) && !o.theo) danNung(c, nungCua(o), o.x, o.z, o.g, (o.y ?? 0) + (o.d === 'ngoi' ? -0.28 : 0)); }); });
}

/** Sân khấu của một sự kiện đang diễn. Toạ độ tính theo sân: x dọc đường, z dương ra phía đường. */
export class San {
  readonly goc = new Group(); t = 0; dt = 0; /** Bé đứng gần cỡ nào: 1 là sát bên, 0 là ngoài tầm. */ gan = 0; readonly nguoi: (NgSong | null)[]; readonly e: SuKien; readonly K: KhungDuong; private viec: ((dt: number) => void)[] = []; private don_: (() => void)[] = []; readonly thu: { n: ThuSong; td: TuDo; o: ThuO }[] = []; private X = 0; private Z = 0; private G: number;
  constructor(K: KhungDuong, e: SuKien, j: 0 | 1) { this.K = K; this.e = e; this.nguoi = e.ng.map(() => null); this.G = this.goc.rotation.y = j ? -PI / 2 : PI / 2; this.goc.position.y = 0.05; K.scene.add(this.goc); }
  /** Dắt con vật thứ `i` theo người, thay cho để nó tự đi. */
  dan(i: number, x: number, z: number, g: number, v: number) { const q = this.thu[i]; if (!q) return; const [a, b] = this.ra(x, z); q.td.ve(a, 0.05 + (q.o.y ?? 0), b, this.G + g); q.n.viec = v > 0 ? 'di' : 'dung'; q.n.v = v; }
  dat(x: number, z: number) { const doi = x !== this.X || z !== this.Z; this.X = x; this.Z = z; this.goc.position.x = x; this.goc.position.z = z; if (doi) for (const q of this.thu) { const [a, b] = this.ra(q.o.x, q.o.z); q.td.ve(a, 0.05 + (q.o.y ?? 0), b, this.G + (q.o.g ?? random() * 6)); } }
  /** Đổi chỗ trong sân ra chỗ trong làng. */
  ra(x: number, z: number): [number, number] { const s = sin(this.G), k = cos(this.G); return [this.X + x * k + z * s, this.Z - x * s + z * k]; }
  vao(x: number, z: number): [number, number] { const s = sin(this.G), k = cos(this.G), a = x - this.X, b = z - this.Z; return [a * k - b * s, a * s + b * k]; }
  get huong() { return this.G; }
  /** Vật tự động đậy: nặn một lần, mỗi khung hình chỉnh chỗ. */
  vat(ve: (c: Clay) => void, x = 0, y = 0, z = 0, tick?: (o: Object3D, t: number, dt: number) => void) { const c = new Clay(); ve(c); const m = luoi(c, false); m.position.set(x, y, z); this.goc.add(m); this.don_.push(() => this.K.bo(m)); if (tick) { tick(m, 0, 0); this.viec.push((dt) => tick(m, this.t, dt)); } return m; }
  /** Việc làm mỗi khung hình. */
  moi(f: (t: number, dt: number) => void) { this.viec.push((dt) => f(this.t, dt)); }
  /** Lặp lại sau từng quãng, từ `a` tới `b` giây. */
  cu(a: number, b: number, f: () => void) { let c = random() * b; this.viec.push((dt) => { if ((c -= dt) < 0) { c = a + random() * (b - a); f(); } }); }
  /** Tấm màn sáng: phim, ti vi, bóng tay. `ve` vẽ lại mỗi giây `fps` lần. */
  man(w: number, h: number, px: number, x: number, y: number, z: number, ve: (c: Ctx, t: number, W: number, H: number) => void, fps = 8, g = 0) {
    const el = document.createElement('canvas'), W = (el.width = px), H = (el.height = Math.round((px * h) / w)), c = el.getContext('2d')!, map = new CanvasTexture(el); map.colorSpace = SRGBColorSpace; const vl = uon(new MeshBasicMaterial({ map, fog: false })), m = new Mesh(new PlaneGeometry(w, h, 6, 4), vl); m.frustumCulled = false; m.position.set(x, y, z); m.rotation.y = g; this.goc.add(m); let cho = 0; ve(c, 0, W, H); if (mayYeu()) fps = min(fps, 5);
    this.viec.push((dt) => { if ((cho -= dt) > 0 || !this.thay) return; cho = 1 / fps; ve(c, this.t, W, H); map.needsUpdate = true; }); this.don_.push(() => { m.removeFromParent(); m.geometry.dispose(); vl.dispose(); map.dispose(); }); return m;
  }
  /** Sự kiện có nằm trong khung nhìn không. */ thay = true;
  /** Tiếng phát ra từ sân, bé ở xa thì nhỏ dần rồi mất. */
  keu(ten: Ten, to = 0.5, cao = 0, k: Kieu = {}) { if (this.gan <= 0) return; phat(ten, { to: to * this.gan, cao, ben: this.ben, ...k }); }
  /** Lệch trái hay lệch phải so với tai bé. */ ben = 0;
  /** Bụi, trấu, giọt nước bắn ra. */
  bui(x: number, y: number, z: number, mau: string, o: { vx?: number; vy?: number; vz?: number; co?: number; dai?: number; g?: number; det?: boolean } = {}) { if (!this.thay) return; const [a, b] = this.ra(x, z), s = sin(this.G), k = cos(this.G), vx = o.vx ?? 0, vz = o.vz ?? 0; (o.det ? this.K.det : this.K.tron).them(a, y + 0.05, b, vx * k + vz * s, o.vy ?? 0.4, -vx * s + vz * k, o.co ?? 0.06, mau, o.dai ?? 0.8, o.g ?? 2); }
  dien(e: SuKien) { for (const o of e.thu ?? []) if (coThu(o.ten) && this.thu.length < (mayYeu() ? 1 : 4)) { const n = new ThuSong(o.ten, { cao: o.cao, mau: o.mau, boc: uon, nhe: true }).coBong(uon); gomManh(n.b); this.K.scene.add(n.root); const td = new TuDo(n, { r: o.r ?? 0, viec: o.viec, di: o.di }), [a, b] = this.ra(o.x, o.z); td.ve(a, 0.05 + (o.y ?? 0), b, this.G + (o.g ?? random() * 6)); this.thu.push({ n, td, o }); } e.dong?.(this); }
  buoc(t: number, dt: number) { this.t = t; this.dt = dt; for (const f of this.viec) f(dt); for (const q of this.thu) { q.n.root.visible = this.thay; if (this.thay) q.td.tick(t, dt); } this.goc.visible = this.thay; }
  don() { for (const f of this.don_) f(); this.goc.removeFromParent(); for (const q of this.thu) { q.n.root.removeFromParent(); q.n.don(); } }
}

interface NguoiLang { ng: Nguoi; vai: Vai; giu: { s: Dien; i: number } | null; mu: Map<string, Group> }
/** Một sự kiện đang ở gần: sân, chỗ trong làng. */
export interface Dien { e: SuKien; so: number; S: San; x: number; z: number; xa: number; daChao: number; cau: number; noiT: number; not: number; notT: number; keuT: number[] }
/** Chỗ của một sự kiện trên vòng làng: khúc thứ mấy, bên nào. */
export interface ChoSuKien { e: SuKien; khuc: number; j: 0 | 1 }

export class HoiLang {
  private K: KhungDuong; readonly ds: ChoSuKien[]; private song: Set<number>[] = []; private dai: number; private khuc: number; private lang: NguoiLang[] = []; dien: Dien[] = []; private hen: Vai[] = []; private mat = new Vector3(); private tamV = new Map<Dien, Vector3>(); private boDo: (() => void)[] = [];
  /** Sự kiện gần nhất mà bé với tới xem được. */ gan: Dien | null = null; noi: (ng: Nguoi | null, chu: string) => void = () => {}; private camM = new Map<string, Object3D>();
  constructor(K: KhungDuong, ds: ChoSuKien[], dai: number, khuc: number) { this.K = K; this.ds = ds; this.dai = dai; this.khuc = khuc; ds.forEach((c, i) => { if (this.song[i]) return; const k = ds.findIndex((q, m) => m > i && q.khuc === c.khuc), [a, b] = chiaNguoi([c.e, ds[k]?.e]); this.song[i] = a; if (k > 0) this.song[k] = b; }); const n = SO_NGUOI(); for (const v of Object.keys(n) as Vai[]) for (let i = 0; i < n[v]; i++) this.hen.push(v); void nacVe; }
  /** Dựng dần người trong làng lúc màn hình còn che. Trả về true khi đã đủ. */
  dungNguoi() { const v = this.hen.shift(); if (v) { const i = this.lang.filter((q) => q.vai === v).length, ng = this.K.nguoi({ ...DAN_LANG[v][i], nhe: true }); ng.hien(false); this.lang.push({ ng, vai: v, giu: null, mu: new Map() }); } return !this.hen.length; }
  get nguoi() { return this.lang.map((q) => q.ng); }
  /** Chỗ của sự kiện ở vòng gần bé nhất. */
  cho(c: ChoSuKien, s: number): [number, number] { const p = CHO_BAI[c.j], s0 = c.khuc * this.khuc - p.z; return [p.x, -(s0 + Math.round((s - s0) / this.dai) * this.dai)]; }
  /** Phần của vòng làng, cho bản đồ nhỏ. */ phan(c: ChoSuKien) { return ((c.khuc * this.khuc - CHO_BAI[c.j].z) / this.dai) % 1; }

  buoc(t: number, dt: number, bx: number, bz: number, dauBe: Vector3, tuMo: number) {
    const s = -bz, cam = this.K.cam.position; let mo = 0;
    for (const c of this.ds) { const [x, z] = this.cho(c, s), xa = hypot(x - bx, z - bz), co = this.dien.find((d) => d.so === this.ds.indexOf(c)); if (!co && xa < 40 && mo < tuMo) { mo++; const S = new San(this.K, c.e, c.j); S.dat(x, z); S.dien(c.e); this.dien.push({ e: c.e, so: this.ds.indexOf(c), S, x, z, xa, daChao: -99, cau: 0, noiT: 1.2, not: 0, notT: 0, keuT: (c.e.tieng ?? []).map((q) => random() * q[4]) }); } else if (co) { co.x = x; co.z = z; co.xa = xa; co.S.dat(x, z); } }
    this.dien = this.dien.filter((d) => { if (d.xa < 47) return true; this.tra(d); d.S.don(); this.tamV.delete(d); return false; });
    this.dien.sort((a, b) => a.xa - b.xa); this.gan = this.dien[0] && this.dien[0].xa < 7.4 ? this.dien[0] : null;
    for (const d of this.dien) { const S = d.S; S.thay = this.K.trongTam(d.z - 6, d.z + 6, d.x + 6, d.x - 6); S.gan = max(0, 1 - max(0, d.xa - 4) / 15); S.ben = max(-0.8, min(0.8, (d.x - cam.x) * 0.06)); S.buoc(t, dt); }
    this.xepNguoi(); for (const d of this.dien) { this.dien1(d, t, dt, bx, bz, dauBe); this.tiengCua(d, dt); }
  }
  /** Ai diễn ở cảnh nào: cảnh đang thấy và ở gần được chọn trước, thiếu người thì rút từ cảnh khuất sau lưng. */
  private xepNguoi() {
    for (const d of this.dien) { if (!d.S.thay && d.xa > 12) continue; let xin = 0;
      for (const i of this.song[d.so]) { const o = d.e.ng[i]; if (d.S.nguoi[i] || xin > 2) continue; let q = this.lang.find((x) => x.vai === o.v && !x.giu); if (!q) { let xaNhat = -1; for (const x of this.lang) if (x.vai === o.v && x.giu && x.giu.s !== d && !x.giu.s.S.thay && x.giu.s.xa > max(12, d.xa * 0.8) && x.giu.s.xa > xaNhat) { q = x; xaNhat = x.giu.s.xa; } if (q) this.buong(q); } if (q) { this.giao(q, d, i); xin++; } }
    }
  }
  private giao(q: NguoiLang, d: Dien, i: number) {
    const o = d.e.ng[i]; q.giu = { s: d, i }; let mu: Group | null = null; if (o.mu && q.ng.that) { mu = q.mu.get(o.mu) ?? null; if (!mu) { const [k, m] = o.mu.split(':'); mu = doiMu(q.ng.that, k, m); q.mu.set(o.mu, mu); } mu.visible = true; }
    const cam = (o.cam ? (Array.isArray(o.cam) ? o.cam : [o.cam]) : []).map((x, k) => { const key = `${d.e.id}/${i}/${k}`; let m = this.camM.get(key); if (!m) { const c = new Clay(); x.ve(c); m = luoi(c, false); this.camM.set(key, m); this.boDo.push(() => this.K.bo(m!)); } this.K.scene.add(m); m.rotation.order = 'YXZ'; m.visible = true; return { o: x, m }; });
    q.ng.hien(true); q.ng.thang(); q.ng.root.rotation.set(0, 0, 0); q.ng.root.rotation.order = 'YXZ'; d.S.nguoi[i] = { ng: q.ng, o, x: o.x, y: o.y ?? 0, z: o.z, g: o.g, v: 0, d: o.d, tay: o.tay, nga: 0, lech: i * 1.37 + d.so, net: o.net ?? 'vui', cam, mu };
  }
  private buong(q: NguoiLang) { const g = q.giu; if (!g) return; const n = g.s.S.nguoi[g.i]; g.s.S.nguoi[g.i] = null; q.giu = null; if (n) { for (const c of n.cam) c.m.removeFromParent(); if (n.mu) n.mu.visible = false; } if (q.ng.that) q.ng.that.nhinToi = null; q.ng.root.rotation.set(0, 0, 0); q.ng.hien(false); }
  private tra(d: Dien) { for (const q of this.lang) if (q.giu?.s === d) this.buong(q); }
  private dien1(d: Dien, t: number, dt: number, bx: number, bz: number, dauBe: Vector3) {
    const S = d.S, G = S.huong, e = d.e; let tam = this.tamV.get(d); if (e.tam) { if (!tam) this.tamV.set(d, (tam = new Vector3())); const [a, b] = S.ra(e.tam[0], e.tam[2]); tam.set(a, e.tam[1], b); }
    S.nguoi.forEach((n, i) => {
      if (!n) return; const [x0, z0] = S.ra(n.x, n.z), cam = this.K.cam.position, hien = S.thay && (hypot(x0 - cam.x, z0 - cam.z) > 0.95 || cam.y > n.y + 2.3); /* máy quay sát ngay người nào thì tạm cất người ấy cho khỏi che */ n.ng.hien(hien); for (const c of n.cam) c.m.visible = hien; if (n.mu) n.mu.visible = hien; if (!hien) return; n.o.theo?.(n, t, dt); const [x, z] = S.ra(n.x, n.z), r = n.ng.root, nam = n.d === 'nam';
      n.ng.dat(x, 0.05 + n.y + (nam ? 0.13 * n.ng.cao * 0.62 : 0), z, G + n.g, 1, 1); if (n.v > 0.1) n.ng.chay(dt, n.v); else n.ng.cuChi(dt, t + n.lech, n.d, n.tay); r.rotation.y = G + n.g; r.rotation.x = nam ? -PI / 2 : n.nga; n.ng.bong.position.y = 0.075; n.ng.bong.visible = !nam && n.y < 0.5; n.ng.net(n.net);
      const that = n.ng.that; if (that) { const gan = hypot(x - bx, z - bz), k = (t * 0.13 + i * 0.37) % 1; that.nhinToi = !n.o.mai && gan < 5.5 && k < (gan < 3.4 ? 0.7 : 0.4) ? this.mat.copy(dauBe) : tam && !nam ? tam : null; }
      if (n.cam.length) { r.updateMatrixWorld(); for (const c of n.cam) { const p = c.m.position, b = c.o.ben ?? 'T'; if (that) { if (b === 'H') { that.long('T', p); p.add(that.long('P', V)).multiplyScalar(0.5); } else that.long(b, p); } else p.set(x + sin(G + n.g) * 0.25, 0.7, z + cos(G + n.g) * 0.25); const [a, u, w] = c.o.g ?? [0, 0, 0], l = c.o.lac?.(t + n.lech) ?? [0, 0, 0]; c.m.rotation.set(a + l[0], G + n.g + u + l[1], w + l[2]); if (c.o.d) p.add(V.set(...c.o.d).applyAxisAngle(TREN, G + n.g)); } }
    });
    // Lên tiếng khi bé lại gần, rồi thỉnh thoảng nói thêm
    if (d.xa < 7.2 && e.noi.length) { d.noiT -= dt; if (d.noiT < 0 && (d === this.gan || !this.gan)) { const [i, chu] = e.noi[d.cau % e.noi.length], n = i >= 0 ? S.nguoi[i] : null; if (i >= 0 && !n) { d.cau++; d.noiT = 0.4; return; } this.noi(n?.ng ?? null, chu); if (n?.ng.that) n.ng.that.nhinToi = this.mat.copy(dauBe); d.cau++; d.noiT = d.cau % e.noi.length ? 4.6 + random() * 2.2 : 11 + random() * 6; } } else if (d.xa > 12) { d.cau = 0; d.noiT = 0.7; }
  }
  private tiengCua(d: Dien, dt: number) {
    const e = d.e, S = d.S; e.tieng?.forEach((q, k) => { if ((d.keuT[k] -= dt) < 0) { d.keuT[k] = q[3] + random() * (q[4] - q[3]); if (S.gan > 0.1) S.keu(q[0], q[1], q[2] + (random() - 0.5) * 0.8); } });
    if (!e.nhac || d.xa > 12) { d.not = 0; d.notT = 0.4; return; } d.notT -= dt; if (d.notT < 0) { const [ten, dai] = e.nhac[d.not % e.nhac.length]; for (const x of ten.split('+')) { const m = /^(tranh|trung|sao|chuong|ken)(\d+)$/.exec(x); if (m) { if (S.gan > 0) not(m[1] as 'sao', Number(m[2]), { to: 0.6 * S.gan, ben: S.ben, dai: max(0.35, dai * 1.5) }); } else if (x) S.keu(x as Ten, /^trong/.test(x) ? 0.5 : 0.62); } d.not++; d.notT += dai; if (d.notT < -0.3) d.notT = 0; }
  }
  /** Có ai trong cảnh đứng ngay chỗ này không, để bé không đi xuyên qua người. */
  vuong(x: number, z: number, r = 0.46) { for (const d of this.dien) if (d.xa < 14) for (const n of d.S.nguoi) if (n && n.v < 0.1 && n.y < 0.6) { const [a, b] = d.S.ra(n.x, n.z); if (hypot(a - x, b - z) < r) return true; } return false; }
  /** Đèn đang sáng trong những cảnh nhìn thấy. */
  *den(): Generator<[number, number, number, number, string]> { for (const d of this.dien) if (d.S.thay && d.xa < 34) for (const [x, y, z, r, m] of d.e.den ?? []) { const [a, b] = d.S.ra(x, z); yield [a, y + 0.05, b, r, m]; } }
  *khoi(): Generator<[number, number, number]> { for (const d of this.dien) if (d.S.thay && d.xa < 26) for (const [x, y, z] of d.e.khoi ?? []) { const [a, b] = d.S.ra(x, z); yield [a, y, b]; } }
  don() { for (const d of this.dien) { this.tra(d); d.S.don(); } this.dien = []; for (const f of this.boDo) f(); this.camM.clear(); for (const q of this.lang) this.K.duoi(q.ng); this.lang = []; }
}
const V = new Vector3(), TREN = new Vector3(0, 1, 0);
void abs; void atan2;
