// Phong cảnh xóm nhỏ. Chỉ vẽ một lần vào canvas nền, nên có thể vẽ kỹ mà không làm game chậm.
import { INK, type Ctx } from './figures.ts';

const TAU = Math.PI * 2;

/** Số ngẫu nhiên có hạt giống: cảnh vẽ lại lúc xoay máy vẫn giống hệt. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function poly(c: Ctx, pts: number[], fill: string, line = 0) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); }
}

export function sky(c: Ctx, w: number, h: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

export function cloud(c: Ctx, x: number, y: number, w: number, col = 'rgba(255,255,255,.75)') {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w * 0.5, w * 0.1, 0, 0, TAU);
  c.ellipse(x - w * 0.14, y - w * 0.07, w * 0.2, w * 0.12, 0, 0, TAU);
  c.ellipse(x + w * 0.13, y - w * 0.09, w * 0.22, w * 0.14, 0, 0, TAU);
  c.fill();
}

/** Cây cau: thân mảnh có đốt, tán lá xòe. */
export function areca(c: Ctx, x: number, y: number, h: number, lean = 0) {
  const tx = x + lean, ty = y - h, lw = Math.max(3, h * 0.035);
  c.lineCap = 'round';
  for (const [col, w] of [[INK, lw + 3], ['#a78d6c', lw]] as const) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.2, y - h * 0.5, tx, ty); c.stroke();
  }
  c.strokeStyle = 'rgba(43,29,21,.4)'; c.lineWidth = 1.2;
  for (let i = 1; i < 9; i++) {
    const k = i / 9, px = x + lean * k * k, py = y - h * k;
    c.beginPath(); c.moveTo(px - lw / 2, py); c.lineTo(px + lw / 2, py); c.stroke();
  }
  const r = h * 0.3;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + (i * Math.PI) / 8;
    const ex = tx + Math.cos(a) * r, ey = ty + Math.sin(a) * r * 0.62 + r * 0.2;
    c.beginPath();
    c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * r * 0.6, ty + Math.sin(a) * r - r * 0.18, ex, ey + r * 0.12);
    c.quadraticCurveTo(tx + Math.cos(a) * r * 0.5, ty + Math.sin(a) * r * 0.6 + r * 0.06, tx, ty);
    c.fillStyle = i % 2 ? '#3d7a3e' : '#2c6236';
    c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
  }
}

export function banana(c: Ctx, x: number, y: number, h: number) {
  c.lineJoin = 'round';
  poly(c, [x - h * 0.05, y, x - h * 0.03, y - h * 0.55, x + h * 0.03, y - h * 0.55, x + h * 0.05, y], '#9db66a', 1.6);
  const leaf = (a: number, len: number, col: string) => {
    c.save();
    c.translate(x, y - h * 0.52);
    c.rotate(a);
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.5, -len * 0.24, len, 0);
    c.quadraticCurveTo(len * 0.5, len * 0.2, 0, 0);
    c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.94, 0); c.strokeStyle = 'rgba(240,245,200,.7)'; c.lineWidth = 1.4; c.stroke();
    c.restore();
  };
  leaf(-2.75, h * 0.5, '#4b8a3c'); leaf(-0.4, h * 0.52, '#4b8a3c');
  leaf(-2.2, h * 0.56, '#69a449'); leaf(-0.95, h * 0.56, '#5b9843'); leaf(-1.55, h * 0.5, '#7cb552');
}

/** Lũy tre xa xa làm phông. */
export function bamboo(c: Ctx, x: number, y: number, w: number, h: number, rnd: () => number, col = '#4d8154') {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y);
  const n = Math.max(4, Math.round(w / (h * 0.32)));
  for (let i = 0; i <= n; i++) {
    const px = x + (w * i) / n;
    c.quadraticCurveTo(px - (w / n) * 0.5, y - h * (0.75 + rnd() * 0.5), px, y - h * (0.4 + rnd() * 0.25));
  }
  c.lineTo(x + w, y);
  c.closePath();
  c.fill();
}

