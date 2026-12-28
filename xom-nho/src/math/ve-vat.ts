// Con vật, tàu xe, đồ đạc cho các trò toán thêm sau. Hàm nào cũng đặt chân hoặc đáy tại (x, y), `h` là chiều cao.
import { INK, star, type Ctx } from '../art/figures.ts';
import { THAT } from '../art/nguoi-that.ts';
import { lantern } from '../art/que.ts';
import { poly } from '../art/scenery.ts';

const TAU = Math.PI * 2, { sin, cos, abs, PI, min, max } = Math;
const vao = (c: Ctx, x: number, y: number, s: number, dir = 1) => { c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; };
const bau = (c: Ctx, x: number, y: number, rx: number, ry: number, mau: string, vien = 2, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fillStyle = mau; c.fill(); if (vien) { c.strokeStyle = INK; c.lineWidth = vien; c.stroke(); } };
const net = (c: Ctx, p: number[], mau: string, day: number) => { c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const chan = (c: Ctx, p: number[], mau: string, day: number) => { net(c, p, INK, day + 3.4); net(c, p, mau, day); };
/** Mắt tròn có đốm sáng; `nham` là đang chớp. */
const mat = (c: Ctx, x: number, y: number, r: number, nham = false) => { if (nham) { c.strokeStyle = INK; c.lineWidth = r * 0.8; c.beginPath(); c.arc(x, y - r * 0.4, r, 0.3, PI - 0.3); c.stroke(); return; } bau(c, x, y, r, r * 1.1, INK, 0); bau(c, x + r * 0.35, y - r * 0.4, r * 0.34, r * 0.34, '#fff', 0); };
const chop = (t: number) => t % 3.7 < 0.13;

/** Chữ trên biển, tự thu nhỏ cho vừa bề ngang `rong`. Phông Bungee chỉ có chữ hoa, nên số đo (4 m, 3 km) viết bằng phông thường cho đúng ký hiệu. */
export function chu(c: Ctx, s: string, x: number, y: number, co: number, mau = INK, rong = 999, dam = !/\d k?[mg]$/.test(s)) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = mau; const f = (n: number) => { c.font = dam ? `400 ${n}px Bungee, "Be Vietnam Pro", sans-serif` : `700 ${n}px "Be Vietnam Pro", sans-serif`; };
  f(co); const w = c.measureText(s).width; if (w > rong) f((co * rong) / w); c.fillText(s, x, y);
}
/** Tấm biển gỗ có chữ, tâm tại (x, y). */
export function bien(c: Ctx, s: string, x: number, y: number, w: number, h: number, nen = '#fff6dc', coc = 0, co = h * 0.62) {
  if (coc) poly(c, [x - 1.1, y, x + 1.1, y, x + 1.1, y + coc, x - 1.1, y + coc], '#8b5a2e', 0.6);
  c.fillStyle = 'rgba(43,29,21,.22)'; c.beginPath(); c.roundRect(x - w / 2 + 0.5, y - h / 2 + 0.9, w, h, h * 0.22); c.fill();
  c.fillStyle = nen; c.strokeStyle = INK; c.lineWidth = 0.75; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.22); c.fill(); c.stroke(); chu(c, s, x, y + h * 0.04, co, nen === '#c23a24' || nen === '#1f6f66' ? '#fff6dc' : INK, w * 0.88);
}
export const bong = (c: Ctx, x: number, y: number, r: number) => bau(c, x, y, r, r * 0.24, 'rgba(40,40,20,.22)', 0);

export function lon(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, an = false) {
  if (THAT.v?.thu(c, x, y, h, dir, { ten: 'lon', viec: an ? 'an' : undefined, net: an ? undefined : 'vui' })) return;
  vao(c, x, y, h / 40, dir); const g = an ? 5 + sin(t * 9) * 1.6 : 0, H = '#f4aaa6', D = '#e58d8b';
  for (const px of [-13, -5, 7, 13]) chan(c, [px, -9, px, -1.5], D, 5);
  c.lineWidth = 1.8; c.strokeStyle = INK; c.beginPath(); c.moveTo(-21, -21); c.bezierCurveTo(-30, -25, -29, -14, -25, -17); c.bezierCurveTo(-22, -20, -28, -24, -31, -21); c.stroke();
  bau(c, -2, -19, 21, 14, H); bau(c, -5, -11.5, 12, 4, 'rgba(255,240,235,.45)', 0);
  c.save(); c.translate(17, -22 + g); c.rotate(g * 0.05);
  for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 3 - 3, -8); c.lineTo(o * 5 - 4, -16); c.lineTo(o * 4 + 3, -8.5); c.closePath(); c.fillStyle = D; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
  bau(c, 0, 0, 10.5, 10, H); bau(c, 7.5, 2.4, 4.6, 4.2, D, 1.6); bau(c, 6.2, 2.2, 0.8, 1.3, INK, 0); bau(c, 9, 2.2, 0.8, 1.3, INK, 0); mat(c, 1.6, -2.6, 1.5, chop(t + x)); bau(c, -2, 3, 2.4, 1.6, 'rgba(230,90,90,.4)', 0);
  c.restore(); c.restore();
}

