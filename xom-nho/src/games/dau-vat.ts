// Đấu vật: nhìn xem bạn kia nghiêng về đâu thì vuốt theo hướng đó, mượn sức mà đưa bạn ấy khỏi thế.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, dayHoi, giang, hangXem, muiTen } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { drum, paintCourt, shade } from '../art/props.ts';
import { communalHouse } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, pick, rand } from '../engine/util.ts';

/** Bốn hướng: phải, xuống, trái, lên. */
const GOC = [0, Math.PI / 2, Math.PI, -Math.PI / 2], TEN = ['sang phải', 'xuống', 'sang trái', 'lên'];
const DO: KidLook = { shirt: '#c23a24', shorts: '#c23a24', skin: '#f0c092', tank: true, star: true }, XANH: KidLook = { shirt: '#2f57a4', shorts: '#2f57a4', skin: '#c98a58', tank: true };

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, can = s.practice ? 1 : 2, nhe = 1 + s.nhuong * 0.15;
  const T0 = [1.6, 0.86, 0.84, 0.81][l] * nhe, huongN = l ? 4 : 2, gia = [0, 0.12, 0.3, 0.42][l], duoc = [0.27, 0.23, 0.21, 0.2][l], mat = [0.17, 0.22, 0.25, 0.28][l];
  let clock = 0, over = false, pha: 'chao' | 'cho' | 'the' | 'xong' = 'chao', t = 2.2, bar = 0, huong = 0, huongGia = -1, the = 0, T = T0, lien = 0, keo = 1, vui = 0, nga = 0, ngaX = 0, ngaY = 0, quat = 0, nguoiQuat = 0, trungT = 0, moi = 0, trongT = 0; const diem = [0, 0], dat: Record<number, { x: number; y: number; i: number }> = {}, da = [false, false];
  const X = () => s.w / 2, Y = () => s.h * 0.72, H = () => Math.min(s.h * 0.31, s.w * 0.52, 235);
  const viet = () => { if (doi) s.bang([0, 1].map((i) => ({ ten: NGUOI[i].ten, mau: i ? '#2f57a4' : '#c23a24', diem: diem[i] })), -1); else { s.stat(0, thi || s.practice ? diem[0] : `${diem[0]}/${can}`); s.stat(1, diem[1]); } };
  const raThe = () => { pha = 'the'; the = 0; da[0] = da[1] = false; T = T0 * (1 - Math.min(0.2, lien * 0.02 + (keo - 1) * 0.03)); const c = huongN === 2 ? [0, 2] : [0, 1, 2, 3]; huong = pick(c.filter((x) => x !== huong || Math.random() < 0.4)); huongGia = !doi && Math.random() < gia ? pick(c.filter((x) => x !== huong)) : -1; phat('ne', { to: 0.35 }); moi = 0; };
  const nghi = (k: number) => { pha = 'cho'; t = k; };
  const xongKeo = (i: number) => {
    pha = 'xong'; t = 2.6; quat = 1; nguoiQuat = i; diem[i]++; vui = 2.4; viet(); phat('vatnga', { to: 1 }); phat('trongcon', { to: 0.8, tre: 0.2 }); s.shake(0.3); s.puff(X(), Y(), 14, 8); const tot = doi || !i; if (tot) sfx.reo(); else sfx.miss(); s.float(doi ? `${NGUOI[i].ten} thắng keo ${keo}!` : tot ? 'Thắng keo này!' : 'Thua keo này, bày keo khác!', X(), s.h * 0.33, tot ? '#ffd23f' : '#ffb0a0', 27, 1.8);
    if (diem[i] >= can) { over = true; if (doi) s.tongKet([...diem], undefined, 2.3); else s.finish(diem[0], `${diem[0]} keo thắng, ${diem[1]} keo thua`, 2.3, thi || !i); }
  };
  const day = (d: number) => { bar = clamp(bar + d, -1, 1); if (bar >= 1) xongKeo(0); else if (bar <= -1) xongKeo(1); };
  const vuot = (h: number, i: number) => { // người chơi vuốt theo hướng h
    if (over || pha !== 'the' || da[i]) return; da[i] = true; const g = i ? -1 : 1;
    if (h === huong && (huongGia < 0 || the > T * 0.34)) { const nhanh = 1 - the / T, k = duoc * (0.75 + nhanh * 0.6); lien = i ? 0 : lien + 1; trungT = 1; phat('khep', { to: 0.4 }); phat('bat', { to: 0.35 }); sfx.drum(0.7); nga = 1.25; s.puff(X(), Y(), 6, 5); s.float(nhanh > 0.55 ? 'Nhanh như cắt!' : 'Đúng thế!', X(), s.h * 0.36, doi ? NGUOI[i].mau : '#b9f07c', 24, 0.6); nghi(rand(0.35, 0.7)); day(k * g * (!i && lien >= 4 ? 1.35 : 1)); }
    else { s.float(huongGia >= 0 && h === huongGia ? 'Thế lừa đó!' : `Bạn kia ngả ${TEN[huong]} mà`, X(), s.h * 0.36, '#ffb0a0', 21, 0.8); phat('truot', { to: 0.5 }); if (!doi) lien = 0; if (doi) { day(-mat * g * 0.7); } else { nghi(0.6); day(-mat); } }
  };
  const step = (dt: number) => {
    if (!clock) viet(); clock += dt; vui = Math.max(0, vui - dt); trungT = Math.max(0, trungT - dt * 2.4); if ((trongT -= dt) < 0) { trongT = pha === 'the' ? 0.32 : 0.62; if (!over) sfx.drum(pha === 'the' ? 0.34 : 0.22); }
    const goc = pha === 'the' ? GOC[huongGia >= 0 && the < T * 0.34 ? huongGia : huong] : 0, k = pha === 'the' ? Math.min(1, (huongGia >= 0 && the >= T * 0.34 ? the - T * 0.34 : the) / 0.2) * nga0() : 0; ngaX = lerp(ngaX, Math.cos(goc) * k, Math.min(1, dt * 14)); ngaY = lerp(ngaY, Math.sin(goc) * k, Math.min(1, dt * 14)); nga = Math.max(0, nga - dt * 3);
    if (pha === 'xong') { quat = Math.max(0, quat - dt * 0.35); if (over) return; if ((t -= dt) <= 0) { keo++; bar = 0; quat = 0; pha = 'chao'; t = 1.5; } return; }
    if (over) return;
    if (pha === 'chao') { if ((t -= dt) <= 0) { phat('coi', { to: 0.6 }); s.float(`Keo thứ ${keo}!`, X(), s.h * 0.36, '#ffd23f', 34, 0.9); nghi(0.8); } return; }
    if (pha === 'cho') { if ((t -= dt) <= 0) raThe(); return; }
    the += dt; if (the > T) { if (doi) { s.float('Chưa ai ra tay', X(), s.h * 0.36, '#fff', 20, 0.6); nghi(0.5); } else { lien = 0; s.float('Chậm rồi!', X(), s.h * 0.36, '#ffb0a0', 23, 0.7); phat('oa', { to: 0.3 }); nghi(0.6); day(-mat); } }
  };
  const nga0 = () => 1;
  const vat = (c: Ctx) => {
    const x = X() + bar * s.w * 0.1, y = Y(), h = H(), m = h / 100, d = h * 0.23; shade(c, x, y + 4, h * 0.42);
    if (pha === 'xong' && quat > 0) { const u = clamp((1 - quat) * 4, 0, 1), th = nguoiQuat ? XANH : DO, bai = nguoiQuat ? DO : XANH, g = nguoiQuat ? -1 : 1; c.save(); c.translate(x + g * d * 1.5, y); c.rotate(g * u * 1.45); deo(c, 0, 0, h * 0.96, bai, { mood: 'lo', tay: [[-24, -62], [24, -62]] }); c.restore(); if (u >= 1) for (let i = 0; i < 3; i++) chuVien(c, '★', x + g * (d * 1.5 + h * 0.72) + Math.cos(clock * 4 + i * 2.1) * 26, y - h * 0.32 + Math.sin(clock * 4 + i * 2.1) * 8, 15); const nang = clamp((1 - quat - 0.4) * 4, 0, 1); deo(c, x - g * d, y, h, th, { quay: g * 0.4, mood: 'cuoi', tay: nang > 0.2 ? [[-22, -88], [22, -88]] : [[-20, -50], [20, -50]] }); return; }
    if (pha === 'chao') { const cui = t < 1.3 && t > 0.5 ? 1 : 0; for (const [g, L] of [[-1, DO], [1, XANH]] as const) deo(c, x + g * d * 2, y, h, L, { nhun: cui * 0.35, nga: -g * cui * 0.35, quay: -g * 0.6, tay: [[-4, -52], [4, -52]] }); chuVien(c, cui ? 'Chào bạn!' : '', x, y - h * 1.12, 20, '#fffdf6'); return; }
    // Hai bạn ôm vai nhau, cả thế nghiêng theo hướng bạn áo xanh đang ngả
    const ax = ngaX * 0.34, len = ngaY < 0 ? -ngaY : 0, cui = Math.max(0, ngaY), rung = pha === 'the' ? Math.sin(clock * 30) * 0.012 : Math.sin(clock * 3) * 0.02, day2 = nga > 0 ? Math.sin(nga * 2.5) * 0.16 : 0;
    deo(c, x + d + ngaX * h * 0.1, y - len * h * 0.03, h * (1 - len * 0.03 + cui * 0.03), XANH, { nhun: 0.3 + cui * 0.45 - len * 0.22, nga: -0.24 + ax * 1.15 + rung + day2, quay: -0.75, chan: [[-9 - ngaX * 5, -3 - Math.max(0, ngaX) * 9], [18, -3 - Math.max(0, -ngaX) * 11]], tay: [[-d / m * 1.55, -57 + cui * 12 - len * 8], [-d / m * 1.2, -45 + cui * 12 - len * 6]], mood: trungT > 0 ? 'lo' : 'vui' });
    deo(c, x - d + ngaX * h * 0.04, y, h, DO, { nhun: 0.36 + cui * 0.2, nga: 0.24 + ax * 0.55 - rung - day2, quay: 0.75, chan: [[-19, -3], [8, -3]], tay: [[d / m * 1.2, -58 + cui * 10 - len * 6], [d / m * 1.5, -46 + cui * 10 - len * 6]], mood: trungT > 0 ? 'cuoi' : 'vui' });
  };
  const huongVuot = (dx: number, dy: number) => (Math.abs(dx) > Math.abs(dy) || huongN === 2 ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3);
  return {
    nhieuNgon: true,
    paint(c, w, h) { paintCourt(c, w, h, h * 0.42, 'nau', 8); communalHouse(c, w * 0.5, h * 0.43, w * 0.78); dayHoi(c, w, h * 0.15); c.fillStyle = '#d98d5c'; c.strokeStyle = '#fffdf6'; c.lineWidth = 7; c.beginPath(); c.ellipse(w / 2, h * 0.725, w * 0.47, h * 0.12, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,253,246,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2, h * 0.725, w * 0.3, h * 0.075, 0, 0, TAU); c.stroke(); },
    frame(dt, c) {
      step(dt); const { w, h } = s; hangXem(c, w, h * 0.5, h * 0.09, clock, vui, 8); drum(c, w * 0.93, h * 0.565, h * 0.08, trongT > 0.26 ? 0.6 : 0); vat(c);
      giang(c, w * 0.12, h * 0.205, w * 0.76, 18, bar, '#c23a24', '#2f57a4'); chuVien(c, doi ? NGUOI[0].ten : 'Bạn', w * 0.2, h * 0.245, 15, '#ffb9a8'); chuVien(c, doi ? NGUOI[1].ten : 'Áo xanh', w * 0.8, h * 0.245, 15, '#b9d3ff');
      if (pha === 'the') { const con = 1 - the / T, lua = huongGia >= 0 && the < T * 0.34, hien = lua ? huongGia : huong; if (l < 1 || doi || s.fresh || (l < 2 && the > T * 0.3)) muiTen(c, X() + Math.cos(GOC[hien]) * w * 0.33, Y() - H() * 0.55 + Math.sin(GOC[hien]) * H() * 0.72, GOC[hien], 30 + 4 * Math.sin(clock * 14), '#ffd23f'); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h * 0.305, 17, 0, TAU); c.stroke(); c.strokeStyle = con < 0.35 ? '#ff7a5c' : '#b9f07c'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, h * 0.305, 17, -Math.PI / 2, -Math.PI / 2 + con * TAU); c.stroke(); }
      const yy = h * 0.93; if (doi) for (const i of [0, 1]) { c.globalAlpha = 0.85; chuVien(c, `${NGUOI[i].ten} vuốt ở đây`, w * (0.25 + i * 0.5), yy, 15, '#fffdf6'); c.globalAlpha = 1; } else { chuVien(c, `Keo ${keo}`, w / 2, yy, 18, '#fffdf6'); if (!over) s.prompt(s.fresh && keo === 1 && pha !== 'chao' ? 'Áo xanh nghiêng về đâu thì vuốt về đó' : ''); }
      if (doi) { c.strokeStyle = 'rgba(255,253,246,.35)'; c.lineWidth = 3; c.setLineDash([8, 10]); c.beginPath(); c.moveTo(w / 2, h * 0.86); c.lineTo(w / 2, h); c.stroke(); c.setLineDash([]); }
    },
    down(x, y, id) { dat[id] = { x, y, i: doi && x > s.w / 2 ? 1 : 0 }; },
    move(x, y, id) { const d = dat[id]; if (!d) return; const dx = x - d.x, dy = y - d.y; if (Math.hypot(dx, dy) > 30) { delete dat[id]; vuot(huongVuot(dx, dy), d.i); } },
    up(_x, _y, _ok, id) { delete dat[id]; },
    phim(x, y) { if (x || y) { if (!moi) vuot(huongVuot(x, y), 0); moi = 1; } else moi = 0; },
    soi: () => ({ pha, the, T, thay: pha === 'the' ? (huongGia >= 0 && the < T * 0.34 ? huongGia : huong) : -1, over }),
  };
}

export const info: Info = {
  id: 'dau-vat', stats: ['keo thắng', 'keo thua'], auto: false, lead: 'Đấu vật, tui thắng', unit: 'keo', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Mỗi bạn vuốt ở nửa màn hình của mình. Thấy mũi tên thì vuốt theo, ai nhanh và đúng hơn thì đẩy được bạn kia. Thắng hai keo là thắng.',
  luatMot: 'Bạn áo xanh nghiêng về đâu thì vuốt về đó thật nhanh. Đẩy hết thanh đỏ là thắng một keo, thắng hai keo là thắng.',
  goals: [2, 2, 2, 2], goalText: (_g, l) => `Thắng 2 trong 3 keo${['', ', có đủ bốn hướng', ', nhanh hơn, có thế lừa', ', rất nhanh, hay lừa'][l]}`, nhuongText: () => 'Ván sau bạn áo xanh ra thế chậm lại một chút',
  titles: ['Thua keo này bày keo khác', 'Thế đứng vững ghê', 'Mượn sức như chơi', 'Đô vật nhí', 'Trạng vật của làng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
