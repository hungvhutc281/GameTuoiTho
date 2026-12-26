// Nút bấm trên màn hình của các trò 9x, 2k: xếp ở hai góc dưới cho vừa hai ngón cái, bấm chuột cũng được.
import { INK, type Ctx } from '../../art/figures.ts';
import { TAU } from '../../engine/util.ts';
import { chuTo } from './ve-tren.ts';

const { PI, min, max, sin, hypot } = Math;
export type Lenh = 'trai' | 'phai' | 'nhay' | 'cui' | 'nhanh';
export interface Nut { x: number; y: number; r: number }

/** Lề hai bên. Màn hình quá rộng thì kéo hai cụm vào gần giữa, khỏi phải rê chuột từ mép này sang mép kia. */
export const le = (w: number) => max(w < 350 ? 9 : 14, (w - 1080) / 2);
export const co = (w: number, h: number) => (w < 350 || h < 340 ? 30 : min(w, h) < 600 ? 34 : 42);
/** Bốn chỗ đặt nút: góc trái, góc phải, trên nút góc phải, cạnh nút góc phải. */
export function goc(w: number, h: number) {
  const r = co(w, h), l = le(w), y = h - r - 22, b = r * 2 + 10;
  return { trai: { x: l + r, y, r }, trai2: { x: l + r + b, y, r }, phai: { x: w - l - r, y, r }, tren: { x: w - l - r, y: y - b - 2, r }, canh: { x: w - l - r - b, y, r } };
}
/** Năm nút của đoạn chạy: trái là né hai bên, phải là nhảy, cúi và chạy nhanh. */
export function nutChay(w: number, h: number): Record<Lenh, Nut> { const g = goc(w, h); return { trai: g.trai, phai: g.trai2, nhay: g.tren, cui: g.phai, nhanh: g.canh }; }
export const trong = (n: Nut, x: number, y: number, them = 9) => hypot(x - n.x, y - n.y) < n.r + them;
/** Ngón tay đang ở nút nào; chạm vào khe giữa hai nút thì tính cho nút gần hơn. */
export function trungNut(ds: Record<Lenh, Nut>, x: number, y: number): Lenh | null {
  let k: Lenh | null = null, d = 1e9; for (const t in ds) { const n = ds[t as Lenh], q = hypot(x - n.x, y - n.y); if (q < n.r + 11 && q < d) { d = q; k = t as Lenh; } } return k;
}

export type Hinh = 'trai' | 'phai' | 'len' | 'xuong' | 'set' | 'chan' | 'bun';
function hinh(c: Ctx, h: Hinh, x: number, y: number, k: number, mau: string) {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = 2.4 / k; c.lineJoin = 'round';
  if (h === 'set') { c.beginPath(); c.moveTo(0.22, -0.95); c.lineTo(-0.62, 0.16); c.lineTo(-0.06, 0.16); c.lineTo(-0.28, 0.95); c.lineTo(0.62, -0.22); c.lineTo(0.06, -0.22); c.closePath(); c.fill(); c.stroke(); }
  else if (h === 'chan') for (const [dx, dy] of [[-0.42, 0.28], [0.42, -0.28]]) { c.beginPath(); c.ellipse(dx, dy + 0.12, 0.27, 0.4, 0, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(dx - 0.24 + i * 0.16, dy - 0.42 + Math.abs(i - 1.2) * 0.06, 0.085, 0, TAU); c.fillStyle = INK; c.fill(); } c.fillStyle = mau; }
  else if (h === 'bun') { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, r = 0.66 + sin(a * 5) * 0.12; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-0.2, -0.22, 0.17, 0, TAU); c.fill(); }
  else { c.rotate({ trai: PI, phai: 0, len: -PI / 2, xuong: PI / 2 }[h]); c.beginPath(); c.moveTo(0.9, 0); c.lineTo(0.06, -0.86); c.lineTo(0.06, -0.36); c.lineTo(-0.8, -0.36); c.lineTo(-0.8, 0.36); c.lineTo(0.06, 0.36); c.lineTo(0.06, 0.86); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
export interface KieuNut { hinh: Hinh; chu?: string; /** Đang đè tay lên. */ bam?: boolean; /** Lúc này nên bấm nút này. */ sang?: boolean; /** Vòng đầy vơi quanh nút, 0 tới 1. */ vong?: number; mauVong?: string; mau?: string; mo?: boolean; /** Phím tương ứng trên bàn phím. */ phim?: string }
export function veNutTron(c: Ctx, n: Nut, o: KieuNut, t = 0) {
  const nhip = o.sang ? 0.5 + 0.5 * sin(t * 13) : 0, r = n.r * (o.bam ? 0.92 : 1 + nhip * 0.07), { x, y } = n; c.save(); c.lineCap = 'round';
  if (o.sang) { c.globalAlpha = 0.5 + nhip * 0.5; c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r + 7, 0, TAU); c.stroke(); }
  c.globalAlpha = o.mo ? 0.55 : o.bam || o.sang ? 1 : 0.88; c.fillStyle = 'rgba(43,29,21,.28)'; c.beginPath(); c.arc(x, y + (o.bam ? 1 : 4), r, 0, TAU); c.fill();
  c.fillStyle = o.mau ?? (o.bam || o.sang ? '#ffd23f' : '#fffdf6'); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
  if (o.vong !== undefined) { c.lineWidth = 5.5; c.strokeStyle = '#e4d6b8'; c.beginPath(); c.arc(x, y, r - 6, 0, TAU); c.stroke(); if (o.vong > 0) { c.strokeStyle = o.mauVong ?? '#4d9a3c'; c.beginPath(); c.arc(x, y, r - 6, -PI / 2, -PI / 2 + TAU * min(0.999, o.vong)); c.stroke(); } }
  const v = o.vong !== undefined; hinh(c, o.hinh, x, y - (o.chu ? r * (v ? 0.24 : 0.2) : 0), r * (o.chu ? (v ? 0.34 : 0.4) : 0.56), o.bam || o.sang ? '#c23a24' : o.hinh === 'bun' ? '#7a5432' : '#1f6f63');
  if (o.chu) { c.font = `700 ${Math.round(r * (v ? 0.34 : 0.38))}px "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; const w = c.measureText(o.chu).width, k = min(1, (r * (v ? 1.16 : 1.5)) / w); c.translate(x, y + r * (v ? 0.36 : 0.46)); c.scale(k, k); c.fillText(o.chu, 0, 0); }
  c.restore(); if (o.phim) chuTo(c, o.phim, x, y + n.r + 10, 11, '#fff');
}
