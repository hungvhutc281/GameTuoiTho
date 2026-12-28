// Cờ lau tập trận: vẽ đường cho ba bạn đi cướp cờ, ai bị chạm thì ngồi chờ đồng đội cứu.
import { tayO } from '../art/nguoi-that.ts';
import { trongTay } from '../art/vat-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { INK, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { paintCourt, reed, shade } from '../art/props.ts';
import { seeded } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, dist, rand } from '../engine/util.ts';

const OURS: KidLook[] = [{ shirt: '#d3462f', shorts: '#5b3a24', skin: '#e3ae7e' }, { shirt: '#d3462f', shorts: '#39344e', skin: '#c98a58' }, { shirt: '#d3462f', shorts: '#4a5b3c', skin: '#efbd8f', bow: true }];
const THEIRS: KidLook = { shirt: '#3f66ad', shorts: '#efe9da', skin: '#d79c6a' };
interface P { x: number; y: number }
interface Mate extends P { path: P[]; sat: boolean; stride: number; moving: boolean; up: boolean }
interface Guard extends P { hx: number; hy: number; tx: number; ty: number; mode: 'tuan' | 'duoi' | 'met'; t: number; prey: number; stride: number; moving: boolean }

export function create(s: Stage): Game {
  const u = s.w / 390;
  const flagHome = { x: s.w / 2, y: s.h * 0.28 }, base = s.h * 0.84;
  const mates: Mate[] = OURS.map((_, i) => ({ x: s.w * (0.22 + i * 0.28), y: s.h * 0.92, path: [], sat: false, stride: 0, moving: false, up: false }));
  let guards: Guard[] = [], bushes: (P & { r: number })[] = [];
  let flags = 0, lives = 3, round = [0, 0, 0, 1][s.level] ?? 0, left = 45, carrier = -1, picked = -1, over = false, wait = 0, clock = 0, drew = false, score = 0;
  const edge = [-1, -0.5, 2, 1.15][s.level] ?? 0; // đội xanh nhanh chân, tinh mắt hơn ngần này trận
  let bushArt: HTMLCanvasElement;
  const chan = chanChay(0.2);

  const setup = (fresh: boolean) => {
    if (fresh) {
      round++;
      bushes = [];
      for (let i = 0; i < 40 && bushes.length < 4; i++) { const b = { x: rand(0.14, 0.86) * s.w, y: rand(0.4, 0.74) * s.h, r: rand(34, 44) * u }; if (bushes.every((q) => dist(q, b) > 100 * u)) bushes.push(b); }
    }
    const n = Math.min(5, 1 + Math.floor(round / 2));
    guards = Array.from({ length: n }, (_, i) => { const a = Math.PI * ((i + 0.5) / n), hx = s.w / 2 + Math.cos(a) * s.w * 0.33, hy = s.h * 0.33 + Math.sin(a) * s.h * 0.13; return { x: hx, y: hy, hx, hy, tx: hx, ty: hy, mode: 'tuan', t: rand(0, 2), prey: -1, stride: 0, moving: false }; });
    mates.forEach((m, i) => Object.assign(m, { x: s.w * (0.22 + i * 0.28), y: s.h * 0.92, path: [], sat: false }));
    carrier = -1; picked = -1; left = 45;
    s.float(`Trận ${flags + 1}`, s.w / 2, s.h * 0.56, '#ffd23f', 36, 1.2); sfx.drum(1);
  };
  setup(true);

  const hidden = (m: P) => bushes.some((b) => Math.hypot(b.x - m.x, (b.y - m.y) * 1.3) < b.r);
  const go = (o: P & { stride: number; moving: boolean }, t: P, v: number, dt: number) => {
    const d = dist(o, t), m = Math.min(d, v * dt);
    o.moving = d > 1.5;
    if (d > 0.01) { o.x += ((t.x - o.x) / d) * m; o.y += ((t.y - o.y) / d) * m; }
    o.stride += m * 0.13;
    return d <= v * dt + 0.5;
  };

  const lose = (why: string) => {
    lives--; s.lives(lives); wait = 1.6; sfx.miss(); s.float(why, s.w / 2, s.h * 0.5, '#ffb0a0', 30, 1.5);
    if (lives <= 0) { over = true; s.finish(flags, `${score} điểm`, 1.4); }
  };

  const step = (dt: number) => {
    clock += dt;
    if (over) return;
    if (wait > 0) { if ((wait -= dt) <= 0) setup(carrier === 9); return; }
    left -= dt;
    mates.forEach((m, i) => {
      m.moving = false;
      if (m.sat) { m.path.length = 0; return; }
      if (m.path.length && go(m, m.path[0], (i === carrier ? 104 : 118) * u, dt)) m.path.shift();
      for (const o of mates) if (o.sat && dist(o, m) < 27 * u) { o.sat = false; score += 5; sfx.reo(); s.float('Cứu bạn!', o.x, o.y - 50 * u, '#b9f07c', 24); }
      if (carrier < 0 && dist(m, flagHome) < 27 * u) { carrier = i; sfx.pickup(); sfx.drum(0.8); phat('co', { to: 0.7 }); s.float('Lấy được cờ! Về thôi!', s.w / 2, s.h * 0.5, '#ffd23f', 25, 1.4); }
    });
    chan(dt, mates.some((m) => m.moving));
    const speed = Math.min(126, 72 + (round + edge) * 5) * u, sight = Math.min(116, 62 + (round + edge) * 6) * u;
    for (const g of guards) {
      g.t += dt;
      if (g.mode === 'duoi') {
        const m = mates[g.prey];
        if (m.sat || g.t > 3.4 || dist(g, m) > 180 * u || m.y > base - 26 * u || (hidden(m) && dist(g, m) > 58 * u)) { g.mode = 'met'; g.t = 0; continue; }
        go(g, m, speed, dt);
        if (dist(g, m) < 21 * u) {
          m.sat = true; m.path.length = 0; g.mode = 'met'; g.t = 0; sfx.caught(); s.shake(0.12);
          s.float('Bị chạm!', m.x, m.y - 50 * u, '#ffb0a0', 24);
          if (carrier === g.prey) { carrier = -1; s.float('Rơi cờ!', flagHome.x, flagHome.y - 40, '#ffb0a0', 22); }
        }
      } else if (g.mode === 'met') { g.moving = false; if (g.t > 2.1) { g.mode = 'tuan'; g.t = 0; } }
      else {
        if (go(g, { x: g.tx, y: g.ty }, 36 * u, dt) || g.t > 3) { g.t = 0; g.tx = clamp(g.hx + rand(-62, 62) * u, 20, s.w - 20); g.ty = clamp(g.hy + rand(-46, 46) * u, s.h * 0.2, s.h * 0.62); }
        let near = 1e9;
        mates.forEach((m, i) => {
          if (m.sat || m.y > base - 26 * u) return;
          const d = dist(g, m) * (i === carrier ? 0.75 : 1);
          if (d < (hidden(m) ? 40 * u : sight) && d < near) { near = d; g.prey = i; }
        });
        if (near < 1e9) { g.mode = 'duoi'; g.t = 0; s.float('!', g.x, g.y - 58 * u, '#ff7a5c', 30, 0.6); sfx.tick(); }
      }
    }
    if (carrier >= 0 && mates[carrier].y > base) {
      const safe = mates.filter((m) => !m.sat).length;
      flags++; score += 50 + safe * 10; carrier = 9; wait = 1.7; // 9: thắng trận, sang trận mới
      sfx.close(); sfx.clap(); sfx.reo(); s.float(safe === 3 ? 'Thắng! Về đủ cả đội' : 'Thắng trận!', s.w / 2, s.h * 0.5, '#ffd23f', 30, 1.6);
    } else if (mates.every((m) => m.sat)) lose('Cả đội bị bắt!');
    else if (left <= 0) lose('Hết giờ!');
    s.stat(0, flags); s.stat(1, Math.max(0, Math.ceil(left)));
  };

  const flag = (c: Ctx, x: number, y: number, h: number) => reed(c, x, y, h, Math.sin(clock * 3) * 4, '#d3262f');

  return {
    layout() {
      const r = 46 * u;
      bushArt = s.layer(r * 3, r * 2.7, (c) => { const rnd = seeded(968); for (let i = 0; i < 26; i++) { const k = i / 26; reed(c, r * (0.35 + rnd() * 2.1), r * (1.5 + k * 1.15), r * (0.85 + rnd() * 0.35), (rnd() - 0.5) * r * 0.2); } });
    },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.15, 'co', 968);
      // Núi đá vôi Hoa Lư
      c.fillStyle = '#7f9a8f'; c.beginPath(); c.moveTo(0, h * 0.155); c.quadraticCurveTo(w * 0.08, h * 0.05, w * 0.18, h * 0.12); c.quadraticCurveTo(w * 0.26, h * 0.03, w * 0.38, h * 0.155); c.fill();
      c.fillStyle = '#93ab9b'; c.beginPath(); c.moveTo(w * 0.5, h * 0.155); c.quadraticCurveTo(w * 0.62, h * 0.04, w * 0.7, h * 0.11); c.quadraticCurveTo(w * 0.8, h * 0.02, w, h * 0.155); c.fill();
      c.fillStyle = 'rgba(211,70,47,.2)'; c.fillRect(0, base, w, h - base);
      c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(0, base); c.lineTo(w, base); c.stroke();
      c.setLineDash([]); c.beginPath(); c.ellipse(flagHome.x, flagHome.y, 34 * u, 15 * u, 0, 0, TAU); c.stroke();
    },
    frame(dt, c) {
      step(dt);
      const { w } = s, size = 60 * u;
      mates.forEach((m) => { // đường đã vẽ
        if (!m.path.length) return;
        c.strokeStyle = 'rgba(255,243,196,.95)'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([1, 10]);
        c.beginPath(); c.moveTo(m.x, m.y); for (const p of m.path) c.lineTo(p.x, p.y); c.stroke(); c.setLineDash([]);
        const e = m.path[m.path.length - 1]; c.fillStyle = '#d3262f'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, 6, 0, TAU); c.fill(); c.stroke();
      });
      const list: { y: number; draw: () => void }[] = [];
      if (carrier < 0) list.push({ y: flagHome.y, draw: () => flag(c, flagHome.x, flagHome.y, 58 * u) });
      for (const b of bushes) list.push({ y: b.y + b.r * 0.5, draw: () => c.drawImage(bushArt, b.x - 69 * u, b.y - 85 * u, 138 * u, 124 * u) });
      mates.forEach((m, i) => list.push({ y: m.y, draw: () => {
        shade(c, m.x, m.y, 15 * u);
        if (i === picked) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.ellipse(m.x, m.y, 23 * u, 10 * u, 0, 0, TAU); c.stroke(); }
        const up = m.path.length ? m.path[0].y < m.y - 1 : m.y > base;
        kid(c, m.x, m.y + (m.sat ? size * 0.2 : 0), m.sat ? size * 0.8 : size, OURS[i], { view: up && !m.sat ? 'back' : 'front', stride: m.stride, running: m.moving, arm: i === carrier || m.sat ? 1 : 0.1, siet: i === carrier, mood: m.sat ? 'lo' : i === carrier ? 'cuoi' : 'vui' });
        if (i === carrier) { const p = tayO(m.x, m.y, size, 1); trongTay(c, [p], size * 0.03, () => flag(c, p[0] - 1, p[1] + 12 * u, 44 * u)); } // giơ cao lá cờ trong tay
        if (m.sat) { c.font = '700 14px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText('Cứu với!', m.x, m.y - size * 0.78); c.fillStyle = '#fff'; c.fillText('Cứu với!', m.x, m.y - size * 0.78); }
      } }));
      for (const g of guards) list.push({ y: g.y, draw: () => { shade(c, g.x, g.y, 15 * u); kid(c, g.x, g.y, size, THEIRS, { view: 'front', stride: g.stride, running: g.moving, arm: g.mode === 'duoi' ? 0.9 : 0, mood: g.mode === 'met' ? 'lo' : g.mode === 'duoi' ? 'cuoi' : 'thuong' }); } });
      list.sort((a, b) => a.y - b.y).forEach((k) => k.draw());
      if (!drew && picked < 0) { const m = mates[1], k = (clock * 0.7) % 1; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 4; c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(m.x + Math.sin(k * 3) * w * 0.12, m.y - 20 - k * s.h * 0.3, 15, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; }
      if (!over) s.prompt(!drew ? 'Kéo từ một bạn áo đỏ để vẽ đường đi' : carrier >= 0 && carrier < 9 ? 'Đem cờ về vạch!' : left < 10 && wait <= 0 ? 'Sắp hết giờ!' : flags === 0 && s.fresh ? 'Bụi lau che được mắt đối phương' : '');
    },
    down(x, y) {
      let near = 46 * u; picked = -1;
      mates.forEach((m, i) => { const d = Math.hypot(m.x - x, m.y - 26 * u - y); if (!m.sat && d < near) { near = d; picked = i; } });
      if (picked >= 0) { mates[picked].path.length = 0; sfx.tap(); }
    },
    move(x, y) {
      if (picked < 0) return;
      const m = mates[picked];
      if (m.sat) { picked = -1; return; }
      const p = { x: clamp(x, 14, s.w - 14), y: clamp(y, s.h * 0.19, s.h - 12) }, last = m.path[m.path.length - 1] ?? m;
      if (dist(last, p) > 9 && m.path.length < 160) { m.path.push(p); drew = true; }
    },
    up() { picked = -1; },
  };
}

export const info: Info = {
  id: 'co-lau', stats: ['cờ', 'giây'], lives: 3, lead: 'Đội tớ cướp được', unit: 'lá cờ',
  luotGiay: 90,
  goals: [2, 2, 3, 3], thu: 1, goalText: (n, l) => `Cướp ${n} lá cờ${['', '', ', đội xanh nhanh chân', ', đội xanh vừa đông vừa nhanh'][l]}`,
  titles: ['Quân còn non', 'Cướp được cờ rồi', 'Chỉ huy có mưu', 'Tướng nhí Hoa Lư', 'Thủ lĩnh cờ lau'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
