// Đồ nghề chung cho màn đầu của các trò 9x, 2k: bóng nói, cần điều khiển, nền đất, thanh đo ở mép trên.
import { thoai, type VaiNoi } from '../../am/thoai.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import { choCan, veCan } from '../../engine/can.ts';
import type { Stage } from '../../engine/shell.ts';
import { clamp } from '../../engine/util.ts';
import type { Clay } from '../../stories/clay.ts';
import type { KhungDuong } from './khung-duong.ts';
import { Cho, Nguoi } from './nguoi3d.ts';
import { le } from './nut-bam.ts';
import { bongNoi, chuTo, chuVua, hop, vua } from './ve-tren.ts';

const { PI, sin, hypot, min, max } = Math, TAU = PI * 2;

/** Nhân vật cất tiếng nói câu trong bóng nói, trả về số giây. Tiếng tới từ phía người đó đứng; mỗi đứa trẻ cao thấp khác nhau một chút cho dễ nhận. */
export function catTieng(ai: Nguoi | Cho, chu: string): number {
  if (ai instanceof Cho) return 0; const d = ai.d, vai: VaiNoi = d.giong ? d.giong[0] : d.lon ? (d.nu ? (d.gia ? 'ba' : 'me') : d.gia ? 'ong' : 'chu') : d.nu ? 'gai' : 'trai';
  return thoai(chu, vai, { ben: ai.root.position.x * 0.09, cao: d.giong ? d.giong[1] : d.lon ? 0 : (([...d.ao].reduce((a, k) => a + k.charCodeAt(0), 0) % 5) - 2) * 0.45 });
}

/** Lời nói bay theo đầu nhân vật, mỗi lúc nhiều nhất hai câu. */
export class LoiNoi {
  private ds: { ai: Nguoi | Cho; chu: string; t: number; dai: number }[] = [];
  noi(ai: Nguoi | Cho, chu: string, dai = 1.6) { dai = max(dai, catTieng(ai, chu) + 0.1); this.ds = this.ds.filter((x) => x.ai !== ai).slice(-1); this.ds.push({ ai, chu, t: 0, dai }); if (!(ai instanceof Cho)) ai.that?.doc(chu, dai * 0.86); }
  xoa() { this.ds = []; }
  ve(c: Ctx, K: KhungDuong, s: Stage, dt: number, tren: number) {
    for (const x of this.ds) x.t += dt; this.ds = this.ds.filter((x) => x.t < x.dai); const tranh: { x: number; y: number; w: number; h: number }[] = [];
    for (const x of this.ds) { const p = x.ai.root.position, cao = x.ai instanceof Cho ? x.ai.cao : x.ai.cao, [px, py, thay] = K.chieu(p.x, p.y + cao + 0.1, p.z); if (thay) bongNoi(c, x.chu, clamp(px, 24, s.w - 24), max(py, tren + 44), s.w, min(1, x.t * 6), tren, tranh); }
  }
}

/** Cần điều khiển nằm sẵn ở góc trái dưới; chạm chỗ khác thì cần chạy tới chỗ đó. Phím mũi tên cũng dùng được. */
export class CanTay {
  private s: Stage; constructor(s: Stage) { this.s = s; }
  private get cho() { return choCan(this.s.w, this.s.h); }
  x = 0; y = 0; /** Ngón đang giữ cần, không có thì để trống. Đừng dùng số âm thay cho "không có": iPhone đặt mã ngón tay là số âm. */ private so: number | null = null; /** Ngón vẫn đang giữ mà cần bị ngắt tạm: hễ còn kéo thì cần chạy tiếp, khỏi nhấc tay ra bấm lại. */ private con: number | null = null; private g = [0, 0]; private n = [0, 0]; private phim_ = [0, 0];
  xuong(x: number, y: number, so: number) { const c = this.cho, trung = hypot(x - c.x, y - c.y) < c.r + 16; if (this.so !== null && !trung) return; this.so = so; this.con = null; this.g = trung ? [c.x, c.y] : [x, y]; this.n = [x, y]; this.tinh(); }
  di(x: number, y: number, so: number) { if (so === this.con && this.so === null) { this.so = so; this.con = null; } if (so !== this.so) return; this.n = [x, y]; const dx = x - this.g[0], dy = y - this.g[1], d = hypot(dx, dy); if (d > 62) this.g = [x - (dx / d) * 62, y - (dy / d) * 62]; this.tinh(); }
  len(so: number) { if (so === this.con) this.con = null; if (so !== this.so) return; this.so = null; this.tinh(); }
  phim(x: number, y: number) { this.phim_ = [x, y]; this.tinh(); }
  /** Thả cần. `tam` là chỉ ngắt một lúc rồi cho đi tiếp. */
  thoi(tam = false) { this.con = tam ? this.so : null; this.so = null; this.phim_ = [0, 0]; this.tinh(); }
  private tinh() { let x = 0, y = 0; if (this.so !== null) { x = (this.n[0] - this.g[0]) / 46; y = (this.n[1] - this.g[1]) / 46; } else [x, y] = this.phim_; const d = hypot(x, y); if (d < 0.22) { this.x = this.y = 0; return; } const k = min(1, d) / d; this.x = x * k; this.y = y * k; }
  /** `moi`: chưa ai chạm thì cần nhấp nháy mời bé kéo. */
  ve(c: Ctx, moi = false, t = 0) { const o = this.cho, dung = this.so !== null; veCan(c, dung ? { x: this.g[0], y: this.g[1], r: o.r } : o, this.x, this.y, dung, moi, t); }
}

