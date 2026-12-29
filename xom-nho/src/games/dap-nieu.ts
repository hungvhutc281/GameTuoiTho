// Đập niêu: nhìn vị trí niêu, bịt mắt, nghe bạn chỉ đường rồi vung gậy.
import { gay, nutTo } from '../art/hoi.ts';
import { tayO } from '../art/nguoi-that.ts';
import { trongTay } from '../art/vat-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, HOA, INK, TEO, kid, type Ctx } from '../art/figures.ts';
import { paintCourt, pot, potSign, shade } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { NGUOI } from '../engine/nguoi.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { giotNuoc, vienKeo } from './san/do.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

interface Keo { x: number; y: number; vx: number; vy: number; day: number; mau: string; a: number }
interface Pot { x0: number; lac: number; x: number; kind: 'keo' | 'nuoc'; broken: boolean }

export function create(s: Stage): Game {
  const from = [0, 3, 5, 8][s.level] ?? 0;
  let round = from, got = 0, sticks = 3, over = false;
  let phase: 'nhin' | 'di' | 'mo' = 'nhin', t = 0, clock = 0;
  let pots: Pot[] = [], half = 0, x = 0, side = 0, veer = 0, walk = 5, blind = 0, stride = 0;
  let call = { who: 'Hoa', text: '', dir: 0, t: 9 }, nextCall = 0, swing = 0, wet = 0;
  const barY = () => s.h * 0.34;
  const btnY = () => s.h * 0.84;

  // Đập trúng thì kẹo đổ ra, chạm mà nhặt; đủ sáu cái đổi được một gậy. Chưa chắc niêu nào thì gõ thử nghe tiếng.
  let keos: Keo[] = [], nhat = 0, tong = 0, goNghi = 0, nGo = 0, soGo = 0, dua = false;
  const doKeo = (x: number, y: number) => { const M = ['#e5482f', '#ffd23f', '#5fae4a', '#4fa6d8', '#e58ac0']; keos = Array.from({ length: 7 + s.level }, (_, i) => ({ x, y, vx: rand(-0.42, 0.42) * s.w, vy: rand(-260, -60), day: s.h * rand(0.6, 0.76), mau: M[i % 5], a: rand(0, 6) })); };
  const nhatKeo = (px: number, py: number) => { let g = -1, d0 = 48; keos.forEach((k, i) => { const [x, y] = raKeo(k), d = Math.hypot(x - px, y - py); if (d < d0) { d0 = d; g = i; } }); if (g < 0) return; const k = keos[g]; keos.splice(g, 1); nhat++; tong++; sfx.pickup(); if (nhat >= 6) { nhat = 0; if (sticks < 3) { s.lives(++sticks); s.float('Đủ sáu kẹo, đổi thêm một gậy!', s.w / 2, s.h * 0.5, '#b9f07c', 21, 1.4); } else s.float('Đầy túi kẹo rồi!', s.w / 2, s.h * 0.5, '#ffd23f', 24, 1.2); sfx.reo(); } else s.float(`Kẹo ${nhat}/6`, k.x, s.san ? keo3(k)[1] : k.y - 24, '#ffd23f', 18, 0.5); };
  const goThu = () => {
    nGo = 1; if (phase !== 'di' || over || goNghi > 0) return; goNghi = 1.3; soGo++; const X = s.w / 2, Y = s.h * 0.66, p = pots.find((q) => Math.abs(q.x - x) < half * 0.95);
    if (t < walk * 0.55) { phat('vut', { to: 0.3 }); s.float('Còn xa, gậy chưa chạm tới!', X, Y, '#ffe0b0', 19, 0.9); }
    else if (!p) { phat('vut', { to: 0.4 }); s.float('Khua vào không khí…', X, Y, '#ffe0b0', 20, 0.9); }
    else if (p.kind === 'keo') { phat('go2', { to: 0.6, cao: 5 }); phat('tre', { to: 0.4, tre: 0.12 }); s.float('Lạo xạo… có kẹo đấy!', X, Y, '#b9f07c', 23, 1); }
    else { phat('go2', { to: 0.6, cao: -5 }); sfx.splash(); s.float('Óc ách… toàn là nước!', X, Y, '#a9dcff', 23, 1); }
  };
  const veKeo = (c: Ctx, k: Keo) => { const r = Math.min(13, s.w * 0.03); c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.fillStyle = k.mau; c.strokeStyle = INK; c.lineWidth = 2; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(g * r * 0.8, 0); c.lineTo(g * r * 1.7, -r * 0.62); c.lineTo(g * r * 1.5, 0); c.lineTo(g * r * 1.7, r * 0.62); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, 0, r, r * 0.78, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, r * 0.5, 3.6, 5); c.stroke(); c.restore(); };
  const oNut = () => { const bh = Math.min(74, s.h * 0.11); return { go: { x: s.w * 0.245, w: s.w * 0.19 }, dap: { x: s.w * 0.45, w: s.w * 0.31 }, h: bh }; };

  // ---------- Sân 3D: dàn tre treo niêu ở cuối sân, bạn nhỏ bịt mắt đi từ đầu sân tới ----------
  const M3 = () => (s.w * 0.92) / 3.95, Y0 = () => s.h * 0.72, ZD = -2.6, CAO = 1.95, MAU = ['#e5482f', '#ffd23f', '#5fae4a', '#4fa6d8', '#e58ac0'], NKEO = MAU.map((m) => vienKeo(m));
  /** Viên kẹo rơi: trong tranh là x, y; ngoài sân là ngang, sâu và cao. */
  const keo3 = (k: Keo): [number, number, number] => { const z = ZD + 0.35 + clamp((k.day / s.h - 0.6) / 0.16, 0, 1) * 1.7, cao = clamp((k.day - k.y) / Math.max(1, k.day - barY() - 26), 0, 1.6) * (CAO - 0.5); return [k.x, Y0() + z * M3(), (cao + 0.07) * M3()]; };
  const raKeo = (k: Keo) => { if (!s.san) return s.raMan(k.x, k.y); const q = keo3(k); return s.raMan(q[0], q[1], q[2]); };
  const ve3 = (d: San3D, c: Ctx, dt: number) => {
    const m = d.met, z = (v: number) => Y0() + v * m, L = d.P(s.w * 0.04, z(ZD)), R = d.P(s.w * 0.96, z(ZD)), bar = CAO + 0.62;
    for (const p of [L, R]) { d.gay([p[0], 0, p[2] - 0.35], [p[0], bar + 0.18, p[2] + 0.04], 0.05, '#c9a04a'); d.gay([p[0], 0, p[2] + 0.35], [p[0], bar + 0.18, p[2] - 0.04], 0.05, '#b98a3e'); } d.gay([L[0] - 0.2, bar, L[2]], [R[0] + 0.2, bar, R[2]], 0.05, '#d9b061');
    for (const p of pots) { const q = d.P(p.x, z(ZD)), a = Math.sin(clock * 2 + p.x) * 0.05; if (p.broken) { d.gay([q[0], bar, q[2]], [q[0] + Math.sin(clock * 4) * 0.04, CAO + 0.24, q[2]], 0.01, '#e9d3a0'); continue; } const dx = Math.sin(a) * 0.7; d.gay([q[0], bar, q[2]], [q[0] + dx, CAO + 0.02, q[2]], 0.01, '#e9d3a0'); d.monThat('nieu', [q[0] + dx, CAO - 0.36, q[2]], [0, clock * 0.4 + p.lac, a], 1.5); const b: V3 = [q[0] + dx, CAO - 0.62 + Math.sin(clock * 3 + p.lac) * 0.02, q[2] + 0.02]; if (phase === 'nhin' || phase === 'mo') d.vat(p.kind === 'keo' ? 'bkeo' : 'bnuoc', p.kind === 'keo' ? NKEO[0] : giotNuoc, b, Math.sin(clock * 1.6) * 0.7, 1.9); }
    if (vo) { const q = d.P(vo.x, z(ZD)), nuoc = vo.kind === 'nuoc'; for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 0.6 + Math.random() * 1.7; if (nuoc && i > 7) d.k.tron.them(q[0], CAO - 0.2, q[2], Math.cos(a) * v * 0.7, 0.6, Math.sin(a) * v * 0.7, 0.05 + Math.random() * 0.04, '#4fa6d8', 0.9); else d.k.det.them(q[0], CAO - 0.2, q[2], Math.cos(a) * v, 1 + Math.random() * 1.4, Math.sin(a) * v, 0.07 + Math.random() * 0.06, nuoc || i % 3 ? '#b8653a' : MAU[i % 5], 1.2, 6); } vo = null; }
    const k = phase === 'nhin' ? 0 : phase === 'di' ? clamp(t / walk, 0, 1) : 1, zz = lerp(0.9, ZD + 0.62, k), dap = phase === 'mo' ? 1 - swing : 0, bit = !(phase === 'nhin' && t < 0.9), len = phase === 'mo' ? Math.sin(Math.min(1, dap * 2.2) * Math.PI * 0.5) : 0, vui1 = phase === 'mo' && pots.some((p) => p.broken && p.kind === 'keo');
    const L1 = { ...BI, hat: bit ? ('bitmat' as const) : undefined }, n = phase === 'di' ? d.kid(x, z(zz), 1.3 * m, L1, { view: 'back', stride: stride * 0.55, running: true, arm: 0, siet: true, mood: 'vui' }, { yaw: Math.PI, id: 'ta', dang: { toc: 1, tay: [[-17, -68], [20, -66 - Math.sin(clock * 3) * 5]] } }) : d.deo(x, z(zz), 1.3 * m, L1, { nhun: phase === 'mo' ? 0.1 : 0.05, tay: phase === 'mo' ? [[-20, -60], [16, -62 - (1 - Math.abs(len - 0.4)) * 40]] : [[-19, -44], [20, -50]], siet: true, mood: vui1 ? 'cuoi' : wet > 0 ? 'lo' : 'vui' }, { yaw: Math.PI, id: 'ta' });
    if (n) { const h = n.tay(1), g = phase === 'mo' ? lerp(0.5, -1.15, swing) : 0.35 + Math.sin(clock * 2) * 0.06, e: V3 = [h[0] + 0.03, h[1] + Math.cos(g) * 0.95, h[2] - Math.sin(g) * 0.95]; d.gay([h[0], h[1] - Math.cos(g) * 0.1, h[2] + Math.sin(g) * 0.1], e, 0.02, '#d9b061'); }
    for (const [i, look] of [HOA, TEO].entries()) d.tu(s.w * (i ? 0.95 : 0.05), z(ZD + 0.95), 1.22 * m, look, phase === 'mo' ? 'reo' : phase === 'di' ? 'chi' : 'vay', { id: `c${i}`, yaw: i ? -0.7 : 0.7, noi: phase === 'di', net: 'cuoi2' });
    for (let i = 0; i < 6; i++) { const q = i < 3 ? -1 : 1; d.tu(s.w / 2 + q * 2.45 * m, z(-1.5 + (i % 3) * 0.95), (1.2 + (i % 3) * 0.05) * m, NGUOI[4 + ((i * 3 + 1) % 10)].look, vui1 ? 'reo' : i % 2 ? 'votay' : 'vay', { id: `x${i}`, yaw: -q * 1.35, noi: phase === 'di' || vui1, net: 'cuoi2' }); }
    for (const o of keos) { const q = keo3(o), p = d.P(q[0], q[1], q[2]), i = Math.max(0, MAU.indexOf(o.mau)); d.vat(`keo${i}`, NKEO[i], p, [0, o.a, o.a * 0.5], 1.1); d.bongDat(p, 0.1); if (o.y >= o.day) d.vong(p, 0.2, '#ffd23f', 0.03, 0.8); }
    if (wet > 0 && dt && Math.random() < 0.6) { const p = d.P(x, z(zz)); d.k.tron.them(p[0] + (Math.random() - 0.5) * 0.4, 1.3 * Math.random() + 0.2, p[2] + (Math.random() - 0.5) * 0.3, 0, -0.5, 0, 0.03, '#4fa6d8', 0.5); } void c;
  };
  let vo: Pot | null = null; // niêu vừa vỡ, chờ tung mảnh sành ra
  const chanDi = chanChay(0.42, 0.3);

  const begin = () => {
    keos = []; goNghi = 0;
    round++; phase = 'nhin'; t = 0; swing = 0; wet = 0; side = 0;
    const n = Math.min(6, 3 + Math.floor((round - 1) / 3)), gap = (s.w * 0.84) / n;
    half = Math.min(gap / 2, s.w * 0.1);
    const lucky = Math.floor(Math.random() * n);
    pots = Array.from({ length: n }, (_, i) => ({ x0: s.w * 0.08 + gap * (i + 0.5), lac: rand(0, 6), x: s.w * 0.08 + gap * (i + 0.5), kind: i === lucky || (n > 3 && Math.random() < 0.2) ? 'keo' : 'nuoc', broken: false }));
    dua = round > 2 && round % 2 === 1; x = rand(0.25, 0.75) * s.w; veer = rand(0, 9);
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
      hit.broken = true; vo = hit; const yN = s.san ? Y0() + ZD * M3() : barY(); phat('gay', { to: 0.6 }); sfx.smash(); s.shake(0.25); s.puff(hit.x, yN + 20, 12, 7, '#b8653a'); navigator.vibrate?.(40);
      if (hit.kind === 'keo') { got++; sfx.close(); sfx.reo(); doKeo(hit.x, barY() + 26); s.puff(hit.x, yN + 30, 10, 6, '#ffd23f'); s.float('Trúng niêu kẹo!', hit.x, yN - 40, '#ffd23f', 30, 1.4); }
      else { wet = 1; sfx.splash(); phat('cuoi', { to: 0.8, tre: 0.4 }); s.puff(hit.x, yN + 30, 14, 6, '#4fa6d8'); s.float('Ướt như chuột!', hit.x, yN - 40, '#a9dcff', 28, 1.4); }
    } else {
      sticks--; if (!phat('vut')) sfx.whoosh(); phat('oa', { to: 0.55, tre: 0.2 }); s.lives(sticks);
      s.float(early ? 'Vung gậy sớm quá!' : 'Đập trượt rồi!', s.w / 2, s.san ? Y0() + ZD * M3() : barY() - 40, '#ffb0a0', 28, 1.4);
      if (sticks <= 0) { over = true; s.finish(got, `${round - from} lần vung gậy`, 1.6); }
    }
    s.stat(0, got);
  };

  const step = (dt: number) => {
    t += dt; clock += dt; call.t += dt;
    blind += ((phase === 'di' ? 1 : 0) - blind) * Math.min(1, dt * 9);
    swing = Math.max(0, swing - dt * 2.4);
    if (phase === 'nhin') { if (dua) for (const p of pots) p.x = p.x0 + Math.sin(clock * 1.5 + p.lac) * half * 0.5; if (t > Math.max(1.5, 2.9 - round * 0.1)) { phase = 'di'; t = 0; sfx.drum(0.7); } return; }
    nGo = Math.max(0, nGo - dt * 5); goNghi = Math.max(0, goNghi - dt); if (dua && phase !== 'mo') for (const p of pots) p.x = p.x0 + Math.sin(clock * 1.5 + p.lac) * half * 0.5;
    for (const k of keos) { if (k.y < k.day || k.vy < 0) { k.vy += 900 * dt; k.x = clamp(k.x + k.vx * dt, 20, s.w - 20); k.y += k.vy * dt; k.a += dt * 6; if (k.y >= k.day) { k.y = k.day; k.vy = k.vy > 160 ? -k.vy * 0.35 : 0; k.vx *= 0.5; } } }
    if (phase === 'mo') { if (t > (pots.some((p) => p.broken && p.kind === 'keo') ? (keos.length ? 3.4 : 0.9) : 1.45) && !over) begin(); return; }
    stride += dt * 9; chanDi(dt, true);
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
    const tw = Math.min(w - 24, c.measureText(call.text).width + 34), bx = clamp(px - tw / 2, w < h ? Math.min(64, w - tw - 12) : 12, w - tw - 12); // màn dọc: chừa chỗ hai nút phóng to, thu nhỏ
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
      const cx = d < 0 ? w * 0.13 : w * 0.87;
      c.fillStyle = side === d ? '#f6c343' : '#fffdf6'; c.beginPath(); c.roundRect(cx - w * 0.1, y, w * 0.2, bh, 16); c.fill(); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.moveTo(cx + d * 15, y + bh / 2); c.lineTo(cx - d * 9, y + bh / 2 - 15); c.lineTo(cx - d * 9, y + bh / 2 + 15); c.closePath(); c.fill();
    }
    const p = ready ? 3 + Math.sin(clock * 14) * 3 : 0;
    c.fillStyle = ready ? '#e5482f' : '#c23a24'; c.beginPath(); c.roundRect(w * 0.45 - p, y - p, w * 0.31 + p * 2, bh + p * 2, 18); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = '400 25px Bungee, sans-serif'; c.fillText('ĐẬP!', w * 0.605, y + bh / 2 + 1);
    nutTo(c, w * 0.245, y, w * 0.19, bh, 'Gõ thử', goNghi > 0 ? '#9a8a78' : '#1f6f66', nGo, 17);
  };

  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'hoi', nghieng: s.h > s.w ? 24 : 18, met: M3, khung: () => { const m = M3(); return [s.w / 2 - 1.95 * m, Y0() + (ZD - 0.1) * m, s.w / 2 + 1.95 * m, Y0() + 0.8 * m]; }, rong: () => { const m = M3(); return [s.w / 2 - 4 * m, Y0() + (ZD - 3.4) * m, s.w / 2 + 4 * m, Y0() + 4 * m]; }, cao: 2.6, sat: s.h > s.w ? 0.98 : 1, theo: 0, le: s.h > s.w ? [0.2, 0.14] : [0.15, 0.2], ve: ve3 },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.36, 'nau', 5);
      c.strokeStyle = INK; c.lineWidth = 13; c.lineCap = 'round'; const y = barY() - Math.min(w * 0.17, 74, h * 0.17) * 1.6;
      const bar = () => { c.beginPath(); c.moveTo(w * 0.03, h * 0.44); c.lineTo(w * 0.03, y); c.lineTo(w * 0.97, y); c.lineTo(w * 0.97, h * 0.44); c.stroke(); };
      bar(); c.strokeStyle = '#c9a04a'; c.lineWidth = 8; bar();
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s, ps = Math.min(half * 1.75, w * 0.17, h * 0.17);
      if (!s.ve3(c) && (phase !== 'di' || blind < 0.9)) {
        for (const p of pots) {
          if (p.broken) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, barY() - ps * 1.6); c.lineTo(p.x, barY() - ps * 0.8); c.stroke(); continue; }
          pot(c, p.x, barY(), ps, '', Math.sin(clock * 2 + p.x) * 0.05); potSign(c, p.x, barY() + ps * 0.18, ps * 0.42, p.kind);
        }
        for (const [k, look] of [HOA, TEO].entries()) kid(c, w * (k ? 0.9 : 0.1), h * 0.6, h * 0.12, look, { view: 'front', stride: 0, running: false, arm: phase === 'mo' ? 0.9 : 0.2, mood: phase === 'mo' ? 'cuoi' : 'vui' });
        const k = phase === 'nhin' ? 0 : phase === 'di' ? clamp(t / walk, 0, 1) : 1, y = lerp(h * 0.78, h * 0.56, k), size = lerp(h * 0.2, h * 0.17, k);
        shade(c, x, y, size * 0.24);
        kid(c, x, y, size, { ...BI, hat: phase === 'nhin' && t < 0.9 ? undefined : 'bitmat' }, { view: 'back', stride, running: phase === 'di', arm: phase === 'mo' ? 1 : 0.4, siet: true, mood: 'vui' });
        { const g = phase === 'mo' ? lerp(-0.2, 0.9, swing) : 0.45, t = tayO(x, y, size, 1), sx = Math.sin(g) * size, sy = -Math.cos(g) * size; trongTay(c, [t], size * 0.028, () => gay(c, t[0] - sx * 0.08, t[1] - sy * 0.08, t[0] + sx * 0.72, t[1] + sy * 0.72, size * 0.036)); } // gậy tre nằm trong nắm tay phải
        keos.forEach((k) => { shade(c, k.x, k.day + 5, 9); veKeo(c, k); });
        if (wet > 0) { c.fillStyle = 'rgba(79,166,216,.8)'; for (let i = 0; i < 6; i++) { const q = (clock * 1.4 + i / 6) % 1; c.beginPath(); c.arc(x + Math.sin(i * 2.3) * size * 0.3, y - size + q * size, 3.6, 0, TAU); c.fill(); } }
      }
      if (blind > 0.02) { // tấm khăn đỏ che mắt
        c.globalAlpha = blind; c.fillStyle = '#5e1a1c'; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(255,190,170,.07)'; c.lineWidth = 2; c.beginPath(); for (let i = -h; i < w; i += 15) { c.moveTo(i, 0); c.lineTo(i + h, h); } c.stroke(); c.globalAlpha = 1;
      }
      if (phase === 'di') s.tren(c, () => {
        const k = clamp(t / walk, 0, 1), bx = w * 0.12, bw = w * 0.76, y = h * 0.74;
        c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 3, y - 3, bw + 6, 16, 8); c.fill();
        c.fillStyle = k >= 1 ? '#ffd23f' : '#e9d6b4'; c.beginPath(); c.roundRect(bx, y, Math.max(10, bw * k), 10, 5); c.fill();
        c.fillStyle = '#ffe9cf'; c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k >= 1 ? 'Tới tầm rồi!' : 'Đang bước tới…', w / 2, y - 17);
        caller(c); buttons(c);
      });
      if (!over) s.prompt(phase === 'nhin' ? dua ? 'Tèo giật dây, niêu đung đưa kìa!' : 'Nhớ chỗ niêu có kẹo!' : keos.length && tong < 8 ? 'Chạm vào kẹo mà nhặt!' : phase === 'di' && round === from + 1 && round < 4 ? 'Nghe Hoa chỉ, bước trái phải' : phase === 'di' && soGo < 1 && t > walk * 0.6 ? 'Chưa chắc thì chạm Gõ thử mà nghe' : phase === 'di' && round === 4 ? 'Cẩn thận Tèo chỉ sai!' : '');
    },
    down(px, py) {
      if (phase === 'mo') nhatKeo(px, py); if (phase !== 'di') return; const o = oNut();
      if (py > btnY() - 12 && px > o.dap.x - 4 && px < o.dap.x + o.dap.w + 4) strike(); else if (py > btnY() - 12 && px > o.go.x - 4 && px < o.go.x + o.go.w + 4) goThu();
      else side = px < s.w / 2 ? -1 : 1;
    },
    move(px, py) { if (phase === 'mo') nhatKeo(px, py); if (side) side = px < s.w / 2 ? -1 : 1; },
    up() { side = 0; },
    chamMan: true, tam: () => [phase === 'nhin' ? s.w / 2 : x, s.san ? Y0() - 1.4 * M3() : s.h * (phase === 'di' ? 0.6 : 0.52)],
    space(d) { if (d) strike(); },
    phu(_k, d) { if (d) goThu(); },
    phim(x) { side = Math.sign(x); },
    soi: () => ({ phase, t, walk, x, half, pots: pots.map((p) => [p.x, p.kind, p.broken]), keos: keos.map((k) => raKeo(k)), dua, sticks, got, over }),
  };
}

export const info: Info = {
  id: 'dap-nieu', stats: ['niêu'], lives: 3, lead: 'Bịt mắt mà tớ đập trúng', unit: 'niêu',
  luotGiay: 90,
  goals: [5, 5, 6, 9], thu: 2, goalText: (n, l) => `Đập trúng ${n} niêu kẹo${['', ', Tèo hay chỉ bậy', ', bịt mắt đi rất lảo đảo', ', lảo đảo và ít thời gian'][l]}`,
  titles: ['Đập vào không khí', 'Trúng niêu có quà', 'Đập đâu trúng đó', 'Tai thính nhất hội', 'Bịt mắt như không'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
