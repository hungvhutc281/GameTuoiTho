// Rồng rắn lên mây: dắt đoàn đi đón bạn, người đứng đầu che cho người cuối.
import { chanChay, sfx } from '../audio.ts';
import { BI, DOCTOR, FRIENDS, INK, kid, type KidLook } from '../art/figures.ts';
import { paintCourt, shade, speech } from '../art/props.ts';
import { house } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, pick, rand } from '../engine/util.ts';

const SONG = ['Rồng rắn lên mây', 'Có cây lúc lắc', 'Có nhà hiển vinh', 'Thầy thuốc có nhà hay không?'];
const TOTAL = 90;

export function create(s: Stage): Game {
  const joy = new Joy(), chan = chanChay(0.2);
  const U = () => s.w / 390;
  const top = () => s.h * 0.29;
  const head = { x: s.w / 2, y: s.h * 0.72, stride: 0, moving: false, dx: 0, dy: -1 };
  // Vết chân của người đầu; người thứ i đứng ở điểm cách đầu i bước.
  const trail: { x: number; y: number }[] = Array.from({ length: 500 }, () => ({ x: head.x, y: head.y }));
  let ti = 0, acc = 0;
  const GAP = 7; // số vết chân giữa hai người, mỗi vết cách nhau 4 điểm ảnh
  const line: KidLook[] = [FRIENDS[0], FRIENDS[1], FRIENDS[2]];
  const waiting = Array.from({ length: 3 }, () => ({ x: 0, y: 0, look: FRIENDS[0], t: 0 }));
  const doc = { x: s.w / 2, y: top() + 6, mode: 'hat' as 'hat' | 'duoi' | 'choang' | 'dat', t: 0, stride: 0, prize: null as KidLook | null };
  let left = TOTAL, best = 4, clock = 0, verse = 0, over = false, chase = [0, 1, 3, 5][s.level] ?? 0, blocks = 0, seen = false;

  const place = (k: (typeof waiting)[number]) => {
    for (let i = 0; i < 12; i++) { k.x = rand(30, s.w - 30); k.y = rand(top() + 70, s.h - 30); if (dist(k, head) > 110) break; }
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
    const u = U();
    head.moving = Math.hypot(joy.x, joy.y) > 0.25;
    if (head.moving) {
      const d = Math.hypot(joy.x, joy.y), v = 128 * u * dt;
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
      if (dist(doc, head) < 40 * u) {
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
    } else if (doc.mode === 'choang') { if (doc.t > 1.5) { doc.mode = blocks >= 2 ? 'hat' : 'duoi'; doc.t = blocks >= 2 ? 1 : 3; } }
    else if (go(home, 100 * u)) { doc.prize = null; doc.mode = 'hat'; doc.t = 2; }
  };

  return {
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
      if (doc.mode === 'duoi') { c.strokeStyle = danger ? '#e5482f' : '#ffd23f'; c.lineWidth = 4; c.setLineDash([7, 6]); c.beginPath(); c.ellipse(tl.x, tl.y, 24 * u, 11 * u, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
      for (const k of waiting) if (k.t > 0) crew.push({ x: k.x, y: k.y, draw: () => { shade(c, k.x, k.y, 14 * u); kid(c, k.x, k.y - Math.abs(Math.sin(clock * 5 + k.x)) * 5, size * 0.92 * Math.min(1, 0.3 + k.t * 3), k.look, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' }); } });
      for (let i = line.length; i >= 1; i--) {
        const p = at(i), look = line[i - 1];
        crew.push({ x: p.x, y: p.y, draw: () => { shade(c, p.x, p.y, 14 * u); kid(c, p.x, p.y, size * 0.92, look, { view: head.dy < -0.3 ? 'back' : 'front', stride: head.stride + i, running: head.moving, arm: 0.35, bam: true, mood: i === line.length && danger ? 'lo' : 'vui' }); } });
      }
      crew.push({ x: head.x, y: head.y, draw: () => { shade(c, head.x, head.y, 16 * u); kid(c, head.x, head.y, size * 1.08, BI, { view: head.dy < -0.3 && head.moving ? 'back' : 'front', stride: head.stride, running: head.moving, arm: 0.9, mood: danger ? 'lo' : 'cuoi' }); } });
      crew.push({ x: doc.x, y: doc.y, draw: () => {
        shade(c, doc.x, doc.y, 17 * u);
        if (doc.prize) kid(c, doc.x + 18 * u, doc.y + 1, size * 0.9, doc.prize, { view: 'front', stride: doc.stride, running: true, arm: 0, mood: 'lo' });
        kid(c, doc.x, doc.y, size * 1.18, DOCTOR, { view: 'front', stride: doc.stride, running: doc.mode === 'duoi' || doc.mode === 'dat', arm: doc.mode === 'duoi' ? 0.8 : 0, mood: doc.mode === 'choang' ? 'lo' : doc.mode === 'duoi' ? 'cuoi' : 'thuong' });
        if (doc.mode === 'choang') { c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const a = clock * 7 + (i * TAU) / 3; c.beginPath(); c.arc(doc.x + Math.cos(a) * 17 * u, doc.y - size * 1.24 + Math.sin(a) * 5, 3.4, 0, TAU); c.fill(); c.stroke(); } }
      } });
      crew.sort((a, b) => a.y - b.y).forEach((k) => k.draw());
      if (!over && doc.mode === 'hat') {
        if (doc.t < 6.8) speech(c, SONG[verse], head.x, head.y - size * 1.12, w);
        else speech(c, 'Thầy có nhà!', doc.x, doc.y - size * 1.22, w);
      }
      if (!over) veJoy(c, w, s.h, joy, !seen, clock);
      if (!over) s.prompt(!seen ? 'Kéo để dắt đoàn đi đón bạn' : danger ? 'Quay lại che cho đuôi!' : '', danger);
    },
    down(x, y) { joy.down(x, y); },
    move(x, y) { joy.move(x, y); },
    up() { joy.up(); },
    phim(x, y) { joy.phim(x, y); },
  };
}

export const info: Info = {
  id: 'rong-ran', stats: ['người', 'giây'], lead: 'Đoàn rồng rắn của tui có', unit: 'người',
  luotGiay: 0,
  goals: [17, 20, 22, 27], thu: 8, goalText: (n) => `Đoàn dài ${n} người trong ${TOTAL} giây`,
  titles: ['Lạc mất đuôi', 'Rắn con lên núi', 'Đoàn đông vui', 'Đầu rồng chỉ huy', 'Rồng bay lên mây'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
