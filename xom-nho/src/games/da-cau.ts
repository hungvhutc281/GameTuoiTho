// Đá cầu: tâng một mình, chuyền vòng với các bạn, và đấu qua lưới.
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, INK, type Ctx, type KidLook } from '../art/figures.ts';
import { cau, chuThuong, chuVien, hangXem, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { paintCourt, shade } from '../art/props.ts';
import { banyan, communalHouse, seeded } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { luoiCau, quaCau } from './san/do.ts';
import { TAU, clamp, lerp, pick, rand } from '../engine/util.ts';

/** Đường bay cong từ điểm này tới điểm kia. `u` từ 0 đến 1, quá 1 là rơi tiếp xuống đất. */
interface Bay { x0: number; y0: number; x1: number; y1: number; dinh: number; T: number; t: number }
/** Cầu có lông cản gió: vọt lên nhanh rồi rơi xuống từ tốn. */
const cong = (u: number) => { if (u < 0.36) return 1 - (1 - u / 0.36) ** 2; const v = (u - 0.36) / 0.64; return 1 - (v * v * 1.25) / (v + 0.25); };
const cho = (b: Bay) => { const u = b.t / b.T; return { x: lerp(b.x0, b.x1, Math.min(1.06, u)), y: lerp(b.y0, b.y1, u) - b.dinh * cong(u), a: Math.atan2(-(b.x1 - b.x0), b.y1 - b.y0 - ((cong(u + 0.02) - cong(u)) / 0.02) * b.dinh) }; };
const DICH = [[12, 16, 20, 25], [8, 11, 14, 17], [3, 4, 5, 5]];
const tiengDa = (to = 0.8) => { if (!phat('cau', { to })) sfx.slap(to * 0.6); };

/** Người đang đá: chân đưa lên theo `k` từ 0 đến 1. */
function daCau(c: Ctx, x: number, y: number, h: number, look: KidLook, k: number, ben: number, buoc: number, o: { quay?: number; mood?: 'vui' | 'lo' | 'cuoi'; view?: 'back' | 'front'; tay?: boolean } = {}) {
  const b = Math.sin(buoc) * 5, n = k * 27, tr = ben < 0;
  shade(c, x, y, h * 0.2);
  deo(c, x, y, h, look, { view: o.view, quay: o.quay, mood: o.mood ?? 'vui', nhun: 0.12 + k * 0.1, nga: -ben * k * 0.16, chan: [tr ? [-7 - k * 13, -3 - n] : [-7, -3 - Math.max(0, b)], tr ? [7, -3 - Math.max(0, -b)] : [7 + k * 13, -3 - n]], tay: o.tay ? [[-22, -40], [17, -92]] : [[-24 - k * 4, -44 - k * 10], [24 + k * 4, -44 - k * 10]] });
}

/** Người đang đá trong sân 3D: chân đưa lên theo `k`. */
function da3(d: San3D, x: number, y: number, h: number, look: KidLook, k: number, ben: number, buoc: number, o: { yaw: number; id: string; mood?: 'vui' | 'lo' | 'cuoi'; tay?: boolean; noi?: boolean; di?: boolean }) {
  const b = Math.sin(buoc) * 5, n = k * 27, tr = ben < 0; if (o.di && k < 0.05) return d.kid(x, y, h, look, { view: 'front', stride: buoc * 0.8, running: true, arm: 0, mood: o.mood ?? 'vui' }, { id: o.id, yaw: o.yaw });
  return d.deo(x, y, h, look, { mood: o.mood ?? 'vui', noi: o.noi, nhun: 0.12 + k * 0.1, nga: -ben * k * 0.16, chan: [tr ? [-7 - k * 13, -3 - n] : [-7, -3 - Math.max(0, b)], tr ? [7, -3 - Math.max(0, -b)] : [7 + k * 13, -3 - n]], tay: o.tay ? [[-22, -40], [17, -98]] : [[-24 - k * 4, -44 - k * 10], [24 + k * 4, -44 - k * 10]] }, { id: o.id, yaw: o.yaw });
}
const veCau3 = (d: San3D, p: V3, a: number, k = 1.5) => { const o = d.vat('cau', quaCau, p, 0, k); o.rotation.order = 'YXZ'; o.rotation.set(0, 0, a); d.bongDat(p, 0.09 * k); };

/* ---- Tâng cầu và chuyền vòng ---- */
function motMinh(s: Stage): Game {
  const l = s.level, vong = s.kieu === 1, thi = !Number.isFinite(s.goal), dich = s.practice ? 5 : thi ? 999 : DICH[s.kieu][l], nhe = 1 + s.nhuong * 0.12;
  const T0 = (vong ? [1.8, 1.42, 1.22, 1.16] : [1.3, 1.14, 0.98, 0.85])[l] * nhe, rong = [0.21, 0.17, 0.132, 0.106][l] * nhe, doi = [0, 0.4, 0.5, 0.6][l];
  let mang = 3, diem = 0, dep = 0, clock = 0, over = false, cd = 0, vui = 0, chan = 0, ben = 1, x = 0, di = 0, roi = 0;
  const H = () => Math.min(s.h * (vong ? 0.25 : 0.28), s.w * 0.5, 215), dat = () => s.h * (vong ? 0.9 : 0.83), chanY = () => dat() - H() * 0.27;
  const bay: Bay = { x0: 0, y0: 0, x1: 0, y1: 0, dinh: 0, T: 1, t: 0 };
  const chay = chanChay(0.2, 0.22);
  // Chuyền vòng: bốn bạn đứng thành vòng cung, ai giơ tay thì chuyền cho bạn ấy
  const ban = [0, 1, 2, 3].map((i) => ({ ...NGUOI[i + 1], ten: NGUOI[i + 1].may, k: 0 }));
  const bx = (i: number) => s.w * [0.14, 0.37, 0.63, 0.86][i], by = (i: number) => s.h * [0.6, 0.5, 0.5, 0.6][i], bh = () => Math.min(s.h * 0.17, s.w * 0.27, 130);
  let giu = -1, goi = 0, chon = -1, doiLuc = 9, sau = 0; // giu: cầu đang bay tới ai, -1 là tới mình
  const viet = () => s.stat(0, thi || s.practice ? diem : `${diem}/${dich}`);

  const bayToi = (x0: number, y0: number, x1: number, y1: number, T: number, dinh: number) => Object.assign(bay, { x0, y0, x1, y1, T, dinh, t: 0 });
  const giao = () => { roi = 0; if (vong) { giu = pick([0, 1, 2, 3]); sau = 0; const g = giu; giu = -1; tuBan(g); } else { x = x || s.w / 2; bayToi(x + H() * 0.2, dat() - H() * 0.6, x + H() * 0.12, chanY(), T0, s.h * 0.26); } };
  /** Bạn thứ i đá cầu cho mình, và trong lúc cầu bay có bạn giơ tay gọi. */
  const tuBan = (i: number) => {
    ban[i].k = 1; tiengDa(0.6); giu = -1; chon = -1; goi = pick([0, 1, 2, 3].filter((j) => j !== i)); const T = T0 * (1 - Math.min(0.16, diem * 0.008)); doiLuc = Math.random() < doi ? T * rand(0.38, 0.5) : 99; phat('ne', { to: 0.2 });
    bayToi(bx(i), by(i) - bh() * 0.25, s.w / 2 + 8, chanY(), T, s.h * 0.2);
  };
  const hut = (loi: string) => {
    roi = 1.25; dep = 0; mang--; phat('roi', { to: 0.7 }); sfx.miss(); s.lives(mang); s.float(loi, s.w / 2, s.h * 0.4, '#ffb0a0', 28, 1); s.puff(bay.x1, dat(), 5, 4); if (mang === 1) phat('oa', { to: 0.35 });
    if (mang <= 0) { over = true; s.finish(diem, vong ? 'đường chuyền trúng bạn gọi' : 'lần tâng', 1.2, thi || diem >= dich); }
  };
  const them = () => { diem++; viet(); if (diem % 10 === 0) { vui = 1.4; sfx.reo(); } if (diem >= dich) { over = true; vui = 3; sfx.right(); s.float('Đủ rồi!', s.w / 2, s.h * 0.36, '#ffd23f', 40, 1.3); s.finish(diem, undefined, 1.3, true); } };

  const tang = () => {
    if (roi > 0 || over || cd > 0) return; const e = bay.t - bay.T;
    if (e < -rong) { cd = 0.32; chan = 0.6; dep = 0; phat('ne', { to: 0.4 }); s.float(e < -rong * 2.4 ? 'Chờ cầu xuống đã!' : 'Hơi sớm!', x, dat() - H() * 1.12, '#ffe0b0', 21, 0.6); return; }
    const k = e / rong, p = cho(bay); ben = p.x < x ? -1 : 1; chan = 1; tiengDa(); const hay = Math.abs(k) < 0.4; dep = hay ? dep + 1 : 0;
    if (hay && dep % 4 === 0) { s.float(dep >= 8 ? 'Tuyệt chiêu!' : 'Đẹp quá!', x, dat() - H() * 1.2, '#b9f07c', 26, 0.8); phat('tang', { to: 0.4 }); } else if (hay) s.float('Đẹp!', x + ben * H() * 0.5, dat() - H() * 0.55, '#ffd23f', 18, 0.5);
    let nx = p.x + (hay ? (s.w / 2 - p.x) * 0.45 : (k > 0 ? 1 : -1) * ben * H() * (0.25 + Math.abs(k) * 0.4)) + rand(-0.1, 0.1) * H(); nx = clamp(nx, s.w * 0.16, s.w * 0.84);
    bayToi(p.x, p.y, nx, chanY(), T0 * (1 - Math.min(0.16, diem * 0.007)) * (hay ? 1.04 : rand(0.86, 0.98)), s.h * (hay ? 0.3 : 0.24)); them();
  };

  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); cd = Math.max(0, cd - dt); chan = Math.max(0, chan - dt * 4.5); for (const b of ban) b.k = Math.max(0, b.k - dt * 4);
    if (!bay.T || bay.x0 === 0) giao();
    if (over) return;
    if (roi > 0) { if ((roi -= dt) <= 0) giao(); return; }
    bay.t += dt;
    if (vong) {
      if (giu >= 0) { if (bay.t >= bay.T) { const i = giu; if (sau > 0) { sau--; const j = pick([0, 1, 2, 3].filter((q) => q !== i)); ban[i].k = 1; tiengDa(0.45); giu = j; bayToi(bx(i), by(i) - bh() * 0.25, bx(j), by(j) - bh() * 0.25, 0.75, s.h * 0.13); } else tuBan(i); } return; }
      if (bay.t >= doiLuc) { doiLuc = 99; goi = pick([0, 1, 2, 3].filter((j) => j !== goi)); phat('tick', { to: 0.4 }); }
      if (bay.t >= bay.T) {
        chan = 1; ben = 1;
        if (chon < 0) hut('Chưa chọn bạn!'); else if (chon !== goi) { hut(`${ban[goi].ten} gọi mà!`); } else { tiengDa(); const j = chon; giu = j; sau = Math.random() < 0.35 ? 1 : 0; bayToi(s.w / 2 + 8, chanY(), bx(j), by(j) - bh() * 0.25, 0.8, s.h * 0.17); dep++; if (dep % 5 === 0) s.float(`${dep} đường liền!`, s.w / 2, s.h * 0.4, '#b9f07c', 26, 0.8); them(); }
      }
      return;
    }
    const toi = bay.x1, v = H() * 2.4 * dt, d = toi - ben * H() * 0.16 - x; di = Math.abs(d) > 3 ? di + dt * 16 : 0; x += clamp(d, -v, v); chay(dt, Math.abs(d) > 6);
    if (cho(bay).y >= dat() - 4) hut('Rơi mất rồi!');
  };

  // ---------- Sân 3D ----------
  const M3 = () => (vong ? bh() : H()) / 1.3;
  const tang3 = (d: San3D) => {
    const m = d.met, h = H(), y = dat(), p = cho(bay), con = bay.T - bay.t, chayN = Math.abs(bay.x1 - ben * h * 0.16 - x) > 6 && roi <= 0 && !over;
    da3(d, x, y, h, BI, chan, ben, di, { yaw: ben * 0.24, id: 'ta', mood: roi > 0 ? 'lo' : vui > 0 ? 'cuoi' : 'vui', di: chayN }); if (roi > 0) veCau3(d, d.P(bay.x1 + 14, y, 0.05 * m, 0.2 * m), 1.7); else veCau3(d, d.P(p.x, p.y, 0, 0.13 * m), p.a);
    if (!roi && !over) { const k = clamp(con / bay.T, 0, 1), gan = Math.abs(con) < rong; if (l < 2 || s.fresh || gan) { const q = d.P(bay.x1, chanY(), 0, 0.1 * m); d.vong(q, 0.2 + k * 0.5, gan ? '#ffd23f' : '#fffdf6', gan ? 0.07 : 0.035, gan ? 1 : 0.8); } }
    d.xem(6, 2.7, vui > 0, { tu: -0.85, den: 0.85 });
  };
  const vong3 = (d: San3D) => {
    const m = d.met, Xt = s.w / 2 - 0.12 * m, dat1 = (y: number) => (Math.abs(y - chanY()) < 1 ? dat() : y + bh() * 0.25), u = bay.t / bay.T, uu = Math.min(1.06, u), gx = lerp(bay.x0, bay.x1, uu), gy = lerp(dat1(bay.y0), dat1(bay.y1), uu), cao = 0.34 + (bay.dinh / m) * cong(Math.max(0, u)) * 0.9;
    ban.forEach((b, i) => { const g = giu < 0 && roi <= 0 && goi === i && bay.t > 0.06 && !over, X = bx(i), Y = by(i), p = d.P(X, Y); if (g) d.vong(p, 0.5 + 0.04 * Math.sin(clock * 12), '#ffd23f', 0.09); if (chon === i) d.vong(p, 0.46, '#b9f07c', 0.46, 0.6); da3(d, X, Y, bh(), b.look, b.k, i < 2 ? 1 : -1, clock * 3 + i, { yaw: Math.atan2(s.w / 2 - X, dat() - Y), id: `b${i}`, tay: g, noi: g, mood: g ? 'cuoi' : 'vui' }); d.chu(g ? 'Đây này!' : b.ten, d.P(X, Y, 1.52 * m), g ? 18 : 14, g ? '#ffd23f' : '#fffdf6'); if (g) d.chi(p, 1.75); });
    da3(d, Xt, dat(), bh() * 1.02, BI, chan, 1, 0, { yaw: Math.PI, id: 'ta', mood: roi > 0 ? 'lo' : 'vui' });
    if (roi > 0) veCau3(d, d.P(bay.x1 + 14, dat(), 0.05 * m), 1.7, 1.7); else { const dx = bay.x1 - bay.x0; veCau3(d, d.P(gx, gy, Math.max(0.05, cao) * m), clamp(p2(u) * 0.9 * Math.sign(dx || 1), -1.6, 1.6), 1.7); }
    if (!roi && !over && giu < 0) { const con = bay.T - bay.t, k = clamp(con / bay.T, 0, 1); d.vong(d.P(bay.x1, dat()), 0.22 + k * 0.4, Math.abs(con) < 0.25 ? '#ffd23f' : '#fffdf6', 0.04, 0.8); }
    d.xem(6, 3.4, vui > 0, { tu: -1.1, den: 1.1, y: s.h * 0.68 });
  };
  const p2 = (u: number) => (u < 0.36 ? 0.6 : -1.1);
  return {
    san: vong ? { kieu: 'mat', nen: 'gach', lang: 'dinh', nghieng: s.h > s.w ? 40 : 34, met: M3, khung: () => { const m = M3(); return [bx(0) - 0.4 * m, by(1) - 0.3 * m, bx(3) + 0.4 * m, dat() + 0.2 * m]; }, rong: () => { const m = M3(); return [bx(0) - 1.2 * m, by(1) - 1.4 * m, bx(3) + 1.2 * m, dat() + 1.2 * m]; }, cao: 1.7, sat: s.h > s.w ? 1 : 0.95, theo: 0, le: s.h > s.w ? [0.2, 0.1] : [0.17, 0.08], vach: (c) => { const m = M3(); c.strokeStyle = 'rgba(255,253,246,.8)'; c.lineWidth = 0.06 * m; c.beginPath(); c.ellipse(s.w / 2, (by(1) + dat()) / 2, (bx(3) - bx(0)) / 2 + 0.1 * m, (dat() - by(1)) / 2 + 0.1 * m, 0, 0, TAU); c.stroke(); }, ve: vong3 }
      : { kieu: 'ngang', nen: 'gach', lang: 'dinh', nghieng: s.h > s.w ? 13 : 11, met: M3, khung: () => { const m = M3(), X = Math.min(s.w * 0.38, 2.4 * m); return [s.w / 2 - X, dat() - s.h * 0.3 - 0.62 * m, s.w / 2 + X, dat()]; }, rong: () => { const m = M3(), X = Math.max(s.w * 0.4, 2.2 * m); return [s.w / 2 - X, dat() - s.h * 0.3, s.w / 2 + X, dat()]; }, sau: 0.8, theo: 0.35, le: s.h > s.w ? [0.17, 0.12] : [0.16, 0.06], ve: tang3 },
    layout() { x = s.w / 2; },
    paint(c, w, h) { paintCourt(c, w, h, h * (vong ? 0.36 : 0.42), 'gach', 4); banyan(c, w * 0.12, h * (vong ? 0.37 : 0.43), h * 0.24, seeded(3)); communalHouse(c, w * 0.66, h * (vong ? 0.37 : 0.43), w * 0.56); },
    frame(dt, c) {
      step(dt); const { w } = s, p = cho(bay), con = bay.T - bay.t;
      if (!s.ve3(c)) {
      if (!vong) hangXem(c, w, s.h * 0.47, s.h * 0.085, clock, vui, 6);
      if (vong) {
        c.strokeStyle = 'rgba(255,253,246,.55)'; c.lineWidth = 4; c.beginPath(); c.ellipse(w / 2, s.h * 0.71, w * 0.43, s.h * 0.2, 0, 0, TAU); c.stroke();
        ban.forEach((b, i) => {
          const X = bx(i), Y = by(i), g = giu < 0 && roi <= 0 && goi === i && bay.t > 0.06 && !over; if (g) { c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.beginPath(); c.ellipse(X, Y, bh() * (0.36 + 0.03 * Math.sin(clock * 12)), bh() * 0.12, 0, 0, TAU); c.stroke(); }
          if (chon === i) { c.fillStyle = 'rgba(185,240,124,.55)'; c.beginPath(); c.ellipse(X, Y, bh() * 0.34, bh() * 0.11, 0, 0, TAU); c.fill(); }
          daCau(c, X, Y, bh() * (g ? 1.06 : 1), b.look, b.k, i < 2 ? 1 : -1, clock * 3 + i, { quay: i < 2 ? 0.5 : -0.5, tay: g, mood: g ? 'cuoi' : 'vui' }); chuThuong(c, g ? 'Đây này!' : b.ten, X, Y + 14, g ? 17 : 14, '#fffdf6');
        });
      }
      if (!roi && !over) { // vòng sáng thu lại quanh chỗ chân sẽ chạm cầu
        const k = clamp(con / bay.T, 0, 1), gan = Math.abs(con) < rong; if (!vong && (l < 2 || s.fresh || gan)) { c.strokeStyle = gan ? '#ffd23f' : 'rgba(255,253,246,.7)'; c.lineWidth = gan ? 7 : 4; c.beginPath(); c.ellipse(bay.x1, chanY(), H() * (0.17 + k * 0.42), H() * (0.09 + k * 0.2), 0, 0, TAU); c.stroke(); }
        shade(c, bay.x1, dat(), H() * 0.1);
      }
      const X = vong ? w / 2 - H() * 0.12 : x; daCau(c, X, dat(), H(), BI, chan, vong ? 1 : ben, di, { view: vong ? 'back' : 'front', quay: ben * 0.3, mood: roi > 0 ? 'lo' : vui > 0 ? 'cuoi' : 'vui' });
      if (roi > 0) cau(c, bay.x1 + 14, dat() - 5, H() * 0.17, 1.9); else cau(c, p.x, p.y, H() * 0.19 * (vong ? lerp(0.72, 1, giu < 0 ? clamp(bay.t / bay.T, 0, 1) : 0) : 1), p.a); }
      if (!over) s.prompt(vong ? (s.fresh && diem < 3 ? 'Bạn nào giơ tay thì chạm vào bạn ấy, trước khi cầu tới chân' : '') : s.fresh && diem < 4 ? 'Vòng sáng đổi vàng thì chạm' : '');
    },
    down(px, py) {
      if (!vong) return tang(); if (over || roi > 0 || giu >= 0) return; let g = -1, gd = 1e9; const q = s.san ? s.man(px, py) : [px, py]; ban.forEach((_, i) => { const p = s.san ? s.raMan(bx(i), by(i), bh() * 0.5) : [bx(i), by(i) - bh() * 0.5], d = Math.hypot(q[0] - p[0], (q[1] - p[1]) * 0.8); if (d < gd) { gd = d; g = i; } });
      if (gd < Math.min(s.w, s.san ? s.h : 9e9) * (s.san ? 0.2 : 0.3)) { chon = g; sfx.tap(); } else if (s.san) return false;
    },
    space(d) { if (d && !vong) tang(); },
    tam: () => (s.san ? [vong ? s.w / 2 : lerp(x, bay.x1, 0.4), vong ? s.h * 0.68 : dat()] : vong ? [s.w / 2, s.h * 0.66] : [lerp(x, bay.x1, 0.4), dat() - H() * 0.85]),
    soi: () => ({ con: bay.T - bay.t, T: bay.T, roi, giu, goi, chon, bx: ban.map((_, i) => bx(i)), by: ban.map((_, i) => by(i) - (s.san ? 0 : bh() * 0.5)), over }),
  };
}