export function meo(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, vui = false, mau = '#e9a23f') {
  if (THAT.v?.thu(c, x, y, h * 0.92, dir, { ten: 'meo', mau: mau === '#e9a23f' ? undefined : mau, viec: 'ngoi', net: vui ? 'vui' : undefined, ngang: 0.95 })) return;
  vao(c, x, y, h / 46, dir); const V = '#c67a24', q = sin(t * 3) * 5;
  chan(c, [-11, -4, -19, -6, -23, -14 - q * 0.4, -19 + q * 0.3, -23], mau, 4.6);
  c.beginPath(); c.moveTo(-13, 0); c.bezierCurveTo(-17, -17, -8, -27, 1, -27); c.bezierCurveTo(9, -27, 13, -14, 11, 0); c.closePath(); c.fillStyle = mau; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  bau(c, 3, -9, 5.6, 8, '#fff3dc', 0); for (const px of [-1, 7]) bau(c, px, -1.6, 4, 2.4, '#fff3dc', 1.6);
  for (const o of [0, 1]) net(c, [-12 + o * 1.4, -13 - o * 5, -7 + o * 1.4, -12 - o * 5], V, 2);
  c.translate(2, -31); c.rotate(sin(t * 1.6) * 0.06);
  for (const o of [-1, 1]) { poly(c, [o * 11, -4, o * 10, -15, o * 2.6, -9.6], mau, 2); poly(c, [o * 9, -6.4, o * 8.7, -11.4, o * 5, -8.8], '#f4aaa6'); }
  bau(c, 0, 0, 12, 10.4, mau); for (const o of [-1, 0, 1]) net(c, [o * 3, -9.6, o * 2.4, -6], V, 1.8); bau(c, 0, 4.4, 6, 4, '#fff3dc', 0);
  if (vui) for (const o of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(o * 5, 0, 2.4, PI + 0.3, -0.3); c.stroke(); } else for (const o of [-1, 1]) mat(c, o * 5, -0.8, 2, chop(t));
  poly(c, [-1.6, 2.2, 1.6, 2.2, 0, 4], '#d2605e', 0.8); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-1.6, 7, -3.6, 5.6); c.moveTo(0, 4); c.quadraticCurveTo(1.6, 7, 3.6, 5.6); c.stroke();
  for (const o of [-1, 1]) for (const k of [-1, 1]) net(c, [o * 7, 3.4 + k, o * 15, 2.6 + k * 2.6], INK, 0.8);
  c.restore();
}

/** `nhay` từ 0 tới 1: đang ở đoạn nào của cú nhảy, 0 là ngồi. */
export function ech(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, nhay = 0) {
  if (THAT.v?.thu(c, x, y, h * 0.84, dir, { ten: 'ech', viec: nhay > 0.02 && nhay < 0.98 ? 'nhay' : 'dung', nhay })) return;
  vao(c, x, y, h / 30, dir); const b = sin(nhay * PI), X = '#6fb345', D = '#4f8f35';
  if (b > 0.02) { c.rotate(-0.5 * cos(nhay * PI)); for (const o of [-1, 1]) chan(c, [-6, -6 + o, -15 - b * 4, -3 + o * 3, -21 - b * 6, 3 + o * 2], D, 3.6); } else for (const o of [-1, 1]) { c.save(); c.translate(o * 9 - 2, -4); bau(c, 0, 0, 6.4, 4.8, D, 1.7, o * 0.4); chan(c, [o * 2, 3, o * 7, 3.4], D, 2.4); c.restore(); }
  bau(c, 0, -9, 11, 8.6, X, 1.9); bau(c, 1, -6, 7.6, 5, '#d9edab', 0);
  for (const o of [-1, 1]) if (b <= 0.02) chan(c, [o * 5, -5, o * 6, -0.6, o * 8.4, -0.4], X, 2.4);
  bau(c, 0, -16, 10.4, 6.4, X, 1.9); for (const o of [-1, 1]) { bau(c, o * 5.6, -21.4, 3.6, 3.6, X, 1.7); bau(c, o * 5.6, -21.6, 2.4, 2.4, '#fffdf0', 0); mat(c, o * 5.8, -21.6, 1.3, chop(t)); }
  c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -17.6, 6.6, 0.35, PI - 0.35); c.stroke(); for (const o of [-1, 1]) bau(c, o * 7.4, -14.6, 1.7, 1.1, 'rgba(230,90,90,.5)', 0);
  c.restore();
}

