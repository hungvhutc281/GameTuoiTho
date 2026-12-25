// Làm đồ chơi trên máy: mỗi món là một chuỗi bước, mỗi bước một động tác tay thật
// (cắt theo nét, kéo gấp, quấn dây đều tay, canh đúng lúc).
import { porch } from '../art/banners.ts';
import { INK, type Ctx } from '../art/figures.ts';
import { phat, sfx } from '../audio.ts';
import type { Game, Info, Stage } from '../engine/shell.ts';
import { TAU, clamp } from '../engine/util.ts';
import { ease } from '../store.ts';

type XY = [number, number];
/** Tọa độ tính theo cỡ bàn làm: tâm (0,0), mép khoảng 1. */
export type Step = { say: string } & (
  | { kind: 've'; path: XY[]; tool: 'keo' | 'but' | 'tay' | 'day' }
  | { kind: 'keo'; from: XY; to: XY }
  | { kind: 'quan'; at: XY; r: number; turns: number }
  | { kind: 'canh'; times: number; hit: string }
);
export interface Toy {
  id: string; lead: string;
  steps: Step[];
  /** Vẽ món đồ khi đã xong `n` bước, bước hiện tại đi được `k` (0 đến 1), tay đang ở `p`. */
  art(c: Ctx, n: number, k: number, p: XY | null, t: number): void;
  need: string; how: string[]; safe: string; why: string;
}

/** Tay phải khéo dần theo mức. Độ rộng tính theo cỡ bàn làm, thời gian tính bằng giây cho mỗi bước. */
const FEEL = {
  line: [0.165, 0.102, 0.067, 0.052], drop: [0.16, 0.096, 0.057, 0.042], time: [0, 18, 11, 8.5],
  band: [7, 3.2, 2.3, 1.7], green: [0.58, 0.4, 0.29, 0.255], swing: [2.4, 1.9, 1.5, 1.3], ahead: [1, 1, 0.45, 0.24],
};
const SPIN = 7; // tốc độ quấn dây đẹp nhất, radian mỗi giây
const LIVES = 3;

/** Chia đường gấp khúc thành các điểm cách đều. */
export function dense(path: XY[], gap = 0.02) {
  const out: XY[] = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / gap));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}
/** Vòng cung hay xoáy ốc, dùng để khai báo nét cắt. */
export const arc = (x: number, y: number, r0: number, r1: number, a0: number, a1: number, flat = 1, n = 40): XY[] =>
  Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k; return [x + Math.cos(a) * r, y + Math.sin(a) * r * flat]; });

