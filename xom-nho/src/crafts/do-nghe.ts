// Đồ nghề của Bàn thủ công: giấy, màu, hoa văn để dán, và các mẹo vẽ dùng chung.
// Mọi thứ vẽ trong hệ tọa độ tâm (0,0), mép bàn khoảng 1.
import { INK, type Ctx } from '../art/figures.ts';

export type XY = [number, number];
const { PI, sin, cos } = Math;
export const TAU = PI * 2, LW = 0.016;

/* ---- Màu ---- */
export const MAU = ['#e5382c', '#f0803c', '#f6c343', '#8fc64a', '#2f9e6a', '#2aa7b8', '#2f6fd0', '#7a55c0', '#e86aa6', '#f7b7c8', '#8a5a34', '#2b2b33', '#9aa3a8', '#fffdf6'];

/* ---- Giấy: mỗi loại là một hàm vẽ ô 96 điểm ảnh, rải kín tờ giấy ---- */
type To = (c: Ctx, s: number) => void;
const nen = (m: string): To => (c, s) => { c.fillStyle = m; c.fillRect(0, 0, s, s); };
export const GIAY: Record<string, { ten: string; ve: To }> = {
  do: { ten: 'Hồng điều', ve: nen('#e0402f') }, vang: { ten: 'Vàng nghệ', ve: nen('#f6c343') }, xanh: { ten: 'Xanh lá', ve: nen('#5fae57') }, bien: { ten: 'Xanh biển', ve: nen('#4a9fd0') }, hong: { ten: 'Hồng', ve: nen('#f29bb7') }, tim: { ten: 'Tím', ve: nen('#9a78cf') }, trang: { ten: 'Giấy trắng', ve: nen('#fffaf0') },
  bao: { ten: 'Báo cũ', ve(c, s) { nen('#e9e2d0')(c, s); c.fillStyle = '#6b665c'; for (let y = 6; y < s; y += 9) for (let x = 4, i = 0; x < s - 6; i++) { const w = 5 + ((y * 7 + i * 13) % 11); c.fillRect(x, y, Math.min(w, s - x - 4), 3); x += w + 4; } c.fillRect(4, 40, 40, 12); } },
  vo: { ten: 'Vở ô ly', ve(c, s) { nen('#fffdf6')(c, s); c.strokeStyle = '#a9c6e2'; c.lineWidth = 1; for (let i = 0; i <= s; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, s); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); } c.strokeStyle = '#6f97c4'; c.lineWidth = 1.6; for (let i = 0; i <= s; i += 48) { c.beginPath(); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); } } },
  cham: { ten: 'Chấm bi', ve(c, s) { nen('#f6c343')(c, s); c.fillStyle = '#fffdf6'; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) { c.beginPath(); c.arc(x * s, y * s, s * 0.13, 0, TAU); c.fill(); } } },
  soc: { ten: 'Kẻ sọc', ve(c, s) { nen('#fff3d6')(c, s); c.fillStyle = '#e0402f'; c.fillRect(0, 0, s / 4, s); c.fillStyle = '#2f9e8f'; c.fillRect(s / 2, 0, s / 4, s); } },
  hoa: { ten: 'Hoa đào', ve(c, s) { nen('#ffe1e6')(c, s); for (const [x, y] of [[0.26, 0.3], [0.76, 0.74]]) { c.fillStyle = '#ee7f9b'; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; c.beginPath(); c.arc(x * s + cos(a) * s * 0.09, y * s + sin(a) * s * 0.09, s * 0.07, 0, TAU); c.fill(); } c.fillStyle = '#f6c343'; c.beginPath(); c.arc(x * s, y * s, s * 0.045, 0, TAU); c.fill(); } } },
  vay: { ten: 'Vảy cá', ve(c, s) { nen('#2f9e8f')(c, s); c.strokeStyle = '#d9f2e6'; c.lineWidth = 3; for (let r = -1; r < 4; r++) for (let i = -1; i < 4; i++) { c.beginPath(); c.arc((i + (r % 2 ? 0.5 : 0)) * (s / 3) + s / 6, r * (s / 3), s / 6, 0, PI); c.stroke(); } } },
  song: { ten: 'Sóng nước', ve(c, s) { nen('#2f6fa8')(c, s); c.strokeStyle = '#bfe3f2'; c.lineWidth = 4; for (let y = s / 8; y < s; y += s / 4) { c.beginPath(); for (let x = 0; x <= s; x += 4) c.lineTo(x, y + sin((x / s) * TAU * 2) * s * 0.05); c.stroke(); } } },
};
const kho = new Map<string, HTMLCanvasElement>();
/** Màu tô kiểu giấy trong hệ tọa độ bàn làm. Nhận cả tên giấy lẫn mã màu. */
export function giay(c: Ctx, ten: string, co = 0.42): string | CanvasPattern {
  const g = GIAY[ten]; if (!g) return ten;
  let el = kho.get(ten); if (!el) { el = document.createElement('canvas'); el.width = el.height = 96; g.ve(el.getContext('2d')!, 96); kho.set(ten, el); }
  const p = c.createPattern(el, 'repeat'); if (!p) return '#f6c343'; p.setTransform(new DOMMatrix().scale(co / 96)); return p;
}

