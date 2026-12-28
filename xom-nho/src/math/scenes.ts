// Cảnh vẽ cho sáu chủ đề toán. Nền vẽ một lần, phần động vẽ mỗi khung hình.
import { giengNuoc, sanDinh } from '../art/banners.ts';
import { BI, FRIENDS, HOA, INK, TEO, chicken, kid, type Ctx, type KidPose } from '../art/figures.ts';
import { bambooBridge, bed, bucket, buffalo, dog, duck, haystack, hills, paddies, starsky, well } from '../art/que.ts';
import { areca, bamboo, cloud, grass, house, jar, poly, seeded, sky } from '../art/scenery.ts';
import { keu } from '../am/vat.ts';
import type { Look } from '../engine/quiz.ts';
import { cho, huyHieu, nay } from './cham.ts';
import type { BanhPic, Beast, CauPic, ChoPic, DanPic, GauPic, GioPic } from './topics.ts';

const TAU = Math.PI * 2;
export interface Scene { back(c: Ctx, w: number, h: number): void; draw(c: Ctx, w: number, h: number, pic: never, k: Look): void }
const pose = (k: Look, p: Partial<KidPose> = {}): KidPose => ({ view: 'front', stride: 0, running: false, arm: 0.2, mood: k.mood === 'dung' ? 'cuoi' : k.mood === 'sai' ? 'lo' : 'vui', blink: k.t % 3.1 < 0.12, ...p });
const hop = (k: Look, h: number) => (k.mood === 'dung' ? Math.abs(Math.sin(Math.min(k.since, 0.7) * 9)) * h : 0);
/** Tiến độ tăng mượt sau mỗi câu đúng. */
const eased = (k: Look) => { const last = k.mood === 'dung' ? Math.min(1, k.since / 0.6) : 1; return Math.max(0, k.done - 1 + last * last * (3 - 2 * last)) / k.count; };
const label = (c: Ctx, t: string, x: number, y: number, size: number, col = INK, bold = true) => { c.font = `${bold ? '400' : '700'} ${size}px ${bold ? 'Bungee' : '"Be Vietnam Pro"'}, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); };

/** Quả cau để đếm, xếp hàng năm. */
function nuts(c: Ctx, x: number, y: number, n: number, s: number, gone = 0) {
  for (let i = 0; i < n; i++) {
    const px = x + (i % 5) * s * 1.18, py = y + Math.floor(i / 5) * s * 1.25, off = i >= n - gone;
    c.globalAlpha = off ? 0.38 : 1; c.fillStyle = '#6fa843'; c.strokeStyle = INK; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(px, py, s * 0.42, s * 0.52, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#e8b93f'; c.beginPath(); c.ellipse(px, py - s * 0.42, s * 0.2, s * 0.13, 0, 0, TAU); c.fill(); c.stroke();
    c.globalAlpha = 1;
    if (off) { c.strokeStyle = '#c23a24'; c.lineWidth = 3; c.beginPath(); c.moveTo(px - s * 0.4, py + s * 0.4); c.lineTo(px + s * 0.4, py - s * 0.4); c.stroke(); }
  }
}

const keoGau: Scene = {
  back(c, w, h) { giengNuoc(c, w, h, true); jar(c, w * 0.9, h * 0.94, h * 0.3); },
  draw(c, w, h, pic: GauPic, k) {
    const x = w * 0.56, y = h * 0.95, s = h * 0.44, top = y - s * 0.34, beam = h * (pic.dots ? 0.43 : 0.2), p = eased(k), slip = k.mood === 'sai' ? Math.max(0, Math.sin(Math.min(1, k.since) * Math.PI)) * h * 0.07 : 0;
    const by = top + s * 0.1 - p * (top - beam - h * 0.17) + slip;
    for (const o of [-0.62, 0.62]) poly(c, [x + s * o - 5, y + 4, x + s * o * 0.86 - 4, beam, x + s * o * 0.86 + 4, beam, x + s * o + 5, y + 4], '#a97b3c', 2);
    well(c, x, y, s);
    const rope = '#e8d9a8';
    c.save(); c.beginPath(); c.rect(0, 0, w, top + s * 0.12); c.clip();
    c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x, beam); c.lineTo(x, by - h * 0.12); c.stroke(); c.strokeStyle = rope; c.lineWidth = 2.2; c.stroke();
    bucket(c, x, by, h * 0.14); c.restore();
    poly(c, [x - s * 0.66, beam - 5, x + s * 0.66, beam - 5, x + s * 0.66, beam + 5, x - s * 0.66, beam + 5], '#8b5a2e', 2);
    c.fillStyle = '#c98f2f'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, beam + 4, h * 0.045, 0, TAU); c.fill(); c.stroke();
    const kx = w * 0.2, ky = h * 0.97 - hop(k, h * 0.05), kh = h * 0.42;
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - h * 0.04, beam + 2); c.lineTo(kx + kh * 0.2, ky - kh * 0.72); c.stroke(); c.strokeStyle = rope; c.lineWidth = 2; c.stroke();
    kid(c, kx, ky, kh, BI, pose(k, { arm: 0.7 + Math.sin(k.t * 3) * 0.08 }));
    if (pic.dots) {
      const [a, b, op] = pic.dots, sz = Math.min(h * 0.078, w * 0.045), y0 = h * 0.265;
      c.fillStyle = 'rgba(255,253,246,.93)'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(w * 0.03, h * 0.2, w * (op === '+' ? 0.94 : 0.36), h * 0.225, 10); c.fill(); c.stroke();
      if (op === '+') { nuts(c, w * 0.1, y0, a, sz); nuts(c, w * 0.67, y0, b, sz); label(c, '+', w * 0.49, h * 0.32, sz * 2.4, '#c23a24'); } else nuts(c, w * 0.1, y0, a, sz, b);
    }
  },
};

const demDan: Scene = {
  back(c, w, h) {
    const rnd = seeded(12);
    sky(c, w, h, [[0, '#62b3c6'], [0.3, '#cfe5c4']]); cloud(c, w * 0.75, h * 0.14, w * 0.3); hills(c, w, h * 0.34, h * 0.12, '#9cc6a8', rnd);
    bamboo(c, w * 0.55, h * 0.35, w * 0.5, h * 0.12, rnd, '#5f9160'); paddies(c, w, h * 0.33, h * 0.5, rnd);
    c.fillStyle = '#93b85a'; c.fillRect(0, h * 0.48, w, h);
    haystack(c, w * 0.9, h * 0.54, h * 0.24, rnd);
    for (let i = 0; i < 26; i++) grass(c, rnd() * w, h * (0.52 + rnd() * 0.48), h * 0.045, rnd);
  },
  draw(c, w, h, pic: DanPic, k) {
    const all: Beast[] = pic.herd.flatMap(([b, n]) => Array.from({ length: n }, () => b)), big = all.some((b) => b === 'trau' || b === 'cho');
    const per = big ? 4 : 5, rows = Math.ceil(all.length / per), sx = w / (per + 0.7), sy = Math.min(h * 0.2, (h * 0.5) / rows), j = hop(k, h * 0.04);
    all.forEach((b, i) => {
      const id = `v${i}`, r = Math.floor(i / per), x = sx * ((i % per) + 0.78 + (r % 2) * 0.12), y0 = h * (rows > 2 ? 0.6 : 0.68) + r * sy * 1.02, hh = Math.min(sy * 1.05, sx * 0.82), y = y0 - j * ((i % 2) + 1) * 0.5 - nay(id, hh * 0.2);
      c.fillStyle = 'rgba(40,60,20,.22)'; c.beginPath(); c.ellipse(x, y + 1, hh * 0.45, hh * 0.1, 0, 0, TAU); c.fill();
      if (b === 'vit') duck(c, x, y, hh * 0.84, 1, k.t + i, '#fffaf0', false); else if (b === 'ga') chicken(c, x, y, hh, 1, Math.floor(k.t * 2 + i) * 0.13, false, true); else if (b === 'trau') buffalo(c, x, y, hh * 0.86, 1, k.t + i); else dog(c, x, y, hh * 0.9, 1, k.t + i, i % 2 ? '#d99b52' : '#8a6a4c');
      cho(c, id, x, y0 - hh * 0.4, Math.min(hh * 0.55, sx * 0.5), { dem: true, keu: () => keu(b === 'ga' ? 'gamai' : b, { to: 0.8, dai: 1.2 }) }); huyHieu(c, id, x, y - hh * 0.95, hh * 0.17);
    });
  },
};

const DRAW: Record<string, (c: Ctx, s: number) => void> = {
  'Bó rau': (c, s) => { for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * 0.2); c.fillStyle = i % 2 ? '#4b8a3c' : '#69a449'; c.beginPath(); c.ellipse(0, -s * 0.38, s * 0.13, s * 0.4, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } poly(c, [-s * 0.16, -s * 0.04, s * 0.16, -s * 0.04, s * 0.13, s * 0.3, -s * 0.13, s * 0.3], '#cfe0a4', 2); poly(c, [-s * 0.18, -s * 0.04, s * 0.18, -s * 0.04, s * 0.18, s * 0.06, -s * 0.18, s * 0.06], '#c98f2f', 1.6); },
  'Trứng gà': (c, s) => { c.fillStyle = '#f0cfa4'; for (const [x, y] of [[-0.24, 0.1], [0.24, 0.1], [0, -0.08]]) { c.beginPath(); c.ellipse(x * s, y * s, s * 0.2, s * 0.26, 0, 0, TAU); c.fill(); c.stroke(); } poly(c, [-s * 0.55, s * 0.12, s * 0.55, s * 0.12, s * 0.36, s * 0.42, -s * 0.36, s * 0.42], '#c39544', 2); },
  'Bắp ngô': (c, s) => { c.save(); c.rotate(0.5); c.fillStyle = '#f6c343'; c.beginPath(); c.ellipse(0, -s * 0.08, s * 0.2, s * 0.46, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#69a449'; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(0, s * 0.46); c.quadraticCurveTo(o * s * 0.42, s * 0.2, o * s * 0.24, -s * 0.24); c.quadraticCurveTo(o * s * 0.1, s * 0.14, 0, s * 0.46); c.fill(); c.stroke(); } c.restore(); },
  'Bánh giò': (c, s) => { poly(c, [0, -s * 0.44, s * 0.46, s * 0.36, -s * 0.46, s * 0.36], '#3d7a3e', 2.2); poly(c, [0, -s * 0.44, s * 0.12, s * 0.36, -s * 0.46, s * 0.36], '#5b9843', 1.6); },
  'Cây mía': (c, s) => { c.save(); c.rotate(0.6); for (const o of [-0.12, 0.12]) { poly(c, [o * s - s * 0.08, -s * 0.5, o * s + s * 0.08, -s * 0.5, o * s + s * 0.08, s * 0.5, o * s - s * 0.08, s * 0.5], '#8a5a86', 2); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(o * s - s * 0.08, i * s * 0.25); c.lineTo(o * s + s * 0.08, i * s * 0.25); c.stroke(); } } c.restore(); },
  'Tò he': (c, s) => { poly(c, [-s * 0.03, 0, s * 0.03, 0, s * 0.03, s * 0.5, -s * 0.03, s * 0.5], '#d9b061', 1.6); c.fillStyle = '#c23a24'; c.beginPath(); c.arc(0, -s * 0.02, s * 0.24, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#f6c343'; c.beginPath(); c.arc(0, -s * 0.32, s * 0.17, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1f6f66'; for (const o of [-1, 1]) { c.beginPath(); c.ellipse(o * s * 0.28, -s * 0.04, s * 0.13, s * 0.07, o * 0.5, 0, TAU); c.fill(); c.stroke(); } },
  'Nải chuối': (c, s) => { for (let i = -2; i <= 2; i++) { c.save(); c.translate(i * s * 0.17, 0); c.rotate(i * 0.16); c.fillStyle = '#f2c832'; c.beginPath(); c.moveTo(-s * 0.08, -s * 0.34); c.quadraticCurveTo(-s * 0.2, s * 0.1, -s * 0.02, s * 0.38); c.quadraticCurveTo(s * 0.14, s * 0.1, s * 0.08, -s * 0.34); c.closePath(); c.fill(); c.stroke(); c.restore(); } poly(c, [-s * 0.4, -s * 0.42, s * 0.4, -s * 0.42, s * 0.34, -s * 0.28, -s * 0.34, -s * 0.28], '#7f8f3a', 2); },
  'Bánh đa': (c, s) => { c.fillStyle = '#e6c58c'; c.beginPath(); c.ellipse(0, 0, s * 0.46, s * 0.42, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * s * 0.09 * Math.sqrt(i + 1), Math.sin(i * 2.4) * s * 0.08 * Math.sqrt(i + 1), s * 0.02, 0, TAU); c.fill(); } },
  'Quả bưởi': (c, s) => { c.fillStyle = '#a9c04a'; c.beginPath(); c.arc(0, s * 0.04, s * 0.38, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3d7a3e'; c.beginPath(); c.ellipse(s * 0.14, -s * 0.38, s * 0.2, s * 0.08, -0.4, 0, TAU); c.fill(); c.stroke(); },
  'Cái nón': (c, s) => { c.fillStyle = '#ecd9a0'; c.beginPath(); c.moveTo(-s * 0.52, s * 0.2); c.lineTo(0, -s * 0.4); c.lineTo(s * 0.52, s * 0.2); c.quadraticCurveTo(0, s * 0.42, -s * 0.52, s * 0.2); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 1; for (const q of [0.33, 0.66]) { c.beginPath(); c.moveTo(-s * 0.52 * q, -s * 0.4 + s * 0.6 * q); c.quadraticCurveTo(0, -s * 0.4 + s * 0.82 * q, s * 0.52 * q, -s * 0.4 + s * 0.6 * q); c.stroke(); } },
  'Con cá': (c, s) => { c.fillStyle = '#7fa7b5'; c.beginPath(); c.moveTo(-s * 0.5, 0); c.quadraticCurveTo(-s * 0.1, -s * 0.36, s * 0.26, 0); c.lineTo(s * 0.52, -s * 0.22); c.lineTo(s * 0.46, 0); c.lineTo(s * 0.52, s * 0.22); c.lineTo(s * 0.26, 0); c.quadraticCurveTo(-s * 0.1, s * 0.36, -s * 0.5, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-s * 0.32, -s * 0.04, s * 0.035, 0, TAU); c.fill(); },
  'Quạt nan': (c, s) => { poly(c, [-s * 0.05, 0, s * 0.05, 0, s * 0.05, s * 0.5, -s * 0.05, s * 0.5], '#a97b3c', 2); poly(c, [-s * 0.34, -s * 0.44, s * 0.34, -s * 0.44, s * 0.26, s * 0.14, -s * 0.26, s * 0.14], '#e0c07a', 2); c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * s * 0.12, -s * 0.44); c.lineTo(i * s * 0.09, s * 0.14); c.stroke(); } },
};

const diCho: Scene = {
  back(c, w, h) {
    sanDinh(c, w, h, true);
    // Sạp tre dưới mái lá
    const x1 = w * 0.06, x2 = w * 0.94, y = h * 0.86;
    for (const x of [x1 + 8, x2 - 8]) poly(c, [x - 4, h, x - 4, h * 0.26, x + 4, h * 0.26, x + 4, h], '#a97b3c', 2);
    poly(c, [x1 - w * 0.05, h * 0.36, x1 + w * 0.05, h * 0.2, x2 - w * 0.05, h * 0.2, x2 + w * 0.05, h * 0.36], '#c79a4b', 2.2);
    c.strokeStyle = 'rgba(96,60,16,.5)'; c.lineWidth = 1.4; for (let i = 0; i < 34; i++) { const x = x1 - w * 0.03 + (i / 33) * (x2 - x1 + w * 0.06); c.beginPath(); c.moveTo(w / 2 + (x - w / 2) * 0.9, h * 0.21); c.lineTo(x, h * 0.355); c.stroke(); }
    poly(c, [x1, y - h * 0.09, x2, y - h * 0.09, x2 + 8, y, x1 - 8, y], '#e0bd6e', 2.2); poly(c, [x1 - 8, y, x2 + 8, y, x2 + 8, h + 4, x1 - 8, h + 4], '#1f6f66', 2.2);
    c.fillStyle = '#f6c343'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x1 + ((i + 0.5) * (x2 - x1)) / 9, h, h * 0.045, Math.PI, 0); c.fill(); }
  },
  draw(c, w, h, pic: ChoPic, k) {
    const n = pic.goods.length, s = Math.min(h * 0.21, w * 0.19);
    const buyer = 0.88;
    kid(c, w * buyer, h * 0.84 - hop(k, h * 0.04), h * 0.42, HOA, pose(k, { arm: pic.pay ? 0.5 : 0.1 }));
    pic.goods.forEach((g, i) => {
      const x = w * (n === 1 ? 0.42 : 0.24 + i * 0.36), y = h * 0.66;
      c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2; DRAW[g.ten]?.(c, s); c.restore();
      const t = `${g.gia}.000đ`; c.font = `700 ${h * 0.056}px "Be Vietnam Pro", sans-serif`; const tw = c.measureText(t).width + 14, ty = h * 0.86;
      poly(c, [x - tw / 2, ty - h * 0.045, x + tw / 2, ty - h * 0.045, x + tw / 2, ty + h * 0.045, x - tw / 2, ty + h * 0.045], '#fffdf6', 2);
      label(c, t, x, ty + 1, h * 0.056, INK, false);
      if (g.sl > 1) { c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.beginPath(); c.arc(x + s * 0.62, y - s * 0.5, h * 0.062, 0, TAU); c.fill(); c.stroke(); label(c, `×${g.sl}`, x + s * 0.62, y - s * 0.5 + 1, h * 0.05, '#fff'); }
    });
    if (pic.pay) { const x = w * 0.76, y = h * 0.52 + Math.sin(k.t * 3) * 2; poly(c, [x - w * 0.085, y - h * 0.05, x + w * 0.085, y - h * 0.05, x + w * 0.085, y + h * 0.05, x - w * 0.085, y + h * 0.05], '#9fd3c0', 2); label(c, `${pic.pay}.000`, x, y + 1, h * 0.046, '#12443e', false); }
  },
};

const cauTre: Scene = {
  back(c, w, h) {
    const rnd = seeded(31);
    sky(c, w, h, [[0, '#6fbccb'], [0.45, '#d5ead0']]); cloud(c, w * 0.28, h * 0.16, w * 0.3); hills(c, w, h * 0.42, h * 0.16, '#9cc6a8', rnd); bamboo(c, -8, h * 0.44, w + 16, h * 0.16, rnd, '#6fa06a');
    const g = c.createLinearGradient(0, h * 0.42, 0, h); g.addColorStop(0, '#a7d8d4'); g.addColorStop(1, '#4b949b'); c.fillStyle = g; c.fillRect(0, h * 0.42, w, h);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { const x = rnd() * w, y = h * (0.5 + rnd() * 0.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 + rnd() * 26, y); c.stroke(); }
    for (const [a, b, d] of [[0, w * 0.13, 1], [w, w * 0.87, -1]]) { c.fillStyle = '#7ea44c'; c.beginPath(); c.moveTo(a, h * 0.52); c.quadraticCurveTo(b, h * 0.52, b, h * 0.7); c.lineTo(b - d * w * 0.05, h); c.lineTo(a, h); c.fill(); c.strokeStyle = 'rgba(43,29,21,.4)'; c.stroke(); }
    areca(c, w * 0.95, h * 0.58, h * 0.4, -5); house(c, -w * 0.12, h * 0.54, w * 0.24, { tv: false });
    bambooBridge(c, w * 0.08, w * 0.92, h * 0.68, h * 0.17, 7);
    duck(c, w * 0.42, h * 0.95, h * 0.08, 1); duck(c, w * 0.54, h * 0.97, h * 0.08, 1, 0, '#f2dc8c');
  },
  draw(c, w, h, pic: CauPic, k) {
    const p = eased(k), x = w * (0.12 + p * 0.76), y = h * 0.68 + Math.sin(p * Math.PI) * h * 0.04, wob = k.mood === 'sai' ? Math.sin(k.since * 22) * Math.max(0, 1 - k.since) * 0.2 : Math.sin(k.t * 2) * 0.015, run = k.mood === 'dung' && k.since < 0.6;
    c.save(); c.translate(x, y); c.rotate(wob); kid(c, 0, 0, h * 0.34, BI, pose(k, { running: run, stride: k.t * 14, arm: 0.5 })); c.restore();
    kid(c, w * 0.94, h * 0.7 - hop(k, h * 0.03), h * 0.28, HOA, pose(k, { arm: 0.7 }));
    // Các tấm ván ghi số
    const n = pic.nums.length, bw = Math.min(w * 0.16, (w * 0.86) / n), y0 = h * 0.3;
    pic.nums.forEach((v, i) => {
      const cx = w / 2 + (i - (n - 1) / 2) * bw * 1.08, miss = v === null, bob = miss ? Math.sin(k.t * 4) * 2 : 0;
      poly(c, [cx - bw * 0.46, y0 - h * 0.07 + bob, cx + bw * 0.46, y0 - h * 0.07 + bob, cx + bw * 0.46, y0 + h * 0.07 + bob, cx - bw * 0.46, y0 + h * 0.07 + bob], miss ? '#f6c343' : '#e7c786', 2.4);
      const t = miss ? '?' : String(v); label(c, t, cx, y0 + 1 + bob, Math.min(h * 0.085, (bw * 1.15) / Math.max(2, t.length)), miss ? '#c23a24' : INK);
    });
  },
};

/** Bánh chưng nhìn từ trên, có lạt buộc. */
export function cake(c: Ctx, x: number, y: number, s: number) {
  poly(c, [x - s / 2, y - s / 2, x + s / 2, y - s / 2, x + s / 2, y + s / 2, x - s / 2, y + s / 2], '#3d7a3e', 2);
  c.fillStyle = 'rgba(160,205,110,.35)'; c.fillRect(x - s / 2 + 2, y - s / 2 + 2, s - 4, s * 0.3);
  c.strokeStyle = '#f0dfa0'; c.lineWidth = Math.max(1.4, s * 0.06); c.beginPath(); for (const o of [-0.17, 0.17]) { c.moveTo(x + s * o, y - s / 2); c.lineTo(x + s * o, y + s / 2); c.moveTo(x - s / 2, y + s * o); c.lineTo(x + s / 2, y + s * o); } c.stroke();
}

const chiaBanh: Scene = {
  back(c, w, h) {
    const rnd = seeded(66);
    sky(c, w, h, [[0, '#17304a'], [0.55, '#35546d']]); starsky(c, w, h * 0.35, rnd, 40); bamboo(c, -8, h * 0.52, w + 16, h * 0.2, rnd, '#1d4746');
    house(c, w * 0.08, h * 0.56, w * 0.5, { lit: true, tv: false }); c.fillStyle = '#6a4a36'; c.fillRect(0, h * 0.55, w, h);
    // Nồi bánh chưng trên bếp củi
    const x = w * 0.82, y = h * 0.66, g = c.createRadialGradient(x, y, 4, x, y, w * 0.3); g.addColorStop(0, 'rgba(255,170,70,.75)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(w * 0.45, h * 0.3, w * 0.6, h * 0.6);
    c.fillStyle = '#ff9d2e'; for (const o of [-0.07, -0.02, 0.03, 0.07]) { c.beginPath(); c.moveTo(x + w * o - 9, y); c.quadraticCurveTo(x + w * o, y - h * 0.16, x + w * o + 9, y); c.fill(); }
    poly(c, [x - w * 0.11, y - h * 0.08, x - w * 0.12, y - h * 0.28, x + w * 0.12, y - h * 0.28, x + w * 0.11, y - h * 0.08], '#3a3a40', 2.2); poly(c, [x - w * 0.13, y - h * 0.28, x + w * 0.13, y - h * 0.28, x + w * 0.1, y - h * 0.33, x - w * 0.1, y - h * 0.33], '#55555d', 2);
    bed(c, w * 0.46, h * 0.88, w * 0.78);
  },
  draw(c, w, h, pic: BanhPic, k) {
    const j = hop(k, h * 0.04), kids = pic.kids ?? 3, looks = [BI, HOA, TEO, FRIENDS[2], FRIENDS[3]];
    for (let i = 0; i < kids; i++) kid(c, w * (0.46 + (i - (kids - 1) / 2) * 0.155), h * 0.81 - (i % 2 ? j : j * 0.6), h * 0.36, looks[i], pose(k, { arm: i % 2 ? 0.1 : 0.4 }));
    if (pic.part) {
      const [t, d] = pic.part, s = h * 0.34, x = w * 0.46, y = h * 0.8; cake(c, x, y, s);
      c.save(); c.globalAlpha = 0.86; for (let i = 0; i < d; i++) { c.fillStyle = i < t ? 'rgba(246,195,67,.82)' : 'rgba(30,20,14,.5)'; c.fillRect(x - s / 2 + (s * i) / d, y - s / 2, s / d, s); } c.restore();
      c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); for (let i = 1; i < d; i++) { c.moveTo(x - s / 2 + (s * i) / d, y - s / 2); c.lineTo(x - s / 2 + (s * i) / d, y + s / 2); } c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.4; c.strokeRect(x - s / 2, y - s / 2, s, s);
      return;
    }
    const n = pic.cakes ?? 4, per = Math.min(8, n), s = Math.min(h * 0.105, (w * 0.68) / per / 1.15);
    for (let i = 0; i < n; i++) cake(c, w * 0.46 + ((i % per) - (Math.min(per, n - Math.floor(i / per) * per) - 1) / 2) * s * 1.14, h * 0.83 + Math.floor(i / per) * s * 0.92, s);
  },
};

const gaGay: Scene = {
  back(c, w, h) {
    const rnd = seeded(77);
    sky(c, w, h, [[0, '#6f8fb8'], [0.35, '#f2b98a'], [0.6, '#fbe0a8']]); c.fillStyle = '#ffdf8a'; c.beginPath(); c.arc(w * 0.16, h * 0.52, h * 0.13, 0, TAU); c.fill();
    hills(c, w, h * 0.6, h * 0.14, '#a78f7c', rnd); bamboo(c, -8, h * 0.61, w * 0.6, h * 0.18, rnd, '#6d7f58'); paddies(c, w, h * 0.59, h * 0.78, rnd);
    c.fillStyle = '#c99460'; c.fillRect(0, h * 0.77, w, h);
    haystack(c, w * 0.2, h * 0.9, h * 0.42, rnd);
    poly(c, [w * 0.44, h * 0.1, w * 1.05, h * 0.1, w * 1.05, h * 0.97, w * 0.44, h * 0.97], '#efc250', 2.6); c.fillStyle = 'rgba(122,72,24,.28)'; c.fillRect(w * 0.44, h * 0.86, w * 0.7, h * 0.11);
    poly(c, [w * 0.38, h * 0.13, w * 0.46, -4, w * 1.05, -4, w * 1.05, h * 0.13], '#b5482f', 2.4);
  },
  draw(c, w, h, pic: GioPic, k) {
    const x = w * 0.73, y = h * 0.52, r = Math.min(h * 0.33, w * 0.235);
    c.fillStyle = 'rgba(43,29,21,.25)'; c.beginPath(); c.arc(x + 4, y + 6, r * 1.08, 0, TAU); c.fill();
    c.fillStyle = '#8b4a2f'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r * 1.09, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(x, y, r * 0.95, 0, TAU); c.fill(); c.stroke();
    for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60, q = i % 5 ? 0.9 : 0.86; c.lineWidth = i % 5 ? 1 : 2.4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); c.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); c.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = (i * TAU) / 12 - Math.PI / 2; label(c, String(i), x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 + 1, r * 0.17); }
    const hand = (a: number, len: number, lw: number, col: string) => { c.lineCap = 'round'; for (const [q, m] of [[INK, lw + 3], [col, lw]] as const) { c.strokeStyle = q; c.lineWidth = m; c.beginPath(); c.moveTo(x - Math.cos(a) * r * 0.1, y - Math.sin(a) * r * 0.1); c.lineTo(x + Math.cos(a) * r * len, y + Math.sin(a) * r * len); c.stroke(); } };
    hand(((pic.h % 12) + pic.m / 60) * (TAU / 12) - Math.PI / 2, 0.4, r * 0.075, '#c23a24'); hand(pic.m * (TAU / 60) - Math.PI / 2, 0.66, r * 0.05, '#1f6f66');
    c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * 0.055, 0, TAU); c.fill();
    const crow = k.mood === 'dung' || k.t % 5 < 0.9;
    chicken(c, w * 0.2, h * 0.52 - (crow ? Math.abs(Math.sin(k.t * 9)) * 4 : 0), h * 0.32, 1, crow ? k.t : 0, k.mood === 'dung');
    if (crow) label(c, 'Ò ó o!', w * 0.25, h * 0.24, h * 0.06, '#c23a24');
    cho(c, 'ga', w * 0.2, h * 0.4, h * 0.17, { keu: () => keu('gagay', { to: 0.85 }) });
  },
};

export const SCENES: Record<string, Scene> = { 'keo-gau': keoGau, 'dem-dan': demDan, 'di-cho': diCho, 'cau-tre': cauTre, 'chia-banh': chiaBanh, 'ga-gay': gaGay };