export function craft(toy: Toy) {
  return (s: Stage): Game => {
    const l = Math.min(s.level, 3), soft = l === 3 ? ease('lam') : 1;
    const tol = FEEL.line[l] * soft, drop = FEEL.drop[l] * soft, limit = FEEL.time[l] * (0.5 + soft / 2), band = FEEL.band[l] * soft, green = FEEL.green[l] * soft;
    const lines = toy.steps.map((q) => (q.kind === 've' ? dense(q.path) : []));
    let n = 0, k = 0, left = limit, lives = LIVES, t = 0, over = false, rest = 0.5, pos: XY | null = null, held = false;
    let idx = 0, last: XY | null = null, spin = 0, angle = 0, speed = 0, off = 0, hits = 0, beat = 0, tick = 0, bad = 0;
    s.lives(lives);

    const top = () => s.h * 0.24;
    const unit = () => Math.min(s.w * 0.42, (s.h - top()) * 0.36);
    const mid = (): XY => [s.w / 2, top() + (s.h - top()) * 0.5];
    const toUnit = (x: number, y: number): XY => { const [mx, my] = mid(), u = unit(); return [(x - mx) / u, (y - my) / u]; };
    const px = (p: XY): XY => { const [mx, my] = mid(), u = unit(); return [mx + p[0] * u, my + p[1] * u]; };

    const reset = () => { k = 0; idx = 0; spin = 0; speed = 0; off = 0; hits = 0; left = limit; held = false; last = null; pos = null; };
    const done = () => {
      n++; reset(); rest = 0.55; sfx.home();
      const [x, y] = mid(); s.puff(x, y, 8, 5, '#ffe9a8');
      s.stat(0, n);
      if (n >= toy.steps.length) over = true; else s.float('Được rồi!', x, y - unit() * 0.7, '#ffd23f', 26, 0.8);
    };
    const slip = (text: string, soften = false) => {
      if (over || bad > 0) return;
      bad = 0.5; held = false; last = null; left = limit;
      sfx.miss(); s.shake(0.18);
      const [x, y] = mid();
      s.float(text, x, y - unit() * 0.6, '#ffb0a0', 26);
      if (soften) return;
      s.lives(--lives);
      if (lives <= 0) { over = true; s.finish(n, `Xong ${n} trên ${toy.steps.length} bước`, 1.1); }
    };

    const follow = (to: XY) => {
      const q = toy.steps[n]; if (q.kind !== 've') return;
      const path = lines[n], ahead = Math.ceil((tol * 1.8 + 0.06) / 0.02);
      let best = -1, bd = 9;
      for (let i = Math.max(0, idx - 6); i <= Math.min(path.length - 1, idx + ahead); i++) { const d = Math.hypot(path[i][0] - to[0], path[i][1] - to[1]); if (d < bd) { bd = d; best = i; } }
      if (bd > tol) { idx = Math.max(0, idx - 12); k = idx / (path.length - 1); slip('Lệch nét rồi!'); return; }
      if (best > idx) { idx = best; k = idx / (path.length - 1); if ((tick += 1) % 7 === 0 && !phat(({ keo: 'cat', but: 'but', day: 'day', tay: 'ho' } as const)[q.tool], { to: 0.6 })) sfx.tick(); }
      if (idx >= path.length - 2) done();
    };

    return {
      paint(c, w, h) { porch(c, w, h, h * 0.2); },
      frame(dt, c) {
        t += dt; bad = Math.max(0, bad - dt);
        const q = toy.steps[n];
        if (rest > 0) rest -= dt;
        else if (!over && q) {
          if (limit && (left -= dt) <= 0) slip('Hết giờ bước này!');
          if (q.kind === 'quan' && held) {
            speed += (0 - speed) * Math.min(1, dt * 2.2); // đứng tay thì chậm dần
            const wrong = Math.abs(speed - SPIN) > band && spin > 0.6;
            off = wrong && l > 0 ? off + dt : Math.max(0, off - dt * 1.5);
            if (off > 0.75) { off = 0; spin = Math.max(0, spin - TAU * 0.7); slip(speed > SPIN ? 'Nhanh quá, rối dây!' : 'Chậm quá, tuột dây!'); }
          }
          if (q.kind === 'canh') beat += (dt * TAU) / FEEL.swing[l];
        }
        const u = unit(), [mx, my] = mid(), now = toy.steps[n];
        c.save(); c.translate(mx, my); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
        toy.art(c, n, k, pos, t);
        c.restore();
        if (over || !now) { s.prompt(''); return; }
        s.prompt(now.say, bad > 0);
        c.lineCap = 'round'; c.lineJoin = 'round';
        if (now.kind === 've') {
          const path = lines[n], end = Math.min(path.length - 1, Math.ceil(idx + path.length * FEEL.ahead[l]));
          c.strokeStyle = 'rgba(255,253,246,.62)'; c.lineWidth = tol * u * 2; c.beginPath(); for (let i = idx; i <= end; i += 2) c.lineTo(...px(path[i])); c.stroke();
          c.setLineDash([8, 8]); c.strokeStyle = '#c23a24'; c.lineWidth = 2.6; c.beginPath(); for (let i = idx; i <= end; i++) c.lineTo(...px(path[i])); c.stroke(); c.setLineDash([]);
          const at = px(path[idx]); dot(c, at[0], at[1], 11 + (held ? 0 : Math.sin(t * 6) * 3), '#c23a24');
          if (!held && s.fresh) { const g = px(path[Math.min(path.length - 1, idx + Math.floor(((t * 0.5) % 1) * path.length * 0.3))]); hand(c, g[0], g[1]); }
          else tool(c, at[0], at[1], now.tool, path, idx);
        } else if (now.kind === 'keo') {
          const a = px(held && pos ? pos : now.from), b = px(now.to);
          c.setLineDash([7, 7]); c.strokeStyle = '#1f6f66'; c.fillStyle = 'rgba(31,111,102,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(b[0], b[1], Math.max(9, drop * u), 0, TAU); c.fill(); c.stroke(); c.setLineDash([]);
          c.strokeStyle = 'rgba(194,58,36,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
          dot(c, a[0], a[1], 13 + (held ? 0 : Math.sin(t * 6) * 3), '#c23a24');
          if (!held) { const e = (t * 0.7) % 1; hand(c, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); }
        } else if (now.kind === 'quan') {
          const [x, y] = px(now.at), r = now.r * u;
          c.strokeStyle = 'rgba(255,253,246,.75)'; c.lineWidth = 16; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
          c.strokeStyle = '#1f6f66'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
          const a = held ? angle : t * 2.4; dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 13, '#c23a24');
          if (!held) hand(c, x + Math.cos(a) * r, y + Math.sin(a) * r);
          if (l > 0) gauge(c, s.w / 2, s.h - 46, Math.min(300, s.w * 0.76), clamp(speed / (SPIN * 2), 0, 1), 0.5, band / SPIN / 2, 'chậm', 'nhanh');
        } else {
          gauge(c, s.w / 2, s.h - 46, Math.min(320, s.w * 0.82), 0.5 + Math.sin(beat) * 0.5, 0.5, green / 2);
          for (let i = 0; i < now.times; i++) dot(c, s.w / 2 + (i - (now.times - 1) / 2) * 26, s.h - 82, 7, i < hits ? '#1f6f66' : '#fffdf6');
        }
        if (limit && rest <= 0) { // đồng hồ của bước
          const x = s.w - 30, y = s.h * 0.215 + 10, f = clamp(left / limit, 0, 1);
          c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = f < 0.3 ? '#c23a24' : '#1f6f66'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.closePath(); c.fill();
        }
      },
      down(x, y) {
        const q = toy.steps[n]; if (over || !q || rest > 0 || bad > 0) return;
        const p = toUnit(x, y), near = (a: XY, r: number) => Math.hypot(p[0] - a[0], p[1] - a[1]) < r;
        if (q.kind === 've') { if (near(lines[n][idx], tol + 0.13)) { held = true; last = p; pos = p; } } // chạm gần đầu nét là bắt được
        else if (q.kind === 'keo') { if (near(q.from, 0.34)) { held = true; pos = p; sfx.pickup(); } }
        else if (q.kind === 'quan') { held = true; angle = Math.atan2(p[1] - q.at[1], p[0] - q.at[0]); last = p; speed = SPIN; tick = performance.now(); }
        else tap();
      },
      move(x, y) {
        const q = toy.steps[n]; if (!held || over || !q || bad > 0) return;
        const p = toUnit(x, y); pos = p;
        if (q.kind === 've') {
          const from = last ?? p, m = Math.max(1, Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / 0.03)), at = n;
          for (let i = 1; i <= m && held && n === at; i++) follow([from[0] + ((p[0] - from[0]) * i) / m, from[1] + ((p[1] - from[1]) * i) / m]);
          if (held && n === at) last = p;
        } else if (q.kind === 'keo') k = clamp(1 - Math.hypot(p[0] - q.to[0], p[1] - q.to[1]) / Math.hypot(q.from[0] - q.to[0], q.from[1] - q.to[1]), 0, 1);
        else if (q.kind === 'quan') {
          const a = Math.atan2(p[1] - q.at[1], p[0] - q.at[0]); let d = a - angle; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
          const now = performance.now(), dt = clamp((now - tick) / 1000, 0.004, 0.1); tick = now; angle = a; d = Math.abs(d);
          speed += (clamp(d / dt, 0, 30) - speed) * Math.min(1, dt * 7);
          if (d < 1.4) spin += d;
          k = clamp(spin / (q.turns * TAU), 0, 1);
          if (Math.floor(spin / 1.6) !== Math.floor((spin - d) / 1.6) && !phat('day', { to: 0.8 })) sfx.creak();
          if (k >= 1) done();
        }
      },
      up(_x, _y, ok) {
        const q = toy.steps[n]; if (!held || !q) return;
        held = false; last = null;
        if (q.kind === 'keo' && pos) {
          if (Math.hypot(pos[0] - q.to[0], pos[1] - q.to[1]) <= drop) done();
          else { k = 0; pos = null; if (ok) slip('Chưa khớp!', l === 0); }
        }
        if (q.kind === 'quan') { speed = 0; off = 0; }
      },
      space(down) { if (down && toy.steps[n]?.kind === 'canh' && !over && rest <= 0) tap(); },
    };

    function tap() {
      const q = toy.steps[n]; if (q.kind !== 'canh' || bad > 0) return;
      if (Math.abs(Math.sin(beat)) <= green) { hits++; k = hits / q.times; if (!phat(/Tùng/.test(q.hit) ? 'trong' : /Tâng/.test(q.hit) ? 'cau' : /BỤP/.test(q.hit) ? 'no' : /Cộc/.test(q.hit) ? 'bua' : 'dung', { to: 0.8 })) sfx.clack(0.8); const [x, y] = mid(); s.float(q.hit, x, y - unit() * 0.5, '#b9f07c', 26, 0.6); if (hits >= q.times) done(); } else slip('Trượt nhịp!');
    }
  };
}

