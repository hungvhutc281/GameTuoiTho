// Con nước Bạch Đằng: cắm cọc lúc nước ròng, nhử thuyền lúc nước lên, thúc trống lúc nước rút.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx } from '../art/figures.ts';
import { drum, lightBoat, reed, warship } from '../art/props.ts';
import { bamboo, seeded } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

const SHIPS = 10, STAKES = 12, LURE = 20;
interface Stake { x: number; y: number; t: number; used: boolean }
interface Lane { x: number; amp: number; ph: number; n: number }
interface Ship { lane: number; x: number; y: number; delay: number; stake: Stake | null; stuck: boolean; gone: boolean }
interface Isle { x: number; y: number; r: number; hit: boolean }

const PLANTS = [20, 17, 14, 12]; // số giây cắm cọc ở từng mức

export function create(s: Stage): Game {
  const u = s.w / 390;
  const zone = { a: s.h * 0.3, b: s.h * 0.64 };
  const reach = ([23, 17, 14, 10][s.level] ?? 19) * u; // cọc giữ được thuyền trong khoảng này
  let phase: 'cam' | 'nhu' | 'trong' | 'rut' = 'cam', t = 0, clock = 0, intro = 1.4, over = false;
  let stakes: Stake[] = [], ships: Ship[] = [], lured = 0, feed = 0, stuck = 0, beat = 0;
  // Nhử thuyền
  let bx = s.w / 2, by = s.h * 0.62, tx = bx, ty = by, lx = s.w / 2, ly = s.h * 0.26, stun = 0, isles: Isle[] = [], nextIsle = 1.2, near = 0;
  // Con nước: 1 là đầy, 0 là cạn
  let tide = 0, fall = 0.13, quality = 0;
  const PLANT = PLANTS[s.level] ?? 18;
  const good = 0.42, span = [0.15, 0.13, 0.1, 0.08][s.level] ?? 0.13;

  const lanes: Lane[] = (() => {
    const n = 4, counts = [1, 1, 1, 1];
    for (let left = SHIPS - n; left > 0;) { const i = Math.floor(Math.random() * n); if (counts[i] < 4) { counts[i]++; left--; } }
    return counts.map((c, i) => ({ x: s.w * (0.2 + 0.2 * i) + rand(-12, 12) * u, amp: rand(9, 20) * u, ph: rand(0, 6), n: c }));
  })();
  const laneX = (i: number, y: number) => lanes[i].x + Math.sin((y / s.h) * 7 + lanes[i].ph) * lanes[i].amp;

  s.stat(1, STAKES);

  const enter = (p: typeof phase) => { phase = p; t = 0; intro = 1.4; sfx.drum(1); };

  const plant = (x: number, y: number) => {
    if (stakes.length >= STAKES) return;
    if (x < s.w * 0.1 || x > s.w * 0.9 || y < zone.a || y > zone.b) { sfx.tick(); return; }
    if (stakes.some((k) => Math.hypot(k.x - x, k.y - y) < 24 * u)) { sfx.tick(); s.float('Sát quá', x, y - 14, '#ffe0b0', 17, 0.6); return; }
    stakes.push({ x, y, t: 0, used: false });
    if (!phat('gay', { to: 0.85, cao: -4 })) sfx.slap(0.7); phat('nuoc', { to: 0.3, tre: 0.07 }); s.puff(x, y, 4, 5, '#8a6c48'); s.stat(1, STAKES - stakes.length);
  };

  const flee = () => { // chia thuyền theo luồng rồi xem cọc nào giữ được thuyền nào
    ships = [];
    const r = reach * quality, order: number[] = [];
    for (let k = 0; k < 4; k++) lanes.forEach((l, i) => { if (k < l.n) order.push(i); });
    order.slice(0, lured).forEach((lane, k) => ships.push({ lane, x: laneX(lane, s.h * 0.78), y: s.h * (0.76 + 0.045 * Math.floor(k / 4)), delay: 0.25 * Math.floor(k / 4) + (k % 4) * 0.12, stake: null, stuck: false, gone: false }));
    lanes.forEach((_, i) => {
      const mine = ships.filter((q) => q.lane === i);
      const hold = stakes.filter((k) => !k.used && Math.abs(laneX(i, k.y) - k.x) < r).sort((a, b) => a.y - b.y).slice(0, mine.length);
      const skip = mine.length - hold.length;
      hold.forEach((k, j) => { k.used = true; mine[skip + j].stake = k; });
    });
  };

  const hitDrum = () => {
    if (phase !== 'trong' || intro > 0.7 || quality) return;
    beat = 1; sfx.drum(1); s.shake(0.3); navigator.vibrate?.(50);
    const off = Math.abs(tide - good);
    quality = off < span * 0.45 ? 1 : off < span ? 0.85 : clamp(0.75 - (off - span) * 1.6, 0.3, 0.75);
    s.float(off < span * 0.45 ? 'Đúng con nước!' : off < span ? 'Được rồi!' : tide > good ? 'Hơi sớm, cọc còn chìm' : 'Hơi muộn, thuyền kịp chạy', s.w / 2, s.h * 0.24, off < span ? '#ffd23f' : '#ffb0a0', 26, 1.6);
    flee(); enter('rut'); intro = 0;
  };

  const step = (dt: number) => {
    clock += dt; beat = Math.max(0, beat - dt * 4);
    for (const k of stakes) k.t += dt;
    if (over) return;
    if (intro > 0) { intro -= dt; if (phase === 'nhu' || phase === 'trong') tide = Math.min(1, tide + dt * 0.8); return; }
    t += dt;
    if (phase === 'cam') {
      if (t > PLANT - 4 && Math.ceil(t) !== Math.ceil(t - dt)) sfx.tick();
      if (t > PLANT || (stakes.length >= STAKES && stakes[STAKES - 1].t > 0.7)) enter('nhu');
    } else if (phase === 'nhu') {
      tide = Math.min(1, tide + dt * 0.5);
      stun = Math.max(0, stun - dt);
      const k = stun > 0 ? 0.6 : 7;
      bx += (tx - bx) * Math.min(1, dt * k); by += (ty - by) * Math.min(1, dt * k);
      // Thuyền đầu đàn lúc rướn lúc chậm, phải canh khoảng cách theo nó
      const surge = s.h * (0.27 + 0.085 * Math.sin(t * 0.95) + 0.045 * Math.sin(t * 2.3 + 1));
      ly += (surge - ly) * Math.min(1, dt * 2.4); lx += clamp(bx - lx, -62 * u * dt, 62 * u * dt);
      const d = Math.hypot(bx - lx, by - ly) / s.h;
      near = d < 0.165 ? -1 : d > 0.285 ? 1 : 0;
      if (near === 0) { feed += dt * 0.62; if (feed >= 1 && lured < SHIPS) { feed -= 1; lured++; sfx.pickup(); s.stat(0, lured); s.float('+1 thuyền theo', lx, ly - 46 * u, '#b9f07c', 20, 0.8); } }
      else feed = Math.max(0, feed - dt * 0.25);
      if (d < 0.095 && stun <= 0) { stun = 0.7; by = Math.min(s.h * 0.86, by + s.h * 0.12); ty = by; if (lured) { lured--; s.stat(0, lured); } sfx.caught(); s.shake(0.25); s.float('Sát quá! Bị lộ', bx, by - 40, '#ffb0a0', 24); }
      if ((nextIsle -= dt) <= 0) { nextIsle = rand(1.5, 2.3); isles.push({ x: rand(0.18, 0.82) * s.w, y: s.h + 50, r: rand(22, 32) * u, hit: false }); }
      for (const i of isles) { i.y -= dt * s.h * 0.24; if (!i.hit && Math.hypot(i.x - bx, (i.y - by) * 1.2) < i.r + 9 * u) { i.hit = true; stun = 0.9; sfx.splash(); s.shake(0.2); s.puff(bx, by, 8, 5, '#dff1ee'); s.float('Vướng cồn cát!', bx, by - 36, '#ffb0a0', 22); } }
      isles = isles.filter((i) => i.y > -60);
      if (t > LURE || lured >= SHIPS) {
        if (lured === 0) { over = true; s.finish(0, 'không thuyền nào chịu theo'); return; }
        s.float(`${lured} thuyền đã qua bãi cọc!`, s.w / 2, s.h * 0.45, '#ffd23f', 24, 1.6); enter('trong'); tide = 1; fall = rand(0.1, 0.15);
      }
    } else if (phase === 'trong') {
      tide -= dt * fall * (1 + 0.55 * Math.sin(t * 1.7)) * (1 + (1 - tide) * 0.9);
      if (tide <= 0.05) { s.stat(0, 0); hitDrum(); }
    } else {
      tide = Math.max(0.12, tide - dt * 0.12);
      let left = 0;
      for (const p of ships) {
        if (p.stuck || p.gone) continue;
        left++;
        if (t < p.delay + 0.5) continue;
        p.y -= s.h * 0.17 * dt; p.x += (laneX(p.lane, p.y) - p.x) * Math.min(1, dt * 6);
        if (p.stake && p.y <= p.stake.y + 6 * u) { p.stuck = true; stuck++; s.stat(0, stuck); if (!phat('dut', { cao: -5 })) sfx.slap(0.8); phat('nuoc', { to: 0.7, tre: 0.08 }); s.shake(0.12); s.puff(p.x, p.y, 7, 5, '#e6f2ef'); s.float('Mắc cọc!', p.x, p.y - 34 * u, '#ffd23f', 20, 0.9); }
        else if (p.y < -40 * u) p.gone = true;
      }
      if (!left) { over = true; if (stuck) { sfx.close(); sfx.clap(); sfx.reo(); } s.finish(stuck, `nhử được ${lured}, cọc giữ ${stuck}`, 1.4); }
    }
  };

  const stake = (c: Ctx, k: Stake) => {
    const g = clamp(k.t / 0.18, 0, 1), h = 26 * u * g;
    c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.fillStyle = '#7a4a24';
    c.beginPath(); c.moveTo(k.x - 5 * u, k.y + 5 * u); c.lineTo(k.x - 4 * u, k.y - h * 0.55); c.lineTo(k.x, k.y - h); c.lineTo(k.x + 4 * u, k.y - h * 0.55); c.lineTo(k.x + 5 * u, k.y + 5 * u); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#aab4b8'; c.beginPath(); c.moveTo(k.x - 4 * u, k.y - h * 0.55); c.lineTo(k.x, k.y - h); c.lineTo(k.x + 4 * u, k.y - h * 0.55); c.closePath(); c.fill(); c.stroke();
  };

  return {
    paint(c, w, h) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f8f9a'); g.addColorStop(1, '#5aa79a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const rnd = seeded(938);
      for (const side of [0, 1]) {
        const edge = (y: number) => w * (0.065 + 0.018 * Math.sin(y * 0.013 + side * 2)), X = (v: number) => (side ? w - v : v);
        for (const [add, col] of [[9, '#c9b98a'], [0, '#7ba35a']] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(X(-5), -5); for (let y = -5; y <= h + 10; y += 14) c.lineTo(X(edge(y) + add), y); c.lineTo(X(-5), h + 10); c.closePath(); c.fill(); }
        for (let y = 60; y < h; y += 74) { bamboo(c, X(side ? 30 : -16), y + rnd() * 26, 40, 46, rnd, '#4d8154'); reed(c, X(edge(y) + 3), y + 44, 24, side ? -4 : 4); }
      }
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s, move = phase === 'nhu' && intro <= 0 ? clock * h * 0.24 : clock * 9;
      // Bãi bùn lộ ra khi nước cạn
      const mud = clamp(1 - tide * 1.5, 0, 1) * (phase === 'nhu' ? 0.5 : 1);
      if (mud > 0) {
        c.globalAlpha = mud * 0.85; c.fillStyle = '#a58a5e'; c.beginPath(); c.moveTo(w * 0.1, zone.a - 8);
        for (let i = 0; i <= 12; i++) c.lineTo(lerp(w * 0.1, w * 0.9, i / 12), zone.a - 12 + Math.sin(i * 1.9) * 7);
        for (let i = 12; i >= 0; i--) c.lineTo(lerp(w * 0.1, w * 0.9, i / 12), zone.b + 12 + Math.sin(i * 2.3) * 7);
        c.closePath(); c.fill(); c.globalAlpha = 1;
      }
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i < 16; i++) { const y = (((i * 61 - move) % (h + 40)) + h + 40) % (h + 40) - 20, x = w * (0.14 + ((i * 0.37) % 0.68)); if (mud > 0.5 && y > zone.a - 10 && y < zone.b + 10) continue; c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 5, x + 18, y); c.quadraticCurveTo(x + 27, y + 5, x + 36, y); }
      c.stroke();

      if (phase === 'cam') {
        lanes.forEach((l, i) => { // luồng nước và bóng thuyền sẽ đi qua
          c.strokeStyle = 'rgba(255,250,225,.75)'; c.lineWidth = 3; c.setLineDash([3, 11]); c.beginPath(); for (let y = h * 0.16; y < h * 0.8; y += 12) c.lineTo(laneX(i, y), y); c.stroke(); c.setLineDash([]);
          c.globalAlpha = 0.5; for (let k = 0; k < l.n; k++) { const y = h * 0.67 - ((clock * h * 0.07 + k * h * 0.13) % (h * 0.52)); warship(c, laneX(i, y), y, 46 * u, 0, 'di'); } c.globalAlpha = 1;
          c.font = '400 22px Bungee, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; const nx = laneX(i, h * 0.76); c.strokeText(String(l.n), nx, h * 0.76); c.fillStyle = '#ffd23f'; c.fillText(String(l.n), nx, h * 0.76);
        });
        s.tren(c, () => { const k = clamp(1 - t / PLANT, 0, 1); c.fillStyle = INK; c.beginPath(); c.roundRect(w * 0.16, h * 0.87, w * 0.68, 18, 9); c.fill(); c.fillStyle = k < 0.25 ? '#e5482f' : '#6fd0dc'; c.beginPath(); c.roundRect(w * 0.16 + 3, h * 0.87 + 3, Math.max(12, (w * 0.68 - 6) * k), 12, 6); c.fill();
        c.font = '700 14px "Be Vietnam Pro", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText('Nước sắp lên', w / 2, h * 0.87 + 34); c.fillText('Nước sắp lên', w / 2, h * 0.87 + 34); });
      }
      if (phase !== 'nhu' || intro > 0) { c.globalAlpha = phase === 'nhu' ? clamp(1 - tide, 0, 1) : phase === 'trong' ? clamp(1.1 - tide * 1.2, 0, 1) : 1; for (const k of stakes) stake(c, k); c.globalAlpha = 1; }

      if (phase === 'nhu') {
        for (const i of isles) { c.fillStyle = '#c9b98a'; c.beginPath(); c.ellipse(i.x, i.y, i.r * 1.15, i.r * 0.8, 0, 0, TAU); c.fill(); c.fillStyle = '#7ba35a'; c.beginPath(); c.ellipse(i.x, i.y - 3, i.r * 0.8, i.r * 0.5, 0, 0, TAU); c.fill(); for (let k = -1; k <= 1; k++) reed(c, i.x + k * i.r * 0.4, i.y, i.r * 0.9, k * 4); }
        for (let k = 0; k < lured; k++) { const row = 1 + Math.floor(k / 3), col = (k % 3) - 1; warship(c, clamp(lx + col * 48 * u + Math.sin(clock * 1.4 + k) * 4, w * 0.12, w * 0.88), ly - (row * 46 + 16) * u, 50 * u, Math.PI, 'di'); }
        // Khoảng cách vừa đủ để nhử
        c.globalAlpha = 0.5; c.lineWidth = h * 0.12; c.strokeStyle = near === 0 ? 'rgba(185,240,124,.42)' : 'rgba(255,253,246,.22)'; c.lineCap = 'butt'; c.beginPath(); c.arc(lx, ly, h * 0.225, 0.3, Math.PI - 0.3); c.stroke(); c.globalAlpha = 1;
        warship(c, lx, ly, 72 * u, Math.PI + clamp((lx - bx) / w, -0.4, 0.4), 'di');
        lightBoat(c, bx, by, 50 * u, Math.PI + clamp((bx - tx) / 90, -0.6, 0.6) + (stun > 0 ? Math.sin(clock * 26) * 0.24 : 0));
      }
      if (phase === 'trong' || phase === 'rut') {
        if (phase === 'trong') for (let k = 0; k < lured; k++) warship(c, w * (0.24 + 0.17 * (k % 4)) + Math.sin(clock + k) * 5, h * (0.71 + 0.042 * Math.floor(k / 4)), 46 * u, Math.sin(clock * 0.8 + k) * 0.2, 'di');
        for (const p of ships) if (!p.gone) warship(c, p.x, p.y, 48 * u, p.stuck ? Math.sin(p.lane + p.y) * 0.3 : 0, p.stuck ? 'mac' : 'di');
        s.tren(c, () => drum(c, w * 0.5, h * 0.915, Math.min(118, h * 0.15), beat));
      }
      if (phase === 'trong') s.tren(c, () => { // thước đo con nước
        const gx = w * 0.85, a = h * 0.22, H = h * 0.42;
        c.fillStyle = INK; c.beginPath(); c.roundRect(gx - 17, a - 5, 34, H + 10, 12); c.fill(); c.fillStyle = '#efe4c4'; c.fillRect(gx - 12, a, 24, H);
        c.fillStyle = '#7cc04f'; c.fillRect(gx - 12, a + H * (1 - good - span), 24, H * span * 2); c.fillStyle = '#ffd23f'; c.fillRect(gx - 12, a + H * (1 - good - span * 0.45), 24, H * span * 0.9);
        const y = a + H * (1 - tide); c.globalAlpha = 0.72; c.fillStyle = '#3f8fae'; c.fillRect(gx - 12, y, 24, a + H - y); c.globalAlpha = 1;
        c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(gx - 14, y); c.lineTo(gx - 34, y - 11); c.lineTo(gx - 34, y + 11); c.closePath(); c.fill(); c.stroke();
      });
      if (!over) s.prompt(phase === 'cam' ? (stakes.length < 3 ? 'Nước ròng: chạm lên các luồng để cắm cọc' : 'Mỗi cọc giữ một thuyền') : phase === 'nhu' ? (intro > 0 ? 'Nước lên: kéo thuyền nhỏ đi nhử' : near < 0 ? 'Xa ra chút!' : near > 0 ? 'Chờ họ một chút!' : 'Giữ khoảng này!') : phase === 'trong' ? 'Tới vạch vàng thì đánh trống!' : '');
    },
    down(x, y) { if (phase === 'cam') { if (!over) plant(x, y); } else if (phase === 'nhu') { tx = clamp(x, s.w * 0.12, s.w * 0.88); ty = clamp(y - 30, s.h * 0.3, s.h * 0.88); } else if (phase === 'trong' && s.man(x, y)[1] > s.h * 0.7) hitDrum(); },
    tam: () => (phase === 'nhu' ? [bx, by - s.h * 0.08] : phase === 'cam' ? [s.w / 2, (zone.a + zone.b) / 2] : [s.w / 2, s.h * 0.56]),
    move(x, y) { if (phase === 'nhu') { tx = clamp(x, s.w * 0.12, s.w * 0.88); ty = clamp(y - 30, s.h * 0.3, s.h * 0.88); } },
    space(d) { if (d) hitDrum(); },
  };
}

export const info: Info = {
  id: 'bach-dang', stats: ['thuyền', 'cọc'], auto: false, lead: 'Tớ giữ được', unit: 'thuyền',
  luotGiay: 0,
  goals: [6, 7, 8, 9], thu: 4, goalText: (n, l) => `Cắm cọc ${PLANTS[l]} giây, giữ ${n} trên ${SHIPS} thuyền`,
  titles: ['Mới học con nước', 'Cắm cọc có nghề', 'Tướng giỏi bày mưu', 'Thuộc từng con nước', 'Danh tướng Bạch Đằng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
