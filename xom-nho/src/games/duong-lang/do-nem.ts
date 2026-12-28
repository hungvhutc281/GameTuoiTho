// Đồ để ném và bắn trong các trò 9x: dép tổ ong, cục đất, cục bùn, súng phốc bắn quả xoan, khúc xương.
// Kéo nút ra để ngắm, đường bay hiện bằng chấm tròn, thả tay là ném. Chạm nhanh thì tự ngắm.
import { baySan, depThat } from './vat-that-3d.ts';
import type { Object3D } from 'three';
import { phat } from '../../audio.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import { TAU, clamp } from '../../engine/util.ts';
import type { Clay, V3 } from '../../stories/clay.ts';
import { TRE } from '../../stories/models.ts';
import { NHO, QUY } from './canh.ts';
import type { KhungDuong } from './khung-duong.ts';
import { dep, type Nguoi } from './nguoi3d.ts';
import { co, goc, trong, veNutTron, type Hinh, type Nut } from './nut-bam.ts';
import { OngNhom, type CachNhom } from './ong-nhom.ts';
import { veQue } from './que.ts';
import { chuTo, chuVua } from './ve-tren.ts';

const { sin, cos, max, hypot, atan2, abs, ceil } = Math;
export type TenDoNem = 'dep' | 'dat' | 'bun' | 'sung' | 'xuong' | 'oi' | 'ngo' | 'giay' | 'cua' | 'que' | 'vong' | 'khoai';
/** v: bay nhanh mấy mét mỗi giây; g: rơi nặng hay nhẹ; ban: cách mục tiêu chừng này mét vẫn tính là trúng; nap: chờ mấy giây mới ném tiếp. */
export interface LoaiDo { ten: string; hinh: Hinh; v: number; g: number; ban: number; nap: number; mau: string; ve: (c: Clay) => void }
export const DO: Record<TenDoNem, LoaiDo> = {
  dep: { ten: 'Dép', hinh: 'dep', v: 9.5, g: 13, ban: 0.6, nap: 0.55, mau: '#f3d27a', ve: (c) => dep(c, undefined, 1.5) },
  dat: { ten: 'Đất', hinh: 'dat', v: 10.5, g: 14, ban: 0.55, nap: 0.42, mau: '#a5764c', ve: (c) => c.at(0, 0, 0, 0, 0.72, () => NHO.dat(c)) },
  bun: { ten: 'Bùn', hinh: 'bun', v: 9, g: 15, ban: 0.72, nap: 0.6, mau: '#6b4526', ve: (c) => { c.ball('#6b4526', 0, 0, 0, 0.17, 0.15, 0.17, 1); c.ball('#7a5432', 0.06, 0.05, 0.05, 0.1, 0.09, 0.1, 1); } },
  sung: { ten: 'Súng phốc', hinh: 'sung', v: 25, g: 7, ban: 0.42, nap: 0.36, mau: '#b7c94c', ve: (c) => { c.ball('#b7c94c', 0, 0, 0, 0.062, 0.062, 0.062, 1); c.ball('#e6ef9a', 0.02, 0.025, 0.02, 0.028, 0.028, 0.028, 0); } },
  xuong: { ten: 'Xương', hinh: 'xuong2', v: 8, g: 13, ban: 0.5, nap: 0.6, mau: '#fdf3dc', ve: (c) => QUY.xuong(c) },
  vong: { ten: 'Vòng tre', hinh: 'vong', v: 7, g: 10, ban: 0.34, nap: 0.55, mau: '#e0a23c', ve: (c) => { const n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; c.bar(i % 3 ? '#e0a23c' : '#c9862a', [cos(a) * 0.21, 0, sin(a) * 0.21], [cos(b) * 0.21, 0, sin(b) * 0.21], 0.021, 0.021, 7); } } },
  que: { ten: 'Que tre', hinh: 'que', v: 9, g: 9, ban: 0.5, nap: 0.3, mau: '#d6b25e', ve: veQue },
  ngo: { ten: 'Bắp ngô', hinh: 'qua', v: 10, g: 13, ban: 0.55, nap: 0.45, mau: '#f2c14a', ve: (c) => NHO.ngo(c) },
  giay: { ten: 'Giấy màu', hinh: 'giay', v: 8, g: 9, ban: 0.8, nap: 0.6, mau: '#ff5a7a', ve: (c) => NHO.giay(c) },
  khoai: { ten: 'Khoai nướng', hinh: 'khoai', v: 9, g: 13, ban: 0.6, nap: 0.6, mau: '#c9606e', ve: (c) => NHO.khoai(c) },
  cua: { ten: 'Con cua', hinh: 'cua', v: 8, g: 13, ban: 0.6, nap: 0.6, mau: '#c9602f', ve: (c) => NHO.cua(c) },
  oi: { ten: 'Ổi xanh', hinh: 'qua', v: 11, g: 13, ban: 0.55, nap: 0.45, mau: '#5f9d45', ve: (c) => { c.ball('#3f7f3c', 0, 0, 0, 0.12, 0.115, 0.12, 2); c.ball('#5f9d45', 0.03, 0.03, 0.06, 0.065, 0.065, 0.065, 1); } },
};
/** Dựng một món đồ ném đặt vào cảnh. Dép là dép tổ ong thật. */
export const taoDo = (K: KhungDuong, k: TenDoNem, x = 0, y = 0, z = 0): Object3D => (k === 'dep' ? baySan(K, depThat(0.4), x, y, z) : K.bay(DO[k].ve, x, y, z));
/** Súng phốc: ống tre với cần thụt, nòng hướng về trục z, trên lưng buộc một cái ống nhòm bằng khúc trúc. */
export function veSung(c: Clay) { c.bar(TRE, [0, 0, -0.16], [0, 0, 0.5], 0.05, 0.046, 10); for (const z of [-0.1, 0.18, 0.44]) c.ring('#8f6b2f', 0.05, 0.012, 0, 0, z, 0); c.bar('#8f6b2f', [0, 0, -0.4], [0, 0, -0.16], 0.02, 0.02, 7); c.bar('#7a5a2a', [0, 0, -0.54], [0, 0, -0.38], 0.042, 0.036, 8); c.bar('#4a3524', [0, 0.115, -0.1], [0, 0.115, 0.2], 0.034, 0.038, 12); for (const [z, q] of [[-0.1, 0.04], [0.2, 0.046]] as const) c.ring('#c9a24f', q, 0.009, 0, 0.115, z, 0); for (const z of [-0.02, 0.13]) { c.bar('#8f6b2f', [0, 0.04, z], [0, 0.09, z], 0.014, 0.014, 6); c.ring('#efe0bd', 0.052, 0.008, 0, 0, z, 0); } c.soft(() => { c.ball('#2b1d15', 0, 0, 0.5, 0.034, 0.034, 0.006, 1); c.ball('#9fd8e8', 0, 0.115, 0.203, 0.038, 0.038, 0.007, 1); c.ball('#dff4fa', 0.012, 0.128, 0.209, 0.012, 0.012, 0.004, 0); c.ball('#33505c', 0, 0.115, -0.103, 0.032, 0.032, 0.006, 1); }); }

