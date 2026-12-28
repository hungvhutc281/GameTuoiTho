// Cảnh vật đồng quê: giếng nước, ao sen, ruộng lúa, trâu, vịt, cây rơm, chõng tre, ông kể chuyện.
import { INK, kid, star, type Ctx, type KidLook } from './figures.ts';
import { THAT } from './nguoi-that.ts';
import { poly } from './scenery.ts';

const TAU = Math.PI * 2;
type Rnd = () => number;

const line = (c: Ctx, pts: number[], col: string, w: number) => {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke();
};

export function moon(c: Ctx, x: number, y: number, r: number) {
  const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 3.4);
  g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  c.fillStyle = '#fdf0c0'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.fillStyle = 'rgba(214,186,120,.45)';
  for (const [ox, oy, k] of [[-0.3, -0.2, 0.22], [0.28, 0.1, 0.17], [-0.05, 0.42, 0.13]]) { c.beginPath(); c.arc(x + ox * r, y + oy * r, k * r, 0, TAU); c.fill(); }
}

export function starsky(c: Ctx, w: number, h: number, rnd: Rnd, n = 50) {
  for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,246,214,${0.3 + rnd() * 0.6})`; c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.1, 0, TAU); c.fill(); }
}

export function hills(c: Ctx, w: number, y: number, h: number, col: string, rnd: Rnd) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, y);
  let x = 0;
  while (x < w) { const s = w * (0.22 + rnd() * 0.2); c.quadraticCurveTo(x + s / 2, y - h * (0.8 + rnd() * 0.9), x + s, y - h * rnd() * 0.25); x += s; }
  c.lineTo(w, y); c.fill();
}

/** Đồng lúa chia thửa, có bờ và hàng mạ, từ y0 (xa) tới y1 (gần). */
export function paddies(c: Ctx, w: number, y0: number, y1: number, rnd: Rnd) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#c3d770'); g.addColorStop(0.5, '#9cc252'); g.addColorStop(1, '#79a840');
  c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0);
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const a = y0 + (y1 - y0) * (r / rows) ** 1.5, b = y0 + (y1 - y0) * ((r + 1) / rows) ** 1.5;
    if (r % 2) { c.fillStyle = 'rgba(158,214,214,.55)'; c.fillRect(0, a, w, b - a); }
    c.strokeStyle = r % 2 ? 'rgba(80,130,50,.75)' : 'rgba(70,115,38,.42)'; c.lineWidth = Math.max(1, (b - a) * 0.07); c.lineCap = 'round';
    const step = Math.max(5, (b - a) * 0.6);
    c.beginPath();
    for (let q = 0; q < 3; q++) for (let x = rnd() * step; x < w; x += step) { const y = a + (b - a) * (0.36 + q * 0.27); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * step * 0.3, y - (b - a) * 0.26); }
    c.stroke();
    line(c, [0, a, w, a + (r % 2 ? 2 : -2)], '#6f8f3a', Math.max(1.6, (b - a) * 0.1));
  }
}

/** Trâu cao `h`, `dir` 1 là quay sang phải. `rider` là đứa trẻ ngồi trên lưng. */
export function buffalo(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, rider?: KidLook) {
  if (THAT.v?.thu(c, x, y, h, dir, { ten: 'trau', cuoi: rider, ngang: 0.5, tinh: !t || undefined })) return;
  const s = h / 60;
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [lx, k] of [[-22, 1], [-12, -1], [14, -1], [24, 1]]) { line(c, [lx, -24, lx + Math.sin(t * 3) * 2 * k, 0], INK, 11); line(c, [lx, -24, lx + Math.sin(t * 3) * 2 * k, -1], '#5d5350', 7.6); }
  c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#6d625e';
  c.beginPath(); c.moveTo(-34, -30); c.bezierCurveTo(-36, -52, 8, -54, 28, -46); c.quadraticCurveTo(36, -38, 30, -24); c.bezierCurveTo(10, -14, -24, -14, -34, -30); c.closePath(); c.fill(); c.stroke();
  line(c, [-34, -38, -41, -22 + Math.sin(t * 2) * 3], INK, 3); // đuôi
  if (rider) kid(c, -4, -36, 44, rider, { view: 'front', stride: 0, running: false, arm: 0.7, mood: 'cuoi' });
  c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#6d625e';
  c.beginPath(); c.moveTo(24, -46); c.quadraticCurveTo(44, -54, 52, -40); c.quadraticCurveTo(58, -28, 50, -24); c.quadraticCurveTo(40, -22, 28, -28); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(36, -49); c.bezierCurveTo(24, -70, 10, -70, 6, -62); c.bezierCurveTo(16, -64, 24, -56, 30, -46); c.closePath(); c.fillStyle = '#efe6d2'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(42, -50); c.bezierCurveTo(44, -70, 58, -72, 62, -64); c.bezierCurveTo(54, -65, 50, -58, 48, -47); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(44, -40, 1.9, 0, TAU); c.fill(); c.beginPath(); c.ellipse(53, -30, 1.4, 2, 0, 0, TAU); c.fill();
  c.restore();
}

/** Vịt cao `h`; `swim` là đang bơi, có gợn nước. */
export function duck(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, col = '#fffaf0', swim = true) {
  if (THAT.v?.thu(c, x, y, h, dir, { ten: 'vit', mau: col === '#fffaf0' ? undefined : col, viec: swim ? 'boi' : undefined, tinh: !t || undefined })) { if (swim) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = h * 0.04; for (const [k, a] of [[0.42, 0], [0.62, 0.4]]) { c.beginPath(); c.ellipse(x, y - h * 0.02, h * k * (1 + 0.05 * Math.sin(t * 3 + a)), h * k * 0.16, 0, 0.15, Math.PI - 0.15); c.stroke(); } } return; }
  const s = h / 30;
  c.save(); c.translate(x, y + (swim ? Math.sin(t * 2 + x) * 1.2 : 0)); c.scale(s * dir, s); c.lineJoin = 'round'; c.lineCap = 'round';
  if (!swim) { const k = Math.sin(t * 9) * 2.4; line(c, [-3, -6, -3 + k, 0, 1 + k, 0], '#e8912b', 2.2); line(c, [3, -6, 3 - k, 0, 7 - k, 0], '#e8912b', 2.2); }
  c.strokeStyle = INK; c.lineWidth = 1.7; c.fillStyle = col;
  c.beginPath(); c.moveTo(-15, -15); c.quadraticCurveTo(-12, -3, 2, -4); c.quadraticCurveTo(13, -4, 11, -15); c.quadraticCurveTo(12, -21, 13, -23); c.arc(9, -24, 5.4, 0.2, Math.PI + 0.4, true); c.quadraticCurveTo(5, -16, -2, -14); c.quadraticCurveTo(-9, -13, -15, -15); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(-3, -5, 5, -10); c.stroke();
  c.fillStyle = '#e8912b'; c.beginPath(); c.moveTo(13.6, -26); c.lineTo(21, -23.5); c.lineTo(13.4, -21.6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(10.5, -25.5, 1.1, 0, TAU); c.fill();
  if (swim) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(-1, -3, 17, 3, 0, 0.1, Math.PI - 0.1); c.stroke(); }
  c.restore();
}

export function dog(c: Ctx, x: number, y: number, h: number, dir: number, t = 0, col = '#d99b52', sua = false) {
  if (THAT.v?.thu(c, x, y, h, dir, { ten: 'cho', mau: col === '#d99b52' ? undefined : col, net: 'vui', mieng: sua ? 1 : undefined, tinh: !t || undefined })) return;
  const s = h / 40;
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const lx of [-12, -7, 7, 12]) { line(c, [lx, -12, lx, 0], INK, 6); line(c, [lx, -12, lx, -1], col, 3.4); }
  c.strokeStyle = INK; c.lineWidth = 1.8; c.fillStyle = col;
  c.beginPath(); c.moveTo(-15, -16); c.quadraticCurveTo(-25, -26 + Math.sin(t * 12) * 3, -20, -32); c.quadraticCurveTo(-18, -22, -10, -21); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-16, -23, 32, 14, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(8, -20); c.lineTo(9, -34); c.lineTo(13, -40); c.lineTo(17, -34); c.lineTo(27, -28); c.quadraticCurveTo(26, -22, 18, -21); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(17, -31, 1.4, 0, TAU); c.arc(26.4, -27.6, 1.8, 0, TAU); c.fill();
  c.restore();
}

/** Giếng làng thành gạch, (x, y) là giữa chân giếng, rộng `s`. */
export function well(c: Ctx, x: number, y: number, s: number) {
  const r = s / 2, ry = r * 0.36, top = y - s * 0.34;
  c.fillStyle = 'rgba(50,24,12,.22)'; c.beginPath(); c.ellipse(x, y + ry * 0.35, r * 1.35, ry * 1.25, 0, 0, TAU); c.fill();
  c.fillStyle = '#b9a58c'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + ry * 0.12, r * 1.2, ry * 1.08, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x - r, top); c.lineTo(x - r, y); c.ellipse(x, y, r, ry, 0, Math.PI, 0, true); c.lineTo(x + r, top); c.closePath(); c.fillStyle = '#c07a57'; c.fill(); c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(80,36,20,.55)'; c.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const yy = top + (s * 0.34 * (i + 1)) / 4;
    c.beginPath(); c.ellipse(x, yy, r, ry, 0, 0, Math.PI); c.stroke();
    for (let k = 0; k <= 8; k++) { const a = Math.PI * ((k + (i % 2) / 2) / 8); c.beginPath(); c.moveTo(x + Math.cos(a) * r, yy + Math.sin(a) * ry); c.lineTo(x + Math.cos(a) * r, yy + Math.sin(a) * ry - s * 0.085); c.stroke(); }
  }
  c.fillStyle = 'rgba(86,128,60,.55)'; c.beginPath(); c.ellipse(x - r * 0.7, y + ry * 0.5, r * 0.5, s * 0.07, 0.3, 0, TAU); c.fill(); // rêu
  c.restore();
  c.fillStyle = '#d99a72'; c.beginPath(); c.ellipse(x, top, r * 1.05, ry * 1.05, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#3f6d72'; c.beginPath(); c.ellipse(x, top, r * 0.8, ry * 0.78, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = 'rgba(214,240,240,.7)'; c.beginPath(); c.ellipse(x - r * 0.2, top + ry * 0.2, r * 0.3, ry * 0.18, 0, 0, TAU); c.fill();
}

export function bucket(c: Ctx, x: number, y: number, s: number, full = 1) {
  c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y - s * 0.78, s * 0.42, Math.PI, 0); c.stroke();
  poly(c, [x - s * 0.44, y - s * 0.8, x - s * 0.32, y, x + s * 0.32, y, x + s * 0.44, y - s * 0.8], '#b57b45', 2);
  line(c, [x - s * 0.4, y - s * 0.55, x + s * 0.4, y - s * 0.55], '#5e4632', 2.4); line(c, [x - s * 0.35, y - s * 0.2, x + s * 0.35, y - s * 0.2], '#5e4632', 2.4);
  c.beginPath(); c.ellipse(x, y - s * 0.8, s * 0.44, s * 0.13, 0, 0, TAU); c.fillStyle = full > 0 ? '#7cc7d6' : '#6d4a2b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
}

export function lotusPond(c: Ctx, x: number, y: number, rx: number, ry: number, rnd: Rnd) {
  c.fillStyle = '#7d8f4a'; c.beginPath(); c.ellipse(x, y + 2, rx * 1.05, ry * 1.1, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#9ed4d2'); g.addColorStop(1, '#4f9aa0');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(43,29,21,.55)'; c.lineWidth = 1.6; c.stroke();
  for (let i = 0; i < 16; i++) {
    const a = rnd() * TAU, d = 0.45 + rnd() * 0.45, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, r = rx * (0.05 + rnd() * 0.05);
    c.fillStyle = rnd() < 0.5 ? '#4b8a3c' : '#69a449'; c.beginPath(); c.moveTo(px, py); c.ellipse(px, py, r, r * 0.42, 0, 0.3, TAU - 0.1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,60,25,.6)'; c.lineWidth = 1; c.stroke();
    if (i % 4 === 0) lotus(c, px, py - r * 0.2, r * 1.5);
  }
}

export function lotus(c: Ctx, x: number, y: number, s: number) {
  c.strokeStyle = 'rgba(120,30,60,.75)'; c.lineWidth = 1;
  for (const [a, col] of [[-0.95, '#f3a9bd'], [0.95, '#f3a9bd'], [-0.5, '#f7c1cf'], [0.5, '#f7c1cf'], [0, '#fbdbe2']] as const) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-s * 0.32, -s * 0.5, 0, -s); c.quadraticCurveTo(s * 0.32, -s * 0.5, 0, 0); c.fillStyle = col; c.fill(); c.stroke(); c.restore();
  }
}

/** Cây rơm góc sân. */
export function haystack(c: Ctx, x: number, y: number, h: number, rnd: Rnd) {
  c.beginPath(); c.moveTo(x - h * 0.42, y); c.bezierCurveTo(x - h * 0.52, y - h * 0.5, x - h * 0.2, y - h * 0.86, x, y - h * 0.92); c.bezierCurveTo(x + h * 0.2, y - h * 0.86, x + h * 0.52, y - h * 0.5, x + h * 0.42, y); c.closePath();
  c.fillStyle = '#e0b04c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.save(); c.clip(); c.lineWidth = 1.2;
  for (let i = 0; i < 60; i++) { const px = x + (rnd() - 0.5) * h, py = y - rnd() * h; c.strokeStyle = rnd() < 0.5 ? 'rgba(130,84,20,.5)' : 'rgba(255,236,170,.6)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (rnd() - 0.5) * 6, py + h * 0.1); c.stroke(); }
  c.restore();
  line(c, [x, y - h * 0.86, x, y - h * 1.1], INK, 5); line(c, [x, y - h * 0.86, x, y - h * 1.1], '#a97b3c', 2.4);
}

/** Chõng tre. (x, y) là giữa mặt chõng, rộng `w`. */
export function bed(c: Ctx, x: number, y: number, w: number) {
  for (const o of [-0.44, 0.44]) poly(c, [x + w * o - w * 0.025, y, x + w * o - w * 0.025, y + w * 0.22, x + w * o + w * 0.025, y + w * 0.22, x + w * o + w * 0.025, y], '#a97b3c', 1.6);
  poly(c, [x - w * 0.52, y, x - w * 0.42, y - w * 0.16, x + w * 0.42, y - w * 0.16, x + w * 0.52, y], '#d9b061', 2);
  c.strokeStyle = 'rgba(90,55,15,.5)'; c.lineWidth = 1.2;
  for (let i = 1; i < 6; i++) { const k = i / 6; c.beginPath(); c.moveTo(x - w * (0.52 - k * 0.1), y - w * 0.16 * k); c.lineTo(x + w * (0.52 - k * 0.1), y - w * 0.16 * k); c.stroke(); }
  poly(c, [x - w * 0.52, y, x + w * 0.52, y, x + w * 0.52, y + w * 0.035, x - w * 0.52, y + w * 0.035], '#c39544', 1.8);
}

/** Ông ngồi kể chuyện, phe phẩy quạt mo. (x, y) là chỗ ngồi. */
export function elder(c: Ctx, x: number, y: number, h: number, t = 0) {
  if (THAT.v?.ong(c, x, y, h, t)) return;
  const s = h / 80;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.2;
  c.fillStyle = '#4b3a34'; c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(-30, -12, -12, -14); c.lineTo(12, -14); c.quadraticCurveTo(30, -12, 24, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8a5a3c'; c.beginPath(); c.moveTo(-15, -10); c.lineTo(-12, -42); c.lineTo(12, -42); c.lineTo(15, -10); c.closePath(); c.fill(); c.stroke();
  line(c, [0, -41, 0, -11], '#5e3a26', 1.6);
  for (const k of [-1, 1]) { const hx = k * 22, hy = k > 0 ? -34 : -18; line(c, [k * 11, -38, k * 20, -28, hx, hy], INK, 9.6); line(c, [k * 11, -38, k * 20, -28, hx, hy], '#8a5a3c', 6.4); c.fillStyle = '#d79c6a'; c.beginPath(); c.arc(hx, hy, 3.8, 0, TAU); c.fill(); }
  c.save(); c.translate(22, -36); c.rotate(0.5 + Math.sin(t * 2.4) * 0.22); c.fillStyle = '#d8b980'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-16, -12, -10, -30, 4, -28); c.bezierCurveTo(16, -26, 12, -8, 0, 0); c.fill(); c.stroke(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.2; c.fillStyle = '#dba574';
  for (const k of [-1, 1]) { c.beginPath(); c.arc(k * 14, -56, 3.4, 0, TAU); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, -57, 14, 14.5, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#f3f0e8'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(-14.5, -59); c.bezierCurveTo(-16, -78, 16, -78, 14.5, -59); c.quadraticCurveTo(8, -68, 0, -67); c.quadraticCurveTo(-8, -68, -14.5, -59); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-8, -51); c.quadraticCurveTo(-6, -36, 0, -31); c.quadraticCurveTo(6, -36, 8, -51); c.quadraticCurveTo(0, -46, -8, -51); c.fill(); c.stroke();
  c.lineWidth = 1.8; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * 5.4, -57, 2.6, Math.PI, TAU); c.stroke(); }
  c.restore();
}

export function lantern(c: Ctx, x: number, y: number, r: number, col = '#e5482f', glow = true) {
  if (glow) { const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,214,110,.8)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); }
  c.lineJoin = 'round'; c.strokeStyle = '#a97b3c'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r * 1.02, 0, TAU); c.stroke();
  star(c, x, y, r); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.2, r * 0.06); c.stroke();
  c.strokeStyle = 'rgba(255,236,170,.8)'; c.lineWidth = Math.max(1, r * 0.04); c.beginPath();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.stroke();
}

/** Dây cờ hội ngũ sắc. */
export function bunting(c: Ctx, x1: number, y1: number, x2: number, y2: number, s: number) {
  const n = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / (s * 1.25))), at = (k: number) => [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * s * 1.1] as const;
  c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at(i / n)); c.stroke();
  for (let i = 0; i < n; i++) { const [px, py] = at((i + 0.5) / n); poly(c, [px - s * 0.36, py, px + s * 0.36, py, px, py + s * 0.82], ['#c23a24', '#f6c343', '#1f6f66', '#fffdf6', '#7a5ba6'][i % 5], 1.2); }
}

/** Cầu tre lắt lẻo, từ x1 tới x2 ở độ cao y. */
export function bambooBridge(c: Ctx, x1: number, x2: number, y: number, s: number, n: number) {
  const at = (k: number) => y + Math.sin(k * Math.PI) * s * 0.25;
  for (let i = 0; i <= n; i++) { const k = i / n, x = x1 + (x2 - x1) * k; for (const o of [-1, 1]) { line(c, [x - o * s * 0.34, at(k) + s * 1.5, x + o * s * 0.16, at(k) - s * 0.35], INK, 6.5); line(c, [x - o * s * 0.34, at(k) + s * 1.5, x + o * s * 0.16, at(k) - s * 0.35], '#b48a43', 3.6); } }
  for (const [dy, w] of [[0, 11], [-s * 0.95, 5]] as const) for (const [col, lw] of [[INK, w], ['#d3a758', w - 3.2]] as const) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24; c.lineTo(x1 + (x2 - x1) * k, at(k) + dy); } c.stroke(); }
  for (let i = 0; i <= n; i++) { const k = i / n, x = x1 + (x2 - x1) * k; line(c, [x, at(k), x, at(k) - s * 0.95], INK, 4.4); line(c, [x, at(k), x, at(k) - s * 0.95], '#c4984b', 2.2); }
}

/** Chiếu cói trải trên hiên, mặt bàn làm đồ chơi. */
export function mat(c: Ctx, x: number, y: number, w: number, h: number) {
  c.fillStyle = 'rgba(50,24,12,.2)'; c.fillRect(x + 4, y + 7, w, h);
  poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], '#ecd59a', 2.2);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.strokeStyle = 'rgba(170,125,50,.3)'; c.lineWidth = 1; c.beginPath(); for (let yy = y; yy < y + h; yy += 5) { c.moveTo(x, yy); c.lineTo(x + w, yy); } c.stroke();
  c.strokeStyle = 'rgba(255,248,220,.35)'; c.beginPath(); for (let xx = x + 8; xx < x + w; xx += 16) { c.moveTo(xx, y); c.lineTo(xx, y + h); } c.stroke();
  for (const [o, lw, col] of [[9, 7, '#c23a24'], [19, 3, '#1f6f66']] as const) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x + o, y + o, w - o * 2, h - o * 2); }
  c.restore();
}

/** Con dê, bàn chân đặt tại (x, y). `chay` là nhịp chân, 0 khi đứng yên. */
export function goat(c: Ctx, x: number, y: number, h: number, dir: number, chay = 0, col = '#fffaf0') {
  if (THAT.v?.thu(c, x, y, h * 1.1, dir, { ten: 'de', mau: col === '#fffaf0' ? undefined : col, viec: chay ? 'chay' : undefined })) return;
  const s = h / 100;
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = c.lineCap = 'round';
  for (const [px, k] of [[-26, 0], [-14, Math.PI], [14, Math.PI], [24, 0]] as const) {
    const d = chay ? Math.sin(chay + k) * 9 : 0;
    for (const [m, lw] of [[INK, 9], [col, 5]] as const) { c.strokeStyle = m; c.lineWidth = lw; c.beginPath(); c.moveTo(px, -30); c.lineTo(px + d, -4); c.stroke(); }
  }
  c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = col;
  c.beginPath(); c.moveTo(-36, -52); c.lineTo(-46, -66); c.lineTo(-32, -60); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, -44, 38, 20, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(22, -52); c.lineTo(34, -80); c.lineTo(48, -72); c.lineTo(38, -40); c.fill(); c.stroke();
  c.strokeStyle = '#8a6b45'; c.lineWidth = 5; c.beginPath(); c.moveTo(38, -88); c.quadraticCurveTo(30, -108, 16, -106); c.moveTo(44, -88); c.quadraticCurveTo(40, -112, 26, -116); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); c.ellipse(28, -80, 11, 5, 0.5, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(48, -78, 17, 12, 0.35, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(52, -67); c.lineTo(55, -52); c.lineTo(61, -68); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(47, -82, 2.6, 0, TAU); c.fill();
  c.fillStyle = '#f6c343'; c.beginPath(); c.arc(34, -48, 6, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