/** Nhà ngói ba gian tường vôi vàng, cửa xanh ve. (x, y) là góc trái chân tường. */
export function house(c: Ctx, x: number, y: number, w: number, opt: { tv?: boolean; lit?: boolean } = {}) {
  const wall = w * 0.34, roof = w * 0.27, eave = w * 0.07;
  const lit = opt.lit;
  poly(c, [x, y, x, y - wall, x + w, y - wall, x + w, y], lit ? '#b98a3f' : '#efc250', 2);
  c.fillStyle = 'rgba(122,72,24,.28)'; c.fillRect(x + 1, y - wall * 0.16, w - 2, wall * 0.16);
  c.fillStyle = 'rgba(43,29,21,.2)'; c.fillRect(x + 1, y - wall, w - 2, wall * 0.13);

  const door = (dx: number, dw: number, dh: number) => {
    const L = x + dx * w, W = dw * w, H = dh * wall;
    poly(c, [L, y, L, y - H, L + W, y - H, L + W, y], lit ? '#ffd873' : '#3d2a1e', 1.6);
    const leaf = W * 0.42;
    for (const lx of [L - leaf * 0.35, L + W - leaf * 0.65]) {
      poly(c, [lx, y, lx, y - H, lx + leaf, y - H, lx + leaf, y], '#2b7f74', 1.4);
      c.strokeStyle = 'rgba(16,52,48,.75)'; c.lineWidth = 1;
      for (let k = 1; k < 8; k++) { const ly = y - (H * k) / 8; c.beginPath(); c.moveTo(lx + 2, ly); c.lineTo(lx + leaf - 2, ly); c.stroke(); }
    }
  };
  door(0.41, 0.18, 0.76);
  door(0.12, 0.13, 0.6);
  door(0.75, 0.13, 0.6);

  const ry = y - wall + w * 0.015;
  poly(c, [x - eave, ry, x + w * 0.1, ry - roof, x + w * 0.9, ry - roof, x + w + eave, ry], lit ? '#6f3427' : '#b5482f', 2);
  c.strokeStyle = 'rgba(70,20,10,.42)'; c.lineWidth = 1.2;
  const rows = 6;
  for (let r = 1; r < rows; r++) {
    const k = r / rows, yy = ry - roof * k, L = x - eave + (w * 0.1 + eave) * k, R = x + w + eave - (w * 0.1 + eave) * k;
    c.beginPath();
    const n = Math.round((R - L) / (w * 0.035));
    for (let i = 0; i < n; i++) c.arc(L + ((R - L) * (i + 0.5)) / n, yy, (R - L) / n / 2, 0, Math.PI);
    c.stroke();
  }
  poly(c, [x + w * 0.085, ry - roof, x + w * 0.1, ry - roof - w * 0.028, x + w * 0.9, ry - roof - w * 0.028, x + w * 0.915, ry - roof], '#8d3522', 1.8);
  if (opt.tv !== false) antenna(c, x + w * 0.84, ry - roof * 0.55, w * 0.42);
}

/** Cần ăng-ten tivi buộc trên cây tre, dấu hiệu của những năm 90. */
function antenna(c: Ctx, x: number, y: number, h: number) {
  c.strokeStyle = INK; c.lineCap = 'round';
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x - h * 0.26, y - h * 0.92); c.lineTo(x + h * 0.26, y - h * 0.86);
  for (let i = 0; i < 6; i++) {
    const px = x - h * 0.24 + i * h * 0.095, r = h * (0.15 - i * 0.013), py = y - h * 0.917 + i * h * 0.012;
    c.moveTo(px, py - r); c.lineTo(px, py + r);
  }
  c.stroke();
}

export function jar(c: Ctx, x: number, y: number, h: number) {
  c.beginPath();
  c.moveTo(x - h * 0.28, y);
  c.bezierCurveTo(x - h * 0.62, y - h * 0.4, x - h * 0.5, y - h * 0.8, x - h * 0.33, y - h * 0.9);
  c.lineTo(x + h * 0.33, y - h * 0.9);
  c.bezierCurveTo(x + h * 0.5, y - h * 0.8, x + h * 0.62, y - h * 0.4, x + h * 0.28, y);
  c.closePath();
  c.fillStyle = '#8a4f33'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.ellipse(x, y - h * 0.9, h * 0.36, h * 0.09, 0, 0, TAU); c.fillStyle = '#4f9aa0'; c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,220,180,.4)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - h * 0.34, y - h * 0.7); c.quadraticCurveTo(x - h * 0.46, y - h * 0.45, x - h * 0.34, y - h * 0.25); c.stroke();
}

