// Dung dăng dung dẻ: nắm tay nhau vừa đi vừa hát. Vung tay đúng chữ có vòng sáng, tới chữ "đây" thì ngồi thụp.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx } from '../art/figures.ts';
import { chuThuong, chuVien, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { shade } from '../art/props.ts';
import { hills, paddies } from '../art/que.ts';
import { areca, banana, bamboo, cloud, house, seeded, sky } from '../art/scenery.ts';
import { DUNG_DANG, hatChu } from '../engine/dong-dao.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { gieng, vungNuoc } from './san/do.ts';
import { TAU, clamp, lerp } from '../engine/util.ts';

/** Một chữ trong câu hát. `loai`: 0 chỉ hát, 1 vung tay, 2 ngồi thụp, 3 câu lừa, đừng ngồi, 4 nhảy qua vũng nước. */
interface Chu { chu: string; t: number; loai: 0 | 1 | 2 | 3 | 4; xong: 0 | 1 | -1 }

export function create(s: Stage): Game {
  const l = s.level, thi = !Number.isFinite(s.goal), nhe = 1 + s.nhuong * 0.1;
  const D0 = [0.46, 0.39, 0.335, 0.295][l] * nhe, W = [0.19, 0.16, 0.128, 0.108][l] * nhe, lua = [0, 0.34, 0.45, 0.5][l];
  let clock = 0, t = -1.6, mang = 5, dem = 0, lien = 0, over = false, vung = 0, vungDich = 0, ngoi = 0, ngoiDich = 0, i = 0, dau = 0, vong = 0, lac = 0, vui = 0, cuoi = 0, lech = 0; const lun = [0, 0, 0]; let nhayT = 0, uot = 0, soNhay = 0;
  let ds: Chu[] = [], D = D0, dich = 0;
  const soan = (tu: number) => { // soạn một lượt bài hát, bắt đầu từ giây `tu`
    D = D0 * (1 - Math.min(0.14, vong * 0.035)); const gia = vong > 0 && Math.random() < lua, vung0 = vong > 0 || !s.fresh ? [2, 4, 6].sort(() => Math.random() - 0.5).slice(0, l ? 2 : 1) : []; let x = tu;
    DUNG_DANG.forEach((cau, k) => cau.split(' ').forEach((chu, j) => { const cuoiBai = k === DUNG_DANG.length - 1; const loai = cuoiBai ? (j === 3 ? (gia ? 3 : 2) : j === 1 ? 1 : 0) : j === 3 && vung0.includes(k) ? 4 : j % 2 ? 1 : 0; ds.push({ chu: loai === 3 ? 'chưa!' : chu, t: x, loai, xong: 0 }); x += D * (j === 3 && k % 2 ? 1.5 : 1); })); dich = x + D * 1.6; vong++;
  };
  soan(0);
  const xem = () => s.stat(0, dem), Y = () => s.h * 0.75, H = () => Math.min(s.h * 0.24, s.w * 0.42, 190), nutY = () => s.h - Math.min(84, s.h * 0.12) - 14;
  const mat = (loi: string) => { mang--; lien = 0; s.lives(mang); cuoi = 0.9; phat('truot', { to: 0.5 }); s.float(loi, s.w / 2, s.h * 0.47, '#ffb0a0', 25, 0.9); if (mang <= 0) { over = true; s.finish(dem, 'lần đúng nhịp', 1.2, thi || dem >= s.goal); } };
  const trung = (k: Chu, e: number) => { k.xong = 1; dem++; lien++; const hay = Math.abs(e) < W * 0.4; if (k.loai === 4) { nhayT = 1; soNhay++; phat('ne', { to: 0.5 }); phat('buoc', { to: 0.5, tre: 0.4 }); s.float('Hấp! Qua vũng nước', s.w / 2, s.h * 0.45, '#a9dcff', 24, 0.8); } else if (k.loai === 2) { ngoiDich = 1; phat('ne', { to: 0.4 }); phat('cuoi', { to: 0.5, tre: 0.15 }); s.float('Thụp!', s.w / 2, s.h * 0.45, '#ffd23f', 38, 0.8); vui = 1.2; if (lien > 16 && mang < 5) { s.lives(++mang); s.float('Được thêm một bông hoa!', s.w / 2, s.h * 0.52, '#b9f07c', 20, 1); } } else { vungDich = vungDich > 0 ? -1 : 1; phat('phach', { to: hay ? 0.6 : 0.4 }); if (hay && lien % 6 === 0) s.float('Đều quá!', s.w / 2, s.h * 0.47, '#b9f07c', 24, 0.6); } xem(); if (dem >= s.goal) over = true; };
  /** `viec`: 1 vung tay, 2 ngồi thụp, 3 nhảy. */
  const bam = (viec: 1 | 2 | 3) => {
    lun[viec - 1] = 1; if (over || t < -0.4) return;
    let g: Chu | null = null; for (const k of ds) if (k.loai && !k.xong && Math.abs(k.t - t) < W && (!g || Math.abs(k.t - t) < Math.abs(g.t - t))) g = k;
    if (viec === 2) { if (g?.loai === 2) return trung(g, t - g.t); ngoiDich = 0.8; for (const k of ds) if (k.loai === 3 && !k.xong && Math.abs(k.t - t) < D * 1.6) { k.xong = -1; return mat('Chưa mà!'); } const sap = ds.find((k) => k.loai === 2 && !k.xong && k.t - t > 0 && k.t - t < D * 1.2); if (sap) { sap.xong = -1; return mat('Ngồi sớm quá!'); } return mat('Chưa tới chữ đây!'); }
    if (viec === 3) { if (g?.loai === 4) return trung(g, t - g.t); if (nhayT <= 0) nhayT = 0.6; } else if (g && g.loai === 1) return trung(g, t - g.t);
    if (g) return; // sắp ngồi mà lỡ vung tay thì bỏ qua, vẫn kịp bấm nút ngồi
    vungDich *= 0.4; s.float('Lệch nhịp', s.w / 2, s.h * 0.49, '#ffe0b0', 19, 0.45); if (++lac >= (l ? 3 : 5)) { lac = 0; mat('Vung theo vòng sáng nhé!'); }
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); cuoi = Math.max(0, cuoi - dt); lun[0] = Math.max(0, lun[0] - dt * 5); lun[1] = Math.max(0, lun[1] - dt * 5); lun[2] = Math.max(0, lun[2] - dt * 5); nhayT = Math.max(0, nhayT - dt * 2.2); uot = Math.max(0, uot - dt); vung = lerp(vung, vungDich, Math.min(1, dt * 11)); ngoi = lerp(ngoi, ngoiDich, Math.min(1, dt * 13)); if (ngoiDich && (lech += dt) > 0.75) { ngoiDich = 0; lech = 0; } if (!ngoiDich) lech = 0;
    if (over) return; t += dt;
    while (i < ds.length && ds[i].t <= t) { const k = ds[i++]; hatChu(k.chu, 'tranh', { to: k.loai ? 0.62 : 0.4 }); if (k.loai !== 2) phat('buoc', { to: 0.24 }); if (k.loai === 1) sfx.drum(0.22); if (k.loai === 2) sfx.drum(0.6); if (k.loai === 3) phat('cuoi', { to: 0.35 }); }
    for (const k of ds) if (k.loai && !k.xong && t - k.t > W) { if (k.loai === 3) k.xong = 1; else { k.xong = -1; if (k.loai === 4) { uot = 1.2; sfx.splash(); if (!s.san) s.puff(s.w / 2, Y(), 14, 7, '#6fb4d8'); } mat(k.loai === 2 ? 'Quên ngồi rồi!' : k.loai === 4 ? 'Ùm! Giẫm vào vũng nước!' : 'Lỡ một nhịp'); if (over) return; } }
    if (t > dich - 1.4 && ds[ds.length - 1].t < t) { soan(dich); }
    while (ds.length > 40 && i > 36 && ds[36].t > ds[0].t && ds[35].t < t - 0.8) { ds.splice(0, 36); i -= 36; }
    dau = i;
  };

  const dai = (c: Ctx) => { // dải lời hát với quả bóng nảy trên từng chữ
    const { w, h } = s, x0 = w * 0.04, W0 = w * 0.92, y0 = h * 0.185, H0 = Math.min(150, h * 0.2); c.fillStyle = INK; c.beginPath(); c.roundRect(x0 - 2, y0 + 4, W0 + 4, H0, 20); c.fill(); c.fillStyle = '#fdf3dc'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x0, y0, W0, H0, 18); c.fill(); c.stroke();
    let k = Math.max(0, dau - 1); const ke = ds[dau]; if (ke && dau % 4 === 0 && ke.t - t < D * 0.75) k = dau; const cau = Math.floor(k / 4) * 4, dong = ds.slice(cau, cau + 4), sau = ds.slice(cau + 4, cau + 8), oX = (j: number) => x0 + (W0 * (j + 0.5)) / 4, yy = y0 + H0 * 0.52;
    dong.forEach((q, j) => { const x = oX(j), r = W0 * 0.108, con = q.t - t, an = (q.loai === 2 || q.loai === 3) && con > D * (l ? 0.95 : 9), sap = Math.abs(con) < W; if (q.loai) { const m = q.xong === 1 ? '#8ccf5a' : q.xong < 0 ? '#e79a86' : q.loai === 1 ? '#ffd98a' : q.loai === 4 ? '#a9d8f2' : '#ffb59f'; c.fillStyle = m; c.strokeStyle = sap && !q.xong ? '#c23a24' : INK; c.lineWidth = sap && !q.xong ? 6 : 2.4; c.beginPath(); c.roundRect(x - r, yy - H0 * 0.19, r * 2, H0 * 0.38, 14); c.fill(); c.stroke(); if (!q.xong && con > 0 && con < D * 2.2) { c.strokeStyle = 'rgba(194,58,36,.55)'; c.lineWidth = 3; const z = (con / (D * 2.2)) * 16; c.beginPath(); c.roundRect(x - r - z, yy - H0 * 0.19 - z, r * 2 + z * 2, H0 * 0.38 + z * 2, 14 + z); c.stroke(); } } chuThuong(c, an ? '…?' : q.chu, x, yy + 1, Math.min(24, w * 0.058), INK); });
    const a = ds[dau - 1], b = ds[dau]; if (a && b) { const u = clamp((t - a.t) / (b.t - a.t), 0, 1), ja = (dau - 1) % 4, jb = dau % 4, xa = Math.floor((dau - 1) / 4) * 4 === cau ? oX(ja) : x0, xb = Math.floor(dau / 4) * 4 === cau ? oX(jb) : x0 + W0, y = yy - H0 * 0.24 - Math.sin(u * Math.PI) * H0 * 0.17; c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(lerp(xa, xb, u), y - 4, 9, 0, TAU); c.fill(); c.stroke(); }
    if (sau.length) chuThuong(c, sau.map((q) => ((q.loai === 2 || q.loai === 3) && l ? '…' : q.chu)).join(' '), w / 2, y0 + H0 * 0.86, Math.min(16, w * 0.042), '#8a6f4d');
  };

  // ---------- Sân 3D: cả bọn nắm tay đi vòng quanh sân, máy quay đi giật lùi phía trước ----------
  const M = () => H() / 1.3, RR = 4.2, V = 0.95; let quang = 0;
  const cho = (q: number, ngang = 0): [number, number] => { const a = q / RR, r = RR * M() + ngang; return [s.w / 2 + Math.sin(a) * r, Y() - Math.cos(a) * r]; };
  const ve3 = (d: San3D, _c: Ctx, dt: number) => {
    const H1 = H(), n = 5, b = H1 * 0.38, di = !over && t > -0.5; if (di) quang += V * dt; const yaw = Math.PI / 2 - quang / RR;
    d.vat('gieng', gieng, d.P(s.w / 2, Y()), 0.4);
    for (const k of ds) if (k.loai === 4) { const con = k.t - t; if (con > D * 9 || con < -1.6) continue; const q = quang + con * V, p = cho(q); d.vat('vung', vungNuoc, d.P(p[0], p[1]), Math.PI / 2 - q / RR, 1); }
    const cao4 = Math.sin(Math.min(1, nhayT) * Math.PI) * H1 * 0.3, len = Math.max(0, vung), lui = Math.max(0, -vung), tay = (g: number): [number, number] => [g * (b / H1) * 53, lerp(lerp(-40, -66, len), -46, lui * 0.5) + ngoi * 16];
    for (let k = 0; k < n; k++) { // ngón tay hai bạn cạnh nhau chạm nhau, bạn ngoài cùng vung tay một mình
      const p = cho(quang, -(k - (n - 1) / 2) * b), look = NGUOI[[3, 1, 0, 2, 4][k]].look, T: [[number, number], [number, number]] = [k ? tay(-1) : [-20, -40 - len * 20 + ngoi * 14], k < n - 1 ? tay(1) : [20, -40 - len * 20 + ngoi * 14]], mood = vui > 0 || cuoi > 0 ? 'cuoi' : 'vui', h = H1 * (k === 2 ? 1.05 : 0.97), o = { yaw, id: `b${k}`, cao: cao4 * (1 - Math.abs(k - 2) * 0.08) };
      if (di && ngoi < 0.08 && cao4 < 2) d.kid(p[0], p[1], h, look, { view: 'front', stride: 0, running: true, arm: 0, mood, noi: t > 0 }, { ...o, dang: { chay: (quang / 1.02 + (k % 2) * 0.5) * TAU, toc: 1.25, tay: T, nga: vung * 0.05 } });
      else d.deo(p[0], p[1], h, look, { nhun: ngoi, nga: vung * 0.07, tay: T, chan: cao4 > 2 ? [[-9, -9], [9, -2]] : [[-7, -3], [7, -3]], mood, noi: !over && t > 0 }, o);
      if (uot > 1.1) for (let i = 0; i < 3; i++) d.k.tron.them(d.P(p[0], p[1])[0], 0.1, d.P(p[0], p[1])[2], (Math.random() - 0.5) * 3, 2 + Math.random() * 1.6, (Math.random() - 0.5) * 3, 0.06, '#8ecbe6', 0.6);
    }
  };
  return {
    san: { kieu: 'mat', nen: 'co', lang: 'nha', nghieng: 17, met: M, rong: () => { const r = 7.4 * M(); return [s.w / 2 - r, Y() - r, s.w / 2 + r, Y() + r]; }, khung: () => { const r = 1.85 * M(); return [s.w / 2 - r, Y() - r * 0.3, s.w / 2 + r, Y() + r * 0.3]; }, cao: 1.45, sat: 1, theo: 1, le: [0.4, 0.19], quay: () => Math.PI / 2 - quang / RR,
      vach: (c) => { c.strokeStyle = '#cfa06b'; c.lineWidth = 3.6 * M(); c.beginPath(); c.arc(s.w / 2, 0 + Y(), RR * M(), 0, TAU); c.stroke(); c.strokeStyle = 'rgba(160,112,66,.35)'; c.lineWidth = 0.12 * M(); for (const q of [-0.9, 0.9]) { c.beginPath(); c.arc(s.w / 2, Y(), (RR + q) * M(), 0, TAU); c.stroke(); } }, ve: ve3 },
    nhieuTay: true,
    paint(c, w, h) {
      sky(c, w, h * 0.5, [[0, '#8ed0ea'], [1, '#fdeec4']]); cloud(c, w * 0.2, h * 0.13, w * 0.24); cloud(c, w * 0.82, h * 0.1, w * 0.2); hills(c, w, h * 0.47, h * 0.09, '#8fb98a', seeded(5)); paddies(c, w, h * 0.46, h, seeded(8));
      house(c, w * 0.2, h * 0.5, w * 0.3); areca(c, w * 0.38, h * 0.5, h * 0.16, 0.1); banana(c, w * 0.04, h * 0.52, h * 0.1); bamboo(c, w * 0.88, h * 0.52, w * 0.24, h * 0.17, seeded(6));
      c.fillStyle = '#d9a86a'; c.beginPath(); c.moveTo(w * 0.42, h * 0.49); c.lineTo(w * 0.58, h * 0.49); c.lineTo(w * 1.2, h); c.lineTo(-w * 0.2, h); c.fill(); c.strokeStyle = 'rgba(90,56,20,.35)'; c.lineWidth = 3; c.stroke();
    },
    frame(dt, c) {
      step(dt); const { w, h } = s, y = Y(), H1 = H(), n = 5, d = Math.min(w * 0.19, H1 * 0.46);
      if (!s.ve3(c)) {
      for (let k = 0; k < 9; k++) { const z = (k / 9 + clock * (over ? 0 : 0.11)) % 1, q = z * z, yy = lerp(h * 0.5, h * 1.02, q), g = k % 2 ? 1 : -1, x = w / 2 + g * w * (0.05 + q * (0.42 + (k % 3) * 0.1)); c.fillStyle = k % 3 ? '#6f9a4a' : '#f4d35e'; c.beginPath(); c.ellipse(x, yy, 3 + q * 15, 2 + q * 5, 0, 0, TAU); c.fill(); }
      for (const k of ds) if (k.loai === 4) { // vũng nước trôi lại gần, đúng nhịp nhảy thì tới chân
        const con = k.t - t, xa = D * 9; if (con > xa || con < -0.7) continue; const q = 1 - con / xa, z = Math.min(1.25, q * q), yy = lerp(h * 0.505, y, z), rx = lerp(w * 0.05, w * 0.47, z), ry = Math.max(2, rx * 0.17); if (yy > h) continue;
        c.fillStyle = '#7a5a34'; c.beginPath(); c.ellipse(w / 2, yy + ry * 0.12, rx * 1.05, ry * 1.12, 0, 0, TAU); c.fill(); c.fillStyle = '#6aa9c9'; c.beginPath(); c.ellipse(w / 2, yy, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1 + z * 2; for (const e of [0.35, 0.62]) { c.beginPath(); c.ellipse(w / 2 + rx * 0.1, yy, rx * e, ry * e, 0, 0.3 + clock % 1, 2.2 + clock % 1); c.stroke(); }
      }
      const cao4 = Math.sin(Math.min(1, nhayT) * Math.PI) * H1 * 0.3, len = Math.max(0, vung), lui = Math.max(0, -vung), tay = (g: number): [number, number] => [g * (d / H1) * 50, lerp(lerp(-40, -66, len), -46, lui * 0.5) + ngoi * 16]; const nh = 1 - clamp(Math.abs(t < 0 ? 1 : 0), 0, 1);
      for (let k = 0; k < n; k++) { const x = w / 2 + (k - (n - 1) / 2) * d, p = NGUOI[[3, 1, 0, 2, 4][k]], b = Math.sin(clock * (Math.PI / D0) + k * 0.4) * 5 * nh; shade(c, x, y, H1 * 0.15 * (1 - cao4 / H1)); if (uot > 0) { c.fillStyle = 'rgba(111,180,216,.85)'; for (let i = 0; i < 3; i++) { const q = (1.2 - uot) * 1.4, a = -Math.PI / 2 + (i - 1) * 0.7; c.beginPath(); c.arc(x + Math.cos(a) * q * 34, y - 10 + Math.sin(a) * q * 44 + q * q * 40, 4, 0, TAU); c.fill(); } }
        deo(c, x, y - cao4 * (1 - Math.abs(k - 2) * 0.08), H1 * (k === 2 ? 1.05 : 0.97), p.look, { nhun: ngoi, nga: vung * 0.07, tay: [k ? tay(-1) : [-20, -40 - len * 20 + ngoi * 14], k < n - 1 ? tay(1) : [20, -40 - len * 20 + ngoi * 14]], chan: cao4 > 2 ? [[-9, -9], [9, -2]] : [[-7, -3 - Math.max(0, b) * (1 - ngoi)], [7, -3 - Math.max(0, -b) * (1 - ngoi)]], mood: vui > 0 || cuoi > 0 ? 'cuoi' : 'vui', noi: !over && t > 0 }); } }
      s.tren(c, () => dai(c)); const bh = s.h - 14 - nutY(); const sapNhay = ds.some((k) => k.loai === 4 && !k.xong && k.t - t < D * 2 && k.t - t > -W); nutTo(c, 10, nutY(), w * 0.42 - 14, bh, 'Vung tay', '#1f6f66', lun[0], 21); nutTo(c, w * 0.42 + 2, nutY(), w * 0.29 - 8, bh, 'Nhảy', sapNhay ? '#2f8fd0' : '#2f6fa4', lun[2], 22); nutTo(c, w * 0.71, nutY(), w * 0.29 - 10, bh, 'Ngồi', '#c23a24', lun[1], 22);
      if (t < 0 && !over) s.tren(c, () => chuVien(c, t < -0.8 ? 'Nắm tay nhau nào' : 'Đi!', w / 2, h * 0.47, 28));
      if (!over) s.prompt(s.fresh && vong < 2 && t < D * 14 ? 'Ô vàng: vung tay. Ô đỏ: ngồi thụp' : soNhay < 2 && ds.some((k) => k.loai === 4 && !k.xong && k.t - t < D * 7 && k.t > t) ? 'Có vũng nước! Tới ô xanh thì chạm Nhảy' : '');
    },
    down(x, y) { bam(y > nutY() - 24 && x > s.w * 0.42 ? (x > s.w * 0.705 ? 2 : 3) : 1); },
    space(d) { if (d) bam(1); },
    phim(_x, y) { if (y > 0) bam(2); else if (y < 0) bam(3); },
    phu(_k, d) { if (d) bam(3); },
    chamMan: true, tam: () => (s.san ? cho(quang) : [s.w / 2, Y() - H() * 0.5]),
    soi: () => { const k = ds.find((q) => q.loai && !q.xong && t - q.t < W); return { k: k ? { con: k.t - t, loai: k.loai, id: k } : null, D, y: nutY() + 30, over }; },
  };
}

export const info: Info = {
  id: 'dung-dang', stats: ['nhịp'], lives: 5, lead: 'Dung dăng dung dẻ, tớ vung đúng', unit: 'nhịp', nguoi: [1, 2, 3, 4], luotGiay: 60,
  goals: [36, 50, 66, 84], thu: 14, goalText: (g, l) => `Đúng ${g} nhịp${['', ', có câu lừa "chưa!"', ', hát nhanh, hay lừa', ', hát rất nhanh, lừa liên tục'][l]}`,
  titles: ['Vừa đi vừa cười', 'Vung tay đều ghê', 'Nhịp chân cả xóm', 'Ngồi thụp như chớp', 'Trưởng đoàn dung dăng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
