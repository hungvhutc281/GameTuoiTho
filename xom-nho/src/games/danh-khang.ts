// Đánh khăng: gẩy khăng con bật lên rồi vụt cho bay xa. Năm kiểu tính điểm, chung một cách đánh.
import { tayO } from '../art/nguoi-that.ts';
import { phat, sfx } from '../audio.ts';
import { BI, INK, kid, type Ctx } from '../art/figures.ts';
import { chuThuong, chuVien, gayTay, khangCon, laCo, muiTen, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { shade } from '../art/props.ts';
import { buffalo, haystack, hills, paddies } from '../art/que.ts';
import { bamboo, cloud, house, seeded, sky } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { khangCon3, laCoDo, loKhang, matAo } from './san/do.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

const XA = 40; // sải mạnh nhất chừng 40 mét
const LUOT = [3, 99, 5, 6, 5];
const DICH = [[33, 37.8, 38.5, 39.3], [4, 6, 6, 6], [112, 166, 178, 182], [120, 150, 170, 190], [6, 8, 8, 8]];
interface Bat { x: number; m: number; hx: number; hm: number; look: number; chay: boolean; buoc: number }
interface AoNuoc { tu: number; den: number }

export function create(s: Stage): Game {
  const k = s.kieu, l = s.level, thi = !Number.isFinite(s.goal), nhe = 1 + s.nhuong * 0.14, tong = s.practice ? (k === 1 ? 99 : 3) : LUOT[k], dich = s.practice ? [14, 2, 40, 45, 2][k] : DICH[k][l];
  // Kim chạy nhanh cỡ nào, và đoạn thời gian vụt trúng khăng
  const kim = [0.95, 1.25, 1.5, 1.7][l] / nhe, cua = [0.2, 0.165, 0.14, 0.122][l] * nhe, nhanhBat = [3.4, 4.3, 3.3, 3.75][l], soBat = [3, 3, 4, 4][l];
  let clock = 0, pha: 'gay' | 'bat' | 'bay' | 'nam' | 'hut' = 'gay', t = 0, w0 = 0, suc = 0, luot = 0, diem = 0, bi = 0, over = false, vui = 0, vung = 0, dang = false, dau = true, ketQua = '', goc = 0, d1 = 0, x1 = 0, T = 1, cao = 0, tren0 = 0, nay = 0, chan = 0, doan: number[] = []; const kc = { x: 0, m: 0, h: 0, a: 0 };
  let bat: Bat[] = [], ao: AoNuoc[] = [], moc = { m: 25, x: 0 }, gio = 0;
  const dat0 = () => s.h * 0.8, chanTroi = () => s.h * 0.34, H = () => Math.min(s.h * 0.24, s.w * 0.42, 185);
  /** Điểm trên bãi cách chỗ đánh `m` mét, lệch `x` mét sang phải. */
  const cho = (x: number, m: number) => { if (s.san) return { x, y: -m, k: 1 }; const q = 1 / (1 + Math.max(-0.5, m) * 0.085); return { x: s.w / 2 + x * q * s.w * 0.088, y: chanTroi() + (dat0() - chanTroi()) * q, k: q }; };
  /** Chữ bay: sân phẳng thì ở giữa màn, sân 3D thì ngay chỗ khăng hay chỗ người đánh. */
  const chuBay = (t: string, y: number, mau: string, co: number, lau: number) => { if (s.san) { const xa = kc.m > 1; s.float(t, xa ? kc.x : 0, xa ? -kc.m : 0.2, mau, co, lau); } else s.float(t, s.w / 2, y, mau, co, lau); };
  const viet = () => s.stat(0, k === 0 ? diem.toFixed(1).replace('.0', '') : Math.floor(diem)), conLuot = () => s.stat(1, k === 1 ? `${bi}/3` : `${Math.min(luot + 1, tong)}/${tong}`);
  const datBat = () => { bat = Array.from({ length: soBat }, (_, i) => { const m = [14, 22, 29, 34][i] + rand(-3, 3), x = (i % 2 ? 1 : -1) * rand(1.2, 6.4) * (m / 24); return { x, m, hx: x, hm: m, look: 1 + i, chay: false, buoc: 0 }; }); };
  const datAo = () => { ao = [0, 1, 2, 3].map((i) => { const tu = 24 + i * 42 + rand(-5, 6) + (l > 1 ? 2 : 0); return { tu, den: tu + [7, 10, 13, 15][l] }; }).slice(0, [2, 3, 4, 4][l]); };
  const moiLuot = () => { if (k === 3 && luot) luotCat++; pha = 'gay'; t = 0; w0 = Math.random() * 2; suc = 0; dang = false; gio = l > 1 && k !== 3 ? rand(-1, 1) * (l === 3 ? 0.055 : 0.04) : 0; if (k === 1 && luot % 2 === 0) datBat(); if (k === 4) { const xaDich = [[12, 20], [15, 28], [16, 32], [18, 35]][l]; moc = { m: rand(xaDich[0], xaDich[1]), x: rand(-1, 1) * [1.5, 3, 4, 5][l] }; } conLuot(); viet(); };
  if (k === 3) datAo(); if (k === 1) datBat();
  /** Kim lực chạy lên chạy xuống, từ 0 đến 1. */
  const luc = () => { const v = ((t + w0) * kim) % 2; return v > 1 ? 2 - v : v; };
  const ket = (thang: boolean, sub: string) => { over = true; if (thang) { vui = 3; sfx.reo(); chuBay('Đạt rồi!', s.h * 0.4, '#ffd23f', 36, 1.3); } s.finish(k === 0 ? Math.round(diem * 10) / 10 : Math.floor(diem), sub, 1.6, thi || thang); };
  const xongLuot = () => {
    luot++; if (k === 1) { if (diem >= dich && !thi) return ket(true, `bị bắt ${bi} lần`); if (bi >= 3) return ket(false, 'bị bắt đủ ba lần'); }
    else if (!thi && diem >= dich) return ket(true, `${luot} lần đánh`); else if (luot >= tong) return ket(diem >= dich, k === 0 ? 'cú xa nhất' : `sau ${tong} lần đánh`);
    moiLuot();
  };
  const cham = () => {
    if (over) return; vung = 1; if (pha === 'gay') { if (t < 0.12) return; suc = luc(); pha = 'bat'; t = 0; dau = false; phat('khang', { to: 0.4, cao: 5 }); phat('ne', { to: 0.25 }); return; }
    if (pha !== 'bat' || dang) return; const e = t - TB; dang = true;
    if (Math.abs(e) > cua) { vung = 1; phat('vut', { to: 0.6 }); chuBay(e < 0 ? 'Vụt sớm quá!' : 'Vụt muộn rồi!', s.h * 0.5, '#ffb0a0', 25, 0.9); return; }
    const q = e / cua; goc = q * 0.3 + gio + rand(-0.02, 0.02); d1 = Math.max(4, (5 + suc * (XA - 5)) * (1 - q * q * 0.28)); x1 = d1 * Math.sin(goc); T = 0.95 + d1 * 0.021; cao = 2 + d1 * 0.16; pha = 'bay'; t = 0; phat('khang', { to: 1 }); phat('vut', { to: 0.5, tre: 0.05, cao: 3 }); s.shake(0.08); if (Math.abs(q) < 0.3) chuBay('Trúng giữa khăng!', s.h * 0.5, '#b9f07c', 23, 0.6);
    if (k === 1) for (const b of bat) { b.chay = false; }
  };
  const TB = 0.62; // khăng bật lên rồi rơi về ngang tầm tay sau chừng này giây
  const roi = () => { // khăng con chạm đất
    pha = 'nam'; t = 0; phat('roi', { to: 0.6 }); phat('go2', { to: 0.4 }); const p = cho(kc.x, kc.m); s.puff(p.x, p.y, 6, 4 * p.k + 2); nay = 1; const m = Math.round(kc.m * 10) / 10, chu = `${m.toFixed(1).replace('.', ',')} mét`; let hay = m > XA * 0.8;
    if (k === 0) { const hon = m > diem; ketQua = hon && luot ? `${chu}, xa hơn rồi!` : chu; diem = Math.max(diem, m); }
    else if (k === 1) { diem++; ketQua = 'Không ai bắt được!'; hay = true; }
    else if (k === 2) { diem += Math.floor(m); ketQua = `+${Math.floor(m)} điểm`; }
    else if (k === 3) { const toi = diem + m, u = ao.find((a) => toi > a.tu && toi < a.den); if (u) { sfx.splash(); ketQua = 'Rơi xuống ao, đánh lại!'; hay = false; } else { diem = toi; doan.push(toi); ketQua = `Tới mốc ${Math.floor(diem)} mét`; } }
    else { const lech = Math.hypot(kc.m - moc.m, (kc.x - moc.x) * 1.2), r = [2.2, 4, 6.2].findIndex((q) => lech < q * [1.25, 1.08, 1, 0.94][l]), d = r < 0 ? 0 : 3 - r; diem += d; ketQua = d === 3 ? 'Trúng tâm! +3' : d ? `Vào vòng, +${d}` : kc.m > moc.m ? 'Hơi xa đích' : 'Chưa tới đích'; hay = d === 3; if (d) sfx.pickup(); }
    viet(); if (hay) { vui = 1.4; phat('reo', { to: 0.5 }); } chuBay(ketQua, s.h * 0.44, ketQua.startsWith('Rơi') || ketQua.startsWith('Chưa') || ketQua.startsWith('Hơi') ? '#ffe0b0' : '#ffd23f', 27, 1.2);
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); vung = Math.max(0, vung - dt * 3.6); nay = Math.max(0, nay - dt * 3); if (!tren0) { tren0 = 1; moiLuot(); } if (over) return; t += dt;
    if (pha === 'gay') { kc.x = 0; kc.m = 0; kc.h = 0; kc.a = 0.2; return; }
    if (pha === 'bat') { const u = t / TB; kc.h = 1.15 * (1.9 * u * 2 - (u * 2) ** 2 * 0.72) * 0.62; kc.a += dt * 13; if (kc.h < 0) { kc.h = 0; pha = 'hut'; t = 0; phat('roi', { to: 0.4 }); if (!dang) chuBay('Quên vụt rồi!', s.h * 0.5, '#ffb0a0', 25, 0.9); sfx.miss(); if (k === 1) { bi++; conLuot(); } } return; }
    if (pha === 'hut') { if (t > 1.1) xongLuot(); return; }
    if (pha === 'bay') {
      const u = clamp(t / T, 0, 1); kc.m = d1 * u; kc.x = x1 * u; kc.h = 0.6 * (1 - u) + cao * 4 * u * (1 - u) * 0.62; kc.a += dt * 17;
      if (k === 1) for (const b of bat) { const dx = x1 - b.x, dm = d1 * Math.cos(goc) - b.m, d = Math.hypot(dx, dm); b.chay = t > 0.3 && d > 0.25 && d < 13; if (b.chay) { const v = nhanhBat * dt; b.x += (dx / d) * Math.min(v, d); b.m += (dm / d) * Math.min(v, d); b.buoc += dt * 12; if (Math.random() < dt * 5) phat('buoc', { to: 0.14 }); } if (u > 0.93 && d < 0.95) { bi++; pha = 'hut'; t = -0.5; kc.h = 1.4; b.chay = false; phat('bat', { to: 1 }); phat('oa', { to: 0.5 }); chuBay(`${NGUOI[b.look].may} bắt được rồi!`, s.h * 0.44, '#ffb0a0', 27, 1.2); conLuot(); return; } }
      if (u >= 1) roi(); return;
    }
    if (pha === 'nam') { if (k === 3) chan = clamp((t - 0.8) / 0.7, 0, 1); if (k === 1) for (const b of bat) { b.chay = false; b.x = lerp(b.x, b.hx, Math.min(1, dt * 2)); b.m = lerp(b.m, b.hm, Math.min(1, dt * 2)); } if (t > 1.6) { chan = 0; xongLuot(); } }
  };
  const veBai = (c: Ctx) => {
    const { w } = s, mep = k === 3 ? Math.max(0, doan.length ? diem - (pha === 'nam' && t < 0.8 ? 0 : 0) : 0) : 0;
    if (k === 3) { // ao và mốc nằm theo quãng đường đã đi
      const goc0 = pha === 'nam' || pha === 'bay' || pha === 'bat' ? truoc : mep; for (const a of ao) { const p = cho(0, a.tu - goc0), q = cho(0, a.den - goc0); if (a.den - goc0 < 1 || a.tu - goc0 > 60) continue; const y0 = a.tu - goc0 < 0 ? dat0() + 20 : p.y; c.fillStyle = '#5b9fb0'; c.strokeStyle = '#6b4a2c'; c.lineWidth = 4; c.beginPath(); c.ellipse(w / 2, (y0 + q.y) / 2, w * 0.42 * ((p.k + q.k) / 2) ** 0.4, Math.max(5, (y0 - q.y) / 2), 0, 0, TAU); c.fill(); c.stroke(); chuThuong(c, 'ao', w / 2, (y0 + q.y) / 2, 15, '#eaf7fa'); }
      if (Number.isFinite(s.goal)) { const g = dich - goc0; if (g > 1 && g < 60) { const p = cho(0, g); for (const h of [-1, 1]) laCo(c, w / 2 + h * w * 0.36 * p.k ** 0.5, p.y, 100 * p.k + 14, '#d3262f', clock); chuVien(c, 'Đích', w / 2, p.y - 6, 15); } }
    } else for (let m = 5; m <= 40; m += 5) { const p = cho(0, m), n = w * 0.47 * p.k ** 0.35; c.strokeStyle = m % 10 ? 'rgba(255,253,246,.35)' : 'rgba(255,253,246,.8)'; c.lineWidth = Math.max(1.4, 5 * p.k); c.beginPath(); c.moveTo(w / 2 - n, p.y); c.lineTo(w / 2 + n, p.y); c.stroke(); if (m % 10 === 0) chuVien(c, `${m}`, w / 2 - n + 14, p.y - 9, 13, '#fffdf6'); }
    if (k === 0 && Number.isFinite(dich)) { const p = cho(0, dich), n = w * 0.47 * p.k ** 0.35; c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([9, 6]); c.beginPath(); c.moveTo(w / 2 - n, p.y); c.lineTo(w / 2 + n, p.y); c.stroke(); c.setLineDash([]); laCo(c, w / 2 + n, p.y, 38, '#d3262f', clock); if (diem > 0) { const q = cho(0, diem); chuVien(c, '▲', w / 2, q.y + 3, 13, '#b9f07c'); } }
    if (k === 4) { const p = cho(moc.x, moc.m); for (const [r, m] of [[6.2, '#1f6f66'], [4, '#fffdf6'], [2.2, '#c23a24']] as const) { const R = r * [1.25, 1.08, 1, 0.94][l]; c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = 2; const y1 = cho(0, moc.m + R).y, y2 = cho(0, Math.max(0.5, moc.m - R)).y; c.beginPath(); c.ellipse(p.x, (y1 + y2) / 2, R * p.k * w * 0.088, (y2 - y1) / 2, 0, 0, TAU); c.fill(); c.stroke(); } laCo(c, p.x, p.y, 60 * p.k + 22, '#ffd23f', clock, '#c23a24'); }
  };
  let truoc = 0;
  // ---------- Sân 3D ----------
  let xaM = 0, luotCat = 0;
  const ve3 = (d: San3D, c: Ctx, dt: number) => {
    const bayR = pha === 'bay' || pha === 'nam' || (pha === 'hut' && kc.m > 0), goc0 = pha === 'gay' ? (k === 3 ? diem : 0) : truoc; xaM = lerp(xaM, pha === 'bay' ? 1 : pha === 'nam' ? 0.55 : 0, Math.min(1, dt * 3));
    // Vạch mét, ao, đích
    if (k === 3) { for (const a of ao) { const tu = a.tu - goc0, den = a.den - goc0; if (den < -4 || tu > 46) continue; d.vat('ao', matAo, d.P(0, -(tu + den) / 2), 0, [5.6, 1, (den - tu) / 2]); d.chu('ao', d.P(0, -(tu + den) / 2, 0.3), 16, '#eaf7fa'); } if (Number.isFinite(s.goal)) { const g = dich - goc0; if (g > 0 && g < 46) { for (const q of [-1, 1]) d.vat('co', laCoDo, d.P(q * 3.2, -g), 0, 1.7); d.vet(d.P(-3.2, -g), d.P(3.2, -g), 0.12, '#ffd23f'); d.chu('Đích', d.P(0, -g, 1.2), 17, '#ffd23f'); } } }
    for (let m = 10; m <= 40; m += 10) if (k !== 3) d.chu(String(m), d.P(-4.7, -m, 0.25), 15, '#fffdf6');
    if (k === 0 && Number.isFinite(dich)) { d.vet(d.P(-4.4, -dich), d.P(4.4, -dich), 0.14, '#ffd23f', 0.95, 0.35); for (const q of [-1, 1]) d.vat('co', laCoDo, d.P(q * 4.5, -dich), 0, 1.6); if (diem > 0) { d.vat('coxa', laCoDo, d.P(-0.4, -diem), 0, 0.7); } }
    if (k === 4) { const p = d.P(moc.x, -moc.m), he = [1.25, 1.08, 1, 0.94][l]; [[6.2, '#1f6f66'], [4, '#fffdf6'], [2.2, '#c23a24']].forEach(([r, m], i) => d.vong(p, (r as number) * he, m as string, (r as number) * he, 0.9, 0.024 + i * 0.006)); d.vat('co', laCoDo, p, 0, 1.9); }
    if (k === 1) for (const b of bat) { d.kid(b.x, -b.m, 1.3, NGUOI[b.look].look, { view: 'front', stride: b.buoc, running: b.chay, arm: 0, mood: 'vui' }, { id: `b${b.look}`, yaw: b.chay ? undefined : Math.atan2(-b.x, b.m), dang: b.chay ? { tay: [[-16, -92], [16, -92]] } : { tay: [[-15, -56], [15, -56]] } }); if (pha === 'gay' && l < 2) d.vong(d.P(b.x, -b.m), 3.4, '#c23a24', 0.1, 0.5); if (b.chay && Math.random() < 0.2) d.bui(b.x, -b.m, 1); }
    // Khăng con
    d.vat('lo', loKhang, d.P(0.42, 0)); let K: V3;
    if (!bayR) { K = d.P(0.42, -0.02, 0.05 + kc.h * 0.82); const o = d.vat('khang', khangCon3, K, 0, 1.35); o.rotation.set(0, 1.2, pha === 'bat' ? kc.a : 0.35); }
    else { const hh = 0.07 + kc.h + (pha === 'nam' ? Math.sin(nay * Math.PI) * 0.35 : 0); K = d.P(kc.x, -kc.m, hh); const o = d.vat('khang', khangCon3, K, 0, 2); o.rotation.set(0, 0.6, kc.a); d.bongDat(d.P(kc.x, -kc.m), 0.26); if (pha === 'bay') for (let i = 1; i < 11; i++) { const u = Math.max(0, t / T - i * 0.03); d.qua(d.P(x1 * u, -d1 * u, 0.07 + 0.6 * (1 - u) + cao * 4 * u * (1 - u) * 0.62), 0.075 - i * 0.006, '#fffdf6'); } if (pha === 'nam') d.vong(d.P(kc.x, -kc.m), 0.5 + 0.1 * Math.sin(clock * 9), '#ffd23f', 0.07); }
    // Người đánh
    const v = Math.sin(vung * Math.PI), xoay = pha === 'gay' ? 0 : dang || pha === 'bay' ? lerp(1.3, -1.2, clamp((1 - vung) * 2.2, 0, 1)) : 1.3, gay_ = pha === 'gay';
    const n = d.deo(-0.18, 0.12, 1.3, BI, { nhun: gay_ ? 0.42 : 0.12, chan: [[-13, -3], [12, -3]], tay: gay_ ? [[-12, -34], [20, -28]] : [[-20, -44], [lerp(30, 6, clamp(1.3 - xoay, 0, 2.5) / 2.5), -58 - v * 8]], siet: true, mood: vui > 0 ? 'cuoi' : 'vui' }, { yaw: Math.PI - (gay_ ? 0.2 : xoay * 0.35), id: 'ta', do_: gay_ ? 0.3 : 0.05 });
    if (n) { const t0 = n.tay(1), g: V3 = gay_ ? [0.55, -0.62, -0.28] : [Math.sin(xoay) * 0.95, 0.12 + (pha === 'bat' && !dang ? 0.4 : 0), -Math.cos(xoay) * 0.95], L = Math.hypot(...g), q = (z: number): V3 => [t0[0] + (g[0] / L) * z, Math.max(0.03, t0[1] + (g[1] / L) * z), t0[2] + (g[2] / L) * z]; d.gay(q(-0.1), q(0.56), 0.021, '#c98a4a'); d.gay(q(-0.1), q(0.06), 0.024, '#c23a24'); }
    if (pha === 'bat') { const e = t - TB, gan = Math.abs(e) < cua, q = d.man(gan ? K : d.P(0.42, -0.02, 0.62)), px = d.tiLe(K); if (l < 3 || s.fresh || gan) { c.strokeStyle = gan ? '#ffd23f' : 'rgba(255,253,246,.8)'; c.lineWidth = gan ? 7 : 4; c.beginPath(); c.arc(q[0], q[1], px * (0.24 + Math.max(0, -e) * 0.62), 0, TAU); c.stroke(); } }
    if (k !== 1) for (const [i, q] of [-1, 1].entries()) d.tu(q * 1.9, 1.1 - i * 0.5, 1.28, NGUOI[5 + i].look, vui > 0 ? 'reo' : i ? 'votay' : 'chong', { id: `x${i}`, yaw: -q * 1.2 + Math.PI * 0, net: 'cuoi2', noi: vui > 0 }); else d.tu(-1.9, 1, 1.28, NGUOI[6].look, vui > 0 ? 'reo' : 'chong', { id: 'x0', yaw: 1.4, net: 'cuoi2' });
  };
  const veKhang = (c: Ctx) => { const xa = pha === 'bay' || pha === 'nam' || (pha === 'hut' && kc.m > 0), h0 = H(); if (!xa) { const x = s.w / 2 + h0 * 0.36, y = dat0() - 6; shade(c, x, y + 3, 14); c.fillStyle = '#6b4326'; c.beginPath(); c.ellipse(x, y + 3, h0 * 0.15, h0 * 0.035, 0, 0, TAU); c.fill(); khangCon(c, x, y - 6 - kc.h * h0 * 0.62, h0 * 0.23, pha === 'bat' ? kc.a : -0.35); return { x, y: y - 6 - kc.h * h0 * 0.62 }; } const p = cho(kc.x, kc.m), S = h0 * 0.25 * Math.max(0.3, p.k ** 0.7); shade(c, p.x, p.y, S * 0.5); if (pha === 'bay') for (let i = 1; i < 9; i++) { const u = Math.max(0, t / T - i * 0.035), q = cho(x1 * u, d1 * u), hh = 0.6 * (1 - u) + cao * 4 * u * (1 - u) * 0.62; c.fillStyle = `rgba(255,253,246,${0.75 - i * 0.08})`; c.beginPath(); c.arc(q.x, q.y - hh * q.k * s.h * 0.085 - 3, Math.max(1.4, 5 * q.k ** 0.5 - i * 0.2), 0, TAU); c.fill(); } khangCon(c, p.x, p.y - kc.h * p.k * s.h * 0.085 - (pha === 'nam' ? Math.sin(nay * Math.PI) * 9 : 0) - 3, S, kc.a); return p; };
  const vach = (c: Ctx) => { if (k === 3) return; for (let m = 5; m <= 40; m += 5) { c.fillStyle = m % 10 ? 'rgba(255,253,246,.45)' : 'rgba(255,253,246,.9)'; c.fillRect(-4.4, -m - 0.05, 8.8, m % 10 ? 0.07 : 0.12); } };
  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'dong', nghieng: s.h > s.w ? 21 : 17, met: () => 1, khung: () => { const x = 1.5 + xaM * 2.2; return [-x, -1.4 - xaM * 2.4, x, 0.9 + xaM * 1.2]; }, rong: () => [-6.6, -45, 6.6, 3], cao: 1.5, sat: 1, theo: 1, le: s.h > s.w ? [0.3, 0.2] : [0.2, 0.2], cat: () => luotCat, vach, ve: ve3 },
    paint(c, w, h) {
      sky(c, w, h * 0.36, [[0, '#86cbe8'], [1, '#fdf0cc']]); cloud(c, w * 0.24, h * 0.15, w * 0.26); cloud(c, w * 0.8, h * 0.19, w * 0.2); hills(c, w, h * 0.335, h * 0.06, '#8fb58c', seeded(6)); paddies(c, w, h * 0.33, h * 0.42, seeded(3)); house(c, w * 0.16, h * 0.352, w * 0.2); bamboo(c, w * 0.9, h * 0.36, w * 0.22, h * 0.13, seeded(5)); haystack(c, w * 0.72, h * 0.358, h * 0.045, seeded(4)); buffalo(c, w * 0.42, h * 0.356, h * 0.03, 1);
      c.fillStyle = '#9fba5c'; c.fillRect(0, h * 0.415, w, h); const y0 = h * 0.348, g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, '#c4b271'); g.addColorStop(0.35, '#d6ab6c'); g.addColorStop(1, '#c98f55'); c.fillStyle = g; c.beginPath(); c.moveTo(w * 0.26, y0); c.lineTo(w * 0.74, y0); c.lineTo(w * 1.5, h); c.lineTo(-w * 0.5, h); c.fill(); const r = seeded(9); for (let i = 0; i < 46; i++) { const v = r() ** 1.6, y = lerp(h * 0.37, h, v); c.fillStyle = i % 3 ? 'rgba(110,130,60,.5)' : 'rgba(110,70,30,.3)'; c.beginPath(); c.ellipse(r() * w, y, 3 + v * 11, 1 + v * 3.4, 0, 0, TAU); c.fill(); }
    },
    frame(dt, c) {
      if (pha === 'gay') truoc = diem; step(dt); const { w, h } = s, h0 = H(); if (!s.ve3(c)) { veBai(c);
      if (k === 1) [...bat].sort((a, b) => b.m - a.m).forEach((b) => { const p = cho(b.x, b.m), hh = Math.max(34, h0 * 1.02 * p.k ** 0.72); shade(c, p.x, p.y, hh * 0.2); kid(c, p.x, p.y, hh, NGUOI[b.look].look, { view: 'front', stride: b.chay ? b.buoc : 0, running: b.chay, arm: b.chay ? 0.9 : 0.4, mood: 'vui' }); if (pha === 'gay' && l < 2) { c.strokeStyle = 'rgba(194,58,36,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, w * 0.088 * p.k * 3.4, 9 + 16 * p.k, 0, 0, TAU); c.stroke(); } });
      const xa = pha === 'bay' || pha === 'nam' || (pha === 'hut' && kc.m > 0); if (xa) veKhang(c);
      const x = w / 2 - h0 * 0.16, y = dat0(), v = Math.sin(vung * Math.PI), kxa = pha === 'nam' && k === 3 ? chan : 0; c.globalAlpha = 1 - kxa * 0.7; shade(c, x, y, h0 * 0.22);
      const tx = lerp(24, 31, v), ty = lerp(-44, -52, v), m = h0 / 100, goc2 = pha === 'gay' ? 1.15 : pha === 'bat' && !dang ? -0.5 : lerp(-0.5, 0.9, v); if (vung > 0) { c.strokeStyle = 'rgba(255,250,230,.6)'; c.lineWidth = 7; c.beginPath(); c.arc(x + tx * m, y + ty * m, h0 * 0.42, -0.9, 0.7); c.stroke(); }
      deo(c, x, y, h0, BI, { view: 'back', nhun: pha === 'gay' ? 0.28 : 0.12, nga: pha === 'gay' ? 0.16 : v * 0.14, chan: [[-13, -3], [12, -3]], tay: [[-19, -38], [tx, ty]], siet: true }); gayCam(c, tayO(x, y, h0, 1), h0, goc2); c.globalAlpha = 1;
      if (!xa) { const p = veKhang(c); if (pha === 'bat') { const e = t - TB, gan = Math.abs(e) < cua, yy = dat0() - 6 - 0.62 * h0 * 0.62 * 1.15; c.strokeStyle = gan ? '#ffd23f' : 'rgba(255,253,246,.75)'; c.lineWidth = gan ? 7 : 4; const r = h0 * (0.17 + Math.max(0, -e) * 0.4); if (l < 3 || s.fresh || gan) { c.beginPath(); c.arc(p.x, gan ? p.y : yy, r, 0, TAU); c.stroke(); } } } }
      // Thước lực: chạm lúc kim ở đâu thì khăng bay xa chừng ấy
      s.tren(c, () => { const gx = w * 0.9, gy0 = h * 0.76, gh = h * 0.27; if (pha === 'gay' || pha === 'bat') { c.fillStyle = INK; c.beginPath(); c.roundRect(gx - 15, gy0 - gh - 4, 30, gh + 8, 15); c.fill(); const g = c.createLinearGradient(0, gy0, 0, gy0 - gh); g.addColorStop(0, '#fbe7bf'); g.addColorStop(0.6, '#f2b84b'); g.addColorStop(1, '#c23a24'); c.fillStyle = g; c.beginPath(); c.roundRect(gx - 11, gy0 - gh, 22, gh, 11); c.fill(); for (let q = 10; q <= 40; q += 10) chuVien(c, String(q), gx - 28, gy0 - gh * clamp((q - 5) / (XA - 5), 0, 1), 13, '#fffdf6'); const v2 = pha === 'gay' ? luc() : suc, yy = gy0 - gh * v2; c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(gx - 18, yy - 6, 36, 12, 6); c.fill(); c.stroke(); chuVien(c, 'mét', gx, gy0 + 18, 12, '#fffdf6'); }
      if (gio && pha !== 'nam') { muiTen(c, w * 0.12, h * 0.3, gio > 0 ? 0 : Math.PI, 11 + Math.abs(gio) * 160, '#a9dcff'); chuVien(c, 'gió', w * 0.12, h * 0.265, 13, '#fffdf6'); }
      if (k === 4 && pha === 'gay') chuVien(c, `Đích ở mốc ${Math.round(moc.m)} mét`, w / 2, h * 0.24, 19, '#fffdf6'); else if (k === 3) { const xx = w * 0.1, W = w * 0.8, yy = h * 0.225, D = thi ? Math.max(200, diem + 20) : dich; c.fillStyle = INK; c.beginPath(); c.roundRect(xx - 4, yy - 9, W + 8, 18, 9); c.fill(); c.fillStyle = '#e9cf9b'; c.beginPath(); c.roundRect(xx, yy - 5, W, 10, 5); c.fill(); for (const a of ao) if (a.tu < D) { c.fillStyle = '#3f8fa8'; c.fillRect(xx + (W * a.tu) / D, yy - 5, (W * (Math.min(D, a.den) - a.tu)) / D, 10); } for (const q of doan) { c.fillStyle = '#c23a24'; c.beginPath(); c.arc(xx + W * Math.min(1, q / D), yy, 4, 0, TAU); c.fill(); } laCo(c, xx + W * Math.min(1, diem / D), yy + 3, 28, '#d3262f', clock); chuVien(c, thi ? `${Math.floor(diem)} mét` : `${Math.floor(diem)} trên ${dich} mét`, w / 2, yy + 25, 15, '#fffdf6'); } });
      nutTo(c, w * 0.14, h * 0.885, w * 0.72, Math.min(70, h * 0.095), pha === 'gay' ? 'Gẩy khăng' : pha === 'bat' ? 'Vụt!' : '…', pha === 'gay' ? '#1f6f66' : pha === 'bat' ? '#c23a24' : '#7a6a58', pha === 'bat' && dang ? 1 : 0, 24);
      if (!over) s.prompt(s.fresh && luot < 2 ? (pha === 'gay' ? (dau ? (k === 4 ? 'Chạm khi kim chỉ đúng số mét của đích' : 'Chạm khi kim lên gần số 40') : 'Kim càng cao thì khăng bay càng xa') : pha === 'bat' && !dang ? 'Vòng sáng đổi vàng thì vụt!' : '') : '');
    },
    down() { cham(); },
    space(d) { if (d) cham(); },
    chamMan: true, tam: () => s.san ? (pha === 'bay' || pha === 'nam' || (pha === 'hut' && kc.m > 0) ? [kc.x, -kc.m] : [0, 0]) : [s.w / 2, pha === 'bay' || pha === 'nam' ? s.h * 0.5 : dat0() - H() * 0.6],
    soi: () => ({ pha, luc: luc(), t, TB, dang, moc, gio, bat, diem, ao, kim, over, XA, cua }),
  };
}

const canh = (c: Ctx, w: number, h: number) => { c.fillStyle = '#a9dbe6'; c.fillRect(0, 0, w, h * 0.42); c.fillStyle = '#d6ab6c'; c.fillRect(0, h * 0.42, w, h); };
/** Khăng cái nằm trong nắm tay `t`, chĩa theo góc `a`. */
const gayCam = (c: Ctx, t: [number, number], cao: number, a: number) => gayTay(c, t, cao, a, 0.42, 0.05, '#c98a4a');
const nguoi = (c: Ctx, w: number, h: number) => { deo(c, w * 0.24, h * 0.95, h * 0.62, BI, { view: 'back', nga: 0.12, tay: [[-19, -38], [31, -52]], siet: true }); gayCam(c, tayO(w * 0.24, h * 0.95, h * 0.62, 1), h * 0.62, -0.32); };
export const info: Info = {
  id: 'danh-khang', stats: ['mét', 'lượt'], auto: false, lead: 'Đánh khăng, tớ được', unit: 'mét', nguoi: [1, 2, 3, 4], luotGiay: 0, goals: [1, 1, 1, 1], goalText: () => '', nhuongText: () => 'Ván sau kim chạy chậm lại một chút',
  titles: ['Khăng rơi mất rồi', 'Gẩy khéo ghê', 'Vụt đâu trúng đó', 'Khăng bay qua ngọn tre', 'Vua đánh khăng'],
  kieu: [
    { ten: 'Đánh xa', loi: 'Mỗi người 3 lượt, lấy cú xa nhất.', lead: 'Đánh khăng, tớ vụt xa', unit: 'mét', dich: (l) => `Xa ${String(DICH[0][l]).replace('.', ',')} mét${['', ', kim chạy nhanh hơn', ', kim nhanh, có gió', ', kim rất nhanh, gió mạnh'][l]}`, hinh: (c, w, h) => { canh(c, w, h); nguoi(c, w, h); khangCon(c, w * 0.72, h * 0.2, h * 0.22, 0.5); c.strokeStyle = '#fffdf6'; c.lineWidth = 2.5; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(w * 0.45, h * 0.5); c.quadraticCurveTo(w * 0.55, h * 0.24, w * 0.66, h * 0.21); c.stroke(); c.setLineDash([]); } },
    { ten: 'Có người bắt', stats: ['lần', 'bị bắt'], loi: 'Đánh vào chỗ trống. Bạn bên kia bắt được trước khi khăng chạm đất 3 lần là hết.', lead: 'Đánh khăng không bị bắt, tớ được', unit: 'lần', dich: (l) => `Thoát ${DICH[1][l]} lần${['', ', các bạn bắt nhanh hơn', ', thêm một bạn bắt', ', các bạn bắt rất nhanh'][l]}`, hinh: (c, w, h) => { canh(c, w, h); nguoi(c, w, h); for (const [i, x] of [[1, 0.58], [2, 0.84]]) kid(c, w * x, h * (0.72 + i * 0.05), h * 0.42, NGUOI[i].look, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' }); khangCon(c, w * 0.7, h * 0.16, h * 0.18, -0.5); } },
    { ten: 'Tính điểm', stats: ['điểm', 'lượt'], loi: 'Mỗi mét một điểm. Đánh 5 lần rồi cộng lại.', lead: 'Đánh khăng tính điểm, tớ được', unit: 'điểm', dich: (l) => `Đủ ${DICH[2][l]} điểm`, hinh: (c, w, h) => { canh(c, w, h); [0.94, 0.72, 0.57, 0.47].forEach((y, i) => { c.strokeStyle = '#fffdf6'; c.lineWidth = 3 - i * 0.5; c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }); chuVien(c, '10', w * 0.8, h * 0.82, h * 0.17); chuVien(c, '20', w * 0.8, h * 0.63, h * 0.13); chuVien(c, '30', w * 0.8, h * 0.5, h * 0.1); nguoi(c, w, h); } },
    { ten: 'Đánh nối', loi: 'Khăng rơi đâu đánh tiếp từ đó, có 6 lần. Đừng để rơi xuống ao.', lead: 'Đánh khăng nối, tớ đi được', unit: 'mét', dich: (l) => `Nối ${DICH[3][l]} mét${['', ', đường có 3 cái ao', ', 4 cái ao', ', 4 cái ao rộng'][l]}`, hinh: (c, w, h) => { canh(c, w, h); c.fillStyle = '#5b9fb0'; c.beginPath(); c.ellipse(w * 0.62, h * 0.72, w * 0.16, h * 0.09, 0, 0, TAU); c.fill(); c.strokeStyle = '#fffdf6'; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(w * 0.36, h * 0.86); c.quadraticCurveTo(w * 0.42, h * 0.5, w * 0.46, h * 0.76); c.quadraticCurveTo(w * 0.64, h * 0.2, w * 0.82, h * 0.56); c.stroke(); c.setLineDash([]); khangCon(c, w * 0.84, h * 0.56, h * 0.16, 0.3); deo(c, w * 0.2, h * 0.95, h * 0.52, BI, { view: 'back' }); } },
    { ten: 'Tới đích', stats: ['điểm', 'lượt'], loi: 'Nhắm cho khăng rơi vào vòng. Trúng tâm 3 điểm, càng ra ngoài càng ít.', lead: 'Đánh khăng tới đích, tớ được', unit: 'điểm', dich: (l) => `Đủ ${DICH[4][l]} điểm${['', ', đích lúc gần lúc xa', ', có gió, đích xa hơn', ', gió mạnh, vòng nhỏ'][l]}`, hinh: (c, w, h) => { canh(c, w, h); for (const [r, m] of [[0.27, '#1f6f66'], [0.17, '#fffdf6'], [0.08, '#c23a24']] as const) { c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(w * 0.68, h * 0.66, w * r, h * r * 0.8, 0, 0, TAU); c.fill(); c.stroke(); } laCo(c, w * 0.68, h * 0.66, h * 0.42, '#ffd23f', 0, '#c23a24'); nguoi(c, w, h); } },
  ],
};
export const mount = (root: HTMLElement) => play(root, info, create);
