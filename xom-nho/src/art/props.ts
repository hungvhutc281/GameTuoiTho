// Đồ chơi và đạo cụ của các trò dân gian.
import { BONG, THAT } from './nguoi-that.ts';
import { INK, star, type Ctx } from './figures.ts';
import { hinh, tiLe, type TenHinh } from './vat-that.ts';
import { bamboo, areca, seeded, sky, cloud, grass } from './scenery.ts';

const TAU = Math.PI * 2;

/** Nền sân đất nhìn hơi từ trên xuống, dùng cho các trò cần khoảng sân rộng. */
export function paintCourt(c: Ctx, w: number, h: number, top: number, tone: 'nau' | 'co' | 'gach' = 'nau', seed = 11) {
  const rnd = seeded(seed);
  sky(c, w, top + 4, [[0, '#6fb7c4'], [0.6, '#bfdcc4'], [1, '#f7dca4']]);
  cloud(c, w * 0.25, top * 0.42, w * 0.3); cloud(c, w * 0.8, top * 0.3, w * 0.26, 'rgba(255,255,255,.6)');
  bamboo(c, -10, top + 2, w + 20, top * 0.42, rnd, '#8db487');
  bamboo(c, -10, top + 2, w + 20, top * 0.26, rnd, '#5f9160');
  areca(c, w * 0.93, top + 2, top * 0.72, -6);
  const cols = { nau: ['#d9a066', '#b67641'], co: ['#93b85a', '#6f9a43'], gach: ['#c9785a', '#a95a41'] }[tone];
  const g = c.createLinearGradient(0, top, 0, h);
  g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
  c.fillStyle = g; c.fillRect(0, top, w, h - top);
  if (tone === 'gach') {
    c.strokeStyle = 'rgba(80,30,18,.28)'; c.lineWidth = 1.4;
    const s = w / 9;
    c.beginPath();
    for (let y = top, r = 0; y < h + s; y += s * 0.55, r++) { c.moveTo(0, y); c.lineTo(w, y); for (let x = (r % 2) * s * 0.5; x < w; x += s) { c.moveTo(x, y); c.lineTo(x, y + s * 0.55); } }
    c.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const x = rnd() * w, y = top + 8 + rnd() * (h - top), r = 5 + rnd() * 26;
    c.fillStyle = rnd() < 0.5 ? 'rgba(80,45,20,.07)' : 'rgba(255,230,180,.10)';
    c.beginPath(); c.ellipse(x, y, r, r * 0.4, 0, 0, TAU); c.fill();
  }
  if (tone !== 'gach') for (let i = 0; i < (tone === 'co' ? 60 : 24); i++) {
    const x = tone === 'co' ? rnd() * w : rnd() < 0.5 ? rnd() * w * 0.07 : w - rnd() * w * 0.07;
    grass(c, x, top + 14 + rnd() * (h - top), 9 + rnd() * 9, rnd);
  }
}

export function shade(c: Ctx, x: number, y: number, r: number, a = 0.28) {
  c.fillStyle = `rgba(50,24,12,${a})`;
  c.beginPath(); c.ellipse(x, y, r, r * 0.32, 0, 0, TAU); c.fill();
}

export function kite(c: Ctx, x: number, y: number, s: number, rot: number, t: number) {
  if (hinh(c, 'dieu', x + Math.sin(rot) * s * 0.035, y - s * 0.035, (s * 2) / tiLe('dieu'), rot * 0.9 + Math.sin(t * 2.3) * 0.02)) return; // tâm ảnh cao hơn sống diều một chút vì có chồng sáo trên đỉnh
  c.save();
  c.translate(x, y); c.rotate(rot); c.scale(s / 100, s / 100);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // Đuôi
  for (const [o, col] of [[-10, '#f3b52f'], [10, '#d3262f']] as const) {
    c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(o * 0.4, 55);
    for (let i = 1; i <= 6; i++) c.lineTo(o + Math.sin(t * 5 + i * 0.9 + o) * (4 + i * 2.4), 55 + i * 15);
    c.stroke();
  }
  // Cánh diều sáo hình trăng khuyết
  c.beginPath(); c.moveTo(-88, 18); c.quadraticCurveTo(-60, -44, 0, -46); c.quadraticCurveTo(60, -44, 88, 18); c.quadraticCurveTo(46, -6, 0, 0); c.quadraticCurveTo(-46, -6, -88, 18); c.closePath();
  c.fillStyle = '#e5482f'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#ffd23f'; c.fillRect(-100, -14, 200, 9); c.fillRect(-7, -60, 14, 80); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, 58); c.lineTo(20, 58); c.closePath(); c.fillStyle = '#2f7fa8'; c.fill(); c.stroke();
  // Ống sáo
  c.fillStyle = '#c98f2f'; c.beginPath(); c.roundRect(-30, -58, 60, 11, 5); c.fill(); c.stroke();
  c.restore();
}