/* ---- Đấu qua lưới ---- */
function quaLuoi(s: Stage): Game {
  const l = s.level, doi = s.nguoi === 2, thi = !Number.isFinite(s.goal) && !doi, can = doi ? 5 : s.practice ? 2 : 5, nhe = 1 + s.nhuong * 0.14;
  const T0 = [1.5, 1.34, 1.2, 1.08][doi ? 1 : l] * nhe, rong = [0.22, 0.185, 0.16, 0.14][doi ? 1 : l] * nhe, toc = doi ? 0.62 : [0.4, 0.46, 0.55, 0.62][l] / nhe, loiMay = [0.16, 0.12, 0.08, 0.05][l];
  /** Mỗi bên: p là chỗ đứng, 0 sát lưới, 1 cuối sân. */
  const ng = [0, 1].map((i) => ({ p: 0.55, k: 0, di: 0, cd: 0, lun: [0, 0, 0], look: doi ? NGUOI[i].look : i ? NGUOI[2].look : BI, mau: NGUOI[doi ? i : i * 2].mau, ten: doi ? NGUOI[i].ten : i ? NGUOI[2].may : s.ten }));
  const diem = [0, 0], bay: Bay = { x0: 0, y0: 0, x1: 0, y1: 0, dinh: 0, T: 1, t: 0 };
  let toi = 0, clock = 0, over = false, nghi = 1.3, giao = 0, vui = 0, u1 = 0.5, may = 0, hut = false, manh = false, luot = 0, dau = true;
  const H = () => Math.min(s.h * 0.2, s.w * 0.34, 150), dat = () => s.h * 0.68, chanY = () => dat() - H() * 0.27, X = (i: number, p: number) => s.w / 2 + (i ? 1 : -1) * s.w * (0.055 + p * 0.41);
  const luoiH = () => H() * 0.92, chay = [chanChay(0.19, 0.25), chanChay(0.19, 0.2)];
  const viet = () => { if (doi) s.bang(ng.map((p, i) => ({ ten: p.ten, mau: p.mau, diem: diem[i] })), nghi > 0 ? -1 : toi); else { s.stat(0, diem[0]); s.stat(1, diem[1]); } };
  /** Bên `i` đá sang bên kia, rơi ở chỗ `p`. */
  const da = (i: number, p: number, dep: boolean) => {
    const a = ng[i]; a.k = 1; tiengDa(dep ? 1 : 0.7); if (dep) phat('ne', { to: 0.4 }); manh = dep; toi = 1 - i; u1 = clamp(p, 0.1, 0.97); luot++;
    Object.assign(bay, { x0: X(i, a.p), y0: chanY(), x1: X(toi, u1), y1: chanY(), T: T0 * (dep ? 0.84 : 1) * (0.86 + 0.22 * Math.abs(u1)) * (1 - Math.min(0.14, luot * 0.012)), dinh: s.h * (dep ? 0.17 : 0.24), t: 0 });
    const xa = Math.abs(ng[toi].p - u1), voi = toc * bay.T + (doi ? 0.2 : 0.06); hut = (!doi && toi === 1) && (xa > voi * rand(0.86, 1.14) || Math.random() < loiMay); may = 0;
  };
  const mat = (i: number, vi: string) => { // bên i để rơi
    const g = 1 - i; diem[g]++; nghi = 1.5; giao = g; phat('roi', { to: 0.7 }); s.puff(bay.x1, dat(), 6, 5); viet(); luot = 0;
    s.float(vi || (doi || g ? `${ng[g].ten} được điểm!` : 'Được điểm!'), s.w / 2, s.h * 0.3, g && !doi ? '#ffb0a0' : '#ffd23f', 28, 1.1); if (g && !doi) sfx.miss(); else { sfx.right(); vui = 1.4; phat('reo', { to: 0.4 }); }
    if (diem[g] >= can) { over = true; vui = 3; sfx.reo(); if (doi) s.tongKet([...diem], undefined, 1.5); else s.finish(diem[0], `tỷ số ${diem[0]} - ${diem[1]}`, 1.5, thi || !g); }
  };
  const bam = (i: number, o: number) => {
    const a = ng[i]; a.lun[o] = 1; if (over || nghi > 0 || toi !== i || a.cd > 0) return; const e = bay.t - bay.T; dau = false;
    if (e < -rong) { if (e > -rong * 2.6) { a.cd = 0.3; a.k = 0.5; s.float('Hơi sớm!', X(i, a.p), dat() - H() * 1.15, '#ffe0b0', 20, 0.5); } return; }
    if (Math.abs(X(i, a.p) - bay.x1) > H() * 0.62) { s.float('Với không tới!', X(i, a.p), dat() - H() * 1.15, '#ffe0b0', 20, 0.6); a.cd = 0.5; return; }
    const k = Math.abs(e / rong), dep = k < 0.36; if (dep) s.float('Đẹp!', X(i, a.p), dat() - H() * 1.15, '#ffd23f', 22, 0.5); da(i, [0.16, 0.55, 0.92][o] + (dep ? 0 : rand(-0.12, 0.12) * k), dep);
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); for (const a of ng) { a.k = Math.max(0, a.k - dt * 4.5); a.cd = Math.max(0, a.cd - dt); a.lun = a.lun.map((v) => Math.max(0, v - dt * 5)); }
    if (!over && nghi > 0) { for (const a of ng) a.p = lerp(a.p, 0.55, Math.min(1, dt * 4)); if ((nghi -= dt) <= 0) { if (dau) phat('coi', { to: 0.5 }); da(giao, rand(0.45, 0.7), false); viet(); } return; }
    if (over) return; bay.t += dt;
    ng.forEach((a, i) => { const den = i === toi ? (hut ? lerp(a.p, u1, 0.5) : u1 + 0.02) : 0.55, v = (i === toi ? toc * (doi ? 1.15 : i ? 1.35 : 1.9) : toc * 0.62) * dt, d = den - a.p; a.p += clamp(d, -v, v); const di = Math.abs(d) > 0.02; a.di = di ? a.di + dt * 17 : 0; chay[i](dt, di && i === toi); });
    if (!doi && toi === 1 && !hut) { if (!may) may = bay.T + rand(-0.03, 0.05); if (bay.t >= may) { const xa = ng[0].p > 0.55 ? 0.16 : 0.92; da(1, Math.random() < [0.15, 0.35, 0.55, 0.7][l] ? xa : pick([0.2, 0.55, 0.9]), Math.random() < [0, 0.12, 0.28, 0.4][l]); } }
    if (cho(bay).y >= dat() - 4) mat(toi, '');
  };
  // ---------- Sân 3D ----------
  const ve3 = (d: San3D) => {
    const m = d.met, h = H(), y = dat(), p = cho(bay); d.vat('luoi', luoiCau, d.P(s.w / 2, y));
    if (nghi <= 0 && !over) { const k = clamp(1 - bay.t / bay.T, 0, 1), gan = Math.abs(bay.t - bay.T) < rong; if (doi || toi === 0) d.vong(d.P(bay.x1, chanY()), 0.22 + k * 0.5, gan ? '#ffd23f' : '#fffdf6', gan ? 0.08 : 0.04, gan ? 1 : 0.8); d.bongDat(d.P(bay.x1, y), 0.16); }
    ng.forEach((a, i) => { const g = i ? -1 : 1, chayN = a.di > 0; da3(d, X(i, a.p), y, h, a.look, a.k, g, a.di, { yaw: g * 1.15, id: `n${i}`, di: chayN, mood: over ? (diem[i] >= can ? 'cuoi' : 'lo') : 'vui' }); });
    if (nghi > 0) veCau3(d, d.P(X(giao, ng[giao].p) + (giao ? -1 : 1) * h * 0.24, y - h * 0.42, 0, 0.1 * m), 0, 1.7); else veCau3(d, d.P(p.x, p.y, 0, 0.06 * m), p.a, 1.7);
    if (manh && nghi <= 0) for (let i = 1; i < 6; i++) { const q = cho({ ...bay, t: Math.max(0, bay.t - i * 0.03) }); d.qua(d.P(q.x, q.y, 0.1 * m, 0.06 * m), 0.034 - i * 0.004, '#fff0aa'); }
    d.xem(8, 2.9, vui > 0, { tu: -1.05, den: 1.05 });
  };
  const nutY = () => Math.min(s.h * 0.81, s.h - 130), nutH = () => Math.min(84, s.h * 0.12);
  return {
    san: { kieu: 'ngang', nen: 'nau', lang: 'dinh', nghieng: s.h > s.w ? 24 : 19, met: () => H() / 1.3, khung: () => [s.w * 0.06, dat() - H() * 1.75, s.w * 0.94, dat()], sau: 1.1, theo: 0, le: s.h > s.w ? [0.25, 0.24] : [0.17, 0.36], vach: (c) => { const m = H() / 1.3; c.fillStyle = 'rgba(255,253,246,.14)'; c.fillRect(s.w * 0.03, -1.25 * m, s.w * 0.94, 2.5 * m); c.strokeStyle = '#fffdf6'; c.lineWidth = 0.06 * m; c.strokeRect(s.w * 0.03, -1.25 * m, s.w * 0.94, 2.5 * m); c.beginPath(); c.moveTo(s.w / 2, -1.25 * m); c.lineTo(s.w / 2, 1.25 * m); c.stroke(); }, ve: ve3 },
    nhieuTay: true,
    paint(c, w, h) { paintCourt(c, w, h, h * 0.46, 'nau', 6); communalHouse(c, w * 0.5, h * 0.47, w * 0.7); c.fillStyle = 'rgba(255,253,246,.16)'; c.fillRect(w * 0.03, dat() - 10, w * 0.94, 20); c.strokeStyle = '#fffdf6'; c.lineWidth = 4; c.strokeRect(w * 0.03, dat() - 10, w * 0.94, 20); },
    frame(dt, c) {
      step(dt); const { w, h } = s, p = cho(bay); if (!s.ve3(c)) { hangXem(c, w, h * 0.52, h * 0.085, clock, vui, 8);
      const L = luoiH(), y = dat(); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2, y + 6); c.lineTo(w / 2, y - L); c.stroke(); c.strokeStyle = '#d9b061'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,253,246,.85)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 6; i++) { c.moveTo(w / 2 - 11, y - L + i * L * 0.085); c.lineTo(w / 2 + 11, y - L + i * L * 0.085); } for (const g of [-11, 0, 11]) { c.moveTo(w / 2 + g, y - L); c.lineTo(w / 2 + g, y - L * 0.49); } c.stroke();
      if (nghi <= 0 && !over) { const k = clamp(1 - bay.t / bay.T, 0, 1), gan = Math.abs(bay.t - bay.T) < rong; if (doi || toi === 0) { c.strokeStyle = gan ? '#ffd23f' : 'rgba(255,253,246,.75)'; c.lineWidth = gan ? 7 : 4; c.beginPath(); c.ellipse(bay.x1, chanY(), H() * (0.2 + k * 0.42), H() * (0.1 + k * 0.2), 0, 0, TAU); c.stroke(); } shade(c, bay.x1, y, H() * 0.12); }
      ng.forEach((a, i) => { daCau(c, X(i, a.p), y, H(), a.look, a.k, i ? -1 : 1, a.di, { quay: i ? -0.7 : 0.7, mood: over ? (diem[i] >= can ? 'cuoi' : 'lo') : 'vui' }); });
      if (nghi > 0) cau(c, X(giao, ng[giao].p) + (giao ? -1 : 1) * H() * 0.24, y - H() * 0.42, H() * 0.24, 0); else cau(c, p.x, p.y, H() * 0.24, p.a);
      if (manh && nghi <= 0) { c.strokeStyle = 'rgba(255,240,170,.8)'; c.lineWidth = 4; c.beginPath(); for (let i = 1; i < 6; i++) { const q = cho({ ...bay, t: Math.max(0, bay.t - i * 0.03) }); if (i === 1) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y); } c.stroke(); } }
      const ten = ['Gần', 'Giữa', 'Xa'], hang = doi ? 2 : 1, W = w / hang; for (let i = 0; i < hang; i++) for (let o = 0; o < 3; o++) { const vt = i ? 2 - o : o; nutTo(c, i * W + 6 + (vt * (W - 8)) / 3, nutY(), (W - 8) / 3 - 7, nutH(), ten[o], toi === i && nghi <= 0 ? ng[i].mau : '#7a6a58', ng[i].lun[o], doi ? 16 : 22); }
      s.tren(c, () => { chuThuong(c, doi ? 'Chọn chỗ cầu rơi bên sân bạn kia' : 'Đá sang chỗ nào bên sân bạn kia?', w / 2, nutY() - 15, 14, '#fffdf6'); if (!doi && !s.practice) chuVien(c, `${diem[0]} - ${diem[1]}`, w / 2, h * 0.2, 34, '#fffdf6'); });
      if (!over && !doi) s.prompt(s.fresh && luot < 5 && toi === 0 && nghi <= 0 ? 'Vòng sáng đổi vàng thì bấm một nút' : '');
    },
    down(px, py) { if (py < nutY() - 40) return; const i = doi && px > s.w / 2 ? 1 : 0, W = s.w / (doi ? 2 : 1), o = clamp(Math.floor(((px - i * W) / W) * 3), 0, 2); bam(i, i ? 2 - o : o); },
    space(d) { if (d) bam(0, 1); },
    chamMan: true, tam: () => [doi ? s.w / 2 : lerp(s.w / 2, cho(bay).x, 0.35), dat() - H() * 0.8],
    soi: () => ({ toi, con: bay.T - bay.t, nghi, p1: ng[1].p, over, w: s.w, y: nutY() + 20 }),
  };
}

