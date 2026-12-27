// Hình của thẻ "Ủng hộ tác giả": hai bạn nhỏ bỏ ống heo đất ở sân nhà.
import { BI, HOA, INK, kid, type Ctx } from './figures.ts';
import { bunting, hills, paddies } from './que.ts';
import { areca, bamboo, cloud, grass, house, poly, seeded, sky } from './scenery.ts';

const TAU = Math.PI * 2;

/** Trái tim, `s` là bề rộng, (x, y) là tâm. */
function tim(c: Ctx, x: number, y: number, s: number, rot = 0, col = '#d8392b') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 2, s / 2); c.beginPath(); c.moveTo(0, 0.92); c.bezierCurveTo(-1.5, -0.12, -0.8, -1.16, 0, -0.42); c.bezierCurveTo(0.8, -1.16, 1.5, -0.12, 0, 0.92); c.closePath(); c.restore();
  c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s * 0.075); c.lineJoin = 'round'; c.stroke();
}

function xu(c: Ctx, x: number, y: number, r: number, nghieng = 1) {
  c.beginPath(); c.ellipse(x, y, r * nghieng, r, 0, 0, TAU); c.fillStyle = '#f6c343'; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.3, r * 0.2); c.stroke();
  c.beginPath(); c.ellipse(x, y, r * nghieng * 0.58, r * 0.58, 0, 0, TAU); c.strokeStyle = '#a8741a'; c.lineWidth = Math.max(1, r * 0.14); c.stroke();
}

/** Heo đất sơn đỏ, (x, y) là chỗ chân chạm đất, `h` là chiều cao. */
function heo(c: Ctx, x: number, y: number, h: number) {
  const r = h * 0.42, cy = y - h * 0.5, net = Math.max(1.8, h * 0.03), do_ = '#d9472f', dam = '#b5331f';
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = net;
  const khoi = (f: () => void, mau: string) => { c.beginPath(); f(); c.fillStyle = mau; c.fill(); c.strokeStyle = INK; c.lineWidth = net; c.stroke(); };
  c.fillStyle = 'rgba(43,29,21,.25)'; c.beginPath(); c.ellipse(x, y, r * 1.5, h * 0.06, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(x - r * 1.28, cy); c.bezierCurveTo(x - r * 1.7, cy - r * 0.1, x - r * 1.6, cy - r * 0.62, x - r * 1.42, cy - r * 0.36); c.stroke(); // đuôi
  for (const k of [-0.72, -0.3, 0.42, 0.8]) khoi(() => c.roundRect(x + r * k - r * 0.17, cy + r * 0.62, r * 0.34, y - cy - r * 0.62, r * 0.1), k === -0.3 || k === 0.42 ? dam : do_);
  khoi(() => c.ellipse(x, cy, r * 1.32, r, 0, 0, TAU), do_);
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - r * 0.35, cy - r * 0.55, r * 0.62, r * 0.2, -0.2, 0, TAU); c.fill();
  for (const [ox, oy, s] of [[-0.62, 0.12, 0.17], [-0.05, 0.4, 0.13]]) { // hoa vẽ trên mình
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - 0.3; c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(x + ox * r + Math.cos(a) * s * r, cy + oy * r + Math.sin(a) * s * r, s * r * 0.62, 0, TAU); c.fill(); }
    c.fillStyle = '#f6c343'; c.beginPath(); c.arc(x + ox * r, cy + oy * r, s * r * 0.5, 0, TAU); c.fill();
  }
  c.strokeStyle = INK; c.lineWidth = net * 1.7; c.beginPath(); c.moveTo(x - r * 0.42, cy - r * 0.9); c.lineTo(x + r * 0.1, cy - r * 0.95); c.stroke(); // khe bỏ xu
  khoi(() => { c.moveTo(x + r * 0.42, cy - r * 0.78); c.lineTo(x + r * 0.56, cy - r * 1.24); c.lineTo(x + r * 0.92, cy - r * 0.78); c.closePath(); }, dam);
  khoi(() => c.ellipse(x + r * 1.22, cy + r * 0.12, r * 0.26, r * 0.32, 0, 0, TAU), '#f0806a');
  c.fillStyle = INK; for (const d of [-0.08, 0.1]) { c.beginPath(); c.ellipse(x + r * (1.22 + d), cy + r * 0.12, r * 0.045, r * 0.09, 0, 0, TAU); c.fill(); }
  c.lineWidth = net; c.beginPath(); c.arc(x + r * 0.72, cy - r * 0.22, r * 0.13, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); // mắt cười
  c.beginPath(); c.arc(x + r * 0.78, cy + r * 0.3, r * 0.2, 0.25, Math.PI * 0.72); c.stroke();
}

export function heoDat(c: Ctx, w: number, h: number) {
  const rnd = seeded(63), m = Math.min(w, h * 1.9), g = h * 0.6, x = w * 0.5;
  sky(c, w, h, [[0, '#6fbccb'], [0.4, '#cfe6cc'], [0.6, '#fbe0a4']]);
  cloud(c, w * 0.2, h * 0.17, m * 0.26); cloud(c, w * 0.86, h * 0.13, m * 0.22, 'rgba(255,255,255,.6)');
  hills(c, w, g, h * 0.15, '#9cc6a8', rnd); paddies(c, w, g - 1, h * 0.8, rnd);
  bamboo(c, w * 0.66, g + h * 0.08, w * 0.4, h * 0.34, rnd, '#5f9160'); areca(c, w * 0.95, h * 0.72, h * 0.6, 5);
  house(c, w * 0.01, h * 0.72, m * 0.34, { tv: false });
  const gr = c.createLinearGradient(0, h * 0.68, 0, h); gr.addColorStop(0, '#dcae72'); gr.addColorStop(1, '#bd8049');
  c.fillStyle = gr; c.beginPath(); c.moveTo(0, h * 0.74); c.quadraticCurveTo(w * 0.5, h * 0.68, w, h * 0.73); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  for (let i = 0; i < 12; i++) grass(c, rnd() * w, h * (0.74 + rnd() * 0.04), h * 0.05, rnd);
  bunting(c, w * 0.2, h * 0.26, w * 0.95, h * 0.2, h * 0.05);
  // Ghế gỗ kê heo đất
  const gy = h * 0.88, gw = h * 0.36; for (const d of [-1, 1]) poly(c, [x + d * gw * 0.8, gy, x + d * gw * 0.95, h * 0.985, x + d * gw * 0.75, h * 0.985, x + d * gw * 0.62, gy], '#8b4a2f', 2);
  poly(c, [x - gw, gy, x + gw, gy, x + gw, gy + h * 0.045, x - gw, gy + h * 0.045], '#a9633c', 2);
  heo(c, x, gy, Math.min(h * 0.44, w * 0.35));
  xu(c, x - h * 0.05, h * 0.375, h * 0.045, 0.72); xu(c, x - h * 0.1, h * 0.255, h * 0.04);
  tim(c, x + h * 0.17, h * 0.27, h * 0.17, 0.16); tim(c, x + h * 0.4, h * 0.38, h * 0.1, 0.32, '#ee7f74'); tim(c, x - h * 0.33, h * 0.33, h * 0.11, -0.28, '#ee7f74');
  const xa = Math.min(w * 0.36, h * 0.66);
  kid(c, x - xa, h * 0.985, h * 0.4, HOA, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' }); kid(c, x + xa, h * 0.985, h * 0.41, BI, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' });
}