export function bird(c: Ctx, x: number, y: number, s: number, dir: number, t: number) {
  if (THAT.v?.thu(c, x, y + s * 0.5, s * 0.95, dir, { ten: 'chim', viec: Math.sin(t * 0.8 + x * 0.01) > 0.72 ? 'luon' : 'bay', ngang: 0.55 })) return;
  c.save(); c.translate(x, y); c.scale((s / 40) * dir, s / 40);
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2;
  const f = Math.sin(t * 11) * 13;
  c.fillStyle = '#fdfaf0'; c.beginPath(); c.ellipse(0, 0, 15, 6, 0.05, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(-5, -f - 8, -16, -f - 4); c.quadraticCurveTo(-2, -f, 7, -2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(15, -5, 5, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#e8912b'; c.beginPath(); c.moveTo(19, -6); c.lineTo(29, -3); c.lineTo(19, -2); c.closePath(); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(16, -6, 1.4, 0, TAU); c.fill();
  c.restore();
}

export function stormCloud(c: Ctx, x: number, y: number, w: number) {
  for (const [col, g] of [[INK, 2.5], ['#6a7488', 0]] as const) {
    c.fillStyle = col; c.beginPath();
    c.ellipse(x, y, w * 0.5 + g, w * 0.14 + g, 0, 0, TAU);
    c.ellipse(x - w * 0.17, y - w * 0.11, w * 0.2 + g, w * 0.16 + g, 0, 0, TAU);
    c.ellipse(x + w * 0.13, y - w * 0.14, w * 0.24 + g, w * 0.19 + g, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 1.6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x + 3, y + w * 0.1); c.lineTo(x - w * 0.09, y + w * 0.29); c.lineTo(x, y + w * 0.27); c.lineTo(x - w * 0.03, y + w * 0.42); c.lineTo(x + w * 0.1, y + w * 0.21); c.lineTo(x + w * 0.02, y + w * 0.22); c.closePath(); c.fill(); c.stroke();
}

export const TOP_COLORS = [['#c23a24', '#ffd23f'], ['#2f57a4', '#f4f1e6'], ['#4f9d4a', '#ffd23f'], ['#7a5ba6', '#f7b7c8'], ['#1f6f66', '#f6c343']];

/** Con quay gỗ: `lean` là độ nghiêng, `spin` là góc quay để vẽ vân. */
export function top(c: Ctx, x: number, y: number, s: number, lean: number, spin: number, cols: string[]) {
  { // con quay thật: tròn xoe nên quay tít vẫn vậy, chỉ có vệt sáng và chấm sơn chạy vòng quanh
    const i = Math.max(0, TOP_COLORS.findIndex((m) => m[0] === cols[0])), h = s * 1.08; c.save(); c.translate(x, y); c.rotate(lean);
    if (hinh(c, `quay${i}` as TenHinh, 0, -h / 2, h)) { if (spin) { const w = h * tiLe('quay0') * 0.5; c.strokeStyle = 'rgba(255,248,226,.5)'; c.lineWidth = Math.max(1, s * 0.028); c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = spin * 1.7 + (k * TAU) / 3, q = Math.sin(a); if (Math.cos(a) < 0.15) continue; c.globalAlpha = Math.cos(a) * 0.8; c.beginPath(); c.ellipse(0, -h * 0.57, w * 0.99, h * 0.075, 0, Math.PI / 2 - q * 1.2 - 0.22, Math.PI / 2 - q * 1.2 + 0.22); c.stroke(); } } c.restore(); return; }
    c.restore();
  }
  c.save(); c.translate(x, y); c.rotate(lean); c.scale(s / 50, s / 50);
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -10); c.stroke();
  const shape = () => { c.beginPath(); c.moveTo(-3, -6); c.bezierCurveTo(-14, -14, -25, -26, -24, -38); c.quadraticCurveTo(0, -30, 24, -38); c.bezierCurveTo(25, -26, 14, -14, 3, -6); c.closePath(); };
  shape(); c.fillStyle = cols[0]; c.fill();
  c.save(); c.clip();
  c.fillStyle = cols[1];
  for (let i = 0; i < 4; i++) { const a = spin + (i * TAU) / 4, px = Math.sin(a) * 23; if (Math.cos(a) > 0) c.fillRect(px - 3.5 * Math.cos(a), -44, 7 * Math.cos(a), 44); }
  c.fillStyle = 'rgba(43,29,21,.2)'; c.fillRect(8, -44, 20, 44);
  c.restore(); shape(); c.stroke();
  c.fillStyle = cols[1]; c.beginPath(); c.ellipse(0, -38, 24, 8, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = cols[0]; c.beginPath(); c.ellipse(0, -38, 14, 4.6, 0, 0, TAU); c.fill();
  c.fillStyle = '#8a5a2c'; c.beginPath(); c.roundRect(-3.5, -50, 7, 13, 3); c.fill(); c.stroke();
  c.restore();
}

/** Roi vụt quay. */
export function whip(c: Ctx, x: number, y: number, s: number, t: number) {
  c.save(); c.translate(x, y + Math.sin(t * 4) * 3); c.scale(s / 40, s / 40); c.lineCap = 'round';
  c.fillStyle = 'rgba(255,246,205,.85)'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(-11, 11); c.lineTo(3, -3); c.stroke(); c.strokeStyle = '#a9713a'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#c23a24'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(3, -3); c.bezierCurveTo(12, -14, 16, -2, 9, 3); c.bezierCurveTo(3, 8, 11, 14, 14, 8); c.stroke();
  c.restore();
}

export const MARBLES = ['#2f7fa8', '#c23a24', '#4f9d4a', '#e8a530', '#7a5ba6', '#1f8f8a'];

/** Sắc màu (0 đến 360) của một mã màu. */
const sac = (m: string) => { const n = parseInt(m.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255, M = Math.max(R, G, B), d = M - Math.min(R, G, B) || 1; return (((M === R ? (G - B) / d : M === G ? 2 + (B - R) / d : 4 + (R - G) / d) * 60) + 360) % 360; }, SAC_BI = [208, 6, 112, 40, 266, 172], biCua = new Map<string, TenHinh>();
/** Viên bi thật có sắc gần màu này nhất. */
export const hinhBi = (m: string) => { let t = biCua.get(m); if (!t) { const s = sac(m); let i = 0, d0 = 999; SAC_BI.forEach((q, k) => { const d = Math.min(Math.abs(q - s), 360 - Math.abs(q - s)); if (d < d0) { d0 = d; i = k; } }); biCua.set(m, (t = `bi${i}` as TenHinh)); } return t; };
export function marble(c: Ctx, x: number, y: number, r: number, col: string, roll: number, king = false) {
  if (hinh(c, king ? 'biking' : hinhBi(col), x, y, r * 2.06, roll)) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill(); return; } // đốm sáng đứng yên dù bi lăn
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(1.4, r * 0.14);
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = r * 0.36;
  c.beginPath(); c.ellipse(x + Math.cos(roll) * r * 0.25, y + Math.sin(roll) * r * 0.25, r * 0.95, r * 0.35, roll, 0.3, Math.PI - 0.3); c.stroke();
  c.restore();
  c.lineWidth = Math.max(1.4, r * 0.14); c.strokeStyle = INK; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.24, r * 0.15, -0.6, 0, TAU); c.fill();
  if (king) { c.fillStyle = '#ffd23f'; star(c, x, y + r * 0.05, r * 0.5); c.fill(); c.lineWidth = 1.4; c.stroke(); }
}

/** Niêu đất treo bằng dây. */
export function pot(c: Ctx, x: number, y: number, s: number, label = '', sway = 0) {
  c.save(); c.translate(x, y); c.rotate(sway); c.scale(s / 50, s / 50);
  if (tiLe('nieu') !== 1) { // niêu đất thật, quàng dây thừng
    c.lineCap = 'round'; for (const [m, d] of [['#6d4a20', 3.4], ['#c9a468', 2.2]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -44); c.moveTo(-17, -13); c.quadraticCurveTo(-9, -36, 0, -45); c.quadraticCurveTo(9, -36, 17, -13); c.stroke(); }
    hinh(c, 'nieu', 0, 6, 50); if (label) { c.font = '26px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 10); } c.restore(); return;
  }
  c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -46); c.lineTo(-15, -14); c.moveTo(0, -46); c.lineTo(15, -14); c.moveTo(0, -46); c.lineTo(0, -80); c.stroke();
  c.fillStyle = '#b8653a'; c.beginPath(); c.moveTo(-15, -14); c.bezierCurveTo(-32, 0, -28, 27, -10, 29); c.lineTo(10, 29); c.bezierCurveTo(28, 27, 32, 0, 15, -14); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8f4626'; c.beginPath(); c.ellipse(0, -14, 18, 5.5, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,220,180,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-19, 1); c.quadraticCurveTo(-23, 12, -16, 21); c.stroke();
  if (label) { c.font = '26px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 10); }
  c.restore();
}

/** Biểu tượng trên niêu: kẹo hoặc giọt nước. */
export function potSign(c: Ctx, x: number, y: number, s: number, kind: 'keo' | 'nuoc') {
  c.save(); c.translate(x, y); c.scale(s / 20, s / 20); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round';
  if (kind === 'keo') {
    c.fillStyle = '#ffd23f';
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 6, 0); c.lineTo(d * 13, -6); c.lineTo(d * 13, 6); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#e0567a'; c.beginPath(); c.arc(0, 0, 7.5, 0, TAU); c.fill(); c.stroke();
  } else {
    c.fillStyle = '#4fa6d8'; c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(10, 1, 8, 10, 0, 10); c.bezierCurveTo(-8, 10, -10, 1, 0, -11); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
}

/** Bông lau; `col` là dải vải buộc cán khi dùng làm cờ. */
export function reed(c: Ctx, x: number, y: number, h: number, lean: number, col = '') {
  const tx = x + lean, ty = y - h;
  c.lineCap = 'round';
  c.strokeStyle = '#6e7f3c'; c.lineWidth = Math.max(1.6, h * 0.045); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.2, y - h * 0.5, tx, ty); c.stroke();
  c.strokeStyle = '#f3ead2'; c.lineWidth = h * 0.11;
  c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + lean * 0.4 + h * 0.07, ty - h * 0.2, tx + lean + h * 0.2, ty - h * 0.22); c.stroke();
  c.strokeStyle = '#d8c9a4'; c.lineWidth = h * 0.035; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + lean * 0.4 + h * 0.07, ty - h * 0.17, tx + lean + h * 0.17, ty - h * 0.19); c.stroke();
  if (col) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(tx, ty + h * 0.04); c.lineTo(tx + h * 0.42, ty + h * 0.14); c.lineTo(tx, ty + h * 0.27); c.closePath(); c.fill(); c.stroke(); }
}