/** Chim sẻ; `bay` là đang vỗ cánh. */
export function se(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, bay = false) {
  if (THAT.v?.thu(c, x, y, h * 0.92, dir, { ten: 'se', viec: bay ? 'bay' : undefined })) return;
  vao(c, x, y, h / 24, dir); const N = '#a86f3e', D = '#74451f', f = bay ? sin(t * 26) : 0;
  poly(c, [-9, -9, -20, -13 + (bay ? 0 : sin(t * 2 + x) * 1.4), -19, -8, -9, -5], D, 1.5);
  if (!bay) for (const o of [-1.6, 2]) net(c, [o, -3, o + 0.4, 0.4], '#c98a4a', 1.4);
  if (bay) { c.save(); c.translate(-2, -10); c.scale(1, f); c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-13, -14, -7, -19); c.quadraticCurveTo(4, -13, 5, 0); c.closePath(); c.fillStyle = D; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  bau(c, 0, -9, 10, 7.4, N, 1.7); bau(c, 2.4, -6.4, 6.6, 4.4, '#f4e4c4', 0); bau(c, 8, -16, 6, 5.6, N, 1.7);
  c.beginPath(); c.arc(8, -16.6, 5.2, PI * 1.04, PI * 1.92); c.closePath(); c.fillStyle = D; c.fill(); bau(c, 10.4, -13.6, 2.6, 2, '#f4e4c4', 0);
  poly(c, [13.4, -17.4, 18.6, -15.4, 13.2, -13.8], '#4c3a2c', 1); mat(c, 10.2, -17, 1.2);
  if (!bay) { c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(-2, -15, 4, -10); c.quadraticCurveTo(-1, -4, -10, -6); c.closePath(); c.fillStyle = D; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); }
  c.restore();
}

/** Ong, (x, y) là giữa mình. */
export function ong(c: Ctx, x: number, y: number, h: number, dir: number, t = 0) {
  if (THAT.v?.thu(c, x, y + h * 0.42, h * 0.95, dir, { ten: 'ong', viec: 'bay' })) return;
  vao(c, x, y + sin(t * 5 + x) * h * 0.06, h / 20, dir);
  for (const o of [-1, 1]) { c.save(); c.translate(-1, -5); c.rotate(-0.5 + o * 0.35 + sin(t * 50) * 0.16); bau(c, 0, -5.6, 3.4, 6.6, 'rgba(226,244,250,.88)', 1.1); c.restore(); }
  poly(c, [-9.6, -1.4, -14, 0.4, -9.6, 2], INK); c.save(); c.beginPath(); c.ellipse(-0.6, 0.4, 9.6, 6.4, 0, 0, TAU); c.fillStyle = '#ffc928'; c.fill(); c.clip(); c.fillStyle = INK; for (const q of [-7.4, -2.6, 2.2]) c.fillRect(q, -8, 2.5, 17); c.restore();
  c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.ellipse(-0.6, 0.4, 9.6, 6.4, 0, 0, TAU); c.stroke(); bau(c, 8.6, -0.4, 5, 4.9, '#ffd95c', 1.5); mat(c, 10.2, -1.4, 1.2); c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.arc(9.6, 1, 2, 0.4, PI - 0.6); c.stroke(); for (const o of [0, 1]) net(c, [8 + o * 3, -4.6, 9.6 + o * 4, -8.6], INK, 1); c.restore();
}

