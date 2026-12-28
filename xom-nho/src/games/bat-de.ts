// Bịt mắt bắt dê: chỉ thấy lờ mờ quanh chân mình, nghe tiếng "be be" mà lần tới. Vồ một cái cho nhanh, gõ mõ cho dê kêu; con dê đực thì biết húc lại.
import { phat, sfx } from '../audio.ts';
import { BI, FRIENDS, HOA, INK, TEO, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { paintCourt, shade } from '../art/props.ts';
import { nutTo } from '../art/hoi.ts';
import { goat } from '../art/que.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, rand } from '../engine/util.ts';

interface De { x: number; y: number; vx: number; vy: number; tx: number; ty: number; dir: number; nhip: number; keu: number; met: number; chay: number; xong: number; /** Dê đực: đang lấy đà hay đang lao, và bao lâu nữa mới húc tiếp. */ da: number; lao: number; nghi: number }
interface Song { x: number; y: number; t: number; gia: boolean; chu?: string }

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
  let vo = -1, vx = 0, vy = 0, nam = 0, voNghi = 0, moNghi = 0, nVo = 0, nMo = 0, daVo = 0, daMo = 0, trungVo = false; // vồ tới đâu, nằm sấp bao lâu, gõ mõ còn chờ mấy giây
  const nut = (i: number) => { const W = Math.min(132, s.w * 0.33), H = Math.min(58, s.h * 0.085); return { x: s.w - W - 12, y: s.h - 16 - H - i * (H + 10), w: W, h: H }; };
  /** Lao người ra trước mà ôm. Ôm hụt thì nằm sấp một lúc. */
  const voDe = () => { if (over || vo >= 0 || nam > 0 || voNghi > 0) return; const k = Math.hypot(joy.x, joy.y); let a = k > 0.2 ? Math.atan2(joy.y, joy.x) : me.dir > 0 ? 0 : Math.PI; const g = des.filter((d) => d.xong <= 0 && dist(d, me) < 105 * u).sort((p, q) => dist(p, me) - dist(q, me))[0]; if (g) a = Math.atan2(g.y - me.y, g.x - me.x); vx = Math.cos(a); vy = Math.sin(a); if (Math.abs(vx) > 0.1) me.dir = Math.sign(vx); vo = 0; nVo = 1; daVo++; trungVo = false; if (!phat('vut', { to: 0.7 })) sfx.whoosh(); };
  /** Gõ mõ tre: con nào nghe cũng kêu lên một tiếng. */
  const goMo = () => { if (over || moNghi > 0) return; moNghi = 7; nMo = 1; daMo++; for (const t of [0, 0.13, 0.26]) if (!phat('phach', { to: 0.7, tre: t, cao: 3 })) sfx.tick(); s.float('Cốc cốc cốc!', me.x, me.y - 92 * u, '#ffe0a0', 20, 0.8); des.forEach((d, i) => { if (d.xong <= 0) d.keu = 0.35 + i * 0.3; }); };
  const trong = (o: { x: number; y: number }, k = 1) => Math.hypot((o.x - O.x) / O.rx, (o.y - O.y) / O.ry) < k;
  const cho = (d: De) => { for (let i = 0; i < 30; i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 0.86; d.tx = O.x + Math.cos(a) * O.rx * r; d.ty = O.y + Math.sin(a) * O.ry * r; if (Math.hypot(d.tx - me.x, d.ty - me.y) > 130 * u) return; } };
  const des: De[] = Array.from({ length: MUC_DE.so[l] }, (_, i) => { const d: De = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, dir: 1, nhip: 0, keu: 0.7 + i * 0.6, met: 0, chay: 0, xong: 0, da: 0, lao: 0, nghi: 3 }; cho(d); d.x = d.tx; d.y = d.ty; cho(d); return d; });

  const step = (dt: number) => {
    clock += dt; mach = Math.max(0, mach - dt * 3);
    for (const q of songs) q.t += dt;
    while (songs.length && songs[0].t > 1.3) songs.shift();
    mo += ((over ? 0 : 1) - mo) * Math.min(1, dt * 4);
    if (over) return;
    left -= dt;
    voNghi = Math.max(0, voNghi - dt); moNghi = Math.max(0, moNghi - dt); nVo = Math.max(0, nVo - dt * 5); nMo = Math.max(0, nMo - dt * 5); nam = Math.max(0, nam - dt);
    if (vo >= 0) { vo += dt; const nx = me.x + vx * 400 * u * dt, ny = me.y + vy * 400 * u * dt; if (trong({ x: nx, y: ny }, 0.93)) { me.x = nx; me.y = ny; } if (vo > 0.3) { vo = -1; voNghi = 0.5; if (!trungVo) { nam = 0.7; if (!phat('vatnga', { to: 0.55 })) sfx.slap(0.6); s.puff(me.x, me.y, 8, 6); s.float('Vồ hụt rồi!', me.x, me.y - 66 * u, '#ffb0a0', 22, 0.8); if (Math.random() < 0.5) phat('cuoi', { to: 0.5, tre: 0.1 }); } } }
    const lx = Math.hypot(joy.x, joy.y);
    me.chay = lx > 0.2 && vo < 0 && nam <= 0;
    if (me.chay) {
      const v = 132 * u * Math.min(1, lx * 1.2);
      const nx = me.x + (joy.x / lx) * v * dt, ny = me.y + (joy.y / lx) * v * dt;
      if (Math.abs(joy.x) > 0.2) me.dir = Math.sign(joy.x);
      if (trong({ x: nx, y: ny }, 0.93)) { me.x = nx; me.y = ny; } else { // chạm vòng người thì các bạn đẩy vào
        me.x += (O.x - me.x) * 0.05; me.y += (O.y - me.y) * 0.05;
        if (dem <= 0) { dem = 1.4; sfx.tick(); s.float('Vào trong này!', me.x, me.y - 70 * u, '#fff3c4', 20, 0.8); }
      }
      me.nhip += v * dt * 0.11;
      if ((buoc += dt) > 0.24) { buoc = 0; sfx.step(); }
    }
    dem = Math.max(0, dem - dt);
    for (const d of des) {
      if (d.xong > 0) { if ((d.xong -= dt) <= 0) { cho(d); d.x = d.tx; d.y = d.ty; cho(d); d.keu = 0.3; d.met = 0; } continue; }
      const xa = Math.hypot(d.x - me.x, d.y - me.y), so = 92 * u;
      d.met = Math.max(0, d.met - dt); d.nghi = Math.max(0, d.nghi - dt);
      if (l > 0 && d === des[1]) { // dê đực: đứng đối mặt với nó là nó lấy đà húc
        if (d.da > 0) { d.da -= dt; if (d.da <= 0) { d.lao = 0.55; const a = Math.atan2(me.y - d.y, me.x - d.x); d.vx = Math.cos(a); d.vy = Math.sin(a); if (Math.abs(d.vx) > 0.1) d.dir = Math.sign(d.vx); if (!phat('vut', { to: 0.5, cao: -4 })) sfx.whoosh(); } continue; }
        if (d.lao > 0) { d.lao -= dt; const nx = d.x + d.vx * 300 * u * dt, ny = d.y + d.vy * 300 * u * dt; if (trong({ x: nx, y: ny }, 0.9)) { d.x = nx; d.y = ny; } d.nhip += 40 * dt; if (dist(d, me) < 40 * u && nam <= 0) { d.lao = 0; nam = 1; vo = -1; const nx2 = me.x + d.vx * 46 * u, ny2 = me.y + d.vy * 46 * u; if (trong({ x: nx2, y: ny2 }, 0.93)) { me.x = nx2; me.y = ny2; } if (!phat('dap', { to: 1 })) sfx.slap(1); s.shake(0.2); navigator.vibrate?.(50); phat('oa', { to: 0.4, tre: 0.1, cao: 3 }); phat('cuoi', { to: 0.6, tre: 0.5 }); s.float('Dê đực húc vào mông!', me.x, me.y - 80 * u, '#ffb0a0', 24, 1.2); } if (d.lao <= 0) { d.met = 2.2; d.nghi = rand(6, 9) - l; cho(d); } continue; }
        if (d.nghi <= 0 && d.met <= 0 && nam <= 0 && xa > 45 * u && xa < 130 * u && Math.sign(me.x - d.x) === d.dir) { d.da = [0.9, 0.8, 0.65, 0.55][l]; d.chay = 0; songs.push({ x: d.x, y: d.y, t: 0, gia: true, chu: 'BE É É!' }); if (!phat('de', { to: 0.9, cao: -6 })) sfx.be(1, 0); s.float('Dê đực kìa, né!', me.x, me.y - 92 * u, '#ffd23f', 22, 0.8); continue; }
      }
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
      if (dist(d, me) < (vo >= 0 ? 52 : 33) * u && nam <= 0) {
        got++; if (vo >= 0) trungVo = true; d.xong = 1.1; d.chay = 0; mach = 1; sfx.close(); phat('cuoi', { to: 0.6, tre: 0.5 }); navigator.vibrate?.(35); s.puff(d.x, d.y, 10, 6, '#fff3c4');
        s.float(vo >= 0 ? 'Vồ trúng dê!' : ['Bắt được dê!', 'Trúng rồi!', 'Dê đây này!'][got % 3], d.x, d.y - 60 * u, '#ffd23f', 28, 1); s.stat(0, got);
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
      if (!over) s.prompt(got === 0 && mong ? (clock < 3 ? 'Kéo ngón tay để đi' : 'Nghe "be be" ở đâu thì chạy tới đó') : mong && got && !daVo ? 'Tới gần thì bấm Vồ, ôm luôn con dê!' : mong && got > 1 && !daMo ? 'Bấm Gõ mõ là con dê nào cũng kêu lên' : '');
      vong(c, false);
      const xep = [{ y: me.y, ve: () => { shade(c, me.x, me.y, 18 * u); const ng = vo >= 0 ? Math.min(1, vo * 7) * 1.15 : nam > 0 ? 1.5 * Math.min(1, nam * 6) : 0; if (ng) { c.save(); c.translate(me.x, me.y - (vo >= 0 ? Math.sin((vo / 0.3) * Math.PI) * 26 * u : 0)); c.rotate(ng * me.dir); kid(c, 0, 0, 84 * u, MAT, { view: 'front', stride: 0, running: false, arm: 1, mood: nam > 0 ? 'lo' : 'cuoi' }); c.restore(); return; } kid(c, me.x, me.y, 84 * u, MAT, { view: 'front', stride: me.nhip, running: me.chay, arm: 0.85, mood: mach > 0 ? 'cuoi' : 'vui' }); } },
        ...des.map((d) => ({ y: d.y, ve: () => { if (d.xong > 0 && d.xong < 0.35) return; shade(c, d.x, d.y, 20 * u); if (d.da > 0) { c.fillStyle = 'rgba(200,170,120,.7)'; for (const q of [0, 1, 2]) { c.beginPath(); c.arc(d.x - d.dir * (22 + q * 9 + ((clock * 60) % 9)) * u, d.y - q * 3 * u, (5 - q) * u, 0, TAU); c.fill(); } } goat(c, d.x + (d.da > 0 ? Math.sin(clock * 50) * 2 * u - d.dir * 6 * u : 0), d.y - (d.xong > 0 ? Math.abs(Math.sin(clock * 12)) * 9 : 0), (l > 0 && d === des[1] ? 67 : 58) * u, d.dir, d.xong > 0 ? 0 : d.nhip, ['#fffaf0', '#c98f5a', '#8a8078'][des.indexOf(d) % 3]); } }))];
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
        const chu = q.chu ?? (q.gia ? 'Be… hí hí' : 'Be be!'), y = q.y - (44 + k * 14) * u; c.strokeText(chu, q.x, y); c.fillStyle = q.gia ? '#ffb0a0' : '#fff3c4'; c.fillText(chu, q.x, y);
        c.globalAlpha = 1;
      }
      if (!over) { veJoy(c, w, h, joy, got === 0 && !me.chay, clock); const a = nut(0), b = nut(1); nutTo(c, a.x, a.y, a.w, a.h, 'Vồ!', voNghi > 0 || nam > 0 ? '#9a8a78' : '#c23a24', nVo, 23); nutTo(c, b.x, b.y, b.w, b.h, moNghi > 0 ? `Mõ ${Math.ceil(moNghi)}` : 'Gõ mõ', moNghi > 0 ? '#9a8a78' : '#1f6f66', nMo, 18); }
    },
    chamMan: true, tam: () => [me.x, me.y - 30 * u],
    down: (x, y) => { for (const i of [0, 1]) { const b = nut(i); if (x > b.x - 6 && x < b.x + b.w + 8 && y > b.y - 4 && y < b.y + b.h + 4) { if (i) goMo(); else voDe(); return; } } joy.down(x, y); }, space: (d) => { if (d) voDe(); }, phu: (_k, d) => { if (d) goMo(); }, soi: () => ({ me: [me.x, me.y], de: des.map((d) => [d.x, d.y, d.xong > 0]), nam, vo, da: des[1]?.da ?? 0, lao: des[1]?.lao ?? 0, got, left, over, moNghi }), move: (x, y) => joy.move(x, y), up: () => joy.up(), phim: (x, y) => joy.phim(x, y),
  };
}

export const info: Info = {
  id: 'bat-de', stats: ['dê', 'giây'], lead: 'Bịt mắt mà tớ bắt được', unit: 'con dê',
  luotGiay: 0,
  goals: [12, 19, 20, 26], thu: 3, goalText: (n, l) => `Bắt ${n} con dê trong ${GIAY} giây${['', '', ', Tèo giả tiếng dê', ', khăn dày, dê nhanh'][l]}`,
  titles: ['Ôm nhầm không khí', 'Nghe ra tiếng dê', 'Tai thính chân nhanh', 'Dê nào cũng sợ', 'Vua bắt dê hội làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