/* ---- Mẹo vẽ ---- */
export const da = (pts: XY[], dong = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (dong) p.closePath(); return p; };
export const tron = (x: number, y: number, r: number, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); return p; };
export const hop = (x: number, y: number, w: number, h: number, r = 0.03) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** Tô rồi viền mực. */
export function to(c: Ctx, p: Path2D, fill: string | CanvasPattern | null, w = LW, ink = INK) { if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.strokeStyle = ink; c.lineWidth = w; c.stroke(p); } }
export function day(c: Ctx, pts: XY[], mau: string, w: number, vien = 0.012) { for (const [m, l] of [[INK, w + vien * 2], [mau, w]] as const) { c.strokeStyle = m; c.lineWidth = l; c.beginPath(); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke(); } }
export const mem = (a: XY, b: XY, cao: number, n = 16): XY[] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sin(u * PI) * cao] as XY; });
export const canh = (n: number, r: number, r2 = r, goc = -PI / 2): XY[] => Array.from({ length: r2 === r ? n : n * 2 }, (_, i) => { const m = r2 === r ? n : n * 2, a = goc + (i / m) * TAU, q = i % 2 && r2 !== r ? r2 : r; return [cos(a) * q, sin(a) * q] as XY; });
export const luot = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));

/** Bóng dưới đất, vẽ cắt theo khung, chùm tua, nút dây buộc. */
const TOI = 'rgba(43,29,21,.2)';
export const bongDo = (c: Ctx, y: number, r: number) => to(c, tron(0, y, r, r * 0.16), TOI, 0);
export const kep = (c: Ctx, p: Path2D, f: () => void) => { c.save(); c.clip(p); f(); c.restore(); };
export const tua = (c: Ctx, x: number, y: number, m: string, L = 0.42, w = 0.12) => { to(c, tron(x, y + 0.03, 0.05), '#f6c343'); for (let i = -2; i <= 2; i++) day(c, mem([x + i * w * 0.18, y + 0.07], [x + i * w * 0.42, y + L], i * 0.01, 5), m, 0.02, 0.006); };
export const nutDay = (c: Ctx, x: number, y: number, k: number, m = '#c23a24') => { const n = Math.floor(k * 7) + 1; for (let i = 0; i < n; i++) { const a = i % 2 ? 0.7 : -0.7; day(c, [[x - 0.07 * cos(a), y - 0.07 * sin(a) + i * 0.008], [x + 0.07 * cos(a), y + 0.07 * sin(a) - i * 0.008]], m, 0.018, 0.005); } };

