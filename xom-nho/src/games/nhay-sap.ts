// Nhảy sạp: các cặp sào tre gõ nhịp mở, mở, khép. Sào mở thì nhảy vào lòng sào, rồi nhảy ra khoảng trống trước khi sào khép.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, gay, hangXem, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { shade } from '../art/props.ts';
import { hills, starsky } from '../art/que.ts';
import { bamboo, seeded } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { cuiLua, gocKe, khanPieu, ngonLua, trongCai } from './san/do.ts';
import { not } from '../audio.ts';
import { clamp, lerp } from '../engine/util.ts';

/** Áo của bạn nhảy: áo cóm trắng, váy chàm. */
const AO: KidLook[] = [{ shirt: '#fbf6ea', shorts: '#26304f', skin: '#f0c092', bow: true }, { shirt: '#8a2f56', shorts: '#26304f', skin: '#e3ae7e' }];
interface Nhay { xoay: number; daXoay: number; khan: number; o: number; tu: number; u: number; vap: number; lien: number; qua: number; lun: number; huong: number }

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, n = 4, CUOI = n * 2;
  // Một nhịp sạp dài bao lâu, phần mở của nhịp, và ở mức cao sào khép so le
  const B0 = [1.5, 1.24, 1.1, 1.075][l] * (1 + s.nhuong * 0.12), mo = [0.68, 0.64, 0.6, 0.57][l] + s.nhuong * 0.03, soLe = [0, 0, 0.5, 0.5][l], NHAY = 0.2;
  let clock = 0, over = false, nhip = 0, mang = 3, con = doi ? 45 : 0, vui = 0, phachT = -1, dau = true;
  const ds: Nhay[] = Array.from({ length: doi ? 2 : 1 }, () => ({ xoay: 0, daXoay: -1, khan: 0, o: 0, tu: 0, u: 1, vap: 0, lien: 0, qua: 0, lun: 0, huong: 1 }));
  const diem = [0, 0], x0 = (i: number) => s.w * (doi ? 0.27 + i * 0.46 : 0.5), rongX = () => s.w * (doi ? 0.2 : 0.36), H = () => Math.min(s.h * 0.19, s.w * (doi ? 0.32 : 0.4), 160);
  /** Chỗ số lẻ là trong lòng cặp sào, chỗ số chẵn là khoảng trống an toàn giữa hai cặp. */
  const Y = (o: number) => { const k = clamp(o, 0, CUOI) / CUOI; return s.san ? s.h * 0.8 - clamp(o, 0, CUOI) * H() * 0.33 : lerp(s.h * 0.84, s.h * 0.445, k); }, co = (o: number) => (s.san ? 1 : lerp(1, 0.76, o / CUOI)), trong = (o: number) => o % 2 === 1;
  /** Pha của cặp sào thứ i: nhỏ hơn `mo` là đang mở. */
  const pha = (o: number, them = 0) => { const v = nhip + them + (o % 4 === 1 ? 0 : soLe); return v - Math.floor(v); };
  const ho = (i: number) => { const p = pha(i), k = p < mo ? Math.min(1, p / 0.09, (mo - p) / 0.07 + 0.12) : 0; return clamp(k, 0, 1); }; // độ hở của cặp sào, 1 là mở hết
  const viet = () => { if (doi) s.bang(ds.map((_, i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: diem[i] })), -1); else s.stat(0, diem[0]); };
  const vap = (p: Nhay, i: number) => {
    p.vap = 1; p.lien = 0; phat('khep', { to: 0.8 }); phat('oa', { to: 0.35, tre: 0.1 }); s.shake(0.12); s.float('Kẹp chân rồi!', xF(i), Y(p.o) - H(), '#ffb0a0', 24, 0.9);
    if (!doi) { sfx.miss(); s.lives(--mang); if (mang <= 0) { over = true; s.finish(diem[0], 'nhịp sạp', 1.2, thi || diem[0] >= s.goal); } }
  };
  // Ra khoảng trống thì xoay một vòng, hai vòng được thêm một nhịp; khăn piêu rơi trong lòng sào thì nhảy tới mà nhặt
  let nX = 0, soXoay = 0, khanO = -1, khanT = 0, khanCho = 5; const duocXoay = () => { const p = ds[0]; return !doi && !over && !p.vap && p.u >= 1 && !trong(p.o) && p.daXoay !== p.o && p.xoay <= 0; };
  const xoay = () => { nX = 1; if (!duocXoay()) return; const p = ds[0]; p.xoay = 0.42; p.daXoay = p.o; dau = false; soXoay++; phat('vut', { to: 0.3, cao: 5 }); not('trung', [72, 77, 81, 84][soXoay % 4], { to: 0.4 }); if (soXoay % 2 === 0) { diem[0]++; viet(); s.float('Xoay đẹp! +1 nhịp', xF(0), Y(p.o) - H() * 1.1, '#b9f07c', 21, 0.8); } else s.float('Xoay!', xF(0), Y(p.o) - H() * 1.08, '#fffdf6', 20, 0.5); };
  const nhay = (i: number) => {
    const p = ds[i]; p.lun = 1; if (over || p.vap > 0 || p.u < 0.75 || p.xoay > 0.1) return; dau = false; p.tu = p.o; const m = p.o + p.huong; if (m > CUOI || m < 0) return; p.o = m; p.u = 0; p.daXoay = -1; phat('buoc', { to: 0.5 }); phat('ne', { to: 0.12 });
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); if (over) return; const B = B0 * (1 - Math.min(0.13, (doi ? 45 - con : diem[0] * 0.55) * 0.004)); nhip += dt / B;
    // Tiếng tre: hai tiếng mở giữa nhịp, một tiếng khép
    const c3 = Math.floor((nhip % 1) / (mo / 2)); if (c3 !== phachT) { phachT = c3; if (nhip % 1 >= mo) { phat('khep', { to: 0.75 }); sfx.drum(0.5); } else { phat('tre', { to: c3 ? 0.4 : 0.55, cao: c3 ? 2 : 0 }); not('trung', [65, 69, 72, 77, 72, 69][Math.floor(nhip * 2) % 6], { to: 0.34 }); } }
    nX = Math.max(0, nX - dt * 5); if (!doi) { if (khanO < 0) { if (diem[0] > 3 && (khanCho -= dt) <= 0) { const p = ds[0], o = p.o + p.huong * (trong(p.o) ? 4 : 3); if (o > 0 && o < CUOI) { khanO = o; khanT = B * [4.6, 3.8, 3.4, 3.2][l]; khanCho = 9; } } } else if ((khanT -= dt) <= 0) { khanO = -1; } }
    ds.forEach((p, i) => {
      p.xoay = Math.max(0, p.xoay - dt); p.khan = Math.max(0, p.khan - dt); p.lun = Math.max(0, p.lun - dt * 6); if (p.vap > 0) { p.vap -= dt; if (p.vap <= 0) { p.o = clamp(p.o - p.huong, 0, CUOI); p.u = 1; } return; }
      if (p.u < 1) { p.u = Math.min(1, p.u + dt / NHAY); if (p.u < 1) return; if (trong(p.o)) { if (pha(p.o) >= mo) return vap(p, i); phat('go2', { to: 0.16 }); if (!i && p.o === khanO) { khanO = -1; p.khan = 7; diem[0] += 2; viet(); sfx.pickup(); vui = 1.2; s.float('Khăn piêu! +2 nhịp', xF(0), Y(p.o) - H() * 1.12, '#ffd23f', 23, 1); } } else { p.lien++; diem[i]++; viet(); if (p.lien % 10 === 0) { vui = 1.3; sfx.reo(); s.float(`${p.lien} nhịp liền!`, xF(i), Y(p.o) - H() * 1.1, '#b9f07c', 24, 0.9); } if (p.o === 0 || p.o === CUOI) { p.qua++; p.huong *= -1; sfx.pickup(); s.float('Qua sạp!', xF(i), Y(p.o) - H() * 1.05, '#ffd23f', 22, 0.8); } } if (!doi && diem[0] >= s.goal) { over = true; vui = 3; } return; }
      if (trong(p.o) && pha(p.o) >= mo) vap(p, i); // đứng trong lòng sào lúc sào khép
    });
    if (doi && !over && (con -= dt) <= 0) { over = true; vui = 3; sfx.home(); s.tongKet([...diem], undefined, 1.3); }
  };
  const veSap = (c: Ctx, i: number, o: number) => { const y = Y(o), k = ho(o), g = (5 + k * 15) * co(o) * Math.min(1.2, s.h / 760), R = rongX() * co(o) * 1.05, day = 9 * co(o); for (const d of [-1, 1]) gay(c, x0(i) - R, y + d * g, x0(i) + R, y + d * g, day, k > 0.5 ? '#e3c06a' : '#d98d4a'); if (k > 0.6 && (l < 2 || s.fresh)) { const p = ds[i]; if (o === p.o + p.huong && p.u >= 1 && !p.vap) { c.fillStyle = 'rgba(185,240,124,.4)'; c.beginPath(); c.ellipse(x0(i), y, R * 0.42, g * 0.62, 0, 0, Math.PI * 2); c.fill(); } } };
  /** Khăn piêu: vải chàm, hai đầu thêu đỏ vàng xanh. */
  const khan = (c: Ctx, a: readonly [number, number], b: readonly [number, number], vong: number, day: number) => { const g = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + vong] as const; c.lineCap = 'butt'; const net = (m: string, w: number, d: number[] = [], o = 0) => { c.strokeStyle = m; c.lineWidth = w; c.setLineDash(d); c.lineDashOffset = o; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(g[0], g[1], b[0], b[1]); c.stroke(); }; const dai = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(vong) * 0.7; net(INK, day + 3); net('#2c3a6b', day); for (const [m, o] of [['#d8342a', 0], ['#ffd23f', -day * 0.55], ['#f7f1e2', -day * 0.95], ['#2f9a5a', -day * 1.3]] as const) net(m, day, [day * 0.38, dai - day * 2.4 + (o + day * 0.55) * 0], o); c.setLineDash([]); c.lineDashOffset = 0; };
  const nguoiGo = (c: Ctx, i: number, o: number, L: KidLook, g: -1 | 1) => { const y = Y(o), h = H() * 0.62 * co(o), x = x0(i) + g * (rongX() * co(o) * 1.05 + h * 0.12); deo(c, x, y + h * 0.16, h, L, { nhun: 0.85, quay: -g * 0.8, tay: [[-g * 16 - 4, -16 - ho(o) * 4], [-g * 16 + 4, -8 + ho(o) * 4]] }); };
  // ---------- Sân 3D ----------
  const x3 = (i: number) => (doi ? s.w / 2 + (i - 0.5) * H() * 2.5 : s.w / 2), xF = (i: number) => (s.san ? x3(i) : x0(i));
  const dayKhan = (d: San3D, a: V3, b: V3, vong: number) => { const n = 12, ps = Array.from({ length: n + 1 }, (_, i): V3 => { const k = i / n; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * vong, lerp(a[2], b[2], k) + Math.sin(k * Math.PI) * 0.05]; }), mau = ['#d8342a', '#ffd23f', '#2f9a5a']; ps.unshift([a[0], a[1] - 0.16, a[2]]); ps.push([b[0], b[1] - 0.16, b[2]]); for (let i = 1; i < ps.length; i++) { const e = Math.min(i - 1, ps.length - 1 - i); d.gay(ps[i - 1], ps[i], 0.032, mau[e] ?? '#2c3a6b'); } };
  const ve3 = (d: San3D) => {
    const S = H(), R = S * 0.8, m = d.met;
    ds.forEach((p, i) => {
      const X = x3(i); for (const g of [-1, 1]) d.vat('ke', gocKe, d.P(X + g * R * 0.86, (Y(1) + Y(7)) / 2), 0, [1, 1, ((Y(1) - Y(7)) / m) * 1.12]);
      for (let o = 1; o < CUOI; o += 2) {
        const y = Y(o), k = ho(o), g = (0.045 + k * 0.17) * m, mau = k > 0.5 ? '#e3c06a' : '#d98d4a', nhac = k < 0.12 ? 0.02 : 0;
        for (const q of [-1, 1]) { d.gay(d.P(X - R - 0.1 * m, y + q * g, (0.135 + nhac) * m), d.P(X + R + 0.1 * m, y + q * g, (0.135 + nhac) * m), 0.034, mau); }
        if (k > 0.6 && (l < 2 || s.fresh) && o === p.o + p.huong && p.u >= 1 && !p.vap) d.o(X - R * 0.42, y - g * 0.82, R * 0.84, g * 1.64, '#b9f07c', 0.6);
        for (const q of doi ? [i ? 1 : -1] : [-1, 1]) d.deo(X + q * (R + 0.3 * m), y, S * 0.94, NGUOI[4 + ((o + (q > 0 ? 5 : 0) + i) % 10)].look, { nhun: 0.86, tay: [[-(5 + k * 13), -15], [5 + k * 13, -15]], siet: true, mood: vui > 0 ? 'cuoi' : 'vui' }, { yaw: (-q * Math.PI) / 2, id: `g${i}${o}${q}` });
      }
    });
    if (khanO > 0 && (khanT > 1.2 || Math.sin(clock * 10) > -0.3)) { const p = d.P(x3(0), Y(khanO)); d.vat('khan', khanPieu, p, 0.12); d.vong(p, 0.5, '#ffd23f', 0.05); }
    ds.forEach((p, i) => {
      const u = p.u, o = lerp(p.tu, p.o, u), b = u < 1 ? Math.sin(u * Math.PI) : 0, y = Y(p.vap > 0 ? p.o : u < 1 ? o : p.o), xo = p.xoay > 0 ? (1 - p.xoay / 0.42) * Math.PI * 2 : 0, len = p.xoay > 0 ? 16 : 0, nhip2 = Math.sin(nhip * Math.PI * 2) * 3;
      const k = d.deo(x3(i), y, S, AO[i], { nhun: p.vap > 0 ? 0.55 : 0.1 + (1 - b) * 0.06, chan: b ? [[-7, -14], [7, -3]] : [[-6, -3], [6, -3]], nga: p.vap > 0 ? Math.sin(clock * 30) * 0.12 : 0, tay: [[-27 - b * 4, -56 - b * 14 - len + nhip2], [27 + b * 4, -56 - b * 14 - len - nhip2]], mood: p.vap > 0 ? 'lo' : vui > 0 ? 'cuoi' : 'vui' }, { yaw: (p.huong > 0 ? Math.PI : 0) + xo, gap: p.xoay > 0, cao: b * S * 0.24, id: `n${i}` });
      if (k && p.khan > 0) dayKhan(d, k.tay(0), k.tay(1), p.xoay > 0 ? -0.05 : 0.22);
    });
    const yF = Y(CUOI) - 1.75 * m, f = d.P(s.w / 2, yF), nh = 1 + Math.sin(clock * 11) * 0.08 + Math.sin(clock * 17) * 0.06; d.vat('cui', cuiLua, f); d.vat('lua', ngonLua, [f[0], 0.1, f[2]], clock * 1.7, [1, nh, 1]); d.vong(f, 1.7 + nh * 0.1, '#ff9d3a', 1.7, 0.16); if (Math.random() < 0.25) d.k.tron.them(f[0] + (Math.random() - 0.5) * 0.4, 0.9, f[2], (Math.random() - 0.5) * 0.5, 1.4 + Math.random(), 0, 0.022, '#ffc53d', 1.1, -0.4);
    const nk = doi ? 3 : 4; for (let i = 0; i < nk; i++) { const q = i < nk / 2 ? -1 : 1, x = s.w / 2 + q * (1.35 + (i % 2) * 0.75) * m; d.tu(x, yF + (i % 2) * 0.5 * m, S * 0.95, NGUOI[4 + ((i * 3 + 1) % 10)].look, vui > 0 ? 'reo' : 'votay', { id: `x${i}`, yaw: -q * 0.35, net: 'cuoi2', noi: vui > 0 || i % 2 === 0 }); }
    const pT = d.P(s.w / 2 + 2.9 * m, yF - 0.2 * m); if (!d.khuat(pT)) d.vat('trong', trongCai, pT, -0.5, 0.85);
  };
  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'nha', troi: 3, met: () => H() / 1.3, khung: () => { const S = H(), W = S * (doi ? 2.15 : 1.2), y1 = Y(CUOI) - S * 0.3; return [s.w / 2 - W, y1, s.w / 2 + W, Y(0) + S * 0.15]; }, rong: () => { const S = H(), W = S * (doi ? 3 : 2.5); return [s.w / 2 - W, Y(CUOI) - S * 2.2, s.w / 2 + W, Y(0) + S * 0.8]; }, sat: s.h > s.w ? 0.92 : 0.95, theo: 0.25, le: s.h > s.w ? [0.16, 0.18] : [0.15, 0.24], nghieng: s.h > s.w ? 42 : 34, ve: ve3 },
    nhieuTay: true,
    paint(c, w, h) {
      const troi = c.createLinearGradient(0, 0, 0, h * 0.42); troi.addColorStop(0, '#101d3f'); troi.addColorStop(0.6, '#2b3a68'); troi.addColorStop(1, '#6a5474'); c.fillStyle = troi; c.fillRect(0, 0, w, h * 0.42); starsky(c, w, h * 0.42, seeded(4)); hills(c, w, h * 0.35, h * 0.15, '#2f4a5b', seeded(3)); hills(c, w, h * 0.37, h * 0.08, '#24394a', seeded(9));
      const g = c.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.6, h * 0.62); g.addColorStop(0, '#c98a4a'); g.addColorStop(0.5, '#8a5a38'); g.addColorStop(1, '#4a3230'); c.fillStyle = g; c.fillRect(0, h * 0.365, w, h);
      for (const x of [0.16, 0.84]) { const X = w * x, Yy = h * 0.365, W = w * 0.24; c.fillStyle = '#5b3a24'; for (const k of [-0.36, -0.12, 0.12, 0.36]) c.fillRect(X + W * k, Yy - h * 0.035, 5, h * 0.04); c.fillStyle = '#8a5a34'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.rect(X - W * 0.44, Yy - h * 0.075, W * 0.88, h * 0.043); c.fill(); c.stroke(); c.fillStyle = '#ffd98a'; for (const k of [-0.24, 0.06]) c.fillRect(X + W * k, Yy - h * 0.066, W * 0.16, h * 0.024); c.fillStyle = '#6b4a2c'; c.beginPath(); c.moveTo(X - W * 0.56, Yy - h * 0.072); c.lineTo(X - W * 0.3, Yy - h * 0.135); c.lineTo(X + W * 0.3, Yy - h * 0.135); c.lineTo(X + W * 0.56, Yy - h * 0.072); c.closePath(); c.fill(); c.stroke(); }
      bamboo(c, w * 0.99, h * 0.39, w * 0.2, h * 0.2, seeded(7), '#2d5a45');
    },
    frame(dt, c) {
      step(dt); const { w, h } = s; if (!s.ve3(c)) { const fx = w * 0.5, fy = h * 0.375; // bếp lửa giữa sân
      for (const [m, r] of [['rgba(255,150,50,.25)', 46], ['#e8622a', 17], ['#ffc53d', 10]] as const) { c.fillStyle = m; c.beginPath(); if (r > 40) c.arc(fx, fy - 10, r + Math.sin(clock * 9) * 4, 0, Math.PI * 2); else { const f = r * (1.9 + 0.25 * Math.sin(clock * 11 + r)); c.moveTo(fx - r, fy); c.quadraticCurveTo(fx - r * 0.9, fy - f * 0.6, fx + Math.sin(clock * 7) * 4, fy - f); c.quadraticCurveTo(fx + r * 0.9, fy - f * 0.6, fx + r, fy); } c.fill(); }
      hangXem(c, w * 0.42, h * 0.4, h * 0.07, clock, vui, 4, 5); c.save(); c.translate(w * 0.58, 0); hangXem(c, w * 0.42, h * 0.4, h * 0.07, clock, vui, 4, 8); c.restore();
      ds.forEach((_, i) => { for (let o = CUOI - 1; o >= 1; o -= 2) { veSap(c, i, o); nguoiGo(c, i, o, NGUOI[4 + ((o + i) % 10)].look, -1); nguoiGo(c, i, o, NGUOI[4 + ((o + 5 + i) % 10)].look, 1); } });
      if (khanO > 0) { const y = Y(khanO), k = co(khanO), r = rongX() * k * 0.3, n = khanT < 1.2 ? 0.45 + 0.55 * Math.abs(Math.sin(clock * 10)) : 1; c.globalAlpha = n; khan(c, [x0(0) - r, y - 3], [x0(0) + r, y - 1], -7 * k, 13 * k); c.globalAlpha = 1; }
      ds.forEach((p, i) => { const u = p.u, o = lerp(p.tu, p.o, u), b = p.u < 1 ? Math.sin(u * Math.PI) : 0, y = Y(p.vap > 0 ? p.o : p.u < 1 ? o : p.o), k = co(o), hh = H() * k; const xq = p.xoay > 0 ? Math.floor((1 - p.xoay / 0.42) * 4) : 0, mat = p.huong > 0 !== (xq === 1 || xq === 2); shade(c, x0(i), y, hh * 0.18); if (p.khan > 0) { const m = hh / 100, yy = y - b * hh * 0.26, tx = 26 + b * 4, ty = -54 - b * 14 - (p.xoay > 0 ? 14 : 0); khan(c, [x0(i) - tx * m, yy + ty * m], [x0(i) + tx * m, yy + ty * m], mat ? hh * 0.24 : -hh * 0.62, hh * 0.075); }
        deo(c, x0(i), y - b * hh * 0.26, hh, AO[i], { view: mat ? 'back' : 'front', quay: p.xoay > 0 ? [0.9, 0.6, -0.6, -0.9][xq % 4] : 0, nhun: p.vap > 0 ? 0.6 : 0.12 + (1 - b) * 0.06, chan: b ? [[-9, -9], [8, -1]] : [[-7, -3], [7, -3]], nga: p.vap > 0 ? Math.sin(clock * 30) * 0.12 : 0, tay: [[-26 - b * 4, -54 - b * 14 - (p.xoay > 0 ? 14 : 0)], [26 + b * 4, -54 - b * 14 - (p.xoay > 0 ? 14 : 0)]], mood: p.vap > 0 ? 'lo' : vui > 0 ? 'cuoi' : 'vui' }); }); }
      const bh = Math.min(78, h * 0.11); if (!doi) nutTo(c, 10, h - bh - 12, w * 0.34 - 14, bh, 'Xoay!', duocXoay() ? '#1f6f66' : '#9a8a78', nX, 22);
      ds.forEach((p, i) => nutTo(c, doi ? (i * w) / ds.length + 10 : w * 0.34 + 4, h - bh - 12, doi ? w / ds.length - 20 : w * 0.66 - 14, bh, doi ? `${NGUOI[i].ten}, nhảy!` : 'Nhảy!', doi ? NGUOI[i].mau : '#c23a24', p.lun, 25));
      if (doi) s.tren(c, () => chuVien(c, `${Math.max(0, Math.ceil(con))} giây`, w / 2, h * 0.17, 24, '#fffdf6')); else if (!over) s.prompt(s.fresh && (dau || diem[0] < 6) ? ds[0].o % 2 ? 'Chạm để nhảy ra trước khi sào khép' : 'Sào vừa mở thì chạm để nhảy vào' : khanO > 0 ? 'Có khăn piêu kìa, nhảy tới nhặt!' : s.fresh && soXoay < 2 && duocXoay() ? 'Đứng ngoài sào thì chạm Xoay!' : '');
    },
    down(x, y) { if (!doi && x < s.w * 0.34 && y > s.h - Math.min(78, s.h * 0.11) - 24) { xoay(); return; } nhay(doi && x > s.w / 2 ? 1 : 0); },
    space(d) { if (d) nhay(0); },
    phu(_k, d) { if (d) xoay(); },
    phim(x) { if (x) xoay(); },
    chamMan: true, tam: () => { const p = ds[0], o = lerp(p.tu, p.o, Math.min(1, p.u)); return [doi ? s.w / 2 : x0(0), s.san ? Y(o) : doi ? s.h * 0.6 : Y(o) - H() * co(o) * 0.5]; },
    soi: () => { const p = ds[0], m = p.o + p.huong, v = (o: number) => (trong(o) ? pha(o, NHAY / B0) : -1); return { p, sau: v(m), nay: trong(p.o) ? pha(p.o) : -1, mo, B: B0, over, khanO, duocXoay: duocXoay(), diem: diem[0] }; },
  };
}

export const info: Info = {
  id: 'nhay-sap', stats: ['nhịp'], lives: 3, lead: 'Nhảy sạp, tớ nhảy đúng', unit: 'nhịp', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true,
  luatChung: () => 'Mỗi bạn một dãy sạp ở nửa màn hình của mình, cùng nhảy 45 giây. Ai nhảy đúng nhiều nhịp hơn thì thắng.',
  goals: [26, 44, 50, 56], thu: 10, goalText: (g, l) => `Nhảy đúng ${g} nhịp${['', ', sào gõ nhanh hơn', ', các cặp sào mở so le', ', so le và rất nhanh'][l]}`,
  titles: ['Sào khép nhanh quá', 'Chân nhẹ ghê', 'Bước theo tiếng tre', 'Múa giữa rừng tre', 'Ngôi sao đêm hội'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
