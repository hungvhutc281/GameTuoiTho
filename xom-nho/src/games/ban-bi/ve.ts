// Hình vẽ riêng của trò bắn bi: bi thủy tinh, bàn tay búng, vòng, lỗ, tam giác vạch trên đất.
import { CanvasTexture, Mesh, MeshPhongMaterial, SphereGeometry, SRGBColorSpace } from 'three';
import { INK, star, type Ctx } from '../../art/figures.ts';
import { hinhBi } from '../../art/props.ts';
import { hinh } from '../../art/vat-that.ts';
import { TAU, clamp, lerp } from '../../engine/util.ts';

/** Màu ruột bi góp: [thủy tinh, cánh hoa, cánh hoa phụ]. */
export const RUOT: [string, string, string][] = [
  ['#7cc7dd', '#1c5fb0', '#eaf7ff'], ['#9fd8a8', '#1f8a4c', '#f3ffe0'], ['#f2c27a', '#d9641c', '#fff1c9'], ['#c9b3ea', '#6b3fa8', '#ffe3f4'],
  ['#8edbd2', '#0f7f78', '#fff7c2'], ['#f3a7a2', '#c22b2b', '#fff4e6'], ['#cfe08a', '#6f9a1c', '#ffffff'], ['#a9c3f0', '#2f3fa4', '#ffd23f'],
];

