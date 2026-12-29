// Rồng rắn lên mây: dắt đoàn đi đón bạn, người đứng đầu che cho người cuối.
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, DOCTOR, FRIENDS, INK, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { paintCourt, shade, speech } from '../art/props.ts';
import { house } from '../art/scenery.ts';
import { nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { laThuoc, nhaTranh } from './san/do.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, pick, rand } from '../engine/util.ts';

const SONG = ['Rồng rắn lên mây', 'Có cây lúc lắc', 'Có nhà hiển vinh', 'Thầy thuốc có nhà hay không?'];
const TOTAL = 90;

export function create(s: Stage): Game {
  const joy = new Joy(), chan = chanChay(0.2);
  const U = () => Math.min(s.w / 390, s.h / 470), hep = () => Math.min(s.w / 2 - 30, 260 * U());
  const top = () => s.h * 0.29;
  const head = { x: s.w / 2, y: s.h * 0.72, stride: 0, moving: false, dx: 0, dy: -1 };
  // Vết chân của người đầu; người thứ i đứng ở điểm cách đầu i bước.
  const trail: { x: number; y: number }[] = Array.from({ length: 500 }, () => ({ x: head.x, y: head.y }));
  let ti = 0, acc = 0;
  const GAP = 7; // số vết chân giữa hai người, mỗi vết cách nhau 4 điểm ảnh
  const line: KidLook[] = [FRIENDS[0], FRIENDS[1], FRIENDS[2]];
  const waiting = Array.from({ length: 3 }, () => ({ x: 0, y: 0, look: FRIENDS[0], t: 0 }));
  const doc = { x: s.w / 2, y: top() + 6, mode: 'hat' as 'hat' | 'duoi' | 'choang' | 'dat' | 'nhat', t: 0, stride: 0, prize: null as KidLook | null };
  let left = TOTAL, best = 4, clock = 0, verse = 0, over = false, chase = [0, 1, 3, 5][s.level] ?? 0, blocks = 0, seen = false;

  // Người đầu giang tay thì chặn được rộng hơn; nhặt được nắm lá thuốc thì vãi ra cho thầy mải nhặt
  const la = { x: 0, y: 0, co: false, cho: 5 }, vai = { x: 0, y: 0, t: 0 }; let giang = 0, giangNghi = 0, thuoc = 0, nG = 0, nT = 0, soGiang = 0;
  const nut = (i: number) => { const W = Math.min(138, s.w * 0.35), H = Math.min(56, s.h * 0.09); return { x: s.w - W - 12, y: s.h - 16 - H - i * (H + 10), w: W, h: H }; };
  const giangTay = () => { nG = 1; if (over || giangNghi > 0) return; giang = 0.95; giangNghi = 3.4; soGiang++; phat('vut', { to: 0.35 }); phat('ne', { to: 0.3 }); };
  const vaiThuoc = () => {
    nT = 1; if (over || !thuoc) return; thuoc = 0; la.cho = 7; vai.t = 2.8; vai.x = clamp(doc.x + (head.x - doc.x) * 0.25, 30, s.w - 30); vai.y = clamp(doc.y + (head.y - doc.y) * 0.25, top() + 30, s.h - 20); phat('vut', { to: 0.5 }); s.puff(vai.x, vai.y, 9, 5, '#7fae4a');
    if (doc.mode === 'duoi') { doc.mode = 'nhat'; s.float('Ôi, thuốc quý của thầy!', doc.x, doc.y - 66 * U(), '#ffd23f', 21, 1.4); phat('cuoi', { to: 0.6, tre: 0.3 }); } else s.float('Thầy đang ở nhà, phí mất nắm lá!', s.w / 2, s.h * 0.5, '#ffe0b0', 18, 1);
  };
  const veLa = (c: Ctx, x: number, y: number, r: number) => { c.strokeStyle = INK; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.36; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 2 ? '#5f9a3c' : '#86bd52'; c.beginPath(); c.ellipse(r * 0.8, 0, r * 0.62, r * 0.24, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#d9b061'; c.beginPath(); c.roundRect(x - r * 0.3, y - r * 0.32, r * 0.6, r * 0.34, 3); c.fill(); c.stroke(); };
  const place = (k: (typeof waiting)[number]) => {
    for (let i = 0; i < 12; i++) { k.x = s.w / 2 + rand(-1, 1) * hep(); k.y = rand(top() + 70, s.h - 30); if (dist(k, head) > 110) break; }
    k.look = pick(FRIENDS); k.t = -rand(2.4, 5); // lát sau mới có bạn mới chạy ra
  };
  waiting.forEach((k) => { place(k); k.t = 0; });
  trail.forEach((p, i) => { p.x = head.x; p.y = head.y + i * 4; });
  ti = 0;
  const at = (i: number) => trail[(ti + i * GAP) % trail.length];
  const tail = () => at(line.length);

  const end = (sub: string) => {
    over = true;
    s.finish(line.length + 1, sub);
  };

  const step = (dt: number) => {
    clock += dt;
    if (over) return;
    left -= dt;
    const u = U(); giang = Math.max(0, giang - dt); giangNghi = Math.max(0, giangNghi - dt); nG = Math.max(0, nG - dt * 5); nT = Math.max(0, nT - dt * 5); vai.t = Math.max(0, vai.t - dt);
    if (la.co) { if (dist(la, head) < 30 * u) { la.co = false; thuoc = 1; sfx.pickup(); s.float('Nhặt được nắm lá thuốc!', head.x, head.y - 62 * u, '#b9f07c', 19, 1); } } else if (!thuoc && (la.cho -= dt) <= 0) { la.co = true; for (let i = 0; i < 9; i++) { la.x = s.w / 2 + rand(-0.9, 0.9) * hep(); la.y = rand(top() + 70, s.h - 150); if (dist(la, head) > 90) break; } }
    head.moving = Math.hypot(joy.x, joy.y) > 0.25;
    if (head.moving) {
      const d = Math.hypot(joy.x, joy.y), v = (giang > 0 ? 74 : 128) * u * dt;
      head.dx = joy.x / d; head.dy = joy.y / d;
      const ox = head.x, oy = head.y;
      head.x = clamp(head.x + head.dx * v, 16, s.w - 16);
      head.y = clamp(head.y + head.dy * v, top() + 36, s.h - 10);
      const went = Math.hypot(head.x - ox, head.y - oy);
      head.stride += went * 0.12; acc += went;
      while (acc >= 4 * u) { acc -= 4 * u; ti = (ti - 1 + trail.length) % trail.length; trail[ti].x = head.x; trail[ti].y = head.y; }
      seen = true;
    }
    for (const k of waiting) {
      k.t += dt;
      if (k.t > 0 && dist(k, head) < 27 * u && line.length < 60) {
        line.push(k.look); place(k); best = Math.max(best, line.length + 1);
        sfx.pickup(); s.float('Nối đuôi!', head.x, head.y - 58 * u, '#b9f07c', 20, 0.7);
      }
    }
    stepDoctor(dt, u); chan(dt, head.moving || doc.mode === 'duoi');
    s.stat(0, line.length + 1); s.stat(1, Math.max(0, Math.ceil(left)));
    if (left <= 0) end(`dài nhất ${best} người`);
  };

  const stepDoctor = (dt: number, u: number) => {
    const home = { x: s.w / 2, y: top() + 8 };
    const go = (t: { x: number; y: number }, v: number) => { const d = dist(doc, t); if (d < 2) return true; const m = Math.min(d, v * dt); doc.x += ((t.x - doc.x) / d) * m; doc.y += ((t.y - doc.y) / d) * m; doc.stride += m * 0.12; return false; };
    doc.t += dt;
    if (doc.mode === 'hat') { // hát đồng dao, lúc này an toàn
      go(home, 110 * u);
      verse = Math.min(SONG.length - 1, Math.floor(doc.t / 1.7));
      if (doc.t > 7.6) { doc.mode = 'duoi'; doc.t = 0; chase++; blocks = 0; sfx.drum(1); s.float('Có nhà! Xin khúc đuôi!', s.w / 2, top() + 30, '#ffb0a0', 25, 1.5); }
    } else if (doc.mode === 'duoi') {
      go(tail(), Math.min(168, 104 + chase * 8) * u);
      if (dist(doc, head) < (giang > 0 ? 82 : 36) * u) {
        giang = Math.min(giang, 0.3);
        doc.mode = 'choang'; doc.t = 0; blocks++;
        const d = dist(doc, head) || 1, kx = (doc.x - head.x) / d, ky = (doc.y - head.y) / d;
        doc.x = clamp(doc.x + kx * 46 * u, 16, s.w - 16); doc.y = clamp(doc.y + ky * 46 * u, top() + 20, s.h - 10);
        if (blocks >= 2) { line.push(pick(FRIENDS), pick(FRIENDS)); best = Math.max(best, line.length + 1); }
        sfx.reo(); s.float(blocks >= 2 ? 'Thầy chịu thua! +2 bạn' : 'Chặn được!', doc.x, doc.y - 60 * u, '#ffd23f', 25);
      } else if (dist(doc, tail()) < 21 * u && line.length) {
        const cut = Math.min(line.length, 1 + Math.floor(line.length / 5)); // đoàn càng dài, khúc đuôi bị xin càng to
        doc.prize = line[line.length - 1]; line.length -= cut; doc.mode = 'dat'; doc.t = 0;
        sfx.caught(); s.shake(0.15); s.float(cut > 1 ? `Mất ${cut} khúc đuôi!` : 'Mất đuôi!', doc.x, doc.y - 60 * u, '#ffb0a0', 28);
        if (!line.length) { end('thầy thuốc bắt hết đuôi'); return; }
      } else if (doc.t > 13) { doc.mode = 'hat'; doc.t = 0; }
    } else if (doc.mode === 'nhat') { go(vai, 150 * u); if (vai.t <= 0) { doc.mode = 'duoi'; if (doc.t > 11.5) doc.t = 11.5; } }
    else if (doc.mode === 'choang') { if (doc.t > 1.5) { doc.mode = blocks >= 2 ? 'hat' : 'duoi'; doc.t = blocks >= 2 ? 1 : 3; } }
    else if (go(home, 100 * u)) { doc.prize = null; doc.mode = 'hat'; doc.t = 2; }
  };

  // ---------- Sân 3D ----------
  let yawDau = Math.PI;
  const ve3 = (d: San3D, c: Ctx) => {
    const { w } = s, u = U(), size = 62 * u, tl = tail(), danger = doc.mode === 'duoi' && dist(doc, tl) < 130 * u;
    d.vat('nha-thay', nhaTranh, d.P(w / 2, top() - 86 * u));
    if (la.co) { const p = d.P(la.x, la.y); d.vong(p, (0.36 + Math.sin(clock * 5) * 0.04), '#b9f07c', 0.05); d.vat('la', laThuoc, d.P(la.x, la.y, 6 * u + Math.abs(Math.sin(clock * 3)) * 5 * u), clock, 1.25); }
    if (vai.t > 0) for (let i = 0; i < 5; i++) if (vai.t > i * 0.5) d.vat('la', laThuoc, d.P(vai.x + Math.cos(i * 1.9) * 17 * u, vai.y + Math.sin(i * 1.9) * 15 * u), i, 0.7);
    if (giang > 0) { d.vong(d.P(head.x, head.y), (74 * u) / d.met, '#b9f07c', 9, 0.2); d.vong(d.P(head.x, head.y), (74 * u) / d.met, '#b9f07c', 0.08); }
    if (doc.mode === 'duoi') d.vong(d.P(tl.x, tl.y), (25 * u) / d.met, danger ? '#e5482f' : '#ffd23f', 0.06);
    waiting.forEach((k, i) => { if (k.t > 0) d.kid(k.x, k.y, size * 0.92 * Math.min(1, 0.3 + k.t * 3), k.look, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' }, { cao: Math.abs(Math.sin(clock * 5 + k.x)) * 5 * u, yaw: Math.atan2(head.x - k.x, head.y - k.y), id: `c${i}` }); });
    if (head.moving) yawDau = Math.atan2(head.dx, head.dy);
    for (let i = line.length; i >= 1; i--) { const p = at(i), q = i > 1 ? at(i - 1) : head, x = q.x - p.x, y = q.y - p.y; d.kid(p.x, p.y, size * 0.92, line[i - 1], { view: 'front', stride: head.stride + i, running: head.moving, arm: 0.35, bam: true, noi: doc.mode === 'hat' && i % 3 === 0, mood: i === line.length && danger ? 'lo' : 'vui' }, { yaw: Math.hypot(x, y) > 1 ? Math.atan2(x, y) : yawDau, id: `d${i}` }); }
    d.kid(head.x, head.y, size * 1.08, BI, { view: 'front', stride: head.stride, running: head.moving, arm: 0.55, noi: doc.mode === 'hat' && doc.t < 6.8, mood: danger ? 'lo' : 'cuoi' }, { yaw: yawDau, id: 'ta', dang: giang > 0 ? { tay: [[-34, -72], [34, -72]] } : undefined });
    const nhat = doc.mode === 'nhat' && dist(doc, vai) < 6, chay = doc.mode === 'duoi' || doc.mode === 'dat' || doc.mode === 'nhat';
    if (nhat) d.deo(doc.x, doc.y, size * 1.18, DOCTOR, { nhun: 0.85, nga: Math.sin(clock * 5) * 0.06, tay: [[-13 + Math.sin(clock * 9) * 4, -14], [13 - Math.sin(clock * 9) * 4, -14]], mood: 'cuoi' }, { id: 'thay' });
    else d.kid(doc.x, doc.y, size * 1.18, DOCTOR, { view: 'front', stride: doc.stride, running: chay, arm: 0, noi: doc.mode === 'hat' && doc.t >= 6.8, mood: doc.mode === 'choang' ? 'lo' : doc.mode === 'duoi' ? 'cuoi' : 'thuong' }, { id: 'thay', dang: doc.mode === 'duoi' ? { tay: [[-15, -70], [15, -70]] } : undefined });
    if (doc.prize) d.kid(doc.x + 18 * u, doc.y + 6 * u, size * 0.9, doc.prize, { view: 'front', stride: doc.stride, running: true, arm: 0, mood: 'lo' }, { id: 'bat' });
    if (doc.mode === 'choang') for (let i = 0; i < 3; i++) { const a = clock * 7 + (i * TAU) / 3; d.qua(d.P(doc.x + Math.cos(a) * 15 * u, doc.y + Math.sin(a) * 15 * u, size * 1.26), 0.06, '#ffd23f'); }
    if (!over && doc.mode === 'hat') { const thay = doc.t >= 6.8, o = thay ? doc : head, q = d.man(d.P(o.x, o.y, size * (thay ? 1.3 : 1.2))); speech(c, thay ? 'Thầy có nhà!' : SONG[verse], q[0], q[1], w); }
  };

  return {
    san: { kieu: 'mat', nen: 'co', lang: 'dong', met: () => 51.5 * U(), khung: () => [16, top() + 10, s.w - 16, s.h - 10], sat: s.h > s.w ? 0.68 : 0.8, theo: 0.62, ve: ve3 },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.24, 'co', 82);
      house(c, w * 0.3, h * 0.285, w * 0.4, { tv: false });
      c.fillStyle = '#d5a469'; c.beginPath(); c.ellipse(w / 2, h * 0.3, w * 0.24, h * 0.022, 0, 0, TAU); c.fill();
    },
    frame(dt, c) {
      step(dt);
      const { w } = s, u = U(), size = 62 * u;
      const crew: { x: number; y: number; draw: () => void }[] = [];
      const tl = tail(), danger = doc.mode === 'duoi' && dist(doc, tl) < 130 * u;
      if (!s.ve3(c)) {
      if (la.co) { c.strokeStyle = 'rgba(185,240,124,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(la.x, la.y, (17 + Math.sin(clock * 5) * 2) * u, 8 * u, 0, 0, TAU); c.stroke(); veLa(c, la.x, la.y, 17 * u); }
      if (vai.t > 0) for (let i = 0; i < 5; i++) if (vai.t > i * 0.5) veLa(c, vai.x + Math.cos(i * 1.9) * 17 * u, vai.y + Math.sin(i * 1.9) * 8 * u, 9 * u);
      if (giang > 0) { c.strokeStyle = '#b9f07c'; c.lineWidth = 5; c.fillStyle = 'rgba(185,240,124,.18)'; c.beginPath(); c.ellipse(head.x, head.y, 74 * u, 32 * u, 0, 0, TAU); c.fill(); c.stroke(); }
      if (doc.mode === 'duoi') { c.strokeStyle = danger ? '#e5482f' : '#ffd23f'; c.lineWidth = 4; c.setLineDash([7, 6]); c.beginPath(); c.ellipse(tl.x, tl.y, 24 * u, 11 * u, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
      for (const k of waiting) if (k.t > 0) crew.push({ x: k.x, y: k.y, draw: () => { shade(c, k.x, k.y, 14 * u); kid(c, k.x, k.y - Math.abs(Math.sin(clock * 5 + k.x)) * 5, size * 0.92 * Math.min(1, 0.3 + k.t * 3), k.look, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' }); } });
      for (let i = line.length; i >= 1; i--) {
        const p = at(i), look = line[i - 1];
        crew.push({ x: p.x, y: p.y, draw: () => { shade(c, p.x, p.y, 14 * u); kid(c, p.x, p.y, size * 0.92, look, { view: head.dy < -0.3 ? 'back' : 'front', stride: head.stride + i, running: head.moving, arm: 0.35, bam: true, mood: i === line.length && danger ? 'lo' : 'vui' }); } });
      }
      crew.push({ x: head.x, y: head.y, draw: () => { shade(c, head.x, head.y, 16 * u); kid(c, head.x, head.y, size * 1.08, BI, { view: head.dy < -0.3 && head.moving ? 'back' : 'front', stride: head.stride, running: head.moving, arm: giang > 0 ? 1 : 0.55, mood: danger ? 'lo' : 'cuoi' }); } });
      crew.push({ x: doc.x, y: doc.y, draw: () => {
        shade(c, doc.x, doc.y, 17 * u);
        if (doc.prize) kid(c, doc.x + 18 * u, doc.y + 1, size * 0.9, doc.prize, { view: 'front', stride: doc.stride, running: true, arm: 0, mood: 'lo' });
        if (doc.mode === 'nhat' && dist(doc, vai) < 6) { deo(c, doc.x, doc.y, size * 1.18, DOCTOR, { nhun: 0.85, nga: Math.sin(clock * 5) * 0.06, tay: [[-13 + Math.sin(clock * 9) * 4, -14], [13 - Math.sin(clock * 9) * 4, -14]], mood: 'cuoi' }); return; }
        kid(c, doc.x, doc.y, size * 1.18, DOCTOR, { view: 'front', stride: doc.stride, running: doc.mode === 'duoi' || doc.mode === 'dat' || doc.mode === 'nhat', arm: doc.mode === 'duoi' ? 0.8 : 0, mood: doc.mode === 'choang' ? 'lo' : doc.mode === 'duoi' ? 'cuoi' : 'thuong' });
        if (doc.mode === 'choang') { c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const a = clock * 7 + (i * TAU) / 3; c.beginPath(); c.arc(doc.x + Math.cos(a) * 17 * u, doc.y - size * 1.24 + Math.sin(a) * 5, 3.4, 0, TAU); c.fill(); c.stroke(); } }
      } });
      crew.sort((a, b) => a.y - b.y).forEach((k) => k.draw());
      if (!over && doc.mode === 'hat') {
        if (doc.t < 6.8) speech(c, SONG[verse], head.x, head.y - size * 1.12, w);
        else speech(c, 'Thầy có nhà!', doc.x, doc.y - size * 1.22, w);
      } }
      if (!over) { veJoy(c, w, s.h, joy, !seen, clock); const a = nut(0), b = nut(1); nutTo(c, a.x, a.y, a.w, a.h, 'Giang tay!', giangNghi > 0 ? '#9a8a78' : '#c23a24', nG, 20); if (thuoc) nutTo(c, b.x, b.y, b.w, b.h, 'Vãi lá thuốc', '#3f8a3a', nT, 18); }
      if (!over) s.prompt(!seen ? 'Kéo cần tròn để dắt đoàn đi đón bạn' : danger ? 'Quay lại che đuôi, giang tay ra!' : soGiang < 1 && doc.mode === 'duoi' ? 'Thầy tới gần thì chạm Giang tay!' : '', danger);
    },
    down(x, y, n) { for (const i of [0, 1]) { if (i && !thuoc) break; const b = nut(i); if (x > b.x - 6 && x < b.x + b.w + 8 && y > b.y - 4 && y < b.y + b.h + 4) { if (i) vaiThuoc(); else giangTay(); return; } } if (!joy.down(x, y, n)) return false; },
    space(d) { if (d) giangTay(); },
    phu(_k, d) { if (d) vaiThuoc(); },
    soi: () => ({ head: [head.x, head.y], doc: [doc.x, doc.y, doc.mode, doc.t], duoi: [tail().x, tail().y], la: { ...la }, thuoc, giang, n: line.length + 1, ban: waiting.filter((k) => k.t > 0).map((k) => [k.x, k.y]), U: U(), over }),
    move(x, y, n) { joy.move(x, y, n); },
    up(_x, _y, _ok, n) { joy.up(n); },
    chamMan: true, nhieuNgon: true, tam: () => [(head.x * 3 + doc.x) / 4, (head.y * 3 + doc.y) / 4 - 30 * U()],
    phim(x, y) { joy.phim(x, y); },
  };
}

export const info: Info = {
  id: 'rong-ran', stats: ['người', 'giây'], lead: 'Đoàn rồng rắn của tớ có', unit: 'người',
  luotGiay: 0,
  goals: [17, 21, 24, 29], thu: 8, goalText: (n) => `Đoàn dài ${n} người trong ${TOTAL} giây`,
  titles: ['Lạc mất đuôi', 'Rắn con lên núi', 'Đoàn đông vui', 'Đầu rồng chỉ huy', 'Rồng bay lên mây'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