export function clothesline(c: Ctx, x1: number, y1: number, x2: number, y2: number, s: number) {
  c.strokeStyle = INK; c.lineWidth = 1.4;
  const my = (y1 + y2) / 2 + s * 0.22;
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, my + s * 0.1, x2, y2); c.stroke();
  const cols = ['#e0567a', '#fffaf0', '#3a78b5'];
  cols.forEach((col, i) => {
    const k = 0.24 + i * 0.26, px = x1 + (x2 - x1) * k, py = y1 + (y2 - y1) * k + s * 0.13;
    poly(c, [px - s * 0.17, py, px + s * 0.17, py, px + s * 0.26, py + s * 0.13, px + s * 0.15, py + s * 0.18, px + s * 0.15, py + s * 0.46, px - s * 0.15, py + s * 0.46, px - s * 0.15, py + s * 0.18, px - s * 0.26, py + s * 0.13], col, 1.3);
  });
}

export function brickWall(c: Ctx, x: number, y: number, w: number, h: number) {
  poly(c, [x, y, x, y - h, x + w, y - h, x + w, y], '#c98d6b', 1.8);
  c.strokeStyle = 'rgba(90,45,28,.5)'; c.lineWidth = 1;
  const rows = 4, bh = h / rows, bw = bh * 2.1;
  c.beginPath();
  for (let r = 0; r < rows; r++) {
    c.moveTo(x, y - r * bh); c.lineTo(x + w, y - r * bh);
    for (let bx = x + (r % 2 ? bw / 2 : 0) + bw; bx < x + w; bx += bw) { c.moveTo(bx, y - r * bh); c.lineTo(bx, y - (r + 1) * bh); }
  }
  c.stroke();
  poly(c, [x - 3, y - h, x - 3, y - h - 6, x + w + 3, y - h - 6, x + w + 3, y - h], '#a9694a', 1.6);
}

/** Đình làng mái cong. (x, y) là giữa chân đình. */
export function communalHouse(c: Ctx, x: number, y: number, w: number) {
  const h = w * 0.3;
  poly(c, [x - w * 0.46, y, x - w * 0.42, y - w * 0.05, x + w * 0.42, y - w * 0.05, x + w * 0.46, y], '#b9b2a2', 1.8);
  poly(c, [x - w * 0.36, y - w * 0.05, x - w * 0.36, y - h, x + w * 0.36, y - h, x + w * 0.36, y - w * 0.05], '#5b2a1c', 1.6);
  for (let i = 0; i < 6; i++) {
    const px = x - w * 0.34 + i * w * 0.136;
    poly(c, [px - w * 0.016, y - w * 0.05, px - w * 0.016, y - h, px + w * 0.016, y - h, px + w * 0.016, y - w * 0.05], '#b03a24', 1.2);
  }
  c.beginPath();
  c.moveTo(x - w * 0.56, y - h - w * 0.07);
  c.quadraticCurveTo(x - w * 0.42, y - h + w * 0.05, x, y - h + w * 0.03);
  c.quadraticCurveTo(x + w * 0.42, y - h + w * 0.05, x + w * 0.56, y - h - w * 0.07);
  c.quadraticCurveTo(x + w * 0.38, y - h - w * 0.06, x + w * 0.3, y - h - w * 0.24);
  c.lineTo(x - w * 0.3, y - h - w * 0.24);
  c.quadraticCurveTo(x - w * 0.38, y - h - w * 0.06, x - w * 0.56, y - h - w * 0.07);
  c.closePath();
  c.fillStyle = '#9a3d2a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  poly(c, [x - w * 0.32, y - h - w * 0.24, x - w * 0.33, y - h - w * 0.29, x - w * 0.27, y - h - w * 0.265, x + w * 0.27, y - h - w * 0.265, x + w * 0.33, y - h - w * 0.29, x + w * 0.32, y - h - w * 0.24], '#6d2517', 1.6);
}