const pha = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(k > 0 ? lerp(v, 255, k) : v * (1 + k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** Bi cái của người chơi: cả viên một màu, cánh hoa trắng, nhìn là biết của ai. */
export const biCai = (mau: string): [string, string, string] => [mau, '#fffdf6', pha(mau, 0.45)];

/** Thân bi thủy tinh, bán kính 1, vẽ sẵn ra ảnh rồi xoay khi lăn. */
export function thanBi(c: Ctx, r: number, mau: [string, string, string]) {
  const [kinh, hoa, phu] = mau, rieng = hoa === '#fffdf6';
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); // bi chụp thật; bi của người chơi thì nhuộm theo màu của bạn đó
  const that = hinh(c, hinhBi(rieng ? kinh : hoa), 0, 0, r * 2.08); if (that && rieng) { c.globalCompositeOperation = 'color'; c.globalAlpha = 0.85; c.fillStyle = kinh; c.fillRect(-r, -r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  c.restore(); if (that) return;
  const g = c.createRadialGradient(r * 0.22, r * 0.3, r * 0.08, 0, 0, r);
  g.addColorStop(0, pha(kinh, 0.55)); g.addColorStop(0.55, kinh); g.addColorStop(0.86, pha(kinh, -0.22)); g.addColorStop(1, pha(kinh, -0.5));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.93, 0, TAU); c.clip();
  // Ruột bi: ba cánh hoa xoắn như bi ve ngày xưa
  for (let i = 0; i < 3; i++) {
    c.rotate(TAU / 3);
    for (const [m, d] of [[hoa, 0], [phu, 0.16]] as const) {
      c.fillStyle = m; c.globalAlpha = d ? 0.85 : 0.92; c.beginPath(); c.moveTo(-r * 0.1, -r * 0.05);
      c.bezierCurveTo(r * (0.1 + d), -r * (0.62 - d), r * (0.66 - d), -r * (0.7 - d), r * (0.74 - d), -r * (0.08 + d)); c.bezierCurveTo(r * (0.5 - d * 0.4), -r * (0.36 - d * 0.4), r * 0.24, -r * 0.2, -r * 0.1, -r * 0.05); c.fill();
    }
  }
  c.restore(); c.globalAlpha = 1;
}
/** Viên bi thủy tinh tròn thật, bán kính 1, ruột ba cánh hoa xoắn quanh. */
export function bi3(mau: [string, string, string]) {
  const [kinh, hoa, phu] = mau, W = 192, H = 96, el = document.createElement('canvas'); el.width = W; el.height = H; const c = el.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, pha(kinh, -0.2)); g.addColorStop(0.5, pha(kinh, 0.3)); g.addColorStop(1, pha(kinh, -0.2)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const [m, le, day] of [[hoa, 0, 0.5], [phu, 0.17, 0.2]] as const) { c.fillStyle = m; for (let i = -1; i < 4; i++) { c.beginPath(); for (let k = 0; k <= 20; k++) { const v = k / 20, x = ((i + le) / 3 + v * 0.42 - day * 0.17 * Math.sin(v * Math.PI)) * W; if (k) c.lineTo(x, v * H); else c.moveTo(x, 0); } for (let k = 20; k >= 0; k--) { const v = k / 20; c.lineTo(((i + le) / 3 + v * 0.42 + day * 0.17 * Math.sin(v * Math.PI)) * W, v * H); } c.fill(); } }
  const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; const m = new Mesh(new SphereGeometry(1, 22, 16), new MeshPhongMaterial({ map: t, shininess: 130, specular: '#ffffff', emissive: '#3a2a20' })); m.castShadow = true; return m;
}
/** Lớp bóng loáng đứng yên phía trên thân bi. */
export function bongBi(c: Ctx, r: number) {
  const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r); g.addColorStop(0, 'rgba(30,14,6,0)'); g.addColorStop(1, 'rgba(30,14,6,.34)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.12; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * 0.74, 0.5, 1.25); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.27, r * 0.17, -0.65, 0, TAU); c.fill(); c.beginPath(); c.arc(-r * 0.02, -r * 0.62, r * 0.07, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(28,14,8,.6)'; c.lineWidth = Math.max(0.8, r * 0.05); c.beginPath(); c.arc(0, 0, r - c.lineWidth / 2, 0, TAU); c.stroke();
}
/** Bóng đổ của bi: thủy tinh nên lọt một vệt sáng màu xuống đất. */
export function bongDo(c: Ctx, x: number, y: number, r: number, mau: string) {
  c.fillStyle = 'rgba(58,30,12,.34)'; c.beginPath(); c.ellipse(x + r * 0.34, y + r * 0.5, r * 1.02, r * 0.72, 0.3, 0, TAU); c.fill();
  c.fillStyle = mau; c.globalAlpha *= 0.55; c.beginPath(); c.ellipse(x + r * 0.62, y + r * 0.74, r * 0.42, r * 0.24, 0.5, 0, TAU); c.fill(); c.globalAlpha /= 0.55;
}
export const saoChua = (c: Ctx, x: number, y: number, r: number) => { c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 1.5; c.lineJoin = 'round'; star(c, x, y + r * 0.05, r * 0.52); c.fill(); c.stroke(); };

/** Rãnh vạch bằng que trên đất: mép tối, đáy sáng, bụi đùn hai bên. */
export function ranh(c: Ctx, duong: () => void, day = 7) {
  c.lineJoin = c.lineCap = 'round';
  for (const [m, d, x, y] of [['rgba(255,226,176,.5)', day + 6, 0, 0], ['rgba(84,44,18,.5)', day, 0, 0], ['rgba(246,214,160,.95)', day * 0.45, 0.8, 1.4]] as const) { c.save(); c.translate(x, y); c.strokeStyle = m; c.lineWidth = d; c.beginPath(); duong(); c.stroke(); c.restore(); }
}

/** Hòn đá sần, có cạnh, khác hẳn viên bi tròn bóng. */
export function hoDa(c: Ctx, x: number, y: number, r: number) {
  const g = [1.02, 0.9, 1.06, 0.94, 1.04, 0.88, 1.03, 0.95], p = g.map((k, i) => { const a = (i / 8) * TAU + 0.3 + (x % 1); return [x + Math.cos(a) * r * k * 1.06, y + Math.sin(a) * r * k] as const; });
  c.fillStyle = 'rgba(58,30,12,.34)'; c.beginPath(); c.ellipse(x + r * 0.25, y + r * 0.62, r * 1.12, r * 0.72, 0, 0, TAU); c.fill();
  const duong = () => { c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); };
  c.lineJoin = 'round'; c.fillStyle = '#8d8577'; duong(); c.fill();
  c.save(); c.clip(); c.fillStyle = '#b3aa98'; c.beginPath(); c.moveTo(x - r * 1.2, y - r * 1.2); c.lineTo(x + r * 0.9, y - r * 1.2); c.lineTo(x + r * 0.32, y - r * 0.18); c.lineTo(x - r * 0.42, y + r * 0.12); c.lineTo(x - r * 1.2, y + r * 0.5); c.fill(); c.fillStyle = '#6f685c'; c.beginPath(); c.moveTo(x + r * 0.32, y - r * 0.18); c.lineTo(x + r * 1.3, y); c.lineTo(x + r * 0.6, y + r * 1.2); c.lineTo(x - r * 0.1, y + r * 1.2); c.fill(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.6; duong(); c.stroke();
}

/** Lỗ khoét trong đất, đất đùn quanh miệng. */
export function loDat(c: Ctx, x: number, y: number, r: number) {
  c.fillStyle = '#c48a50'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * TAU, k = r * (1.46 + 0.12 * Math.sin(i * 2.7) + 0.07 * Math.cos(i * 5.1)); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill();
  c.fillStyle = 'rgba(255,226,176,.5)'; c.beginPath(); c.ellipse(x, y + r * 0.24, r * 1.26, r * 1.12, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x, y + r * 0.25, r * 0.15, x, y, r * 1.08); g.addColorStop(0, '#2f1609'); g.addColorStop(0.62, '#4c2811'); g.addColorStop(1, '#8a5528');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.08, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(43,22,10,.6)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, r * 1.08, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.6, k = r * (1.42 + (i % 3) * 0.16); c.fillStyle = i % 2 ? '#9c6433' : '#e0b076'; c.beginPath(); c.arc(x + Math.cos(a) * k, y + Math.sin(a) * k, 1.6 + (i % 3), 0, TAU); c.fill(); }
}