export const tiengNem = (k: TenDoNem) => { if (k === 'sung') { phat('khep', { to: 0.75, cao: 6 }); phat('dap', { to: 0.4, cao: 9 }); } else phat('vut', { to: 0.6, cao: k === 'dep' ? -3 : 0 }); };

/** Tính cú ném từ `a` tới `b`: vận tốc ban đầu và thời gian bay. */
function cu(k: TenDoNem, a: V3, b: V3): { v: V3; T: number } { const L = DO[k], d = hypot(b[0] - a[0], b[2] - a[2]), T = max(0.1, d / L.v); return { T, v: [(b[0] - a[0]) / T, (b[1] - a[1] + (L.g * T * T) / 2) / T, (b[2] - a[2]) / T] }; }
export const giayBay = (k: TenDoNem, a: V3, b: V3) => cu(k, a, b).T;

export interface Vien { k: TenDoNem; o: Object3D; t: number; a: V3; v: V3; x: number; y: number; z: number; /** Ai ném: 0 là mình. */ cua: number; song: boolean }
/** Những thứ đang bay. Hình được dùng lại, hết ván thì `don`. */
export class DanBay {
  readonly ds: Vien[] = []; private K: KhungDuong; private goc = new Map<TenDoNem, Object3D>(); private ho: Object3D[] = [];
  constructor(K: KhungDuong) { this.K = K; }
  ban(k: TenDoNem, a: V3, b: V3, cua = 0): Vien {
    let q = this.ds.find((x) => !x.song && x.k === k); if (!q) { let g = this.goc.get(k); if (!g) { g = taoDo(this.K, k); this.goc.set(k, g); this.ho.push(g); g.visible = false; } const o = g.clone(); this.K.scene.add(o); this.ho.push(o); q = { k, o, t: 0, a, v: [0, 0, 0], x: 0, y: 0, z: 0, cua, song: false }; this.ds.push(q); }
    q.a = a; q.v = cu(k, a, b).v; q.t = 0; q.cua = cua; q.song = true; [q.x, q.y, q.z] = a; q.o.position.set(...a); q.o.visible = true; return q;
  }
  /** `trung` trả về true khi viên đó đã chạm một thứ; `roi` được gọi khi nó chạm đất. */
  buoc(dt: number, trung: (q: Vien) => boolean, roi: (q: Vien) => void) {
    for (const q of this.ds) { if (!q.song) continue; const L = DO[q.k], n = q.k === 'sung' ? 3 : 2; for (let i = 0; i < n && q.song; i++) { q.t += dt / n; q.x = q.a[0] + q.v[0] * q.t; q.y = q.a[1] + q.v[1] * q.t - (L.g * q.t * q.t) / 2; q.z = q.a[2] + q.v[2] * q.t; if (trung(q)) q.song = false; else if (q.y <= 0.05) { q.y = 0.05; q.song = false; roi(q); } else if (q.t > 3) q.song = false; }
      q.o.position.set(q.x, q.y, q.z); if (q.k === 'vong') q.o.rotation.set(sin(q.t * 9) * 0.28, q.t * 8, 0); else q.o.rotation.set(q.t * (q.k === 'dep' ? 15 : 9), q.t * 7, 0); q.o.visible = q.song; if (q.song && q.k !== 'sung' && Math.random() < dt * 24) this.K.tron.them(q.x, q.y, q.z, 0, 0, 0, 0.035, L.mau, 0.3, 3); if (q.song && q.k === 'sung') this.K.tron.them(q.x, q.y, q.z, 0, 0.1, 0, 0.026, '#fffdf6', 0.16, 0); }
  }
  xoa() { for (const q of this.ds) { q.song = false; q.o.visible = false; } }
  don() { for (const o of this.ho) this.K.bo(o); this.ho = []; this.ds.length = 0; this.goc.clear(); }
}