/** Cây đa đầu làng. */
export function banyan(c: Ctx, x: number, y: number, h: number, rnd: () => number) {
  c.beginPath();
  c.moveTo(x - h * 0.2, y);
  c.quadraticCurveTo(x - h * 0.07, y - h * 0.2, x - h * 0.1, y - h * 0.5);
  c.lineTo(x + h * 0.1, y - h * 0.5);
  c.quadraticCurveTo(x + h * 0.06, y - h * 0.2, x + h * 0.22, y);
  c.quadraticCurveTo(x, y - h * 0.06, x - h * 0.2, y);
  c.fillStyle = '#7b5a3e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  const blobs = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * TAU;
    return [x + Math.cos(a) * h * 0.34 * (0.75 + rnd() * 0.4), y - h * 0.68 + Math.sin(a) * h * 0.2 * (0.75 + rnd() * 0.4), h * (0.12 + rnd() * 0.05)];
  });
  c.fillStyle = INK;
  for (const [bx, by, r] of blobs) { c.beginPath(); c.arc(bx, by, r + 2, 0, TAU); c.fill(); }
  c.fillStyle = '#2f6b3a';
  for (const [bx, by, r] of blobs) { c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); }
  c.beginPath(); c.ellipse(x, y - h * 0.68, h * 0.36, h * 0.21, 0, 0, TAU); c.fill();
  c.fillStyle = '#4a8a48';
  for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(x + (rnd() - 0.5) * h * 0.72, y - h * (0.58 + rnd() * 0.28), h * (0.025 + rnd() * 0.04), 0, TAU); c.fill(); }
  c.strokeStyle = '#6a4b33'; c.lineWidth = 2;
  for (const o of [-0.26, -0.17, 0.18, 0.28]) { c.beginPath(); c.moveTo(x + o * h, y - h * 0.52); c.quadraticCurveTo(x + o * h * 1.04, y - h * 0.35, x + o * h, y - h * (0.18 + rnd() * 0.1)); c.stroke(); }
}

/** Hộp bánh quy bằng thiếc của ông. */
export function tinBox(c: Ctx, x: number, y: number, w: number, open = false) {
  const h = w * 0.42, d = w * 0.13;
  c.lineJoin = 'round';
  if (open) poly(c, [x - w * 0.5, y - h - d, x - w * 0.44, y - h - d - w * 0.34, x + w * 0.44, y - h - d - w * 0.34, x + w * 0.5, y - h - d], '#2f5f86', 2);
  c.beginPath(); c.ellipse(x, y - h, w * 0.5, d, 0, 0, TAU); c.fillStyle = open ? '#3b2b22' : '#3f7bab'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.beginPath();
  c.moveTo(x - w * 0.5, y - h); c.lineTo(x - w * 0.5, y);
  c.ellipse(x, y, w * 0.5, d, 0, Math.PI, 0, true);
  c.lineTo(x + w * 0.5, y - h);
  c.ellipse(x, y - h, w * 0.5, d, 0, 0, Math.PI);
  c.closePath();
  c.fillStyle = '#2d6896'; c.fill(); c.stroke();
  c.save(); c.clip();
  c.fillStyle = '#e8b93f'; c.fillRect(x - w, y - h * 0.12 + d * 0.5, w * 2, h * 0.1);
  c.fillStyle = 'rgba(165,84,36,.75)';
  for (const [ox, oy, r] of [[-0.42, -0.1, 0.06], [0.38, -0.3, 0.05], [0.46, 0.02, 0.08], [-0.2, 0.12, 0.04]]) { c.beginPath(); c.arc(x + ox * w, y + oy * h + d, r * w, 0, TAU); c.fill(); }
  c.restore();
  c.fillStyle = '#e8b93f';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    c.beginPath(); c.ellipse(x + Math.cos(a) * w * 0.075, y - h * 0.42 + d + Math.sin(a) * w * 0.075, w * 0.055, w * 0.055, 0, 0, TAU); c.fill();
  }
  c.fillStyle = '#c9352b'; c.beginPath(); c.arc(x, y - h * 0.42 + d, w * 0.04, 0, TAU); c.fill();
}

export function grass(c: Ctx, x: number, y: number, s: number, rnd: () => number) {
  c.strokeStyle = rnd() < 0.5 ? '#5f8a3b' : '#476f34';
  c.lineWidth = Math.max(1.2, s * 0.09); c.lineCap = 'round';
  c.beginPath();
  for (let i = -2; i <= 2; i++) { c.moveTo(x + i * s * 0.09, y); c.quadraticCurveTo(x + i * s * 0.16, y - s * 0.4, x + i * s * 0.3, y - s * (0.55 + rnd() * 0.45)); }
  c.stroke();
}