/* ---- Hoa văn: vẽ trong vòng tròn bán kính 1. `m` là màu tô, để trống thì chỉ có nét ---- */
type Ve = (c: Ctx, m: string | null) => void;
const phu = (m: string | null, x: string) => (m ? x : null);
export const HINH: Record<string, { ten: string; ve: Ve }> = {
  sao: { ten: 'Ngôi sao', ve(c, m) { to(c, da(canh(5, 0.98, 0.42)), m, 0.05); } },
  hoa: { ten: 'Hoa mai', ve(c, m) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - PI / 2; to(c, tron(cos(a) * 0.52, sin(a) * 0.52, 0.4), m, 0.05); } to(c, tron(0, 0, 0.24), phu(m, '#f6c343'), 0.05); } },
  sen: { ten: 'Hoa sen', ve(c, m) { for (const [r, s] of [[1.05, 0.78], [-1.05, 0.78], [0.55, 0.95], [-0.55, 0.95], [0, 1.05]]) { c.save(); c.translate(0, 0.5); c.rotate(r); const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(-0.42, -0.62 * s, 0, -1.3 * s); p.quadraticCurveTo(0.42, -0.62 * s, 0, 0); to(c, p, m, 0.05); c.restore(); } to(c, da([[-0.34, 0.5], [0.34, 0.5], [0.2, 0.78], [-0.2, 0.78]]), phu(m, '#5fae57'), 0.05); } },
  ca: { ten: 'Cá chép', ve(c, m) { to(c, da([[0.5, 0], [0.98, -0.42], [0.86, 0], [0.98, 0.42]]), m, 0.05); to(c, tron(-0.16, 0, 0.76, 0.46), m, 0.05); to(c, tron(-0.62, -0.1, 0.09), '#fffdf6', 0.04); to(c, tron(-0.62, -0.1, 0.035), INK, 0); c.lineWidth = 0.045; c.strokeStyle = INK; for (const x of [-0.24, 0, 0.24]) { c.beginPath(); c.arc(x - 0.12, 0, 0.27, -1.1, 1.1); c.stroke(); } } },
  chim: { ten: 'Chim', ve(c, m) { to(c, da([[0.42, 0.06], [0.98, -0.2], [0.92, 0.18]]), m, 0.05); to(c, tron(0, 0.1, 0.56, 0.38), m, 0.05); to(c, tron(-0.5, -0.24, 0.3), m, 0.05); to(c, da([[-0.76, -0.28], [-1, -0.16], [-0.74, -0.1]]), phu(m, '#f0803c'), 0.045); const w = new Path2D(); w.moveTo(-0.2, 0.04); w.quadraticCurveTo(0.1, -0.84, 0.44, -0.72); w.quadraticCurveTo(0.42, -0.1, 0.2, 0.16); w.closePath(); to(c, w, phu(m, '#fff0c4'), 0.05); to(c, tron(-0.56, -0.3, 0.045), INK, 0); } },
  buom: { ten: 'Bướm', ve(c, m) { for (const s of [-1, 1]) { to(c, tron(s * 0.46, -0.32, 0.42, 0.48), m, 0.05); to(c, tron(s * 0.36, 0.42, 0.3, 0.36), m, 0.05); to(c, tron(s * 0.48, -0.34, 0.16), phu(m, '#fff0c4'), 0.045); } to(c, tron(0, 0, 0.1, 0.6), phu(m, '#5a3a2a'), 0.045); c.strokeStyle = INK; c.lineWidth = 0.045; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -0.55); c.quadraticCurveTo(s * 0.1, -0.86, s * 0.3, -0.92); c.stroke(); } } },
  trang: { ten: 'Trăng', ve(c, m) { const p = new Path2D(); p.arc(0, 0, 0.9, 0.7, TAU - 0.7); p.quadraticCurveTo(0.02, 0, 0.69, 0.58); p.closePath(); to(c, p, m, 0.05); to(c, tron(-0.42, -0.16, 0.06), INK, 0); c.strokeStyle = INK; c.lineWidth = 0.05; c.beginPath(); c.arc(-0.36, 0.1, 0.24, 0.5, 2.4); c.stroke(); } },
  tim: { ten: 'Trái tim', ve(c, m) { const p = new Path2D(); p.moveTo(0, 0.86); p.bezierCurveTo(-1.3, 0, -0.8, -1.05, 0, -0.42); p.bezierCurveTo(0.8, -1.05, 1.3, 0, 0, 0.86); to(c, p, m, 0.05); } },
  cuoi: { ten: 'Mặt cười', ve(c, m) { to(c, tron(0, 0, 0.92), m, 0.05); for (const s of [-1, 1]) { to(c, tron(s * 0.34, -0.2, 0.1, 0.15), INK, 0); to(c, tron(s * 0.56, 0.18, 0.12, 0.08), phu(m, '#f29bb7'), 0); } c.strokeStyle = INK; c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0.06, 0.46, 0.35, PI - 0.35); c.stroke(); } },
  trong: { ten: 'Trống đồng', ve(c, m) { to(c, tron(0, 0, 0.95), m, 0.05); to(c, tron(0, 0, 0.7), null, 0.04); to(c, tron(0, 0, 0.46), null, 0.04); to(c, da(canh(8, 0.44, 0.16)), phu(m, '#fff0c4'), 0.04); c.lineWidth = 0.05; c.strokeStyle = INK; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; c.beginPath(); c.moveTo(cos(a) * 0.76, sin(a) * 0.76); c.lineTo(cos(a) * 0.89, sin(a) * 0.89); c.stroke(); } } },
  la: { ten: 'Chiếc lá', ve(c, m) { const p = new Path2D(); p.moveTo(0, 0.95); p.quadraticCurveTo(-0.95, 0.1, 0, -0.95); p.quadraticCurveTo(0.95, 0.1, 0, 0.95); to(c, p, m, 0.05); c.strokeStyle = INK; c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, 0.9); c.lineTo(0, -0.7); for (const y of [-0.3, 0.05, 0.4]) { c.moveTo(0, y + 0.18); c.lineTo(-0.34, y - 0.06); c.moveTo(0, y + 0.18); c.lineTo(0.34, y - 0.06); } c.stroke(); } },
  may: { ten: 'Đám mây', ve(c, m) { const p = new Path2D(); p.moveTo(-0.8, 0.4); p.arc(-0.6, 0.14, 0.32, 2.2, 4.8); p.arc(-0.1, -0.16, 0.44, 3.6, 5.9); p.arc(0.56, 0.1, 0.36, 4.7, 1.2); p.closePath(); to(c, p, m, 0.05); } },
};
export function dongDau(c: Ctx, ten: string, x: number, y: number, r: number, goc: number, mau: string | null) { const h = HINH[ten]; if (!h) return; c.save(); c.translate(x, y); c.rotate(goc); c.scale(r, r); c.lineJoin = c.lineCap = 'round'; h.ve(c, mau); c.restore(); }