/** Đường bay bằng chấm tròn và vòng ở chỗ rơi. */
export function veDuongBay(c: Ctx, K: KhungDuong, k: TenDoNem, a: V3, b: V3, t: number, dung = false) {
  const L = DO[k], { v, T } = cu(k, a, b), n = clamp(ceil(hypot(b[0] - a[0], b[2] - a[2]) * 2.2), 6, 18), mau = dung ? '#ffd23f' : '#fffdf6'; c.save(); c.lineWidth = 2;
  for (let i = 1; i < n; i++) { const q = ((i + ((t * 3) % 1)) / n) * T; if (q > T) continue; const [x, y, thay] = K.chieu(a[0] + v[0] * q, a[1] + v[1] * q - (L.g * q * q) / 2, a[2] + v[2] * q); if (!thay) continue; c.globalAlpha = 0.95 - (i / n) * 0.25; c.fillStyle = mau; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, max(2.6, 5.4 - (i / n) * 2.4), 0, TAU); c.fill(); c.stroke(); }
  c.globalAlpha = 1; for (const [m, d] of [[INK, 7], [mau, 3.6]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); let co = false; for (let i = 0; i <= 20; i++) { const g = (i / 20) * TAU, R = L.ban * (0.92 + 0.08 * sin(t * 9)), [x, y, thay] = K.chieu(b[0] + cos(g) * R, max(0.04, b[1] - 0.3), b[2] + sin(g) * R); if (!thay) { co = false; continue; } if (co) c.lineTo(x, y); else c.moveTo(x, y); co = true; } c.stroke(); }
  const [x, y] = K.chieu(...b); c.strokeStyle = INK; for (const [m, d] of [[INK, 6], [mau, 3]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + p * 6, y + q * 6); c.lineTo(x + p * 14, y + q * 14); } c.stroke(); } c.restore();
}

