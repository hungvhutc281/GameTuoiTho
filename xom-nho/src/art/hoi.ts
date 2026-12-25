// Đồ dùng của các trò hội làng: gậy tre, cà kheo, quả cầu, bao tải, lá cờ, bàn đu, khăng, phết, và vài nét dùng chung.
import { FRIENDS, INK, kid, type Ctx, type KidLook } from './figures.ts';
import { bunting } from './que.ts';
import { seeded } from './scenery.ts';
import { deo, type Deo } from './nguoi-deo.ts';
import { shade } from './props.ts';
import { TAU, clamp } from '../engine/util.ts';

/** Gậy tre có mắt, từ điểm này tới điểm kia. */
export function gay(c: Ctx, x1: number, y1: number, x2: number, y2: number, day = 8, mau = '#d9b061') {
  c.lineCap = 'round';
  for (const [m, d] of [[INK, day + 3.4], [mau, day], ['rgba(255,255,255,.35)', day * 0.3]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, n = Math.max(1, Math.round(L / (day * 7)));
  c.strokeStyle = 'rgba(70,42,14,.7)'; c.lineWidth = Math.max(1, day * 0.18); c.beginPath();
  for (let i = 1; i <= n; i++) { const k = i / (n + 1), x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; c.moveTo(x - (nx * day) / 2, y - (ny * day) / 2); c.lineTo(x + (nx * day) / 2, y + (ny * day) / 2); }
  c.stroke();
}
/** Quả cầu đá: đế tròn, chùm lông xòe ngược hướng bay. `s` là bề cao. */
export function cau(c: Ctx, x: number, y: number, s: number, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round';
  ['#c23a24', '#ffd23f', '#1f8f8a', '#ffd23f', '#e0567a'].forEach((m, i) => { const g = (i - 2) * 0.27; c.save(); c.rotate(g); c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(0, -s * 0.08); c.quadraticCurveTo(-s * 0.16, -s * 0.6, 0, -s * 0.94); c.quadraticCurveTo(s * 0.16, -s * 0.6, 0, -s * 0.08); c.fill(); c.stroke(); c.restore(); });
  for (const [m, dy] of [['#8f2718', 0.05], ['#c23a24', -0.03]] as const) { c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = s * 0.05; c.beginPath(); c.ellipse(0, s * dy, s * 0.24, s * 0.11, 0, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
/** Lá cờ đuôi nheo cắm trên cán tre, chân cán ở (x, y). */
export function laCo(c: Ctx, x: number, y: number, h: number, mau = '#d3262f', t = 0, vien = '#ffd23f') {
  gay(c, x, y, x, y - h, h * 0.045);
  const L = h * 0.6, H = h * 0.4, y0 = y - h * 0.98, s = (k: number) => Math.sin(t * 5 + k * 5) * h * 0.035 * k;
  c.lineJoin = 'round'; for (const [m, r] of [[vien, 1], [mau, 0.72]] as const) {
    const d = (H * (1 - r)) / 2; c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = Math.max(1.2, h * 0.022); c.beginPath(); c.moveTo(x, y0 + d);
    for (let i = 1; i <= 6; i++) { const k = i / 6; c.lineTo(x + L * r * k, y0 + d + s(k) + H * r * 0.32 * k); }
    c.lineTo(x + L * r * 0.8, y0 + H / 2 + s(0.8)); for (let i = 6; i >= 1; i--) { const k = i / 6; c.lineTo(x + L * r * k, y0 + H - d + s(k) - H * r * 0.32 * k); }
    c.lineTo(x, y0 + H - d); c.closePath(); c.fill(); if (r === 1) c.stroke();
  }
}
/** Một bạn đứng trên cà kheo, chân gậy ở (x, y). `nga` là độ nghiêng, `buoc` từ -1 đến 1 là chân nào đang nhấc. */
export function caKheo(c: Ctx, x: number, y: number, h: number, look: KidLook, o: Deo & { buoc?: number } = {}) {
  const cao = h * 0.44, b = o.buoc ?? 0, s = h / 100;
  shade(c, x, y, h * 0.2);
  c.save(); c.translate(x, y); c.rotate(o.nga ?? 0);
  const L = Math.max(0, -b) * h * 0.13, R = Math.max(0, b) * h * 0.13, chan = (g: number, n: number): [number, number] => [g * 10 * s, -cao - n];
  for (const [g, n] of [[-1, L], [1, R]] as const) { const [fx, fy] = chan(g, n); gay(c, g * 13 * s, -n, g * 16 * s, -cao - n - 66 * s, 5 * s); c.fillStyle = '#b5532a'; c.strokeStyle = INK; c.lineWidth = 1.8 * s; c.beginPath(); c.roundRect(fx - 7 * s, fy + 2 * s, 14 * s, 6 * s, 2 * s); c.fill(); c.stroke(); }
  deo(c, 0, -cao, h, look, { view: 'back', ...o, nga: 0, chan: [[-10, -3 - L / s], [10, -3 - R / s]], tay: o.tay ?? [[-15.4, -46 - L / s], [15.4, -46 - R / s]] });
  c.restore();
}
/** Bạn đứng trong bao tải, hai tay túm miệng bao. `bay` từ 0 đến 1 là đang trên không, `nga` là té. */
export function trongBao(c: Ctx, x: number, y: number, h: number, look: KidLook, o: { bay?: number; nga?: number; mood?: Deo['mood']; mau?: string; quay?: number } = {}) {
  const s = h / 100, b = o.bay ?? 0;
  shade(c, x, y, h * (0.24 - b * 0.08)); c.save(); c.translate(x, y - b * h * 0.3); c.rotate(o.nga ?? 0);
  deo(c, 0, 0, h, look, { nhun: 0.35 * (1 - b), mood: o.mood, quay: o.quay ?? 0.5, tay: [[-15, -34 + (1 - b) * 6], [15, -34 + (1 - b) * 6]] });
  const y0 = (-38 + (1 - b) * 6) * s, phinh = (17 + (1 - b) * 4) * s;
  c.fillStyle = '#c9a66b'; c.strokeStyle = INK; c.lineWidth = 2.2 * s; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-15 * s, y0); c.quadraticCurveTo(-phinh * 1.25, y0 * 0.4, -phinh * 0.8, 1); c.lineTo(phinh * 0.8, 1); c.quadraticCurveTo(phinh * 1.25, y0 * 0.4, 15 * s, y0); c.quadraticCurveTo(0, y0 + 6 * s, -15 * s, y0); c.fill(); c.stroke();
  c.strokeStyle = o.mau ?? '#c23a24'; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(-phinh * 1.02, y0 * 0.42); c.quadraticCurveTo(0, y0 * 0.42 + 5 * s, phinh * 1.02, y0 * 0.42); c.stroke();
  c.strokeStyle = 'rgba(90,56,20,.4)'; c.lineWidth = 1.2 * s; c.beginPath(); for (const k of [-0.5, 0, 0.5]) { c.moveTo(k * 24 * s, y0 + 5 * s); c.lineTo(k * 28 * s, -2); } c.stroke();
  c.fillStyle = look.skin; c.lineWidth = 1.6 * s; c.strokeStyle = INK; for (const g of [-1, 1]) { c.beginPath(); c.arc(g * 15 * s, y0 + 1, 4 * s, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
/** Khúc gỗ tròn nằm ngang, vết cưa sâu tới `cat` (0 đến 1). */
export function khucGo(c: Ctx, x: number, y: number, w: number, h: number, cat: number) {
  shade(c, x, y + h * 0.55, w * 0.5); c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#a8743d'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.28); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(70,40,14,.45)'; c.lineWidth = 2; c.beginPath(); for (const k of [-0.24, 0.02, 0.25]) { c.moveTo(x - w * 0.42, y + h * k); c.quadraticCurveTo(x - w * 0.1, y + h * (k + 0.09), x + w * 0.26, y + h * k); } c.stroke();
  c.fillStyle = '#ecc98f'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x + w / 2 - h * 0.1, y, h * 0.18, h * 0.46, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#b98645'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x + w / 2 - h * 0.1, y, h * 0.09, h * 0.24, 0, 0, TAU); c.stroke();
  if (cat > 0.01) { c.fillStyle = '#3a2413'; c.beginPath(); c.moveTo(x - 5, y - h / 2 - 1); c.lineTo(x + 5, y - h / 2 - 1); c.lineTo(x + 2, y - h / 2 + h * Math.min(1, cat)); c.lineTo(x - 2, y - h / 2 + h * Math.min(1, cat)); c.fill(); }
}
/** Cưa hai người kéo, lưỡi ở giữa. */
export function cua(c: Ctx, x: number, y: number, w: number) {
  c.lineJoin = 'round'; c.fillStyle = '#d5dcde'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - w / 2, y - w * 0.05); c.quadraticCurveTo(x, y - w * 0.085, x + w / 2, y - w * 0.05);
  const n = 22; for (let i = 0; i <= n; i++) c.lineTo(x + w / 2 - (w * i) / n, y + (i % 2 ? w * 0.032 : 0) + Math.sin((i / n) * Math.PI) * w * 0.02); c.closePath(); c.fill(); c.stroke();
  for (const g of [-1, 1]) gay(c, x + (g * w) / 2, y - w * 0.13, x + (g * w) / 2, y + w * 0.05, w * 0.034, '#b5532a');
}
/** Khăng con: thanh gỗ ngắn vót nhọn hai đầu. */
export function khangCon(c: Ctx, x: number, y: number, d: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#e9c27a'; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, d * 0.07); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-d / 2, 0); c.lineTo(-d * 0.28, -d * 0.12); c.lineTo(d * 0.28, -d * 0.12); c.lineTo(d / 2, 0); c.lineTo(d * 0.28, d * 0.12); c.lineTo(-d * 0.28, d * 0.12); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(120,70,20,.6)'; c.lineWidth = Math.max(1, d * 0.04); c.beginPath(); c.moveTo(-d * 0.2, 0); c.lineTo(d * 0.2, 0); c.stroke(); c.restore();
}
/** Quả phết: gốc tre gọt tròn sơn đỏ. */
export function phet(c: Ctx, x: number, y: number, r: number, lan = 0) {
  c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = r * 0.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
  c.save(); c.translate(x, y); c.rotate(lan); c.strokeStyle = '#ffd23f'; c.lineWidth = r * 0.22; c.beginPath(); c.arc(0, 0, r * 0.5, 0.4, 2.4); c.moveTo(-r * 0.5, 0); c.arc(0, 0, r * 0.5, 3.5, 5.5); c.stroke(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill();
}

/** Chữ to có viền, dùng khi vẽ nhiều chữ cùng lúc. */
export function chuVien(c: Ctx, s: string, x: number, y: number, co = 20, mau = '#ffd23f', can: CanvasTextAlign = 'center') {
  c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = can; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = co * 0.26; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y);
}
/** Chữ thường đậm. */
export function chuThuong(c: Ctx, s: string, x: number, y: number, co = 16, mau = INK, can: CanvasTextAlign = 'center') { c.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; c.textAlign = can; c.textBaseline = 'middle'; c.fillStyle = mau; c.fillText(s, x, y); }

/** Nút to vẽ trên sân. `lun` từ 0 đến 1 là đang bị nhấn. */
export function nutTo(c: Ctx, x: number, y: number, w: number, h: number, ten: string, mau: string, lun = 0, co = 22) {
  c.fillStyle = INK; c.beginPath(); c.roundRect(x - 2, y + 5, w + 4, h, 18); c.fill();
  c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y + lun * 4, w, h, 17); c.fill(); c.stroke();
  c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(ten).width, k = Math.min(1, (w - 14) / m);
  c.save(); c.translate(x + w / 2, y + h / 2 + 1 + lun * 4); c.scale(k, k); c.lineWidth = co * 0.2; c.lineJoin = 'round'; c.strokeText(ten, 0, 0); c.fillStyle = '#fffdf6'; c.fillText(ten, 0, 0); c.restore();
}
/** Thanh đo nằm ngang: `k` từ 0 đến 1. */
export function thanh(c: Ctx, x: number, y: number, w: number, h: number, k: number, mau: string) {
  c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, h * 0.8); c.fill(); c.fillStyle = '#fbe7bf'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  if (k > 0.01) { c.fillStyle = mau; c.beginPath(); c.roundRect(x, y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); c.fill(); }
}
/** Thanh giằng co: vạch chạy từ -1 (trái) tới 1 (phải). */
export function giang(c: Ctx, x: number, y: number, w: number, h: number, v: number, trai: string, phai: string) {
  const gx = x + w * (0.5 + clamp(v, -1, 1) / 2); c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, h * 0.7); c.fill();
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.clip(); c.fillStyle = trai; c.fillRect(x, y, gx - x, h); c.fillStyle = phai; c.fillRect(gx, y, x + w - gx, h); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y, w, h * 0.3); c.restore();
  c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.roundRect(gx - 5, y - 6, 10, h + 12, 5); c.fill(); c.stroke();
}
/** Hàng bạn đứng xem, chân ở y. `vui` là đang nhảy lên reo. */
export function hangXem(c: Ctx, w: number, y: number, h: number, t: number, vui = 0, n = 7, seed = 3) {
  const r = seeded(seed), X: KidLook[] = [...FRIENDS]; for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n) + (r() - 0.5) * h * 0.3, k = r(), nhay = vui > 0 ? Math.abs(Math.sin(t * 7 + k * 6)) * h * 0.16 * Math.min(1, vui) : 0;
    kid(c, x, y - nhay, h * (0.9 + k * 0.16), X[i % X.length], { view: 'front', stride: 0, running: false, arm: vui > 0 ? 1 : 0.15 + 0.1 * Math.sin(t * 2 + k * 9), mood: vui > 0 ? 'cuoi' : 'vui', blink: Math.sin(t * 0.9 + k * 20) > 0.97 });
  }
}
/** Dây cờ hội chăng ngang sân. */
export const dayHoi = (c: Ctx, w: number, y: number, s = 12) => { bunting(c, -6, y, w * 0.52, y + s * 0.4, s); bunting(c, w * 0.52, y + s * 0.4, w + 6, y - s * 0.3, s); };
/** Mũi tên cong hay thẳng, để chỉ hướng vuốt. `a` là góc, 0 là sang phải. */
export function muiTen(c: Ctx, x: number, y: number, a: number, r: number, mau: string) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = r * 0.13; c.lineJoin = 'round'; c.beginPath(); c.moveTo(r, 0); c.lineTo(r * 0.1, -r * 0.78); c.lineTo(r * 0.1, -r * 0.32); c.lineTo(-r, -r * 0.32); c.lineTo(-r, r * 0.32); c.lineTo(r * 0.1, r * 0.32); c.lineTo(r * 0.1, r * 0.78); c.closePath(); c.fill(); c.stroke(); c.restore();
}
