// Ô ăn quan: chạm ô của mình, chọn chiều, rải quân và ăn.
import { tayO } from '../../art/nguoi-that.ts';
import { sfx } from '../../audio.ts';
import { BI, DOCTOR, HOA, INK, TEO, FRIENDS, kid, type Ctx, type KidLook } from '../../art/figures.ts';
import { paintCourt, shade, vienSoi } from '../../art/props.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../../engine/shell.ts';
import { TAU, clamp, lerp } from '../../engine/util.ts';
import type { V3 } from '../../stories/clay.ts';
import { roQuan } from '../san/do.ts';
import type { San3D } from '../san/san-3d.ts';
import { apply, copy, isOver, isQuan, legal, start, think, type Dir, type Ev, type State } from './logic.ts';

/** `depth`: tính trước mấy nước. `slip`: tỉ lệ đi đại. Chỉnh hai số này để đổi độ khó. */
export const FOES: { ten: string; note: string; look: KidLook; depth: number; slip: number }[] = [
  { ten: 'Tí', note: 'mới tập chơi', look: FRIENDS[0], depth: 1, slip: 1 },
  { ten: 'Tèo', note: 'thấy ăn được là ăn', look: TEO, depth: 1, slip: 0.65 },
  { ten: 'Hoa', note: 'biết tính trước', look: HOA, depth: 1, slip: 0.25 },
  { ten: 'Ông Ba', note: 'trạng ô ăn quan của làng', look: DOCTOR, depth: 2, slip: 0.1 },
];
interface Box { x: number; y: number; w: number; h: number }