/** Voi con; `voi` từ 0 tới 1 là giơ vòi lên. */
export function voi(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, gio = 0) {
  if (THAT.v?.thu(c, x, y, h * 1.04, dir, { ten: 'voi', gio, net: gio > 0.3 ? 'vui' : undefined })) return;
  vao(c, x, y, h / 74, dir); const X = '#a3b3c4', D = '#8496aa';
  chan(c, [-30, -38, -36, -28 + sin(t * 3) * 3], D, 2.4); for (const px of [-18, 12]) chan(c, [px, -18, px, -4], D, 11);
  bau(c, -4, -36, 28, 22, X, 2.4); for (const px of [-10, 20]) { chan(c, [px, -20, px, -4], X, 12); for (const o of [-3, 0, 3]) bau(c, px + o, -2.6, 1.4, 1.2, '#f2e8da', 0); }
  const k = max(0, min(1, gio)), P = (a: number, b: number) => a + (b - a) * k;
  for (const [m, d] of [[INK, 11.6], [X, 8.2]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(35, -45); c.bezierCurveTo(P(48, 52), P(-40, -44), P(47, 60), P(-22, -58), P(50 + sin(t * 2) * 2, 53), P(-14, -78)); c.stroke(); }
  bau(c, 25, -51, 18, 17, X, 2.4); c.save(); c.translate(15, -52); c.rotate(sin(t * 2.4) * 0.1); bau(c, -3, 0, 11, 15, D, 2.2, 0.2); bau(c, -2, 1, 6.6, 10, '#d9b7b4', 0, 0.2); c.restore();
  mat(c, 33, -54, 2.2, chop(t)); bau(c, 32, -45, 3.4, 2.2, 'rgba(230,110,110,.4)', 0); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(32, -42, 4, 0.2, 1.7); c.stroke(); for (const o of [-2, 0, 2]) net(c, [24 + o, -67, 24 + o * 1.8, -72], INK, 1.2); c.restore();
}

/** Ngựa đang phi, trên lưng là kỵ sĩ áo màu `ao`. */
export function ngua(c: Ctx, x: number, y: number, h: number, dir: number, t: number, ao: string, long = '#9b6236') {
  if (THAT.v?.thu(c, x, y, h * 0.94, dir, { ten: 'ngua', mau: long === '#9b6236' ? undefined : long, viec: 'chay', cuoi: { shirt: ao, shorts: '#efe6d2', skin: '#e9b486', hat: 'khan' } })) return;
  vao(c, x, y, h / 78, dir); const b = sin(t * 11), n = abs(b) * 3; c.translate(0, -n); const D = '#4a2c1a';
  for (const [px, k] of [[-17, 0.6], [15, 2.2], [-22, 0], [20, 1.6]] as const) { const a = sin(t * 11 + k * 2) * 0.75, x1 = px + sin(a) * 12, y1 = -20 + cos(a) * 11 - 0; chan(c, [px, -26, x1, y1 + 2, x1 + sin(a - 0.8) * 10, y1 + 11], px === -17 || px === 15 ? '#7d4c28' : long, 4.6); }
  chan(c, [-28, -36, -37, -36 + b * 3, -43, -26 + b * 4], D, 4); bau(c, -3, -34, 27, 12.6, long, 2.3);
  c.beginPath(); c.moveTo(12, -40); c.quadraticCurveTo(22, -56, 28, -64); c.lineTo(39, -57); c.quadraticCurveTo(33, -44, 24, -28); c.closePath(); c.fillStyle = long; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.3; c.stroke();
  poly(c, [27, -66, 34, -70, 50, -56, 48, -49, 40, -50, 30, -55], long, 2.3); poly(c, [28, -66, 28, -74, 33, -69], long, 1.9); mat(c, 37, -61, 1.7); bau(c, 47.4, -54, 0.9, 1.2, INK, 0);
  c.beginPath(); c.moveTo(29, -68); c.quadraticCurveTo(17, -62, 9, -42); c.quadraticCurveTo(17, -44, 20, -50); c.quadraticCurveTo(24, -56, 31, -62); c.closePath(); c.fillStyle = D; c.fill();
  poly(c, [-12, -46, 8, -46, 10, -33, -14, -33], '#f6c343', 1.8);
  chan(c, [-1, -47, 5, -38, 2, -28], '#efe6d2', 4.4); c.beginPath(); c.moveTo(-8, -45); c.lineTo(-5, -63); c.quadraticCurveTo(1, -67, 6, -62); c.lineTo(6, -45); c.closePath(); c.fillStyle = ao; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.1; c.stroke(); chan(c, [3, -59, 13, -53, 22, -52], ao, 3.8);
  bau(c, 2, -71, 7, 7.2, '#e9b486', 2); c.beginPath(); c.arc(2, -72.4, 7, PI, 0); c.closePath(); c.fillStyle = INK; c.fill(); c.fillStyle = '#d3262f'; c.fillRect(-5, -73.6, 14, 2.8); poly(c, [-4.6, -73, -13, -74 + b * 2, -11, -69 + b * 2], '#d3262f', 1); mat(c, 5.4, -69.4, 1.1); c.restore();
}

/** Cú mèo; `keu` là đang rúc, `ngu` là nhắm mắt. */
export function cu(c: Ctx, x: number, y: number, h: number, t = 0, keu = false, ngu = false) {
  if (THAT.v?.thu(c, x, y, h * 1.02, 1, { ten: 'cu', mieng: keu ? 0.8 : undefined, net: ngu ? 'ngu' : undefined, ngang: 1.45 })) return;
  vao(c, x, y, h / 46); if (keu) c.scale(1 + sin(t * 16) * 0.02, 1 - sin(t * 16) * 0.02); const N = '#8f6239', D = '#6b4425';
  for (const o of [-1, 1]) poly(c, [o * 4, -36, o * 12, -45, o * 13, -32], D, 1.9); c.beginPath(); c.moveTo(-14, -26); c.bezierCurveTo(-15, -42, 15, -42, 14, -26); c.bezierCurveTo(17, -8, 9, -1, 0, -1); c.bezierCurveTo(-9, -1, -17, -8, -14, -26); c.closePath(); c.fillStyle = N; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  bau(c, 0, -12, 8.6, 9.6, '#ecd3a4', 0); c.strokeStyle = D; c.lineWidth = 1.2; for (const [a, b] of [[-4, -17], [0, -17], [4, -17], [-2, -12.4], [2, -12.4], [-4, -8], [0, -8], [4, -8]]) { c.beginPath(); c.moveTo(a - 1.6, b); c.lineTo(a, b + 1.8); c.lineTo(a + 1.6, b); c.stroke(); }
  for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 13.4, -25); c.quadraticCurveTo(o * 19, -11, o * 9, -4); c.quadraticCurveTo(o * 9.6, -14, o * 13.4, -25); c.fillStyle = D; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(); bau(c, o * 6.4, -29, 6.6, 6.6, '#f7e8c6', 1.7); if (ngu) { c.beginPath(); c.arc(o * 6.4, -29.6, 3.6, 0.2, PI - 0.2); c.stroke(); } else { bau(c, o * 6.4, -29, 4.3, 4.3, '#ffc928', 1); mat(c, o * 6.2, -29, 2.3, chop(t)); } bau(c, o * 4, -0.6, 3, 1.5, '#e8912b', 1); }
  poly(c, [-2, -26.4, 2, -26.4, 0, keu ? -20.6 : -22.4], '#e8912b', 1.2); c.restore();
}

