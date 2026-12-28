// Ống nhòm buộc trên khẩu súng phốc: cả màn hình tối đi, chỉ còn nhìn qua một ống tre tròn, đưa vạch vào đích rồi mới bắn.
import { INK, type Ctx } from '../../art/figures.ts';
import { gocPhong } from '../../engine/do-hoa.ts';
import type { V3 } from '../../stories/clay.ts';
import type { Ngam } from './do-nem.ts';
import type { KhungDuong } from './khung-duong.ts';
import { chuTo, chuVua, hop, vua } from './ve-tren.ts';

const { PI, sin, cos, min, max, atan, atan2, abs, hypot, exp } = Math, TAU = PI * 2;
/** Bán kính lòng ống nhòm trên màn hình. */
export const banKinh = (w: number, h: number) => min(w * 0.45, h * 0.4, 320);
/** Góc nhìn để lòng ống thấy vừa `rong` mét ở cách xa `xa` mét. */
export const gocNhom = (w: number, h: number, rong: number, xa: number) => max(4, min(78, (2 * atan(((h / (2 * banKinh(w, h))) * rong) / 2 / max(0.6, xa)) * 180) / PI));

export interface MatNhom {
  /** Ống nhòm đã đưa lên mắt tới đâu, từ 0 tới 1. */ k: number; t: number;
  /** Bắn lúc này thì trúng. */ dung: boolean;
  /** Đang nhìn thấy gì, cách bao nhiêu mét. */ ten?: string; xa?: number;
  /** Chữ to báo phải làm gì. */ chu: string; nho?: string;
  /** Còn được ngắm bao lâu nữa, từ 1 về 0. */ gio?: number;
  /** Chấm báo chỗ nên đặt vạch ngắm: đích đang chạy nên phải đón đầu. Tính bằng điểm ảnh từ tâm. */ don?: [number, number];
}
export function veOngNhom(g: Ctx, w: number, h: number, o: MatNhom) {
  const q = min(1, max(0, o.k)), e = q * q * (3 - 2 * q); if (e <= 0) return; const R0 = banKinh(w, h), R = R0 * (1 + (1 - e) * 2.4), x = w / 2, y = h / 2, m = o.dung ? '#ffd23f' : '#fffdf6';
  g.save(); g.lineCap = 'round'; g.globalAlpha = min(1, e * 1.6); g.fillStyle = '#120c07'; g.beginPath(); g.rect(-60, -60, w + 120, h + 120); g.arc(x, y, R, 0, TAU, true); g.fill('evenodd');
  const b = g.createRadialGradient(x, y, R * 0.66, x, y, R); b.addColorStop(0, 'rgba(18,12,7,0)'); b.addColorStop(0.8, 'rgba(18,12,7,.22)'); b.addColorStop(1, 'rgba(18,12,7,.8)'); g.fillStyle = b; g.beginPath(); g.arc(x, y, R + 1, 0, TAU); g.fill();
  for (const [r, d, k] of [[R + 11, 27, INK], [R + 11, 21, '#b98f45'], [R + 6, 7, '#8f6b2f'], [R + 16, 5, '#e6c878']] as const) { g.strokeStyle = k; g.lineWidth = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(x, y, R + 11, a - 0.035, a + 0.035); g.lineCap = 'butt'; g.lineWidth = 24; g.stroke(); g.strokeStyle = '#d9b48a'; g.lineWidth = 20; g.beginPath(); g.arc(x, y, R + 11, a - 0.022, a + 0.022); g.stroke(); } g.lineCap = 'round'; // lạt buộc quanh ống tre
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = R * 0.05; g.beginPath(); g.arc(x, y, R * 0.88, PI * 1.1, PI * 1.36); g.stroke();
  if (e > 0.7) {
    const nhip = o.dung ? 1 + sin(o.t * 16) * 0.05 : 1, r = R * 0.2 * nhip; if (o.don) { const [dx, dy] = o.don, L = Math.hypot(dx, dy); if (L > 6 && L < R * 0.95) { g.setLineDash([3, 7]); g.strokeStyle = 'rgba(255,210,63,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(x + dx, y + dy, 7 + sin(o.t * 9) * 1.5, 0, TAU); g.fill(); g.stroke(); } }
    for (const [k, d] of [['rgba(29,18,11,.85)', o.dung ? 7 : 4.6], [m, o.dung ? 3.6 : 2]] as const) { g.strokeStyle = k; g.lineWidth = d; g.beginPath(); g.arc(x, y, r, 0, TAU); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; g.moveTo(x + cos(a) * r * 1.02, y + sin(a) * r * 1.02); g.lineTo(x + cos(a) * R * 0.93, y + sin(a) * R * 0.93); } for (const i of [0.42, 0.6, 0.78]) { g.moveTo(x - R * 0.045, y + R * i); g.lineTo(x + R * 0.045, y + R * i); for (const s of [-1, 1]) { g.moveTo(x + s * R * i, y - R * 0.035); g.lineTo(x + s * R * i, y + R * 0.035); } } g.stroke(); }
    g.fillStyle = o.dung ? '#ff5a3a' : '#ff8a5a'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, o.dung ? 5 : 3.6, 0, TAU); g.fill(); g.stroke();
    if (o.ten) { const chu = o.xa === undefined ? o.ten : `${o.ten} · ${o.xa < 9.5 ? o.xa.toFixed(1).replace('.', ',') : Math.round(o.xa)} m`; g.font = '700 14px "Be Vietnam Pro", sans-serif'; const W = min(R * 1.4, g.measureText(chu).width + 22), y1 = y - R * 0.74; hop(g, x - W / 2, y1 - 13, W, 26, 9, 'rgba(255,253,246,.93)', 2.2); chuVua(g, chu, x, y1 + 1, vua(g, chu, 14, W - 14, '"Be Vietnam Pro"')); }
    const trong = h / 2 - R < 96, y2 = trong ? y + R * 0.6 : y + R + 46; chuTo(g, o.chu, x, y2, vua(g, o.chu, o.dung ? 27 : 20, trong ? R * 1.25 : w * 0.84), m); if (o.nho) chuTo(g, o.nho, x, y2 + 24, vua(g, o.nho, 13, trong ? R : w * 0.8, '"Be Vietnam Pro"'), '#fffdf6');
    if (o.gio !== undefined) { const W = min(130, R), y3 = y2 + (o.nho ? 38 : 19); hop(g, x - W / 2, y3, W, 10, 5, '#e4d6b8', 2); hop(g, x - W / 2, y3, max(8, W * o.gio), 10, 5, o.gio < 0.3 ? '#e8553a' : '#e8a530', 2); }
  }
  g.restore();
}

