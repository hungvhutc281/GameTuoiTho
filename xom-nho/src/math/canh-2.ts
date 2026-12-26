// Cảnh của mười trò toán còn lại: chó tìm xương, diều hình, lát sân, cân dưa, voi tắm, đua ngựa, cú đêm, bóc lịch, rước đèn, bốc bi.
import { BI, FRIENDS, HOA, INK, TEO, kid, type Ctx } from '../art/figures.ts';
import { muiTen } from '../art/hoi.ts';
import { marble } from '../art/props.ts';
import { dog, haystack, hills, moon, paddies, starsky } from '../art/que.ts';
import { areca, bamboo, banana, brickWall, cloud, communalHouse, grass, house, jar, poly, seeded, sky } from '../art/scenery.ts';
import { keu } from '../am/vat.ts';
import { phat } from '../audio.ts';
import { cho, huyHieu, luot, nay, nhun } from './cham.ts';
import { MAU, type Mau } from './de-moi.ts';
import { TEN_DEN, TEN_THU, type BiPic, type CanPic, type CuPic, type DenPic, type DieuPic, type Huong, type LichPic, type NguaPic, type SanPic, type VoiPic, type XuongPic } from './de-moi-2.ts';
import { canh, den, hop, muot, pose, xong } from './khung.ts';
import type { Scene } from './scenes.ts';
import { conKeu } from './tieng.ts';
import { bien, bong, cam, chu, cu, denRuoc, dieuHinh, dongHo, duaHau, lapLanh, mit, ngua, quaCan, voi, xuong } from './ve-vat.ts';

const TAU = Math.PI * 2, { sin, cos, abs, PI, min, max, floor, ceil } = Math;
const tron = (c: Ctx, x: number, y: number, r: number, mau: string, vien = 0.6) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = mau; c.fill(); if (vien) { c.strokeStyle = INK; c.lineWidth = vien; c.stroke(); } };
const o_ = (c: Ctx, x: number, y: number, w: number, h: number, r: number, mau: string, vien = 0.7) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = mau; c.fill(); if (vien) { c.strokeStyle = INK; c.lineWidth = vien; c.stroke(); } };
const co = (c: Ctx, w: number, y0: number, y1: number, n: number, s: number, seed: number) => { const r = seeded(seed); for (let i = 0; i < n; i++) { const y = y0 + r() * (y1 - y0); grass(c, r() * w, y, s * (0.7 + r() * 0.6), r); } };
const cuoiBe = () => keu('cuoibe', { to: 0.5, dai: 0.8 });

