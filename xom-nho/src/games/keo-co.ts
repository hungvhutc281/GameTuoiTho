// Kéo co: nghe trống hô "dô ta", chạm đúng nhịp để kéo; đội bạn giật mạnh thì giữ tay để ghì.
import { tayXoay } from '../art/nguoi-that.ts';
import { thung, trongTay } from '../art/vat-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, FRIENDS, HOA, INK, TEO, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { deo } from '../art/nguoi-deo.ts';
import { drum, paintCourt, shade } from '../art/props.ts';
import { bunting } from '../art/que.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { noDo, trongCai } from './san/do.ts';
import { TAU, clamp, rand } from '../engine/util.ts';

/** `keo`: sức kéo mỗi nhịp của đội bạn. `dep`, `duoc`: lệch bao nhiêu giây thì vẫn tính là đúng nhịp, tạm được. */
const DOI = [
  { ten: 'đội Xóm Trên', keo: 0.04, dep: 0.15, duoc: 0.3, nhip: 1.05, giat: 0.2 },
  { ten: 'đội Bến Đò', keo: 0.122, dep: 0.11, duoc: 0.22, nhip: 0.9, giat: 0.3 },
  { ten: 'đội Lò Gạch', keo: 0.163, dep: 0.085, duoc: 0.17, nhip: 0.78, giat: 0.4 },
  { ten: 'đội Lò Vật', keo: 0.176, dep: 0.066, duoc: 0.125, nhip: 0.68, giat: 0.5 },
];
const TA: KidLook[] = [HOA, BI, TEO], BAN: KidLook[] = [FRIENDS[1], FRIENDS[3], FRIENDS[5]];

