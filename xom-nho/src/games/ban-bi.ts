// Bắn bi: kéo bi cái, ngắm rồi thả cho bi con văng khỏi vòng.
import { sfx } from '../audio.ts';
import { INK } from '../art/figures.ts';
import { MARBLES, marble, paintCourt, shade } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, dist, rand } from '../engine/util.ts';

interface Ball { x: number; y: number; vx: number; vy: number; r: number; m: number; col: string; roll: number; king: boolean; live: boolean; out: number }
interface Bump { x: number; y: number; r: number; wet: boolean }

export function create(s: Stage): Game {
  const u = s.w / 390;
  const ring = { x: s.w / 2, y: s.h * 0.4, r: Math.min(s.w * 0.36, s.h * 0.2) };
  const home = { x: s.w / 2, y: s.h * 0.82 };
  const ball = (x: number, y: number, r: number, col: string, king = false): Ball => ({ x, y, vx: 0, vy: 0, r, m: king ? 2.6 : 1, col, roll: rand(0, 6), king, live: true, out: 0 });
  const cue = { ...ball(home.x, home.y, 15 * u, '#f4f1e6'), m: 1.5 };
  let balls: Ball[] = [], bumps: Bump[] = [];
  let shots = [6, 5, 4, 3][s.level] ?? 5, level = [0, 2, 4, 7][s.level] ?? 0, total = 0, score = 0, knocked = 0, moving = false, over = false, wait = 0, clock = 0;
  let aiming = false, sx = 0, sy = 0, ax = 0, ay = 0, power = 0;
  const pull = Math.min(170, s.h * 0.2);

  const nextLevel = () => {
    level++;
    balls = []; bumps = [];
    const small = Math.max(0.58, 1.06 - level * 0.06); // vòng sau bi nhỏ dần, phải ngắm kỹ hơn
    cue.r = 15 * u * Math.max(0.66, small);
    const n = Math.min(12, 3 + level), king = level >= 3 && level % 2 === 1;
    for (let i = 0; i < n; i++) {
      const big = king && i === 0, r = (big ? 18 : 12) * u * small;
      for (let k = 0; k < 60; k++) {
        const a = rand(0, TAU), d = big ? 0 : Math.sqrt(Math.random()) * ring.r * 0.74, p = { x: ring.x + Math.cos(a) * d, y: ring.y + Math.sin(a) * d };
        if (balls.every((b) => dist(b, p) > b.r + r + 3)) { balls.push(ball(p.x, p.y, r, MARBLES[i % MARBLES.length], big)); break; }
      }
    }
    for (let i = 0; i < Math.min(3, Math.floor(level / 2)); i++) {
      const wet = i % 2 === 1, a = (Math.random() < 0.5 ? rand(0.12, 0.36) : rand(0.64, 0.88)) * s.w, y = ring.y + ring.r + rand(34, 95) * u;
      if (bumps.every((b) => Math.hypot(b.x - a, b.y - y) > 80 * u)) bumps.push({ x: a, y, r: (wet ? 34 : 17) * u, wet });
    }
    cue.x = home.x; cue.y = home.y; cue.vx = cue.vy = 0;
    if (level > 1) s.float(`Vòng ${level}`, s.w / 2, s.h * 0.62, '#ffd23f', 38, 1.3);
  };
  nextLevel();
  s.stat(1, shots);

  const shoot = () => {
    const v = (180 + power * 980) * u;
    cue.vx = ax * v; cue.vy = ay * v;
    moving = true; knocked = 0;
    sfx.clack(0.4 + power * 0.4);
  };

  const collide = (a: Ball, b: Ball) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d === 0) return;
    const nx = dx / d, ny = dy / d, push = min - d, tm = a.m + b.m;
    a.x -= nx * push * (b.m / tm); a.y -= ny * push * (b.m / tm); b.x += nx * push * (a.m / tm); b.y += ny * push * (a.m / tm);
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rel <= 0) return;
    const j = (1.92 * rel) / tm;
    a.vx -= j * b.m * nx; a.vy -= j * b.m * ny; b.vx += j * a.m * nx; b.vy += j * a.m * ny;
    if (rel > 25) sfx.clack(clamp(rel / 700, 0.05, 1));
  };

  const inRing = (b: Ball) => dist(b, ring) < ring.r + b.r * 0.3;

  const settle = () => {
    moving = false;
    // Luật ngoài sân: bắn trúng thì được bắn tiếp, hụt mới mất lượt.
    if (knocked >= 2) { score += knocked * 10; sfx.close(); s.float(knocked >= 3 ? `${knocked} viên! +1 lượt` : 'Trúng hai viên!', s.w / 2, s.h * 0.62, '#ffd23f', 28, 1.4); if (knocked >= 3) shots++; }
    else if (!knocked) { shots--; sfx.miss(); s.float('Hụt rồi! Mất lượt', s.w / 2, s.h * 0.62, '#ffb0a0', 24, 1.2); }
    const left = balls.some((b) => b.live); // viên đang văng ra còn mờ dần nên không đếm theo độ dài mảng
    if (!left) { const gift = level <= 3 + s.level; if (gift) shots++; sfx.clap(); s.float(gift ? 'Sạch vòng! +1 lượt' : 'Sạch vòng!', s.w / 2, s.h * 0.56, '#b9f07c', 28, 1.4); wait = 1; }
    if (inRing(cue)) { cue.x = clamp(cue.x, s.w * 0.12, s.w * 0.88); cue.y = home.y; } // nằm lại trong vòng thì về vạch
    s.stat(1, shots);
    if (left && shots <= 0) {
      over = true;
      s.finish(total, `${score} điểm`);
    }
  };

  const step = (h: number) => {
    const all = [cue, ...balls];
    let fast = false;
    for (const b of all) {
      const v = Math.hypot(b.vx, b.vy);
      if (v > 0) {
        const wet = bumps.some((p) => p.wet && Math.hypot(p.x - b.x, p.y - b.y) < p.r);
        const n = Math.max(0, v - (250 + v * 0.55) * u * (wet ? 4 : 1) * h);
        b.vx *= n / v; b.vy *= n / v; b.x += b.vx * h; b.y += b.vy * h; b.roll += (n * h) / b.r;
        if (n > 0) fast = true;
      }
      for (const p of bumps) {
        if (p.wet) continue;
        const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1, min = b.r + p.r;
        if (d < min) { const nx = dx / d, ny = dy / d, k = b.vx * nx + b.vy * ny; b.x = p.x + nx * min; b.y = p.y + ny * min; if (k < 0) { b.vx -= 1.7 * k * nx; b.vy -= 1.7 * k * ny; sfx.slap(0.2); } }
      }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) collide(all[i], all[j]);
    for (const b of balls) {
      if (b.live && !inRing(b)) {
        b.live = false; b.out = 0.55; knocked++; total++; score += b.king ? 30 : 10;
        sfx.pickup(); s.float(b.king ? 'Bi chúa! +30' : '+10', b.x, b.y - 18, '#ffd23f', b.king ? 28 : 22, 0.8);
        s.stat(0, total);
      }
    }
    // Bi cái dội nhẹ ở mép sân rồi nằm đâu bắn đó
    const lo = cue.r + 4, hiX = s.w - lo, top = s.h * 0.15 + cue.r, low = s.h - lo;
    if (cue.x < lo || cue.x > hiX) { cue.x = clamp(cue.x, lo, hiX); cue.vx *= -0.45; sfx.slap(0.15); }
    if (cue.y < top || cue.y > low) { cue.y = clamp(cue.y, top, low); cue.vy *= -0.45; sfx.slap(0.15); }
    if (!fast) settle();
  };

  return {
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.13, 'nau', 14);
      c.strokeStyle = 'rgba(255,252,240,.92)'; c.lineWidth = 5; c.fillStyle = 'rgba(255,232,190,.2)';
      c.beginPath(); c.arc(ring.x, ring.y, ring.r, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.08, home.y); c.quadraticCurveTo(w / 2, home.y - 4, w * 0.92, home.y + 2); c.stroke();
    },
    frame(dt, c) {
      clock += dt;
      if (moving) { const n = Math.ceil(dt / 0.003); for (let i = 0; i < n && moving; i++) step(dt / n); }
      for (const b of balls) if (!b.live) b.out -= dt;
      if (balls.some((b) => !b.live && b.out <= 0)) balls = balls.filter((b) => b.live || b.out > 0);
      if (wait > 0 && (wait -= dt) <= 0) nextLevel();
      for (const p of bumps) {
        if (p.wet) { c.fillStyle = '#7d6a4a'; c.beginPath(); c.ellipse(p.x, p.y, p.r * 1.08, p.r * 0.86, 0, 0, TAU); c.fill(); c.fillStyle = '#6fa9b5'; c.beginPath(); c.ellipse(p.x, p.y, p.r * 0.95, p.r * 0.74, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(p.x - p.r * 0.3, p.y - p.r * 0.25, p.r * 0.3, p.r * 0.09, -0.3, 0, TAU); c.fill(); }
        else { shade(c, p.x + 3, p.y + p.r * 0.7, p.r); c.fillStyle = '#9a917f'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(p.x - p.r * 0.3, p.y - p.r * 0.35, p.r * 0.35, p.r * 0.2, -0.5, 0, TAU); c.fill(); }
      }
      if (aiming && power > 0.05) { // đường ngắm tới viên bi đầu tiên
        let L = (110 + power * 90) * u * Math.max(0.45, 1.08 - level * 0.08);
        for (const b of balls) { const t = (b.x - cue.x) * ax + (b.y - cue.y) * ay, q = Math.abs((b.x - cue.x) * ay - (b.y - cue.y) * ax); if (t > 0 && q < b.r + cue.r) L = Math.min(L, t - Math.sqrt((b.r + cue.r) ** 2 - q * q)); }
        c.strokeStyle = '#fff3c4'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 11]); c.beginPath(); c.moveTo(cue.x + ax * cue.r * 1.4, cue.y + ay * cue.r * 1.4); c.lineTo(cue.x + ax * L, cue.y + ay * L); c.stroke(); c.setLineDash([]);
        c.strokeStyle = power > 0.75 ? '#e5482f' : power > 0.4 ? '#f3b52f' : '#7cc04f'; c.lineWidth = 6; c.beginPath(); c.arc(cue.x, cue.y, cue.r + 9, -Math.PI / 2, -Math.PI / 2 + TAU * power); c.stroke();
      }
      for (const b of [...balls, cue]) {
        c.globalAlpha = b.live ? 1 : clamp(b.out / 0.4, 0, 1);
        shade(c, b.x + 2, b.y + b.r * 0.75, b.r * 0.95);
        marble(c, b.x, b.y, b.r, b.col, b.roll, b.king);
      }
      c.globalAlpha = 1;
      if (!moving && !aiming && !over && wait <= 0) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(cue.x, cue.y, cue.r + 7 + Math.sin(clock * 4) * 3, 0, TAU); c.stroke(); }
      if (!over) s.prompt(!moving && total === 0 && s.fresh ? (aiming ? 'Thả tay để bắn' : 'Kéo ngược hướng muốn bắn rồi thả') : !moving && s.fresh && total < 3 && total > 0 ? 'Trúng thì được bắn tiếp' : '');
    },
    down(x, y) { if (!moving && !over && wait <= 0) { aiming = true; sx = x; sy = y; power = 0; } },
    move(x, y) {
      if (!aiming) return;
      const dx = sx - x, dy = sy - y, d = Math.hypot(dx, dy);
      power = clamp(d / pull, 0, 1);
      if (d > 2) { ax = dx / d; ay = dy / d; }
    },
    up(_x, _y, ok) { if (aiming && ok && power > 0.08) shoot(); aiming = false; },
  };
}

export const info: Info = {
  id: 'ban-bi', stats: ['viên', 'lượt'], lead: 'Tui ăn được', unit: 'viên bi',
  goals: [18, 26, 29, 36], goalText: (n) => `Bắn văng ${n} viên bi`,
  titles: ['Hết bi rồi', 'Túi bi rủng rỉnh', 'Bắn đâu trúng đó', 'Tay bắn thần sầu', 'Trạng bi cả làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