function dot(c: Ctx, x: number, y: number, r: number, col: string) { c.fillStyle = col; c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Math.max(3, r), 0, TAU); c.fill(); c.stroke(); }

/** Bàn tay chỉ dẫn. */
function hand(c: Ctx, x: number, y: number) {
  c.save(); c.translate(x, y); c.rotate(-0.35); c.fillStyle = '#f0c092'; c.strokeStyle = INK; c.lineWidth = 2.2;
  c.beginPath(); c.roundRect(-5, -2, 10, 28, 5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-7, 17, 26, 20, 8); c.fill(); c.stroke(); c.restore();
}

function tool(c: Ctx, x: number, y: number, kind: 'keo' | 'but' | 'tay' | 'day', path: XY[], i: number) {
  if (kind === 'tay') return;
  const b = path[Math.min(path.length - 1, i + 4)], a = path[Math.max(0, i - 2)], dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
  c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 2;
  if (kind === 'keo') {
    c.rotate(dir);
    for (const o of [-1, 1]) { c.save(); c.rotate(o * 0.22); c.fillStyle = '#c9d2d4'; c.beginPath(); c.moveTo(22, 0); c.lineTo(-18, -4); c.lineTo(-18, 4); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#c23a24'; c.lineWidth = 5; c.beginPath(); c.arc(-28, o * 3, 8, 0, TAU); c.stroke(); c.restore(); }
  } else if (kind === 'but') { c.rotate(-0.7); c.fillStyle = '#f6c343'; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, -5); c.lineTo(48, -5); c.lineTo(48, 5); c.lineTo(10, 5); c.closePath(); c.fill(); c.stroke(); }
  else { c.strokeStyle = '#1f6f66'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke(); }
  c.restore();
}

