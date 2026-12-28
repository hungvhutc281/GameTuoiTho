// Đồ dùng của các trò hội làng: gậy tre, cà kheo, quả cầu, bao tải, lá cờ, bàn đu, khăng, phết, và vài nét dùng chung.
import { ghim } from '../engine/ghim.ts';
import { FRIENDS, INK, kid, type Ctx, type KidLook } from './figures.ts';
import { bunting } from './que.ts';
import { seeded } from './scenery.ts';
import { deo, type Deo } from './nguoi-deo.ts';
import { shade } from './props.ts';
import { TAU, clamp } from '../engine/util.ts';
import { THAT } from './nguoi-that.ts';
import { coHinh, hinh, phu, trongTay } from './vat-that.ts';

const mauToi = new Map<string, string>();
/** Đậm nhạt một mã màu: dưới 1 là tối đi, trên 1 là sáng lên. */
const toi = (m: string, k: number) => { const q = m + k; let t = mauToi.get(q); if (!t) { const n = parseInt(m.slice(1), 16); t = `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k > 1 ? v + (255 - v) * (k - 1) * 1.6 : v * k)).join()})`; mauToi.set(q, t); } return t; };
/** Gậy tre có mắt, từ điểm này tới điểm kia. */
export function gay(c: Ctx, x1: number, y1: number, x2: number, y2: number, day = 8, mau = '#d9b061') {
  // Thân tròn: sáng ở một phần ba, tối dần ra hai mép như ống tre thật
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, s = nx * -0.5 + ny * -0.85 >= 0 ? 1 : -1, r = day / 2 + 0.6, n = Math.max(1, Math.round(L / (day * 7)));
  c.lineCap = 'round'; const g = c.createLinearGradient(x1 + nx * r * s, y1 + ny * r * s, x1 - nx * r * s, y1 - ny * r * s); g.addColorStop(0, toi(mau, 0.62)); g.addColorStop(0.16, mau); g.addColorStop(0.34, toi(mau, 1.28)); g.addColorStop(0.62, toi(mau, 0.88)); g.addColorStop(1, toi(mau, 0.42));
  c.strokeStyle = g; c.lineWidth = r * 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.lineCap = 'butt';
  if (day > 2) for (const [m, d, le] of [['rgba(60,34,8,.55)', 0.16, 0], ['rgba(255,244,210,.5)', 0.1, 0.15]] as const) { c.strokeStyle = m; c.lineWidth = Math.max(0.8, day * d); c.beginPath(); for (let i = 1; i <= n; i++) { const k = i / (n + 1) + (le * day) / L, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, q = r * 1.06; c.moveTo(x - nx * q, y - ny * q); c.lineTo(x + nx * q, y + ny * q); } c.stroke(); }
  c.lineCap = 'round';
}
/** Gậy nằm gọn trong nắm tay `t` của người cao `cao`: chĩa theo góc `a`, dài `dai` lần người. */
export const gayTay = (c: Ctx, t: [number, number], cao: number, a: number, dai = 0.42, day = 0.05, mau?: string) => { const x = Math.cos(a) * cao, y = Math.sin(a) * cao; trongTay(c, [t], cao * 0.028, () => gay(c, t[0] - x * 0.07, t[1] - y * 0.07, t[0] + x * dai, t[1] + y * dai, cao * day, mau)); };
/** Gậy đánh phết, đầu uốn cong về phía `g`, nằm trong nắm tay `t` của người cao `h`. */
export const gayPhet = (c: Ctx, t: [number, number], h: number, a: number, g: 1 | -1 = 1) => trongTay(c, [t], h * 0.03, () => { c.save(); c.translate(t[0], t[1]); c.rotate(a); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [m, d] of [['#5f3f1a', h * 0.082], ['#c99c52', h * 0.06], ['rgba(255,238,196,.65)', h * 0.018]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(0, -h * 0.14); c.lineTo(g * h * 0.05, h * 0.3); c.quadraticCurveTo(g * h * 0.08, h * 0.42, g * h * 0.25, h * 0.37); c.stroke(); } c.restore(); });
/** Quả cầu đá: đế tròn, chùm lông xòe ngược hướng bay. `s` là bề cao. */
export function cau(c: Ctx, x: number, y: number, s: number, a = 0) {
  if (coHinh()) { c.save(); c.translate(x, y); c.rotate(a); hinh(c, 'cau', 0, -s * 0.5, s * 1.32); c.restore(); return; }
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
/** Bạn đứng trong bao tải, hai tay túm miệng bao đay. `bay` từ 0 đến 1 là đang trên không, `nga` là té. */
export function trongBao(c: Ctx, x: number, y: number, h: number, look: KidLook, o: { bay?: number; nga?: number; mood?: Deo['mood']; mau?: string; quay?: number } = {}) {
  const s = h / 100, b = o.bay ?? 0;
  shade(c, x, y, h * (0.24 - b * 0.08)); c.save(); c.translate(x, y - b * h * 0.3); c.rotate(o.nga ?? 0);
  deo(c, 0, 0, h, look, { nhun: 0.35 * (1 - b), mood: o.mood, quay: o.quay ?? 0.5, siet: true, tay: [[-16, -40 + (1 - b) * 6], [16, -40 + (1 - b) * 6]] });
  // Bao đay thật: miệng bao kéo căng ở hai nắm tay, chùng xuống ở giữa, đáy có hai tai
  const y0 = (-38.5 + (1 - b) * 6) * s, phinh = (18 + (1 - b) * 4) * s, day = 2 * s;
  c.lineJoin = 'round'; const than = () => { c.beginPath(); c.moveTo(-17.5 * s, y0); c.bezierCurveTo(-phinh * 1.15, y0 * 0.75, -phinh * 1.22, y0 * 0.3, -phinh * 0.98, day - 4 * s); c.quadraticCurveTo(-phinh * 1.12, day + s, -phinh * 0.86, day); c.quadraticCurveTo(0, day + 2.4 * s, phinh * 0.86, day); c.quadraticCurveTo(phinh * 1.12, day + s, phinh * 0.98, day - 4 * s); c.bezierCurveTo(phinh * 1.22, y0 * 0.3, phinh * 1.15, y0 * 0.75, 17.5 * s, y0); c.bezierCurveTo(9 * s, y0 + 7 * s, -7 * s, y0 + 6 * s, -17.5 * s, y0); c.closePath(); };
  than(); c.fillStyle = '#c9a66b'; c.fill(); c.save(); c.clip(); phu(c, 'bao', -phinh * 1.25, y0 - s, phinh * 2.5, -y0 + 5 * s);
  c.globalAlpha = 0.72; c.strokeStyle = o.mau ?? '#c23a24'; c.lineWidth = 4.4 * s; c.beginPath(); c.moveTo(-phinh * 1.2, y0 * 0.4); c.quadraticCurveTo(0, y0 * 0.4 + 5 * s, phinh * 1.2, y0 * 0.4); c.stroke(); c.globalAlpha = 1; // vạch sơn màu của từng bạn
  const bong = c.createLinearGradient(-phinh * 1.15, 0, phinh * 1.15, 0); for (const [k, m] of [[0, 'rgba(50,26,6,.6)'], [0.2, 'rgba(50,26,6,.12)'], [0.38, 'rgba(255,240,205,.22)'], [0.62, 'rgba(50,26,6,.06)'], [1, 'rgba(50,26,6,.62)']] as const) bong.addColorStop(k, m); c.fillStyle = bong; c.fillRect(-phinh * 1.3, y0 - 2 * s, phinh * 2.6, -y0 + 8 * s);
  c.lineCap = 'round'; for (const [x1, x2, m] of [[-13, -6, 'rgba(54,28,8,.42)'], [12, 5, 'rgba(54,28,8,.42)'], [-3, -11, 'rgba(54,28,8,.26)'], [4, 12, 'rgba(54,28,8,.26)']] as const) { c.strokeStyle = m; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(x1 * s, y0 + 3 * s); c.quadraticCurveTo(x1 * 1.05 * s, y0 * 0.55, x2 * 1.2 * s, y0 * 0.12); c.stroke(); } // nếp nhăn
  c.strokeStyle = 'rgba(74,42,14,.55)'; c.lineWidth = 1.1 * s; c.setLineDash([2 * s, 1.4 * s]); c.beginPath(); c.moveTo(-18 * s, y0 + 3.4 * s); c.bezierCurveTo(-7 * s, y0 + 9.4 * s, 9 * s, y0 + 10.4 * s, 18 * s, y0 + 3.4 * s); c.stroke(); c.setLineDash([]); c.restore(); // đường may miệng bao
  than(); c.strokeStyle = 'rgba(64,34,10,.8)'; c.lineWidth = 1.2 * s; c.stroke();
  if (!THAT.v) { c.fillStyle = look.skin; c.lineWidth = 1.6 * s; c.strokeStyle = INK; for (const g of [-1, 1]) { c.beginPath(); c.arc(g * 16 * s, y0 - s, 4 * s, 0, TAU); c.fill(); c.stroke(); } }
  c.restore();
}
/** Khúc gỗ tròn nằm ngang, vết cưa sâu tới `cat` (0 đến 1). */
export function khucGo(c: Ctx, x: number, y: number, w: number, h: number, cat: number) {
  shade(c, x, y + h * 0.55, w * 0.5); const x0 = x - w / 2, y0 = y - h / 2, xd = x + w / 2 - h * 0.12, r = seeded(31);
  c.save(); c.beginPath(); c.moveTo(xd, y0); c.lineTo(x0 + h * 0.16, y0); c.quadraticCurveTo(x0 - h * 0.02, y, x0 + h * 0.16, y0 + h); c.lineTo(xd, y0 + h); c.closePath(); c.clip(); // vỏ cây sần, tròn khối
  const g = c.createLinearGradient(0, y0, 0, y0 + h); for (const [k, m] of [[0, '#6d4a2b'], [0.22, '#a47a4e'], [0.42, '#8d6239'], [0.75, '#5b3a1e'], [1, '#352010']] as const) g.addColorStop(k, m); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  c.lineCap = 'round'; for (let i = 0; i < 64; i++) { const px = x0 + r() * w * 0.94, k = r(), py = y0 + h * (0.5 - Math.cos(k * Math.PI) * 0.5), d = w * (0.03 + r() * 0.1); c.strokeStyle = r() < 0.6 ? 'rgba(32,17,6,.5)' : 'rgba(214,176,128,.28)'; c.lineWidth = Math.max(0.8, h * (0.012 + r() * 0.022) * (0.4 + Math.sin(k * Math.PI))); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + d * 0.5, py + (r() - 0.5) * h * 0.05, px + d, py + (r() - 0.5) * h * 0.03); c.stroke(); }
  c.restore(); const v = c.createRadialGradient(xd - h * 0.02, y - h * 0.08, 1, xd, y, h * 0.5); v.addColorStop(0, '#f2d6a2'); v.addColorStop(0.75, '#d9ad6d'); v.addColorStop(1, '#a87840'); c.fillStyle = v; c.strokeStyle = '#4a2e16'; c.lineWidth = Math.max(1.4, h * 0.035); c.beginPath(); c.ellipse(xd, y, h * 0.19, h * 0.49, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(134,86,36,.6)'; c.lineWidth = Math.max(0.7, h * 0.012); for (const k of [0.16, 0.3, 0.45, 0.6, 0.76, 0.89]) { c.beginPath(); c.ellipse(xd - h * 0.012 * (1 - k), y - h * 0.03 * (1 - k), h * 0.19 * k, h * 0.49 * k, 0, 0, TAU); c.stroke(); } c.strokeStyle = 'rgba(92,52,18,.6)'; c.beginPath(); c.moveTo(xd, y - h * 0.03); c.lineTo(xd + h * 0.1, y - h * 0.3); c.moveTo(xd, y); c.lineTo(xd - h * 0.12, y + h * 0.22); c.stroke(); // vân gỗ, vết nứt
  if (cat > 0.01) { c.fillStyle = '#3a2413'; c.beginPath(); c.moveTo(x - 5, y - h / 2 - 1); c.lineTo(x + 5, y - h / 2 - 1); c.lineTo(x + 2, y - h / 2 + h * Math.min(1, cat)); c.lineTo(x - 2, y - h / 2 + h * Math.min(1, cat)); c.fill(); }
}
/** Cưa hai người kéo, lưỡi ở giữa. */
export function cua(c: Ctx, x: number, y: number, w: number) {
  c.lineJoin = 'round'; const thep = c.createLinearGradient(0, y - w * 0.085, 0, y + w * 0.045); for (const [k, m] of [[0, '#7d868b'], [0.18, '#dfe5e8'], [0.5, '#aab3b8'], [0.72, '#e9eef0'], [1, '#8b9499']] as const) thep.addColorStop(k, m); c.fillStyle = thep; c.strokeStyle = '#4b5257'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - w / 2, y - w * 0.05); c.quadraticCurveTo(x, y - w * 0.085, x + w / 2, y - w * 0.05);
  const n = 22; for (let i = 0; i <= n; i++) c.lineTo(x + w / 2 - (w * i) / n, y + (i % 2 ? w * 0.032 : 0) + Math.sin((i / n) * Math.PI) * w * 0.02); c.closePath(); c.fill(); c.stroke();
  for (const g of [-1, 1]) gay(c, x + (g * w) / 2, y - w * 0.13, x + (g * w) / 2, y + w * 0.05, w * 0.036, '#a9713a');
}
/** Khăng con: thanh gỗ ngắn vót nhọn hai đầu. */
export function khangCon(c: Ctx, x: number, y: number, d: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(a); const go = c.createLinearGradient(0, -d * 0.12, 0, d * 0.12); for (const [k, m] of [[0, '#b98848'], [0.3, '#f3d7a0'], [0.65, '#c99a58'], [1, '#6f471d']] as const) go.addColorStop(k, m); c.fillStyle = go; c.strokeStyle = 'rgba(70,40,14,.85)'; c.lineWidth = Math.max(0.9, d * 0.03); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-d / 2, 0); c.lineTo(-d * 0.28, -d * 0.12); c.lineTo(d * 0.28, -d * 0.12); c.lineTo(d / 2, 0); c.lineTo(d * 0.28, d * 0.12); c.lineTo(-d * 0.28, d * 0.12); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(120,70,20,.5)'; c.lineWidth = Math.max(0.7, d * 0.02); c.beginPath(); c.moveTo(-d * 0.26, -d * 0.03); c.lineTo(d * 0.24, -d * 0.02); c.moveTo(-d * 0.2, d * 0.045); c.lineTo(d * 0.28, d * 0.04); c.moveTo(-d * 0.28, -d * 0.12); c.lineTo(-d * 0.28, d * 0.12); c.moveTo(d * 0.28, -d * 0.12); c.lineTo(d * 0.28, d * 0.12); c.stroke(); c.restore();
}
/** Quả phết: gốc tre gọt tròn sơn đỏ. */
export function phet(c: Ctx, x: number, y: number, r: number, lan = 0) {
  const son = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.08, x, y, r * 1.05); son.addColorStop(0, '#f08a6c'); son.addColorStop(0.35, '#cf3d26'); son.addColorStop(0.8, '#8f2112'); son.addColorStop(1, '#5a1209'); c.fillStyle = son; c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(lan); c.strokeStyle = 'rgba(236,184,62,.9)'; c.lineWidth = r * 0.15; c.beginPath(); c.arc(0, 0, r * 0.5, 0.4, 2.4); c.moveTo(-r * 0.5, 0); c.arc(0, 0, r * 0.5, 3.5, 5.5); c.stroke(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill();
}

/** Chữ to có viền, dùng khi vẽ nhiều chữ cùng lúc. */
export function chuVien(c: Ctx, s: string, x: number, y: number, co = 20, mau = '#ffd23f', can: CanvasTextAlign = 'center') {
  c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = can; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = co * 0.26; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y);
}
/** Chữ thường đậm. */
export function chuThuong(c: Ctx, s: string, x: number, y: number, co = 16, mau = INK, can: CanvasTextAlign = 'center') { c.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; c.textAlign = can; c.textBaseline = 'middle'; c.fillStyle = mau; c.fillText(s, x, y); }

/** Nút to vẽ trên sân. `lun` từ 0 đến 1 là đang bị nhấn. */
export function nutTo(c: Ctx, x: number, y: number, w: number, h: number, ten: string, mau: string, lun = 0, co = 22) { ghim(c, () => veNut(c, x, y, w, h, ten, mau, lun, co)); }
function veNut(c: Ctx, x: number, y: number, w: number, h: number, ten: string, mau: string, lun: number, co: number) {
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