const GOC: Record<Huong, number> = { trai: PI, phai: 0, len: -PI / 2, xuong: PI / 2 };
const choXuong = canh<XuongPic>((c, w, h, n) => {
  const r = seeded(24); sky(c, w, h, [[0, '#8fcbd0'], [0.4, '#dcebc4']]); hills(c, w, n.y(30), n.u * 8, '#9cc6a8', r); bamboo(c, -8, n.y(33), w + 16, n.u * 12, r, '#5f9160'); c.fillStyle = '#8fb84b'; c.fillRect(0, n.y(32), w, h); co(c, w, n.y(34), n.y(108), 70, n.u * 4, 9); if (w > n.u * 140) { house(c, n.x(-34), n.y(44), n.u * 26, { tv: false }); areca(c, n.x(112), n.y(44), n.u * 34, -3); }
}, (c, p, k) => {
  const tren = p.lenh ? 41 : 32, g = min(86 / p.cot, (105 - tren) / p.hang), x0 = 52 - (g * p.cot) / 2, y0 = 104, P = ([x, y]: readonly [number, number]): [number, number] => [x0 + (x + 0.5) * g, y0 - (y + 0.5) * g];
  o_(c, x0 - 1.6, y0 - g * p.hang - 1.6, g * p.cot + 3.2, g * p.hang + 3.2, 2.4, '#8b5a2e'); const q = luot.q!;
  for (let x = 0; x < p.cot; x++) for (let y = 0; y < p.hang; y++) { const [a, b] = P([x, y]), ten = `Ô ${'ABCDEF'[x]}${y + 1}`, dung = xong(k) && p.ten && q.options[q.right] === ten; o_(c, a - g / 2 + 0.3, b - g / 2 + 0.3, g - 0.6, g - 0.6, 1.4, dung ? '#ffe27a' : (x + y) % 2 ? '#a9cf6b' : '#c0dd86', 0.35); if (p.ten) cho(c, ten, a, b, g * 0.5, { dap: ten }); }
  if (p.ten) { for (let x = 0; x < p.cot; x++) { tron(c, P([x, 0])[0], y0 + 2.4, 3.4, '#fff6dc', 0.5); chu(c, 'ABCDEF'[x], P([x, 0])[0], y0 + 2.7, 4.4); } for (let y = 0; y < p.hang; y++) { tron(c, x0 - 2.4, P([0, y])[1], 3.4, '#fff6dc', 0.5); chu(c, String(y + 1), x0 - 2.4, P([0, y])[1] + 0.3, 4.4); } }
  for (const d of p.da ?? []) { const [a, b] = P(d); c.beginPath(); c.ellipse(a, b, g * 0.38, g * 0.26, 0, 0, TAU); c.fillStyle = '#5aa3b0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(a - g * 0.06, b - g * 0.04, g * 0.18, g * 0.08, 0, 0.3, 2.4); c.stroke(); }
  // Đường chó chạy: theo mũi tên, hoặc đi ngang rồi đi dọc
  const duong: [number, number][] = [[...p.cho]]; if (p.lenh) for (const [d, n] of p.lenh) { const [x, y] = duong[duong.length - 1]; duong.push([x + (d === 'phai' ? n : d === 'trai' ? -n : 0), y + (d === 'len' ? n : d === 'xuong' ? -n : 0)]); } else if (p.xuong && !p.da) duong.push([p.xuong[0], p.cho[1]], [...p.xuong]);
  const doan = duong.length - 1, tong = den(k, 0.35 * max(1, doan) + 0.2) * doan, i = min(max(0, doan - 1), floor(tong)), f = tong - i, A = P(duong[i]), B = P(duong[min(doan, i + 1)]), X = A[0] + (B[0] - A[0]) * f, Y = A[1] + (B[1] - A[1]) * f, chay = f > 0 && f < 1;
  if (p.xuong) { const [a, b] = P(p.xuong); xuong(c, a, b + sin(k.t * 3) * 0.4, g * 0.72); }
  bong(c, X, Y + g * 0.38, g * 0.36); dog(c, X - g * 0.04, Y + g * 0.38 - nay('cho', 3) - (chay ? abs(sin(k.t * 16)) * 1.6 : 0), g * 0.74, B[0] < A[0] || (!doan && (p.xuong?.[0] ?? 9) < p.cho[0]) ? -1 : 1, k.t * (k.mood === 'dung' ? 2 : 0.6)); if (!p.ten) cho(c, 'cho', X, Y, g * 0.5, { keu: conKeu('cho') });
  if (p.lenh) { const w = min(18, 92 / p.lenh.length); p.lenh.forEach(([d, n], j) => { const x = 50 + (j - (p.lenh!.length - 1) / 2) * w; o_(c, x - w * 0.46, 26.6, w * 0.92, 11, 2.6, '#fff6dc'); muiTen(c, x - w * 0.2, 32.2, GOC[d], 4, '#c23a24'); chu(c, String(n), x + w * 0.22, 32.6, 7); }); }
});

const dieuHinhC = canh<DieuPic>((c, w, h, n) => {
  const r = seeded(35); sky(c, w, h, [[0, '#58aecb'], [0.7, '#d6eedd']]); cloud(c, w * 0.2, n.y(30), w * 0.28); cloud(c, w * 0.78, n.y(62), w * 0.24); hills(c, w, n.y(96), n.u * 12, '#9cc6a8', r); paddies(c, w, n.y(95), n.y(104), r); c.fillStyle = '#7ea44c'; c.fillRect(0, n.y(101), w, h); co(c, w, n.y(102), n.y(109), 26, n.u * 4, 6);
}, (c, p, k) => {
  if (p.net) {
    const [kieu, a, b = 1] = p.net, X = 50, Y = 58, day = (q: number[]) => { c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.stroke(); }; c.save(); c.translate(X, Y); c.rotate(sin(k.t * 1.2) * 0.02); c.translate(-X, -Y); c.strokeStyle = '#d3262f'; c.lineWidth = 2; for (const o of [-9, 9]) { c.beginPath(); c.moveTo(X + o * 0.5, 80); for (let i = 1; i < 7; i++) c.lineTo(X + o + sin(k.t * 4 + i) * (1 + i * 0.3), 80 + i * 3.6); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 1.3; if (kieu === 'tia') { poly(c, [50, 26, 88, 86, 12, 86], '#ffd95c', 1.6); c.lineWidth = 1.3; for (let i = 1; i < a; i++) day([50, 26, 12 + (76 * i) / a, 86]); }
    if (kieu === 'dai' || kieu === 'luoi') { const g = min(80 / a, (kieu === 'dai' ? 34 : 60) / b), w = g * a, h = kieu === 'dai' ? min(34, g * 1.5) : g * b, x = X - w / 2, y = Y - h / 2; o_(c, x, y, w, h, 0.4, kieu === 'dai' ? '#9fd3a8' : '#f7b7a0', 1.6); c.lineWidth = 1.3; for (let i = 1; i < a; i++) day([x + (w * i) / a, y, x + (w * i) / a, y + h]); for (let i = 1; i < b; i++) day([x, y + (h * i) / b, x + w, y + (h * i) / b]); }
    if (kieu === 'cheo') { const d = Array.from({ length: a }, (_, i) => [X + cos(-PI / 2 + (i * TAU) / a) * 31, Y + sin(-PI / 2 + (i * TAU) / a) * 31] as const); poly(c, d.flat(), '#a9c8ee', 1.6); c.strokeStyle = '#c23a24'; c.lineWidth = 1; const het = xong(k); for (let i = 0; i < (het ? a : 1); i++) for (let j = i + 2; j < a; j++) if (i || j < a - 1) day([...d[i], ...d[j]]); for (const [x, y] of d) tron(c, x, y, 1.7, '#fffdf6'); }
    c.restore(); return;
  }
  const ds = p.dieu ?? [], n = ds.length, q = luot.q!, vt: [number, number, number][] = n === 1 ? [[50, 56, 24]] : n === 3 ? [[20, 48, 14], [50, 64, 14], [80, 46, 14]] : n === 4 ? [[26, 42, 13.4], [74, 40, 13.4], [22, 78, 13.4], [70, 77, 13.4]] : ds.map((_, i) => [i < 4 ? 14 + i * 24 : 26 + (i - 4) * 24, i < 4 ? 40 : 72, 9.6]);
  ds.forEach((d, i) => { const [x, y, r] = vt[i], ten = `Diều ${d.mau}`, id = `d${i}`, Y = y + sin(k.t * 1.3 + i * 1.7) * 1.2 - nay(id, 4) - hop(k, 4, i), dap = n === 4, dung = xong(k) && dap && q.options[q.right] === ten; c.strokeStyle = 'rgba(43,29,21,.5)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(x, Y); c.quadraticCurveTo((x + 48) / 2 - 6, 96, 48, 98); c.stroke(); if (dung) lapLanh(c, x, Y, r * 1.2, k.since / 1.3); dieuHinh(c, d.hinh, x, Y, r, MAU[d.mau], k.t); cho(c, id, x, y, r * 1.05, { dap: dap ? ten : undefined, dem: n > 4, keu: () => phat('vut', { to: 0.4 }) }); huyHieu(c, id, x + r * 0.7, Y - r * 0.7, 3.2); });
  kid(c, 45, 109, 18, TEO, pose(k, { arm: 1 })); if (n > 1) kid(c, 56, 109, 17, HOA, pose(k, { arm: 0.9 }));
});

const latSan = canh<SanPic>((c, w, h, n) => {
  const r = seeded(46); sky(c, w, h, [[0, '#8fcbd0'], [0.5, '#f0ecc8']]); cloud(c, w * 0.22, n.y(24), w * 0.22); bamboo(c, -8, n.y(38), w + 16, n.u * 14, r, '#5f9160'); communalHouse(c, w / 2, n.y(40), n.u * 60); c.fillStyle = '#b98a57'; c.fillRect(0, n.y(39), w, h); for (let i = 0; i < 50; i++) { c.fillStyle = i % 2 ? 'rgba(90,54,20,.25)' : 'rgba(255,230,180,.25)'; c.beginPath(); c.ellipse(r() * w, n.y(42 + r() * 66), n.u * (0.6 + r() * 1.4), n.u * 0.5, 0, 0, TAU); c.fill(); }
}, (c, p, k) => {
  const g = min(66 / p.cot, 46 / p.hang), W = g * p.cot, H = g * p.hang, x0 = 54 - W / 2, y0 = 76 - H / 2; o_(c, x0 - 1.4, y0 - 1.4, W + 2.8, H + 2.8, 1.4, '#7a5230');
  if (p.mo) { o_(c, x0, y0, W, H, 0.4, '#cf8463', 0.8); chu(c, '?', x0 + W / 2, y0 + H / 2 + 0.6, 20, '#fff6dc'); }
  else for (let i = 0; i < p.cot * p.hang; i++) {
    const cot = i % p.cot, hang = floor(i / p.cot), x = x0 + cot * g, y = y0 + hang * g, id = `g${i}`, thieu = p.thieu?.includes(i) ?? false, roi = thieu ? (k.mood === 'dung' ? muot((k.since - (p.thieu!.indexOf(i) * 0.08)) / 0.3) : 0) : 1;
    if (thieu) { o_(c, x + g * 0.05, y + g * 0.05, g * 0.9, g * 0.9, 0.6, '#5f3d22', 0); c.strokeStyle = '#ffe27a'; c.lineWidth = 0.6; c.setLineDash([1.6, 1.2]); c.strokeRect(x + g * 0.1, y + g * 0.1, g * 0.8, g * 0.8); c.setLineDash([]); }
    if (roi > 0) { c.globalAlpha = roi; const yy = y - (1 - roi) * 12 - nay(id, 2); o_(c, x + g * 0.03, yy + g * 0.03, g * 0.94, g * 0.94, 0.7, (cot + hang) % 2 ? '#d2875f' : '#c4734d', 0.6); c.strokeStyle = 'rgba(255,230,200,.4)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x + g * 0.16, yy + g * 0.5); c.lineTo(x + g * 0.5, yy + g * 0.16); c.lineTo(x + g * 0.84, yy + g * 0.5); c.lineTo(x + g * 0.5, yy + g * 0.84); c.closePath(); c.stroke(); c.globalAlpha = 1; }
    if (p.cot * p.hang <= 30 && !p.do) { const hoi = luot.q!.ask, dem = /thiếu|Còn/.test(hoi) ? thieu : !thieu; if (dem) { cho(c, id, x + g / 2, y + g / 2, g * 0.52, { dem: true, keu: () => phat('buocgach', { to: 0.8 }) }); huyHieu(c, id, x + g / 2, y + g / 2 - nay(id, 2), min(3.6, g * 0.3)); } }
  }
  if (p.khuyet && p.do) { const a = (p.khuyet[0] / p.do[0]) * W, b = (p.khuyet[1] / p.do[1]) * H; o_(c, x0 + W - a, y0, a, b, 0.5, '#4f8f35', 1); for (let i = 0; i < 5; i++) tron(c, x0 + W - a + a * (0.2 + (i % 3) * 0.3), y0 + b * (0.3 + floor(i / 3) * 0.4), 1.3, ['#e0567a', '#f6c343', '#fffdf6'][i % 3], 0.3); }
  if (p.do) { bien(c, `${p.do[0]} m`, x0 + W / 2, y0 - 6.2, 19, 7.6, '#fff6dc', 0, 5.2); bien(c, `${p.do[1]} m`, x0 - 10, y0 + H / 2, 16, 7.6, '#fff6dc', 0, 5.2); }
  kid(c, 9, 109 - hop(k, 3), p.do ? 23 : 27, FRIENDS[5], pose(k, { arm: 0.6 + abs(sin(k.t * 3)) * 0.2 })); kid(c, 94, 109 - hop(k, 3, 1), 25, FRIENDS[2], pose(k, { arm: 0.4 }));
});

const canDua = canh<CanPic>((c, w, h, n) => {
  const r = seeded(57); sky(c, w, h, [[0, '#8fcbd0'], [0.5, '#f3e6bd']]); cloud(c, w * 0.76, n.y(22), w * 0.22); bamboo(c, -8, n.y(56), w + 16, n.u * 20, r, '#5f9160'); c.fillStyle = '#cda06a'; c.fillRect(0, n.y(56), w, h); poly(c, [n.x(-8), n.y(36), n.x(2), n.y(22), n.x(98), n.y(22), n.x(108), n.y(36)], '#c79a4b', 2.2); c.strokeStyle = 'rgba(96,60,16,.45)'; c.lineWidth = 1.4; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(n.x(3 + i * 3.2), n.y(22.6)); c.lineTo(n.x(-6 + i * 3.85), n.y(35.6)); c.stroke(); } for (const x of [0, 100]) poly(c, [n.x(x) - n.u, h, n.x(x) - n.u, n.y(36), n.x(x) + n.u, n.y(36), n.x(x) + n.u, h], '#a97b3c', 2);
  poly(c, [n.x(-6), n.y(100), n.x(106), n.y(100), n.x(106), n.y(105), n.x(-6), n.y(105)], '#e0bd6e', 2.2); poly(c, [n.x(-6), n.y(105), n.x(106), n.y(105), n.x(106), h + 4, n.x(-6), h + 4], '#1f6f66', 2.2);
}, (c, p, k) => {
  const qua = (v: CanPic['trai'][number], x: number, y: number, to: number, id: string) => { const Y = y - nay(id, 3); if (v === 'dua') duaHau(c, x, Y, 17 * to); else if (v === 'mit') mit(c, x, Y, 20 * to); else if (v === 'cam') cam(c, x, Y, 9 * to); else quaCan(c, x, Y, (v >= 10 ? 13 : v >= 5 ? 11.4 : v >= 2 ? 10 : 8.8) * to, v); cho(c, id, x, y - 5 * to, 6.4 * to, { dem: v === 1, keu: () => (typeof v === 'number' ? keu('xu', { to: 0.6, dai: 0.5 }) : phat('mo', { to: 0.5 })) }); huyHieu(c, id, x, Y - 11 * to, 2.6); };
  if (p.kim !== undefined) { // cân đồng hồ
    const rung = k.mood === 'hoi' ? sin(k.t * 5) * 0.012 : 0; poly(c, [26, 100, 30, 62, 70, 62, 74, 100], '#c23a24', 1); poly(c, [20, 58, 80, 58, 76, 62, 24, 62], '#6d7f84', 1); duaHau(c, 50, 58, 24); tron(c, 50, 81, 17.4, '#fffdf6', 1); for (let i = 0; i <= 10; i++) { const a = PI * 0.75 + (i / 10) * PI * 1.5; c.strokeStyle = INK; c.lineWidth = 0.7; c.beginPath(); c.moveTo(50 + cos(a) * 16, 81 + sin(a) * 16); c.lineTo(50 + cos(a) * 14, 81 + sin(a) * 14); c.stroke(); chu(c, String(i), 50 + cos(a) * 11.2, 81.3 + sin(a) * 11.2, 3.9); }
    const a = PI * 0.75 + (p.kim / 10 + rung) * PI * 1.5; c.strokeStyle = INK; c.lineWidth = 1.9; c.beginPath(); c.moveTo(50, 81); c.lineTo(50 + cos(a) * 9, 81 + sin(a) * 9); c.stroke(); c.strokeStyle = '#c23a24'; c.lineWidth = 1.1; c.stroke(); tron(c, 50, 81, 1.8, INK, 0); chu(c, 'kg', 50, 91.4, 4, '#6b4a32'); cho(c, 'dua', 50, 48, 12, { keu: () => phat('mo', { to: 0.5 }) }); kid(c, 11, 100 - hop(k, 3), 34, HOA, pose(k, { arm: 0.5 })); kid(c, 89, 100 - hop(k, 3, 1), 33, TEO, pose(k, { arm: 0.3 })); return;
  }
  const a = p.lech * 0.17 + sin(k.t * 1.6) * 0.012 * (p.lech ? 1 : 1.4), L = 30, dau = (d: number): [number, number] => [50 + d * cos(a) * L, 47 + d * sin(a) * L]; poly(c, [48.4, 98, 49, 46, 51, 46, 51.6, 98], '#8b5a2e', 0.8); poly(c, [36, 100, 40, 95.4, 60, 95.4, 64, 100], '#8b5a2e', 0.8);
  const [x1, y1] = dau(-1), [x2, y2] = dau(1); c.strokeStyle = INK; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = '#d9a94f'; c.lineWidth = 2.2; c.stroke(); tron(c, 50, 47, 2.6, '#c23a24');
  ([[x1, y1, p.trai], [x2, y2, p.phai]] as const).forEach(([x, y, ds], m) => { const Y = y + 34, r = 19.4; c.strokeStyle = INK; c.lineWidth = 0.6; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + o * r * 0.94, Y); c.stroke(); } const n = ds.length, h1 = n > 3 ? ceil(n / 2) : n, to = n > 1 ? 0.88 : 1.12; ds.forEach((v, i) => { const tren = i >= h1, so = tren ? n - h1 : h1, b = min(12.4, 33 / so); qua(v, x + ((tren ? i - h1 : i) - (so - 1) / 2) * b, Y + 0.6 - (tren ? 9.4 : 0), to, `q${m}-${i}`); }); c.beginPath(); c.moveTo(x - r, Y); c.quadraticCurveTo(x, Y + 11, x + r, Y); c.closePath(); c.fillStyle = '#d9a94f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.9; c.stroke(); });
  if (k.mood === 'dung') lapLanh(c, 50, 47, 9, k.since / 1.2);
});

const binhNuoc = (c: Ctx, x: number, y: number, w: number, h: number, b: VoiPic['binh'][number], t: number) => {
  const M = b.mau ? MAU[b.mau] : '', trong = h * 0.9, muc = y - (b.nuoc / b.max) * trong; c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, w * 0.1); c.fillStyle = 'rgba(240,250,252,.8)'; c.fill(); c.clip(); c.fillStyle = '#4fb0d0'; c.beginPath(); c.moveTo(x - w / 2, y); for (let i = 0; i <= 8; i++) c.lineTo(x - w / 2 + (w * i) / 8, muc + sin(t * 3 + i * 1.3) * 0.35); c.lineTo(x + w / 2, y); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - w * 0.38, y - h, w * 0.12, h); c.restore();
  if (b.buoc) for (let i = 1; i <= 10; i++) { const q = y - (i / 10) * trong, lon = b.buoc === 1 || i % 5 === 0; c.strokeStyle = INK; c.lineWidth = lon ? 0.8 : 0.55; c.beginPath(); c.moveTo(x + w / 2, q); c.lineTo(x + w / 2 - w * (lon ? 0.24 : 0.15), q); c.stroke(); if (lon) chu(c, String(i * b.buoc), x + w / 2 - w * 0.42, q + 0.3, min(5, h * 0.086)); }
  c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, w * 0.1); c.stroke(); if (M) o_(c, x - w / 2 - 1, y - h - 1.6, w + 2, 5, 1.4, M, 0.8);
};
const voiTam = canh<VoiPic>((c, w, h, n) => {
  const r = seeded(68); sky(c, w, h, [[0, '#6fbccb'], [0.5, '#e2f0cf']]); cloud(c, w * 0.26, n.y(24), w * 0.24); hills(c, w, n.y(50), n.u * 22, '#8fb7a0', r); hills(c, w, n.y(54), n.u * 12, '#7fae7d', r); bamboo(c, -8, n.y(58), w + 16, n.u * 13, r, '#4d8154'); const g = c.createLinearGradient(0, n.y(56), 0, n.y(92)); g.addColorStop(0, '#a7d8d4'); g.addColorStop(1, '#5aa9b4'); c.fillStyle = g; c.fillRect(0, n.y(56), w, h); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = r() * w, y = n.y(59 + r() * 24); c.beginPath(); c.moveTo(x, y); c.lineTo(x + n.u * (4 + r() * 8), y); c.stroke(); }
  c.fillStyle = '#d9b26a'; c.beginPath(); c.moveTo(0, n.y(90)); c.quadraticCurveTo(w * 0.4, n.y(82), w, n.y(92)); c.lineTo(w, h); c.lineTo(0, h); c.fill(); banana(c, n.x(104), n.y(94), n.u * 36); co(c, w, n.y(96), n.y(108), 14, n.u * 4, 3);
}, (c, p, k) => {
  const n = p.binh.length, q = luot.q!, gio = max(den(k, 0.4), nhun('voi') > 0 ? 0.8 : 0), V = n === 1 ? [75, 106, 43] : [n === 2 ? 83 : 85, 107, n === 2 ? 34 : 28]; voi(c, V[0], V[1] - nay('voi', 3), V[2], -1, k.t, gio); cho(c, 'voi', V[0], V[1] - V[2] * 0.5, V[2] * 0.5, { keu: () => keu('voi', { to: 0.6 }) });
  if (k.mood === 'dung' && k.since > 0.35) { const s = V[2] / 74, x = V[0] - 53 * s, y = V[1] - 78 * s; for (let i = 0; i < 16; i++) { const f = ((k.since * 1.3 + i / 16) % 1), g = (i % 5) - 2; tron(c, x + (g * 5 + 6) * f, y - sin(f * PI) * 12 + f * f * 26, 1.1, '#7fcbe4', 0.25); } }
  if (p.voi) { // bể gạch bên trái có vòi nước chảy
    o_(c, 5, 70, 36, 36, 2, '#cf8463', 1); o_(c, 8, 73, 30, 5, 1.4, '#4fb0d0', 0.7); c.strokeStyle = 'rgba(80,30,16,.4)'; c.lineWidth = 0.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(6, 84 + i * 6); c.lineTo(40, 84 + i * 6); for (let j = 0; j < 4; j++) { c.moveTo(10 + j * 9 + (i % 2) * 4, 84 + i * 6 - 6); c.lineTo(10 + j * 9 + (i % 2) * 4, 84 + i * 6); } c.stroke(); } poly(c, [2, 54, 22, 54, 22, 60, 18, 60, 18, 57.4, 2, 57.4], '#8f9aa0', 0.8); c.fillStyle = 'rgba(79,176,208,.85)'; c.fillRect(18.6 + sin(k.t * 20) * 0.15, 60, 2.8, 15); return;
  }
  if (n === 1) { binhNuoc(c, 21, 105, 27, 68, p.binh[0], k.t); return; }
  p.binh.forEach((b, i) => { const x = n === 2 ? 15 + i * 30 : 12 + i * 23, y = n === 2 ? 104 : 101, w = n === 2 ? 23 : 18, h = n === 2 ? 58 : 52, id = `b${i}`, ten = b.mau ? `Bình ${b.mau}` : '', dung = ten && xong(k) && q.options[q.right] === ten; binhNuoc(c, x, y - nay(id, 2) - (dung ? hop(k, 4) : 0), w, h, b, k.t); if (dung) lapLanh(c, x, y - h / 2, 14, k.since / 1.2); cho(c, id, x, y - h / 2, w * 0.7, { dap: ten || undefined, keu: () => keu('rot', { to: 0.4, dai: 0.6 }) }); });
});