/** Một thứ bắn được: ở đâu, to cỡ nào, đang chạy hướng nào. */
export interface DichNhom {
  ten: string; p: V3; /** Vạch ngắm lệch chừng này mét vẫn trúng. */ r: number; v?: [number, number];
  /** Thân dài thì kéo thêm từ đuôi (âm) tới đầu (dương) theo hướng này. */ than?: { h: number; sau: number; truoc: number; cao: number };
  /** Bắn vào thì mất điểm. */ cam?: boolean;
}
export interface CachNhom {
  /** Trong lòng ống thấy rộng mấy mét. */ rong: number; /** Viên đạn bay mấy mét một giây. */ bay: number; /** Ống nhòm tự lia theo đích nhiều hay ít, 0 tới 1. */ bam: number; /** Có chấm vàng báo chỗ đón đầu. */ don: boolean;
  /** Mắt đang ở đâu. */ mat: () => V3; /** Vừa đưa ống nhòm lên thì nhìn vào đâu. */ toi: () => V3; ds: () => DichNhom[]; /** Không cho lia quá chừng này radian khỏi hướng đích. */ gioi?: number; /** Lúc mới đưa lên, lệch khỏi đích chừng này mét. */ lech: number; con: () => number;
}
/** Khẩu súng phốc có ống nhòm: giữ nút Bắn để ghé mắt vào, kéo cho vạch tới đích, buông tay là bắn. Chạm nhanh thì ống nhòm mở luôn, bấm Bắn mới nổ. */
export class OngNhom {
  yaw = 0; pit = 0; k = 0; mo = false; khoa = false; giat = 0; private t = 0; private K: KhungDuong; private s: { w: number; h: number }; private ngam: Ngam; readonly o: CachNhom; private sau = 0; private l = [0, 0]; private vuaMo = false; private xa = 6; private cu: number[] = []; private mat_: V3 = [0, 0, 0];
  constructor(K: KhungDuong, s: { w: number; h: number }, ngam: Ngam, o: CachNhom) { this.K = K; this.s = s; this.ngam = ngam; this.o = o; }
  /** Còn đang nhìn qua ống, kể cả lúc hạ xuống. */
  get hien() { return this.mo || this.k > 0; }
  private huong(p: V3): [number, number, number] { const m = this.o.mat(), x = p[0] - m[0], y = p[1] - m[1], z = p[2] - m[2], d = hypot(x, z); return [atan2(x, z), atan2(y, d), hypot(d, y)]; }
  /** Ngón tay vừa đặt xuống để ngắm. `cho` là chỗ vừa chạm vào, không có thì tự nhìn về đích gần nhất. */
  nhan(cho?: V3) {
    this.l = [0, 0]; this.sau = 0; this.vuaMo = !this.mo; if (this.mo) return; const p = cho ?? this.o.toi(), [y, q, d] = this.huong(p), e = cho ? 0 : this.o.lech; this.mo = true; this.khoa = false; this.t = 0; this.cu = []; const g = Math.random() * TAU; this.yaw = y + (cos(g) * e) / max(1, d); this.pit = q + (sin(g) * e * 0.5) / max(1, d); this.xa = max(1.6, min(12, d));
  }
  /** Buông tay. Trả về true là bắn. */
  tha(): boolean {
    const q = this.ngam, nhanh = q.t < 0.24 && !q.dx && !q.dy; if (!this.mo) return false; if (this.vuaMo && nhanh) { this.khoa = true; this.vuaMo = false; return false; }
    if (this.khoa && q.kieu === 'cham') { if (nhanh) { const r = this.radPx; this.yaw -= (q.px - this.s.w / 2) * r; this.pit -= (q.py - this.s.h / 2) * r; } return false; } if (!this.khoa) this.sau = 0.6; return true;
  }
  dong() { this.mo = this.khoa = false; } huy() { this.dong(); this.k = 0; }
  private get goc() { return gocNhom(this.s.w, this.s.h, this.o.rong, this.xa); } private get radPx() { return (this.goc * PI) / 180 / this.s.h; }
  /** Hướng đang nhìn, kể cả lúc tay còn run và lúc súng giật. */
  tia(): V3 { const run = 0.0035 + 0.012 * exp(-this.t * 2.2), y = this.yaw + sin(this.t * 1.7) * run, p = this.pit + sin(this.t * 2.6) * run * 0.8 + this.giat * 0.02; return [sin(y) * cos(p), sin(p), cos(y) * cos(p)]; }
  private toiKhi(d: DichNhom, T: number, k: number): V3 { const n = d.than, a = n ? (k < 0 ? n.sau : n.truoc) * abs(k) : 0; return [d.p[0] + (d.v?.[0] ?? 0) * T + (n ? sin(n.h) * a : 0), d.p[1] + (n && k > 0 ? n.cao * k : 0), d.p[2] + (d.v?.[1] ?? 0) * T + (n ? cos(n.h) * a : 0)]; }
  /** Đích gần vạch ngắm nhất: số thứ tự, cách bao xa, lệch bao nhiêu. */
  private gan(): { i: number; xa: number; lech: number } { const m = this.mat_, u = this.tia(); let i = -1, xa = 12, lech = 9, b = 1e9; this.o.ds().forEach((d, j) => { const r: V3 = [d.p[0] - m[0], d.p[1] - m[1], d.p[2] - m[2]], q = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]; if (q < 0.4) return; const e = hypot(r[0] - u[0] * q, r[1] - u[1] * q, r[2] - u[2] * q); if (e < d.r + 1.5 && e - d.r * 1.6 < b) { b = e - d.r * 1.6; i = j; xa = q; lech = e; } }); return { i, xa, lech }; }
  /** Viên đạn sẽ bay tới chỗ nào. */
  bia(): V3 { const m = this.mat_, u = this.tia(), g = this.gan(), t = g.i >= 0 ? g.xa : u[1] < -0.02 ? min(12, (m[1] - 0.05) / -u[1]) : 12; return [m[0] + u[0] * t, m[1] + u[1] * t, m[2] + u[2] * t]; }
  /** Nòng súng: ngay dưới mắt một chút, nên viên đạn bay đúng chỗ vạch chỉ. */
  nong(): V3 { const m = this.mat_, u = this.tia(); return [m[0] + u[0] * 0.3 - u[2] * 0.05, m[1] + u[1] * 0.3 - 0.13, m[2] + u[2] * 0.3 + u[0] * 0.05]; }
  /** Bắn lúc này thì có trúng không, tính cả quãng đích kịp chạy. */
  trung(): DichNhom | null { const g = this.gan(); if (g.i < 0) return null; const d = this.o.ds()[g.i], m = this.mat_, u = this.tia(), T = g.xa / this.o.bay; for (const k of d.than ? [0, -0.5, 0.5, -1, 1] : [0]) { const p = this.toiKhi(d, T, k), r: V3 = [p[0] - m[0], p[1] - m[1], p[2] - m[2]], q = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]; if (hypot(r[0] - u[0] * q, r[1] - u[1] * q, r[2] - u[2] * q) < d.r * 0.92) return d; } return null; }
  buoc(dt: number, px: number, py: number) {
    this.mat_ = this.o.mat(); this.giat = max(0, this.giat - dt * 5); this.k = max(0, min(1, this.k + (this.mo ? dt * 6 : -dt * 7))); if (!this.mo) return; this.t += dt; const q = this.ngam, r = this.radPx, g = this.gan(), ds = this.o.ds(), moi = ds.map((d) => atan2(d.p[0] - this.mat_[0], d.p[2] - this.mat_[2]));
    if (q.dang && q.kieu !== 'phim') { const e = r * (q.kieu === 'cham' ? 1.25 : 1.9); this.yaw -= (q.dx - this.l[0]) * e; this.pit -= (q.dy - this.l[1]) * e; this.l = [q.dx, q.dy]; } if (px || py) { const e = this.goc * 0.0175 * dt * 0.85; this.yaw -= px * e; this.pit -= py * e; }
    if (g.i >= 0) { const c = this.cu[g.i]; if (c !== undefined && g.lech < 1.4) { const e = moi[g.i] - c; if (abs(e) < 0.3) this.yaw += e * this.o.bam; } this.xa += (max(1.6, min(12, g.xa)) - this.xa) * min(1, dt * 1.6); } this.cu = moi; this.pit = max(-0.7, min(0.6, this.pit)); if (this.o.gioi && !(px || py)) { const y = this.huong(this.o.toi())[0], e = this.yaw - y, d = e - TAU * Math.round(e / TAU); if (abs(d) > this.o.gioi) this.yaw = y + Math.sign(d) * this.o.gioi; }
    if (this.khoa) { if (!this.o.con() && !q.dang) { this.khoa = false; this.sau = 0.6; } } else if (!q.dang && (this.sau -= dt) <= 0) this.dong();
  }
  /** Đưa máy quay vào đúng con mắt. */
  nhin(dt: number) { const m = this.mat_, u = this.tia(), e = this.k * this.k * (3 - 2 * this.k); /* Đang dán mắt vào ống nhòm thì nút phóng to chỉ kéo gần cảnh, máy vẫn ở đúng con mắt */ const z = this.K.phong; this.K.phong = 1; this.K.nhin(m, [m[0] + u[0] * 5, m[1] + u[1] * 5, m[2] + u[2] * 5], gocPhong(56 + (this.goc - 56) * e, 1 + (Math.max(1, z) - 1) * e), dt, 0); this.K.phong = z; }
  ve(c: Ctx, phim: boolean, nho = '', gap = '') {
    const g = this.gan(), ds = this.o.ds(), d = g.i >= 0 && g.lech < ds[g.i].r + 0.7 ? ds[g.i] : null, tr = this.trung(), dung = !!tr && !tr.cam && this.o.con() > 0, { w, h } = this.s; let don: [number, number] | undefined; if (d && this.o.don && !d.cam && d.v) { const T = g.xa / this.o.bay; if (hypot(...d.v) * T > 0.1) { const [x, y, th] = this.K.chieu(...this.toiKhi(d, T, 0)); if (th) don = [x - w / 2, y - h / 2]; } }
    veOngNhom(c, w, h, { k: this.k, t: this.t, dung, ten: d?.ten, xa: d ? g.xa : undefined, don: dung ? undefined : don, nho: nho || undefined, chu: gap || (tr?.cam ? 'Đừng bắn!' : dung ? (this.khoa ? (phim ? 'BẤM SPACE!' : 'BẤM BẮN!') : 'BUÔNG TAY!') : don ? 'Đưa vạch vào chấm vàng' : 'Kéo cho vạch vào đích') });
  }
}