export function ca(c: Ctx, x: number, y: number, s: number, dir: number, mau = '#7fb3c4', so = '', t = 0) {
  if (THAT.v?.thu(c, x + s * 0.06 * dir, y + s * 0.22, s * 0.4, -dir, { ten: 'ca', mau, viec: 'boi', ngang: 0.12 })) { if (so) { const X = x + s * 0.07 * dir; c.fillStyle = 'rgba(255,253,246,.86)'; c.beginPath(); c.ellipse(X, y + s * 0.01, s * (so.length > 2 ? 0.21 : 0.17), s * 0.135, 0, 0, Math.PI * 2); c.fill(); chu(c, so, X, y + s * 0.01, s * 0.25, INK, s * 0.36); } return; }
  vao(c, x, y, s / 100, dir); const q = sin(t * 7 + x) * 5; poly(c, [24, 0, 50, -20 + q, 44, 0, 50, 20 + q], mau, 3); c.beginPath(); c.moveTo(-48, 0); c.bezierCurveTo(-34, -30, 10, -30, 30, 0); c.bezierCurveTo(10, 30, -34, 30, -48, 0); c.closePath(); c.fillStyle = mau; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  bau(c, -8, 10, 22, 7, 'rgba(255,255,255,.4)', 0); poly(c, [-14, -21, 0, -31, 8, -19], mau, 2.6); mat(c, -33, -4, 3.6); c.strokeStyle = 'rgba(43,29,21,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(-34, 0, 12, -0.8, 0.8); c.stroke();
  if (so) { c.scale(dir, 1); chu(c, so, 2 * dir, 1, 27, INK, 38); } c.restore();
}

export const trung = (c: Ctx, x: number, y: number, r: number, mau = '#f1cda2') => { bau(c, x, y, r * 0.78, r, mau, r * 0.16); bau(c, x - r * 0.26, y - r * 0.4, r * 0.18, r * 0.26, 'rgba(255,255,255,.75)', 0, 0.4); };
/** Vỉ rơm đựng mười quả, (x, y) là góc trên bên trái. */
export function vi(c: Ctx, x: number, y: number, w: number, n = 10) {
  const o = w / 5, h = o * 2.5; c.fillStyle = '#d9a94f'; c.strokeStyle = INK; c.lineWidth = w * 0.022; c.beginPath(); c.roundRect(x - o * 0.16, y - o * 0.1, w + o * 0.32, h + o * 0.14, o * 0.4); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(120,76,20,.45)'; c.lineWidth = w * 0.012; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(x + (w * i) / 9, y); c.lineTo(x + (w * i) / 9 - o * 0.2, y + h); c.stroke(); }
  for (let i = 0; i < n; i++) trung(c, x + o * ((i % 5) + 0.5), y + o * (0.62 + Math.floor(i / 5) * 1.18), o * 0.47, i % 3 ? '#f1cda2' : '#fae6cc');
}

export function xuong(c: Ctx, x: number, y: number, s: number, a = -0.5) { vao(c, x, y, s / 40); c.rotate(a); for (const [m, d] of [[INK, 11], ['#fff6e2', 7]] as const) { net(c, [-10, 0, 10, 0], m, d); for (const o of [-1, 1]) for (const k of [-1, 1]) bau(c, o * 13, k * 4, m === INK ? 6.4 : 4.4, m === INK ? 6.4 : 4.4, m, 0); } c.restore(); }

export function hoaTo(c: Ctx, x: number, y: number, r: number, canh: number, mau: string, a = 0) {
  for (let i = 0; i < canh; i++) { const g = a + (i * TAU) / canh; c.save(); c.translate(x, y); c.rotate(g); bau(c, 0, -r * 0.62, min(r * 0.36, (r * 1.7) / canh), r * 0.42, mau, r * 0.06); c.restore(); }
  bau(c, x, y, r * 0.32, r * 0.32, '#f6c343', r * 0.06); for (let i = 0; i < 5; i++) bau(c, x + cos(i * 1.26) * r * 0.15, y + sin(i * 1.26) * r * 0.15, r * 0.035, r * 0.035, '#a8641c', 0);
}
export function toOng(c: Ctx, x: number, y: number, h: number) { vao(c, x, y, h / 40); for (const [w, q] of [[9, -35], [14, -27], [16, -18.6], [14, -10.4], [8, -3.6]]) bau(c, 0, q, w, 5.4, '#e0a53a', 1.9); bau(c, 0, -12, 4, 4.4, '#4a2c12', 1.2); c.restore(); }