const nguaDua = canh<NguaPic>((c, w, h, n) => {
  const r = seeded(79); sky(c, w, h, [[0, '#73bccb'], [0.45, '#f4e9c2']]); cloud(c, w * 0.3, n.y(20), w * 0.24); hills(c, w, n.y(36), n.u * 12, '#9cc6a8', r); bamboo(c, -8, n.y(38), w + 16, n.u * 12, r, '#5f9160'); c.fillStyle = '#93b85a'; c.fillRect(0, n.y(36), w, h); poly(c, [0, n.y(41), w, n.y(41), w, n.y(107), 0, n.y(107)], '#d9a861', 0); c.fillStyle = 'rgba(120,76,30,.22)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(r() * w, n.y(44 + r() * 62), n.u * (1 + r() * 3), n.u * 0.5, 0, 0, TAU); c.fill(); }
  const x0 = 0; for (let x = x0; x < w; x += n.u * 7) { poly(c, [x, n.y(41), x + n.u * 0.9, n.y(41), x + n.u * 0.9, n.y(35), x, n.y(35)], '#fffdf6', 1.2); } c.strokeStyle = '#d3262f'; c.lineWidth = n.u * 0.8; c.beginPath(); c.moveTo(0, n.y(36.4)); c.lineTo(w, n.y(36.4)); c.stroke();
}, (c, p, k) => {
  const n = p.ngua.length, hi = () => keu('ngua', { to: 0.6 }), bui = (x: number, y: number, s: number) => { for (let i = 0; i < 3; i++) { const f = (k.t * 2 + i / 3) % 1; c.globalAlpha = (1 - f) * 0.5; tron(c, x - f * 7 * s, y - f * 2.4, (0.8 + f * 1.8) * s, '#f3dcae', 0); } c.globalAlpha = 1; };
  if (p.doan) { // hai đoạn đường, ba cột mốc
    const [a, b] = p.doan, X = [10, 50, 90], di = den(k, 1.2) * 78; c.strokeStyle = '#a97b3c'; c.lineWidth = 7; c.beginPath(); c.moveTo(6, 98); c.lineTo(94, 98); c.stroke(); c.strokeStyle = '#ecd59a'; c.lineWidth = 5; c.stroke(); X.forEach((x, i) => { poly(c, [x - 0.8, 98, x - 0.8, 74, x + 0.8, 74, x + 0.8, 98], '#8b5a2e', 0.6); poly(c, [x, 74, x + 10, 77, x, 80.6], ['#1f6f66', '#f6c343', '#d3262f'][i], 0.7); });
    [a, b].forEach((v, i) => { const x = 30 + i * 40; c.strokeStyle = '#c23a24'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X[i] + 3, 64); c.lineTo(X[i], 64); c.lineTo(X[i], 69); c.moveTo(X[i + 1] - 3, 64); c.lineTo(X[i + 1], 64); c.lineTo(X[i + 1], 69); c.moveTo(X[i], 64); c.lineTo(X[i + 1], 64); c.stroke(); bien(c, `${v} km`, x, 58.6, 27, 10.6, '#fff6dc', 0, 7.2); }); ngua(c, 11 + di, 100 - nay('n0', 3), 20, 1, k.mood === 'dung' ? k.t : 0.3, MAU[p.ngua[0].mau]); if (di > 1 && di < 77) bui(3 + di, 99, 1); cho(c, 'n0', 11, 92, 10, { keu: hi }); return;
  }
  const h = n > 2 ? 20 : 27, ys = n > 2 ? [57, 73, 89, 105] : p.thuoc ? [64, 92] : [70, 102], q = luot.q!; if (!p.thuoc) { for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fffdf6' : INK; c.fillRect(94 + j * 2.4, 43 + i * 7, 2.4, 7); } } c.strokeStyle = 'rgba(255,253,246,.75)'; c.lineWidth = 0.7; c.setLineDash([3, 2]); for (let i = 1; i < n; i++) { const y = (ys[i - 1] + ys[i]) / 2 - h * 0.35 + 5; c.beginPath(); c.moveTo(0, y); c.lineTo(94, y); c.stroke(); } c.setLineDash([]);
  if (p.thuoc) { const X = (v: number) => 7 + v * 8.6; for (let i = 0; i <= 10; i++) { poly(c, [X(i) - 2.9, 104, X(i) - 2.9, 97.6, X(i) + 2.9, 97.6, X(i) + 2.9, 104], '#fff6dc', 0.6); chu(c, String(i), X(i), 101, 4.4); } p.ngua.forEach((g, i) => { const x = X(g.cho * 10); c.strokeStyle = MAU[g.mau]; c.lineWidth = 1; c.setLineDash([1.6, 1.2]); c.beginPath(); c.moveTo(x, ys[i]); c.lineTo(x, 97); c.stroke(); c.setLineDash([]); poly(c, [x - 1.8, 94.6, x + 1.8, 94.6, x, 97.6], MAU[g.mau], 0.5); ngua(c, x - 5, ys[i] - nay(`n${i}`, 3), 21, 1, k.t + i, MAU[g.mau]); cho(c, `n${i}`, x - 2, ys[i] - 9, 10, { keu: hi }); }); return; }
  p.ngua.forEach((g, i) => { const ten = `Ngựa áo ${g.mau}`, dap = n > 2, dung = dap && xong(k) && q.options[q.right] === ten, x = 12 + g.cho * 78 + sin(k.t * 2.2 + i * 2) * 0.8 + (dung ? den(k, 0.8) * 6 : 0), id = `n${i}`; bong(c, x, ys[i], h * 0.4); bui(x - h * 0.4, ys[i] - 1, h / 20); if (dung) lapLanh(c, x, ys[i] - h * 0.5, 11, k.since / 1.2); ngua(c, x, ys[i] - nay(id, 3), h, 1, k.t + i * 0.37, MAU[g.mau], ['#9b6236', '#e9dcc6', '#6a4a36', '#b9824e'][i]); cho(c, id, x, ys[i] - h * 0.5, h * 0.62, { keu: hi, dap: dap ? ten : undefined }); });
});