export function create(s: Stage): Game {
  const d = DOI[s.level] ?? DOI[1], can = s.practice ? 1 : 2;
  /** Hai bên cùng kéo trên một máy: nửa trái và nửa phải màn hình. Bốn người thì mỗi bên phải đủ hai tay mỗi nhịp. */
  const hai = s.nguoi > 1, tayMoi = s.nguoi === 4 ? 2 : 1, traiDoi = hai ? [BI, TEO, FRIENDS[4]] : TA, phaiDoi = hai ? [HOA, FRIENDS[2], FRIENDS[6]] : BAN;
  const cham2 = { 1: { k: -1, so: 0, dung: 0, mo: 0 }, [-1]: { k: -1, so: 0, dung: 0, mo: 0 } } as Record<1 | -1, { k: number; so: number; dung: number; mo: number }>;
  const mauTa = hai ? NGUOI[0].mau : '#c23a24', mauBan = hai ? NGUOI[1].mau : '#2f57a4';
  const ghiBang = () => { if (hai) s.bang([0, 1].map((i) => ({ ten: s.nguoi === 4 ? `${NGUOI[i].ten}, ${NGUOI[i + 2].ten}` : NGUOI[i].ten, mau: NGUOI[i].mau, diem: i ? ban : ta })), -1); };
  let pos = 0, hien = 0, v = 0; // pos: 1 là ta thắng keo, -1 là thua
  let ta = 0, ban = 0, keo = 1, t = -1.6, nhip = 0, clock = 0, over = false, nghi = 0, dung = 0, tong = 0;
  let da = -1;               // nhịp gần nhất đã chạm, mỗi nhịp chỉ kéo một lần
  let giu = false, ghi = 0, cham = 0, giuDuoc = 0, sapGhi = 5, trong = 0, mo = 0;

  /** Mỗi keo đội bạn khỏe yếu một chút khác nhau; quá 40 giây thì bên nào đang kéo lệch hơn là thắng. */
  const HET = 40;
  let suc = rand(0.78, 1.22), lau = 0;

  /** Chân đạp đất, dây chão nghiến. */
  const ghiDat = (k: number) => { if (!phat('dap', { to: 0.35 + k * 0.4 })) sfx.slap(k * 0.6); phat('ket', { to: 0.14 + k * 0.12, cao: -3, tre: 0.05 }); };
  const keoMoi = () => { cham2[1].k = cham2[-1].k = -1; suc = rand(0.78, 1.22); lau = 0; pos = 0; v = 0; t = -1.6; nhip = 0; da = -1; ghi = 0; sapGhi = 5; keo++; s.float(`Keo ${keo}`, s.w / 2, s.h * 0.3, '#ffd23f', 36, 1.3); sfx.drum(1); };
  /** Lệch bao nhiêu giây so với nhịp trống gần nhất. */
  const lech = () => { const k = Math.round(t / d.nhip); return { k, o: t - k * d.nhip }; };

  const keoDay = () => {
    if (over || nghi > 0 || t < -d.nhip * 0.5) return;
    if (ghi > 0) return;
    const { k, o } = lech(), y = s.h * 0.62;
    if (k === da) return;
    da = k; tong++; mo = 1;
    if (Math.abs(o) < d.dep) { pos += 0.13; dung++; ghiDat(1); s.float('Dô ta!', s.w * 0.5, y, '#ffd23f', 30, 0.6); if (dung % 6 === 0) { pos += 0.08; sfx.reo(); s.float('Cả đội đều tay!', s.w / 2, s.h * 0.3, '#b9f07c', 24, 1); } }
    else if (Math.abs(o) < d.duoc) { pos += 0.075; dung = 0; ghiDat(0.55); s.float(o < 0 ? 'Hơi sớm' : 'Hơi muộn', s.w * 0.5, y, '#fff', 21, 0.5); }
    else { pos -= 0.03; dung = 0; sfx.miss(); s.float('Lệch nhịp!', s.w * 0.5, y, '#ffb0a0', 22, 0.6); }
    s.stat(1, dung);
  };

  /** Hai bên đấu nhau: cùng đúng nhịp thì bên nào sát tiếng trống hơn kéo được nhiều hơn. Keo kéo dài thì mỗi nhịp càng nặng. */
  const keoHai = (phe: 1 | -1) => {
    if (over || nghi > 0 || t < -d.nhip * 0.5) return;
    const { k, o } = lech(), q = cham2[phe], x = s.w * (0.5 - phe * 0.25), y = s.h * 0.66, luc = (phe / tayMoi) * (1 + lau / 22);
    if (q.k !== k) { q.k = k; q.so = 0; }
    if (q.so >= tayMoi) return;
    q.so++; q.mo = 1; mo = 1;
    if (Math.abs(o) < d.dep) { pos += 0.15 * luc * (1.3 - (0.6 * Math.abs(o)) / d.dep); q.dung++; ghiDat(1); s.float('Dô ta!', x, y, '#ffd23f', 26, 0.6); if (q.dung % (5 * tayMoi) === 0) { pos += 0.07 * phe; sfx.clap(); } }
    else if (Math.abs(o) < d.duoc) { pos += 0.075 * luc; q.dung = 0; ghiDat(0.55); s.float(o < 0 ? 'Hơi sớm' : 'Hơi muộn', x, y, '#fff', 19, 0.5); }
    else { pos -= 0.03 * luc; q.dung = 0; s.float('Lệch nhịp!', x, y, '#ffb0a0', 19, 0.6); }
  };

  const xong = (thang: boolean) => {
    if (thang) ta++; else ban++;
    if (hai) {
      const v = NGUOI[thang ? 0 : 1], w = NGUOI[thang ? 2 : 3]; ghiBang(); nghi = 2; sfx.drum(1); sfx.close(); sfx.clap(); sfx.reo(); s.shake(0.25); s.puff(s.w * (thang ? 0.7 : 0.3), s.h * 0.56, 12, 7);
      s.float(`${s.nguoi === 4 ? `${v.ten}, ${w.ten}` : v.ten} thắng keo này!`, s.w / 2, s.h * 0.3, '#ffd23f', 26, 1.7);
      if (ta >= can || ban >= can) { over = true; s.tongKet(Array.from({ length: s.nguoi }, (_, i) => (i % 2 ? ban : ta)), undefined, 1.8); }
      return;
    }
    s.stat(0, ta); nghi = 2; sfx.drum(1); if (thang) { sfx.close(); sfx.clap(); sfx.reo(); } else { sfx.miss(); phat('oa', { to: 0.6 }); }
    s.float(thang ? 'Thắng keo này!' : 'Thua keo này', s.w / 2, s.h * 0.3, thang ? '#ffd23f' : '#ffb0a0', 32, 1.7); s.shake(0.25);
    s.puff(s.w * (thang ? 0.7 : 0.3), s.h * 0.56, 12, 7);
    if (ta >= can || ban >= can) { over = true; s.finish(ta, `${ta} thắng, ${ban} thua trước ${d.ten}`, 1.8, ta >= can); }
  };

  const step = (dt: number) => {
    clock += dt; trong = Math.max(0, trong - dt * 5); mo = Math.max(0, mo - dt * 4); for (const p of [1, -1] as const) cham2[p].mo = Math.max(0, cham2[p].mo - dt * 4);
    hien += (pos - hien) * Math.min(1, dt * 9);
    if (over) return;
    if (nghi > 0) { if ((nghi -= dt) <= 0) keoMoi(); return; }
    const truoc = Math.floor(t / d.nhip); t += dt; lau += dt;
    if (lau > HET) { s.float('Hết giờ!', s.w / 2, s.h * 0.23, '#fff3c4', 22, 1); xong(pos === 0 && hai ? Math.random() < 0.5 : pos > 0); return; }
    if (Math.floor(t / d.nhip) !== truoc) { // tới nhịp trống
      nhip++; trong = 1; sfx.drum(ghi > 0 ? 0.5 : 1);
      if (t > 0 && ghi <= 0 && !hai) {
        v = (-d.keo * suc) / (d.nhip * 0.6);
        if (--sapGhi <= 0) { ghi = 2.1; cham = 0.55; giuDuoc = 0; sapGhi = 6 + Math.floor(Math.random() * 3); sfx.whoosh(); s.float(`${d.ten[0].toUpperCase()}${d.ten.slice(1)} giật mạnh!`, s.w / 2, s.h * 0.23, '#ffb0a0', 22, 1.2); }
      }
    }
    if (ghi > 0) { // có một thoáng để kịp đặt tay, rồi phải giữ chặt
      ghi -= dt;
      if (cham > 0) cham -= dt;
      else if (giu) { giuDuoc += dt; pos -= d.giat * 0.04 * dt; }
      else pos -= d.giat * dt;
      if (ghi <= 0) { t = -d.nhip * 0.9; da = -1; if (giuDuoc > 1.1) { pos += 0.1; sfx.clap(); s.float('Ghì chắc lắm!', s.w / 2, s.h * 0.62, '#b9f07c', 28, 1); } }
    } else if (v < 0) { pos += v * dt; v = Math.min(0, v + ((d.keo * suc) / (d.nhip * 0.6) / (d.nhip * 0.6)) * dt); }
    pos = clamp(pos, -1.05, 1.05);
    if (pos >= 1) xong(true); else if (pos <= -1) xong(false);
  };

  let nam: [number, number][] = []; // các nắm tay đang giữ dây
  const doi = (c: Ctx, looks: KidLook[], phe: 1 | -1, y: number, size: number) => {
    const { w } = s, nga = (0.14 + (mo * 0.1 + (ghi > 0 ? 0.12 : 0)) * (phe === 1 ? 1 : 0.6)) * -phe;
    looks.forEach((look, i) => {
      const x = w / 2 - phe * (w * 0.13 + i * w * 0.112) - hien * w * 0.13, run = Math.abs(pos - hien) > 0.02;
      shade(c, x, y, size * 0.26);
      c.save(); c.translate(x, y); c.rotate(nga);
      const b = run ? Math.sin(clock * 9 + i * 1.7) * 5 : 0, ri = 0.26 + mo * 0.12 + (ghi > 0 ? 0.16 : 0);
      deo(c, 0, 0, size, look, { quay: phe * 1.35, nhun: ri, chan: [[-15 + b, -3 - Math.max(0, b)], [13 + b, -3 - Math.max(0, -b)]], tay: phe === 1 ? [[12, -45], [23, -45]] : [[-23, -45], [-12, -45]], siet: true, mood: over || nghi > 0 ? ((phe === 1) === (pos > 0) ? 'cuoi' : 'lo') : ghi > 0 && phe === 1 && !giu ? 'lo' : 'vui' });
      c.restore(); for (const i of [0, 1] as const) nam.push(tayXoay(x, y, size, i, nga));
    });
  };

  // ---------- Sân 3D ----------
  const co3 = () => Math.min(s.h * 0.15, s.w * 0.27), dat = () => s.h * 0.54, lech3 = () => hien * co3() * 0.75, mat3 = (phe: 1 | -1) => (over || nghi > 0 ? ((phe === 1) === (pos > 0) ? 'cuoi' : 'lo') : ghi > 0 && phe === 1 && !giu ? 'lo' : 'vui');
  const ve3 = (d: San3D) => {
    const S = co3(), y = dat(), X = s.w / 2, nam: V3[] = [], run = Math.abs(pos - hien) > 0.02, vuiL = nghi > 0 || dung >= 4;
    for (const [k, col, r] of [[0, '#fffdf6', 0.09], [-0.75, mauTa, 0.07], [0.75, mauBan, 0.07]] as const) { const p = d.P(X + k * S, y); d.vet([p[0], 0, -0.75], [p[0], 0, 0.75], r, col); }
    for (const phe of [1, -1] as const) (phe === 1 ? traiDoi : phaiDoi).forEach((look, i) => {
      const x = X - phe * S * (0.54 + i * 0.52) - lech3(), b = run ? Math.sin(clock * 9 + i * 1.7) * 5 : 0, luc = ghi > 0 ? 0.13 : 0, k = d.deo(x, y, S, look, { quay: phe * 1.45, nhun: 0.26 + mo * 0.12 + (ghi > 0 ? 0.16 : 0), chan: [[-15 + b, -3 - Math.max(0, b)], [13 + b, -3 - Math.max(0, -b)]], tay: phe === 1 ? [[13, -46], [25, -46]] : [[-25, -46], [-13, -46]], siet: true, mood: mat3(phe) }, { id: `k${phe}${i}`, yaw: phe * 1.3, z: -0.1 * d.met, do_: -(0.17 + mo * 0.11 + luc) * (phe === 1 ? 1 : 0.8) });
      if (k) nam.push(k.tay(0), k.tay(1)); if (mo > 0.9 || (ghi > 0 && Math.random() < 0.1)) d.bui(x + phe * S * 0.14, y, 1);
    });
    if (nam.length > 1) { nam.sort((a, b) => a[0] - b[0]); const t0 = nam[0], t1 = nam[nam.length - 1], rung = ghi > 0 ? Math.sin(clock * 50) * 0.018 : 0, mx = d.P(X - lech3(), y)[0], cao = nam.reduce((a, p) => a + p[1], 0) / nam.length, giua: V3 = [mx, cao - 0.03 + rung, 0.05], ps: V3[] = [[t0[0] - 0.95, 0.03, 0.22], [t0[0] - 0.6, 0.05, 0.12], [t0[0] - 0.22, t0[1] * 0.62, t0[2]], ...nam.filter((p) => p[0] < mx), giua, ...nam.filter((p) => p[0] >= mx), [t1[0] + 0.22, t1[1] * 0.62, t1[2]], [t1[0] + 0.6, 0.05, 0.12], [t1[0] + 0.95, 0.03, 0.22]]; d.day(ps, 0.024, '#c79f62'); d.vat('no', noDo, giua, 0, 1.15); }
    for (let i = 0; i < 6; i++) { const q = i - 2.5; d.tu(X + (q + Math.sign(q) * 0.55) * S * 0.72, y, S * 0.94, FRIENDS[(i * 2 + 1) % FRIENDS.length], vuiL ? 'reo' : i % 2 ? 'votay' : 'vay', { id: `x${i}`, z: -(2.1 + (i % 2) * 0.35) * d.met, yaw: -q * 0.12, noi: vuiL || i % 3 === 0, net: 'cuoi2' }); }
    const p = d.P(X, y, 0, -2.5 * d.met); if (!d.khuat(p)) d.vat('trong', trongCai, p, 0, 1 + trong * 0.035); d.tu(X + S * 0.56, y, S, FRIENDS[4], 'trong', { id: 'gt', z: -2.35 * d.met, yaw: -1.35, net: 'vui2' });
  };

  ghiBang();
  return {
    san: { kieu: 'ngang', nen: 'co', lang: 'hoi', goc: s.h > s.w ? 0.42 : 0, nghieng: s.h > s.w ? 24 : 20, met: () => co3() / 1.3, khung: () => { const S = co3(), x = s.h > s.w ? 1.72 : 2.4; return [s.w / 2 - S * x, dat() - S * 1.35, s.w / 2 + S * x, dat()]; }, rong: () => { const S = co3(); return [s.w / 2 - S * 3.4, dat() - S * 1.35, s.w / 2 + S * 3.4, dat()]; }, sat: s.h > s.w ? 0.9 : 1, sau: s.h > s.w ? 0.5 : 1, le: s.h > s.w ? [0.22, 0.34] : [0.16, 0.34], ve: ve3 },
    nhieuTay: hai,
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.26, 'co', 40);
      bunting(c, 0, h * 0.13, w * 0.5, h * 0.15, h * 0.03); bunting(c, w * 0.5, h * 0.15, w, h * 0.13, h * 0.03);
      for (let i = 0; i < 7; i++) kid(c, w * (0.08 + i * 0.14), h * 0.345, Math.min(h * 0.095, w * 0.2), FRIENDS[(i * 2 + 1) % FRIENDS.length], { view: 'front', stride: 0, running: false, arm: i % 2 ? 0.9 : 0.4, mood: 'cuoi' });
      // Vạch giữa và hai vạch thắng
      const y = h * 0.535; c.lineCap = 'round';
      for (const [k, col, lw] of [[0, '#fffdf6', 5], [-0.13, mauTa, 4], [0.13, mauBan, 4]] as const) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(w * (0.5 + k), y - 4); c.lineTo(w * (0.5 + k * 1.12), y + h * 0.045); c.stroke(); }
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s, y = h * 0.54, size = Math.min(h * 0.15, w * 0.27), ry = y - size * 0.45;
      if (!over) s.prompt(nghi > 0 ? '' : ghi > 0 ? (giu ? 'Giữ chặt, giữ chặt!' : 'Đè tay để ghì lại!') : t < 0 && nhip < 3 ? 'Nghe trống nào…' : hai ? (lau < 5 && keo === 1 ? s.nguoi === 4 ? 'Mỗi bên đủ hai bạn cùng chạm!' : `${NGUOI[0].ten} chạm trái, ${NGUOI[1].ten} chạm phải` : '') : s.fresh && dung < 3 ? 'Vòng khít vào nhau thì chạm!' : '', ghi > 0);
      if (Math.abs(v) + Math.abs(pos - hien) > 0.09 && !over) chanChay(0.3, 0.26);
      if (!s.ve3(c)) { nam = []; doi(c, phaiDoi, -1, y - 4, size); doi(c, traiDoi, 1, y, size);
      // Dây thừng và nơ đỏ
      const mx = w / 2 - hien * w * 0.13, rung = ghi > 0 ? Math.sin(clock * 50) * 1.6 : 0;
      nam.sort((a, b) => a[0] - b[0]); const dau: [number, number] = [mx - w * 0.47, y - 5], cuoi: [number, number] = [mx + w * 0.47, y - 9], di = [dau, ...nam, cuoi]; // đuôi dây thả xuống đất, qua từng nắm tay
      trongTay(c, nam, size * 0.02, () => thung(c, Math.max(6, size * 0.055), () => { c.moveTo(dau[0], dau[1]); for (let i = 1; i < di.length - 1; i++) { const p = di[i], q = di[i + 1], giua = p[0] < mx && q[0] > mx; if (giua) { c.lineTo(p[0], p[1]); c.quadraticCurveTo(mx, ry + rung + 2, q[0], q[1]); } else c.quadraticCurveTo(p[0], p[1], i === di.length - 2 ? q[0] : (p[0] + q[0]) / 2, i === di.length - 2 ? q[1] : (p[1] + q[1]) / 2); } }));
      c.fillStyle = '#c9202a'; c.strokeStyle = 'rgba(92,10,14,.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(mx - 7, ry - 6); c.lineTo(mx + 7, ry - 6); c.lineTo(mx + 9, ry + 30); c.lineTo(mx, ry + 22); c.lineTo(mx - 9, ry + 30); c.closePath(); c.fill(); c.stroke(); }
      // Vòng nhịp: hai vòng khít nhau là đúng nhịp
      s.tren(c, () => { const cy = h * 0.81, r = Math.min(58, h * 0.075, w * 0.15), { k: kNay, o } = lech(), tren = o < 0 ? -o / d.nhip : 1 - o / d.nhip;
      if (hai) { c.strokeStyle = 'rgba(255,253,246,.65)'; c.lineWidth = 3; c.setLineDash([4, 10]); c.beginPath(); c.moveTo(w / 2, h * 0.69); c.lineTo(w / 2, h); c.stroke(); c.setLineDash([]); }
      drum(c, hai ? w * 0.5 : w * 0.13, h * 0.88, Math.min(82, w * 0.2), trong);
      for (const phe of hai ? ([1, -1] as const) : ([0] as const)) {
        const cx = w * (0.5 - phe * 0.27), mau = phe ? NGUOI[phe === 1 ? 0 : 1].mau : '#1f6f66', nay = phe ? cham2[phe].mo : mo;
        if (ghi > 0) {
          const k = cham > 0 ? 0 : clamp(giuDuoc / 1.5, 0, 1);
          c.fillStyle = giu ? '#c23a24' : Math.sin(clock * 18) > 0 ? '#ff7a5c' : '#f6c343'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, r * 1.16, 0, TAU); c.fill(); c.stroke();
          c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, r * 1.42, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
        } else {
          const gan = Math.abs(o) < d.dep;
          c.fillStyle = gan ? '#ffd23f' : '#fffdf6'; c.strokeStyle = phe ? mau : INK; c.lineWidth = phe ? 6 : 4; c.beginPath(); c.arc(cx, cy, r * (1 + nay * 0.12), 0, TAU); c.fill(); c.stroke();
          if (t > -d.nhip) { c.strokeStyle = gan ? '#c23a24' : mau; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r * (1 + tren * (hai ? 0.95 : 1.35)), 0, TAU); c.stroke(); }
        }
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 ${r * 0.42}px Bungee, sans-serif`;
        c.fillStyle = ghi > 0 && giu ? '#fff' : INK; c.fillText(ghi > 0 ? 'GIỮ' : o < 0 && o > -d.nhip * 0.5 && Math.abs(o) > d.dep ? 'DÔ…' : 'TA!', cx, cy + 2);
        if (tayMoi === 2 && phe) for (const j of [0, 1]) { c.fillStyle = cham2[phe].k === kNay && cham2[phe].so > j ? '#ffd23f' : 'rgba(255,253,246,.8)'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(cx + (j - 0.5) * 26, cy + r * 1.5, 8, 0, TAU); c.fill(); c.stroke(); }
      }
      // Bảng keo
      for (let i = 0; i < can; i++) for (const p of [-1, 1]) { const x = w * (0.5 + p * 0.3) + p * i * 24, on = p < 0 ? ta > i : ban > i; c.fillStyle = on ? (p < 0 ? mauTa : mauBan) : 'rgba(255,253,246,.75)'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(x, h * 0.64, 8.5, 0, TAU); c.fill(); c.stroke(); } });
    },
    down(x) { if (hai) { keoHai(x < s.w / 2 ? 1 : -1); return; } giu = true; keoDay(); },
    up() { giu = false; },
    chamMan: true, tam: () => [s.w / 2 - (s.san ? lech3() : hien * s.w * 0.13), s.h * 0.48],
    space(k) { if (hai) return; giu = k; if (k) keoDay(); },
    soi: () => ({ ...lech(), t, da, ghi, ta, ban, pos, over, nghi }),
  };
}

export const info: Info = {
  id: 'keo-co', stats: ['keo thắng', 'nhịp đều'], auto: false, lead: 'Đội tớ kéo co thắng', unit: 'keo',
  goals: [2, 2, 2, 2], goalText: (_n, l) => `Thắng ${DOI[l].ten} hai keo${['', '', ', trống dồn nhanh hơn', ', toàn đô vật nhí'][l]}`,
  nguoi: [1, 2, 4], chung: [2, 4], luotGiay: 0, luatMot: 'Đội bạn kéo với đội xóm khác, ai được hai keo trước là thắng.',
  luatChung: (n) => (n === 4 ? `${NGUOI[0].ten} với ${NGUOI[2].ten} giữ nửa trái, ${NGUOI[1].ten} với ${NGUOI[3].ten} giữ nửa phải. Mỗi nhịp trống phải đủ hai tay cùng chạm. Hai keo là thắng.` : 'Mỗi bạn giữ một nửa màn hình, cùng chạm theo nhịp trống. Ai đúng nhịp hơn thì dây về bên đó. Hai keo là thắng.'),
  mucNhom: (l) => ['Trống thong thả', 'Trống vừa', 'Trống nhanh', 'Trống dồn dập'][l],
  titles: ['Buông dây hơi sớm', 'Dô ta đều nhịp', 'Trụ vững như cột đình', 'Khỏe như trâu', 'Đô vật của làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