export const create = (s: Stage): Game => (s.kieu === 2 ? quaLuoi(s) : motMinh(s));

const nen = (c: Ctx, w: number, h: number) => { c.fillStyle = '#bfe0d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#d98d5c'; c.fillRect(0, h * 0.72, w, h * 0.28); };
export const info: Info = {
  id: 'da-cau', stats: ['điểm', 'đối thủ'], lives: 3, lead: 'Đá cầu, tớ được', unit: 'điểm', auto: false, nguoi: [1, 2, 3, 4], luotGiay: 70,
  luatChung: () => 'Mỗi bạn một bên lưới, ba nút ở nửa màn hình của mình. Để cầu rơi thì bạn kia được điểm. Ai được 5 điểm trước thì thắng.',
  goals: [1, 1, 1, 1], goalText: () => '', nhuongText: () => 'Ván sau cầu rơi chậm lại một chút',
  titles: ['Cầu bay lạc rồi', 'Chân khéo ghê', 'Cầu không chạm đất', 'Đôi chân có mắt', 'Vua đá cầu'],
  kieu: [
    { ten: 'Tâng cầu', stats: ['lần'], loi: 'Cầu xuống tới chân thì chạm. Tâng càng nhiều càng tốt, rơi 3 lần là hết.', lead: 'Tâng cầu, tớ được', unit: 'lần', dich: (l) => `Tâng ${DICH[0][l]} lần${['', ', cầu rơi nhanh hơn', ', cầu rơi nhanh', ', nhanh và chỉ hở chút xíu'][l]}`, hinh: (c, w, h) => { nen(c, w, h); daCau(c, w * 0.45, h * 0.92, h * 0.72, BI, 1, 1, 0); cau(c, w * 0.66, h * 0.3, h * 0.24, 0); } },
    { ten: 'Chuyền vòng', stats: ['lần'], loi: 'Bạn nào giơ tay gọi thì chạm vào bạn ấy trước khi cầu tới chân mình.', lead: 'Chuyền cầu cả vòng, tớ được', unit: 'đường chuyền', dich: (l) => `Chuyền trúng ${DICH[1][l]} lần${['', ', có lúc bạn khác gọi chen vào', ', hay đổi người gọi', ', nhanh và đổi người liên tục'][l]}`, hinh: (c, w, h) => { nen(c, w, h); NGUOI.slice(1, 4).forEach((p, i) => daCau(c, w * (0.2 + i * 0.3), h * (i === 1 ? 0.8 : 0.94), h * 0.62, p.look, 0, 1, 0, { tay: i === 2 })); cau(c, w * 0.5, h * 0.22, h * 0.2, 1.2); } },
    { ten: 'Qua lưới', khongMang: true, chung: [2], loi: 'Đá sang chỗ trống bên kia lưới. Ai để cầu rơi thì mất điểm, tới 5 là thắng.', lead: 'Đá cầu qua lưới, tớ được', unit: 'điểm', dich: (l) => `Tới 5 điểm trước Tèo${['', ', Tèo đá khá', ', Tèo đá hay', ', Tèo hôm nay bao sân'][l]}`, hinh: (c, w, h) => { nen(c, w, h); c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, h * 0.9); c.lineTo(w / 2, h * 0.4); c.stroke(); daCau(c, w * 0.22, h * 0.93, h * 0.6, BI, 1, 1, 0, { quay: 0.6 }); daCau(c, w * 0.78, h * 0.93, h * 0.6, NGUOI[2].look, 0, -1, 0, { quay: -0.6 }); cau(c, w * 0.55, h * 0.2, h * 0.2, -1.2); } },
  ],
};
export const mount = (root: HTMLElement) => play(root, info, create);