/** Ngắm bằng cách đè nút rồi kéo, chạm thẳng vào chỗ muốn ném, hoặc giữ phím cách rồi bấm mũi tên. */
export class Ngam {
  dang = false; kieu: 'nut' | 'cham' | 'phim' = 'nut'; t = 0; dx = 0; dy = 0; px = 0; py = 0; private so = -99; private g = [0, 0];
  nhan(kieu: 'nut' | 'cham' | 'phim', x: number, y: number, so: number) { if (this.dang) return; this.dang = true; this.kieu = kieu; this.t = this.dx = this.dy = 0; this.g = [x, y]; this.px = x; this.py = y; this.so = so; }
  keo(x: number, y: number, so: number) { if (!this.dang || so !== this.so) return; this.px = x; this.py = y; const f = (v: number) => (abs(v) < 9 ? 0 : v - Math.sign(v) * 9); this.dx = f(x - this.g[0]); this.dy = f(y - this.g[1]); }
  /** Trả về true khi đúng ngón đang ngắm vừa nhấc lên. */
  tha(so: number) { if (!this.dang || so !== this.so) return false; this.dang = false; this.so = -99; return true; }
  huy() { this.dang = false; this.so = -99; }
  phim(x: number, y: number, dt: number) { if (this.dang && this.kieu === 'phim') { this.dx += x * dt * 130; this.dy += y * dt * 130; } }
  /** Mới chạm một cái rồi thả, chưa kéo đi đâu. */
  get nhanh() { return this.kieu !== 'cham' && this.t < 0.22 && !this.dx && !this.dy; }
  /** `goc` là mục tiêu tự ngắm, `me` là chỗ mình đứng. */
  dich(goc: V3, me: V3, K: KhungDuong, xaNhat = 12): V3 {
    if (this.kieu === 'cham') { const p = K.chieu(...goc); if (hypot(p[0] - this.px, p[1] - this.py) < 34) return goc; const d = K.toiDat(this.px, this.py, 0.3); if (d) { const q = hypot(d[0] - me[0], d[2] - me[2]), k = q > xaNhat ? xaNhat / q : 1; return [me[0] + (d[0] - me[0]) * k, 0.3, me[2] + (d[2] - me[2]) * k]; } return goc; }
    if (!this.dx && !this.dy) return goc; const fx = goc[0] - me[0], fz = goc[2] - me[2], d0 = max(0.5, hypot(fx, fz)), a = atan2(fx, -fz) + this.dx * 0.0046, d = clamp(d0 - this.dy * 0.026, 1.1, xaNhat); return [me[0] + sin(a) * d, abs(this.dy) > 30 ? 0.25 : goc[1], me[2] - cos(a) * d];
  }
}

/** Cầm món đang chọn trên tay phải. */
export class CamTay {
  private K: KhungDuong; private ng: Nguoi; private o: Partial<Record<TenDoNem, Object3D>> = {};
  constructor(K: KhungDuong, ng: Nguoi) { this.K = K; this.ng = ng; }
  cam(k: TenDoNem | null) { for (const t in this.o) this.o[t as TenDoNem]!.visible = t === k; if (!k || this.o[k]) return; const m = k === 'sung' ? this.K.bay(veSung) : taoDo(this.K, k); if (k !== 'sung' && k !== 'que') m.scale.setScalar(0.8); this.ng.cam.add(m); this.o[k] = m; }
  don() { for (const t in this.o) this.K.bo(this.o[t as TenDoNem]!); this.o = {}; this.ng.cam.rotation.set(0, 0, 0); }
}

/** Cột ô nhỏ để đổi món, số ở góc là còn mấy viên. */
export function oDo(i: number, n: number, nem: Nut, r: number): Nut { const q = r * 0.66, day = nem.y - nem.r - 14, k = n - 1 - i, hang = max(2, Math.floor((day - 62) / (q * 2 + 7))); return { x: nem.x + nem.r - q - Math.floor(k / hang) * (q * 2 + 8), y: day - q - (k % hang) * (q * 2 + 7), r: q }; }
export function veODo(c: Ctx, ds: { k: TenDoNem; con: number }[], chon: number, nem: Nut, r: number, t: number) {
  ds.forEach((d, i) => { const b = oDo(i, ds.length, nem, r), on = i === chon; veNutTron(c, b, { hinh: DO[d.k].hinh, bam: on, mo: !d.con, mauHinh: DO[d.k].mau }, t); c.fillStyle = d.con ? '#c23a24' : '#8a7a68'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(b.x + b.r * 0.76, b.y - b.r * 0.72, 9, 0, TAU); c.fill(); c.stroke(); chuVua(c, d.con > 98 ? '∞' : String(d.con), b.x + b.r * 0.76, b.y - b.r * 0.72 + 0.5, 11.5, '#fffdf6'); if (on) { const trai = Math.min(...ds.map((_, j) => oDo(j, ds.length, nem, r)).filter((o) => abs(o.y - b.y) < 3).map((o) => o.x)); chuTo(c, DO[d.k].ten, trai - b.r - 8 - DO[d.k].ten.length * 4.4, b.y, 13, '#ffd23f'); } });
}
export const chamODo = (n: number, nem: Nut, r: number, x: number, y: number) => { for (let i = 0; i < n; i++) if (trong(oDo(i, n, nem, r), x, y, 4)) return i; return -1; };
/** Một chớp nổ nhỏ ở chỗ trúng. */
export const toe = (K: KhungDuong, x: number, y: number, z: number, mau: string, n = 14, m = 3) => { for (let i = 0; i < n; i++) K.tron.them(x + (Math.random() - 0.5) * 0.2, y, z + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * m, Math.random() * m, (Math.random() - 0.5) * m, 0.04 + Math.random() * 0.07, i % 4 ? mau : '#fffdf6', 0.6, 9); };