/** Đầu máy hơi nước chạy sang trái, rộng `w`, bánh chạm đất tại y. */
export function dauTau(c: Ctx, x: number, y: number, w: number, t: number, chay = false) {
  vao(c, x, y, w / 60); const X = '#1f6f66'; if (chay) for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i / 4) % 1; c.globalAlpha = 0.75 * (1 - k); bau(c, 15 - 35 * (1 - k * 0) + 2 + k * 26, -48 - k * 22, 4 + k * 8, 4 + k * 7, '#fffdf6', 0); } c.globalAlpha = 1;
  poly(c, [-22, -44, -12, -44, -14, -30, -20, -30], '#33333a', 2); c.fillStyle = '#33333a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-24, -48, 14, 5, 2); c.fill(); c.stroke();
  c.fillStyle = X; c.beginPath(); c.roundRect(-28, -31, 34, 20, 5); c.fill(); c.stroke(); c.fillStyle = '#f6c343'; for (const q of [-16, -5]) c.fillRect(q, -30, 2.6, 18); bau(c, -29, -21, 4, 8, '#f6c343', 1.8);
  poly(c, [4, -46, 28, -46, 28, -10, 4, -10], '#c23a24', 2); poly(c, [1, -50, 31, -50, 31, -45, 1, -45], '#33333a', 2); poly(c, [9, -40, 23, -40, 23, -27, 9, -27], '#cfeaf0', 1.8); poly(c, [-28, -11, 30, -11, 30, -6, -28, -6], '#33333a', 1.8); poly(c, [-28, -8, -38, -1, -28, -1], '#f6c343', 1.8);
  for (const [q, r] of [[-20, 6], [-6, 6], [16, 8]]) banh(c, q, -r, r, chay ? -t * 6 : 0); c.restore();
}
const banh = (c: Ctx, x: number, y: number, r: number, a: number) => { bau(c, x, y, r, r, '#4a4a52', 2); bau(c, x, y, r * 0.5, r * 0.5, '#e7c786', 1.2); for (let i = 0; i < 3; i++) { const g = a + (i * PI) / 3; net(c, [x - cos(g) * r * 0.85, y - sin(g) * r * 0.85, x + cos(g) * r * 0.85, y + sin(g) * r * 0.85], INK, 1); } };
export function toaTau(c: Ctx, x: number, y: number, w: number, mau: string, t = 0) {
  vao(c, x, y, w / 44); net(c, [-26, -9, -19, -9], INK, 3); c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-20, -34, 40, 27, 3); c.fill(); c.stroke(); poly(c, [-22, -38, 22, -38, 20, -33, -20, -33], '#efe6d2', 1.8); for (const q of [-15, -4, 7]) { c.fillStyle = '#e4f4f6'; c.beginPath(); c.roundRect(q, -29, 8, 9.6, 2); c.fill(); c.lineWidth = 1.4; c.stroke(); } c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-19, -15, 38, 2.4);
  for (const q of [-11, 11]) banh(c, q, -5, 5, t); c.restore();
}

/** Xe khách chạy sang phải, rộng `w`. `cua` vẽ thêm người ngồi trong từng ô kính. */
export function xeKhach(c: Ctx, x: number, y: number, w: number, t: number, cua?: (i: number, x: number, y: number, h: number) => void) {
  const s = w / 120; vao(c, x, y, s); c.fillStyle = '#e8912b'; c.lineWidth = 2.6; c.beginPath(); c.roundRect(-60, -52, 118, 44, 9); c.fill(); c.stroke(); c.fillStyle = '#fff6dc'; c.fillRect(-58.6, -23, 115.4, 5); c.fillStyle = '#a97b3c'; for (const q of [-46, -30, -12]) { c.beginPath(); c.roundRect(q, -61, 14, 9, 2); c.fill(); c.lineWidth = 1.8; c.stroke(); } net(c, [-50, -52, -50, -57, 14, -57, 14, -52], INK, 1.6);
  for (let i = 0; i < 5; i++) { const q = -54 + i * 17; c.fillStyle = '#dff1f3'; c.beginPath(); c.roundRect(q, -46, 14.6, 19, 2.6); c.fill(); c.save(); c.clip(); cua?.(i, q + 7.3, -27, 19); c.restore(); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(q, -46, 14.6, 19, 2.6); c.stroke(); }
  c.fillStyle = '#c96f1c'; c.beginPath(); c.roundRect(32, -46, 11, 37, 2); c.fill(); c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#dff1f3'; c.beginPath(); c.moveTo(46, -46); c.lineTo(54, -46); c.quadraticCurveTo(57, -36, 57, -27); c.lineTo(46, -27); c.closePath(); c.fill(); c.stroke(); bau(c, 55.6, -15, 2.6, 3.2, '#fff3b0', 1.4); for (const q of [-37, 24]) { bau(c, q, -8, 11, 10.4, INK, 0); banh(c, q, -7, 7.4, t); } c.restore();
}

