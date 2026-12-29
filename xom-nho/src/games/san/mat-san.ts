// Mặt đất của sân 3D: đất nện, bãi cỏ, sân gạch; vẽ một lần lên tấm phẳng rồi trải ra.
import { hat } from '../tron-tim-xom/mon.ts';
export type Nen = 'nau' | 'co' | 'gach' | 'chieu' | 'nuoc';
const TAU = Math.PI * 2;

/** Mảnh cỏ lặp lại khắp vùng đất quanh sân. */
export function tamCo() {
  const el = document.createElement('canvas'), n = (el.width = el.height = 512), c = el.getContext('2d')!, r = hat(77); c.fillStyle = '#90b757'; c.fillRect(0, 0, n, n);
  const lap = (x: number, y: number, q: number, ve: (x: number, y: number) => void) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (x + a > -q && x + a < n + q && y + b > -q && y + b < n + q) ve(x + a, y + b); };
  for (let i = 0; i < 46; i++) { const q = 20 + r() * 60, x = r() * n, y = r() * n; c.globalAlpha = 0.22; c.fillStyle = ['#7fa94c', '#a2c566', '#86ae50', '#b3c86e'][i % 4]; lap(x, y, q, (a, b) => { c.beginPath(); c.ellipse(a, b, q, q * 0.7, i, 0, TAU); c.fill(); }); }
  c.lineCap = 'round'; for (let i = 0; i < 900; i++) { const x = r() * n, y = r() * n, l = 4 + r() * 8, g = r() * TAU; c.globalAlpha = 0.55; c.strokeStyle = ['#6f9a48', '#a8cb6c', '#7ba850'][i % 3]; c.lineWidth = 1.6; lap(x, y, 10, (a, b) => { c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(g) * l, b + Math.sin(g) * l); c.stroke(); }); } c.globalAlpha = 1; return el;
}

/** Mặt sân: `px` điểm một mét, mép ngoài `le` mét tan dần vào cỏ. */
export function veSan(c: CanvasRenderingContext2D, w: number, h: number, px: number, kieu: Nen, le: number) {
  const r = hat(kieu.length * 31 + 5), mep = (k: number) => { c.beginPath(); const q = le * px * k, n = 64; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, u = Math.cos(a), v = Math.sin(a), s = 1 / Math.max(Math.abs(u), Math.abs(v)), t = 0.35 + 0.65 * Math.min(1, s - 0.02), l = q * (0.7 + 0.3 * Math.sin(i * 2.4) + 0.2 * Math.sin(i * 5.1)) * 0.6, x = w / 2 + u * s * (w / 2 - l) * (0.94 + 0.06 * t), y = h / 2 + v * s * (h / 2 - l) * (0.94 + 0.06 * t); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); };
  if (kieu === 'gach') {
    const a = le * px * 0.45, g = 0.4 * px; c.save(); c.fillStyle = '#8f5a3c'; c.fillRect(a, a, w - a * 2, h - a * 2); for (let j = 0, y = a; y < h - a; y += g, j++) for (let i = 0, x = a; x < w - a; x += g, i++) { c.fillStyle = ['#c9764f', '#c06c46', '#d08059', '#b9653f'][Math.floor(r() * 4)]; c.fillRect(x + 1.5, y + 1.5, Math.min(g, w - a - x) - 3, Math.min(g, h - a - y) - 3); } c.globalAlpha = 0.16; for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#5d3a22' : '#f3d6b0'; c.beginPath(); c.ellipse(a + r() * (w - a * 2), a + r() * (h - a * 2), px * (0.3 + r()), px * (0.2 + r() * 0.6), r() * 3, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = '#7a4a30'; c.lineWidth = px * 0.07; c.strokeRect(a, a, w - a * 2, h - a * 2); return;
  }
  const co = kieu === 'co', M = co ? ['#9cc360', '#8fb855', '#aace6e', '#84ad4e'] : ['#d2a470', '#c99a65', '#dcb07d', '#c08f5a'];
  if (!co) for (const [k, al] of [[0.2, 0.45], [0.6, 0.6], [1, 1]] as const) { c.globalAlpha = al; c.fillStyle = k < 1 ? '#c7a566' : '#cfa06b'; mep(k); c.fill(); }
  c.save(); mep(co ? 1.7 : 1); c.clip(); for (let i = 0; i < 90; i++) { c.globalAlpha = co ? 0.09 : 0.2; c.fillStyle = M[i % 4]; c.beginPath(); c.ellipse(r() * w, r() * h, px * (0.25 + r() * 0.9), px * (0.15 + r() * 0.5), r() * 3, 0, TAU); c.fill(); }
  if (co) { c.lineCap = 'round'; for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, l = px * (0.04 + r() * 0.07), g = r() * TAU; c.globalAlpha = 0.6; c.strokeStyle = ['#76a44a', '#b4d47a', '#6d9a44'][i % 3]; c.lineWidth = px * 0.014; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(g) * l, y + Math.sin(g) * l); c.stroke(); } }
  else { for (let i = 0; i < 420; i++) { c.globalAlpha = 0.5; c.fillStyle = i % 3 ? '#b5824f' : '#ecc998'; c.beginPath(); c.ellipse(r() * w, r() * h, px * (0.008 + r() * 0.02), px * (0.006 + r() * 0.014), 0, 0, TAU); c.fill(); } c.strokeStyle = '#a97545'; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.28; c.lineWidth = px * 0.012; let x = r() * w, y = r() * h, g = r() * TAU; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { g += (r() - 0.5) * 1.3; x += Math.cos(g) * px * 0.16; y += Math.sin(g) * px * 0.16; c.lineTo(x, y); } c.stroke(); } }
  c.restore(); c.globalAlpha = 1;
}
