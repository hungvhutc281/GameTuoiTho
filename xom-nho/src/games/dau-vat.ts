// Đấu vật: nhìn xem bạn kia nghiêng về đâu thì vuốt theo hướng đó, mượn sức mà đưa bạn ấy khỏi thế.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, dayHoi, giang, hangXem, muiTen, nutTo, thanh } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { drum, paintCourt, shade } from '../art/props.ts';
import { communalHouse } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { trongCai } from './san/do.ts';
import { MAY, TAU, clamp, lerp, pick, rand } from '../engine/util.ts';

/** Bốn hướng: phải, xuống, trái, lên. */
const GOC = [0, Math.PI / 2, Math.PI, -Math.PI / 2], TEN = ['sang phải', 'xuống', 'sang trái', 'lên'];
const DO: KidLook = { shirt: '#c23a24', shorts: '#c23a24', skin: '#f0c092', tank: true, star: true }, XANH: KidLook = { shirt: '#2f57a4', shorts: '#2f57a4', skin: '#c98a58', tank: true };

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, can = s.practice ? 1 : 2, nhe = 1 + s.nhuong * 0.15;
  const T0 = [1.6, 0.86, 0.84, 0.81][l] * nhe, huongN = l ? 4 : 2, gia = [0, 0.12, 0.3, 0.42][l], duoc = [0.27, 0.23, 0.21, 0.2][l], mat = [0.17, 0.22, 0.25, 0.28][l];
  let clock = 0, over = false, pha: 'chao' | 'cho' | 'the' | 'boc' | 'xong' = 'chao', t = 2.2, bar = 0, huong = 0, huongGia = -1, the = 0, T = T0, lien = 0, keo = 1, vui = 0, nga = 0, ngaX = 0, ngaY = 0, quat = 0, nguoiQuat = 0, trungT = 0, moi = 0, trongT = 0; const diem = [0, 0], dat: Record<number, { x: number; y: number; i: number }> = {}, da = [false, false];
  const X = () => s.w / 2, Y = () => s.h * 0.72, H = () => Math.min(s.h * 0.31, s.w * 0.52, 235);
  const viet = () => { if (doi) s.bang([0, 1].map((i) => ({ ten: NGUOI[i].ten, mau: i ? '#2f57a4' : '#c23a24', diem: diem[i] })), -1); else { s.stat(0, thi || s.practice ? diem[0] : `${diem[0]}/${can}`); s.stat(1, diem[1]); } };
  const raThe = () => { pha = 'the'; the = 0; da[0] = da[1] = false; T = T0 * (1 - Math.min(0.2, lien * 0.02 + (keo - 1) * 0.03)); const c = huongN === 2 ? [0, 2] : [0, 1, 2, 3]; huong = pick(c.filter((x) => x !== huong || Math.random() < 0.4)); huongGia = !doi && Math.random() < gia ? pick(c.filter((x) => x !== huong)) : -1; phat('ne', { to: 0.35 }); moi = 0; };
  const nghi = (k: number) => { pha = 'cho'; t = k; };
  // Vuốt đúng ba thế liền thì được bốc bạn kia lên: chạm thật nhanh. Sai hai thế liền thì tới lượt bị bốc, chạm nhanh mà ghì xuống.
  let bocAi = 0, bocK = 0, bocT = 0, nB = 0, sai = 0, bocNghi = 0; const nutB = () => { const { w, h } = s, H = Math.min(60, h * 0.13); return { x: w / 2 - Math.min(105, w * 0.27), y: h - H - 12, w: Math.min(210, w * 0.54), h: H }; }, duocBoc = () => !doi && !over && lien >= 3 && bocNghi <= 0 && pha === 'cho';
  const vaoBoc = (ai: number) => { pha = 'boc'; bocAi = ai; bocK = ai ? 0.42 : 0.2; bocT = ai ? 9 : [2.6, 2.3, 2.1, 1.9][l]; lien = 0; sai = 0; bocNghi = 3; phat('ne', { to: 0.7 }); s.float(ai ? 'Bị bốc rồi, ghì xuống!' : 'Bốc lên nào!', X(), s.h * 0.36, ai ? '#ffb0a0' : '#ffd23f', 27, 0.9); };
  const bocCham = () => { if (pha !== 'boc' || over) return; nB = 1; bocK += bocAi ? -[0.13, 0.12, 0.11, 0.105][l] : [0.14, 0.13, 0.12, 0.115][l]; sfx.drum(0.35 + bocK * 0.4); if (!bocAi && bocK >= 1) { pha = 'cho'; nghi(0.9); trungT = 1; phat('trongcon', { to: 0.8 }); phat('vatnga', { to: 0.8 }); s.shake(0.26); s.puff(X() + s.w * 0.1, Y(), 14, 8); vui = 1.6; s.float('Bốc bổng rồi quật nhẹ!', X(), s.h * 0.36, '#b9f07c', 25, 1.1); day(0.45); } else if (bocAi && bocK <= 0) { nghi(0.6); s.float('Ghì được rồi, vững như bàn thạch!', X(), s.h * 0.36, '#b9f07c', 20, 1.1); vui = 1; day(0.12); } };
  const buocBoc = (dt: number) => { bocT -= dt; bocK += bocAi ? dt * [0.3, 0.36, 0.42, 0.47][l] : -dt * [0.3, 0.36, 0.42, 0.46][l]; bocK = Math.max(0, bocK); if (bocAi) { if (bocK >= 1) { nghi(0.9); phat('vatnga', { to: 0.9 }); s.shake(0.25); s.puff(X() - s.w * 0.1, Y(), 12, 8); s.float('Bị quật rồi!', X(), s.h * 0.36, '#ffb0a0', 26, 1); day(-0.36); } } else if (bocT <= 0) { nghi(0.6); phat('truot', { to: 0.5 }); s.float('Nặng quá, bốc không nổi!', X(), s.h * 0.36, '#ffe0b0', 22, 1); day(-0.08); } };
  const xongKeo = (i: number) => {
    pha = 'xong'; t = 2.6; quat = 1; nguoiQuat = i; diem[i]++; vui = 2.4; viet(); phat('vatnga', { to: 1 }); phat('trongcon', { to: 0.8, tre: 0.2 }); s.shake(0.3); s.puff(X(), Y(), 14, 8); const tot = doi || !i; if (tot) sfx.reo(); else sfx.miss(); s.float(doi ? `${NGUOI[i].ten} thắng keo ${keo}!` : tot ? 'Thắng keo này!' : 'Thua keo này, bày keo khác!', X(), s.h * 0.33, tot ? '#ffd23f' : '#ffb0a0', 27, 1.8);
    if (diem[i] >= can) { over = true; if (doi) s.tongKet([...diem], undefined, 2.3); else s.finish(diem[0], `${diem[0]} keo thắng, ${diem[1]} keo thua`, 2.3, thi || !i); }
  };
  const day = (d: number) => { bar = clamp(bar + d, -1, 1); if (bar >= 1) xongKeo(0); else if (bar <= -1) xongKeo(1); };
  const xetSai = () => { if (l && sai >= 2 && pha === 'cho' && bocNghi <= 0) vaoBoc(1); };
  const vuot = (h: number, i: number) => { // người chơi vuốt theo hướng h
    if (over || pha !== 'the' || da[i]) return; da[i] = true; const g = i ? -1 : 1;
    if (h === huong && (huongGia < 0 || the > T * 0.34)) { const nhanh = 1 - the / T, k = duoc * (0.75 + nhanh * 0.6); lien = i ? 0 : lien + 1; trungT = 1; if (!i) sai = 0; phat('khep', { to: 0.4 }); phat('bat', { to: 0.35 }); sfx.drum(0.7); nga = 1.25; s.puff(X(), Y(), 6, 5); s.float(nhanh > 0.55 ? 'Nhanh như cắt!' : 'Đúng thế!', X(), s.h * 0.36, doi ? NGUOI[i].mau : '#b9f07c', 24, 0.6); nghi(rand(0.35, 0.7)); day(k * g * (!i && lien >= 4 ? 1.35 : 1)); }
    else { s.float(huongGia >= 0 && h === huongGia ? 'Thế lừa đấy!' : `Bạn kia ngả ${TEN[lat(huong)]} mà`, X(), s.h * 0.36, '#ffb0a0', 21, 0.8); phat('truot', { to: 0.5 }); if (!doi) { lien = 0; sai++; } if (doi) { day(-mat * g * 0.7); } else { nghi(0.6); day(-mat); xetSai(); } }
  };
  const step = (dt: number) => {
    if (!clock) viet(); clock += dt; vui = Math.max(0, vui - dt); trungT = Math.max(0, trungT - dt * 2.4); if ((trongT -= dt) < 0) { trongT = pha === 'the' ? 0.32 : 0.62; if (!over) sfx.drum(pha === 'the' ? 0.34 : 0.22); }
    const goc = pha === 'the' ? GOC[huongGia >= 0 && the < T * 0.34 ? huongGia : huong] : 0, k = pha === 'the' ? Math.min(1, (huongGia >= 0 && the >= T * 0.34 ? the - T * 0.34 : the) / 0.2) * nga0() : 0; ngaX = lerp(ngaX, Math.cos(goc) * k, Math.min(1, dt * 14)); ngaY = lerp(ngaY, Math.sin(goc) * k, Math.min(1, dt * 14)); nga = Math.max(0, nga - dt * 3);
    if (pha === 'xong') { quat = Math.max(0, quat - dt * 0.35); if (over) return; if ((t -= dt) <= 0) { keo++; bar = 0; quat = 0; pha = 'chao'; t = 1.5; } return; }
    if (over) return;
    if (pha === 'chao') { if ((t -= dt) <= 0) { phat('coi', { to: 0.6 }); s.float(`Keo thứ ${keo}!`, X(), s.h * 0.36, '#ffd23f', 34, 0.9); nghi(0.8); } return; }
    nB = Math.max(0, nB - dt * 7); bocNghi = Math.max(0, bocNghi - dt); if (pha === 'boc') { buocBoc(dt); return; }
    if (pha === 'cho') { if ((t -= dt * (duocBoc() ? 0.42 : 1)) <= 0) raThe(); return; }
    the += dt; if (the > T) { if (doi) { s.float('Chưa ai ra tay', X(), s.h * 0.36, '#fff', 20, 0.6); nghi(0.5); } else { lien = 0; sai++; s.float('Chậm rồi!', X(), s.h * 0.36, '#ffb0a0', 23, 0.7); phat('oa', { to: 0.3 }); nghi(0.6); day(-mat); xetSai(); } }
  };
  const nga0 = () => 1;
  const vat = (c: Ctx) => {
    const x = X() + bar * s.w * 0.1, y = Y(), h = H(), m = h / 100, d = h * 0.23; shade(c, x, y + 4, h * 0.42);
    if (pha === 'xong' && quat > 0) { const u = clamp((1 - quat) * 4, 0, 1), th = nguoiQuat ? XANH : DO, bai = nguoiQuat ? DO : XANH, g = nguoiQuat ? -1 : 1; c.save(); c.translate(x + g * d * 1.5, y); c.rotate(g * u * 1.45); deo(c, 0, 0, h * 0.96, bai, { mood: 'lo', tay: [[-24, -62], [24, -62]] }); c.restore(); if (u >= 1) for (let i = 0; i < 3; i++) chuVien(c, '★', x + g * (d * 1.5 + h * 0.72) + Math.cos(clock * 4 + i * 2.1) * 26, y - h * 0.32 + Math.sin(clock * 4 + i * 2.1) * 8, 15); const nang = clamp((1 - quat - 0.4) * 4, 0, 1); deo(c, x - g * d, y, h, th, { quay: g * 0.4, mood: 'cuoi', tay: nang > 0.2 ? [[-22, -88], [22, -88]] : [[-20, -50], [20, -50]] }); return; }
    if (pha === 'chao') { const cui = t < 1.3 && t > 0.5 ? 1 : 0; for (const [g, L] of [[-1, DO], [1, XANH]] as const) deo(c, x + g * d * 2, y, h, L, { nhun: cui * 0.35, nga: -g * cui * 0.35, quay: -g * 0.6, tay: [[-4, -52], [4, -52]] }); chuVien(c, cui ? 'Chào bạn!' : '', x, y - h * 1.12, 20, '#fffdf6'); return; }
    if (pha === 'boc') { // một bạn ôm ngang người bốc bạn kia rời đất, chân đạp loạn
      const k = clamp(bocK, 0, 1), g = bocAi ? -1 : 1, L1 = bocAi ? XANH : DO, L2 = bocAi ? DO : XANH, r = Math.sin(clock * 34) * 0.02, dap = Math.sin(clock * 16) * 7;
      deo(c, x + g * d * (0.75 - k * 0.45), y - k * h * 0.4, h * 0.97, L2, { nga: g * (0.1 + k * 0.62) + r, quay: -g * 0.6, nhun: 0.15 + k * 0.15, chan: k > 0.15 ? [[-9, -6 + dap], [11, -6 - dap]] : [[-9, -3], [12, -3]], tay: [[-24, -60 + dap * 0.6], [24, -60 - dap * 0.6]], mood: 'lo' });
      deo(c, x - g * d * 0.62, y, h, L1, { nga: g * 0.12 - r, quay: g * 0.7, nhun: 0.62 - k * 0.48, chan: [[-17, -3], [15, -3]], tay: g > 0 ? [[12, -40 - k * 22], [25, -48 - k * 24]] : [[-25, -48 - k * 24], [-12, -40 - k * 22]], mood: k > 0.6 ? 'cuoi' : 'vui' }); return;
    }
    // Hai bạn ôm vai nhau, cả thế nghiêng theo hướng bạn áo xanh đang ngả
    const ax = ngaX * 0.34, len = ngaY < 0 ? -ngaY : 0, cui = Math.max(0, ngaY), rung = pha === 'the' ? Math.sin(clock * 30) * 0.012 : Math.sin(clock * 3) * 0.02, day2 = nga > 0 ? Math.sin(nga * 2.5) * 0.16 : 0;
    deo(c, x + d + ngaX * h * 0.1, y - len * h * 0.03, h * (1 - len * 0.03 + cui * 0.03), XANH, { nhun: 0.3 + cui * 0.45 - len * 0.22, nga: -0.24 + ax * 1.15 + rung + day2, quay: -0.75, chan: [[-9 - ngaX * 5, -3 - Math.max(0, ngaX) * 9], [18, -3 - Math.max(0, -ngaX) * 11]], tay: [[-d / m * 1.55, -57 + cui * 12 - len * 8], [-d / m * 1.2, -45 + cui * 12 - len * 6]], mood: trungT > 0 ? 'lo' : 'vui' });
    deo(c, x - d + ngaX * h * 0.04, y, h, DO, { nhun: 0.36 + cui * 0.2, nga: 0.24 + ax * 0.55 - rung - day2, quay: 0.75, chan: [[-19, -3], [8, -3]], tay: [[d / m * 1.2, -58 + cui * 10 - len * 6], [d / m * 1.5, -46 + cui * 10 - len * 6]], mood: trungT > 0 ? 'cuoi' : 'vui' });
  };
  /** Máy quay đang đứng phía bên kia thì trái, phải trên màn hình đổi chỗ cho nhau. */
  const lat = (h: number) => (s.san && Math.cos(MAY.a) < 0 && !(h & 1) ? 2 - h : h);
  const huongVuot = (dx: number, dy: number) => lat(Math.abs(dx) > Math.abs(dy) || huongN === 2 ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3);
  // ---------- Sân 3D ----------
  const H3 = () => Math.min(s.h * 0.24, s.w * 0.44, 200), M3 = () => H3() / 1.3;
  const ve3 = (d: San3D, c: Ctx) => {
    const m = M3(), h = H3(), x = X() + bar * 0.42 * m, y = Y(), D = 0.3 * m, k100 = h / 100, cm = d.P(x, y, 0.75 * m);
    d.xem(8, 2.75, vui > 0, { tu: -1.15, den: 1.15 }); const pT = d.P(X() + 2.5 * m, y, 0, -0.9 * m); if (!d.khuat(pT)) d.vat('trong', trongCai, pT, -1.1, 0.9 + (trongT > 0.26 ? 0.03 : 0));
    if (pha === 'xong' && quat > 0) {
      const uu = clamp((1 - quat) * 4, 0, 1), th = nguoiQuat ? XANH : DO, bai = nguoiQuat ? DO : XANH, g = nguoiQuat ? -1 : 1, nang = clamp((1 - quat - 0.4) * 4, 0, 1);
      d.deo(x + g * D * 1.5, y, h * 0.97, bai, { mood: 'lo', nhun: 0.1, chan: [[-12, -3], [12, -8]], tay: [[-30, -66], [30, -66]] }, { yaw: -g * 1.3, id: bai === DO ? 'do' : 'xanh', do_: -uu * 1.42, than: true, cao: uu * 0.1 * m }); if (uu >= 1) for (let i = 0; i < 3; i++) d.chu('★', d.P(x + g * (D * 1.5 + h * 0.86) + Math.cos(clock * 4 + i * 2.1) * 0.24 * m, y, 0.46 * m, Math.sin(clock * 4 + i * 2.1) * 0.24 * m), 16, '#ffd23f');
      d.deo(x - g * D, y, h, th, { mood: 'cuoi', noi: nang > 0.3, tay: nang > 0.2 ? [[-22, -100], [22, -100]] : [[-20, -50], [20, -50]] }, { yaw: nang > 0.2 ? 0 : g * 1.2, than: true, id: th === DO ? 'do' : 'xanh', cao: nang > 0.3 ? Math.abs(Math.sin(clock * 7)) * 0.1 * m : 0 }); return;
    }
    if (pha === 'chao') { const cui = t < 1.3 && t > 0.5 ? 1 : 0; for (const [g, L, id] of [[-1, DO, 'do'], [1, XANH, 'xanh']] as const) d.deo(x + g * D * 2.1, y, h, L, { nhun: cui * 0.2, tay: [[-4, -56], [4, -56]], mood: 'vui' }, { yaw: -g * 1.45, than: true, id, do_: cui * 0.42 }); if (cui) d.chu('Chào bạn!', d.P(x, y, 1.62 * m), 20); return; }
    if (pha === 'boc') {
      const k = clamp(bocK, 0, 1), g = bocAi ? -1 : 1, L1 = bocAi ? XANH : DO, L2 = bocAi ? DO : XANH, r = Math.sin(clock * 34) * 0.02, dap = Math.sin(clock * 16) * 7;
      d.deo(x + g * D * (0.95 - k * 0.5), y, h * 0.97, L2, { nga: g * (0.1 + k * 0.5) + r, quay: -g * 0.9, nhun: 0.15 + k * 0.15, chan: k > 0.15 ? [[-9, -6 + dap], [11, -6 - dap]] : [[-9, -3], [12, -3]], tay: [[-24, -60 + dap * 0.6], [24, -60 - dap * 0.6]], mood: 'lo' }, { yaw: -g * 1.1, id: bocAi ? 'do' : 'xanh', cao: k * 0.46 * m });
      d.deo(x - g * D * 0.75, y, h, L1, { nga: g * 0.12 - r, quay: g * 0.9, nhun: 0.62 - k * 0.48, chan: [[-17, -3], [15, -3]], tay: g > 0 ? [[14, -42 - k * 24], [27, -50 - k * 26]] : [[-27, -50 - k * 26], [-14, -42 - k * 24]], siet: true, mood: k > 0.6 ? 'cuoi' : 'vui' }, { yaw: g * 1.25, id: bocAi ? 'xanh' : 'do' }); return;
    }
    const ax = ngaX * 0.34, len = ngaY < 0 ? -ngaY : 0, cui = Math.max(0, ngaY), rung = pha === 'the' ? Math.sin(clock * 30) * 0.012 : Math.sin(clock * 3) * 0.02, day2 = nga > 0 ? Math.sin(nga * 2.5) * 0.16 : 0, dd = D / k100;
    d.deo(x + D * 1.12 + ngaX * h * 0.12, y, h * (1 - len * 0.03), XANH, { nhun: 0.3 + cui * 0.45 - len * 0.22, nga: -0.26 + ax * 1.15 + rung + day2, quay: -1, chan: [[-9 - ngaX * 5, -3 - Math.max(0, ngaX) * 9], [18, -3 - Math.max(0, -ngaX) * 11]], tay: [[-dd * 1.7, -60 + cui * 12 - len * 8], [-dd * 1.3, -47 + cui * 12 - len * 6]], siet: true, mood: trungT > 0 ? 'lo' : 'vui' }, { yaw: -1.25, id: 'xanh', cao: len * 0.05 * m, z: ngaY * 0.12 * m, do_: -len * 0.16 });
    d.deo(x - D * 1.12 + ngaX * h * 0.05, y, h, DO, { nhun: 0.36 + cui * 0.2, nga: 0.26 + ax * 0.55 - rung - day2, quay: 1, chan: [[-19, -3], [8, -3]], tay: [[dd * 1.3, -61 + cui * 10 - len * 6], [dd * 1.7, -48 + cui * 10 - len * 6]], siet: true, mood: trungT > 0 ? 'cuoi' : 'vui' }, { yaw: 1.25, id: 'do' });
    if (pha === 'the') { const q = d.man(cm), r = d.tiLe(cm), lua = huongGia >= 0 && the < T * 0.34, hien = lat(lua ? huongGia : huong); if (l < 1 || doi || s.fresh || (l < 2 && the > T * 0.3)) muiTen(c, clamp(q[0] + Math.cos(GOC[hien]) * r * 1.15, s.h > s.w ? 84 : 44, s.w - 44), q[1] + Math.sin(GOC[hien]) * r * 1.05, GOC[hien], 30 + 4 * Math.sin(clock * 14), '#ffd23f'); }
    if (Math.random() < 0.05) d.bui(x, y, 1);
  };
  const vach = (c: Ctx) => { const m = M3(), x = X(); c.fillStyle = '#d98d5c'; c.strokeStyle = '#fffdf6'; c.lineWidth = 0.08 * m; c.beginPath(); c.arc(x, 0, 2.1 * m, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,253,246,.5)'; c.lineWidth = 0.04 * m; c.beginPath(); c.arc(x, 0, 1.3 * m, 0, TAU); c.stroke(); };
  return {
    san: { kieu: 'ngang', nen: 'nau', lang: 'dinh', nghieng: s.h > s.w ? 21 : 18, met: M3, khung: () => { const m = M3(), x = s.h > s.w ? 1.45 : 2.1; return [s.w / 2 - x * m, Y() - 1.5 * m, s.w / 2 + x * m, Y()]; }, rong: () => { const m = M3(); return [s.w / 2 - 2.5 * m, Y() - 1.5 * m, s.w / 2 + 2.5 * m, Y()]; }, sau: 1, sat: 0.96, le: s.h > s.w ? [0.34, 0.16] : [0.36, 0.17], vach, ve: ve3 },
    nhieuNgon: true,
    paint(c, w, h) { paintCourt(c, w, h, h * 0.42, 'nau', 8); communalHouse(c, w * 0.5, h * 0.43, w * 0.78); dayHoi(c, w, h * 0.15); c.fillStyle = '#d98d5c'; c.strokeStyle = '#fffdf6'; c.lineWidth = 7; c.beginPath(); c.ellipse(w / 2, h * 0.725, w * 0.47, h * 0.12, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,253,246,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2, h * 0.725, w * 0.3, h * 0.075, 0, 0, TAU); c.stroke(); },
    frame(dt, c) {
      step(dt); const { w, h } = s; const da3 = s.ve3(c); if (!da3) { hangXem(c, w, h * 0.5, h * 0.09, clock, vui, 8); drum(c, w * 0.93, h * 0.565, h * 0.08, trongT > 0.26 ? 0.6 : 0); vat(c); }
      s.tren(c, () => { giang(c, w * 0.12, h * 0.205, w * 0.76, 18, bar, '#c23a24', '#2f57a4'); chuVien(c, doi ? NGUOI[0].ten : s.ten, w * 0.2, h * 0.245, 15, '#ffb9a8'); chuVien(c, doi ? NGUOI[1].ten : 'Áo xanh', w * 0.8, h * 0.245, 15, '#b9d3ff'); });
      if (pha === 'the') { const con = 1 - the / T, lua = huongGia >= 0 && the < T * 0.34, hien = lua ? huongGia : huong; if (!da3 && (l < 1 || doi || s.fresh || (l < 2 && the > T * 0.3))) muiTen(c, X() + Math.cos(GOC[hien]) * w * 0.33, Y() - H() * 0.55 + Math.sin(GOC[hien]) * H() * 0.72, GOC[hien], 30 + 4 * Math.sin(clock * 14), '#ffd23f'); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h * 0.305, 17, 0, TAU); c.stroke(); c.strokeStyle = con < 0.35 ? '#ff7a5c' : '#b9f07c'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, h * 0.305, 17, -Math.PI / 2, -Math.PI / 2 + con * TAU); c.stroke(); }
      s.tren(c, () => { const yy = h * 0.93; if (doi) for (const i of [0, 1]) { c.globalAlpha = 0.85; chuVien(c, `${NGUOI[i].ten} vuốt ở đây`, w * (0.25 + i * 0.5), yy, 15, '#fffdf6'); c.globalAlpha = 1; } else { if (pha === 'boc' || duocBoc()) { const b = nutB(); nutTo(c, b.x, b.y, b.w, b.h, pha === 'boc' ? (bocAi ? 'Ghì xuống!' : 'Bốc!') : 'Bốc bổng!', pha === 'boc' && bocAi ? '#2f57a4' : '#d8901a', nB, 24); if (pha === 'boc') thanh(c, w * 0.25, h * 0.4, w * 0.5, 14, bocK, bocAi ? '#e8602a' : '#ffd23f'); } else chuVien(c, `Keo ${keo}`, w / 2, yy, 18, '#fffdf6'); if (!over) s.prompt(pha === 'boc' ? 'Chạm liên tục thật nhanh!' : duocBoc() ? 'Ba thế liền! Chạm Bốc bổng!' : s.fresh && keo === 1 && pha !== 'chao' ? 'Áo xanh nghiêng về đâu thì vuốt về đó' : ''); }
      if (doi) { c.strokeStyle = 'rgba(255,253,246,.35)'; c.lineWidth = 3; c.setLineDash([8, 10]); c.beginPath(); c.moveTo(w / 2, h * 0.86); c.lineTo(w / 2, h); c.stroke(); c.setLineDash([]); } });
    },
    down(x, y, id) { if (pha === 'boc') { bocCham(); return; } const b = nutB(); if (duocBoc() && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8) { vaoBoc(0); return; } dat[id] = { x, y, i: doi && x > s.w / 2 ? 1 : 0 }; },
    move(x, y, id) { const d = dat[id]; if (!d) return; const dx = x - d.x, dy = y - d.y; if (Math.hypot(dx, dy) > 30) { delete dat[id]; vuot(huongVuot(dx, dy), d.i); } },
    up(_x, _y, _ok, id) { delete dat[id]; },
    space(d) { if (!d) return; if (pha === 'boc') bocCham(); else if (duocBoc()) vaoBoc(0); },
    chamMan: true, tam: () => [X(), Y() - H() * 0.5],
    phim(x, y) { if (x || y) { if (!moi) vuot(huongVuot(x, y), 0); moi = 1; } else moi = 0; },
    soi: () => ({ pha, the, T, thay: pha === 'the' ? (huongGia >= 0 && the < T * 0.34 ? huongGia : huong) : -1, lien, sai, duoc: duocBoc(), bocK, bocAi, bar, over }),
  };
}

export const info: Info = {
  id: 'dau-vat', stats: ['keo thắng', 'keo thua'], auto: false, lead: 'Đấu vật, tớ thắng', unit: 'keo', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Mỗi bạn vuốt ở nửa màn hình của mình. Thấy mũi tên thì vuốt theo, ai nhanh và đúng hơn thì đẩy được bạn kia. Thắng hai keo là thắng.',
  luatMot: 'Bạn áo xanh nghiêng về đâu thì vuốt về đó thật nhanh. Đẩy hết thanh đỏ là thắng một keo, thắng hai keo là thắng.',
  goals: [2, 2, 2, 2], goalText: (_g, l) => `Thắng 2 trong 3 keo${['', ', có đủ bốn hướng', ', nhanh hơn, có thế lừa', ', rất nhanh, hay lừa'][l]}`, nhuongText: () => 'Ván sau bạn áo xanh ra thế chậm lại một chút',
  titles: ['Thua keo này bày keo khác', 'Thế đứng vững ghê', 'Mượn sức như chơi', 'Đô vật nhí', 'Trạng vật của làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