/** Thuyền chiến nhìn từ trên xuống, mũi hướng theo `rot`. */
export function warship(c: Ctx, x: number, y: number, s: number, rot: number, state: 'di' | 'mac') {
  c.save(); c.translate(x, y); c.rotate(rot + (state === 'mac' ? 0.22 : 0)); c.scale(s / 100, s / 100);
  c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round';
  c.fillStyle = '#7c4a2a'; c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(26, -34, 24, 26, 15, 50); c.lineTo(-15, 50); c.bezierCurveTo(-24, 26, -26, -34, 0, -56); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b07a44'; c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(15, -22, 14, 22, 9, 40); c.lineTo(-9, 40); c.bezierCurveTo(-14, 22, -15, -22, 0, -40); c.closePath(); c.fill();
  c.fillStyle = state === 'mac' ? '#fffdf6' : '#3a4a78'; c.beginPath(); c.moveTo(-36, -8); c.quadraticCurveTo(0, -28, 36, -8); c.lineTo(32, 8); c.quadraticCurveTo(0, -11, -32, 8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5b3a24'; c.fillRect(-12, 20, 24, 15); c.strokeRect(-12, 20, 24, 15);
  c.restore();
}

export function lightBoat(c: Ctx, x: number, y: number, s: number, rot: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 60, s / 60);
  c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round';
  c.fillStyle = '#d9a94f'; c.beginPath(); c.moveTo(0, -32); c.quadraticCurveTo(14, 0, 0, 32); c.quadraticCurveTo(-14, 0, 0, -32); c.closePath(); c.fill(); c.stroke();
  for (const oy of [-10, 9]) {
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(-17, oy + 7); c.lineTo(17, oy - 5); c.stroke();
    c.fillStyle = '#ecd9a0'; c.beginPath(); c.arc(0, oy, 7, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke();
  }
  c.fillStyle = '#d3262f'; c.beginPath(); c.moveTo(0, -30); c.lineTo(17, -36); c.lineTo(3, -20); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

export function drum(c: Ctx, x: number, y: number, s: number, hit = 0) {
  if (hinh(c, 'trong', x, y + s * 0.02 + hit * s * 0.02, s * 1.04, 0, 1 - hit * 0.06)) { if (hit > 0.05) { c.fillStyle = `rgba(255,240,190,${0.55 * Math.min(1, hit)})`; c.beginPath(); c.ellipse(x, y - s * 0.4 + hit * s * 0.04, s * 0.4, s * 0.075, 0, 0, TAU); c.fill(); } return; }
  c.save(); c.translate(x, y); c.scale(s / 100, (s / 100) * (1 - hit * 0.08));
  c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round';
  c.fillStyle = '#b5302a'; c.beginPath(); c.moveTo(-42, -30); c.bezierCurveTo(-60, 0, -58, 28, -40, 46); c.lineTo(40, 46); c.bezierCurveTo(58, 28, 60, 0, 42, -30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd23f'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * 13, -12 + Math.abs(i) * -1.6, 3, 0, TAU); c.fill(); }
  c.fillStyle = hit > 0.1 ? '#fff6d0' : '#f1dfb4'; c.beginPath(); c.ellipse(0, -30, 43, 15, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#c23a24'; c.beginPath(); c.ellipse(0, -30, 13, 4.6, 0, 0, TAU); c.fill();
  c.restore();
}

export function speech(c: Ctx, text: string, x: number, y: number, w: number, a = 1, fill = '#fffdf6') {
  if (a > 0.3) { BONG.x = x; BONG.y = y; BONG.luc = performance.now(); }
  c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const bw = c.measureText(text).width + 22, bx = Math.min(w - bw - 8, Math.max(8, x - bw / 2));
  c.globalAlpha = a;
  c.fillStyle = fill; c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round';
  c.beginPath(); c.roundRect(bx, y - 40, bw, 30, 11); c.fill(); c.stroke();
  const tip = Math.min(bx + bw - 16, Math.max(bx + 16, x));
  c.beginPath(); c.moveTo(tip - 6, y - 11.5); c.lineTo(tip, y - 2); c.lineTo(tip + 6, y - 11.5); c.fill(); c.stroke();
  c.fillRect(tip - 5, y - 14, 10, 3);
  c.fillStyle = INK; c.fillText(text, bx + bw / 2, y - 24);
  c.globalAlpha = 1;
}

const STONES = ['#8f8a80', '#b9a98c', '#6f7b80', '#a5745a', '#d2c6ae'];
/** Viên sỏi thật: tròn khối, lấm tấm, in sẵn thành ảnh nhỏ để vẽ hàng chục viên mà không nặng. Viên thứ sáu là ông quan. */
const SOI = new Map<number, HTMLCanvasElement>();
export function vienSoi(c: Ctx, x: number, y: number, r: number, k: number, a: number) {
  let el = SOI.get(k);
  if (!el) {
    el = document.createElement('canvas'); el.width = el.height = 96; const q = el.getContext('2d')!, mau = STONES[k] ?? '#56636a'; let s = k * 7919 + 13; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
    q.save(); q.beginPath(); q.moveTo(8, 50); q.bezierCurveTo(8, 22 + rn() * 8, 32, 13, 52, 15); q.bezierCurveTo(78, 16, 90, 34 + rn() * 8, 88, 52); q.bezierCurveTo(86, 76, 64, 82, 44, 81); q.bezierCurveTo(22, 80, 8, 70, 8, 50); q.closePath(); q.fillStyle = mau; q.fill(); q.clip();
    for (let i = 0; i < 260; i++) { q.fillStyle = rn() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(20,14,8,.17)'; const d = 0.8 + rn() * 2.4; q.beginPath(); q.arc(rn() * 96, rn() * 96, d, 0, TAU); q.fill(); }
    const g = q.createRadialGradient(36, 30, 2, 48, 50, 48); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.28, 'rgba(255,255,255,.18)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(18,10,4,.68)'); q.fillStyle = g; q.fillRect(0, 0, 96, 96); q.restore(); SOI.set(k, el);
  }
  c.fillStyle = 'rgba(40,16,6,.32)'; c.beginPath(); c.ellipse(x + r * 0.16, y + r * 0.42, r * 0.95, r * 0.66, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(Math.sin(a) * 0.6); c.drawImage(el, -r * 1.13, -r * 1.13, r * 2.26, r * 2.26); c.restore();
}