const cuDem = canh<CuPic>((c, w, h, n) => {
  const r = seeded(87); sky(c, w, h, [[0, '#0f2440'], [0.6, '#2b4c6b'], [1, '#456f7c']]); starsky(c, w, n.y(70), r, 70); moon(c, n.x(88), n.y(32), n.u * 8); hills(c, w, n.y(92), n.u * 16, '#23465a', r); bamboo(c, -8, n.y(96), w + 16, n.u * 16, r, '#1d4746'); c.fillStyle = '#1b3b34'; c.fillRect(0, n.y(94), w, h); house(c, n.x(60), n.y(100), n.u * 32, { lit: true, tv: false }); haystack(c, n.x(8), n.y(104), n.u * 18, r);
}, (c, p, k) => {
  const keuC = k.mood === 'dung' && k.since < 2.2, cuKeu = () => keu('cu', { to: 0.8 }), canhCay = (x1: number, y1: number, x2: number, y2: number) => { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, y1 - 3, x2, y2); c.stroke(); c.strokeStyle = '#6a4a36'; c.lineWidth = 3.6; c.stroke(); c.fillStyle = '#3f7a4c'; c.strokeStyle = INK; c.lineWidth = 0.6; for (const f of [0.25, 0.7, 0.95]) { c.beginPath(); c.ellipse(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f - 4.6, 4, 1.9, -0.6, 0, TAU); c.fill(); c.stroke(); } };
  if (p.b) { canhCay(20, 104, 80, 103); cu(c, 50, 102 - nay('cu', 3), 31, k.t, keuC || nhun('cu') > 0); dongHo(c, 24, 48, 18.4, ...p.a); dongHo(c, 76, 48, 18.4, ...p.b, '#1f6f66'); muiTen(c, 50, 48, 0, 5.4, '#ffd23f'); cho(c, 'cu', 50, 88, 15, { keu: cuKeu }); return; }
  canhCay(-4, 100, 42, 97); cu(c, 20, 97.6 - nay('cu', 3), 37, k.t, keuC || nhun('cu') > 0); dongHo(c, 65, 62, 26, ...p.a); cho(c, 'cu', 20, 80, 17, { keu: cuKeu });
});

