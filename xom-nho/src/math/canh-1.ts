// Cảnh của mười trò toán: nghe đếm, cho lợn ăn, mèo chia cá, chim sẻ, nhặt trứng, dê qua cầu, ếch nhảy, ong, tàu hỏa, xe khách.
import { BI, FRIENDS, HOA, INK, TEO, chicken, kid, type Ctx } from '../art/figures.ts';
import { bambooBridge, buffalo, dog, duck, goat, haystack, hills, lotus, paddies } from '../art/que.ts';
import { areca, bamboo, banana, banyan, cloud, communalHouse, grass, house, poly, seeded, sky } from '../art/scenery.ts';
import { keu } from '../am/vat.ts';
import { cho, huyHieu, luot, nay, nhun, tuoi } from './cham.ts';
import { CON, MAU, type Con, type DePic, type EchPic, type LonPic, type MeoPic, type NghePic, type OngPic, type SePic, type TauPic, type TrungPic, type XePic } from './de-moi.ts';
import { canh, den, hop, muot, pose, xong } from './khung.ts';
import type { Scene } from './scenes.ts';
import { conKeu, dangKeu, loa, ngheLai } from './tieng.ts';
import { bien, bong, ca, chu, dauTau, ech, hoaTo, lapLanh, lon, meo, ong, se, toOng, toaTau, trung, vi, xeKhach } from './ve-vat.ts';

const TAU = Math.PI * 2, { sin, cos, abs, PI, min, max, floor, ceil } = Math;
const tron = (c: Ctx, x: number, y: number, r: number, mau: string, vien = 0.6) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = mau; c.fill(); if (vien) { c.strokeStyle = INK; c.lineWidth = vien; c.stroke(); } };
const co = (c: Ctx, w: number, y0: number, y1: number, n: number, s: number, seed: number) => { const r = seeded(seed); for (let i = 0; i < n; i++) { const y = y0 + r() * (y1 - y0); grass(c, r() * w, y, s * (0.7 + r() * 0.6), r); } };

export function veCon(c: Ctx, con: Con, x: number, y: number, h: number, dir: number, t: number) {
  bong(c, x, y, h * 0.42);
  if (con === 'gagay') chicken(c, x, y, h, dir, t, false); else if (con === 'gamai') chicken(c, x, y, h * 0.84, dir, t, false, true); else if (con === 'vit') duck(c, x, y, h * 0.8, dir, t, '#fffaf0', false); else if (con === 'lon') lon(c, x, y, h * 0.86, dir, t);
  else if (con === 'meo') meo(c, x, y, h, dir, t); else if (con === 'cho') dog(c, x, y, h * 0.92, dir, t); else if (con === 'de') goat(c, x, y, h * 0.95, dir); else if (con === 'trau') buffalo(c, x, y, h * 0.86, dir, t); else ech(c, x, y, h * 0.72, dir, t);
}

const ngheDem = canh<NghePic>((c, w, h, n) => {
  const r = seeded(9); sky(c, w, h, [[0, '#5d86ad'], [0.45, '#f0bf92'], [0.7, '#fbe3b0']]); cloud(c, w * 0.2, n.y(20), w * 0.22, 'rgba(255,240,220,.6)'); hills(c, w, n.y(62), n.u * 14, '#8fae8b', r); bamboo(c, -8, n.y(66), w + 16, n.u * 18, r, '#5c8a5b');
  c.fillStyle = '#8fb357'; c.fillRect(0, n.y(64), w, h); house(c, n.x(4), n.y(72), n.u * 30, { tv: false }); haystack(c, n.x(92), n.y(80), n.u * 26, r); c.fillStyle = '#c99a62'; c.beginPath(); c.ellipse(w / 2, n.y(108), w * 0.7, n.u * 14, 0, 0, TAU); c.fill(); co(c, w, n.y(70), n.y(96), 40, n.u * 4, 5);
}, (c, p, k) => {
  const d = dangKeu(), lac = d ? sin(k.t * 34) * 1.1 : sin(k.t * 1.3) * 0.25, lo = xong(k), cac = [...new Set(p.chuoi)];
  bong(c, 50, 97, 32); const r = seeded(21);
  for (let i = 0; i < 9; i++) { const x = 26 + i * 6, g = (x - 50) * 0.16, cao = 40 + r() * 14; for (const [m, dd] of [[INK, 3], ['#8fae4c', 1.9]] as const) { c.strokeStyle = m; c.lineWidth = dd; c.beginPath(); c.moveTo(x, 97); c.quadraticCurveTo(x + g, 80, x + g * 2.6 + lac * 1.6, 97 - cao); c.stroke(); } }
  for (const [mau, lui] of [[INK, 0.9], ['#2f6b3a', 0], ['#4a8a48', -2.6]] as const) { const q = seeded(4); c.fillStyle = mau; for (let i = 0; i < 24; i++) { const a = q() * TAU, b = Math.sqrt(q()); c.beginPath(); c.ellipse(50 + cos(a) * b * 25 + lac * (0.6 + b), 74 + sin(a) * b * 17 - (lui < 0 ? 2.2 : 0), 8.4 + lui, 6 + lui, a, 0, TAU); c.fill(); } }
  if (!lo) { // chỉ thấy đôi mắt chớp chớp trong bụi
    if (d) { c.fillStyle = '#17351d'; c.beginPath(); c.ellipse(50 + lac, 76, 9, 6, 0, 0, TAU); c.fill(); for (const o of [-1, 1]) { tron(c, 50 + o * 3.4 + lac, 75.4, 2.1, '#fff8dc', 0.4); tron(c, 50 + o * 3.4 + lac, 75.6, 1, INK, 0); } }
    if (d) for (const o of [-1, 1]) for (let i = 0; i < 3; i++) { const q = ((k.t * 2.2 + i / 3) % 1); c.globalAlpha = 1 - q; c.strokeStyle = '#fff6dc'; c.lineWidth = 1.5; c.beginPath(); c.arc(50 + o * 20, 72, 8 + q * 16, o > 0 ? -0.6 : PI - 0.6, o > 0 ? 0.6 : PI + 0.6); c.stroke(); c.globalAlpha = 1; }
    if (d && loa.chu) bien(c, CON[d.con][1] + '!', 50, 42, 44, 12, '#fff6dc', 0, 7);
    const s = 1 - nhun('nghe') * 0.08; c.save(); c.translate(50, 102.6); c.scale(s, s); bien(c, 'Nghe lại', 0, 0, 40, 10.4, '#c23a24', 0, 5.6); c.restore(); cho(c, 'nghe', 50, 102.6, 20, { keu: () => ngheLai(p) }); cho(c, 'bui', 50, 74, 26, { keu: () => ngheLai(p) });
  } else cac.forEach((con, i) => { const x = 50 + (i - (cac.length - 1) / 2) * 30, q = muot(k.since / 0.4), y = 99 - hop(k, 5, i); veCon(c, con, x, y + (1 - q) * 8, 27, i % 2 ? -1 : 1, k.t); const n = p.chuoi.filter((z) => z === con).length; if (!p.do) bien(c, `${n} tiếng`, x, 104.6, 26, 8.4, '#fff6dc', 0, 5); cho(c, con, x, 88, 13, { keu: conKeu(con) }); });
  kid(c, 11, 107, 33, BI, pose(k, { arm: 0.85 })); kid(c, 90, 107, 30, HOA, pose(k, { arm: 0.75 }));
});