/** Nút hạ ống nhòm xuống, nằm ngay trên nút Bắn. */
export const nutHa = (nem: Nut, r: number): Nut => ({ x: nem.x, y: nem.y - nem.r - 16 - r * 0.86, r: r * 0.86 });
/** Trọn bộ tay ném của một bạn: món đang cầm, còn mấy viên, nút Ném to ở góc phải, ngắm, vung tay. */
export class TayNem {
  readonly ngam = new Ngam(); readonly dan: DanBay; private camTay: CamTay; hoi = 0; vung = 0; giat = 0; chon = 0; readonly kho: TenDoNem[]; readonly con: Record<string, number>; private vungK: TenDoNem; private s: { w: number; h: number }; private me: Nguoi; private phim: [number, number] = [0, 0]; coPhim = false; /** Ống nhòm của khẩu súng phốc. */ on: OngNhom | null = null; private K: KhungDuong;
  constructor(K: KhungDuong, s: { w: number; h: number }, me: Nguoi, kho: TenDoNem[], con: number[]) { this.K = K; this.s = s; this.me = me; this.kho = kho; this.con = Object.fromEntries(kho.map((k, i) => [k, con[i]])); this.vungK = kho[0]; this.dan = new DanBay(K); this.camTay = new CamTay(K, me); }
  get k() { return this.kho[this.chon]; } get R() { return co(this.s.w, this.s.h); }
  nut(): Nut { const g = goc(this.s.w, this.s.h), q = this.R * 1.28; return { x: g.phai.x + g.phai.r - q, y: g.phai.y + g.phai.r - q, r: q }; }
  /** Nút phụ nằm bên trái nút Ném. */
  nutPhu(): Nut { const n = this.nut(), q = this.R * 0.94; return { x: n.x - n.r - q - 12, y: n.y + n.r - q, r: q }; }
  /** Nút phụ thứ hai, nằm trên nút phụ thứ nhất. */
  nutPhu2(): Nut { const n = this.nutPhu(); return { x: n.x, y: n.y - n.r * 2 - (this.coPhim ? 26 : 12), r: n.r }; }
  /** Gắn ống nhòm vào súng. */
  ganNhom(o: Omit<CachNhom, 'bay' | 'con'>) { this.on = new OngNhom(this.K, this.s, this.ngam, { ...o, bay: DO.sung.v, con: () => this.con.sung }); }
  /** Đang nhìn qua ống nhòm. */
  get nhom() { return !!this.on?.mo; } /** Đang ngắm, dù là giơ tay hay ghé mắt vào ống nhòm. */ get dangNgam() { return this.ngam.dang || this.nhom; } /** Phím mũi tên đang dùng để ngắm chứ không phải để đi. */ get phimNgam() { return (this.ngam.dang && this.ngam.kieu === 'phim') || (this.nhom && !!(this.phim[0] || this.phim[1])); }
  /** Bắt đầu ngắm. Cầm súng thì đưa ống nhòm lên mắt. */
  bat(kieu: 'nut' | 'cham' | 'phim', x: number, y: number, n: number) { if (this.ngam.dang) return; this.ngam.nhan(kieu, x, y, n); if (this.k === 'sung' && this.con.sung && this.on) this.on.nhan(kieu === 'cham' ? this.K.toi(x, y, this.on.o.toi()[2]) : undefined); }
  /** Nhấc ngón đang ngắm. Trả về true là ném hay bắn. */
  tha(n: number): boolean { if (!this.ngam.tha(n)) return false; return this.nhom ? this.on!.tha() : true; }
  doi(i: number) { this.on?.dong(); if (i >= 0 && i < this.kho.length) { this.chon = i; phat('tick', { to: 0.4 }); } }
  /** Ngón tay chạm trúng nút Ném hay ô đổi món thì xử lý luôn và trả về true. */
  xuong(x: number, y: number, n: number) { const b = this.nut(); if (this.on?.khoa && trong(nutHa(b, this.R), x, y, 7)) { this.on.dong(); phat('tick', { to: 0.4 }); return true; } const i = this.kho.length > 1 && !this.nhom ? chamODo(this.kho.length, b, this.R, x, y) : -1; if (i >= 0) { this.doi(i); return true; } if (trong(b, x, y, 9)) { this.bat('nut', x, y, n); return true; } return false; }
  huong(x: number, y: number) { this.phim = [x, y]; if (x || y) this.coPhim = true; }
  buoc(dt: number) { this.hoi = max(0, this.hoi - dt); this.vung = max(0, this.vung - dt); this.giat = max(0, this.giat - dt * 6); if (this.ngam.dang) { this.ngam.t += dt; this.ngam.phim(this.phim[0], this.phim[1], dt); } this.on?.buoc(dt, this.phim[0], this.phim[1]); }
  /** Tay phải của mình nằm ở đâu, khi đứng ở `x, y, z` và quay về hướng `h`. */
  tay(x: number, y: number, z: number, h: number): V3 { if (this.nhom) return this.on!.nong(); return [x + sin(h) * 0.3 + cos(h) * 0.24, y + (this.k === 'sung' ? 0.82 : 1.2), z + cos(h) * 0.3 - sin(h) * 0.24]; }
  /** Ném đi; hết đồ hay chưa kịp vung tay thì thôi. */
  nem(a: V3, b: V3) { const k = this.k; if (this.hoi > 0 || !this.con[k]) return null; const ky = this.nhom || this.ngam.t > 0.32; if (this.nhom) this.on!.giat = 1; if (this.con[k] < 99) this.con[k]--; this.hoi = DO[k].nap; this.vung = 0.36; this.vungK = k; this.giat = 1; tiengNem(k); const q = this.dan.ban(k, a, b, ky ? 1 : 0); if (!this.con[k]) { const i = this.kho.findIndex((x) => this.con[x] > 0); if (i >= 0) this.chon = i; } return q; }
  /** Gọi sau khi đã đặt dáng đứng hay chạy. */
  dang(giau = false) { const { me, ngam, k } = this; me.cam.rotation.set(0, 0, 0); if (this.vung > 0) { if (this.vungK === 'sung') me.giuong(this.giat); else me.nem(1 - this.vung / 0.36); } else if (ngam.dang) { if (k === 'sung') me.giuong(0); else me.nem(0.1); } else if (k === 'sung' && !giau) me.tay[1].rotation.set(-0.5, 0, -0.2); this.camTay.cam(giau || !this.con[k] || (this.vung > 0.16 && k !== 'sung') ? null : k); }
  ve(c: Ctx, t: number, sang = false, mo = false) { const n = this.nut(), k = this.k; if (this.nhom) { veNutTron(c, n, { hinh: 'sung', chu: 'Bắn', bam: this.ngam.dang, vong: 1 - this.hoi / DO.sung.nap, mauVong: '#e8a530', mauHinh: DO.sung.mau, sang: !!this.on!.trung(), phim: this.coPhim ? 'Space' : '' }, t); if (this.on!.khoa) veNutTron(c, nutHa(n, this.R), { hinh: 'xuong', chu: 'Hạ súng' }, t); return; } veNutTron(c, n, { hinh: DO[k].hinh, chu: k === 'sung' ? 'Bắn' : 'Ném', bam: this.ngam.dang, vong: 1 - this.hoi / DO[k].nap, mauVong: '#e8a530', mo: mo || !this.con[k], mauHinh: DO[k].mau, sang, phim: this.coPhim ? 'Space' : '' }, t); if (this.kho.length > 1) veODo(c, this.kho.map((q) => ({ k: q, con: this.con[q] })), this.chon, n, this.R, t); else if (this.con[k] < 99) { const x = n.x - n.r * 0.72, y = n.y - n.r * 0.72; c.fillStyle = this.con[k] ? '#c23a24' : '#8a7a68'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.stroke(); chuVua(c, String(this.con[k]), x, y + 0.5, 13, '#fffdf6'); } }
  don() { this.on?.huy(); this.dan.don(); this.camTay.don(); }
}
