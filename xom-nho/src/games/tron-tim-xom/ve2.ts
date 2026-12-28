// Hình phẳng của cô Bống và chỗ nấp, dùng cho ô chọn kiểu, bảng cách chơi và mũi tên báo hướng.
import { INK, type Ctx } from '../../art/figures.ts';
import { THAT } from '../../art/nguoi-that.ts';
import { TAU } from '../../engine/util.ts';

/** Cô Bống nhìn thẳng. (x, y) là chân, `h` là chiều cao. `che` là úp mặt đếm, `nhin` từ -1 đến 1 là liếc trái phải, `do_` là lúc quay phắt lại. */
export function coBong2(c: Ctx, x: number, y: number, h: number, o: { che?: boolean; nhin?: number; do_?: boolean } = {}) {
  if (THAT.v?.co(c, x, y, h, o)) return;
  const u = h / 100, n = (o.nhin ?? 0) * 7; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2.2, 1.6 / u);
  const to = (m: string) => { c.fillStyle = m; c.fill(); c.stroke(); }, tron = (a: number, b: number, r: number, m: string, r2 = r) => { c.beginPath(); c.ellipse(a, b, r, r2, 0, 0, TAU); to(m); };
  for (let i = -3; i <= 3; i++) tron(i * 6.4, -3.4, 5.4, i % 2 ? '#f7c3cf' : '#f09ab0', 4.6);
  c.beginPath(); c.moveTo(-10, -44); c.lineTo(-20, -7); c.quadraticCurveTo(0, -1, 20, -7); c.lineTo(10, -44); c.closePath(); to('#54407a'); c.beginPath(); c.moveTo(-19, -11); c.quadraticCurveTo(0, -5, 19, -11); c.strokeStyle = '#f2c14a'; c.stroke(); c.strokeStyle = INK;
  c.beginPath(); c.roundRect(-11, -66, 22, 25, 6); to('#e0567a'); c.beginPath(); c.moveTo(-7, -65); c.lineTo(7, -65); c.lineTo(8, -52); c.lineTo(0, -46); c.lineTo(-8, -52); c.closePath(); to('#c23a24'); c.beginPath(); c.roundRect(-11.5, -45, 23, 5, 2); to('#8fbf4d');
  const tay = (s: number, a: number, b: number, d: number, e: number) => { for (const [m, l] of [[INK, 9.5], ['#e0567a', 6]] as const) { c.strokeStyle = m; c.lineWidth = l; c.beginPath(); c.moveTo(s * 11, -61); c.quadraticCurveTo(s * a, b, s * d, e); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 2.2; tron(s * d, e, 4.2, '#e9bf8a'); };
  if (!o.che) for (const s of [-1, 1]) tay(s, 20, -52, 17, -40);
  for (const s of [-1, 1]) tron(s * 14, -92, 7, '#2a1d19'); tron(0, -80, 18, '#2a1d19', 17); tron(n * 0.25, -77, 15.4, '#e9bf8a', 14.4);
  c.beginPath(); c.moveTo(-15.4 + n * 0.2, -80); c.quadraticCurveTo(-8, -93, n * 0.6, -86); c.quadraticCurveTo(8, -93, 15.4 + n * 0.2, -80); c.quadraticCurveTo(12, -97, 0, -97); c.quadraticCurveTo(-12, -97, -15.4 + n * 0.2, -80); c.fillStyle = '#2a1d19'; c.fill();
  for (const s of [-1, 1]) { tron(s * 14.5, -84, 2.8, '#c23a24', 2.2); c.fillStyle = 'rgba(226,86,80,.45)'; c.beginPath(); c.ellipse(n + s * 8.6, -71.5, 2.8, 1.9, 0, 0, TAU); c.fill(); }
  if (!o.che) for (const s of [-1, 1]) { c.fillStyle = o.do_ ? '#ff5a3c' : '#ffe14a'; c.beginPath(); c.arc(n + s * 6, -77, 3.7, 0, TAU); c.fill(); c.lineWidth = 1.4; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(n + s * 6 + n * 0.12, -77, 1.9, 0, TAU); c.fill(); }
  c.lineWidth = 1.7; c.beginPath(); if (o.do_) { c.moveTo(n - 2.6, -68); c.lineTo(n + 2.6, -68); } else c.arc(n, -70.4, 3.2, 0.3, Math.PI - 0.3); c.stroke();
  if (o.che) for (const s of [-1, 1]) tay(s, 24, -58, 7, -76);
  c.restore();
}

/** Vệt sáng ánh mắt trải trên đất. */
export function anhMat(c: Ctx, x: number, y: number, dai: number, a: number, rong: number, mau = '255,212,40') {
  const g = c.createRadialGradient(x, y, 0, x, y, dai); g.addColorStop(0, `rgba(${mau},.85)`); g.addColorStop(1, `rgba(${mau},.25)`); c.save(); c.translate(x, y); c.scale(1, 0.6); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, dai, a - rong, a + rong); c.closePath(); c.fill(); c.restore();
}

/** Biểu tượng con mắt có vành đầy dần: bị nhìn trúng tới đâu. */
export function conMat(c: Ctx, x: number, y: number, r: number, k: number) {
  c.lineCap = 'round'; c.fillStyle = 'rgba(43,29,21,.82)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = k > 0.6 ? '#ff5a3c' : '#ffd23f'; c.lineWidth = r * 0.26; c.beginPath(); c.arc(x, y, r * 0.96, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); c.stroke();
  c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(x - r * 0.62, y); c.quadraticCurveTo(x, y - r * 0.66, x + r * 0.62, y); c.quadraticCurveTo(x, y + r * 0.66, x - r * 0.62, y); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * 0.24, 0, TAU); c.fill();
}