/** Sân đất của trò tạt lon. `hz` là đường chân trời, `unit(z)` là cỡ một đơn vị ở độ sâu z. */
export function paintYard(c: Ctx, w: number, h: number, hz: number, ground: (z: number) => { y: number; s: number }) {
  const rnd = seeded(1995);
  sky(c, w, h, [[0, '#6fb7c4'], [0.16, '#a9d3c4'], [0.27, '#f7d9a0'], [0.32, '#f6c07c']]);
  c.fillStyle = 'rgba(255,240,190,.9)'; c.beginPath(); c.arc(w * 0.8, hz * 0.46, hz * 0.15, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,240,190,.28)'; c.beginPath(); c.arc(w * 0.8, hz * 0.46, hz * 0.26, 0, TAU); c.fill();
  cloud(c, w * 0.34, hz * 0.3, w * 0.34); cloud(c, w * 0.95, hz * 0.2, w * 0.26, 'rgba(255,255,255,.55)');

  const back = ground(12.8);
  const by = back.y;
  bamboo(c, -10, by, w + 20, hz * 0.56, rnd, '#8db487');
  bamboo(c, -10, by, w + 20, hz * 0.38, rnd, '#5f9160');
  const u = back.s;
  const hw = Math.min(w * 0.62, u * 7.4);
  areca(c, w * 0.72, by, hz * 0.86, 8);
  areca(c, w * 0.82, by, hz * 0.7, -6);
  brickWall(c, w * 0.6, by, w * 0.45, u * 1.15);
  house(c, w * 0.02, by, hw);
  clothesline(c, w * 0.735, by - u * 2.3, w * 1.01, by - u * 2.1, u * 1.15);

  // Nền đất nện
  const g = c.createLinearGradient(0, by, 0, h);
  g.addColorStop(0, '#d9a066'); g.addColorStop(0.35, '#cf9257'); g.addColorStop(1, '#b67641');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, by);
  for (let i = 0; i <= 12; i++) c.lineTo((w * i) / 12, by + (rnd() - 0.5) * 3);
  c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
  jar(c, w * 0.045, by + u * 0.35, u * 1.15);
  jar(c, w * 0.66, by + u * 0.12, u * 0.95);
  banana(c, w * 0.95, by + u * 0.25, u * 3.4);

  // Vệt đất sẫm nhạt theo phối cảnh
  for (let i = 0; i < 46; i++) {
    const z = -3 + rnd() * 15, q = ground(z), x = rnd() * w, r = q.s * (0.3 + rnd() * 0.9);
    c.fillStyle = rnd() < 0.5 ? 'rgba(120,66,28,.10)' : 'rgba(255,222,170,.14)';
    c.beginPath(); c.ellipse(x, q.y, r, r * 0.24, 0, 0, TAU); c.fill();
  }
  for (let i = 0; i < 70; i++) {
    const z = -3.4 + rnd() * 15, q = ground(z), x = rnd() * w, r = q.s * (0.015 + rnd() * 0.035);
    c.fillStyle = rnd() < 0.6 ? 'rgba(74,40,18,.5)' : 'rgba(255,235,205,.6)';
    c.beginPath(); c.ellipse(x, q.y, r * 1.4, r, 0, 0, TAU); c.fill();
  }
  // Bóng tán cây đổ xuống sân
  c.fillStyle = 'rgba(70,34,20,.13)';
  for (let i = 0; i < 26; i++) {
    const z = 1 + rnd() * 9, q = ground(z), x = w * (0.78 + rnd() * 0.3), r = q.s * (0.35 + rnd() * 0.7);
    c.beginPath(); c.ellipse(x, q.y, r, r * 0.3, rnd(), 0, TAU); c.fill();
  }
  for (let i = 0; i < 26; i++) {
    const z = -2.5 + rnd() * 14.5, q = ground(z), left = rnd() < 0.5;
    grass(c, left ? rnd() * w * 0.07 : w - rnd() * w * 0.07, q.y, q.s * (0.35 + rnd() * 0.3), rnd);
  }
  for (let i = 0; i < 9; i++) {
    const z = -2 + rnd() * 12, q = ground(z), x = rnd() * w, r = q.s * 0.13;
    c.fillStyle = ['#c9762b', '#a8892f', '#8b5a26'][i % 3];
    c.beginPath(); c.ellipse(x, q.y, r * 1.5, r * 0.5, rnd() * 3, 0, TAU); c.fill();
  }
}
