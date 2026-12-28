// Thả diều: giữ để kéo dây cho diều lên, thả tay cho dây chùng lại.
import { deo } from '../art/nguoi-deo.ts';
import { tayO } from '../art/nguoi-that.ts';
import { can, phat, sfx } from '../audio.ts';
import { BI, INK, type Ctx } from '../art/figures.ts';
import { bird, kite, stormCloud, shade } from '../art/props.ts';
import { areca, bamboo, cloud, communalHouse, grass, house, seeded, sky } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

interface Thing { on: boolean; kind: 'chim' | 'giong' | 'may'; x: number; alt: number; vx: number; got: boolean }

export function create(s: Stage): Game {
  let alt = 6, best = 6, vy = 0, x = s.w / 2, tilt = 0, aimX = s.w / 2, hold = false, started = false;
  let tension = 0, lives = 3, safe = 0, over = false, snapped = 0, clock = 0, nextAlt = 40, creak = 0, song = 0;
  void can('thu');
  let gust = 0, gustDir = 1, nextGust = 14, rings = 0;
  let ground: HTMLCanvasElement, gh = 0;
  const things: Thing[] = Array.from({ length: 14 }, () => ({ on: false, kind: 'chim', x: 0, alt: 0, vx: 0, got: false }));
  const M = () => s.h / 62; // điểm ảnh cho mỗi mét
  const ky = () => s.h * 0.6;
  const yOf = (a: number) => ky() - (a - alt) * M();

  const spawn = () => {
    while (nextAlt < alt + 46) {
      const t = things.find((k) => !k.on);
      if (!t) return;
      const roll = Math.random(), hard = clamp(nextAlt / 500 + ([0, 0.25, 0.55, 0.9][s.level] ?? 0), 0, 1 + s.level * 0.12);
      t.on = true; t.got = false; t.alt = nextAlt; t.x = rand(0.14, 0.86) * s.w;
      t.kind = roll < 0.3 ? 'may' : roll < 0.3 + 0.24 + hard * 0.12 && nextAlt > 90 - s.level * 20 ? 'giong' : 'chim';
      t.vx = t.kind === 'chim' ? (Math.random() < 0.5 ? -1 : 1) * rand(45, 80 + hard * 70) : t.kind === 'giong' ? rand(-12, 12) : 0;
      nextAlt += rand(13, 19) - hard * 5;
    }
  };

  const end = (why: string) => {
    over = true;
    const v = Math.round(best);
    s.finish(v, why, 1.4);
  };

  const step = (dt: number) => {
    clock += dt;
    if (over) { if (snapped) { snapped += dt; x += 60 * dt; alt -= 5 * dt; tilt += 2.4 * dt; } return; }
    if (!started) { x = lerp(x, aimX, 0.1); tilt = Math.sin(clock * 1.6) * 0.1; return; }
    safe = Math.max(0, safe - dt);
    nextGust -= dt;
    if (nextGust <= 0 && alt > 50) {
      gust = 2.4; gustDir = Math.random() < 0.5 ? -1 : 1; nextGust = rand(9, 14);
      if (!phat('vut', { cao: -7 })) sfx.whoosh(); phat('co', { to: 0.8, tre: 0.1 }); s.float('Gió giật!', s.w / 2, s.h * 0.3, '#ffb0a0', 28, 1.3);
    }
    gust = Math.max(0, gust - dt);
    vy += clamp((hold ? 11 : -3.2) - vy, -40 * dt, 34 * dt);
    alt = Math.max(4, alt + vy * dt);
    best = Math.max(best, alt);
    tension = clamp(tension + (hold ? 15 + alt * 0.014 + (gust > 0 ? 15 : 0) : -40) * dt, 0, 100);
    const ox = x;
    if (hold) x += clamp(aimX - x, -s.w * 0.75 * dt, s.w * 0.75 * dt);
    x = clamp(x + (gust > 0 ? gustDir * s.w * 0.2 * dt : 0), 26, s.w - 26);
    tilt += (clamp((x - ox) / Math.max(dt, 0.001) / 420, -0.5, 0.5) - tilt) * Math.min(1, dt * 8);

    if (tension > 72 && (creak -= dt) < 0) { creak = 0.24 - (tension - 72) * 0.005; sfx.creak(); }
    if (tension >= 100) { snapped = 0.01; sfx.snap(); s.shake(0.2); s.float('Đứt dây rồi!', s.w / 2, s.h * 0.4, '#ffb0a0', 34, 1.3); end('căng quá đứt dây'); return; }
    if (alt > 80 && (song -= dt) < 0) { // lên cao thì nghe diều phần phật, dây càng căng tiếng càng gắt
      song = 1.3; phat('co', { to: 0.16 + Math.min(0.3, tension * 0.004), cao: tension / 25 });
    }

    spawn();
    const R = s.w * 0.07;
    for (const t of things) {
      if (!t.on) continue;
      t.x += t.vx * dt;
      if (t.kind === 'chim' && (t.x < -30 || t.x > s.w + 30)) t.vx *= -1;
      const y = yOf(t.alt);
      if (y > s.h + 60) { t.on = false; continue; }
      const d = Math.hypot(t.x - x, (y - ky()) * 1.15);
      if (t.kind === 'may') {
        if (!t.got && d < R + 28) { t.got = true; rings++; tension = Math.max(0, tension - 35); sfx.pickup(); s.float('Gió êm!', t.x, y - 26, '#b9f07c', 21, 0.9); }
      } else if (safe <= 0 && d < R + (t.kind === 'chim' ? 11 : 26)) {
        lives--; safe = 1.6; vy = -7; tension = Math.min(92, tension + 8);
        if (t.kind === 'chim') { if (!phat('chimbay')) sfx.cluck(); } else if (!phat('sam')) sfx.drum(1);
        s.shake(0.2); s.lives(lives); s.float(t.kind === 'chim' ? 'Đụng cò!' : 'Mây giông!', x, ky() - 50, '#ffb0a0', 26);
        if (lives <= 0) { end('va chạm ba lần'); return; }
      }
    }
    s.stat(0, Math.round(best));
  };

  return {
    layout() {
      const { w, h } = s;
      gh = h * 0.62;
      ground = s.layer(w, gh, (c: Ctx) => {
        const rnd = seeded(1247);
        bamboo(c, -10, gh * 0.42, w + 20, gh * 0.22, rnd, '#7fae82');
        c.fillStyle = '#a3c455'; c.fillRect(0, gh * 0.41, w, gh);
        c.strokeStyle = 'rgba(60,95,35,.45)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, gh * (0.41 + i * 0.05)); c.lineTo(w, gh * (0.41 + i * 0.05) + (i % 2 ? 4 : -4)); c.stroke(); }
        communalHouse(c, w * 0.24, gh * 0.62, w * 0.3); house(c, w * 0.62, gh * 0.64, w * 0.28, { tv: false });
        areca(c, w * 0.55, gh * 0.66, gh * 0.3, 5); areca(c, w * 0.95, gh * 0.68, gh * 0.34, -5);
        c.fillStyle = '#7ea44c'; c.beginPath(); c.moveTo(0, gh * 0.78); c.quadraticCurveTo(w * 0.5, gh * 0.62, w, gh * 0.76); c.lineTo(w, gh); c.lineTo(0, gh); c.fill();
        for (let i = 0; i < 30; i++) grass(c, rnd() * w, gh * (0.8 + rnd() * 0.2), 12, rnd);
      });
    },
    paint(c, w, h) {
      sky(c, w, h, [[0, '#4fa3c4'], [0.6, '#a9d6d2'], [1, '#f6dfae']]);
      cloud(c, w * 0.2, h * 0.2, w * 0.4, 'rgba(255,255,255,.35)'); cloud(c, w * 0.85, h * 0.45, w * 0.36, 'rgba(255,255,255,.3)');
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s;
      const night = clamp((alt - 220) / 420, 0, 0.82);
      if (night > 0) { // càng lên cao trời càng về chiều
        c.fillStyle = `rgba(28,34,82,${night})`; c.fillRect(0, 0, w, h);
        if (night > 0.3) { c.fillStyle = `rgba(255,250,220,${night})`; for (let i = 0; i < 26; i++) { const yy = (i * 137.5 + alt * 1.2) % h; c.beginPath(); c.arc((i * 83.7) % w, yy, 1 + (i % 3) * 0.6, 0, TAU); c.fill(); } }
      }
      const gy = h - gh + (alt - 6) * M() * 0.9;
      if (gy < h) c.drawImage(ground, 0, gy, w, gh);
      for (const t of things) {
        if (!t.on) continue;
        const y = yOf(t.alt);
        if (y < -70) continue;
        if (t.kind === 'chim') bird(c, t.x, y, w * 0.115, Math.sign(t.vx), clock + t.alt);
        else if (t.kind === 'giong') stormCloud(c, t.x, y, w * 0.24);
        else if (!t.got) { cloud(c, t.x, y + 8, w * 0.2, 'rgba(255,255,255,.95)'); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.ellipse(t.x, y, w * 0.085, w * 0.055, 0, 0, TAU); c.stroke(); }
      }
      // Dây diều
      if (!snapped) {
        const sag = (1 - tension / 100) * h * 0.13; let bx = w * 0.36, by = h + 20;
        if (gy < h) { // tay phải giơ cuộn dây, dây diều chạy ra từ đó
          const kx = w * 0.3, y0 = gy + gh * 0.93, cao = gh * 0.32, giat = tension > 60 ? Math.sin(clock * 24) * 1.2 : 0; shade(c, kx, y0, cao * 0.2);
          deo(c, kx, y0, cao, BI, { view: 'back', quay: clamp((x - kx) / w, -0.5, 0.5), nga: -tension * 0.0011, nhun: 0.06 + tension * 0.0016, chan: [[-9, -2], [9, -5]], tay: [[-18, -50], [25 + giat, -74 + Math.sin(clock * 2.6) * 2]], cam: [null, 'cuon'], camTo: 1.25 }); [bx, by] = tayO(kx, y0, cao, 1);
        }
        c.strokeStyle = tension > 72 && Math.sin(clock * 30) > 0 ? '#e5482f' : 'rgba(43,29,21,.75)'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(x, ky() + 6); c.quadraticCurveTo((x + bx) / 2, (ky() + by) / 2 + sag, bx, by); c.stroke();
      }
      if (safe <= 0 || Math.sin(clock * 26) > -0.2) kite(c, x, ky(), w * 0.2, tilt, clock);
      if (gust > 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const k = (clock * 1.5 + i * 0.29) % 1, gx = gustDir > 0 ? k * (w + 120) - 60 : w + 60 - k * (w + 120), yy = h * (0.2 + i * 0.1); c.beginPath(); c.moveTo(gx, yy); c.quadraticCurveTo(gx + 25, yy - 9, gx + 52, yy); c.stroke(); } }
      // Thước đo độ căng dây
      const bx = w - 30, by = h * 0.3, bh = h * 0.32;
      c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 3, by - 3, 20, bh + 6, 10); c.fill();
      c.fillStyle = '#f4e8cc'; c.beginPath(); c.roundRect(bx, by, 14, bh, 7); c.fill();
      const k = tension / 100;
      if (k > 0.03) { c.fillStyle = k > 0.72 ? '#e5482f' : k > 0.45 ? '#f3b52f' : '#7cc04f'; c.beginPath(); c.roundRect(bx, by + bh * (1 - k), 14, bh * k, 7); c.fill(); }
      c.fillStyle = INK; c.font = '700 13px "Be Vietnam Pro", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillStyle = night > 0.35 ? '#fff' : INK; c.fillText('Căng dây', w - 12, by + bh + 17);
      if (!over) s.prompt(!started ? 'Giữ để kéo diều lên, kéo ngang để lái' : tension > 72 ? 'Thả tay! Dây sắp đứt' : s.fresh && best < 40 && !hold ? 'Giữ tiếp để lên cao' : '', tension > 72);
    },
    down(px) { hold = true; started = true; aimX = px; },
    move(px) { aimX = px; },
    up() { hold = false; },
    space(d) { hold = d; if (d) started = true; },
  };
}

export const info: Info = {
  id: 'tha-dieu', stats: ['mét'], lives: 3, lead: 'Diều của tớ lên cao', unit: 'mét',
  goals: [150, 230, 350, 540], thu: 50, goalText: (n) => `Đưa diều lên cao ${n} mét`,
  titles: ['Mới rời bờ đê', 'Diều đã no gió', 'Sáo diều vang xa', 'Diều chạm mây', 'Trạng nguyên thả diều'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
