// Bắc kim thang: nghe các bạn trong bài hát gõ trống, thổi kèn rồi nhắc lại đúng thứ tự.
import { trongTay } from '../art/vat-that.ts';
import { chanChay, not, phat, sfx } from '../audio.ts';
import { gioEch, kenLoa, moGo, trongCai } from './san/do.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuThuong, chuVien, gay } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { THAT, tayO } from '../art/nguoi-that.ts';
import { drum, shade } from '../art/props.ts';
import { bambooBridge, hills, lotus } from '../art/que.ts';
import { banana, cloud, house, seeded, sky } from '../art/scenery.ts';
import { KIM_THANG, hatChu } from '../engine/dong-dao.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp } from '../engine/util.ts';

const VAI = [{ ten: 'Le le', viec: 'đánh trống', mau: '#d9742c' }, { ten: 'Bìm bịp', viec: 'thổi kèn', mau: '#7a4a9b' }, { ten: 'Bán dầu', viec: 'gõ mõ', mau: '#1f8f8a' }, { ten: 'Bán ếch', viec: 'gọi ếch', mau: '#5d9a3c' }];
const DAU: KidLook = { shirt: '#2c6f78', shorts: '#2b2f45', skin: '#c98a58', hat: 'non' }, ECH: KidLook = { shirt: '#6b4a32', shorts: '#33506b', skin: '#dba574', hat: 'khan' };