const bocLich = canh<LichPic>((c, w, h, n) => {
  c.fillStyle = '#f2dcab'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(190,140,70,.16)'; for (let x = 0; x < w; x += n.u * 10) c.fillRect(x, 0, n.u * 5, h); c.fillStyle = '#b9763f'; c.fillRect(0, n.y(96), w, h); poly(c, [-4, n.y(94), w + 4, n.y(94), w + 4, n.y(97), -4, n.y(97)], '#8b5a2e', 2); jar(c, n.x(10), n.y(76), n.u * 24);
  // Cành đào trong bình
  c.lineCap = 'round'; for (const [m, d] of [[INK, 1.7], ['#6a4a36', 1]] as const) { c.strokeStyle = m; c.lineWidth = n.u * d; c.beginPath(); c.moveTo(n.x(10), n.y(54)); c.quadraticCurveTo(n.x(8), n.y(40), n.x(18), n.y(27)); c.moveTo(n.x(9), n.y(46)); c.quadraticCurveTo(n.x(0), n.y(40), n.x(-3), n.y(31)); c.moveTo(n.x(12), n.y(37)); c.lineTo(n.x(24), n.y(36)); c.stroke(); } const r = seeded(12); for (const [x, y] of [[18, 27], [15, 32], [23, 36], [18, 37], [-3, 31], [1, 38], [5, 43], [11, 42], [9, 34], [21, 31]]) { for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + r(); tron(c, n.x(x) + cos(a) * n.u * 1.3, n.y(y) + sin(a) * n.u * 1.3, n.u * 1.05, '#f38fb0', 0); } tron(c, n.x(x), n.y(y), n.u * 0.6, '#ffe27a', 0); }
}, (c, p, k) => {
  const x = 63, y = 27, w = 56, h = 66, to = (ngay: string, thu: string) => { o_(c, x - w / 2, y, w, h, 1.6, '#fffdf6', 1); o_(c, x - w / 2, y, w, 13, 1.6, '#c23a24', 1); chu(c, `Tháng ${p.thang}`, x, y + 7, 7.4, '#fff6dc', 48); chu(c, ngay, x, y + 34, 27, thu === 'Chủ nhật' ? '#c23a24' : INK, 46); if (thu) { c.fillStyle = '#f6c343'; c.fillRect(x - w / 2 + 0.6, y + h - 14, w - 1.2, 13.4); chu(c, thu, x, y + h - 6.8, 8, '#7a1f14', 50); } };
  c.fillStyle = 'rgba(80,40,10,.25)'; c.fillRect(x - w / 2 + 1.6, y + 2.4, w, h + 1.6); for (let i = 3; i > 0; i--) o_(c, x - w / 2 + i * 0.5, y + i * 0.9, w, h, 1.6, '#efe3c6', 0.6); const thu = p.thu === undefined ? '' : TEN_THU[p.thu]; if (k.mood === 'dung') { o_(c, x - w / 2, y, w, h, 1.6, '#fffdf6', 1); o_(c, x - w / 2, y, w, 13, 1.6, '#c23a24', 1); chu(c, luot.q!.options[luot.q!.right], x, y + 38, 13, '#c23a24', 48); }
  const f = den(k, 1, 0.1); if (f < 1) { c.save(); c.translate(x + f * 40, y + f * 20); c.rotate(f * 1.1); c.globalAlpha = 1 - f * f; c.translate(-x, -y - f * f * 30); to(String(p.ngay), thu); c.restore(); }
  tron(c, x, y - 0.4, 1.4, '#6d7f84'); kid(c, 15, 109 - hop(k, 4), 40, HOA, pose(k, { arm: 0.8 })); cho(c, 'be', 15, 92, 14, { keu: cuoiBe }); cho(c, 'lich', x, y + h / 2, 26, { keu: () => phat('lat', { to: 0.7 }) });
});

