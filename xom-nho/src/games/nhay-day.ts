// Nhảy dây theo trống: chạm để nhảy đúng lúc dây quét qua chân.
import { deo } from '../art/nguoi-deo.ts';
import { tayO } from '../art/nguoi-that.ts';
import { thung } from '../art/vat-that.ts';
import { phat, sfx } from '../audio.ts';
import { BI, FRIENDS, HOA, TEO, kid, type Ctx } from '../art/figures.ts';
import { drum, paintCourt, shade } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp } from '../engine/util.ts';


export function create(s: Stage): Game {
  const skip = [0, 6, 30, 58][s.level] ?? 0; // mức khó bắt đầu với nhịp dây nhanh hơn
  const rong = s.level === 0 ? 0.06 : s.level === 1 ? 0.1 : 0.14; // sớm trễ chừng này vẫn tính là nhảy qua
  const cham = s.level === 0 ? 1.18 : s.level === 1 ? 1.06 : 1; // mức nhẹ thì dây quay thong thả
  let beats = 0, score = 0, lives = 3, clean = 0;
  let angle = Math.PI, air = -1, queued = 0, tripped = 0, over = false, clock = 0, tapped = false;
  let rush = 0, beatHit = 0;           // rush: số nhịp nhanh còn lại
  let turned = false;                  // đã báo nhịp phách nhẹ ở đỉnh dây

  /** Thời gian một vòng dây, ngắn dần theo số nhịp đã nhảy. */
  const period = () => Math.max(0.46 - Math.min(0.1, Math.max(0, beats + skip - 95) * 0.0006), 1.2 - (beats + skip) * 0.0078) * cham * (rush > 0 ? 0.78 : 1);
  const hang = () => Math.min(0.5, period() * Math.max(0.58, 0.74 - (beats + skip) * 0.0009));
  const jump = () => {
    if (over || tripped > 0) return;
    tapped = true;
    if (air < 0) { air = 0; sfx.whoosh(); } else queued = 0.14;
  };

  const onGround = () => { // dây chạm đất
    sfx.drum(1); beatHit = 1;
    if (beats === 0 && !tapped) return; // chờ người mới nhìn quen nhịp
    const u = air < 0 ? -1 : air / hang();
    if (u > rong && u < 1.02 - rong) {
      const perfect = Math.abs(u - 0.5) < 0.2;
      beats++;
      clean = perfect ? clean + 1 : 0;
      score += perfect ? 10 : 5;
      s.float(perfect ? 'Đúng nhịp!' : 'Hơi lệch', s.w / 2, s.h * 0.4, perfect ? '#ffd23f' : '#fff', perfect ? 26 : 20, 0.6);
      if (clean > 0 && clean % 10 === 0) { sfx.clap(); sfx.reo(); score += 20; s.float('Cả xóm vỗ tay! +20', s.w / 2, s.h * 0.33, '#b9f07c', 24, 1.2); }
      if (rush > 0) rush--;
      else if (beats + skip >= 16 && beats % 12 === 4) { rush = 4; s.float('Nhanh lên!', s.w / 2, s.h * 0.27, '#ffb0a0', 32, 1.2); }
    } else {
      lives--; clean = 0; rush = 0; tripped = 1.1;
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
    beatHit = Math.max(0, beatHit - dt * 5);
    if (air >= 0) { air += dt; if (air >= hang()) { air = -1; sfx.step(); s.puff(s.w / 2, s.h * 0.72, 3, 5); if (queued > 0) { queued = 0; air = 0; } } }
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

  return {
    paint: (c, w, h) => paintCourt(c, w, h, h * 0.46, 'gach', 40),
    frame(dt, c) {
      step(dt);
      if (!over) s.prompt(beats === 0 && tripped <= 0 ? 'Chạm để nhảy khi dây sắp chạm đất' : '');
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
      kid(c, w / 2, gy - lift, size, BI, { view: 'front', stride: 0, running: false, arm: lift > 4 ? 0.7 : 0.1, mood: tripped > 0 ? 'lo' : clean >= 5 ? 'cuoi' : 'vui' });
      if (front || tripped > 0) rope(c, size);
      if (beats === 0 && tripped <= 0) { // vòng báo thời điểm chạm cho người mới
        const left = clamp((TAU - angle) / TAU, 0, 1);
        c.strokeStyle = left < 0.24 ? '#ffd23f' : 'rgba(255,255,255,.8)'; c.lineWidth = 5;
        c.beginPath(); c.arc(w / 2, gy - size * 0.5, size * (0.62 + left * 0.7), 0, TAU); c.stroke();
      }
    },
    down: jump,
    space: (d) => { if (d) jump(); },
  };
}

export const info: Info = {
  id: 'nhay-day', stats: ['nhịp', 'điểm'], lives: 3, lead: 'Tớ nhảy dây được', unit: 'nhịp',
  goals: [12, 34, 55, 82], thu: 5, goalText: (n) => `Nhảy đủ ${n} nhịp`,
  titles: ['Còn vướng dây', 'Bắt được nhịp rồi', 'Dẻo như dây thun', 'Nhịp trống Mê Linh', 'Chân có lò xo'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
