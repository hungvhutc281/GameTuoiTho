// Nét vẽ dùng chung cho các bước hướng dẫn: sân, chữ, mũi tên, ngón tay chỉ, đứa trẻ.
import { INK, kid, type Ctx, type KidLook, type KidPose } from '../art/figures.ts';
import { shade } from '../art/props.ts';
import { gay } from '../art/hoi.ts';
import { hinh } from '../art/vat-that.ts';
import { TAU, clamp } from '../engine/util.ts';

/** Vẽ một khung hình của bước, `t` là số giây từ lúc mở bước. */
export type Ve = (c: Ctx, w: number, h: number, t: number) => void;
export interface CachChoi {
  buoc: { chu: string; ve: Ve }[];
  that: { can: string; nguoi: string; luat: string[]; nho?: string; meo?: string[]; meoTen?: string };
  dong?: string[];
}

export const pose = (p: Partial<KidPose> = {}): KidPose => ({ view: 'front', stride: 0, running: false, arm: 0.2, mood: 'vui', ...p });
/** Chạy lặp từ 0 đến 1 trong T giây. */
export const lap = (t: number, T: number) => (t % T) / T;
/** Đoạn a..b của vòng lặp, đi êm từ 0 đến 1. */
export const doan = (k: number, a: number, b: number) => { const e = clamp((k - a) / (b - a), 0, 1); return e * e * (3 - 2 * e); };
export const san = (c: Ctx, w: number, h: number, y = 0.36, a = '#a9d3c4', b = '#d9a066') => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.beginPath(); c.moveTo(0, h * y); c.quadraticCurveTo(w / 2, h * (y - 0.04), w, h * y); c.lineTo(w, h); c.lineTo(0, h); c.fill(); };
export const chu = (c: Ctx, s: string, x: number, y: number, co = 20, mau = '#ffd23f') => { c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = co * 0.27; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y); };
export const vong = (c: Ctx, x: number, y: number, r: number, mau: string, day = 4, dep = 1) => { c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); c.ellipse(x, y, r, r * dep, 0, 0, TAU); c.stroke(); };
export const mui = (c: Ctx, x1: number, y1: number, x2: number, y2: number, mau = '#c23a24') => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  for (const [m, d] of [[INK, 10], [mau, 6]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.moveTo(x2 - Math.cos(a - 0.6) * 15, y2 - Math.sin(a - 0.6) * 15); c.lineTo(x2, y2); c.lineTo(x2 - Math.cos(a + 0.6) * 15, y2 - Math.sin(a + 0.6) * 15); c.stroke(); }
};
/** Ngón tay chỉ, đầu ngón ở (x, y). `nhan` là 1 khi đang chạm. */
export const tay = (c: Ctx, x: number, y: number, nhan: number) => {
  if (nhan > 0.5) { vong(c, x, y, 17, '#fffdf6', 5); vong(c, x, y, 25, 'rgba(255,253,246,.55)', 4); }
  c.save(); c.translate(x, y + (1 - nhan) * 8); c.rotate(-0.38); c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#1f8f8a'; c.beginPath(); c.roundRect(-8, 50, 31, 20, 5); c.fill(); c.stroke();
  c.fillStyle = '#f0c092'; c.beginPath(); c.roundRect(-10, 25, 35, 30, 11); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-7, -1, 14, 40, 7); c.fill(); c.stroke();
  c.fillRect(-5.4, 26, 11, 14); c.lineWidth = 2; c.beginPath(); c.moveTo(11, 29); c.lineTo(11, 38); c.moveTo(18, 30); c.lineTo(18, 38); c.stroke();
  c.restore();
};
/** Cần tròn ở góc trái, ngón tay kéo núm vàng: đi vòng vòng, hay nghiêng về hướng (hx, hy) từ -1 tới 1. `nhan` bằng 0 là đã buông tay. */
export const canKeo = (c: Ctx, h: number, t: number, hx = Math.cos(t * 1.5), hy = Math.sin(t * 1.5), nhan = 1) => { const r = Math.min(36, h * 0.2), x = r + 14, y = h - r - 14, dx = hx * r * 0.6 * nhan, dy = hy * r * 0.6 * nhan; c.globalAlpha = 0.75; c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x + dx, y + dy, r * 0.42, 0, TAU); c.fill(); c.stroke(); tay(c, x + dx, y + dy + 3, nhan); };
export const be = (c: Ctx, x: number, y: number, h: number, l: KidLook, p: Partial<KidPose> = {}, day = 0) => { shade(c, x, y, h * 0.2); if (!day) return kid(c, x, y, h, l, pose(p)); c.save(); c.translate(x, y); c.rotate(day); kid(c, 0, 0, h, l, pose(p)); c.restore(); };
export const que = (c: Ctx, x: number, y: number, a: number, d: number, sang = false) => { const p = Math.cos(a) * d, q = Math.sin(a) * d * 0.7; if (sang) { c.lineCap = 'round'; c.strokeStyle = '#ffd23f'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - p, y - q); c.lineTo(x + p, y + q); c.stroke(); } gay(c, x - p, y - q, x + p, y + q, 5.4); };
export const bong = (c: Ctx, x: number, y: number, r: number) => { if (hinh(c, 'buoi', x, y, r * 2.2)) return; c.fillStyle = '#8fb84b'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4f7d3a'; c.beginPath(); c.ellipse(x + 1, y - r, r * 0.42, r * 0.17, -0.3, 0, TAU); c.fill(); };
export const day = (c: Ctx, mau: string, dayNet: number, ve: () => void) => { for (const [m, d] of [[INK, dayNet + 3], [mau, dayNet]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); ve(); c.stroke(); } };