const choLon = canh<LonPic>((c, w, h, n) => {
  const r = seeded(14); sky(c, w, h, [[0, '#7cc0cf'], [0.5, '#e4eec9']]); cloud(c, w * 0.24, n.y(24), w * 0.24); hills(c, w, n.y(50), n.u * 12, '#9cc6a8', r); bamboo(c, -8, n.y(52), w * 0.7, n.u * 18, r, '#5f9160'); banana(c, n.x(8), n.y(60), n.u * 30);
  c.fillStyle = '#c99a62'; c.fillRect(0, n.y(54), w, h); c.fillStyle = 'rgba(120,76,30,.25)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(r() * w, n.y(58 + r() * 50), n.u * (2 + r() * 4), n.u * 0.8, 0, 0, TAU); c.fill(); } co(c, w, n.y(55), n.y(60), 16, n.u * 4, 2);
}, (c, p, k) => {
  const con = (id: string, x: number, y: number, hh: number, d: number, an: boolean) => { const j = nay(id, 3) + hop(k, 2.6, x); bong(c, x, y, hh * 0.5); lon(c, x, y - j, hh, d, k.t + x, an && k.mood !== 'dung'); cho(c, id, x, y - hh * 0.5, hh * 0.56, { keu: () => keu('lon', { to: 0.85 }), dem: true }); huyHieu(c, id, x - d * hh * 0.1, y - hh * 0.95 - j, hh * 0.2); };
  const mang = (x: number, y: number, w: number) => { poly(c, [x - w / 2, y - 3.4, x + w / 2, y - 3.4, x + w / 2 - 2, y + 2.6, x - w / 2 + 2, y + 2.6], '#8b5a2e', 0.8); poly(c, [x - w / 2 + 1.6, y - 2.6, x + w / 2 - 1.6, y - 2.6, x + w / 2 - 2.4, y - 0.8, x - w / 2 + 2.4, y - 0.8], '#d9b061'); };
  if (p.an2) { [p.an, p.an2].forEach((n, m) => { const x0 = m ? 75 : 25; mang(x0, 80, 44); for (let i = 0; i < n; i++) { const duoi = i >= 3, so = duoi ? n - 3 : min(3, n), x = x0 + ((i % 3) - (so - 1) / 2) * 15; con(`${m}-${i}`, x, duoi ? 100 : 75, 11.8, i % 2 ? -1 : 1, true); } }); kid(c, 50, 62, 26, FRIENDS[2], pose(k, { arm: 0.5 })); return; }
  // Chuồng lợn: chỉ thấy mái và tấm biển ghi cả đàn
  poly(c, [54, 66, 54, 46, 98, 46, 98, 66], '#4a2f20', 0.8); if (xong(k)) for (let i = 0; i < 2; i++) { c.save(); c.beginPath(); c.rect(55, 44, 42, 15); c.clip(); lon(c, 66 + i * 20, 68 - den(k) * 2, 20, i ? -1 : 1, k.t); c.restore(); }
  for (let i = 0; i < 7; i++) poly(c, [55 + i * 6.2, 66.5, 55 + i * 6.2, 55, 58.6 + i * 6.2, 55, 58.6 + i * 6.2, 66.5], i % 2 ? '#a97b3c' : '#bd8c48', 0.5); poly(c, [54, 60, 98, 60, 98, 62.4, 54, 62.4], '#8b5a2e', 0.5); poly(c, [48, 48, 58, 32, 94, 32, 104, 48], '#c79a4b', 0.9); c.strokeStyle = 'rgba(96,60,16,.45)'; c.lineWidth = 0.5; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(59 + i * 2.3, 33); c.lineTo(50 + i * 3.4, 47); c.stroke(); }
  if (p.tong) { bien(c, `Cả đàn: ${p.tong}`, 76, 40, 40, 9.6, '#fff6dc', 0, 6.2); if (xong(k)) bien(c, String(p.tong - p.an), 76, 57, 16, 10, '#c23a24', 0, 8); }
  mang(50, 85.5, 92); for (let i = 0; i < p.an; i++) { const duoi = i >= 5, so = duoi ? p.an - 5 : min(5, p.an), x = 50 + ((i % 5) - (so - 1) / 2) * 19; con(`l${i}`, x, duoi ? 104.5 : 81.5, 14.8, i % 2 ? -1 : 1, true); }
  kid(c, 28, 62 - hop(k, 3), 27, FRIENDS[2], pose(k, { arm: 0.5 }));
});