export function create(s: Stage): Game {
  let real: State = start(0), show = copy(real); // `show` là bàn cờ đang diễn trên màn hình
  const foe = s.nguoi > 1 ? undefined : FOES[s.level]; // hai người một máy thì không có bạn máy
  let queue: Ev[] = [], wait = 0, think0 = 0, clock = 0, over = false, played = 0;
  let mover: 0 | 1 = 0, hand = 0, hx = 0, hy = 0, picked = -1, sx = 0, dragging = false, flash = -1, flashT = 0;
  let boxes: Box[] = [], u = 1;
  /** Bàn đang tính bằng mét (sân 3D) hay bằng điểm trên màn. */
  let la3 = false; const giua = (): [number, number] => (la3 ? [0, 0] : [s.w / 2, s.h * 0.5]);
  const human = (side: number) => side === 0 || !foe;
  const centre = (i: number) => ({ x: boxes[i].x + boxes[i].w / 2, y: boxes[i].y + boxes[i].h / 2 });
  const busy = () => queue.length > 0 || over || wait > 0;

  const go = (cell: number, dir: Dir) => {
    picked = -1; mover = real.turn; played++;
    queue = []; apply(real, { cell, dir }, queue);
    wait = 0.05; const p = centre(cell); hx = p.x; hy = p.y;
  };

  const end = () => {
    over = true;
    const [a, b] = real.score, win = a > b;
    if (foe) s.finish(Math.max(0, a), `${win ? 'Thắng' : a === b ? 'Hòa' : 'Thua'} ${foe.ten} ${a} : ${b}`, 1.5, win);
    else s.tongKet([a, b], undefined, 1.5);
  };

  /** Chơi thử thì ăn được mười điểm là xong, không cần đi hết ván. */
  const duThu = () => { if (s.practice && !over && show.score[0] >= 10) { over = true; s.finish(show.score[0], undefined, 1.2, true); } };

  const stepEvent = () => {
    const e = queue.shift()!;
    if (e.t === 'boc') { hand = show.dan[e.cell]; show.dan[e.cell] = 0; sfx.scoop(); wait = 0.32; flash = e.cell; flashT = 0.3; nem.length = 0; }
    else if (e.t === 'rai') { show.dan[e.cell]++; hand--; sfx.pebble(); const p = centre(e.cell); hx = p.x; hy = p.y; if (la3) nem.push({ o: e.cell, t: 0, dai: 0.2, ve: false, k: hand }); wait = queue.length > 40 ? 0.09 : queue.length > 20 ? 0.13 : 0.2; }
    else if (e.t === 'an') {
      const p = centre(e.cell), big = show.quan[e.cell];
      show.dan[e.cell] = 0; show.quan[e.cell] = false; show.score[mover] += e.diem; hx = p.x; hy = p.y; flash = e.cell; flashT = 0.5; if (la3) for (let k = 0; k < Math.min(8, e.diem); k++) nem.push({ o: e.cell, t: -k * 0.045, dai: 0.45, ve: true, k: big && !k ? -1 : k });
      sfx.scoop(); if (big) { sfx.close(); sfx.reo(); s.shake(0.2); } else sfx.pickup();
      s.float(big ? `Ăn quan! +${e.diem}` : `+${e.diem}`, p.x, p.y - (la3 ? 0 : 10), mover === 0 ? '#ffd23f' : '#ffb0a0', big ? 34 : 28, 1.2); wait = 0.62;
    } else if (e.t === 'vay') {
      const side = real.turn; for (const c of side === 0 ? [0, 1, 2, 3, 4] : [6, 7, 8, 9, 10]) show.dan[c] = 1;
      show.score[side] -= 5; sfx.pebble(); s.float('Hết quân, bỏ ra 5 dân rải lại', ...giua(), '#fff3c4', 20, 1.6); wait = 1;
    } else {
      show = copy(real); s.float('Hết quan, tàn dân, thu quân, kéo về!', ...giua(), '#ffd23f', 18, 1.8); sfx.scoop(); wait = 1.4;
    }
    if (!queue.length) { hand = 0; think0 = 0.55; duThu(); }
  };

  const arrows = (): { d: -1 | 1; x: number; y: number; g: number }[] => {
    if (picked < 0) return [];
    const p = centre(picked);
    if (la3) { // nút mũi tên nằm trên màn, quay theo góc máy
      const q = p.y > 0 ? 1 : -1, a = s.raMan(p.x, p.y + q * 0.4), b = s.raMan(p.x + 0.4, p.y + q * 0.4); let ux = b[0] - a[0], uy = b[1] - a[1]; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; const x = clamp(a[0], 84, s.w - 84), y = clamp(a[1], 150, s.h - 60);
      return ([-1, 1] as const).map((d) => ({ d, x: x + ux * d * 41, y: y + uy * d * 41, g: Math.atan2(uy * d, ux * d) }));
    }
    const y = picked < 5 ? boxes[0].y + boxes[0].h + 38 : boxes[6].y - 38, x = clamp(p.x, 78, s.w - 78);
    return [{ d: -1, x: x - 40, y, g: Math.PI }, { d: 1, x: x + 40, y, g: 0 }];
  };
  /** Chiều trên màn hình (trái, phải) đổi ra chiều đi của bàn cờ. */
  const toDir = (cell: number, screen: number) => ((cell < 5 ? screen : -screen) > 0 ? 1 : -1) as Dir;

  const pebbles = (c: Ctx, x: number, y: number, n: number, r: number, spread: number, seed: number) => {
    for (let k = 0; k < Math.min(n, 18); k++) {
      const a = k * 2.4 + seed, d = Math.sqrt(k + 0.3) * spread;
      vienSoi(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.95, r * 1.12, (k + seed) % 5, a);
    }
  };

  const player = (c: Ctx, side: 0 | 1, look: KidLook, name: string) => {
    const { w, h } = s, y = side === 0 ? h * 0.93 : h * 0.3, turn = !busy() && real.turn === side && !over, size = h * 0.15;
    const x = side === 0 ? w * 0.2 : w * 0.8, bx = side === 0 ? w * 0.63 : w * 0.37, by = y - size * 0.3;
    shade(c, x, y, size * 0.25);
    kid(c, x, y, size, look, { view: 'front', stride: 0, running: false, arm: turn ? 0.6 + Math.sin(clock * 5) * 0.2 : 0, mood: turn ? 'cuoi' : 'vui' });
    if (turn) { const [px, py] = tayO(x, y, size, 1); for (const [dx, dy, k] of [[-0.03, -0.01, 0], [0.025, -0.015, 2], [0, -0.045, 4]] as const) vienSoi(c, px + dx * size, py + dy * size, size * 0.026, k, k); } // nắm sỏi sẵn trong tay
    // Rổ đựng quân đã ăn
    c.fillStyle = '#b98544'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(bx, by, w * 0.2, h * 0.044, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#e2bb75'; c.beginPath(); c.ellipse(bx, by - 4, w * 0.175, h * 0.034, 0, 0, TAU); c.fill();
    pebbles(c, bx - w * 0.06, by - 5, Math.max(0, show.score[side]), 5.4 * u, 4.6 * u, side);
    c.font = '400 30px Bungee, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.lineJoin = 'round';
    c.strokeText(String(show.score[side]), bx + w * 0.09, by - 4); c.fillStyle = side === 0 ? '#ffd23f' : '#fff'; c.fillText(String(show.score[side]), bx + w * 0.09, by - 4);
    c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.lineWidth = 4; const label = turn ? `${name}: tới lượt` : name;
    c.strokeText(label, bx, by - h * 0.044 - 14); c.fillStyle = '#fff'; c.fillText(label, bx, by - h * 0.044 - 14);
  };

  // ---------- Sân 3D ----------
  /** Viên sỏi đang bay: từ tay xuống ô (rải), hay từ ô vào rổ (ăn). `k` là -1 thì là quan. */
  const nem: { o: number; t: number; dai: number; ve: boolean; k: number }[] = [], DA = ['#a19a8c', '#cbbb9c', '#84929a', '#b98268', '#e2d7bf'], ben3 = [-0.62, 0.62], ro = (side: number): V3 => (side === 0 ? [0.72, 0, 0.82] : [-0.72, 0, -0.82]);
  const soi3 = (d: San3D, p: V3, k: number, r = 0.034) => d.qua(p, k < 0 ? [0.1, 0.07, 0.085] : [r * 1.12, r * 0.72, r * 0.95], k < 0 ? '#46545c' : DA[Math.abs(k) % 5]);
  const dong3 = (d: San3D, x: number, y: number, z: number, n: number, rong: number, seed: number) => { for (let k = 0; k < Math.min(n, 21); k++) { const lop = k < 8 ? 0 : k < 14 ? 1 : 2, i = k - [0, 8, 14][lop], a = i * 2.4 + seed + lop, r = Math.sqrt(i + 0.25) * rong * (1 - lop * 0.12); soi3(d, [x + Math.cos(a) * r, y + 0.024 + lop * 0.042, z + Math.sin(a) * r], k + seed); } };
  const ve3 = (d: San3D, _c: Ctx, dt: number) => {
    const mine = !busy() && human(real.turn); for (let i = nem.length; i--;) if ((nem[i].t += dt) > nem[i].dai) nem.splice(i, 1);
    const Y = [Math.sin(d.goc), Math.cos(d.goc)] as const, dang = queue.length > 0 || hand > 0;
    for (let i = 0; i < 12; i++) {
      const b = boxes[i], p = centre(i), can = mine && !isQuan(i) && (i < 5) === (real.turn === 0) && show.dan[i] > 0, sang = i === picked ? 0.6 : i === flash && flashT > 0 ? Math.min(0.8, flashT * 2) : can ? 0.42 + Math.sin(clock * 4) * 0.2 : 0;
      if (sang > 0) { if (isQuan(i)) d.vong([p.x, 0, p.y], 0.2, '#ffd23f', 0.2, sang); else d.o(b.x + 0.015, b.y + 0.015, b.w - 0.03, b.h - 0.03, i === picked ? '#ffd23f' : '#fff3c4', sang); }
      const bay = nem.filter((q) => !q.ve && q.o === i).length; if (show.quan[i]) { soi3(d, [p.x, 0.06, p.y - 0.13], -1); d.bongDat([p.x, 0, p.y - 0.13], 0.12); } dong3(d, p.x, 0, p.y + (isQuan(i) ? 0.1 : 0), Math.max(0, show.dan[i] - bay), 0.036, i);
      if (show.dan[i] > 0) d.chu(String(show.dan[i]), [p.x + Y[0] * 0.145, 0.02, p.y + (isQuan(i) ? 0.1 : 0) + Y[1] * 0.145], 15);
    }
    for (const side of [1, 0] as const) {
      const look = side ? foe?.look ?? HOA : BI, ten = side ? foe?.ten ?? NGUOI[1].ten : s.ten, toi = !busy() && real.turn === side && !over, tay = dang && mover === side, q = side ? -1 : 1, R = ro(side), tx = tay ? clamp(hx - q * 0.24, side ? -0.36 : -0.95, side ? 0.95 : 0.36) : (side ? 0.55 : -0.6) * (s.h > s.w ? 1 : 1.75); ben3[side] += (tx - ben3[side]) * (1 - Math.exp(-dt * 7));
      const n = d.deo(ben3[side], q * 0.96, look === DOCTOR ? 1.5 : 1.3, look, { nhun: 0.95, tay: tay ? [[-14, -28], [16, -24 - Math.max(0, Math.sin(wait * 16)) * 7]] : toi ? [[-14, -28], [20, -44 + Math.sin(clock * 5) * 4]] : [[-13, -27], [13, -27]], siet: true, mood: toi || tay ? 'cuoi' : 'vui' }, { yaw: side ? 0 : Math.PI, id: `n${side}`, do_: tay ? 0.3 : 0.08 });
      if (n) { const t = n.tay(1); if (tay) { for (let i = 0; i < Math.min(6, hand); i++) soi3(d, [t[0] + Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), t[1] - 0.02 + (i % 2) * 0.03, t[2] + Math.sin(i * 2.4) * 0.028 * Math.sqrt(i)], i, 0.026); if (hand > 0) d.chu(String(hand), [t[0], t[1] + 0.16, t[2]], 19, '#ffd23f'); } else if (toi) for (let i = 0; i < 3; i++) soi3(d, [t[0] + (i - 1) * 0.03, t[1] + 0.01 + (i % 2) * 0.02, t[2]], i * 2, 0.024);
        for (const v of nem) { if (v.t < 0 || mover !== side) continue; const k = clamp(v.t / v.dai, 0, 1), o = centre(v.o), O: V3 = [o.x, 0.05, o.y], [a, b] = v.ve ? [O, [R[0], 0.12, R[2]] as V3] : [t, O]; soi3(d, [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * (v.ve ? 0.42 : 0.1), lerp(a[2], b[2], k)], v.k); } }
      d.vat('ro', roQuan, R); dong3(d, R[0], 0.1, R[2], Math.max(0, show.score[side]), 0.055, side);
      d.chu(String(show.score[side]), [R[0], 0.12, R[2]], 30, side ? '#fffdf6' : '#ffd23f'); d.chu(toi ? `${ten}: tới lượt` : ten, [R[0], 0.02, R[2] + q * (side ? 0.4 : 0.36)], 15);
    }
    d.xem(5, 1.95, flashT > 0.2, { tu: -0.85, den: 0.85, x: 0, y: 0 });
  };
  const nutMui = (c: Ctx) => { for (const a of arrows()) {
    const p = Math.sin(clock * 7) * 2.5; c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 3.4; c.lineJoin = 'round'; c.beginPath(); c.roundRect(a.x - 36, a.y - 26, 72, 52, 16); c.fill(); c.stroke();
    c.save(); c.translate(a.x, a.y); c.rotate(a.g); c.fillStyle = INK; c.beginPath(); c.moveTo(17 + p, 0); c.lineTo(-9 + p, -15); c.lineTo(-9 + p, 15); c.closePath(); c.fill(); c.restore();
  } };
  const veBan = (c: Ctx, k: number) => {
    const L = boxes[11], R = boxes[5], r = Math.min(L.w, L.h / 2);
    c.fillStyle = 'rgba(60,24,14,.3)'; c.strokeStyle = '#fffaf0'; c.lineWidth = 4.5 * k; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(L.x + L.w, L.y); c.lineTo(R.x, R.y); c.bezierCurveTo(R.x + r * 1.34, R.y, R.x + r * 1.34, R.y + R.h, R.x, R.y + R.h); c.lineTo(L.x + L.w, L.y + L.h); c.bezierCurveTo(L.x + L.w - r * 1.34, L.y + L.h, L.x + L.w - r * 1.34, L.y, L.x + L.w, L.y); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 3.4 * k; c.beginPath(); for (let i = 1; i <= 6; i++) { const x = L.x + L.w * i; c.moveTo(x, L.y); c.lineTo(x, L.y + L.h); } c.moveTo(L.x + L.w, L.y + L.h / 2); c.lineTo(R.x, L.y + L.h / 2); c.stroke();
  };
  const xepO = () => {
    const m = la3 ? -1.19 : 10, cw = la3 ? 0.34 : (s.w - m * 2) / 7, ch = la3 ? 0.36 : Math.min(cw * 1.75, s.h * 0.125), y = la3 ? -ch : s.h * 0.55 - ch;
    u = cw / 53; boxes = [];
    for (let i = 0; i < 12; i++) boxes[i] = isQuan(i) ? { x: i === 5 ? m + cw * 6 : m, y, w: cw, h: ch * 2 } : i < 5 ? { x: m + cw * (i + 1), y: y + ch, w: cw, h: ch } : { x: m + cw * (11 - i), y, w: cw, h: ch };
  };

  /** Phóng to rồi thì chạm về phía nào, bàn trôi về phía đó. */
  const nhinO: [number, number] = [s.w / 2, s.h * 0.55];
  return {
    san: { kieu: 'mat', nen: 'gach', lang: 'dinh', nghieng: s.h > s.w ? 60 : 47, met: () => 1, khung: () => (s.h > s.w ? [-1.2, -1.1, 1.2, 1.2] : [-1.6, -1.05, 1.6, 1.05]), rong: () => [-2.4, -2.2, 2.4, 2.2], cao: 0.3, sat: s.h > s.w ? 1 : 0.94, theo: 0, le: s.h > s.w ? [0.33, 0.05] : [0.2, 0.05], vach: (c) => { const cu = la3; la3 = true; xepO(); veBan(c, 0.0068); la3 = cu; xepO(); }, ve: ve3 },
    soi: () => ({ luot: real.turn, ban: busy(), picked, dan: [...show.dan], diem: [...show.score], o: boxes.map((_, i) => centre(i)), mui: arrows(), over }),
    layout: xepO,
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.13, 'gach', 1985);
      const cu = la3; la3 = false; xepO(); veBan(c, 1); la3 = cu; xepO();
    },
    frame(dt, c) {
      clock += dt; flashT = Math.max(0, flashT - dt);
      if (s.san !== la3) { la3 = s.san; xepO(); const p = centre(Math.max(0, flash)); hx = p.x; hy = p.y; nhinO[0] = la3 ? 0 : s.w / 2; nhinO[1] = la3 ? 0 : s.h * 0.55; }
      if (!over) {
        if (wait > 0) wait -= dt;
        else if (queue.length) stepEvent();
        else if (isOver(real) || !legal(real).length || real.moves >= 120) end();
        else if (!human(real.turn) && (think0 -= dt) <= 0) { const m = think(real, foe!.depth, foe!.slip); go(m.cell, m.dir); }
      }
      const mine = !busy() && human(real.turn);
      if (!s.ve3(c)) { player(c, 1, foe?.look ?? HOA, foe?.ten ?? NGUOI[1].ten); player(c, 0, BI, s.ten);
      for (let i = 0; i < 12; i++) {
        const b = boxes[i], p = centre(i), can = mine && !isQuan(i) && (i < 5) === (real.turn === 0) && show.dan[i] > 0;
        if (i === picked || (i === flash && flashT > 0)) { c.fillStyle = i === picked ? 'rgba(255,210,63,.55)' : `rgba(255,243,196,${flashT})`; c.beginPath(); if (isQuan(i)) c.ellipse(p.x, p.y, b.w * 0.42, b.h * 0.36, 0, 0, TAU); else c.rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); c.fill(); }
        else if (can) { c.fillStyle = `rgba(255,243,196,${0.13 + Math.sin(clock * 4) * 0.07})`; c.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); }
        const py = p.y - (isQuan(i) ? 0 : b.h * 0.1);
        if (show.quan[i]) vienSoi(c, p.x, py - b.h * 0.14, 19 * u, 5, 1.75);
        pebbles(c, p.x, isQuan(i) ? py + b.h * 0.1 : py, show.dan[i], 5.6 * u, 5.1 * u, i);
        if (show.dan[i] > 0) { c.font = '700 14px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.strokeStyle = INK; const ty = b.y + b.h - (isQuan(i) ? b.h * 0.2 : 12); c.strokeText(String(show.dan[i]), p.x, ty); c.fillStyle = '#fff'; c.fillText(String(show.dan[i]), p.x, ty); }
      }
      if (hand > 0 || queue.length) { // bàn tay đang rải
        const k = clamp(wait / 0.2, 0, 1), y = hy - lerp(26, 44, k) * u;
        shade(c, hx, hy + 4, 15 * u, 0.2);
        if (hand > 0) for (let i = 0; i < Math.min(5, hand); i++) vienSoi(c, hx + (i - Math.min(5, hand) / 2 + 0.5) * 7 * u, y + (17 + (i % 2) * 3) * u, 5.4 * u, i, i); // sỏi trong lòng bàn tay úp
        const da = c.createRadialGradient(hx - 5 * u, y - 6 * u, 2 * u, hx, y + 3 * u, 24 * u); da.addColorStop(0, mover === 0 ? '#f7cfa4' : '#eab98a'); da.addColorStop(0.6, mover === 0 ? '#dfa574' : '#cc8f5e'); da.addColorStop(1, '#8a5530'); c.fillStyle = da; c.strokeStyle = 'rgba(110,62,32,.75)'; c.lineWidth = 1.2; c.lineJoin = 'round';
        c.beginPath(); c.ellipse(hx, y, 17 * u, 13 * u, 0, 0, TAU); c.fill(); c.stroke();
        for (let i = -1; i <= 2; i++) { c.beginPath(); c.roundRect(hx + (i * 8 - 8) * u, y + 5 * u, 7.5 * u, 14 * u, 4 * u); c.fill(); c.stroke(); }
        if (hand > 0) { c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(String(hand), hx, y - 2); }
      }
      }
      nutMui(c);
      if (!over) s.prompt(mine && picked >= 0 ? 'Chọn chiều rải quân' : mine && played < 2 ? (foe ? 'Chạm một ô sáng bên bạn' : `${NGUOI[real.turn].ten} chạm một ô sáng`) : '');
      if (foe) s.stat(0, show.score[0]);
      else s.bang([0, 1].map((i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: show.score[i] })), busy() ? mover : real.turn);
    },
    tam: () => { if (queue.length) { nhinO[0] = hx; nhinO[1] = hy; } else if (picked >= 0) { nhinO[0] = centre(picked).x; nhinO[1] = centre(picked).y; } else if (!human(real.turn)) nhinO[0] = la3 ? 0 : s.w / 2; return nhinO; },
    down(x, y) {
      if (!la3) { nhinO[0] = x; nhinO[1] = y; } if (busy() || !human(real.turn)) return la3 ? false : undefined;
      const [mx, my] = la3 ? s.man(x, y) : [x, y]; for (const a of arrows()) if (Math.abs(a.x - mx) < 40 && Math.abs(a.y - my) < 32) { go(picked, toDir(picked, a.d)); return; }
      const i = boxes.findIndex((b, k) => !isQuan(k) && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
      picked = i >= 0 && (i < 5) === (real.turn === 0) && show.dan[i] > 0 ? i : -1;
      if (picked >= 0) { sfx.tap(); dragging = true; sx = x; } else if (la3) return false;
    },
    move(x) { if (dragging && picked >= 0 && Math.abs(x - sx) > (la3 ? 0.24 : 34)) { dragging = false; go(picked, toDir(picked, x - sx)); } },
    up() { dragging = false; },
  };
}

export const info: Info = {
  id: 'o-an-quan', stats: ['điểm'], auto: false, lead: 'Chơi ô ăn quan tớ được', unit: 'điểm',
  goals: [1, 1, 1, 1], goalText: (_n, l) => `Thắng ${FOES[l].ten}, ${FOES[l].note}`,
  titles: ['Thua keo này bày keo khác', 'Thắng ván đầu tay', 'Tay rải sỏi cừ', 'Kỳ thủ sân gạch', 'Trạng ô ăn quan'],
  nguoi: [1, 2], chung: [2], chungMotMuc: true, luatMot: 'Đấu với bạn trong xóm. Mức càng cao, bạn máy càng biết tính trước.',
  luatChung: () => `Ngồi đối mặt nhau, mỗi người giữ năm ô bên mình. ${NGUOI[0].ten} giữ bên dưới, ${NGUOI[1].ten} giữ bên trên.`,
};
export const mount = (root: HTMLElement) => play(root, info, create);