/** Nền rộng chia ô nhỏ để uốn theo chân trời. `mau(x, z)` trả về màu của từng ô, bỏ trống thì không trải. */
export function nenDat(c: Clay, x0: number, x1: number, z0: number, z1: number, o: number, mau: (x: number, z: number) => string | null, y = 0) {
  c.soft(() => { for (let x = x0; x < x1 - 0.01; x += o) for (let z = z0; z < z1 - 0.01; z += o) { const m = mau(x + o / 2, z + o / 2); if (m) c.quad(m, [x, y, z + o], [x + o, y, z + o], [x + o, y, z], [x, y, z]); } });
}
export const ytren = (s: Stage) => (s.h < 620 || s.w < 360 ? 62 : 70);
/** Chỗ đặt chữ bay giữa màn hình ở tầm `k` chiều cao. Máy đứng mà thấp thì đẩy xuống dưới bảng nhắc cho khỏi bị che. */
export const yChu = (s: Stage, k: number) => (s.h < 480 ? Math.max(s.h * k, 144) : Math.max(s.h * k, ytren(s) + 196 + (k - 0.3) * s.h * 0.5));
/** Bảng nhỏ ở mép trên: tên, thanh đầy dần, chữ bên phải. `vach` là mốc cần để ý trên thanh. */
export function thanhDo(c: Ctx, s: Stage, ten: string, v: number, mau: string, phai: string, o: { vach?: number; t?: number; nguy?: boolean; y?: number } = {}) {
  const y0 = o.y ?? ytren(s), W = min(s.w - 24, 350), x = (s.w - W) / 2, lac = o.nguy ? sin((o.t ?? 0) * 34) * 1.5 : 0; hop(c, x + lac, y0, W, 40, 12, 'rgba(255,253,246,.95)'); chuVua(c, ten, x + 14 + lac, y0 + 20, 13, o.nguy ? '#b3261a' : INK, 'left'); c.font = '700 13px "Be Vietnam Pro", sans-serif'; const tw = c.measureText(ten).width, bx = x + tw + 24 + lac, bw = W - tw - 24 - 68;
  c.fillStyle = '#e4d6b8'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(bx, y0 + 13, bw, 14, 7); c.fill(); c.stroke(); if (v > 0.01) { c.fillStyle = mau; c.beginPath(); c.roundRect(bx, y0 + 13, max(9, bw * min(1, v)), 14, 7); c.fill(); c.stroke(); }
  if (o.vach) { c.strokeStyle = '#c23a24'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + bw * o.vach, y0 + 9); c.lineTo(bx + bw * o.vach, y0 + 31); c.stroke(); } chuTo(c, phai, x + W - 32 + lac, y0 + 21, vua(c, phai, 17, 52), '#ffd23f');
}
/** Lời nhắc. Điện thoại nằm ngang thì hạ xuống giữa hai cụm nút, khỏi che nhân vật. */
export function nhacNho(c: Ctx, s: Stage, chu: string, manh = false) { if (s.h >= 480 || s.practice || !chu) { s.prompt(chu, manh); return; } s.prompt(''); const W = max(150, s.w - 2 * le(s.w) - 370), co_ = max(11, vua(c, chu, 17, W, '"Be Vietnam Pro"')); chuTo(c, chu, s.w / 2 - 14, s.h - 20, co_, manh ? '#ffd23f' : '#fffdf6'); }
/** Nút to ở mép dưới. Trả về khung để dò ngón tay. */
export const oNut = (s: Stage, i: number, n: number, cao = 60) => { const w = min(n === 1 ? 230 : 150, (s.w - 16 - n * 8) / n), x = s.w / 2 + (i - (n - 1) / 2) * (w + 8) - w / 2; return { x, y: s.h - cao - 26, w, h: cao }; };
export const trong_ = (b: { x: number; y: number; w: number; h: number }, x: number, y: number, le = 8) => x > b.x - le && x < b.x + b.w + le && y > b.y - le && y < b.y + b.h + le;
export function veNut(c: Ctx, b: { x: number; y: number; w: number; h: number }, ten: string, mau = '#fffdf6', phu = '', nhay = 0) { hop(c, b.x, b.y + nhay, b.w, b.h, 15, mau, 3); chuTo(c, ten, b.x + b.w / 2, b.y + (phu ? b.h * 0.36 : b.h / 2) + nhay, vua(c, ten, 19, b.w - 18), '#ffd23f'); if (phu) chuVua(c, phu, b.x + b.w / 2, b.y + b.h * 0.74 + nhay, 12.5); }
/** Vòng tròn đầy dần quanh một điểm, dùng khi đang bẻ, đang bị nghi. */
export function vongDay(c: Ctx, x: number, y: number, r: number, v: number, mau: string) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = '#fffdf6'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); if (v <= 0) return; c.strokeStyle = mau; c.lineWidth = 5.5; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * min(1, v)); c.stroke(); }
/** Chữ to giật mạnh lúc bị phát hiện. */
export function hetToang(c: Ctx, s: Stage, dong: string[], t: number, mau = '#ff6a4a') { const k = min(1, t * 6); c.save(); c.translate(s.w / 2 + sin(t * 50) * 4 * max(0, 1 - t * 0.8), s.h * 0.2); c.scale(2 - k, 2 - k); dong.forEach((d, i) => chuTo(c, d, 0, i * 42, vua(c, d, i ? 27 : 44, s.w * 0.88), i ? '#ffd23f' : mau)); c.restore(); }