const CA_MAU = ['#7fb3c4', '#f0a24a', '#e98a8a', '#9cc06a'];
const meoCa = canh<MeoPic>((c, w, h, n) => {
  const r = seeded(33); c.fillStyle = '#efc777'; c.fillRect(0, 0, w, h); poly(c, [0, n.y(52), w, n.y(52), w, 0, 0, 0], '#e7b75f'); c.strokeStyle = 'rgba(110,66,20,.28)'; c.lineWidth = 2; for (let y = n.y(52); y > 0; y -= n.u * 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  poly(c, [n.x(60), n.y(46), n.x(60), n.y(20), n.x(92), n.y(20), n.x(92), n.y(46)], '#9fd3dc', 2.4); c.save(); c.beginPath(); c.rect(n.x(60), n.y(20), n.u * 32, n.u * 26); c.clip(); hills(c, w, n.y(42), n.u * 8, '#8fb84b', r); areca(c, n.x(82), n.y(46), n.u * 22, 2); c.restore(); poly(c, [n.x(58), n.y(46), n.x(94), n.y(46), n.x(94), n.y(48.6), n.x(58), n.y(48.6)], '#8b5a2e', 2);
  c.fillStyle = '#c98a4e'; c.fillRect(0, n.y(52), w, h); c.strokeStyle = 'rgba(80,44,14,.3)'; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(0, n.y(52 + i * i * 1.4)); c.lineTo(w, n.y(52 + i * i * 1.4)); c.stroke(); }
}, (c, p, k) => {
  const keuM = () => keu('meo', { to: 0.85 }); meo(c, 22, 57 - hop(k, 4), 33, 1, k.t, k.mood === 'dung'); cho(c, 'meo', 22, 42, 15, { keu: keuM });
  c.fillStyle = 'rgba(80,40,10,.2)'; c.beginPath(); c.roundRect(5, 63, 92, 45, 6); c.fill(); c.fillStyle = '#5b9843'; c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.roundRect(4, 61, 92, 45, 8); c.fill(); c.stroke(); c.strokeStyle = 'rgba(220,240,180,.4)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(6, 83.5); c.lineTo(94, 83.5); for (let i = 0; i < 9; i++) { c.moveTo(12 + i * 10, 83.5); c.lineTo(17 + i * 10, 63); c.moveTo(12 + i * 10, 83.5); c.lineTo(17 + i * 10, 104); } c.stroke();
  const q = luot.q!, chonSo = p.ca === 4 && q.options.length === 4 && q.options.every((o) => /^\d+$/.test(o)) && /Con cá/.test(q.ask);
  if (chonSo) { q.options.forEach((o, i) => { const x = i % 2 ? 72 : 28, y = i < 2 ? 73 : 94, id = `c${i}`, dung = xong(k) && i === q.right; if (dung) { c.fillStyle = 'rgba(255,214,60,.55)'; c.beginPath(); c.ellipse(x, y, 22, 10.5, 0, 0, TAU); c.fill(); } ca(c, x, y - nay(id, 3) - (dung ? hop(k, 4) : 0), 37, i % 2 ? -1 : 1, CA_MAU[i], o, k.t); cho(c, id, x, y, 15, { dap: o }); }); return; }
  if (p.so) { bien(c, p.so, 50, 80, 62, 25, '#fff6dc', 0, 17); ca(c, 17, 99, 18, 1, CA_MAU[0], '', k.t); ca(c, 83, 99, 18, -1, CA_MAU[1], '', k.t); return; }
  const n = p.ca ?? 6, cot = ceil(n / 2), rong = min(15, 86 / cot), sang = xong(k) ? muot(k.since / 0.5) : 0;
  for (let i = 0; i < cot; i++) { const x = 50 + (i - (cot - 1) / 2) * rong, doi = i * 2 + 1 < n; if (sang) { c.globalAlpha = sang; c.strokeStyle = doi ? '#ffe27a' : '#ff8f6b'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - rong * 0.46, 64, rong * 0.92, 39, 4); c.stroke(); c.globalAlpha = 1; } }
  for (let i = 0; i < n; i++) { const x = 50 + (floor(i / 2) - (cot - 1) / 2) * rong, y = i % 2 ? 94 : 73, id = `c${i}`; c.save(); c.translate(x, y - nay(id, 3)); c.rotate(-PI / 2 + sin(i * 7) * 0.12); ca(c, 0, 0, min(19, rong * 1.35), 1, CA_MAU[floor(i / 2) % 4], '', k.t); c.restore(); cho(c, id, x, y, max(5.5, rong * 0.5), { dem: true, keu: () => keu('meo', { to: 0.35, ban: 0 }) }); huyHieu(c, id, x, y - nay(id, 3), 3.4); }
});

