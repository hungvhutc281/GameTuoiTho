// Đánh quay: giật dây cho quay đứng, lái trong vòng, nhặt roi để quay thêm sức.
import { ngan, phat, sfx } from '../audio.ts';
import { BI, INK, type Ctx } from '../art/figures.ts';
import { gay } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { tayO } from '../art/nguoi-that.ts';
import { TOP_COLORS, paintCourt, shade, top, whip } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { conQuay, roiQuay } from './san/do.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, lerp, rand } from '../engine/util.ts';

interface Spin { on: boolean; x: number; y: number; vx: number; vy: number; e: number; a: number; col: number; out: number; think: number; tx: number; ty: number }

export function create(s: Stage): Game {
  const make = (): Spin => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, e: 0, a: 0, col: 0, out: 0, think: 0, tx: 0, ty: 0 });
  const me = make(), foes = [make(), make(), make()];
  const joy = new Joy();
  const late = [0, 5, 25, 30][s.level] ?? 0; // mức khó: vào ván như đã quay được một lúc
  const whips = [{ on: false, x: 0, y: 0, t: 0 }, { on: false, x: 0, y: 0, t: 0 }];
  let time = 0, downed = 0, over = false, ready = false, clock = 0, swipeX = 0, swipeY = 0, swipeT = 0, nextWhip = 3, nextFoe = 7, safe = 0;
  const ren = ngan('quay');
  let giat = 9, vut = 0, tayQ: [number, number] = [0, 0]; // giây từ lúc giật dây, đà vụt roi, bàn tay cầm quay
  const C = () => ({ x: s.w / 2, y: s.h * 0.56, r: Math.min(s.w * 0.45, s.h * 0.3) });
  let K = 0.62; // tranh phẳng: vòng tròn trên đất nhìn nghiêng nên dẹt lại; sân 3D thì tròn thật
  const size = () => s.w * 0.15;
  const off = (o: { x: number; y: number }) => { const q = C(); return Math.hypot(o.x - q.x, (o.y - q.y) / K) / q.r; };

  const start = (power: number) => {
    ready = true; giat = 0; me.on = true; me.e = 62 + power * 38; me.x = C().x; me.y = C().y;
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
    clock += dt; giat += dt; vut = Math.max(0, vut - dt * 2.6);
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
      else if (Math.hypot(p.x - me.x, (p.y - me.y) / K) < size() * 0.72) { p.on = false; me.e = Math.min(100, me.e + 17); vut = 1; if (!phat('vut', { cao: 2 })) sfx.whoosh(); phat('dut', { to: 0.35, cao: 6, tre: 0.08, dai: 0.12 }); s.float('Vụt!', me.x, me.y - 60, '#b9f07c', 26, 0.7); }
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

  /** Bạn nhỏ đứng ngoài vòng: tay phải cầm con quay đã quấn dây, giật xong thì cầm roi vụt cho quay thêm sức. */
  const banNho = (c: Ctx) => {
    const q = C(), cao = Math.min(s.h * 0.23, s.w * 0.48, 210), x = q.x, y = q.y - q.r * K - 6, m = cao / 100, k = clamp(giat / 0.28, 0, 1), lac = Math.sin(clock * 3) * 2;
    shade(c, x, y, cao * 0.22);
    if (!ready) { // con quay nằm trong tay, sợi dây căng sang tay kia
      deo(c, x, y, cao, BI, { nhun: 0.16, quay: -0.2, tay: [[-27, -60 + lac], [23, -52 - lac]], cam: ['quay', null], camTo: 1.7, chan: [[-9, -2], [9, -4]], mood: 'vui' }); tayQ = tayO(x, y, cao, 0); const [x2, y2] = tayO(x, y, cao, 1);
      c.lineCap = 'round'; for (const [mau, d] of [['#7a5a2c', 3.4], ['#e9d3a0', 2]] as const) { c.strokeStyle = mau; c.lineWidth = d; c.beginPath(); c.moveTo(tayQ[0], tayQ[1] + 7 * m); c.quadraticCurveTo(x, y - 40 * m, x2, y2); c.quadraticCurveTo(x2 + 5 * m, y2 + 9 * m, x2 + 2 * m, y2 + 20 * m); c.stroke(); }
      return;
    }
    const v = Math.sin(vut * Math.PI), ta = k < 1 ? [-30 + 26 * k, -62 + 16 * k] as const : [-26 + v * 12, -50 - v * 30 + lac * 0.4] as const;
    deo(c, x, y, cao, BI, { nhun: 0.1 + v * 0.16, nga: v * 0.1, quay: clamp((me.x - x) / s.w, -0.4, 0.4), tay: [ta, [20, -40]], siet: k >= 1, chan: [[-9, -2], [9, -4]], mood: over ? 'lo' : me.e < 22 ? 'lo' : v > 0 ? 'cuoi' : 'vui' });
    if (k < 1) return; const [hx, hy] = tayO(x, y, cao, 0), a = -2.2 + v * 3.2, L = 34 * m, ex = hx + Math.cos(a) * L, ey = hy + Math.sin(a) * L; // roi: cán tre, dây gai
    gay(c, hx - Math.cos(a) * 6 * m, hy - Math.sin(a) * 6 * m, ex, ey, 3.6 * m); c.lineCap = 'round'; for (const [mau, d] of [['#7a5a2c', 3], ['#e9d3a0', 1.7]] as const) { c.strokeStyle = mau; c.lineWidth = d; c.beginPath(); c.moveTo(ex, ey); if (v > 0.05) c.quadraticCurveTo(ex + 20 * m * v, ey - 14 * m, lerp(ex, me.x, v * 0.55), lerp(ey, me.y, v * 0.55)); else c.bezierCurveTo(ex - 10 * m, ey + 4 * m, ex - 12 * m, ey + 20 * m, ex - 6 * m, ey + 34 * m); c.stroke(); }
  };

  // ---------- Sân 3D ----------
  const M3 = () => C().r / 1.25, NAN = TOP_COLORS.map((m) => conQuay(m[0]));
  const quay3 = (d: San3D, i: number, p: V3, spin: number, nx: number, nz: number, k = 0.44) => { const o = d.vat(`quay${i}`, NAN[i], p, 0, k); o.rotation.order = 'XZY'; o.rotation.set(nx, spin, nz); };
  const ve3 = (d: San3D, _c: Ctx, dt: number) => {
    const m = d.met, q = C(), O = d.P(q.x, q.y), by = q.y - q.r - 0.34 * m, k = clamp(giat / 0.28, 0, 1), v = Math.sin(vut * Math.PI), lac = Math.sin(clock * 3) * 2;
    for (const p of whips) if (p.on && (p.t > 2 || Math.sin(clock * 16) > 0)) { const g = d.P(p.x, p.y); d.vat('roi', roiQuay, [g[0], 0.05 + Math.abs(Math.sin(clock * 3 + p.x)) * 0.06, g[2]], clock * 1.2, 1.15); d.vong(g, 0.34, '#b9f07c', 0.045); }
    // Bạn nhỏ đứng mép vòng
    const nhin = Math.atan2(me.x - q.x, me.y - by), n = !ready ? d.deo(q.x, by, 1.3 * m, BI, { nhun: 0.18, tay: [[-22, -48 - lac], [27, -62 + lac]], cam: [null, 'quay'], camTo: 1.7, siet: true, mood: 'vui' }, { yaw: 0, id: 'ta' })
      : d.deo(q.x, by, 1.3 * m, BI, { nhun: 0.1 + v * 0.18, tay: [[-20, -42], k < 1 ? [30 - 26 * k, -62 + 16 * k] : [24 - v * 10, -56 - v * 34 + lac * 0.4]], siet: true, mood: over || me.e < 22 ? 'lo' : v > 0 ? 'cuoi' : 'vui' }, { yaw: clamp(nhin, -0.9, 0.9), id: 'ta', do_: v * 0.2 });
    let t1: V3 = [O[0], 0.8, O[2] - 1.2]; if (n) { t1 = n.tay(1); if (!ready) { const t0 = n.tay(0); d.dayVong([t1[0], t1[1] - 0.04, t1[2] + 0.03], t0, 0.09, 0.008, '#e9d3a0', 10); d.day([t0, [t0[0] - 0.03, t0[1] - 0.12, t0[2] + 0.02], [t0[0] + 0.01, t0[1] - 0.25, t0[2]]], 0.007, '#e9d3a0'); }
      else if (k >= 1) { const e = d.P(me.x, me.y), dx = e[0] - t1[0], dz = e[2] - t1[2], L = Math.hypot(dx, dz) || 1, len = 0.7 - v * 1.1, E: V3 = [t1[0] + (dx / L) * 0.34, t1[1] + len * 0.42, t1[2] + (dz / L) * 0.34]; d.gay([t1[0] - (dx / L) * 0.06, t1[1] - len * 0.07, t1[2] - (dz / L) * 0.06], E, 0.015, '#d9b061'); if (v > 0.05) d.dayVong(E, [E[0] + (e[0] - E[0]) * v, Math.max(0.12, E[1] * (1 - v) + 0.15), E[2] + (e[2] - E[2]) * v], -0.12, 0.007, '#e9d3a0', 9); else d.day([E, [E[0] + 0.03, E[1] - 0.14, E[2] + 0.02], [E[0] + 0.01, E[1] - 0.32, E[2] + 0.05], [E[0] + 0.05, E[1] - 0.48, E[2] + 0.03]], 0.007, '#e9d3a0'); } }
    for (const o of [me, ...foes]) {
      if (!o.on && o.out <= 0) continue; const p = d.P(o.x, o.y), weak = clamp(1 - o.e / 45, 0, 1), w1 = clock * (7 - weak * 3) + o.col, ng = 0.04 + weak * 0.32;
      if (o === me && over) { quay3(d, 0, [p[0], 0.17, p[2]], 0, 0, 1.45); d.bongDat(p, 0.24); continue; }
      const roi = o === me ? clamp(1 - giat / 0.3, 0, 1) : 0; if (roi > 0) { quay3(d, 0, [lerp(p[0], t1[0], roi), lerp(p[1], t1[1], roi) + Math.sin(roi * Math.PI) * 0.35, lerp(p[2], t1[2], roi)], o.a, 0.2, 0.3, 0.44 * (1 - roi * 0.45)); continue; }
      d.bongDat(p, 0.2); if (o === me) { const kk = o.e / 100; d.cung(p, 0.33, 1, '#4a3a2c', 0.011); d.cung([p[0], 0.012, p[2]], 0.33, kk, kk > 0.5 ? '#7cc04f' : kk > 0.25 ? '#f3b52f' : '#e5482f', 0.024); if (safe > 0 && Math.sin(clock * 26) < 0) continue; }
      if (o.on) quay3(d, o.col, p, o.a, Math.cos(w1) * ng + clamp(o.vy / (4 * m), -0.22, 0.22), Math.sin(w1) * ng - clamp(o.vx / (4 * m), -0.22, 0.22)); else quay3(d, o.col, [p[0], 0.12, p[2]], o.a, 0, 1.4 * (1 - o.out / 0.8)); if (o.on && dt && Math.random() < 0.05 + Math.hypot(o.vx, o.vy) / (40 * m)) d.bui(o.x, o.y, 1);
    }
    if (!ready) { const kk = (clock * 0.9) % 1; d.mui([O[0] - 0.75, 0, O[2]], Math.PI / 2, 0.35 + kk * 1.15, '#fff3c4', 1 - kk * 0.7); }
    if (joy.on && ready) { const p = d.P(me.x, me.y), L = Math.hypot(joy.x, joy.y); if (L > 0.1) d.mui([p[0] + (joy.x / L) * 0.36, 0, p[2] + (joy.y / L) * 0.36], Math.atan2(joy.x, joy.y), 0.22 + 0.3 * L, '#ffd23f'); }
    d.xem(6, 2.15, time > 3 && giat < 0.8 + 0 * downed, { tu: -2.05, den: 2.05, x: q.x, y: q.y });
  };
  const vach = (c: Ctx) => { const q = C(), m = M3(); c.fillStyle = 'rgba(255,232,190,.35)'; c.strokeStyle = 'rgba(255,252,240,.95)'; c.lineWidth = 0.05 * m; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 0.025 * m; c.beginPath(); c.arc(q.x, q.y, q.r * 0.25, 0, TAU); c.stroke(); };
  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'nha', nghieng: s.h > s.w ? 45 : 38, tron: true, met: M3, khung: () => { const q = C(), r = q.r * 1.02; return [q.x - r, q.y - r - (ready ? 0 : 0.7 * M3()), q.x + r, q.y + r]; }, rong: () => { const q = C(), r = 2.4 * M3(); return [q.x - r, q.y - r, q.x + r, q.y + r]; }, cao: 0.6, sat: 1, theo: 0.18, le: s.h > s.w ? [0.22, 0.2] : [0.2, 0.1], vach, ve: ve3 },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.2, 'nau', 66);
      const q = C();
      c.fillStyle = 'rgba(255,232,190,.25)'; c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * K, 0, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,252,240,.5)'; c.beginPath(); c.ellipse(q.x, q.y, q.r * 0.25, q.r * 0.25 * K, 0, 0, TAU); c.stroke();
    },
    frame(dt, c) {
      K = s.san ? 1 : 0.62; step(dt);
      const q = C(), sz = size(); if (!s.ve3(c)) { banNho(c);
      for (const p of whips) if (p.on && (p.t > 2 || Math.sin(clock * 16) > 0)) whip(c, p.x, p.y, sz * 0.62, clock);
      const all = [me, ...foes].filter((t) => t.on || t.out > 0).sort((a, b) => a.y - b.y);
      for (const t of all) {
        const weak = clamp(1 - t.e / 45, 0, 1);
        const lean = t.on ? Math.sin(clock * (7 - weak * 3) + t.col) * (0.04 + weak * 0.34) + clamp(t.vx / 900, -0.25, 0.25) : 1.4 * (1 - t.out / 0.8);
        if (t === me && over) { shade(c, t.x, t.y, sz * 0.5); top(c, t.x, t.y, sz, 1.45, 0, TOP_COLORS[0]); continue; }
        const roi = t === me ? clamp(1 - giat / 0.3, 0, 1) : 0; // vừa giật dây: con quay bay từ tay xuống vòng
        if (roi > 0) { top(c, lerp(t.x, tayQ[0], roi), lerp(t.y, tayQ[1] + sz * 0.3, roi) - Math.sin(roi * Math.PI) * sz * 0.4, sz * (1 - roi * 0.4), 0.3, t.a, TOP_COLORS[t.col]); continue; }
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
        const k = (clock * 0.9) % 1; // mũi tên chỉ hướng giật dây
        c.strokeStyle = '#fff3c4'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 1 - k;
        const ax = q.x - sz + k * sz * 2.4, ay = q.y; c.beginPath(); c.moveTo(q.x - sz, ay); c.lineTo(ax, ay); c.moveTo(ax - 13, ay - 12); c.lineTo(ax, ay); c.lineTo(ax - 13, ay + 12); c.stroke(); c.globalAlpha = 1;
      }
      if (joy.on && ready) { c.strokeStyle = INK; c.globalAlpha = 0.5; c.lineWidth = 3; c.beginPath(); c.moveTo(me.x, me.y); c.lineTo(me.x + joy.x * sz * 0.9, me.y + joy.y * sz * 0.9 * K); c.stroke(); c.globalAlpha = 1; } }
      if (ready && !over) veJoy(c, s.w, s.h, joy, time < 5 && s.fresh, clock);
      if (!over) s.prompt(!ready ? 'Vuốt thật nhanh để giật dây' : time < 5 && s.fresh ? 'Kéo cần tròn để lái, nhặt roi cho quay khỏe' : me.e < 22 ? 'Sắp đổ! Nhặt roi mau' : '', ready && me.e < 22);
    },
    down(x, y, n) { if (!ready) { swipeX = x; swipeY = y; swipeT = clock; } else if (!joy.down(x, y, n)) return false; },
    move(x, y, n) { joy.move(x, y, n); },
    chamMan: true, nhieuNgon: true, tam: () => (ready ? [me.x, me.y] : [C().x, C().y - (s.san ? 0 : C().r * 0.7)]),
    soi: () => ({ ready, me: [me.x, me.y], e: me.e, on: me.on, foes: foes.filter((f) => f.on).map((f) => [f.x, f.y]), whips: whips.filter((p) => p.on).map((p) => [p.x, p.y]), over, time }),
    phim(x, y) { if (ready) joy.phim(x, y); },
    up(x, y, ok, n) {
      if (ready) { joy.up(n); return; }
      const d = dist({ x, y }, { x: swipeX, y: swipeY });
      if (ok && d > 40) start(clamp(d / Math.max(0.04, clock - swipeT) / (s.w * 5), 0, 1));
    },
  };
}

export const info: Info = {
  id: 'danh-quay', stats: ['giây', 'hạ'], lead: 'Quay của tớ đứng', unit: 'giây',
  luotGiay: 90,
  goals: [14, 20, 41, 48], thu: 8, goalText: (n) => `Giữ quay đứng ${n} giây`,
  titles: ['Quay còn lảo đảo', 'Quay đã êm', 'Quay tít mù', 'Chúa tể vòng quay', 'Quay thần không đổ'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