/* ---- Lớp vẽ của bé: tấm trong suốt 640 điểm ảnh, phủ khoảng từ -1,12 đến 1,12 ---- */
export const CO = 640, BIEN = 1.12;
export interface Net { a: XY; b: XY; r: number; mau: string }
export interface Bai {
  /** Lựa chọn của bé, theo tên ô. */
  o: Record<string, string>;
  lop: Record<string, HTMLCanvasElement>;
  lo: XY[];
  /** Các cục bột đã nặn. */
  nan: Net[];
}
export const baiMoi = (): Bai => ({ o: {}, lop: {}, lo: [], nan: [] });
export function lop(b: Bai, ten: string) { let el = b.lop[ten]; if (!el) { el = b.lop[ten] = document.createElement('canvas'); el.width = el.height = CO; const c = el.getContext('2d', { willReadFrequently: true })!; c.setTransform(CO / 2 / BIEN, 0, 0, CO / 2 / BIEN, CO / 2, CO / 2); c.lineJoin = c.lineCap = 'round'; } return el; }
export const but = (b: Bai, ten: string) => lop(b, ten).getContext('2d')!;
/** Đặt lớp vẽ của bé lên món đồ. */
export const an = (c: Ctx, b: Bai, ten: string) => { const el = b.lop[ten]; if (el) c.drawImage(el, -BIEN, -BIEN, BIEN * 2, BIEN * 2); };

/** Cục bột tò he: thuôn theo nét vuốt, có bóng sáng tối cho nổi khối. */
export function cucBot(c: Ctx, n: Net) {
  const dx = n.b[0] - n.a[0], dy = n.b[1] - n.a[1], l = Math.hypot(dx, dy); c.save(); c.translate(n.a[0], n.a[1]); c.rotate(Math.atan2(dy, dx)); c.lineCap = 'round';
  const p = hop(-n.r, -n.r, l + n.r * 2, n.r * 2, n.r); to(c, p, n.mau, LW); c.clip(p); c.rotate(-Math.atan2(dy, dx)); c.fillStyle = 'rgba(43,29,21,.16)'; c.strokeStyle = 'rgba(43,29,21,.16)'; c.lineWidth = n.r * 0.9; c.beginPath(); c.moveTo(n.r * 0.5, n.r * 0.95); c.lineTo(dx + n.r * 0.5, dy + n.r * 0.95); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = n.r * 0.28; c.beginPath(); c.moveTo(-n.r * 0.3, -n.r * 0.5); c.lineTo(dx - n.r * 0.3, dy - n.r * 0.5); c.stroke(); c.restore();
}