/**
 * Bàn tay búng bi: viên bi ở (x, y), bắn về hướng `goc`. `keo` 0..1 là ngón cái co lại bao nhiêu,
 * `bat` 0..1 là ngón cái đã bật ra tới đâu.
 */
export function tayBung(c: Ctx, x: number, y: number, r: number, goc: number, keo: number, bat: number, da: string, ao: string) {
  const s = r / 15, lui = -4 - keo * 11 + bat * 20;
  c.save(); c.translate(x, y); c.rotate(goc); c.scale(s, s);
  if (Math.cos(goc) < 0) c.scale(1, -1); // bắn sang trái thì lật tay cho thuận mắt
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = 'rgba(112,62,32,.65)'; // da thật: sáng ở trên, đậm dần xuống dưới
  const khoi = (vx: number, vy: number, w: number, h: number, k: number, mau: string) => { const g = c.createLinearGradient(0, vy, 0, vy + h); g.addColorStop(0, pha(mau, 0.18)); g.addColorStop(0.45, mau); g.addColorStop(1, pha(mau, -0.34)); c.fillStyle = g; c.lineWidth = 1; c.beginPath(); c.roundRect(vx, vy, w, h, k); c.fill(); c.stroke(); };
  c.fillStyle = 'rgba(58,30,12,.25)'; c.beginPath(); c.ellipse(-58, 16, 62, 22, 0, 0, TAU); c.fill();
  khoi(-132, -17, 60, 36, 9, ao); khoi(-84, -13, 24, 29, 8, da);
  khoi(-70, -21, 44, 42, 17, da);
  // Ba ngón nắm lại
  c.lineWidth = 1.5; c.beginPath(); for (const k of [-9, 1, 11]) { c.moveTo(-62, k); c.quadraticCurveTo(-54, k + 2.5, -45, k); } c.stroke();
  // Ngón trỏ khum giữ bi
  c.save(); c.translate(-33, 13); c.rotate(-0.12); khoi(-6, -6, 39, 12.5, 6.2, da); c.restore();
  // Ngón cái co rồi bật
  c.save(); c.translate(-46, -8); c.rotate(0.12 - keo * 0.16 + bat * 0.1); khoi(-4, -7, 32 + lui, 13.5, 6.7, da); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.roundRect(18 + lui, -4.6, 7.5, 7, 3.4); c.fill(); c.restore();
  c.restore();
}

/** Mảnh bụi và vệt gió phía sau viên bi chạy nhanh. */
export function vet(c: Ctx, x: number, y: number, vx: number, vy: number, r: number) {
  const v = Math.hypot(vx, vy); if (v < 260) return;
  const k = clamp((v - 260) / 700, 0, 1), dx = vx / v, dy = vy / v; c.lineCap = 'round'; c.strokeStyle = `rgba(255,240,206,${0.5 * k})`; c.lineWidth = r * 0.32;
  c.beginPath(); for (const o of [-0.55, 0, 0.55]) { const L = r * (1.6 + 2.6 * k) * (o ? 0.7 : 1), px = x - dy * o * r - dx * r, py = y + dx * o * r - dy * r; c.moveTo(px, py); c.lineTo(px - dx * L, py - dy * L); } c.stroke();
}
