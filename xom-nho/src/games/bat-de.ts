// Bịt mắt bắt dê: chỉ thấy lờ mờ quanh chân mình, nghe tiếng "be be" mà lần tới.
import { phat, sfx } from '../audio.ts';
import { BI, FRIENDS, HOA, INK, TEO, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { paintCourt, shade } from '../art/props.ts';
import { goat } from '../art/que.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, rand } from '../engine/util.ts';

interface De { x: number; y: number; vx: number; vy: number; tx: number; ty: number; dir: number; nhip: number; keu: number; met: number; chay: number; xong: number }
interface Song { x: number; y: number; t: number; gia: boolean }

export const GIAY = 60;
const MAT: KidLook = { ...BI, hat: 'bitmat' };
/** Theo mức: số dê, tầm nhìn quanh chân, tốc độ dê, mấy giây kêu một lần. */
const MUC_DE = { so: [2, 2, 2, 3], tam: [104, 84, 68, 56], chay: [58, 88, 112, 128], keu: [1.25, 1.7, 2.15, 2.5] };

export function create(s: Stage): Game {
  const u = Math.min(s.w / 390, s.h / 700), l = Math.min(3, s.level), joy = new Joy();
  const O = { x: s.w / 2, y: s.h * 0.56, rx: s.w * 0.44, ry: s.h * 0.31 };
  const me = { x: O.x, y: O.y + O.ry * 0.3, nhip: 0, chay: false, dir: 1 };
  const tam = MUC_DE.tam[l] * u;
  let left = GIAY, got = 0, clock = 0, over = false, dem = 0, gia = 6, mach = 0, mo = 0, buoc = 0;
  const songs: Song[] = [], mong = s.fresh;
  const trong = (o: { x: number; y: number }, k = 1) => Math.hypot((o.x - O.x) / O.rx, (o.y - O.y) / O.ry) < k;
  const cho = (d: De) => { for (let i = 0; i < 30; i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 0.86; d.tx = O.x + Math.cos(a) * O.rx * r; d.ty = O.y + Math.sin(a) * O.ry * r; if (Math.hypot(d.tx - me.x, d.ty - me.y) > 130 * u) return; } };
  const des: De[] = Array.from({ length: MUC_DE.so[l] }, (_, i) => { const d: De = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, dir: 1, nhip: 0, keu: 0.7 + i * 0.6, met: 0, chay: 0, xong: 0 }; cho(d); d.x = d.tx; d.y = d.ty; cho(d); return d; });

  const step = (dt: number) => {
    clock += dt; mach = Math.max(0, mach - dt * 3);
    for (const q of songs) q.t += dt;
    while (songs.length && songs[0].t > 1.3) songs.shift();
    mo += ((over ? 0 : 1) - mo) * Math.min(1, dt * 4);
    if (over) return;
    left -= dt;
    const lx = Math.hypot(joy.x, joy.y);
    me.chay = lx > 0.2;
    if (me.chay) {
      const v = 132 * u * Math.min(1, lx * 1.2);
      const nx = me.x + (joy.x / lx) * v * dt, ny = me.y + (joy.y / lx) * v * dt;
      if (Math.abs(joy.x) > 0.2) me.dir = Math.sign(joy.x);
      if (trong({ x: nx, y: ny }, 0.93)) { me.x = nx; me.y = ny; } else { // chạm vòng người thì các bạn đẩy vào
        me.x += (O.x - me.x) * 0.05; me.y += (O.y - me.y) * 0.05;
        if (dem <= 0) { dem = 1.4; sfx.tick(); s.float('Vô trong này!', me.x, me.y - 70 * u, '#fff3c4', 20, 0.8); }
      }
      me.nhip += v * dt * 0.11;
      if ((buoc += dt) > 0.24) { buoc = 0; sfx.step(); }
    }
    dem = Math.max(0, dem - dt);
    for (const d of des) {
      if (d.xong > 0) { if ((d.xong -= dt) <= 0) { cho(d); d.x = d.tx; d.y = d.ty; cho(d); d.keu = 0.3; d.met = 0; } continue; }
      const xa = Math.hypot(d.x - me.x, d.y - me.y), so = 92 * u;
      d.met = Math.max(0, d.met - dt);
      if (xa < so && d.met <= 0 && d.chay <= 0) { d.chay = 0.75; const a = Math.atan2(d.y - me.y, d.x - me.x) + rand(-0.9, 0.9); d.tx = d.x + Math.cos(a) * 200 * u; d.ty = d.y + Math.sin(a) * 200 * u; }
      if (d.chay > 0 && (d.chay -= dt) <= 0) { d.met = [2.6, 1.9, 1.5, 1.25][l]; cho(d); } // chạy một đoạn là mệt, phải nghỉ
      const v = (d.chay > 0 ? MUC_DE.chay[l] * 1.35 : d.met > 0 ? MUC_DE.chay[l] * 0.35 : MUC_DE.chay[l] * 0.7) * u, dx = d.tx - d.x, dy = d.ty - d.y, k = Math.hypot(dx, dy);
      if (k < 8) cho(d);
      else {
        const nx = d.x + (dx / k) * v * dt, ny = d.y + (dy / k) * v * dt;
        if (trong({ x: nx, y: ny }, 0.9)) { d.x = nx; d.y = ny; } else cho(d);
        if (Math.abs(dx) > 6) d.dir = Math.sign(dx); d.nhip += v * dt * 0.13;
      }
      if ((d.keu -= dt) <= 0) {
        d.keu = MUC_DE.keu[l] * rand(0.8, 1.2); songs.push({ x: d.x, y: d.y, t: 0, gia: false });
        const g = clamp(1.25 - xa / (O.rx * 2), 0.35, 1); sfx.be(g, clamp((d.x - me.x) / O.rx, -1, 1));
      }
      if (dist(d, me) < 33 * u) {
        got++; d.xong = 1.1; d.chay = 0; mach = 1; sfx.close(); phat('cuoi', { to: 0.6, tre: 0.5 }); navigator.vibrate?.(35); s.puff(d.x, d.y, 10, 6, '#fff3c4');
        s.float(['Bắt được dê!', 'Trúng rồi!', 'Dê đây này!'][got % 3], d.x, d.y - 60 * u, '#ffd23f', 28, 1); s.stat(0, got);
      }
    }
    if (l >= 2 && (gia -= dt) <= 0) { gia = rand(4, 6.5) - l * 0.5; const a = rand(0, TAU); songs.push({ x: O.x + Math.cos(a) * O.rx * 0.8, y: O.y + Math.sin(a) * O.ry * 0.8, t: 0, gia: true }); if (!phat('de', { to: 0.55, cao: 7 })) sfx.hum(0.9); phat('cuoi', { to: 0.35, tre: 0.8, cao: 2 }); } // Tèo giả tiếng dê
    s.stat(1, Math.max(0, Math.ceil(left)));
    if (left <= 0) { over = true; s.finish(got, 'hết giờ', 1.3); }
  };

  const vong = (c: Ctx, truoc: boolean) => { // các bạn nắm tay thành vòng tròn
    const n = 14, size = 66 * u, looks = [HOA, TEO, ...FRIENDS];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2, y = O.y + Math.sin(a) * O.ry * 1.1;
      if ((Math.sin(a) > 0.2) !== truoc) continue;
      const x = O.x + Math.cos(a) * O.rx * 1.02;
      kid(c, x, y + 8 - Math.abs(Math.sin(clock * 4 + i)) * 4 * (mach + 0.3), size, looks[i % looks.length], { view: truoc ? 'back' : 'front', stride: 0, running: false, arm: mach > 0 ? 1 : 0.4, mood: 'cuoi' });
    }
  };

  return {
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.17, 'nau', 27);
      c.strokeStyle = 'rgba(255,252,240,.8)'; c.lineWidth = 4; c.setLineDash([10, 9]); c.beginPath(); c.ellipse(O.x, O.y, O.rx, O.ry, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s;
      if (!over) s.prompt(got === 0 && mong ? (clock < 3 ? 'Kéo ngón tay để đi' : 'Nghe "be be" ở đâu thì chạy tới đó') : '');
      vong(c, false);
      const xep = [{ y: me.y, ve: () => { shade(c, me.x, me.y, 18 * u); kid(c, me.x, me.y, 84 * u, MAT, { view: 'front', stride: me.nhip, running: me.chay, arm: 0.85, mood: mach > 0 ? 'cuoi' : 'vui' }); } },
        ...des.map((d) => ({ y: d.y, ve: () => { if (d.xong > 0 && d.xong < 0.35) return; shade(c, d.x, d.y, 20 * u); goat(c, d.x, d.y - (d.xong > 0 ? Math.abs(Math.sin(clock * 12)) * 9 : 0), 58 * u, d.dir, d.xong > 0 ? 0 : d.nhip, ['#fffaf0', '#c98f5a', '#8a8078'][des.indexOf(d) % 3]); } }))];
      xep.sort((a, b) => a.y - b.y).forEach((q) => q.ve());
      vong(c, true);
      // Khăn bịt mắt: tối dần ra ngoài tầm nhìn
      if (mo > 0.02) {
        const g = c.createRadialGradient(me.x, me.y - 34 * u, tam * 0.55, me.x, me.y - 34 * u, tam * 1.5);
        g.addColorStop(0, 'rgba(66,16,20,0)'); g.addColorStop(1, `rgba(66,16,20,${(l === 0 ? 0.86 : 0.95) * mo})`);
        c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
      for (const q of songs) {
        const k = q.t / 1.3, a = (1 - k) * mo;
        c.globalAlpha = a; c.lineWidth = 5; c.strokeStyle = q.gia ? '#ffb0a0' : '#ffd23f';
        for (const r of [0, 0.32]) { const e = k - r * 0.6; if (e > 0) { c.beginPath(); c.arc(q.x, q.y - 20 * u, (12 + e * 62) * u, 0, TAU); c.stroke(); } }
        c.font = `400 ${22 * u}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round';
        const chu = q.gia ? 'Be… hí hí' : 'Be be!', y = q.y - (44 + k * 14) * u; c.strokeText(chu, q.x, y); c.fillStyle = q.gia ? '#ffb0a0' : '#fff3c4'; c.fillText(chu, q.x, y);
        c.globalAlpha = 1;
      }
      if (!over) veJoy(c, w, h, joy, got === 0 && !me.chay, clock);
    },
    down: (x, y) => joy.down(x, y), move: (x, y) => joy.move(x, y), up: () => joy.up(), phim: (x, y) => joy.phim(x, y),
  };
}

export const info: Info = {
  id: 'bat-de', stats: ['dê', 'giây'], lead: 'Bịt mắt mà tui bắt được', unit: 'con dê',
  luotGiay: 0,
  goals: [12, 18, 18, 23], thu: 3, goalText: (n, l) => `Bắt ${n} con dê trong ${GIAY} giây${['', '', ', Tèo giả tiếng dê', ', khăn dày, dê nhanh'][l]}`,
  titles: ['Ôm nhầm không khí', 'Nghe ra tiếng dê', 'Tai thính chân nhanh', 'Dê nào cũng sợ', 'Vua bắt dê hội làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