function gauge(c: Ctx, x: number, y: number, w: number, v: number, mid: number, half: number, lo = '', hi = '') {
  c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.roundRect(x - w / 2, y - 14, w, 28, 14); c.fill(); c.stroke();
  const a = Math.max(0.02, mid - half), b = Math.min(0.98, mid + half);
  c.fillStyle = '#7cc04f'; c.beginPath(); c.roundRect(x - w / 2 + a * w, y - 11, (b - a) * w, 22, 8); c.fill();
  if (lo) { c.fillStyle = INK; c.font = '700 12px "Be Vietnam Pro", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(lo, x - w / 2 + 12, y); c.textAlign = 'right'; c.fillText(hi, x + w / 2 - 12, y); }
  c.fillStyle = '#c23a24'; c.beginPath(); c.roundRect(x - w / 2 + 6 + v * (w - 12) - 4, y - 20, 8, 40, 4); c.fill(); c.stroke();
}

export function infoOf(toy: Toy): Info {
  const n = toy.steps.length;
  const how = ['tay thoải mái, không tính giờ', 'mỗi bước 18 giây', 'nét hẹp hơn, mỗi bước 11 giây', 'nét rất hẹp, mỗi bước khoảng 8 giây'];
  return {
    part: 'lam', id: toy.id, stats: ['bước'], lives: LIVES, lead: toy.lead, unit: 'bước', cheer: 2.4,
    goals: [n, n, n, n], goalText: (_g, l) => `${n} bước, ${how[l]}`,
    titles: ['Hỏng rồi, làm lại nhé', 'Khéo tay', 'Khéo tay hay làm', 'Thợ cả của xóm', 'Nghệ nhân nhí'],
  };
}