export function duaHau(c: Ctx, x: number, y: number, h: number) { vao(c, x, y, h / 40); bau(c, 0, -19, 25, 19, '#4f9d4a', 2.2); c.save(); c.beginPath(); c.ellipse(0, -19, 24, 18, 0, 0, TAU); c.clip(); c.strokeStyle = '#23602f'; c.lineWidth = 3.6; for (const o of [-16, -8, 0, 8, 16]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const v = -1 + i / 4; c.lineTo(o * 1.35 * Math.sqrt(max(0, 1 - v * v)) + (i % 2 ? 1.4 : -1.4), -19 + v * 19); } c.stroke(); } c.restore(); bau(c, -9, -28, 5, 2.8, 'rgba(255,255,255,.45)', 0, -0.4); net(c, [0, -38, 3, -43], '#6b7f2c', 2.6); c.restore(); }
export function mit(c: Ctx, x: number, y: number, h: number) { vao(c, x, y, h / 44); net(c, [0, -40, 1, -47], '#7b5a3e', 4); bau(c, 0, -20, 18, 20.4, '#b9b23e', 2.2); c.fillStyle = '#7f8226'; for (let i = 0; i < 38; i++) { const r = Math.sqrt((i + 0.5) / 38), a = i * 2.4; c.beginPath(); c.arc(cos(a) * r * 15.4, -20 + sin(a) * r * 17.6, 1.35, 0, TAU); c.fill(); } bau(c, -6, -30, 4, 3, 'rgba(255,255,255,.35)', 0, -0.5); c.restore(); }
export function cam(c: Ctx, x: number, y: number, h: number) { vao(c, x, y, h / 24); bau(c, 0, -11, 11, 10.8, '#f08a24', 1.8); bau(c, -4, -15, 2.8, 1.8, 'rgba(255,255,255,.55)', 0, -0.5); bau(c, 4, -22, 4.6, 2, '#3d7a3e', 1.2, -0.4); c.restore(); }
/** Quả cân sắt ghi số ki-lô-gam. */
export function quaCan(c: Ctx, x: number, y: number, h: number, n: number) { vao(c, x, y, h / 30); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, -25, 4, 0, TAU); c.stroke(); poly(c, [-8, -22, 8, -22, 12, 0, -12, 0], '#6d7f84', 2); chu(c, String(n), 0, -10, 13, '#fffdf6'); c.restore(); }

/** Đồng hồ treo, tâm (x, y). */
export function dongHo(c: Ctx, x: number, y: number, r: number, h: number, m: number, vien = '#8b4a2f') {
  bau(c, x + r * 0.05, y + r * 0.08, r * 1.09, r * 1.09, 'rgba(43,29,21,.28)', 0); bau(c, x, y, r * 1.09, r * 1.09, vien, r * 0.035); bau(c, x, y, r * 0.94, r * 0.94, '#fffdf6', r * 0.03); c.lineCap = 'round'; c.strokeStyle = INK;
  for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60; net(c, [x + cos(a) * r * (i % 5 ? 0.89 : 0.85), y + sin(a) * r * (i % 5 ? 0.89 : 0.85), x + cos(a) * r * 0.92, y + sin(a) * r * 0.92], INK, r * (i % 5 ? 0.012 : 0.03)); } for (let i = 1; i <= 12; i++) { const a = (i * TAU) / 12 - PI / 2; chu(c, String(i), x + cos(a) * r * 0.69, y + sin(a) * r * 0.69 + r * 0.02, r * 0.19); }
  const kim = (a: number, d: number, day: number, mau: string) => { for (const [q, l] of [[INK, day + r * 0.04], [mau, day]] as const) net(c, [x - cos(a) * r * 0.1, y - sin(a) * r * 0.1, x + cos(a) * r * d, y + sin(a) * r * d], q, l); };
  kim(((h % 12) + m / 60) * (TAU / 12) - PI / 2, 0.4, r * 0.085, '#c23a24'); kim((m * TAU) / 60 - PI / 2, 0.64, r * 0.055, '#1f6f66'); bau(c, x, y, r * 0.06, r * 0.06, INK, 0);
}