const chimSe = canh<SePic>((c, w, h, n) => {
  const r = seeded(18); sky(c, w, h, [[0, '#62b3c6'], [0.6, '#dcefd0']]); cloud(c, w * 0.7, n.y(26), w * 0.26); cloud(c, w * 0.16, n.y(34), w * 0.18); hills(c, w, n.y(80), n.u * 12, '#9cc6a8', r); bamboo(c, -8, n.y(82), w + 16, n.u * 14, r, '#5f9160'); communalHouse(c, w / 2, n.y(94), n.u * 74); c.fillStyle = '#cf8463'; c.fillRect(0, n.y(93.4), w, h); c.strokeStyle = 'rgba(80,30,16,.25)'; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, n.y(94 + i * i)); c.lineTo(w, n.y(94 + i * i)); c.stroke(); }
}, (c, p, k) => {
  const t = tuoi(), bay = p.bay ?? 0, toi = p.toi ?? 0, keuS = () => keu('se', { to: 0.7, dai: 0.9 });
  if (p.cay) { // số chim trong cây ghi ở biển, chim bay ra bay vào thì đếm
    c.save(); c.translate(38 + sin(k.t * 1.2) * 0.3, 0); banyan(c, 0, 106, 74, seeded(6)); c.restore(); if (xong(k)) for (let i = 0; i < 5; i++) se(c, 22 + i * 8, 58 + (i % 2) * 8, 8, i % 2 ? -1 : 1, k.t + i); bien(c, `Trong cây: ${p.co}`, 37, 86, 50, 10.5, '#fff6dc', 14, 6.2);
    const m = bay || toi; for (let i = 0; i < m; i++) { const q = bay ? muot((t - 0.5 - i * 0.1) / 0.9) : 1, x = 80 + ((i % 2) * 2 - 1) * 7 + sin(k.t * 1.4 + i) * 1, y = 34 + floor(i / 2) * 14 + (i % 2) * 5 + sin(k.t * 2 + i * 2) * 1.2, dn = toi ? den(k, 0.6, i * 0.05) : 0, X = 42 + (x - 42) * q * (1 - dn), Y = 56 + (y - 56) * q * (1 - dn), id = `s${i}`; if (dn > 0.97) continue; se(c, X, Y - nay(id, 3), 10.5, bay ? 1 : -1, k.t + i * 0.3, true); cho(c, id, X, Y - 4, 7, { keu: keuS, dem: true }); huyHieu(c, id, X, Y - 12, 2.8); }
    return;
  }
  for (const x of [5, 95]) poly(c, [x - 1.2, 108, x - 1, 34, x + 1, 34, x + 1.2, 108], '#8b5a2e', 0.6); for (const y of [44, 62]) { poly(c, [y === 44 ? 1 : 1, y - 1.4, 9, y - 1.4, 9, y - 0.2, 1, y - 0.2], '#a97b3c', 0.4); poly(c, [91, y - 1.4, 99, y - 1.4, 99, y - 0.2, 91, y - 0.2], '#a97b3c', 0.4); c.strokeStyle = INK; c.lineWidth = 0.7; c.beginPath(); c.moveTo(5, y - 1); c.quadraticCurveTo(50, y + 4, 95, y - 1); c.stroke(); }
  const tong = p.co + toi; for (let i = 0; i < tong; i++) {
    const hang = tong <= 5 ? 1 : i < 5 ? 0 : 1, so = tong <= 5 ? tong : hang ? tong - 5 : 5, j = tong <= 5 ? i : i % 5, x = 50 + (j - (so - 1) / 2) * 16, v = (x - 5) / 90, y0 = (hang ? 62 : 44) - 1 + 10 * v * (1 - v), di = i >= p.co - bay && i < p.co, den_ = i >= p.co, id = `s${i}`; let X = x, Y = y0, b = false;
    if (di) { const q = max(0, t - 0.8 - (i - p.co + bay) * 0.14); if (q > 0) { b = true; X += q * q * 34 + q * 10; Y -= q * 26; } if (Y < -14 || X > 190) continue; } if (den_) { const q = muot((t - 0.3 - (i - p.co) * 0.22) / 1.2); if (q < 1) { b = true; X = x - (1 - q) * 80; Y = y0 - sin(q * PI) * 10 - (1 - q) * 16; } }
    se(c, X, Y - nay(id, 3) - (b ? 0 : hop(k, 3, i)), 12.4, i % 2 ? -1 : 1, k.t + i * 0.4, b || (k.mood === 'dung' && k.since < 0.5)); if (!b) { cho(c, id, X, Y - 5, 8, { keu: keuS, dem: true }); huyHieu(c, id, X, Y - 14.5, 3); }
  }
  kid(c, 17, 108 - hop(k, 3), 29, HOA, pose(k, { arm: 0.6 })); kid(c, 82, 108 - hop(k, 3, 1), 31, BI, pose(k, { arm: 0.8 }));
});