const ruocDen = canh<DenPic>((c, w, h, n) => {
  const r = seeded(98); sky(c, w, h, [[0, '#14264a'], [0.7, '#3d4f7a'], [1, '#59608a']]); starsky(c, w, n.y(60), r, 60); bamboo(c, -8, n.y(72), w + 16, n.u * 18, r, '#1d4746'); communalHouse(c, n.x(50), n.y(72), n.u * 50); c.fillStyle = 'rgba(16,30,58,.45)'; c.fillRect(0, n.y(40), w, n.y(72) - n.y(40)); moon(c, n.x(50), n.y(14), n.u * 9); c.fillStyle = '#7d5a48'; c.fillRect(0, n.y(71), w, h); c.strokeStyle = 'rgba(30,14,8,.35)'; c.lineWidth = 1.4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, n.y(72 + i * i)); c.lineTo(w, n.y(72 + i * i)); c.stroke(); }
}, (c, p, k) => {
  const n = p.day.length, hai = n > 6, cot = hai ? ceil(n / 2) : n, NG = [BI, HOA, TEO, ...FRIENDS.slice(2)], q = luot.q!, dap = q.options[q.right];
  p.day.forEach((d, i) => {
    const hg = hai && i >= cot ? 1 : 0, so = hg ? n - cot : cot, b = min(20, 96 / cot), x = 50 + ((i - hg * cot) - (hai ? cot - 1 : so - 1) / 2) * b, y = hai ? (hg ? 108 : 68) : 105, hk = hai ? 20 : 30, r = min(b * 0.4, hai ? 6.6 : 8.4), Y = y - hk - r * 0.7 + sin(k.t * 3 + i) * 0.5, j = hop(k, 3, i), id = `d${i}`, lay = d ?? (xong(k) ? ((Object.keys(TEN_DEN) as (keyof typeof TEN_DEN)[]).find((z) => TEN_DEN[z] === dap) ?? null) : null);
    c.strokeStyle = '#a97b3c'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x + hk * 0.2, y - hk * 0.42 - j); c.lineTo(x, Y - j); c.stroke(); kid(c, x, y - j, hk, NG[i % NG.length], pose(k, { arm: 0.75, stride: sin(k.t * 3 + i) * 0.4 }));
    const s = p.so ? (p.so[i] ?? (xong(k) ? Number(dap) : null)) : undefined; if (s !== undefined) { bien(c, s === null ? '?' : String(s), x, Y - j, b * 0.92, 10.4, s === null ? '#ffd23f' : p.so![i] === null ? '#ffe27a' : '#fff6dc', 0, 7); return; }
    if (lay) { if (!d) lapLanh(c, x, Y - j, r * 1.3, k.since / 1.2); denRuoc(c, lay, x, Y - j - nay(id, 3), r, k.t + i); } else { tron(c, x, Y - j, r * 0.95, '#ffd23f', 0.8); chu(c, '?', x, Y - j + 0.6, r * 1.5, '#c23a24'); }
    cho(c, id, x, Y, r * 1.2, { keu: () => phat('trongcon', { to: 0.5 }) }); if (hai) { tron(c, x - b * 0.3, y - 1.4, 2.2, '#c23a24', 0.4); chu(c, String(i + 1), x - b * 0.3, y - 1.2, 2.8, '#fff'); }
  });
});