/** Bốn loại đèn Trung thu, tâm (x, y). */
export function denRuoc(c: Ctx, loai: 'sao' | 'ca' | 'keoquan' | 'trang', x: number, y: number, r: number, t = 0) {
  const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 1.9); g.addColorStop(0, 'rgba(255,214,110,.7)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  if (loai === 'sao') return lantern(c, x, y, r, '#e5482f', false);
  vao(c, x, y, r / 20);
  if (loai === 'ca') { poly(c, [10, 0, 21, -12 + sin(t * 4) * 1.6, 18, 0, 21, 12 + sin(t * 4) * 1.6], '#ff9d2e', 1.6); c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-14, -15, 6, -14, 13, 0); c.bezierCurveTo(6, 14, -14, 15, -20, 0); c.closePath(); c.fillStyle = '#ffb52e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = '#d3541a'; c.lineWidth = 1.3; for (const [a, b] of [[-5, -5], [-5, 3], [1, -2], [1, 6], [6, 1]]) { c.beginPath(); c.arc(a, b, 3.4, -1.3, 1.3); c.stroke(); } poly(c, [-6, -11, 1, -18, 5, -10], '#ff7a2e', 1.4); mat(c, -12, -3, 2); }
  if (loai === 'keoquan') { c.fillStyle = '#fff0b8'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.rect(-12, -14, 24, 27); c.fill(); c.save(); c.clip(); c.fillStyle = '#7a3a1c'; for (let i = 0; i < 4; i++) { const q = (((i * 12 + t * 7) % 48) + 48) % 48 - 24; bau(c, q, -2, 2.4, 2.6, '#7a3a1c', 0); c.fillRect(q - 2, 0, 4, 7); c.fillRect(q - 3.4, 6, 1.8, 5); c.fillRect(q + 1.6, 6, 1.8, 5); } c.restore(); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(-12, -14, 24, 27); poly(c, [-15, -14, 15, -14, 9, -20, -9, -20], '#c23a24', 1.6); poly(c, [-14, 13, 14, 13, 12, 17, -12, 17], '#c23a24', 1.6); for (const q of [-10, 0, 10]) net(c, [q, 17, q, 22], '#f6c343', 1.6); }
  if (loai === 'trang') { bau(c, 0, 0, 16, 16, '#ffe27a', 1.7); for (const [a, b, q] of [[7, -7, 2.6], [9, 4, 1.8], [-10, 8, 2]]) bau(c, a, b, q, q, 'rgba(214,160,50,.5)', 0); for (const o of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(o * 5, -1, 2.6, PI + 0.2, -0.2); c.stroke(); bau(c, o * 9, 4, 2.2, 1.4, 'rgba(236,110,80,.55)', 0); } c.beginPath(); c.arc(0, 3, 4.4, 0.3, PI - 0.3); c.stroke(); }
  c.restore();
}

const GOC: Record<string, [n: number, a: number]> = { tamgiac: [3, -PI / 2], vuong: [4, PI / 4], ngugiac: [5, -PI / 2], lucgiac: [6, 0], batgiac: [8, PI / 8] };
/** Đường viền của một hình, nằm trong vòng tròn bán kính `r`. */
export function vienHinh(c: Ctx, hinh: string, r: number) { c.beginPath(); if (hinh === 'tron') c.arc(0, 0, r * 0.86, 0, TAU); else if (hinh === 'chunhat') c.rect(-r, -r * 0.55, r * 2, r * 1.1); else if (hinh === 'thoi') { c.moveTo(0, -r); c.lineTo(r * 0.66, 0); c.lineTo(0, r); c.lineTo(-r * 0.66, 0); c.closePath(); } else { const [n, a] = GOC[hinh]; for (let i = 0; i < n; i++) c.lineTo(cos(a + (i * TAU) / n) * r, sin(a + (i * TAU) / n) * r); c.closePath(); } }
export function dieuHinh(c: Ctx, hinh: string, x: number, y: number, r: number, mau: string, t: number) {
  c.save(); c.translate(x, y); c.rotate(sin(t * 1.4 + x) * 0.05); c.lineJoin = c.lineCap = 'round';
  for (const [o, m] of [[-0.16, '#f6c343'], [0.16, '#fffdf6']] as const) { c.strokeStyle = m; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(0, r * 0.4); for (let i = 1; i <= 6; i++) c.lineTo(o * r + sin(t * 4 + i * 0.9 + o * 9 + x) * r * 0.05 * i, r * (0.5 + i * 0.19)); c.stroke(); }
  vienHinh(c, hinh, r); c.fillStyle = mau; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.07; c.stroke(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-r, -r, r * 2, r * 0.62); c.restore();
  for (const o of [-1, 1]) mat(c, o * r * 0.2, r * 0.02, r * 0.07); c.strokeStyle = INK; c.lineWidth = r * 0.045; c.beginPath(); c.arc(0, r * 0.12, r * 0.14, 0.2, PI - 0.2); c.stroke(); c.restore();
}

/** Tia sáng nhỏ quanh thứ vừa đúng. */
export function lapLanh(c: Ctx, x: number, y: number, r: number, k: number) { if (k <= 0 || k >= 1) return; c.globalAlpha = 1 - k; c.fillStyle = '#ffd23f'; for (let i = 0; i < 7; i++) { const a = (i * TAU) / 7 + k, q = r * (0.7 + k * 0.7); star(c, x + cos(a) * q, y + sin(a) * q, r * 0.14); c.fill(); } c.globalAlpha = 1; }