const nhatTrung = canh<TrungPic>((c, w, h, n) => {
  const r = seeded(41); sky(c, w, h, [[0, '#f3d08c'], [0.6, '#fbe9bd']]); c.fillStyle = '#c99a62'; c.fillRect(0, n.y(56), w, h); poly(c, [0, n.y(56), 0, 0, w, 0, w, n.y(56)], '#d9a861'); c.strokeStyle = 'rgba(100,60,20,.35)'; c.lineWidth = 2; for (let x = n.u * 4; x < w; x += n.u * 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, n.y(56)); c.stroke(); } poly(c, [-4, n.y(30), w + 4, n.y(30), w + 4, n.y(32.4), -4, n.y(32.4)], '#8b5a2e', 2); poly(c, [-4, n.y(55), w + 4, n.y(55), w + 4, n.y(58), -4, n.y(58)], '#8b5a2e', 2);
  c.strokeStyle = 'rgba(214,170,70,.9)'; c.lineWidth = n.u * 0.7; for (let i = 0; i < 90; i++) { const x = r() * w, y = n.y(60 + r() * 48); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * n.u * 9, y + (r() - 0.5) * n.u * 3); c.stroke(); }
}, (c, p, k) => {
  const ga = (x: number, y: number, hh: number, d: number, i: number) => { const id = `ga${i}`, vo = k.mood === 'dung' && k.since < 1.2; c.fillStyle = '#c79a4b'; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, hh * 0.52, hh * 0.16, 0, 0, TAU); c.fill(); c.stroke(); chicken(c, x, y - nay(id, 3) - hop(k, 3, i), hh, d, vo ? k.t : 0, vo, true); poly(c, [x - hh * 0.54, y - 1, x + hh * 0.54, y - 1, x + hh * 0.42, y + hh * 0.18, x - hh * 0.42, y + hh * 0.18], '#c79a4b', 0.8); cho(c, id, x, y - hh * 0.5, hh * 0.5, { keu: () => keu('gamai', { to: 0.85 }) }); };
  ga(20, 52, 25, 1, 0); if (p.so) { ga(80, 52, 25, -1, 1); bien(c, p.so, 50, 78, 56, 26, '#fff6dc', 24, 19); for (let i = 0; i < 6; i++) trung(c, i < 3 ? 6 + i * 7 : 80 + (i - 3) * 7, 101, 3.6); return; }
  const v = p.chuc ?? 0, le = p.le ?? 0, lon2 = v <= 3, w = lon2 ? 28 : 27; for (let i = 0; i < v; i++) { const so = min(3, v - floor(i / 3) * 3), x = 50 + ((i % 3) - (so - 1) / 2) * 31 - w / 2, y = lon2 ? 62 : 58.5 + floor(i / 3) * 17, id = `v${i}`; vi(c, x, y - nay(id, 2), w); cho(c, id, x + w / 2, y + 7, 13, { dem: true, keu: () => keu('gamai', { to: 0.4, ban: 1 }) }); if (xong(k)) bien(c, '10', x + w / 2, y + 7, 13, 8, '#c23a24', 0, 6); huyHieu(c, id, x + w, y - nay(id, 2), 3); }
  const y = lon2 ? 92 : 100; for (let i = 0; i < le; i++) { const x = 50 + (i - (le - 1) / 2) * 9.6, id = `t${i}`; trung(c, x, y - nay(id, 3), 5, i % 2 ? '#fae6cc' : '#f1cda2'); cho(c, id, x, y, 4.9, { dem: true, keu: () => keu('gamai', { to: 0.4, ban: 1 }) }); huyHieu(c, id, x, y - nay(id, 3), 3); }
  kid(c, 80, 55 - hop(k, 3), 28, TEO, pose(k, { arm: 0.4 }));
});

const deQuaCau = canh<DePic>((c, w, h, n) => {
  const r = seeded(52); sky(c, w, h, [[0, '#6fbccb'], [0.6, '#d9ecd2']]); cloud(c, w * 0.3, n.y(24), w * 0.26); hills(c, w, n.y(70), n.u * 18, '#9cc6a8', r); bamboo(c, -8, n.y(74), w + 16, n.u * 16, r, '#6fa06a'); const g = c.createLinearGradient(0, n.y(76), 0, h); g.addColorStop(0, '#a7d8d4'); g.addColorStop(1, '#4b949b'); c.fillStyle = g; c.fillRect(0, n.y(74), w, h);
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = r() * w, y = n.y(80 + r() * 28); c.beginPath(); c.moveTo(x, y); c.lineTo(x + n.u * (4 + r() * 6), y); c.stroke(); } for (const [a, b] of [[0, n.x(8)], [w, n.x(92)]]) { c.fillStyle = '#7ea44c'; c.beginPath(); c.moveTo(a, n.y(80)); c.quadraticCurveTo(b, n.y(80), b, n.y(94)); c.lineTo(a, h); c.fill(); }
  bambooBridge(c, n.x(-4), n.x(104), n.y(86), n.u * 17, 9);
}, (c, p, k) => {
  const q = luot.q!, r = xong(k) ? q.options[q.right] : '', keuD = () => keu('de', { to: 0.85 }), tien = den(k, 0.5);
  ([[21, 1, '#5a4c46', p.a, 'Dê đen'], [79, -1, '#fffaf0', p.b, 'Dê trắng']] as const).forEach(([x, d, mau, s, ten], i) => {
    const id = `de${i}`, nhat = r === ten || (p.dau && r === (i ? '<' : '>')), X = x + (nhat ? d * tien * 5 : 0), y = 90 - nay(id, 3) - (nhat ? hop(k, 4) : 0); bong(c, X, 90, 14); goat(c, X, y, 32, d, k.mood === 'dung' ? k.t * 9 : 0, mau); if (nhat) lapLanh(c, X, 70, 18, k.since / 1.2);
    bien(c, s, i ? 75 : 25, 41, s.length > 3 ? 45 : 32, 16, nhat ? '#ffe27a' : '#fff6dc', 0, s.length > 3 ? 9.4 : 12); cho(c, id, x, 72, 19, { keu: keuD, dap: p.dau ? undefined : ten }); if (!p.dau) cho(c, `b${i}`, x, 41, 15, { keu: keuD, dap: ten });
  });
  tron(c, 50, 64, 8, r ? '#ffe27a' : '#fffdf6', 0.9); chu(c, p.dau ? r || '?' : r === 'Bằng nhau' ? '=' : r ? (r === 'Dê đen') === (q.ask.includes('lớn')) ? '>' : '<' : '?', 50, 64.7, 9.6, '#c23a24');
});

