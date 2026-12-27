// Đánh quay: giật dây cho quay đứng, lái trong vòng, nhặt roi để quay thêm sức.
import { ngan, phat, sfx } from '../audio.ts';
import { INK } from '../art/figures.ts';
import { TOP_COLORS, paintCourt, shade, top, whip } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, rand } from '../engine/util.ts';

interface Spin { on: boolean; x: number; y: number; vx: number; vy: number; e: number; a: number; col: number; out: number; think: number; tx: number; ty: number }

export function create(s: Stage): Game {
  const make = (): Spin => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, e: 0, a: 0, col: 0, out: 0, think: 0, tx: 0, ty: 0 });
  const me = make(), foes = [make(), make(), make()];
  const joy = new Joy();
  const late = [0, 5, 25, 30][s.level] ?? 0; // mức khó: vào ván như đã quay được một lúc
  const whips = [{ on: false, x: 0, y: 0, t: 0 }, { on: false, x: 0, y: 0, t: 0 }];
  let time = 0, downed = 0, over = false, ready = false, clock = 0, swipeX = 0, swipeY = 0, swipeT = 0, nextWhip = 3, nextFoe = 7, safe = 0;
  const ren = ngan('quay');
  const C = () => ({ x: s.w / 2, y: s.h * 0.56, r: Math.min(s.w * 0.45, s.h * 0.3) });
  const K = 0.62; // vòng tròn trên đất nhìn nghiêng nên dẹt lại
  const size = () => s.w * 0.15;
  const off = (o: { x: number; y: number }) => { const q = C(); return Math.hypot(o.x - q.x, (o.y - q.y) / K) / q.r; };

  const start = (power: number) => {
    ready = true; me.on = true; me.e = 62 + power * 38; me.x = C().x; me.y = C().y;
    if (!phat('vut')) sfx.whoosh(); phat('got', { to: 0.5, tre: 0.16 });
    s.float(power > 0.75 ? 'Giật cực mạnh!' : power > 0.4 ? 'Quay đẹp!' : 'Hơi nhẹ tay', me.x, me.y - 90, '#ffd23f', 28);
  };

  const spawnFoe = () => {
    const f = foes.find((k) => !k.on && k.out <= 0);
    if (!f) return;
    const q = C(), a = rand(0, TAU);
    Object.assign(f, make(), { on: true, x: q.x + Math.cos(a) * q.r * 0.72, y: q.y + Math.sin(a) * q.r * 0.72 * K, e: rand(45, 65) + Math.min(35, time * 0.4), col: 1 + Math.floor(Math.random() * (TOP_COLORS.length - 1)) });
    sfx.whoosh();
  };

  const bump = (a: Spin, b: Spin) => {
    let dx = b.x - a.x, dy = (b.y - a.y) / K;
    const d = Math.hypot(dx, dy) || 1, min = size() * 0.86;
    if (d >= min) return;
    dx /= d; dy /= d;
    const push = (min - d) / 2;
    a.x -= dx * push; a.y -= dy * push * K; b.x += dx * push; b.y += dy * push * K;
    const va = a.vx * dx + a.vy * dy, vb = b.vx * dx + b.vy * dy, rel = va - vb;
    if (rel <= 0) return;
    // Con nào quay khỏe hơn thì đẩy mạnh hơn
    const wa = clamp(a.e / (a.e + b.e), 0.25, 0.75), kick = rel + s.w * 0.62;
    a.vx -= dx * kick * (1 - wa) * 1.25; a.vy -= dy * kick * (1 - wa) * 1.25;
    b.vx += dx * kick * wa * 1.25; b.vy += dy * kick * wa * 1.25;
    a.e -= 3; b.e -= 5;
    if (!phat('khep', { to: clamp(rel / 420, 0.2, 0.9), cao: 3 })) sfx.clack(clamp(rel / 400, 0.2, 1)); s.puff((a.x + b.x) / 2, (a.y + b.y) / 2, 4, 4, '#ffe9a8');
  };

  const slide = (t: Spin, ax: number, ay: number, dt: number) => {
    const q = C(), o = off(t);
    if (o > 0.88) { ax += ((q.x - t.x) / q.r) * s.w * 0.7; ay += ((q.y - t.y) / K / q.r) * s.w * 0.7; } // mép vòng hơi dốc vào trong
    t.vx += ax * dt; t.vy += ay * dt;
    const f = Math.exp(-1.15 * dt); t.vx *= f; t.vy *= f;
    t.x += t.vx * dt; t.y += t.vy * K * dt;
    t.a += (6 + t.e * 0.32) * dt;
  };

  const step = (dt: number) => {
    clock += dt;
    for (const f of foes) if (f.out > 0) { f.out -= dt; f.x += f.vx * dt; f.y += f.vy * K * dt; }
    if (!ready || over) return;
    time += dt; safe = Math.max(0, safe - dt);
    const acc = s.w * 1.9;
    slide(me, joy.x * acc, joy.y * acc, dt);
    me.e -= (2.5 + (time + late) * 0.036) * dt;

    if ((nextFoe -= dt) <= 0) { spawnFoe(); nextFoe = Math.max(3.5, 9 - (time + late) * 0.06); }
    if ((nextWhip -= dt) <= 0) {
      const p = whips.find((k) => !k.on);
      if (p) { const q = C(), a = rand(0, TAU), r = rand(0.2, 0.78); p.on = true; p.t = 7; p.x = q.x + Math.cos(a) * q.r * r; p.y = q.y + Math.sin(a) * q.r * r * K; }
      nextWhip = 3.4 + time * 0.012;
    }
    for (const p of whips) {
      if (!p.on) continue;
      p.t -= dt;
      if (p.t <= 0) p.on = false;
      else if (Math.hypot(p.x - me.x, (p.y - me.y) / K) < size() * 0.72) { p.on = false; me.e = Math.min(100, me.e + 17); if (!phat('vut', { cao: 2 })) sfx.whoosh(); phat('dut', { to: 0.35, cao: 6, tre: 0.08, dai: 0.12 }); s.float('Vụt!', me.x, me.y - 60, '#b9f07c', 26, 0.7); }
    }
    for (const f of foes) {
      if (!f.on) continue;
      if ((f.think -= dt) <= 0) { f.think = rand(0.5, 1.1); const lead = Math.random() < 0.6; f.tx = lead ? me.x : C().x + rand(-0.4, 0.4) * C().r; f.ty = lead ? me.y : C().y + rand(-0.4, 0.4) * C().r * K; }
      const dx = f.tx - f.x, dy = (f.ty - f.y) / K, d = Math.hypot(dx, dy) || 1, fa = s.w * (0.55 + Math.min(0.6, time * 0.008));
      slide(f, (dx / d) * fa, (dy / d) * fa, dt);
      f.e -= 3.4 * dt;
      bump(me, f);
      if (off(f) > 1.06 || f.e <= 0) {
        const kicked = f.e > 0;
        f.on = false; f.out = 0.8;
        if (kicked) { downed++; me.e = Math.min(100, me.e + 11); sfx.reo(); phat('roi', { to: 0.8, cao: 4 }); s.float('Hạ một con!', f.x, f.y - 40, '#ffd23f', 26); } else if (!phat('roi', { to: 0.5, cao: 4 })) sfx.slap(0.4);
      }
    }
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (foes[i].on && foes[j].on) bump(foes[i], foes[j]);
    if (off(me) > 1.07 && safe <= 0) {
      me.e -= 16; safe = 1.5; me.x = C().x; me.y = C().y; me.vx = me.vy = 0;
      sfx.miss(); s.shake(0.2); s.float('Văng khỏi vòng!', me.x, me.y - 80, '#ffb0a0', 28);
    }
    ren.chinh(0.1 + me.e * 0.0022, me.e / 14 - 6);
    s.stat(0, Math.floor(time)); s.stat(1, downed);
    if (me.e <= 0) {
      me.e = 0; over = true; ren.tat(); if (!phat('roi', { cao: 3 })) sfx.slap(0.7); sfx.over();
      const v = Math.floor(time);
      s.finish(v, `hạ ${downed} con quay`, 1.2);
    }
  };

  return {
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.2, 'nau', 66);
      const q = C();
      c.fillStyle = 'rgba(255,232,190,.25)'; c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * K, 0, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,252,240,.5)'; c.beginPath(); c.ellipse(q.x, q.y, q.r * 0.25, q.r * 0.25 * K, 0, 0, TAU); c.stroke();
    },
    frame(dt, c) {
      step(dt);
      const q = C(), sz = size();
      for (const p of whips) if (p.on && (p.t > 2 || Math.sin(clock * 16) > 0)) whip(c, p.x, p.y, sz * 0.62, clock);
      const all = [me, ...foes].filter((t) => t.on || t.out > 0).sort((a, b) => a.y - b.y);
      for (const t of all) {
        const weak = clamp(1 - t.e / 45, 0, 1);
        const lean = t.on ? Math.sin(clock * (7 - weak * 3) + t.col) * (0.04 + weak * 0.34) + clamp(t.vx / 900, -0.25, 0.25) : 1.4 * (1 - t.out / 0.8);
        if (t === me && over) { shade(c, t.x, t.y, sz * 0.5); top(c, t.x, t.y, sz, 1.45, 0, TOP_COLORS[0]); continue; }
        shade(c, t.x, t.y, sz * 0.42);
        if (t === me) { // vòng sức quay quanh chân
          const k = t.e / 100;
          c.lineWidth = 6; c.strokeStyle = 'rgba(43,29,21,.45)'; c.beginPath(); c.ellipse(t.x, t.y, sz * 0.62, sz * 0.62 * K, 0, 0, TAU); c.stroke();
          c.strokeStyle = k > 0.5 ? '#7cc04f' : k > 0.25 ? '#f3b52f' : '#e5482f'; c.beginPath(); c.ellipse(t.x, t.y, sz * 0.62, sz * 0.62 * K, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
          if (safe > 0 && Math.sin(clock * 26) < 0) continue;
        }
        top(c, t.x, t.y, sz, lean, t.a, TOP_COLORS[t.col]);
      }
      if (!ready) {
        shade(c, q.x, q.y, sz * 0.6); top(c, q.x, q.y, sz * 1.5, 0.35, 0, TOP_COLORS[0]);
        const k = (clock * 0.9) % 1; // mũi tên chỉ hướng giật dây
        c.strokeStyle = '#fff3c4'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 1 - k;
        const ax = q.x - sz + k * sz * 2.4, ay = s.h * 0.8; c.beginPath(); c.moveTo(q.x - sz, ay); c.lineTo(ax, ay); c.moveTo(ax - 13, ay - 12); c.lineTo(ax, ay); c.lineTo(ax - 13, ay + 12); c.stroke(); c.globalAlpha = 1;
      }
      if (joy.on && ready) { c.strokeStyle = INK; c.globalAlpha = 0.5; c.lineWidth = 3; c.beginPath(); c.moveTo(me.x, me.y); c.lineTo(me.x + joy.x * sz * 0.9, me.y + joy.y * sz * 0.9 * K); c.stroke(); c.globalAlpha = 1; }
      if (ready && !over) veJoy(c, s.w, s.h, joy, time < 5 && s.fresh, clock);
      if (!over) s.prompt(!ready ? 'Vuốt thật nhanh để giật dây' : time < 5 && s.fresh ? 'Kéo để lái, nhặt roi cho quay khỏe' : me.e < 22 ? 'Sắp đổ! Nhặt roi mau' : '', ready && me.e < 22);
    },
    down(x, y) { if (ready) joy.down(x, y); else { swipeX = x; swipeY = y; swipeT = clock; } },
    move(x, y) { joy.move(x, y); },
    phim(x, y) { if (ready) joy.phim(x, y); },
    up(x, y, ok) {
      if (ready) { joy.up(); return; }
      const d = dist({ x, y }, { x: swipeX, y: swipeY });
      if (ok && d > 40) start(clamp(d / Math.max(0.04, clock - swipeT) / (s.w * 5), 0, 1));
    },
  };
}

export const info: Info = {
  id: 'danh-quay', stats: ['giây', 'hạ'], lead: 'Quay của tui đứng', unit: 'giây',
  luotGiay: 90,
  goals: [14, 20, 41, 48], thu: 8, goalText: (n) => `Giữ quay đứng ${n} giây`,
  titles: ['Quay còn lảo đảo', 'Quay đã êm', 'Quay tít mù', 'Chúa tể vòng quay', 'Quay thần không đổ'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
