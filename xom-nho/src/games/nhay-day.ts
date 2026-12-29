// Nhảy dây theo trống: chạm để nhảy đúng lúc dây quét qua chân. Đang bay chạm lần nữa thì xoay một vòng, có sỏi dưới chân thì cúi nhặt, bạn chạy vào thì nhảy đôi.
import { deo } from '../art/nguoi-deo.ts';
import { tayO } from '../art/nguoi-that.ts';
import { thung } from '../art/vat-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, FRIENDS, HOA, TEO, kid, type Ctx } from '../art/figures.ts';
import { drum, paintCourt, shade, vienSoi } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { honSoi, trongCai } from './san/do.ts';
import { TAU, clamp } from '../engine/util.ts';


export function create(s: Stage): Game {
  const skip = [0, 6, 30, 58][s.level] ?? 0; // mức khó bắt đầu với nhịp dây nhanh hơn
  const rong = s.level === 0 ? 0.06 : s.level === 1 ? 0.1 : 0.14; // sớm trễ chừng này vẫn tính là nhảy qua
  const cham = s.level === 0 ? 1.18 : s.level === 1 ? 1.06 : 1; // mức nhẹ thì dây quay thong thả
  let beats = 0, score = 0, lives = 3, clean = 0;
  let angle = Math.PI, air = -1, queued = 0, tripped = 0, over = false, clock = 0, tapped = false;
  let rush = 0, beatHit = 0;           // rush: số nhịp nhanh còn lại
  let xoay = -1, daXoay = 0;            // đang xoay tới đâu, đã xoay mấy lần
  let soi: { x: number; con: number; t: number } | null = null, nhat = 0, daNhat = 0; // hòn sỏi dưới đất, còn mấy nhịp thì mất
  let doi = 0, doiT = 0;                // còn mấy nhịp nhảy đôi, bạn đã chạy vào được bao nhiêu
  let turned = false;                  // đã báo nhịp phách nhẹ ở đỉnh dây

  /** Thời gian một vòng dây, ngắn dần theo số nhịp đã nhảy. */
  const period = () => Math.max(0.46 - Math.min(0.1, Math.max(0, beats + skip - 95) * 0.0006), 1.2 - (beats + skip) * 0.0078) * cham * (rush > 0 ? 0.78 : 1);
  const hang = () => Math.min(0.5, period() * Math.max(0.58, 0.74 - (beats + skip) * 0.0009));
  const coNguoi = () => Math.min(s.h * 0.2, s.w * 0.42);
  /** Chạm trúng hòn sỏi lúc chân đang đứng đất thì cúi xuống nhặt. */
  const nhatSoi = (x: number, y: number) => { if (!soi || over || tripped > 0 || Math.hypot(x - soi.x, y - s.h * 0.72) > Math.max(38, coNguoi() * 0.3)) return false; if (air >= 0 || nhat > 0) return true; nhat = 0.32; daNhat++; score += 15; sfx.pickup(); s.float('Nhặt được sỏi! +15', soi.x, s.h * 0.6, '#b9f07c', 22, 0.9); s.stat(1, score); soi = null; return true; };
  const jump = () => {
    if (over || tripped > 0) return; nhat = 0;
    if (air >= 0 && xoay < 0 && air / hang() < 0.62 && beats > 2) { xoay = 0; if (!phat('vut', { to: 0.6, cao: 5 })) sfx.whoosh(); return; }
    tapped = true;
    if (air < 0) { air = 0; sfx.whoosh(); } else queued = 0.14;
  };

  const onGround = () => { // dây chạm đất
    sfx.drum(1); beatHit = 1;
    if (beats === 0 && !tapped) return; // chờ người mới nhìn quen nhịp
    const u = air < 0 ? -1 : air / hang();
    if (u > rong && u < 1.02 - rong) {
      if (xoay >= 0) { daXoay++; score += 10; sfx.right(); s.float('Xoay một vòng! +10', s.w / 2, s.h * 0.34, '#a6e8f0', 24, 0.9); }
      if (doi > 0) { score += 10; doi--; if (doi === 0) { sfx.clap(); s.float('Nhảy đôi hay quá!', s.w / 2, s.h * 0.3, '#ffd23f', 24, 1.1); } } else if (doiT <= 0 && beats > 8 && beats % 22 === 14) { doi = 8; sfx.reo(); s.float('Bạn vào nhảy đôi, điểm gấp đôi!', s.w / 2, s.h * 0.3, '#ffd23f', 22, 1.4); }
      if (soi && --soi.con <= 0) soi = null; else if (!soi && beats > 5 && beats % 9 === 6) { soi = { x: s.w / 2 + (Math.random() < 0.5 ? -1 : 1) * coNguoi() * 0.62, con: 5, t: 0 }; if (daNhat < 2) s.float('Có hòn sỏi kìa, chạm vào để nhặt!', s.w / 2, s.h * 0.27, '#fffdf6', 20, 1.5); }
      const perfect = Math.abs(u - 0.5) < 0.2;
      beats++;
      clean = perfect ? clean + 1 : 0;
      score += perfect ? 10 : 5;
      s.float(perfect ? 'Đúng nhịp!' : 'Hơi lệch', s.w / 2, s.h * 0.4, perfect ? '#ffd23f' : '#fff', perfect ? 26 : 20, 0.6);
      if (clean > 0 && clean % 10 === 0) { sfx.clap(); sfx.reo(); score += 20; s.float('Cả xóm vỗ tay! +20', s.w / 2, s.h * 0.33, '#b9f07c', 24, 1.2); }
      if (rush > 0) rush--;
      else if (beats + skip >= 16 && beats % 12 === 4) { rush = 4; s.float('Nhanh lên!', s.w / 2, s.h * 0.27, '#ffb0a0', 32, 1.2); }
    } else {
      lives--; clean = 0; rush = 0; tripped = 1.1; doi = 0; xoay = -1; nhat = 0;
      if (!phat('vatnga', { to: 0.6 })) sfx.slap(1); sfx.miss(); phat('oa', { to: 0.45, tre: 0.2 }); s.shake(0.2); s.lives(lives);
      s.float('Vướng dây!', s.w / 2, s.h * 0.4, '#ffb0a0', 32);
      if (lives <= 0) {
        over = true;
        s.finish(beats, `${score} điểm`);
      }
    }
    s.stat(0, beats); s.stat(1, score);
  };

  const step = (dt: number) => {
    clock += dt;
    beatHit = Math.max(0, beatHit - dt * 5); nhat = Math.max(0, nhat - dt); if (soi) soi.t += dt; doiT = clamp(doiT + (doi > 0 ? dt * 1.8 : -dt * 1.5), 0, 1); if (xoay >= 0) { xoay += dt / Math.max(0.2, hang() * 0.5); if (xoay >= 1 && air < 0) xoay = -1; }
    if (air >= 0) { air += dt; if (air >= hang()) { air = -1; if (xoay >= 0.8) xoay = -1; sfx.step(); s.puff(s.w / 2, s.h * 0.72, 3, 5); if (queued > 0) { queued = 0; air = 0; } } }
    queued = Math.max(0, queued - dt);
    if (over) return;
    if (tripped > 0) { tripped -= dt; if (tripped <= 0) { angle = Math.PI * 0.6; turned = false; } return; }
    angle += (TAU / period()) * dt;
    if (!turned && angle >= Math.PI) { turned = true; if (!phat('vut', { to: 0.32, cao: 3 })) sfx.tick(); }
    if (angle >= TAU) { angle -= TAU; turned = false; onGround(); }
  };

  /** Hai đầu dây nằm trong nắm tay hai bạn quay. */
  let d1: [number, number] = [0, 0], d2: [number, number] = [0, 0];
  const rope = (c: Ctx, size: number) => {
    const gy = s.h * 0.72, [x1, y1] = d1, [x2, y2] = d2, hy = (y1 + y2) / 2, R = gy - hy;
    const k = tripped > 0 ? 1 : Math.cos(angle), my = hy + R * 2 * (k > 0 ? k : k * 1.55);
    thung(c, Math.max(5, size * 0.042), () => { c.moveTo(x1, y1); c.bezierCurveTo(x1 + s.w * 0.12, my * 0.72 + hy * 0.28, x2 - s.w * 0.12, my * 0.72 + hy * 0.28, x2, y2); });
  };

  // ---------- Sân 3D ----------
  const ve3 = (d: San3D, c: Ctx, dt: number) => {
    const S = coNguoi(), gy = s.h * 0.72, X = s.w / 2, A = S * 1.12, lo = tripped > 0, u = air < 0 ? 0 : air / hang(), lift = air < 0 ? 0 : 4 * u * (1 - u) * S * 0.36, bay = lift > 4, cx = 30 + 4 * Math.sin(angle), cy = -52 + 10 * Math.cos(angle);
    const a = d.deo(X - A, gy, S, TEO, { quay: 1.4, nhun: 0.06, tay: [[-9, -40], lo ? [27, -42] : [cx, cy]], siet: true, mood: lo ? 'cuoi' : 'vui' }, { yaw: 1.25, id: 'q1' }), b = d.deo(X + A, gy, S, HOA, { quay: -1.4, nhun: 0.06, tay: [lo ? [-27, -42] : [-cx, cy], [9, -40]], siet: true, mood: 'vui' }, { yaw: -1.25, id: 'q2' });
    if (a && b) { const p = a.tay(1), q = b.tay(0), k = Math.cos(angle), by = (p[1] + q[1]) / 2, R = (by - 0.03) * (k > 0 ? 1 : 1) + ((1 - k) / 2) * 0.42, ps: V3[] = []; for (let i = 0; i <= 20; i++) { const v = i / 20, r = Math.sin(v * Math.PI) ** 0.75 * R; ps.push([p[0] + (q[0] - p[0]) * v, lo ? Math.max(0.03, p[1] + (q[1] - p[1]) * v - r) : Math.max(0.025, p[1] + (q[1] - p[1]) * v - k * r), p[2] + (q[2] - p[2]) * v + (lo ? 0.16 * Math.sin(v * Math.PI) : -Math.sin(angle) * r)]); } d.day(ps, 0.017, '#d9a441'); if (k > 0.985 && !lo && dt) d.bui(X + (Math.random() - 0.5) * S * 0.7, gy, 1); }
    const lech = doiT * S * 0.27, bx = X - lech, goc = xoay >= 0 ? Math.min(1, xoay) * TAU : 0;
    d.deo(bx, gy, S, BI, { nhun: nhat > 0 ? 0.95 * Math.sin((nhat / 0.32) * Math.PI) : lo ? 0.3 : bay ? 0.02 : 0.1 + beatHit * 0.08, chan: bay ? [[-6, -13], [7, -8]] : undefined, tay: nhat > 0 ? [[-16, -44], [22, -22]] : lo ? [[-20, -58], [20, -58]] : bay ? [[-30, -60 - 14 * u], [30, -60 - 14 * u]] : [[-19, -46], [19, -46]], mood: lo ? 'lo' : clean >= 5 || xoay >= 0 ? 'cuoi' : 'vui' }, { yaw: goc, gap: xoay >= 0, cao: lift, id: 'ta', do_: lo ? 0.16 : 0 });
    if (doiT > 0) { const px = X + lech + (1 - doiT) * S * 2.1, chay = doiT < 1; if (chay) d.kid(px, gy, S * 0.95, FRIENDS[1], { view: 'front', stride: clock * 12, running: true, arm: 0, mood: 'cuoi' }, { yaw: doi > 0 ? -1.5 : 1.5, z: (1 - doiT) * 0.9 * d.met, id: 'ban' }); else d.deo(px, gy, S * 0.95, FRIENDS[1], { nhun: bay ? 0.02 : 0.1, chan: bay ? [[-7, -8], [6, -13]] : undefined, tay: bay ? [[-29, -66], [29, -66]] : [[-19, -46], [19, -46]], mood: 'cuoi' }, { yaw: 0, cao: lift, id: 'ban' }); }
    if (soi) { const e = Math.min(1, soi.t * 2.4), p = d.P(soi.x, gy, Math.abs(Math.sin(e * Math.PI * 2)) * (1 - e) * 60, 0.22 * d.met); d.vat('soi', honSoi, p, 0.7); d.vong([p[0], 0, p[2]], 0.17 + 0.03 * Math.sin(clock * 8), '#ffd23f', 0.04); }
    const crowd = 2 + Math.min(4, Math.floor(beats / 8)); for (let i = 0; i < crowd; i++) { const q = [-1.05, 1.15, -0.5, 1.7, -1.6, 0.1][i]; d.tu(X + q * S * 0.95, gy, S * 0.95, FRIENDS[(i + 2) % FRIENDS.length], clean >= 5 ? 'reo' : i % 2 ? 'votay' : 'vay', { id: `x${i}`, z: -(1.75 + (i % 2) * 0.3) * d.met, yaw: -q * 0.25, noi: beatHit > 0.4, net: 'cuoi2' }); }
    const pT = d.P(X + S * 0.62, gy, 0, -2.2 * d.met); if (!d.khuat(pT)) d.vat('trong', trongCai, pT, -0.2, 0.9 + beatHit * 0.04);
    if (beats === 0 && !lo) { const o = d.P(X, gy, S * 0.55), m = d.man(o), r = (d.tiLe(o) / d.met) * S, left = clamp((TAU - angle) / TAU, 0, 1); c.strokeStyle = left < 0.24 ? '#ffd23f' : 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.arc(m[0], m[1], r * (0.62 + left * 0.7), 0, TAU); c.stroke(); }
  };

  return {
    san: { kieu: 'ngang', nen: 'gach', lang: 'nha', nghieng: s.h > s.w ? 17 : 14, met: () => coNguoi() / 1.3, khung: () => { const S = coNguoi(), x = s.h > s.w ? 1.4 : 1.9; return [s.w / 2 - S * x, s.h * 0.72 - S * 1.55, s.w / 2 + S * x, s.h * 0.72]; }, rong: () => { const S = coNguoi(); return [s.w / 2 - S * 2.6, s.h * 0.72 - S * 1.6, s.w / 2 + S * 2.6, s.h * 0.72]; }, sau: 0.9, le: s.h > s.w ? [0.2, 0.17] : [0.17, 0.08], ve: ve3 },
    paint: (c, w, h) => paintCourt(c, w, h, h * 0.46, 'gach', 40),
    frame(dt, c) {
      step(dt);
      if (!over) s.prompt(beats === 0 && tripped <= 0 ? 'Chạm để nhảy khi dây sắp chạm đất' : s.fresh && !daXoay && beats > 3 && beats < 9 ? 'Đang bay mà chạm lần nữa là xoay một vòng!' : '');
      if (doiT > 0 && doiT < 1) chanChay(0.2, 0.3, true); if (s.ve3(c)) return;
      const { w, h } = s, gy = h * 0.72, size = Math.min(h * 0.2, w * 0.42);
      // Khán giả đông dần
      const crowd = Math.min(5, Math.floor(beats / 8));
      for (let i = 0; i < crowd; i++) kid(c, w * [0.32, 0.68, 0.24, 0.76, 0.5][i], h * (i < 2 ? 0.52 : 0.49), size * 0.52, FRIENDS[(i + 2) % FRIENDS.length], { view: 'front', stride: 0, running: false, arm: beatHit > 0.4 ? 0.9 : 0.3, mood: 'cuoi' });
      drum(c, w * 0.5, h * 0.9, Math.min(110, w * 0.26), beatHit);
      shade(c, w * 0.14, gy, size * 0.24); shade(c, w * 0.86, gy, size * 0.24);
      const u = air < 0 ? 0 : air / hang(), lift = air < 0 ? 0 : 4 * u * (1 - u) * size * 0.42;
      shade(c, w / 2, gy, size * 0.26 * (1 - lift / size));
      // Hai bạn quay dây: nắm tay đi vòng tròn theo dây
      const vx = 27 + 5 * Math.sin(angle), vy = -52 + 9 * Math.cos(angle), lo = tripped > 0;
      deo(c, w * 0.14, gy, size, TEO, { quay: 0.55, tay: [[-19, -38], lo ? [24, -42] : [vx, vy]], siet: true, mood: lo ? 'cuoi' : 'vui', blink: clock % 3 < 0.1 }); d1 = tayO(w * 0.14, gy, size, 1);
      deo(c, w * 0.86, gy, size, HOA, { quay: -0.55, tay: [lo ? [-24, -42] : [-vx, vy], [19, -38]], siet: true, mood: 'vui', blink: clock % 3.7 < 0.1 }); d2 = tayO(w * 0.86, gy, size, 0);
      const front = angle > Math.PI; // dây xuống phía trước, lên phía sau
      if (!front) rope(c, size);
      if (soi) { const e = Math.min(1, soi.t * 4), R = size * 0.075; shade(c, soi.x, gy + 2, R * 1.6); c.strokeStyle = '#ffd23f'; c.lineWidth = 3.5; c.beginPath(); c.arc(soi.x, gy - R * 0.4, R * 2 + Math.sin(clock * 8) * 2.5, 0, TAU); c.stroke(); vienSoi(c, soi.x, gy - R * 0.5 - Math.abs(Math.sin(Math.min(1, soi.t * 2.4) * Math.PI * 2)) * (1 - e) * 30, R, 2, 1); }
      const lech = doiT * size * 0.3, bx = w / 2 - lech;
      if (doiT > 0) { const px = w / 2 + lech + (1 - doiT) * w * 0.55, chay = doiT < 1; shade(c, px, gy, size * 0.24 * (1 - lift / size)); kid(c, px, gy - (chay ? 0 : lift), size * 0.95, FRIENDS[1], { view: 'front', stride: clock * 12, running: chay, arm: chay ? 0.4 : lift > 4 ? 0.75 : 0.1, mood: 'cuoi' }); }
      c.save(); c.translate(bx, gy - lift); const goc = xoay >= 0 ? Math.min(1, xoay) * TAU : 0, cx = Math.cos(goc); c.scale(Math.abs(cx) < 0.12 ? 0.12 : Math.abs(cx), nhat > 0 ? 1 - Math.sin((nhat / 0.32) * Math.PI) * 0.34 : 1);
      kid(c, 0, 0, size, BI, { view: cx < 0 ? 'back' : 'front', stride: 0, running: false, arm: nhat > 0 ? 0 : lift > 4 ? 0.7 : 0.1, mood: tripped > 0 ? 'lo' : clean >= 5 || xoay >= 0 ? 'cuoi' : 'vui' }); c.restore();
      if (front || tripped > 0) rope(c, size);
      if (beats === 0 && tripped <= 0) { // vòng báo thời điểm chạm cho người mới
        const left = clamp((TAU - angle) / TAU, 0, 1);
        c.strokeStyle = left < 0.24 ? '#ffd23f' : 'rgba(255,255,255,.8)'; c.lineWidth = 5;
        c.beginPath(); c.arc(w / 2, gy - size * 0.5, size * (0.62 + left * 0.7), 0, TAU); c.stroke();
      }
    },
    down: (x: number, y: number) => { if (!nhatSoi(x, y)) jump(); }, tam: () => [s.w / 2, s.h * 0.62],
    space: (d) => { if (d) jump(); },
    soi: () => ({ air, hang: hang(), con: ((TAU - angle) / TAU) * period(), over, xoay, soi, doi, beats, lives }),
  };
}

export const info: Info = {
  id: 'nhay-day', stats: ['nhịp', 'điểm'], lives: 3, lead: 'Tớ nhảy dây được', unit: 'nhịp',
  goals: [12, 34, 55, 82], thu: 5, goalText: (n) => `Nhảy đủ ${n} nhịp`,
  titles: ['Còn vướng dây', 'Bắt được nhịp rồi', 'Dẻo như dây thun', 'Nhịp trống Mê Linh', 'Chân có lò xo'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
