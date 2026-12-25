// Những thứ vẽ phẳng đè lên cảnh 3D: bóng nói, thanh khoảng cách, nút chạy nhanh, mặt chó mặt người bé xíu.
import { INK, dau, type Ctx } from '../../art/figures.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { TAU, clamp } from '../../engine/util.ts';

const { sin, cos, PI, min, max } = Math;
export const chuTo = (c: Ctx, t: string, x: number, y: number, co: number, m = '#ffd23f') => { c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = co * 0.24; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = m; c.fillText(t, x, y); };
export const chuVua = (c: Ctx, t: string, x: number, y: number, co: number, m = INK, can: CanvasTextAlign = 'center') => { c.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; c.textAlign = can; c.textBaseline = 'middle'; c.fillStyle = m; c.fillText(t, x, y); };
export const hop = (c: Ctx, x: number, y: number, w: number, h: number, r: number, m: string, day = 2.5) => { c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = day; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); };
/** Chữ dài thì chữ nhỏ lại cho vừa `rong`. */
export const vua = (c: Ctx, t: string, co: number, rong: number, phong = 'Bungee') => { c.font = `400 ${co}px ${phong}, "Be Vietnam Pro", sans-serif`; const w = c.measureText(t).width; return w > rong ? (co * rong) / w : co; };

/** Bóng nói có đuôi chỉ vào người nói. */
export function bongNoi(c: Ctx, chu: string, x: number, y: number, W: number, k = 1, tren = 130) {
  c.font = '700 14px "Be Vietnam Pro", sans-serif'; const toiDa = min(210, W * 0.56), tu = chu.split(' '), dong: string[] = ['']; for (const t of tu) { const th = dong[dong.length - 1] ? `${dong[dong.length - 1]} ${t}` : t; if (c.measureText(th).width > toiDa && dong[dong.length - 1]) dong.push(t); else dong[dong.length - 1] = th; }
  const w = max(...dong.map((d) => c.measureText(d).width)) + 24, h = dong.length * 18 + 14, bx = clamp(x - w / 2, 8, W - w - 8), by = max(tren, y - h - 14), dx = clamp(x, bx + 16, bx + w - 16); c.save(); c.globalAlpha = min(1, k * 1.4); c.translate(dx, by + h); c.scale(0.7 + 0.3 * min(1, k * 1.6), 0.7 + 0.3 * min(1, k * 1.6)); c.translate(-dx, -by - h);
  c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.roundRect(bx, by, w, h, 13); c.fill(); c.stroke(); c.beginPath(); c.moveTo(dx - 8, by + h - 1.5); c.lineTo(dx + (x - dx) * 0.6, by + h + 12); c.lineTo(dx + 8, by + h - 1.5); c.fill(); c.beginPath(); c.moveTo(dx - 8, by + h); c.lineTo(dx + (x - dx) * 0.6, by + h + 12); c.lineTo(dx + 8, by + h); c.stroke(); dong.forEach((d, i) => chuVua(c, d, bx + w / 2, by + 16 + i * 18, 14)); c.restore();
}

