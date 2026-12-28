// Đập niêu: nhìn vị trí niêu, bịt mắt, nghe bạn chỉ đường rồi vung gậy.
import { gay } from '../art/hoi.ts';
import { tayO } from '../art/nguoi-that.ts';
import { trongTay } from '../art/vat-that.ts';
import { phat, sfx } from '../audio.ts';
import { BI, HOA, INK, TEO, kid, type Ctx } from '../art/figures.ts';
import { paintCourt, pot, potSign, shade } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

interface Pot { x: number; kind: 'keo' | 'nuoc'; broken: boolean }

export function create(s: Stage): Game {
  const from = [0, 3, 5, 8][s.level] ?? 0;
  let round = from, got = 0, sticks = 3, over = false;
  let phase: 'nhin' | 'di' | 'mo' = 'nhin', t = 0, clock = 0;
  let pots: Pot[] = [], half = 0, x = 0, side = 0, veer = 0, walk = 5, blind = 0, stride = 0;
  let call = { who: 'Hoa', text: '', dir: 0, t: 9 }, nextCall = 0, swing = 0, wet = 0;
  const barY = () => s.h * 0.34;
  const btnY = () => s.h * 0.84;

  const begin = () => {
    round++; phase = 'nhin'; t = 0; swing = 0; wet = 0; side = 0;
    const n = Math.min(6, 3 + Math.floor((round - 1) / 3)), gap = (s.w * 0.84) / n;
    half = Math.min(gap / 2, s.w * 0.1);
    const lucky = Math.floor(Math.random() * n);
    pots = Array.from({ length: n }, (_, i) => ({ x: s.w * 0.08 + gap * (i + 0.5), kind: i === lucky || (n > 3 && Math.random() < 0.2) ? 'keo' : 'nuoc', broken: false }));
    x = rand(0.25, 0.75) * s.w; veer = rand(0, 9);
    walk = Math.max(3, 5.4 - round * 0.15);
    call.t = 9; nextCall = 0.5;
  };
  begin();

  /** Niêu kẹo gần chỗ đang đứng nhất; Hoa luôn chỉ tới niêu này. */
  const target = () => pots.filter((p) => p.kind === 'keo').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];

  const say = (who: string, dir: number, text: string) => {
    call = { who, text, dir, t: 0 };
    if (who === 'Tèo') sfx.hum(0.9);
    else if (dir === 0) { sfx.flute(784, 0.16, 0.1); } else sfx.flute(dir < 0 ? 392 : 587, 0.18, 0.1);
  };

  const strike = () => {
    if (phase !== 'di' || over) return;
    phase = 'mo'; const early = t < walk; t = 0; swing = 1;
    const hit = early ? undefined : pots.find((p) => Math.abs(p.x - x) < half * 0.82);
    if (hit) {
      hit.broken = true; phat('gay', { to: 0.6 }); sfx.smash(); s.shake(0.25); s.puff(hit.x, barY() + 20, 12, 7, '#b8653a'); navigator.vibrate?.(40);
      if (hit.kind === 'keo') { got++; sfx.close(); sfx.reo(); s.puff(hit.x, barY() + 30, 10, 6, '#ffd23f'); s.float('Trúng niêu kẹo!', hit.x, barY() - 40, '#ffd23f', 30, 1.4); }
      else { wet = 1; sfx.splash(); phat('cuoi', { to: 0.8, tre: 0.4 }); s.puff(hit.x, barY() + 30, 14, 6, '#4fa6d8'); s.float('Ướt như chuột!', hit.x, barY() - 40, '#a9dcff', 28, 1.4); }
    } else {
      sticks--; if (!phat('vut')) sfx.whoosh(); phat('oa', { to: 0.55, tre: 0.2 }); s.lives(sticks);
      s.float(early ? 'Vung gậy sớm quá!' : 'Đập trượt rồi!', s.w / 2, barY() - 40, '#ffb0a0', 28, 1.4);
      if (sticks <= 0) { over = true; s.finish(got, `${round - from} lần vung gậy`, 1.6); }
    }
    s.stat(0, got);
  };

  const step = (dt: number) => {
    t += dt; clock += dt; call.t += dt;
    blind += ((phase === 'di' ? 1 : 0) - blind) * Math.min(1, dt * 9);
    swing = Math.max(0, swing - dt * 2.4);
    if (phase === 'nhin') { if (t > Math.max(1.5, 2.9 - round * 0.1)) { phase = 'di'; t = 0; sfx.drum(0.7); } return; }
    if (phase === 'mo') { if (t > 1.45 && !over) begin(); return; }
    stride += dt * 9;
    // Bịt mắt thì đi hay bị lệch
    const drift = Math.min(0.26, 0.045 + round * 0.012) * s.w * (Math.sin(clock * 0.9 + veer) + 0.6 * Math.sin(clock * 2.1 + veer * 2));
    x = clamp(x + (side * s.w * 0.31 + drift) * dt, s.w * 0.06, s.w * 0.94);
    if (call.dir !== 0 && Math.abs(target().x - x) < half * 0.35) nextCall = Math.min(nextCall, 0.06); // vừa thẳng hàng là Hoa la liền
    if ((nextCall -= dt) <= 0) {
      const tease = round >= 4 && call.who === 'Hoa' && Math.random() < 0.32;
      const d = target().x - x, dir = Math.abs(d) < half * 0.5 ? 0 : Math.sign(d);
      if (tease) say('Tèo', dir === 0 ? (Math.random() < 0.5 ? -1 : 1) : -dir, dir > 0 ? 'Trái, trái kìa!' : 'Phải, phải kìa!');
      else say('Hoa', dir, dir === 0 ? (t >= walk ? 'Đúng rồi, đập!' : 'Thẳng, đi tiếp!') : `${dir < 0 ? 'Trái' : 'Phải'} ${Math.abs(d) > s.w * 0.2 ? 'nữa!' : 'xíu!'}`);
      nextCall = tease ? 0.6 : 0.72;
    }
    if (t > walk + 2.2) strike(); // chần chừ quá thì vung đại
  };

  const caller = (c: Ctx) => {
    if (phase !== 'di' || call.t > 1.1 || !call.text) return;
    const { w, h } = s, good = call.who === 'Hoa', y = h * 0.42;
    const px = call.dir === 0 ? w / 2 : call.dir < 0 ? w * 0.27 : w * 0.73;
    c.globalAlpha = clamp(call.t / 0.08, 0, 1) * clamp((1.1 - call.t) / 0.25, 0, 1);
    kid(c, px, y - 26, 84, good ? HOA : TEO, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' });
    c.font = '400 25px Bungee, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = Math.min(w - 24, c.measureText(call.text).width + 34), bx = clamp(px - tw / 2, 12, w - tw - 12);
    c.fillStyle = good ? '#fffdf6' : '#ffd0b8'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(bx, y - 22, tw, 46, 14); c.fill(); c.stroke();
    c.fillStyle = INK; c.fillText(call.text, bx + tw / 2, y + 2);
    if (call.dir) { // mũi tên lớn cho người tắt tiếng
      const mx = call.dir < 0 ? w * 0.16 : w * 0.84, my = h * 0.58, d = call.dir * 26;
      c.fillStyle = good ? '#ffd23f' : '#ffb0a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx + d, my); c.lineTo(mx - d * 0.4, my - 28); c.lineTo(mx - d * 0.4, my + 28); c.closePath(); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  };

  const buttons = (c: Ctx) => {
    const { w, h } = s, y = btnY(), bh = Math.min(74, h * 0.11), ready = t >= walk;
    c.strokeStyle = INK; c.lineWidth = 3; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const d of [-1, 1]) {
      const cx = d < 0 ? w * 0.17 : w * 0.83;
      c.fillStyle = side === d ? '#f6c343' : '#fffdf6'; c.beginPath(); c.roundRect(cx - w * 0.13, y, w * 0.26, bh, 16); c.fill(); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.moveTo(cx + d * 15, y + bh / 2); c.lineTo(cx - d * 9, y + bh / 2 - 15); c.lineTo(cx - d * 9, y + bh / 2 + 15); c.closePath(); c.fill();
    }
    const p = ready ? 3 + Math.sin(clock * 14) * 3 : 0;
    c.fillStyle = ready ? '#e5482f' : '#c23a24'; c.beginPath(); c.roundRect(w * 0.335 - p, y - p, w * 0.33 + p * 2, bh + p * 2, 18); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = '400 25px Bungee, sans-serif'; c.fillText('ĐẬP!', w / 2, y + bh / 2 + 1);
  };

  return {
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.36, 'nau', 5);
      c.strokeStyle = INK; c.lineWidth = 13; c.lineCap = 'round'; const y = barY() - Math.min(w * 0.17, 74) * 1.6;
      const bar = () => { c.beginPath(); c.moveTo(w * 0.03, h * 0.44); c.lineTo(w * 0.03, y); c.lineTo(w * 0.97, y); c.lineTo(w * 0.97, h * 0.44); c.stroke(); };
      bar(); c.strokeStyle = '#c9a04a'; c.lineWidth = 8; bar();
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s, ps = Math.min(half * 1.75, w * 0.17);
      if (phase !== 'di' || blind < 0.9) {
        for (const p of pots) {
          if (p.broken) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, barY() - ps * 1.6); c.lineTo(p.x, barY() - ps * 0.8); c.stroke(); continue; }
          pot(c, p.x, barY(), ps, '', Math.sin(clock * 2 + p.x) * 0.05); potSign(c, p.x, barY() + ps * 0.18, ps * 0.42, p.kind);
        }
        for (const [k, look] of [HOA, TEO].entries()) kid(c, w * (k ? 0.9 : 0.1), h * 0.6, h * 0.12, look, { view: 'front', stride: 0, running: false, arm: phase === 'mo' ? 0.9 : 0.2, mood: phase === 'mo' ? 'cuoi' : 'vui' });
        const k = phase === 'nhin' ? 0 : phase === 'di' ? clamp(t / walk, 0, 1) : 1, y = lerp(h * 0.78, h * 0.56, k), size = lerp(h * 0.2, h * 0.17, k);
        shade(c, x, y, size * 0.24);
        kid(c, x, y, size, { ...BI, hat: phase === 'nhin' && t < 0.9 ? undefined : 'bitmat' }, { view: 'back', stride, running: phase === 'di', arm: phase === 'mo' ? 1 : 0.4, siet: true, mood: 'vui' });
        { const g = phase === 'mo' ? lerp(-0.2, 0.9, swing) : 0.45, t = tayO(x, y, size, 1), sx = Math.sin(g) * size, sy = -Math.cos(g) * size; trongTay(c, [t], size * 0.028, () => gay(c, t[0] - sx * 0.08, t[1] - sy * 0.08, t[0] + sx * 0.72, t[1] + sy * 0.72, size * 0.036)); } // gậy tre nằm trong nắm tay phải
        if (wet > 0) { c.fillStyle = 'rgba(79,166,216,.8)'; for (let i = 0; i < 6; i++) { const q = (clock * 1.4 + i / 6) % 1; c.beginPath(); c.arc(x + Math.sin(i * 2.3) * size * 0.3, y - size + q * size, 3.6, 0, TAU); c.fill(); } }
      }
      if (blind > 0.02) { // tấm khăn đỏ che mắt
        c.globalAlpha = blind; c.fillStyle = '#5e1a1c'; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(255,190,170,.07)'; c.lineWidth = 2; c.beginPath(); for (let i = -h; i < w; i += 15) { c.moveTo(i, 0); c.lineTo(i + h, h); } c.stroke(); c.globalAlpha = 1;
      }
      if (phase === 'di') {
        const k = clamp(t / walk, 0, 1), bx = w * 0.12, bw = w * 0.76, y = h * 0.74;
        c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 3, y - 3, bw + 6, 16, 8); c.fill();
        c.fillStyle = k >= 1 ? '#ffd23f' : '#e9d6b4'; c.beginPath(); c.roundRect(bx, y, Math.max(10, bw * k), 10, 5); c.fill();
        c.fillStyle = '#ffe9cf'; c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k >= 1 ? 'Tới tầm rồi!' : 'Đang bước tới…', w / 2, y - 17);
        caller(c); buttons(c);
      }
      if (!over) s.prompt(phase === 'nhin' ? 'Nhớ chỗ niêu có kẹo!' : phase === 'di' && round === from + 1 && round < 4 ? 'Nghe Hoa chỉ, bước trái phải' : phase === 'di' && round === 4 ? 'Cẩn thận Tèo chỉ sai!' : '');
    },
    down(px, py) {
      if (phase !== 'di') return;
      if (py > btnY() - 12 && Math.abs(px - s.w / 2) < s.w * 0.175) strike();
      else side = px < s.w / 2 ? -1 : 1;
    },
    move(px) { if (side) side = px < s.w / 2 ? -1 : 1; },
    up() { side = 0; },
    space(d) { if (d) strike(); },
  };
}

export const info: Info = {
  id: 'dap-nieu', stats: ['niêu'], lives: 3, lead: 'Bịt mắt mà tớ đập trúng', unit: 'niêu',
  luotGiay: 90,
  goals: [5, 5, 6, 9], thu: 2, goalText: (n, l) => `Đập trúng ${n} niêu kẹo${['', ', Tèo hay chỉ bậy', ', bịt mắt đi rất lảo đảo', ', lảo đảo và ít thời gian'][l]}`,
  titles: ['Đập vào không khí', 'Trúng niêu có quà', 'Đập đâu trúng đó', 'Tai thính nhất hội', 'Bịt mắt như không'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
