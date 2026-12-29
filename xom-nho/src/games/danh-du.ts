// Đánh đu: đu xuống tới chỗ thấp nhất thì nhún. Nhún đúng lúc thì đu lên cao dần.
import { ngan, phat, sfx } from '../audio.ts';
import { BI, HOA, INK, type Ctx, type KidLook } from '../art/figures.ts';
import { hinh, type TenHinh } from '../art/vat-that.ts';
import type { TenVat } from '../nguoi/vat-3d.ts';
import { chuThuong, chuVien, dayHoi, gay, hangXem, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { paintCourt, shade } from '../art/props.ts';
import { hills } from '../art/que.ts';
import { banyan, cloud, communalHouse, seeded, sky } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { banDu } from './san/do.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

const DAI = 25, GIAY = 45; // dây đu dài chừng 25 gang tay
const gang = (a: number) => DAI * (1 - Math.cos(a));
/** Quà treo trên cọc tre hai bên: đu tới nơi thì với tay giật. */
const QUA: [TenVat, TenHinh, string][] = [['buoi', 'buoi', 'Quả bưởi'], ['coca', 'coca', 'Lon Coca'], ['quay', 'quay0', 'Con quay'], ['bohuc', 'bohuc', 'Lon bò húc']];
interface Qua { ben: 1 | -1; a: number; n: number; cho: number; cam: number; hut: number }
interface Du { bien: number; pha: number; nhun: number; bam: boolean; cao: number; lien: number; lun: number; vuot: number }

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, nhe = 1 + s.nhuong * 0.15;
  const P0 = [2.5, 2.3, 2.1, 1.95][l], cua = [0.2, 0.158, 0.13, 0.112][l] * nhe, them = [0.17, 0.176, 0.206, 0.225][l], hao = [0.955, 0.952, 0.955, 0.955][l];
  const ds: Du[] = Array.from({ length: doi ? 2 : 1 }, (_, i) => ({ bien: 0.26, pha: i * 0.9 + 0.6, nhun: 0, bam: false, cao: gang(0.26), lien: 0, lun: 0, vuot: 0 }));
  let clock = 0, con = s.practice ? 60 : GIAY, over = false, vui = 0, gio = 0, gioT = l > 1 ? 9 : 99, dau = true; const ket = [ngan('ket'), ngan('du')];
  const cx = (i: number) => (s.san ? s.w / 2 : s.w * (doi ? 0.27 + i * 0.46 : 0.5)), dinh = () => s.h * 0.235, L = () => Math.min(s.h * 0.485, s.w * (doi ? 0.62 : 1.02)), dat = () => dinh() + L() + s.h * 0.055;
  const quas: Qua[] = ds.map((_, i) => ({ ben: i ? -1 : 1, a: Math.acos(1 - 5 / DAI), n: i, cho: 0, cam: 0, hut: 0 }));
  /** Màn hẹp thì nhìn chếch: bề ngang cú đu co lại cho khỏi ra ngoài khung. */
  const nen = () => s.san ? 1 : clamp((s.w * (doi ? 0.24 : 0.5) - Hn() * 0.42) / (L() * 0.93), 0.36, 1), Hn = () => Math.min(L() * (s.san ? 0.41 : 0.36), s.w * (doi ? 0.27 : 0.4));
  /** Góc và độ dài dây nhìn thấy trên màn hình khi đu lệch góc `a`. */
  const nhinA = (a: number) => { const dx = Math.sin(a) * L() * nen(), dy = Math.cos(a) * L(); return { a: Math.atan2(dx, dy), len: Math.hypot(dx, dy) }; };
  const choQua = (i: number) => { const q = quas[i], n = nhinA(q.a * q.ben), R = n.len - Hn() * 0.74, o = Hn() * 0.42 * q.ben; return [cx(i) + Math.sin(n.a) * R + Math.cos(n.a) * o, dinh() + Math.cos(n.a) * R - Math.sin(n.a) * o] as const; };
  const goc = (p: Du) => p.bien * Math.sin(p.pha);
  const giat = (i: number) => { const q = quas[i]; return q.cho <= 0 && goc(ds[i]) * q.ben > q.a - 0.15 && goc(ds[i]) * q.ben > 0.25; };
  const viet = () => { if (doi) s.bang(ds.map((p, i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: Math.floor(p.cao) })), -1); else { s.stat(0, Math.floor(ds[0].cao)); s.stat(1, Math.max(0, Math.ceil(con))); } };
  /** Bao nhiêu giây nữa thì qua chỗ thấp nhất; âm là vừa qua. */
  const lech = (p: Du) => { const w = TAU / P0, m = ((p.pha % Math.PI) + Math.PI) % Math.PI; return (m > Math.PI / 2 ? Math.PI - m : -m) / w; };
  const nhun = (i: number) => {
    const p = ds[i], q0 = quas[i], g0 = goc(p) * q0.ben; p.lun = 1; if (over) return;
    if (q0.cho <= 0 && q0.hut <= 0 && g0 > q0.a - 0.3 && g0 > 0.25) { // đang ở gần chỗ treo quà: với tay giật
      const [qx, qy] = choQua(i); if (g0 >= q0.a - 0.17) { q0.cam = 1.6; q0.cho = 1.4; vui = 1.2; sfx.pickup(); phat('bat', { to: 0.4 }); if (doi) { p.cao += 1; p.bien = Math.min(1.5, p.bien + 0.05); } else { con += 3; p.bien = Math.min(1.5, p.bien + 0.05); } s.float(`${QUA[q0.n % 4][2]}! ${doi ? '+1 gang' : '+3 giây'}`, clamp(qx, 90, s.w - 90), qy - 26, '#b9f07c', doi ? 17 : 23, 1.1); s.puff(qx, qy, 8, 5, '#ffd23f'); }
      else { q0.hut = 0.5; p.bien *= 0.985; phat('vut', { to: 0.4 }); s.float('Với chưa tới!', clamp(qx, 80, s.w - 80), qy - 22, '#ffb0a0', 19, 0.6); }
      return;
    }
    if (p.bam) return; p.bam = true; dau = false; const e = Math.abs(lech(p)), k = e / cua, x = cx(i), y = dinh() + L() * 0.62;
    if (k < 1) { const q = 1 - k * k * 0.75; p.nhun = 1; p.bien += them * q * (1 - p.bien / 1.75); p.lien = q > 0.7 ? p.lien + 1 : 0; phat('ne', { to: 0.3 + q * 0.4 }); if (q > 0.85) { phat('phach', { to: 0.4 }); s.float(p.lien > 5 ? 'Bay cao quá!' : 'Đúng đà!', x, y, '#b9f07c', doi ? 18 : 24, 0.5); } else s.float('Được!', x, y, '#ffd23f', doi ? 16 : 20, 0.4); if (p.lien && p.lien % 8 === 0) { vui = 1.4; sfx.reo(); } }
    else { p.lien = 0; p.bien *= 0.95; phat('truot', { to: 0.35 }); s.float(lech(p) > 0 ? 'Sớm quá!' : 'Muộn rồi!', x, y, '#ffb0a0', doi ? 17 : 21, 0.5); }
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); gio = Math.max(0, gio - dt); if (over) { for (const p of ds) { p.pha += (dt * TAU) / P0; p.nhun = Math.max(0, p.nhun - dt * 2.2); } return; }
    if (!(dau && s.fresh && !doi)) con -= dt; if ((gioT -= dt) < 0) { gioT = rand(7, 10); gio = 1.4; for (const p of ds) p.bien *= l > 2 ? 0.93 : 0.95; phat('vut', { to: 0.6, cao: -8 }); s.float('Gió ngược!', s.w / 2, s.h * 0.3, '#a9dcff', 24, 1); }
    quas.forEach((q, i) => { q.cam = Math.max(0, q.cam - dt); q.hut = Math.max(0, q.hut - dt); if (q.cho > 0 && (q.cho -= dt) <= 0) { q.n += doi ? 2 : 1; q.ben = q.ben > 0 ? -1 : 1; q.a = Math.acos(1 - clamp(Math.floor(ds[i].cao) + 1.5, 5, 23) / DAI); } });
    ds.forEach((p, i) => {
      p.nhun = Math.max(0, p.nhun - dt * 2.2); p.lun = Math.max(0, p.lun - dt * 6); const truoc = Math.cos(p.pha), goc0 = goc(p); p.pha += (dt * TAU) / P0; const g = goc(p); if (truoc * Math.cos(p.pha) < 0) { p.bien = Math.max(0.2, p.bien * hao); p.bam = false; const m = gang(p.bien); if (m > p.cao) { if (Math.floor(m / 5) > Math.floor(p.cao / 5)) { sfx.pickup(); vui = 1; } p.cao = m; } } // tới đỉnh thì đo cao thấp
      if (goc0 * g <= 0) phat('vut', { to: Math.min(0.6, p.bien * 0.5), cao: -4, ben: doi ? (i ? 0.5 : -0.5) : 0 }); ket[i].chinh(0.06 + Math.abs(Math.sin(p.pha)) * 0.12 * Math.min(1, p.bien), -2 + p.bien * 2);
    });
    viet(); if (!doi && Math.floor(ds[0].cao) >= s.goal) { over = true; vui = 3; return; }
    if (con <= 0) { over = true; sfx.home(); vui = 2; if (doi) s.tongKet(ds.map((p) => Math.floor(p.cao)), undefined, 1.5, { chu: ds.map((p) => `cao ${Math.floor(p.cao)} gang tay`) }); else s.finish(Math.floor(ds[0].cao), 'gang tay so với mặt đất', 1.3, thi || ds[0].cao >= s.goal); }
  };
  const veDu = (c: Ctx, p: Du, i: number) => {
    const x0 = cx(i), y0 = dinh(), a0 = goc(p), n0 = nhinA(a0), a = n0.a, len = n0.len, bx = x0 + Math.sin(a) * len, by = y0 + Math.cos(a) * len, H = Hn() * (1 + (1 - nen()) * 0.22 * Math.sin(a0)), q = quas[i], voi = q.cho <= 0 ? clamp((a0 * q.ben - q.a + 0.34) / 0.2, 0, 1) : 0; shade(c, bx, dat(), H * 0.3 * (1 - (by < dat() ? (dat() - by) / len : 0) * 0.6));
    c.save(); c.translate(x0, y0); c.rotate(-a); const r = H * 0.17; for (const g of [-1, 1]) gay(c, g * r * 1.1, 0, g * r * (doi ? 1.5 : 2.25), len, Math.max(4, H * 0.045)); c.fillStyle = '#b5532a'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-r * (doi ? 2.1 : 2.8), len - 3, r * (doi ? 4.2 : 5.6), H * 0.06, 3); c.fill(); c.stroke();
    const ng: [KidLook, number][] = doi ? [[NGUOI[i].look, 0]] : [[BI, -1], [HOA, 1]], v = Math.cos(p.pha) * p.bien; for (const [L2, g] of ng) { const nn = p.nhun > 0 ? Math.sin(p.nhun * Math.PI) * 0.65 : 0.08 + 0.1 * Math.abs(Math.sin(p.pha)); deo(c, g * r * 1.22, len - 2, H, L2, { nhun: nn, nga: -v * 0.13, quay: g ? -g * 0.6 : clamp(v * 2, -1, 1), chan: [[-6, -3], [6, -3]], tay: g ? [[g < 0 ? -15 - (q.ben < 0 ? voi * 20 : 0) : -17, g < 0 ? -64 - (q.ben < 0 ? voi * 12 : 0) : -50], [g < 0 ? 17 : 15 + (q.ben > 0 ? voi * 20 : 0), g < 0 ? -50 : -64 - (q.ben > 0 ? voi * 12 : 0)]] : [[-19 - (q.ben < 0 ? voi * 16 : 0), -62 - (q.ben < 0 ? voi * 12 : 0)], [19 + (q.ben > 0 ? voi * 16 : 0), -62 - (q.ben > 0 ? voi * 12 : 0)]], cam: q.cam > 0 && (!g || g === q.ben) ? (q.ben < 0 ? [QUA[q.n % 4][0], null] : [null, QUA[q.n % 4][0]]) : undefined, mood: p.bien > 0.8 || vui > 0 ? 'cuoi' : 'vui' }); }
    c.restore();
    const e = lech(p), gan = Math.abs(e) < cua && !p.bam; if (!over && (l < 3 || s.fresh)) { c.strokeStyle = gan ? '#ffd23f' : 'rgba(255,253,246,.6)'; c.lineWidth = gan ? 8 : 4; c.beginPath(); c.ellipse(x0, dat() - 2, H * 0.5 * (gan ? 1.12 : 1), H * 0.13 * (gan ? 1.12 : 1), 0, 0, TAU); c.stroke(); }
  };
  const veQua = (c: Ctx, i: number) => {
    const q = quas[i]; if (q.cho > 0 && q.cho < 0.35) return; const [x, y] = choQua(i), r = Hn() * 0.17, X = clamp(x + q.ben * r * 1.5, i && doi ? s.w / 2 + 8 : 8, doi && !i ? s.w / 2 - 8 : s.w - (doi ? 8 : 62)), lac = Math.sin(clock * 2.3 + i) * r * 0.12, dinhC = y - r * 2.1;
    gay(c, X, dat() + 6, X, dinhC, 8, '#b98a3e'); gay(c, X + q.ben * 4, dinhC, x - q.ben * r * 0.5, dinhC + 3, 6, '#d9b061'); if (q.cho > 0) return;
    c.strokeStyle = '#c23a24'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, dinhC + 3); c.lineTo(x + lac, y - r * 0.6); c.stroke(); hinh(c, QUA[q.n % 4][1], x + lac, y, r * 1.5, lac * 0.02);
    const g0 = goc(ds[i]) * q.ben; if (g0 > q.a - 0.15) { c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r * 1.35, 0, TAU); c.stroke(); }
  };
  // ---------- Sân 3D: giá đu bằng tre, hai bạn đứng đối mặt trên bàn đu ----------
  const TRE3 = ['#d9b061', '#c99a48', '#b98a3e'];
  const ve3 = (d: San3D, c: Ctx) => {
    const m = d.met, y = dat(), X = s.w / 2, hT = (y - dinh()) / m, R = L() / m, S = Hn(), O = d.P(X, y), zR = doi ? 1.15 : 0, zs = doi ? [-2.15, 0, 2.15] : [-0.95, 0.95];
    for (const z of zs) { for (const q of [-1, 1]) { d.gay([O[0] + q * 1.55, 0, z * 1.12], [O[0] - q * 0.16, hT + 0.34, z], 0.052, TRE3[1]); d.gay([O[0] + q * 0.95, 0, z * 1.3], [O[0] - q * 0.1, hT + 0.24, z], 0.042, TRE3[2]); } d.qua([O[0], hT + 0.03, z], 0.1, '#e8d6a8'); }
    d.gay([O[0], hT, zs[0] - 0.3], [O[0], hT, zs[zs.length - 1] + 0.3], 0.06, TRE3[0]);
    ds.forEach((p, i) => {
      const z = doi ? (i ? -zR : zR) : 0, a = goc(p), sa = Math.sin(a), ca = Math.cos(a), B: V3 = [O[0] + sa * R, hT - ca * R, z], q = quas[i], voi = q.cho <= 0 ? clamp((a * q.ben - q.a + 0.34) / 0.2, 0, 1) : 0, v = Math.cos(p.pha) * p.bien, nn = p.nhun > 0 ? Math.sin(p.nhun * Math.PI) * 0.62 : 0.06 + 0.1 * Math.abs(Math.sin(p.pha));
      for (const g of [-1, 1]) d.gay([O[0], hT, z + g * 0.25], [B[0], B[1], z + g * 0.27], 0.026, TRE3[0]); d.vat('ban', banDu, B, [0, 0, a]);
      const ng: [KidLook, number][] = doi ? [[NGUOI[i].look, -q.ben]] : [[BI, -1], [HOA, 1]];
      for (const [L2, g] of ng) { // bạn đứng phía bên kia quà thì nhìn thấy quà, bạn ấy với tay
        const e = g * (doi ? 0.05 : 0.25), wx = B[0] + ca * e, wy = B[1] + sa * e + 0.01, voiT = g === -q.ben, len = voiT ? voi : 0;
        d.deo(X + (wx - O[0]) * m, y - wy * m, S, L2, { nhun: nn, chan: [[-7, -3], [7, -3]], tay: [[-19, -60 - nn * -14], voiT && (len > 0.05 || q.cam > 0) ? [lerp(19, 13, len), -60 - len * 48 - (q.cam > 0 ? 12 : 0)] : [19, -60 + nn * 14]], cam: q.cam > 0 && voiT ? [null, QUA[q.n % 4][0]] : undefined, siet: true, mood: p.bien > 0.8 || vui > 0 ? 'cuoi' : 'vui' }, { yaw: (-g * Math.PI) / 2, gap: true, than: true, do_: g * a - v * 0.1 * -g, z: z * m, id: `d${i}${g}` });
      }
      const gan = Math.abs(lech(p)) < cua && !p.bam; if (!over && (l < 3 || s.fresh)) d.vong([O[0], 0, z], gan ? 0.72 : 0.6, gan ? '#ffd23f' : '#fffdf6', gan ? 0.14 : 0.06, gan ? 0.95 : 0.6);
      if (!(q.cho > 0 && q.cho < 0.35)) { const [qx, qy] = choQua(i), P0_ = d.P(qx, qy), Q: V3 = [P0_[0], P0_[1], z], cX = Q[0] + q.ben * 0.42, dC = Q[1] + 0.42, lac = Math.sin(clock * 2.3 + i) * 0.03; d.gay([cX + q.ben * 0.1, 0, z], [cX, dC, z], 0.034, TRE3[2]); d.gay([cX + q.ben * 0.02, dC, z], [Q[0] - q.ben * 0.06, dC + 0.05, z], 0.02, TRE3[0]); if (q.cho <= 0) { d.gay([Q[0], dC + 0.04, z], [Q[0] + lac, Q[1] + 0.12, z], 0.007, '#c23a24'); const ten = QUA[q.n % 4][0], to = ten === 'buoi' ? 2.1 : 3.1; d.monThat(ten, [Q[0] + lac, Q[1] - 0.16, z], [0, clock * 0.9, 0], to); if (a * q.ben > q.a - 0.15) d.chi([Q[0], Q[1] + 0.35, z], 0.3); } }
    });
    if (!doi) { // cây sào đo độ cao dựng phía sau
      const z = -1.45, b0 = 0.055 * s.h / m, H1 = (g: number) => b0 + (g / DAI) * R; d.gay([O[0], 0, z], [O[0], H1(DAI) + 0.15, z], 0.035, '#fbe7bf'); for (let g = 5; g <= DAI; g += 5) { d.gay([O[0] - 0.14, H1(g), z + 0.03], [O[0] + 0.14, H1(g), z + 0.03], 0.016, '#c23a24'); d.chu(String(g), [O[0] - 0.3, H1(g), z], 14, '#fffdf6'); }
      const yy = H1(ds[0].cao); d.gay([O[0] + 0.1, yy, z + 0.05], [O[0] + 0.55, yy, z + 0.05], 0.035, '#c23a24'); if (Number.isFinite(s.goal)) { const yg = H1(s.goal); for (let i = -8; i < 8; i++) if (i & 1) d.gay([O[0] + i * 0.36, yg, z], [O[0] + (i + 0.8) * 0.36, yg, z], 0.018, '#ffd23f'); d.chu(`đích ${s.goal} gang`, [O[0] - 1.5, yg + 0.18, z], 15, '#ffd23f'); } }
    d.xem(6, 3.6, vui > 0, { tu: -0.85, den: 0.85 }); void c;
  };
  return {
    san: { kieu: 'ngang', nen: 'co', lang: 'hoi', nghieng: 9, goc: s.h > s.w ? 0.8 : 0.35, met: () => Hn() / 1.3, khung: () => { const x = L() * 0.93; return [s.w / 2 - x, dinh() - L() * 0.07, s.w / 2 + x, dat()]; }, rong: () => { const x = L() * 1.15; return [s.w / 2 - x, dinh(), s.w / 2 + x, dat()]; }, sau: doi ? 1.8 : 0.6, sat: 0.94, le: s.h > s.w ? [0.17, 0.17] : [0.14, 0.2], ve: ve3 },
    nhieuTay: true,
    paint(c, w, h) {
      sky(c, w, h * 0.62, [[0, '#8fd0ea'], [1, '#fdeccb']]); cloud(c, w * 0.2, h * 0.17, w * 0.24); cloud(c, w * 0.8, h * 0.22, w * 0.2); hills(c, w, h * 0.6, h * 0.1, '#9cc08a', seeded(4)); paintCourt(c, w, h, h * 0.585, 'co', 6); banyan(c, w * 0.06, h * 0.6, h * 0.24, seeded(5)); communalHouse(c, w * 0.72, h * 0.6, w * 0.46); dayHoi(c, w, h * 0.15);
      const n = doi ? 2 : 1; for (let i = 0; i < n; i++) { const x = cx(i), y = dinh(), r = doi ? w * 0.17 : w * 0.3, d = dat(); for (const g of [-1, 1]) { gay(c, x + g * r * 1.18, d + 4, x + g * r * 0.62, y - 8, 11, '#b98a3e'); gay(c, x + g * r * 0.86, d + 10, x + g * r * 0.62, y - 8, 12, '#d9b061'); } gay(c, x - r * 0.8, y, x + r * 0.8, y, 11, '#c99a48'); }
    },
    frame(dt, c) {
      step(dt); const { w, h } = s, da3 = s.ve3(c); if (!da3) { hangXem(c, w, doi ? dat() - h * 0.012 : h * 0.67, h * 0.075, clock, vui, 8);
      const x0 = w - 34, y = (g: number) => dat() - (g / DAI) * L(); if (!doi) { c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y(0)); c.lineTo(x0, y(DAI)); c.stroke(); c.strokeStyle = '#fbe7bf'; c.lineWidth = 5; c.stroke(); for (let g = 5; g <= DAI; g += 5) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0 - 7, y(g)); c.lineTo(x0 + 7, y(g)); c.stroke(); chuThuong(c, String(g), x0 - 18, y(g), 13, INK); } const cc = y(ds[0].cao); c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 3, cc); c.lineTo(x0 + 19, cc - 8); c.lineTo(x0 + 19, cc + 8); c.closePath(); c.fill(); c.stroke(); if (Number.isFinite(s.goal)) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(w * 0.08, y(s.goal)); c.lineTo(x0 - 30, y(s.goal)); c.stroke(); c.setLineDash([]); chuVien(c, `đích ${s.goal} gang`, w * 0.2, y(s.goal) - 13, 14); } } }
      if (gio > 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const yy = h * (0.3 + i * 0.05), xx = (clock * 480 + i * 131) % (w + 160) - 80; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - 55, yy); c.stroke(); } }
      if (!da3) ds.forEach((p, i) => { veQua(c, i); veDu(c, p, i); }); const bh = Math.min(84, h * 0.115); ds.forEach((p, i) => nutTo(c, (i * w) / ds.length + 12, h - bh - 14, w / ds.length - 24, bh, giat(i) ? 'Giật quà!' : doi ? `${NGUOI[i].ten}, nhún!` : 'Nhún!', giat(i) ? '#d8901a' : doi ? NGUOI[i].mau : '#c23a24', p.lun, 26));
      if (doi) s.tren(c, () => chuVien(c, `${Math.max(0, Math.ceil(con))} giây`, w / 2, h * 0.19, 24, '#fffdf6')); else if (!over) s.prompt(s.fresh && (dau || ds[0].cao < 5) ? 'Đu xuống chỗ thấp nhất thì chạm để nhún' : s.fresh && quas[0].n < 1 ? 'Đu tới chỗ treo quà thì chạm để giật!' : '');
    },
    down(x) { nhun(doi && x > s.w / 2 ? 1 : 0); },
    space(d) { if (d) nhun(0); },
    chamMan: true, tam: () => [s.w / 2, dat() - L() * (doi ? 0.4 : 0.3 + Math.min(0.35, (ds[0].cao / DAI) * 0.5))],
    soi: () => ({ lech: lech(ds[0]), bam: ds[0].bam, cao: ds[0].cao, bien: ds[0].bien, giat: giat(0), qua: { ...quas[0] }, goc: goc(ds[0]), con, over }),
  };
}

export const info: Info = {
  id: 'danh-du', stats: ['gang tay', 'giây'], lead: 'Đánh đu, tớ đu cao', unit: 'gang tay', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Mỗi bạn một cây đu ở nửa màn hình của mình, cùng đu 45 giây. Ai lên cao hơn thì thắng.',
  luatMot: 'Có 45 giây. Mỗi lần đu qua chỗ thấp nhất thì nhún một cái, lên tới vạch vàng là thắng.',
  goals: [9, 13, 15, 16], thu: 5, goalText: (g, l) => `Lên cao ${g} gang tay${['', ', đu mau mất đà hơn', ', có gió ngược', ', gió ngược, phải nhún thật chuẩn'][l]}`,
  titles: ['Đu là đà', 'Nhún dẻo ghê', 'Đu ngang ngọn tre', 'Chạm tới mây', 'Tay đu nhất hội'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