export function matCho(c: Ctx, x: number, y: number, r: number, mau = '#d9964a', gian = true) {
  c.save(); c.translate(x, y); c.scale(r / 20, r / 20); c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; for (const s of [-1, 1]) { c.fillStyle = mau; c.beginPath(); c.moveTo(s * 5, -12); c.lineTo(s * 17, -25); c.lineTo(s * 18, -5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e79a86'; c.beginPath(); c.moveTo(s * 10, -13); c.lineTo(s * 15.6, -20); c.lineTo(s * 15.6, -9); c.fill(); }
  c.fillStyle = mau; c.beginPath(); c.ellipse(0, 0, 18, 17, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fbe9c8'; c.beginPath(); c.ellipse(0, 7, 11, 9, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * 7, -4, 4.6, 5, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * 6.4, -3.4, 2.8, 0, TAU); c.fill(); if (gian) { c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 12, -12); c.lineTo(s * 3.6, -8.4); c.stroke(); } }
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, 2.6, 4, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#7a1f1c'; c.beginPath(); c.ellipse(0, 11, 6, gian ? 4.2 : 2, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, 8.4); c.lineTo(s * 2.4, 8.4); c.lineTo(s * 3.7, 11.6); c.fill(); } c.restore();
}
/** Đầu một bạn trong xóm. `i` là số thứ tự của bốn bạn đầu. */
export function matBe(c: Ctx, i: number, x: number, y: number, r: number) { c.save(); c.translate(x, y); const k = r / 21; c.scale(k, k); c.translate(0, 82); dau(c, NGUOI[i].look, { view: 'front', mood: 'lo', blink: false } as Parameters<typeof dau>[2]); c.restore(); }
export function matNguoiLon(c: Ctx, x: number, y: number, r: number, toc = '#d9d4ca', da = '#e2a878') { c.save(); c.translate(x, y); c.scale(r / 20, r / 20); c.strokeStyle = INK; c.lineWidth = 2.6; c.fillStyle = da; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.stroke(); c.fillStyle = toc; c.beginPath(); c.arc(0, -2, 17, PI * 1.08, PI * 1.92); c.quadraticCurveTo(0, -9, -15.8, -6); c.fill(); c.stroke(); c.fillStyle = INK; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 6, 0, 2.4, 0, TAU); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(s * 11, -7); c.lineTo(s * 3, -4); c.stroke(); } c.fillStyle = '#7a1f1c'; c.beginPath(); c.ellipse(0, 9, 5.6, 4, 0, 0, TAU); c.fill(); c.restore(); }

export interface So { pt: number; giay: number; gan: boolean; suc: number; nhanh: boolean; toc: string; ten: string; mau: number; t: number }
export const NUT_R = 37;
export const choNut = (w: number, h: number) => ({ x: w - NUT_R - 16, y: h - NUT_R - 22 });
/** Thanh khoảng cách dưới hàng ô điểm: mặt kẻ đuổi chạy từ trái tới mặt bạn ở bên phải. */
export function bangDuoi(c: Ctx, w: number, y: number, o: So, veDuoi: (c: Ctx, x: number, y: number, r: number) => void, minh: number) {
  const W = min(w - 24, 380), x = (w - W) / 2, H = 50, x0 = x + 62, x1 = x + W - 34; hop(c, x, y, W, H, 14, 'rgba(255,253,246,.95)'); const nguy = o.pt < 25, mau = nguy ? '#d9382a' : o.pt < 50 ? '#e88a1c' : '#4d9a3c';
  chuVua(c, nguy && sin(o.t * 12) > -0.3 ? 'SẮP BỊ TÓM!' : `Cách ${o.ten} ${o.pt}%`, x0 - 8, y + 14, 12.5, nguy ? '#b3261a' : INK, 'left'); chuVua(c, `${Math.floor(o.giay / 60)}:${String(Math.floor(o.giay % 60)).padStart(2, '0')}`, x + W - 58, y + 14, 12.5, INK, 'right');
  c.fillStyle = '#e4d6b8'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(x0 - 8, y + 25, x1 - x0, 14, 7); c.fill(); c.stroke(); const L = (x1 - x0) * clamp(o.pt / 100, 0.03, 1); c.save(); c.beginPath(); c.roundRect(x0 - 8, y + 25, x1 - x0, 14, 7); c.clip(); c.fillStyle = mau; c.fillRect(x1 - 8 - L, y + 25, L, 14); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x1 - 8 - L, y + 27, L, 4); c.restore(); c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(x0 - 8, y + 25, x1 - x0, 14, 7); c.stroke();
  const lac = nguy ? sin(o.t * 30) * 1.6 : 0; veDuoi(c, x + 28 + lac, y + 27, 19); matBe(c, minh, x + W - 24, y + 27, 17);
}
/** Nút giữ để chạy nhanh, vòng quanh là sức còn lại. */
export function nutNhanh(c: Ctx, w: number, h: number, o: So, may: boolean) {
  const { x, y } = choNut(w, h), r = NUT_R; c.globalAlpha = o.suc > 0.06 ? 1 : 0.6; c.fillStyle = o.nhanh ? '#ffd23f' : 'rgba(255,253,246,.94)'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#e4d6b8'; c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.stroke(); c.strokeStyle = o.suc > 0.35 ? '#4d9a3c' : '#e88a1c'; c.beginPath(); c.arc(x, y, r - 7, -PI / 2, -PI / 2 + TAU * max(0.001, o.suc)); c.stroke();
  c.fillStyle = o.nhanh ? '#c23a24' : '#e8a530'; c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 4, y - 17); c.lineTo(x - 11, y + 3); c.lineTo(x - 1, y + 3); c.lineTo(x - 5, y + 17); c.lineTo(x + 11, y - 4); c.lineTo(x + 1, y - 4); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; chuTo(c, may ? 'Shift' : 'Nhanh', x, y + r + 9, 12, '#fff'); void cos;
}
/** Mũi tên chỉ dẫn to giữa màn hình: 0 trái, 1 phải, 2 lên, 3 xuống. */
export function muiTenTo(c: Ctx, x: number, y: number, r: number, h: 0 | 1 | 2 | 3, t: number, mau = '#ffd23f') { const a = [PI, 0, -PI / 2, PI / 2][h], d = ((t * 1.6) % 1) * r * 0.6; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 0.95; for (const k of [0, 1]) { c.save(); c.translate(-r * 0.4 + d + k * r * 0.55, 0); c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(r * 0.5, 0); c.lineTo(-r * 0.1, -r * 0.62); c.lineTo(-r * 0.1, -r * 0.24); c.lineTo(-r * 0.5, -r * 0.24); c.lineTo(-r * 0.5, r * 0.24); c.lineTo(-r * 0.1, r * 0.24); c.lineTo(-r * 0.1, r * 0.62); c.closePath(); if (!k) c.globalAlpha = 0.45; c.fill(); c.stroke(); c.restore(); } c.restore(); }
export const doNguy = (c: Ctx, w: number, h: number, k: number, t: number, m = '194,58,36') => { if (k <= 0) return; const q = c.createRadialGradient(w / 2, h / 2, min(w, h) * 0.4, w / 2, h / 2, max(w, h) * 0.62); q.addColorStop(0, `rgba(${m},0)`); q.addColorStop(1, `rgba(${m},${0.5 * k * (0.75 + 0.25 * sin(t * 9))})`); c.fillStyle = q; c.fillRect(0, 0, w, h); };
/** Vệt gió khi chạy nhanh. */
export function gioTat(c: Ctx, w: number, h: number, t: number) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i * 2.4 + 0.3, k = (t * 2.2 + i * 0.37) % 1, r0 = max(w, h) * (0.3 + k * 0.32), r1 = r0 + 30 + k * 60, x = w / 2, y = h * 0.42; c.lineWidth = 1.5 + k * 2.5; c.globalAlpha = sin(k * PI) * 0.8; c.beginPath(); c.moveTo(x + cos(a) * r0 * 0.7, y + sin(a) * r0); c.lineTo(x + cos(a) * r1 * 0.7, y + sin(a) * r1); c.stroke(); } c.globalAlpha = 1; }