const la = (c: Ctx, x: number, y: number, r: number, mau = '#4f9d4a') => { c.fillStyle = 'rgba(20,60,60,.25)'; c.beginPath(); c.ellipse(x + 0.6, y + 1.4, r, r * 0.52, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y, r, r * 0.52, 0, 0.35, TAU - 0.05); c.lineTo(x + r * 0.16, y); c.closePath(); c.fillStyle = mau; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(220,245,190,.5)'; c.lineWidth = 0.5; for (let i = 1; i < 8; i++) { const a = 0.35 + i * 0.72; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * r * 0.85, y + sin(a) * r * 0.44); c.stroke(); } };
const echNhay = canh<EchPic>((c, w, h, n) => {
  const r = seeded(63); sky(c, w, h, [[0, '#7cc0cf'], [0.35, '#d5ead0']]); hills(c, w, n.y(40), n.u * 10, '#9cc6a8', r); bamboo(c, -8, n.y(43), w + 16, n.u * 16, r, '#5f9160'); const g = c.createLinearGradient(0, n.y(42), 0, h); g.addColorStop(0, '#8fcfc6'); g.addColorStop(1, '#2f7f86'); c.fillStyle = g; c.fillRect(0, n.y(42), w, h);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 22; i++) { const x = r() * w, y = n.y(46 + r() * 62); c.beginPath(); c.moveTo(x, y); c.lineTo(x + n.u * (3 + r() * 7), y); c.stroke(); } for (const [x, y, s] of [[4, 54, 9], [96, 52, 10], [50, 50, 7]]) lotus(c, n.x(x), n.y(y), n.u * s); co(c, w, n.y(41), n.y(44), 24, n.u * 5, 8);
}, (c, p, k) => {
  if (p.gieng) { // giếng cắt đôi cho thấy chú ếch đang leo
    poly(c, [22, 28, 78, 28, 78, 110, 22, 110], '#8a6a4a', 0.9); for (let y = 0; y < 10; y++) for (const s of [0, 1]) for (let i = 0; i < 2; i++) { const x = (s ? 66 : 22) + i * 6; c.fillStyle = (i + y + s) % 2 ? '#b9563a' : '#a84a30'; c.strokeStyle = INK; c.lineWidth = 0.5; c.beginPath(); c.roundRect(x + 0.3, 28.4 + y * 8, 5.4, 7.2, 1); c.fill(); c.stroke(); } poly(c, [34, 28, 66, 28, 66, 110, 34, 110], '#24323a'); poly(c, [34, 96, 66, 96, 66, 110, 34, 110], '#3f8a9a'); poly(c, [16, 24, 84, 24, 84, 30, 16, 30], '#cf8463', 0.9);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([2, 2]); c.lineWidth = 0.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(35, 40 + i * 13); c.lineTo(45, 40 + i * 13); c.stroke(); } c.setLineDash([]); const y = 88 - (k.t * 3) % 24 - den(k, 0.9) * 40; ech(c, 56, max(29, y), 17, -1, k.t, 0); cho(c, 'ech', 56, y - 6, 12, { keu: conKeu('ech') }); return;
  }
  const n = p.la.length, ro = n > 5 ? 10.4 : 12, vt = (i: number): [number, number] => (n > 5 ? [i < 4 ? 14 + i * 24 : 86 - (i - 4) * 24, (i < 4 ? 63 : 92) + (i % 2) * 5] : [50 + (i - (n - 1) / 2) * (n > 4 ? 19 : 23), 78 + (i % 2) * 14]);
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([1.6, 2]); c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...vt(i)); c.stroke(); c.setLineDash([]);
  const q = luot.q!, dap = q.options[q.right], cuoi = p.la.findIndex((v) => String(v) === dap), dich = cuoi >= 0 ? cuoi : p.la[n - 1] === null && n === 5 ? n - 1 : min(n - 1, p.o + 1);
  p.la.forEach((v, i) => { const [x, y] = vt(i), id = `la${i}`, dung = xong(k) && i === dich && (cuoi >= 0 || n === 5), s = dung && v === null ? dap : v === null ? '?' : String(v); la(c, x, y + nhun(id) * 1.4, ro, dung ? '#ffd95c' : v === null ? '#7fb85a' : '#4f9d4a'); const co2 = s.length > 2 ? 6.4 : 8.4; c.strokeStyle = 'rgba(20,50,20,.85)'; c.lineWidth = 1.6; c.font = `400 ${co2}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const Y = y + 0.8 + nhun(id) * 1.4 + (i === p.o && !xong(k) ? 2.2 : 0); if (!dung) c.strokeText(s, x, Y); chu(c, s, x, Y, co2, dung ? INK : '#fffdf6'); cho(c, id, x, y, ro, { dap: v === null ? undefined : String(v), keu: () => keu('ech', { to: 0.6, ban: 1 }) }); });
  const buoc = dich - p.o, qua = den(k, 0.32 * max(1, abs(buoc)) + 0.1) * abs(buoc), i0 = min(abs(buoc) - (buoc ? 1 : 0), floor(qua)), f = buoc ? qua - i0 : 0, dau = Math.sign(buoc) || 1, [x1, y1] = vt(p.o + i0 * dau), [x2, y2] = vt(buoc ? p.o + (i0 + 1) * dau : p.o), X = x1 + (x2 - x1) * f, Y = y1 + (y2 - y1) * f - sin(f * PI) * 13;
  ech(c, X, Y - 1.6 - nay('ech', 4) + (k.mood === 'sai' ? min(1, k.since) * 2 : 0), n > 5 ? 14.5 : 17, x2 < x1 ? -1 : 1, k.t, f > 0 && f < 1 ? f : 0); cho(c, 'ech', X, Y - 10, 7, { keu: conKeu('ech') });
});

const HOA_MAU = ['#e0567a', '#f28c3a', '#7a5ba6', '#e5482f', '#f4a6c0', '#5aa5d6'];
const ongHoa = canh<OngPic>((c, w, h, n) => {
  const r = seeded(71); sky(c, w, h, [[0, '#79c4d6'], [0.55, '#e8f3cd']]); cloud(c, w * 0.76, n.y(26), w * 0.26); tron(c, n.x(12), n.y(28), n.u * 7, '#ffd95c', 0); hills(c, w, n.y(56), n.u * 12, '#a5cf8d', r); c.fillStyle = '#8fbf55'; c.fillRect(0, n.y(54), w, h); c.fillStyle = '#7fb04a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(r() * w, n.y(62 + i * 8), w * 0.4, n.u * 4, 0, 0, TAU); c.fill(); } co(c, w, n.y(58), n.y(108), 60, n.u * 4.4, 12);
  for (let i = 0; i < 22; i++) tron(c, r() * w, n.y(60 + r() * 48), n.u * 0.7, ['#fffdf6', '#f6c343', '#e98a8a'][i % 3], 0);
}, (c, p, k) => {
  const n = min(6, p.hoa), hai = n > 3, cot = hai ? ceil(n / 2) : n, keuO = () => keu('ong', { to: 0.6, dai: 0.9 });
  if (p.kieu === 'to') { poly(c, [-6, 33, 106, 28, 106, 32, -6, 37], '#7b5a3e', 0.8); for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * 18; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, 33); c.lineTo(x, 40); c.stroke(); toOng(c, x, 64 + (i % 2) * 6, 26); } for (let i = 0; i < 9; i++) ong(c, 50 + sin(k.t * 0.8 + i * 2.1) * 42, 84 + cos(k.t * 1.1 + i * 1.7) * 14, 8, cos(k.t * 0.8 + i * 2.1) > 0 ? 1 : -1, k.t + i); return; }
  for (let i = 0; i < n; i++) {
    const hg = hai && i >= cot ? 1 : 0, so = hg ? n - cot : cot, x = 50 + ((i - hg * cot) - (so - 1) / 2) * (so > 2 ? 32 : 40), y = hai ? (hg ? 88 : 48) : 60, r = p.kieu === 'canh' ? 13 : 8.4, mau = HOA_MAU[i % 6], lac = sin(k.t * 1.6 + i) * 0.8, goc = y + (hai ? 20 : 40);
    c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, goc); c.quadraticCurveTo(x + lac * 2, y + 12, x + lac, y); c.stroke(); c.strokeStyle = '#4f8f35'; c.lineWidth = 1.4; c.stroke(); c.save(); c.translate(x + 0.6, y + (goc - y) * 0.72); c.fillStyle = '#5b9843'; c.strokeStyle = INK; c.lineWidth = 0.6; for (const o of [-1, 1]) { c.beginPath(); c.ellipse(o * 4.6, -1, 4.6, 1.8, -o * 0.5, 0, TAU); c.fill(); c.stroke(); } c.restore();
    hoaTo(c, x + lac, y, r, p.kieu === 'canh' ? p.moi : 7, mau, -PI / 2); if (p.kieu === 'canh') { cho(c, `h${i}`, x, y, 13, { dem: true, keu: keuO }); huyHieu(c, `h${i}`, x + lac, y, 3.4); if (i % 2 === 0) ong(c, x + lac + 10 + sin(k.t + i) * 2, y - 13, 6.4, -1, k.t + i); continue; }
    for (let j = 0; j < p.moi; j++) { const a = -PI / 2 + ((j + 0.5) * TAU) / p.moi, id = `o${i}-${j}`, d = 11.6 + den(k) * 2, X = x + lac + cos(a) * d * 1.05, Y = y + sin(a) * d * 0.92 - nay(id, 3); ong(c, X, Y, 7.4, X > x ? -1 : 1, k.t + i + j * 0.7); cho(c, id, X, Y, 6, { keu: keuO, dem: true }); huyHieu(c, id, X, Y - 6, 2.4); }
  }
});

const tauHoa = canh<TauPic>((c, w, h, n) => {
  const r = seeded(82); sky(c, w, h, [[0, '#6db6cb'], [0.6, '#eaf0cf']]); cloud(c, w * 0.7, n.y(26), w * 0.28); hills(c, w, n.y(58), n.u * 22, '#8fb7a0', r); hills(c, w, n.y(62), n.u * 10, '#a5cf8d', r); bamboo(c, -8, n.y(65), w + 16, n.u * 11, r, '#5f9160'); paddies(c, w, n.y(63), n.y(80), r); c.fillStyle = '#93b85a'; c.fillRect(0, n.y(79), w, h); poly(c, [0, n.y(84), w, n.y(84), w, n.y(92), 0, n.y(92)], '#b8a58c'); c.fillStyle = '#7b5a3e'; for (let x = 0; x < w; x += n.u * 4) c.fillRect(x, n.y(86.6), n.u * 1.7, n.u * 3.6); c.fillStyle = '#5a5f66'; for (const y of [86.4, 89]) c.fillRect(0, n.y(y), w, n.u * 0.8); co(c, w, n.y(94), n.y(108), 26, n.u * 4.6, 3); areca(c, n.x(94), n.y(72), n.u * 34, 3); house(c, n.x(-6), n.y(74), n.u * 26, { tv: false });
}, (c, p, k) => {
  const lac = sin(k.t * 14) * 0.18, di = -den(k, 1.4, 0.15) * 7, keuT = () => keu('tau', { to: 0.5, dai: 1.2 }), be = p.be ?? -1; c.save(); c.translate(di, lac);
  dauTau(c, 13, 88, 23, k.t, k.mood === 'dung' || k.t % 6 < 2.2); cho(c, 'dau', 13, 80, 10, { keu: keuT }); bien(c, 'Đầu tàu', 13, 95.4, 22, 6, '#c23a24', 0, 3.5);
  p.toa.forEach((m, i) => { const x = 32.6 + i * 15.3, id = `t${i}`; toaTau(c, x, 88 - nay(id, 2), 14.4, MAU[m], k.mood === 'dung' ? k.t * -8 : 0); if (i === be) { c.save(); c.beginPath(); c.rect(x - 2, 78, 4, 4); c.restore(); bien(c, 'Bé', x, 70, 9.6, 6.6, '#fff6dc', 5, 4.4); } cho(c, id, x, 81, 7.6, { dem: true, keu: () => keu('coi', { to: 0.35 }) }); huyHieu(c, id, x, 72, 3); }); c.restore();
  kid(c, 42, 109.5 - hop(k, 3), 24, BI, pose(k, { arm: 0.95 })); kid(c, 80, 109.5 - hop(k, 3, 1), 23, HOA, pose(k, { arm: 0.9 }));
});

const xeKhachC = canh<XePic>((c, w, h, n) => {
  const r = seeded(93); sky(c, w, h, [[0, '#73bccb'], [0.6, '#f1eccb']]); cloud(c, w * 0.2, n.y(26), w * 0.24); hills(c, w, n.y(58), n.u * 16, '#9cc6a8', r); bamboo(c, -8, n.y(60), w + 16, n.u * 16, r, '#5f9160'); c.fillStyle = '#93b85a'; c.fillRect(0, n.y(58), w, h); house(c, n.x(72), n.y(62), n.u * 30, { tv: false }); poly(c, [0, n.y(66), w, n.y(66), w, n.y(84), 0, n.y(84)], '#9a938a'); c.fillStyle = '#fff6dc'; for (let x = 0; x < w; x += n.u * 12) c.fillRect(x, n.y(76), n.u * 6, n.u * 0.9); c.fillStyle = '#d9a861'; c.fillRect(0, n.y(84), w, h); poly(c, [0, n.y(83), w, n.y(83), w, n.y(85), 0, n.y(85)], '#cf8463', 1.6);
}, (c, p, k) => {
  const so = p.co ?? 3, len = p.len ?? 0, xuong = p.xuong ?? 0, chay = den(k, 0.9, 0.7) * 8, NG = [BI, HOA, TEO, ...FRIENDS.slice(2)], q = den(k, 0.7);
  c.save(); c.translate(chay, sin(k.t * 20) * 0.16); xeKhach(c, 50, 80, 88, k.mood === 'dung' && k.since > 0.7 ? k.t * 6 : 0, (i, x, y, hh) => { if (i < so + (q > 0.95 ? len : 0)) kid(c, x, y + hh * 0.95, hh * 1.9, NG[(i + 3) % NG.length], pose(k, { mood: 'cuoi' })); }); if (p.so) bien(c, `Trên xe: ${so}`, 46, 31.6, 44, 10, '#fff6dc', 0, 6.4);
  if (!p.so) for (let i = 0; i < min(5, so); i++) { const x = 50 + (-54 + i * 17 + 7.3) * (88 / 120), id = `x${i}`; cho(c, id, x, 52, 6, { dem: true, keu: () => keu('cuoibe', { to: 0.4, dai: 0.6 }) }); huyHieu(c, id, x, 44.5, 3); } cho(c, 'xe', 84, 62, 9, { keu: () => keu('coi', { to: 0.6 }) }); c.restore();
  const ng = (id: string, x: number, i: number, d: number) => { if (q > 0.98 && d > 0) return; c.globalAlpha = d > 0 ? 1 - q : 1; const X = x + (d > 0 ? (80 - x) * q * 0.6 : -q * 8), Y = 108 - nay(id, 3) - (d > 0 ? q * 20 : 0); bong(c, X, 108, 4); kid(c, X, Y, xuong ? 19 : 23.5, NG[i % NG.length], pose(k, { arm: 0.5, stride: q ? k.t * 14 : 0, running: q > 0 && q < 1 })); c.globalAlpha = 1; cho(c, id, X, Y - 11, 6.6, { dem: true, keu: () => keu('cuoibe', { to: 0.5, dai: 0.7 }) }); huyHieu(c, id, X, Y - (xuong ? 20 : 25), 2.8); };
  if (xuong) { const a = min(9.4, 40 / xuong), b = min(9.4, 40 / max(1, len)); bien(c, 'Xuống xe', 25, 87, 28, 6.4, '#c23a24', 0, 3.8); bien(c, 'Lên xe', 75, 87, 28, 6.4, '#1f6f66', 0, 3.8); for (let i = 0; i < xuong; i++) ng(`d${i}`, 25 + (i - (xuong - 1) / 2) * a, i + 2, -1); for (let i = 0; i < len; i++) ng(`l${i}`, 75 + (i - (len - 1) / 2) * b, i, 1); } else for (let i = 0; i < len; i++) ng(`l${i}`, 50 + (i - (len - 1) / 2) * 15, i, 1);
});

export const SCENES_1: Record<string, Scene> = { 'nghe-dem': ngheDem, 'cho-lon': choLon, 'meo-ca': meoCa, 'chim-se': chimSe, 'nhat-trung': nhatTrung, 'de-qua-cau': deQuaCau, 'ech-nhay': echNhay, 'ong-hoa': ongHoa, 'tau-hoa': tauHoa, 'xe-khach': xeKhachC };