const bocBi = canh<BiPic>((c, w, h, n) => {
  const r = seeded(109); sky(c, w, h, [[0, '#8fcbd0'], [0.5, '#f2e9c4']]); cloud(c, w * 0.7, n.y(24), w * 0.24); bamboo(c, -8, n.y(48), w + 16, n.u * 16, r, '#5f9160'); brickWall(c, 0, n.y(56), w, n.u * 12); c.fillStyle = '#cf9257'; c.fillRect(0, n.y(56), w, h); c.fillStyle = 'rgba(110,62,20,.22)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(r() * w, n.y(58 + r() * 50), n.u * (0.6 + r() * 2.4), n.u * 0.5, 0, 0, TAU); c.fill(); }
}, (c, p, k) => {
  const loai = p.bi, cach = () => phat('bi', { to: 0.7 });
  if (p.bang) { // biểu đồ xếp bằng bi
    o_(c, 6, 27, 88, 79, 3, '#fffdf6', 1); const y0 = 95, b = 7.7; for (let i = 0; i <= 8; i++) { c.strokeStyle = 'rgba(43,29,21,.22)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(16, y0 - i * b); c.lineTo(90, y0 - i * b); c.stroke(); chu(c, String(i), 11.4, y0 - i * b + 0.3, 4.4, '#6b4a32'); } c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(16, y0 - 8.4 * b); c.lineTo(16, y0); c.lineTo(91, y0); c.stroke();
    loai.forEach(([m, n], i) => { const x = 27 + i * 18, id = `c${i}`, dung = xong(k) && luot.q!.options[luot.q!.right] === `Màu ${m}`; if (dung) o_(c, x - 6, y0 - n * b, 12, n * b, 1.4, 'rgba(255,214,60,.5)', 0); for (let j = 0; j < n; j++) marble(c, x, y0 - (j + 0.5) * b - nay(id, 1.4) * (j / 4), 3.6, MAU[m], j + i, false); m.split(' ').forEach((s, z, a) => chu(c, s, x, y0 + (a.length > 1 ? 3.4 + z * 4.1 : 5.2), a.length > 1 ? 3.9 : 4.6, INK, 17, false)); cho(c, id, x, y0 - (n * b) / 2, max(7, (n * b) / 2), { keu: cach }); }); return;
  }
  // Túi vải mở miệng, nhìn thấy bi bên trong
  c.beginPath(); c.moveTo(18, 44); c.bezierCurveTo(-4, 74, 2, 106, 24, 107); c.lineTo(56, 107); c.bezierCurveTo(78, 106, 84, 74, 62, 44); c.closePath(); c.fillStyle = '#e7d3a6'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(20, 52); c.bezierCurveTo(6, 76, 8, 100, 26, 102.6); c.lineTo(54, 102.6); c.bezierCurveTo(72, 100, 74, 76, 60, 52); c.closePath(); c.fillStyle = 'rgba(120,84,40,.3)'; c.fill();
  const tat = loai.flatMap(([m, n]) => Array<Mau>(n).fill(m)), r = seeded(tat.length * 7 + loai[0][1]), bi = tat.map((m) => [m, r()] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]), R = min(5.3, 24 / Math.sqrt(bi.length + 2)), hang: number[] = []; let con = bi.length; for (let so = max(3, floor(47 / (R * 2.1))); con > 0; ) { const n = min(con, hang.length % 2 ? so - 1 : so); hang.push(n); con -= n; }
  let i = 0; hang.forEach((n, y) => { for (let j = 0; j < n; j++, i++) { const X = 40 + (j - (n - 1) / 2) * R * 2.12 + (r() - 0.5) * 0.8, Y = 100.6 - R - y * R * 1.84, id = `b${i}`; marble(c, X, Y - nay(id, 3) - hop(k, 2.6, i), R, MAU[bi[i]], i * 1.3, false); cho(c, id, X, Y, R, { dem: true, keu: cach }); huyHieu(c, id, X, Y - nay(id, 3), R * 0.6); } });
  c.strokeStyle = '#c23a24'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(17, 45); c.quadraticCurveTo(40, 51, 63, 45); c.stroke(); for (const o of [-1, 1]) { c.beginPath(); c.moveTo(63, 45); c.quadraticCurveTo(70, 44 + o * 5, 73, 49 + o * 4); c.stroke(); }
  kid(c, 87, 108 - hop(k, 4), 38, { ...BI, hat: xong(k) ? undefined : 'bitmat' }, pose(k, { arm: 0.6 })); cho(c, 'be', 87, 90, 12, { keu: cuoiBe });
});

export const SCENES_2: Record<string, Scene> = { 'cho-xuong': choXuong, 'dieu-hinh': dieuHinhC, 'lat-san': latSan, 'can-dua': canDua, 'voi-tam': voiTam, 'ngua-dua': nguaDua, 'cu-dem': cuDem, 'boc-lich': bocLich, 'ruoc-den': ruocDen, 'boc-bi': bocBi };