/** Con chim đứng cầm nhạc cụ. */
function chim(c: Ctx, x: number, y: number, h: number, bim: boolean, k: number, t: number) {
  { // con thật: le le gõ trống bằng mỏ, bìm bịp ngậm kèn, thổi thì ngửa cổ
    const nhun = k * h * 0.09, bx = bim ? x + h * 0.14 : x - h * 0.12; if (THAT.v?.thu(c, bx, y - nhun, h * (bim ? 0.72 : 0.78), bim ? -1 : 1, bim ? { ten: 'se', mau: '#7a2f16', mieng: k, viec: 'dung', ngang: 0.35 } : { ten: 'vit', mau: '#9a6a3c', mieng: k, viec: 'dung', ngang: 0.3 })) {
      if (bim) { const m = h / 100; c.save(); c.translate(x - h * 0.17, y - h * 0.5 - nhun); c.scale(-m, m); c.rotate(-0.2 - k * 0.35); c.lineJoin = 'round'; const g = c.createLinearGradient(0, -8, 0, 10); g.addColorStop(0, '#ffe88a'); g.addColorStop(1, '#c98a1c'); c.fillStyle = g; c.strokeStyle = '#7a5210'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -2.4); c.lineTo(20, -4); c.quadraticCurveTo(30, -6, 35, -14); c.lineTo(35, 13); c.quadraticCurveTo(30, 6, 20, 4); c.lineTo(0, 2.4); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      else drum(c, x + h * 0.36, y - h * 0.02, h * 0.36, k); return;
    }
  }
  const s = h / 100, than = bim ? '#a5512a' : '#b98a5a', canh = bim ? '#7a3418' : '#8a5f38'; shade(c, x, y, h * 0.22); c.save(); c.translate(x, y - k * h * 0.09); c.scale(bim ? -s : s, s); // bìm bịp quay kèn vào giữa sân
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); for (const g of [-8, 8]) { c.moveTo(g, -18); c.lineTo(g, -3); c.moveTo(g - 6, 0); c.lineTo(g, -3); c.lineTo(g + 6, 0); } c.stroke();
  c.fillStyle = canh; c.beginPath(); c.moveTo(-18, -34); c.quadraticCurveTo(-46, -30, bim ? -58 : -40, bim ? -12 : -24); c.quadraticCurveTo(-36, -16, -12, -20); c.fill(); c.stroke();
  c.fillStyle = than; c.beginPath(); c.ellipse(0, -36, 24, 24, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = bim ? '#f3dcc0' : '#f0dfbf'; c.beginPath(); c.ellipse(5, -30, 13, 15, 0, 0, TAU); c.fill();
  c.save(); c.translate(4, -62); c.rotate(-k * 0.25 + Math.sin(t * 2) * 0.03); c.fillStyle = bim ? '#2b2430' : '#6b4a2c'; c.beginPath(); c.arc(0, -8, 17, 0, TAU); c.fill(); c.stroke(); c.fillStyle = bim ? '#4a4048' : '#e0a23c'; c.beginPath(); if (bim) { c.moveTo(14, -14); c.quadraticCurveTo(30, -10, 26, 2); c.lineTo(13, -3); } else { c.moveTo(13, -12); c.lineTo(34, -8 - k * 3); c.quadraticCurveTo(36, -3, 30, -2 + k * 3); c.lineTo(12, -1); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = bim ? '#e8402a' : '#fff'; c.beginPath(); c.arc(6, -12, 5, 0, TAU); c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(7.4, -12, 2.4, 0, TAU); c.fill(); c.restore();
  c.lineWidth = 3;
  if (bim) { c.save(); c.translate(28, -56); c.rotate(-0.25 - k * 0.3); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, -3); c.lineTo(28, -5); c.quadraticCurveTo(40, -8, 46, -18); c.lineTo(46, 16); c.quadraticCurveTo(40, 7, 28, 5); c.lineTo(0, 3); c.closePath(); c.fill(); c.stroke(); c.restore(); c.fillStyle = canh; c.beginPath(); c.ellipse(20, -44, 15, 7, -0.6, 0, TAU); c.fill(); c.stroke(); }
  c.restore(); if (!bim) { drum(c, x + h * 0.36, y - h * 0.02, h * 0.36, k); c.save(); c.translate(x + h * 0.16, y - h * 0.4); c.rotate(0.5 - k * 0.8); c.fillStyle = canh; c.strokeStyle = INK; c.lineWidth = 3 * s; c.beginPath(); c.ellipse(h * 0.08, 0, h * 0.16, h * 0.07, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
}

export function create(s: Stage): Game {
  const l = s.level, nhe = s.nhuong, dich = Number.isFinite(s.goal), cho0 = [0.62, 0.52, 0.44, 0.4][l], doi = l >= 2;
  let clock = 0, pha: 'mo' | 'nghe' | 'nhac' | 'xong' = 'mo', t = 1.2, bai: number[] = [], i = 0, mang = 3, diem = 0, cau = 0, over = false, han = 9, vui = 0, sai = -1, dao = 0; const k = [0, 0, 0, 0];
  /** Bạn nào đang đứng ở chỗ nào; ở mức cao các bạn đổi chỗ sau mỗi câu. */
  const cho = [0, 1, 2, 3], cu = [0, 1, 2, 3];
  const viTri = (o: number) => s.san ? { x: (o % 2 ? 1 : -1) * (s.h > s.w ? 0.92 : 1.75), y: o < 2 ? -1.05 : s.h > s.w ? 1.05 : 0.8 } : ({ x: s.w * (o % 2 ? 0.74 : 0.26), y: s.h * (o < 2 ? 0.585 : 0.86) }), H = () => Math.min(s.h * 0.185, s.w * 0.36, 150), giua = (): [number, number] => (s.san ? [0, -0.6] : [s.w / 2, s.h * 0.36]);
  const choCua = (v: number) => { const a = viTri(cu[v]), b = viTri(cho[v]), u = clamp(1 - dao, 0, 1), e = u * u * (3 - 2 * u); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - (s.san ? 0 : Math.sin(e * Math.PI) * s.h * 0.02) }; };
  const keu = (v: number, to = 1) => { k[v] = 1; if (v === 0) { phat('trong', { to: 0.8 * to }); not('tranh', 62, { to: 0.4 }); } else if (v === 1) not('ken', 57, { to: 0.75 * to, dai: 0.6 }); else if (v === 2) { phat('mo', { to: 0.95 * to }); not('tranh', 69, { to: 0.4 }); } else { phat('ech', { to: 0.9 * to, dai: 0.7 }); not('tranh', 73, { to: 0.4 }); } };
  const soan = () => { // câu mới dài thêm một tiếng; mức cao thì soạn mới hẳn
    const n = Math.max(2, [2, 3, 3, 4][l] + Math.floor(cau / [2, 1.4, 1.4, 1.55][l]) - nhe); if (!doi && bai.length) while (bai.length < n) bai.push(Math.floor(Math.random() * 4)); else { bai = []; while (bai.length < n) { const v = Math.floor(Math.random() * 4); if (bai.length < 2 || bai[bai.length - 1] !== v || bai[bai.length - 2] !== v) bai.push(v); } }
    pha = 'nghe'; i = 0; t = 0.7;
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); dao = Math.max(0, dao - dt * 1.8); for (let v = 0; v < 4; v++) k[v] = Math.max(0, k[v] - dt * 3.4); if (over) return;
    if (pha === 'nhac') { if ((han -= dt) <= 0) hong('Chậm mất rồi!'); return; }
    if ((t -= dt) > 0) return;
    if (pha === 'mo' || pha === 'xong') { soan(); return; }
    if (i < bai.length) { keu(bai[i]); i++; t = cho0 * (i === bai.length ? 1.15 : 1) * (1 - Math.min(0.2, cau * 0.02)); } else { pha = 'nhac'; i = 0; han = 6; phat('chum', { to: 0.35 }); }
  };
  const nghi = (lau: number) => { pha = 'xong'; t = lau; if (doi && Math.random() < (l === 3 ? 0.9 : 0.6)) { cho.forEach((v, j) => (cu[j] = v)); const a = Math.floor(Math.random() * 4), b = (a + 1 + Math.floor(Math.random() * 3)) % 4;[cho[a], cho[b]] = [cho[b], cho[a]]; if (l === 3) { const d = (b + 1 + Math.floor(Math.random() * 3)) % 4;[cho[d], cho[b]] = [cho[b], cho[d]]; } dao = 1; t += 0.5; phat('ne', { to: 0.3 }); } };
  const hong = (loi: string) => { mang--; s.lives(mang); sfx.wrong(); phat('coi', { to: 0.6 }); s.float(loi, ...giua(), '#ffb0a0', 28, 1.1); if (mang <= 0) { over = true; s.finish(diem, 'câu nhạc nhớ đúng', 1.2, !dich || diem >= s.goal); return; } if (!doi) { pha = 'xong'; t = 1.3; bai = bai.slice(0, Math.max(2, bai.length - 1)); } else nghi(1.3); };
  const xongCau = () => { diem++; cau++; vui = 1.2; s.stat(0, diem); sfx.right(); s.float(['Đúng rồi!', 'Nhớ giỏi ghê!', 'Hay quá!', 'Tai thính thật!'][diem % 4], ...giua(), '#ffd23f', 28, 0.9); KIM_THANG[(diem - 1) % KIM_THANG.length].replace(',', '').split(' ').slice(0, 6).forEach((chu, j) => hatChu(chu, 'tranh', { to: 0.32, tre: 0.35 + j * 0.17 })); if (diem >= s.goal) { over = true; return; } nghi(1.75); };
  const cham = (v: number) => { if (pha !== 'nhac' || over) { if (pha === 'nghe') s.float('Nghe hết đã nhé', ...giua(), '#fff', 20, 0.6); return; } keu(v, 0.9); han = 5; if (v !== bai[i]) { sai = bai[i]; return hong(`Phải là ${VAI[sai].ten}!`); } if (++i >= bai.length) xongCau(); };
  // ---------- Sân 3D: bốn bạn đứng bốn góc, thước tính bằng mét ----------
  const buocChan = chanChay(0.3, 0.26);
  const ve3 = (d: San3D, _c: Ctx, dt: number) => {
    if (dao > 0) buocChan(dt, true);
    for (let o = 0; o < 4; o++) { const q = viTri(o); d.vong(d.P(q.x, q.y), 0.62, '#fffdf6', 0.62, 0.34); d.vong(d.P(q.x, q.y), 0.64, '#c98f4a', 0.04, 0.8); }
    for (let v = 0; v < 4; v++) {
      const p = choCua(v), kk = k[v], P = d.P(p.x, p.y), di = dao > 0.02 && cho[v] !== cu[v], yaw = Math.atan2(-p.x * 0.4, 1), sy = Math.sin(yaw), cy = Math.cos(yaw), o = (x: number, y: number, z: number): V3 => [P[0] + x * cy + z * sy, y, P[2] - x * sy + z * cy];
      if (kk > 0.04) { d.vong(P, 0.78, VAI[v].mau, 0.78, kk * 0.9, 0.04); for (let j = 0; j < 3; j++) d.chu('♪', o((j - 1) * 0.36, 1.35 + (1 - kk) * 0.6 + (j % 2) * 0.14, 0), 24, '#ffd23f'); }
      if (v < 2) {
        const nay = kk * 0.1 + (di ? Math.abs(Math.sin(clock * 12)) * 0.1 : 0); d.thu(p.x, p.y, v ? 0.78 : 0.86, v ? -1 : 1, { ten: v ? 'se' : 'vit', mau: v ? '#7a2f16' : '#9a6a3c', mieng: kk, viec: di ? 'di' : 'dung', an: false }, { yaw: di ? undefined : yaw + (v ? 0.55 : -0.5), cao: nay, id: `c${v}` });
        if (v) { const g = yaw + 0.55; d.vat('ken', kenLoa, [P[0] + Math.sin(g) * 0.3, 0.6 + nay + kk * 0.06, P[2] + Math.cos(g) * 0.3], [-0.15 - kk * 0.4, g, 0], 1 + kk * 0.12); } else { const q = o(0.5, 0, 0.3); d.vat('trong', trongCai, q, yaw - 1.1, 0.42 + kk * 0.03); }
      } else {
        const mood = vui > 0 ? 'cuoi' : 'vui', L = v === 2 ? DAU : ECH, id = `b${v}`, n = di ? d.kid(p.x, p.y, 1.28, L, { view: 'front', stride: clock * 14, running: true, arm: 0, siet: true, mood }, { id, dang: { tay: [[-16, -48], [16, -48]] } }) : d.deo(p.x, p.y, 1.28, L, { nhun: kk * 0.2, tay: v === 2 ? [[-13, -50], [15, -56 + kk * 12]] : [[-19, -56 - kk * 26], [18, -38]], siet: true, mood }, { id, yaw });
        if (!n) continue; const a = n.tay(0), b = n.tay(1);
        if (v === 2) { const m: V3 = [a[0] + sy * 0.05, a[1] - 0.02 - kk * 0.02, a[2] + cy * 0.05]; d.vat('mo', moGo, m, yaw, 1); d.gay([b[0], b[1], b[2]], [lerp(b[0], m[0], 0.62), lerp(b[1] + 0.16 * (1 - kk), m[1] + 0.12, 0.7), lerp(b[2], m[2], 0.62)], 0.014, '#d9b061'); d.qua([lerp(b[0], m[0], 0.62), lerp(b[1] + 0.16 * (1 - kk), m[1] + 0.12, 0.7), lerp(b[2], m[2], 0.62)], 0.032, '#7a4320'); }
        else { const g: V3 = [b[0], Math.max(0, b[1] - 0.44), b[2]]; d.vat('gio', gioEch, g, yaw, 1); d.gay([g[0] - 0.1, g[1] + 0.27, g[2]], b, 0.009, '#8a5f27'); d.gay([g[0] + 0.1, g[1] + 0.27, g[2]], b, 0.009, '#8a5f27'); d.thu(g[0], g[2], 0.24, -1, { ten: 'ech', viec: 'dung', mieng: kk, an: false }, { cao: g[1] + 0.25 + kk * 0.16, yaw, id: 'e' }); }
      }
      d.chu(VAI[v].ten, o(0, v < 2 ? 1.02 : 1.42, 0), 16, '#fffdf6');
    }
    for (let j = 0; j < 5; j++) d.tu((j - 2) * 1.15, -2.7 - (j % 2) * 0.3, 1.2 + (j % 3) * 0.06, NGUOI[4 + ((j * 3 + 2) % 10)].look, vui > 0 ? 'reo' : j % 2 ? 'votay' : 'vay', { id: `x${j}`, yaw: -(j - 2) * 0.12, noi: vui > 0, net: 'cuoi2' });
  };
  return {
    san: { kieu: 'mat', nen: 'co', lang: 'song', nghieng: s.h > s.w ? 32 : 24, met: () => 1, khung: () => (s.h > s.w ? [-1.55, -1.5, 1.55, 1.5] : [-2.4, -1.4, 2.4, 1.2]), rong: () => [-3.2, -2.8, 3.2, 2.8], cao: 1.45, sat: s.h > s.w ? 0.86 : 0.95, theo: 0, le: s.h > s.w ? [0.33, 0.1] : [0.36, 0.06], ve: ve3 },
    paint(c, w, h) {
      sky(c, w, h * 0.4, [[0, '#8fd3ea'], [1, '#f7efc8']]); cloud(c, w * 0.22, h * 0.15, w * 0.24); cloud(c, w * 0.8, h * 0.13, w * 0.2); hills(c, w, h * 0.36, h * 0.05, '#7fb07a', seeded(2)); house(c, w * 0.78, h * 0.385, w * 0.32); banana(c, w * 0.1, h * 0.4, h * 0.13); banana(c, w * 0.5, h * 0.385, h * 0.09);
      c.fillStyle = '#8fbf5a'; c.fillRect(0, h * 0.375, w, h); c.fillStyle = '#7ab0a8'; c.beginPath(); c.moveTo(0, h * 0.625); c.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.63); c.lineTo(w, h * 0.7); c.quadraticCurveTo(w * 0.5, h * 0.67, 0, h * 0.7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(w * (0.03 + j * 0.15), h * 0.655); c.lineTo(w * (0.09 + j * 0.15), h * 0.655); c.stroke(); }
      bambooBridge(c, w * 0.36, w * 0.64, h * 0.625, h * 0.05, 5); lotus(c, w * 0.12, h * 0.665, h * 0.022); lotus(c, w * 0.88, h * 0.67, h * 0.02);
    },
    frame(dt, c) {
      step(dt); const { w, h } = s; if (!s.ve3(c)) {
      for (const o of [0, 1, 2, 3]) { const p = viTri(o); c.fillStyle = 'rgba(255,253,246,.4)'; c.beginPath(); c.ellipse(p.x, p.y, w * 0.2, h * 0.03, 0, 0, TAU); c.fill(); }
      [0, 1, 2, 3].sort((a, b) => choCua(a).y - choCua(b).y).forEach((v) => {
        const p = choCua(v), hh = H() * (1 + k[v] * 0.07); if (k[v] > 0.05) { c.globalAlpha = k[v]; c.fillStyle = VAI[v].mau; c.beginPath(); c.ellipse(p.x, p.y - hh * 0.4, w * 0.215, hh * 0.66, 0, 0, TAU); c.fill(); c.globalAlpha = 1; for (let j = 0; j < 3; j++) { const z = 1 - k[v]; chuVien(c, '♪', p.x + (j - 1) * 34, p.y - hh * (1.05 + z * 0.35) - (j % 2) * 10, 20, '#fffdf6'); } }
        if (v < 2) chim(c, p.x - (v ? 6 : 12), p.y, hh, v === 1, k[v], clock + v);
        else { deo(c, p.x, p.y, hh, v === 2 ? DAU : ECH, { nhun: k[v] * 0.15, tay: v === 2 ? [[-17, -40], [14, -48 + k[v] * 9]] : [[-22, -50 - k[v] * 14], [18, -34]], siet: true, mood: vui > 0 ? 'cuoi' : 'vui' }); const m = hh / 100, t0 = tayO(p.x, p.y, hh, 0), t1 = tayO(p.x, p.y, hh, 1);
          if (v === 2) { // một tay giữ cái mõ gỗ, tay kia cầm dùi
            const x0 = t0[0] - 3 * m, y0 = t0[1] + 9 * m, g = c.createRadialGradient(x0 - 4 * m, y0 - 5 * m, m, x0, y0, 14 * m); g.addColorStop(0, '#d98f55'); g.addColorStop(0.5, '#9c5426'); g.addColorStop(1, '#4b2410'); c.strokeStyle = '#6b3516'; c.lineWidth = 2 * m; c.beginPath(); c.arc(t0[0], t0[1] + m, 2.6 * m, 0, TAU); c.stroke(); c.fillStyle = g; c.beginPath(); c.ellipse(x0, y0 + 2 * m, 13 * m, 10 * m, 0, 0, TAU); c.fill(); c.fillStyle = '#1f0f07'; c.beginPath(); c.roundRect(x0 - 10 * m, y0 + 4.4 * m, 19 * m, 2.6 * m, 1.3 * m); c.arc(x0 - 9 * m, y0 + 5.7 * m, 2.2 * m, 0, TAU); c.fill();
            const a = -2.75 - k[v] * 0.5; trongTay(c, [t1], 2.6 * m, () => gay(c, t1[0] - Math.cos(a) * 5 * m, t1[1] - Math.sin(a) * 5 * m, t1[0] + Math.cos(a) * 21 * m, t1[1] + Math.sin(a) * 21 * m, 2.6 * m)); c.fillStyle = '#7a4320'; c.beginPath(); c.arc(t1[0] + Math.cos(a) * 21 * m, t1[1] + Math.sin(a) * 21 * m, 2.8 * m, 0, TAU); c.fill();
          }
          else { // giỏ tre đựng ếch xách trên tay
            const gx = p.x + 25 * m, y1 = p.y - 25 * m, g = c.createLinearGradient(gx - 14 * m, 0, gx + 14 * m, 0); for (const [q, e] of [[0, '#7a5320'], [0.3, '#dcb671'], [0.65, '#b98a45'], [1, '#6b4517']] as const) g.addColorStop(q, e);
            c.strokeStyle = '#8a5f27'; c.lineWidth = 1.8 * m; c.beginPath(); c.moveTo(gx - 9 * m, y1 + m); c.quadraticCurveTo(t1[0] - 2 * m, t1[1] - m, t1[0], t1[1]); c.quadraticCurveTo(t1[0] + 2 * m, t1[1] - m, gx + 9 * m, y1 + m); c.stroke();
            const than = () => { c.beginPath(); c.moveTo(gx - 10 * m, y1); c.bezierCurveTo(gx - 19 * m, p.y - 15 * m, gx - 16 * m, p.y, gx - 9 * m, p.y); c.lineTo(gx + 9 * m, p.y); c.bezierCurveTo(gx + 16 * m, p.y, gx + 19 * m, p.y - 15 * m, gx + 10 * m, y1); c.closePath(); }; c.save(); than(); c.fillStyle = g; c.fill(); c.clip(); c.lineWidth = 0.9 * m; for (let j = 0; j < 8; j++) { c.strokeStyle = j % 2 ? 'rgba(70,42,12,.55)' : 'rgba(255,236,188,.4)'; c.beginPath(); c.moveTo(gx - 20 * m, y1 + j * 3.4 * m); c.quadraticCurveTo(gx, y1 + (j * 3.4 + 2.4) * m, gx + 20 * m, y1 + j * 3.4 * m); c.stroke(); } c.strokeStyle = 'rgba(70,42,12,.35)'; for (let j = -4; j <= 4; j++) { c.beginPath(); c.moveTo(gx + j * 2.4 * m, y1); c.quadraticCurveTo(gx + j * 4.6 * m, p.y - 14 * m, gx + j * 2.6 * m, p.y); c.stroke(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 2.4; const ny = k[v] * 14 * m; if (THAT.v?.thu(c, p.x + 25 * m, p.y - 23 * m - ny, 30 * m, -1, { ten: 'ech', viec: 'dung', mieng: k[v], ngang: 0.9 })) { chuVien(c, VAI[v].ten, p.x, p.y + h * 0.021, Math.min(18, w * 0.046), '#fffdf6'); return; } c.fillStyle = '#6fae3f'; c.beginPath(); c.ellipse(p.x + 25 * m, p.y - 31 * m - ny, 12 * m, 8 * m, 0, 0, TAU); c.fill(); c.stroke(); for (const g of [-6, 6]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x + (25 + g) * m, p.y - 38 * m - ny, 4 * m, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(p.x + (25 + g) * m, p.y - 38 * m - ny, 1.7 * m, 0, TAU); c.fill(); } } }
        chuVien(c, VAI[v].ten, p.x, p.y + h * 0.021, Math.min(18, w * 0.046), '#fffdf6');
      });
      }
      s.tren(c, () => { const n = bai.length, r = Math.min(9, (w * 0.7) / Math.max(6, n) / 2.6); if (pha !== 'mo') for (let j = 0; j < n; j++) { const co = pha === 'xong' ? !over && false : j < i; c.fillStyle = co ? VAI[bai[j]].mau : '#fdf3dc'; if (pha === 'nghe' && l > 1) c.fillStyle = j < i ? '#ffd23f' : '#fdf3dc'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(w / 2 + (j - (n - 1) / 2) * r * 2.9, h * 0.285, r, 0, TAU); c.fill(); c.stroke(); }
      chuVien(c, pha === 'nghe' ? 'Lắng nghe…' : pha === 'nhac' ? 'Đến lượt bạn!' : pha === 'mo' ? 'Chuẩn bị' : dao > 0 ? 'Đổi chỗ nào!' : '', w / 2, h * 0.24, 24, pha === 'nhac' ? '#ffd23f' : '#fffdf6'); if (pha === 'nhac' && han < 3) chuThuong(c, `còn ${Math.ceil(han)}`, w / 2, h * 0.315, 15, INK); });
      if (!over) s.prompt(s.fresh && cau < 1 ? (pha === 'nhac' ? 'Chạm lại các bạn theo đúng thứ tự' : 'Nhớ xem bạn nào kêu trước, bạn nào kêu sau') : '');
    },
    down(x, y) { if (s.san) { const q = s.man(x, y); let g = -1, d0 = Math.min(s.w, s.h) * 0.24; for (let v = 0; v < 4; v++) { const p = choCua(v), r = s.raMan(p.x, p.y, 0.6), d = Math.hypot(q[0] - r[0], (q[1] - r[1]) * 0.85); if (d < d0) { d0 = d; g = v; } } if (g < 0) return false; cham(g); return; } let g = -1, d0 = s.w * 0.3; for (let v = 0; v < 4; v++) { const p = choCua(v), d = Math.hypot(x - p.x, (y - p.y + H() * 0.45) * 0.8); if (d < d0) { d0 = d; g = v; } } if (g >= 0) cham(g); },
    tam: () => (s.san ? [0, 0] : [s.w / 2, s.h * 0.62]), soi: () => ({ pha, bai, i, cho: [0, 1, 2, 3].map((v) => choCua(v)), H: H(), over }),
  };
}

export const info: Info = {
  id: 'bac-kim-thang', stats: ['câu'], lives: 3, lead: 'Bắc kim thang, tớ nhớ được', unit: 'câu nhạc', nguoi: [1, 2, 3, 4], luotGiay: 90,
  goals: [5, 7, 8, 9], thu: 2, goalText: (g, l) => `Nhắc đúng ${g} câu nhạc${['', ', câu dài dần', ', mỗi câu một khác, các bạn đổi chỗ', ', câu dài, đổi chỗ liên tục'][l]}`,
  titles: ['Bìm bịp hát lộn bài', 'Tai thính ghê', 'Nhớ như in', 'Nhạc trưởng xóm vườn', 'Trùm đồng dao'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
