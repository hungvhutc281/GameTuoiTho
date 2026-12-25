// Ăn trộm ổi nhà hàng xóm: leo cây hái ổi chín lúc ông Năm ngủ trưa, ông thức dậy thì ôm giỏ chạy.
import { phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick, rand } from '../../engine/util.ts';
import type { Clay, V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { GO, LA, NGOI, RA } from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';
import { NHO } from './canh.ts';
import type { De } from './luat-chay.ts';
import { LoiNoi, hetToang, nenDat, oNut, thanhDo, trong_, veNut, ytren } from './man-chung.ts';
import { CHO_XOM } from './nguoi3d.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { chuTo, chuVua, hop, matNguoiLon } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs, hypot, random, floor } = Math, TAU = PI * 2;
const DU = ['rao', 'rom', 'muong', 'chuoi', 'xe', 'bun', 'cui', 'ga'] as const;
const DE: [De, De, De, De] = [
  { dai: 210, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 3, thap: 3, ngang: 2, mem: 2 }, vat: [...DU] },
  { dai: 290, v: 7.1, nhip: 1.3, cach: 6.1, duoi: 1.03, them: 0.03, hang: { mot: 3, hai: 2, thap: 3, ngang: 2, cui: 2, mem: 2 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh'] },
  { dai: 370, v: 7.8, nhip: 1.14, cach: 5.7, duoi: 1.035, them: 0.052, hang: { mot: 2, hai: 3, thap: 3, ngang: 2, cui: 3, mem: 2, cong: 1, re: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau'] },
  { dai: 470, v: 8.6, nhip: 0.98, cach: 5.5, duoi: 1.036, them: 0.09, hang: { hai: 3, thap: 3, ngang: 2, cui: 3, mem: 1, cua: 2, doi: 2, cong: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau', 'thoc'] },
];
/** can: phải hái mấy quả; ngu, bao, mo: ông ngủ, cựa mình, ngó ra mấy giây; on: mỗi quả rung cây chừng nào; lang: cây lặng lại nhanh hay chậm. */
const MUC = [{ can: 5, ngu: [3.2, 4.8], bao: 1.05, mo: 1.3, on: 0.17, lang: 0.17 }, { can: 7, ngu: [2.6, 4.2], bao: 0.8, mo: 1.5, on: 0.2, lang: 0.15 }, { can: 8, ngu: [2.1, 3.6], bao: 0.62, mo: 1.7, on: 0.22, lang: 0.14 }, { can: 10, ngu: [1.7, 3.2], bao: 0.5, mo: 1.8, on: 0.23, lang: 0.13 }];
/** Rung quá vạch này mà ông ngó ra là lộ. */
const VACH = 0.62;

const thanCay = (c: Clay) => {
  c.rope('#b98a5e', [[0, -0.1, 0], [-0.12, 0.8, 0.02], [0.02, 1.5, 0]], 0.2, 0.15); c.soft(() => { for (const [x, y, z, s] of [[-0.05, 0.5, 0.19, 0.08], [0.06, 1.0, 0.16, 0.07], [-0.14, 1.2, 0.13, 0.05], [0.12, 0.25, 0.15, 0.07]] as const) c.ball('#d9b088', x, y, z, s, s * 1.5, 0.02, 1); });
  for (const p of [[[0, 1.45, 0], [-0.7, 2.1, 0.12], [-1.45, 2.65, 0.15]], [[0, 1.45, 0], [0.75, 2.05, 0.1], [1.5, 2.55, 0.1]], [[0, 1.5, 0], [0.1, 2.4, -0.1], [-0.1, 3.3, -0.1]], [[0.02, 1.5, 0], [0.5, 2.5, 0.05], [0.8, 3.1, 0]]] as V3[][]) c.rope('#a9794e', p, 0.12, 0.05);
};
const TAN: [number, number, number, number][] = [[-1.5, 2.75, -0.1, 0.8], [-0.7, 3.35, -0.2, 0.85], [0.35, 3.75, -0.3, 0.85], [1.25, 3.2, -0.2, 0.85], [1.7, 2.6, -0.1, 0.68], [0.1, 2.75, -0.55, 0.85], [-1.0, 2.35, -0.35, 0.6], [1.0, 2.4, -0.45, 0.6]];
const tanLa = (c: Clay, r: () => number) => {
  TAN.forEach(([x, y, z, s], i) => c.ball([RA, '#5a9a48', LA][i % 3], x, y, z, s, s * 0.74, s * 0.72, 2));
  c.soft(() => { for (let i = 0; i < 150; i++) { const [x, y, z, s] = TAN[i % TAN.length], a = r() * TAU, b = r() * 1.5 - 0.35, px = x + cos(a) * cos(b) * s, py = y + sin(b) * s * 0.76, pz = z + abs(sin(a)) * cos(b) * s * 0.74, g = r() * TAU, d = 0.2 + r() * 0.1; c.sheet(['#79b34e', '#5f9d45', '#8cc05c', '#4f8f47'][i % 4], 3, 1, (u, v) => { const w = (v - 0.5) * 0.13 * sin(0.3 + u * 2.6); return [px + cos(g) * d * u - sin(g) * w, py + sin(g) * d * u * 0.6 + cos(g) * w - u * u * 0.05, pz + 0.05 + sin(u * 3) * 0.05]; }, true); } });
};
/** Nhà ông Năm có cửa sổ thật để ông thò đầu ra. */
const nhaOng = (c: Clay, r: () => number) => {
  const t = '#efd9a6', v = (x0: number, x1: number, y0: number, y1: number) => c.box(t, x1 - x0, y1 - y0, 0.16, (x0 + x1) / 2, y0, 0); c.box('#b89b78', 7.2, 0.14, 5.6, 0, -0.02, -1.1); v(-3.3, -2.3, 0.1, 2.45); v(-2.3, -0.9, 0.1, 1); v(-2.3, -0.9, 2.05, 2.45); v(-0.9, 0.5, 0.1, 2.45); v(0.5, 1.6, 2.15, 2.45); v(1.6, 3.3, 0.1, 2.45); c.box('#4a3020', 6.4, 2.3, 0.1, 0, 0.1, -1.7); c.box('#7a5a40', 6.4, 0.04, 1.8, 0, 0.12, -0.85); for (const q of [-1, 1]) c.box('#d9c08e', 0.16, 2.35, 3.6, q * 3.3, 0.1, -1.75);
  c.box('#a9713d', 1.62, 0.09, 0.3, -1.6, 0.96, 0.06); for (const x of [-2.36, -0.84]) c.box(GO, 0.1, 1.16, 0.22, x, 0.96, 0.02); c.box(GO, 1.62, 0.1, 0.22, -1.6, 2.04, 0.02); for (const x of [0.46, 1.64]) c.box(GO, 0.1, 2.1, 0.22, x, 0.1, 0.02); c.box(GO, 1.28, 0.1, 0.22, 1.05, 2.14, 0.02);
  c.at(0, 0, -1.6, 0, 1, () => M.roof(c, NGOI, 8, 5.4, 1.75, 2.42, 0, 0.72, '#7d2f1f')); for (const x of [-3.2, -0.35, 2.75]) c.cyl('#c9b48c', 0.09, 0.1, 2.25, x, 0.1, 1.25, 9); c.box('#c98a5c', 7, 0.03, 2.6, 0, 0.1, 1.2);
  c.at(2.5, 0.12, 0.55, -0.2, 0.62, () => MON.chong(c, r, 0)); c.at(-2.9, 0.1, 0.7, 0, 0.62, () => MON.chum(c, r, 0)); c.soft(() => { for (let i = 0; i < 9; i++) c.ball('#f2c14a', 2.0 + (i % 3) * 0.13, 1.75 - floor(i / 3) * 0.2, 1.22, 0.05, 0.12, 0.05, 0); c.bar('#8a6a2a', [1.9, 1.95, 1.22], [2.4, 1.95, 1.22], 0.02); }); // bắp ngô treo hiên
};
interface Qua { o: ReturnType<KhungBay>; x: number; y: number; z: number; loai: 0 | 1 | 2; t: number; cho: number; roi: number; vy: number }
type KhungBay = Canh['K']['bay'];
const VEQUA: ((c: Clay) => void)[] = [
  (c) => { c.at(0, 0, 0, 0, 0.95, () => NHO.oi(c)); }, // chín vàng
  (c) => { c.ball('#3f7f3c', 0, 0, 0, 0.13, 0.125, 0.13, 2); c.ball('#5f9d45', 0.03, 0.03, 0.06, 0.07, 0.07, 0.07, 1); c.bar('#6b4a2a', [0, 0.1, 0], [0.02, 0.19, 0], 0.014); }, // còn xanh
  (c) => { c.ball('#c08a3c', 0, 0, 0, 0.19, 0.185, 0.19, 2); c.soft(() => { c.ball('#6b4524', 0.07, 0.03, 0.16, 0.05, 0.05, 0.03, 1); c.ball('#6b4524', -0.09, -0.05, 0.15, 0.035, 0.035, 0.03, 1); }); c.rope('#f3f0c4', [[0.07, 0.03, 0.18], [0.13, 0.1, 0.23], [0.2, 0.08, 0.22], [0.25, 0.14, 0.2]], 0.032, 0.03); c.ball('#c9503a', 0.26, 0.15, 0.2, 0.036, 0.036, 0.036, 1); c.bar('#6b4a2a', [0, 0.16, 0], [0.02, 0.26, 0], 0.016); }, // có sâu
];
const THOAI = [['Ổi nhà ông Năm chín vàng kìa!', 'Ông đang ngủ trưa, nghe ngáy không?', 'Tao leo, tụi bây hứng giỏ nha!'], ['Bữa nay ổi còn sai hơn bữa trước!', 'Ông ngủ tỉnh lắm đó, khẽ thôi.'], ['Ổi nhiều quá trời, mà ông mới nuôi chó!', 'Đứa nào làm rơi dép là chết cả lũ.'], ['Ông Năm dọa ai trộm nữa là mách mẹ đó!', 'Hái đủ mười trái rồi dông thẳng nha!']];

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, u = MUC[s.practice ? 0 : muc], can = s.practice ? 3 : u.can, r = hat(909), dem_ = [] as ReturnType<KhungBay>[]; K.anDuong = true;
  const dat = K.bay((c) => {
    nenDat(c, -38, 38, -44, 16, 4, (x, z) => (hypot(x, z * 0.8) < 5 ? null : ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)]), -0.012); nenDat(c, -7, 7, -6, 9, 1, (x, z) => (hypot(x + 0.2, z * 0.8) < 3 ? ['#c99863', '#c2905a', '#d0a06c'][floor(r() * 3)] : ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)]), 0);
    c.soft(() => { for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 13, z = -5 + r() * 12; if (hypot(x, z) > 2.4) c.cone(i % 2 ? '#7fab4c' : '#a3c766', 0.05, 0.14 + r() * 0.12, x, 0, z, 3, 0, (r() - 0.5) * 0.5); } for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 2.6; c.ball(i % 3 ? '#9ab04c' : '#c08a3c', cos(a) * d, 0.015, sin(a) * d, 0.09, 0.012, 0.05, 0); } });
    c.at(2.7, 0, -6.4, -0.08, 1, () => nhaOng(c, r)); c.at(-4.4, 0, -4.4, 0.4, 1, () => MON.chuoi(c, r, 0)); c.at(-5.8, 0, -1.6, 0, 1, () => MON.rom(c, r, 0)); c.at(-3.3, 0, -7.2, 0.5, 0.95, () => MON.gieng(c, r, 0)); c.at(-7.5, 0, -8, 0, 1.2, () => M.tree(c, 4.4, RA, 3)); c.at(8.4, 0, -11, 0, 1.2, () => M.palm(c, 5.4, 0.3)); c.at(-1.5, 0, -14, 0, 1, () => M.house(c, 6, { la: true })); for (let i = 0; i < 5; i++) c.at(-13 + i * 7, 0, -19 - (i % 2) * 3, i, 1, () => M.bamboo(c, 5.4, 6));
    for (const [x0, z0, x1, z1] of [[-7, 4.6, -7, -9.6], [7, 4.6, 7, -9.6], [-7, -9.6, 7, -9.6]] as const) { const n = floor(hypot(x1 - x0, z1 - z0) / 0.34); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); c.bar(i % 2 ? '#d9b766' : '#c9a455', [x, 0, z], [x + (r() - 0.5) * 0.08, 0.95 + r() * 0.2, z], 0.04, 0.034, 5); } for (const y of [0.4, 0.78]) c.bar('#b98f45', [x0, y, z0], [x1, y, z1], 0.03); }
    c.at(4.6, 0, -1.4, 0, 0.7, () => MON.hoa(c, r, 0)); c.at(3.4, 0, -2.6, 0, 0.8, () => MON.ga(c, r, 0));
  });
  const cay = K.bay((c) => { thanCay(c); }), tan = K.bay((c) => tanLa(c, r)); const cua = K.bay((c) => { c.box('#8b5a34', 1.04, 2.02, 0.07, 0.52, 0, 0); c.soft(() => { for (const y of [0.3, 1.1]) c.box('#6f4426', 0.7, 0.6, 0.02, 0.52, y, 0.04); }); }, 0, 0, 0), canh2 = [-1, 1].map((q) => K.bay((c) => { c.box('#2b7f74', 0.68, 1.04, 0.05, q * 0.34, 0, 0); c.soft(() => { for (let i = 0; i < 6; i++) c.box('#1f655c', 0.54, 0.05, 0.02, q * 0.34, 0.12 + i * 0.15, 0.03); }); }));
  const nhaX = 2.7, nhaZ = -6.4, gN = -0.08, noiNha = (x: number, z: number): [number, number] => [nhaX + cos(gN) * x + sin(gN) * z, nhaZ - sin(gN) * x + cos(gN) * z]; { const [x, z] = noiNha(0.52, 0.1); cua.position.set(x, 0.12, z); canh2.forEach((o, i) => { const [a, b] = noiNha(i ? -0.92 : -2.28, 0.14); o.position.set(a, 1.02, b); }); }
  const gio = K.bay((c) => { c.cyl('#c9a455', 0.34, 0.24, 0.3, 0, 0, 0, 14); c.soft(() => { for (const y of [0.07, 0.17, 0.27]) c.ring('#a97f34', 0.26 + y * 0.32, 0.013, 0, y, 0); }); c.cyl('#8a6a3a', 0.3, 0.3, 0.01, 0, 0.27, 0, 14); c.ring('#b98f45', 0.34, 0.022, 0, 0.3, 0); }), trongGio = Array.from({ length: 9 }, (_, i) => { const o = K.bay((c) => { c.ball(i % 3 ? '#ecd84e' : '#f5e676', 0, 0, 0, 0.12, 0.115, 0.12, 1); }); o.visible = false; return o; });
  const ong = C.nguoi('ong', { lon: true, gia: true, dauTran: true, ao: '#7a6a52', quan: '#3b3f4a', cam: 'choi', cao: 1.8 }), cho = muc > 0 && !s.practice ? C.cho('oi-cho', CHO_XOM[0]) : null; cho?.dat(4.9, 0, -3.9, -0.5, 1, 99);
  const CHO: [number, number][] = [[-1.75, 2.35], [-1.35, 3.05], [-0.95, 2.55], [-0.62, 3.3], [-0.28, 2.75], [0.05, 3.55], [0.3, 2.95], [0.62, 3.65], [0.78, 2.5], [1.1, 3.1], [1.45, 2.62], [1.75, 3.05], [-0.55, 2.12], [1.18, 2.12]], qua: Qua[] = [];
  const mocQua = (q: Qua, dau = false) => { const chin = qua.filter((x) => x !== q && x.loai === 0 && !x.cho && !x.roi).length; q.loai = chin < 3 || random() < [0.62, 0.52, 0.46, 0.42][muc] ? 0 : random() < (muc ? 0.45 : 0.25) ? 2 : 1; const o = K.bay(VEQUA[q.loai]); if (q.o) K.bo(q.o); q.o = o; q.t = dau ? 0.6 : 0; q.roi = 0; };
  for (const [x, y] of CHO) { let z = 0.2; for (const [a, b, d, S] of TAN) { const e = 1 - ((x - a) / S) ** 2 - ((y - b) / (S * 0.74)) ** 2; if (e > 0) z = max(z, d + Math.sqrt(e) * S * 0.72); } const q = { o: null as unknown as Qua['o'], x, y, z: z + 0.13, loai: 0, t: 0, cho: 0, roi: 0, vy: 0 } as Qua; qua.push(q); mocQua(q, true); }
  const loi = new LoiNoi(); let pha: 'vao' | 'hai' | 'vo' = 'vao', t = 0, T = 0, dem = 0, on = 0, cT = rand(u.ngu[0], u.ngu[1]), ngo: 'ngu' | 'cua' | 'nhin' = 'ngu', mo = 0, xong: Xong | null = null, lo = false, voi = 0, voiX = 0, ngay = 0, chuot = 3, noiT = 2, cuaMo = 0, tham = 0, truot = false, lc = 0;
  const cau = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Nhanh tay lên nha!', 'Suỵt… ông ngáy kìa!', 'Lựa trái vàng thôi đó!'])], dai = 1.9, tong = cau.length * dai + 0.4, nut = () => oNut(s, 0, 1); s.stat(0, s.practice ? 120 : DE[muc].dai); s.stat(1, 0);
  const toang = (vi: string) => { if (pha === 'vo') return; lo = vi !== 'chuon'; pha = 'vo'; t = 0; s.prompt(''); loi.xoa(); navigator.vibrate?.(100); sfx.drum(1); if (vi === 'chuon') { phat('dut', { to: 1 }); loi.noi(me, 'Rắc! Gãy cành rồi!', 1.2); } else if (vi === 'thay') loi.noi(ong, 'Đứa nào trên cây đó?!', 1.6); else loi.noi(ong, 'Cây rung ầm ầm vậy kìa!', 1.6); phat('ket', { to: 0.9, cao: -3 }); if (cho) phat('cho', { to: 0.8, tre: 0.5 }); };
  const hai = (q: Qua) => {
    voi = 0.45; voiX = q.x; q.roi = 0.001; q.vy = 0.6; phat('dut', { to: 0.3, cao: 5 }); phat('ao', { to: 0.4 }); for (let i = 0; i < 5; i++) K.det.them(q.x + (random() - 0.5) * 0.4, q.y, q.z, (random() - 0.5) * 1.5, random(), random(), 0.13, i % 2 ? '#79b34e' : '#5f9d45', 1.6, 2);
    if (ngo === 'nhin') { toang('thay'); return; } const p = K.chieu(q.x, q.y, q.z); if (!q.loai) { dem++; on += u.on; chuot = 3; phat('nhat', { to: 0.6, cao: min(9, dem) }); s.float('+1', p[0], p[1], '#e6f27a', 25, 0.8); s.stat(1, dem * 10); if (dem === can) { sfx.right(); loi.noi(ban[1].ng, 'Đủ rồi, chuồn thôi!', 2); } else if (dem > can) { tham++; } } else if (q.loai === 1) { on += u.on * 1.5; loi.noi(ban[0].ng, pick(['Trái xanh lè à!', 'Chát lắm, lựa trái vàng!'])); phat('sai', { to: 0.4 }); s.float('Còn xanh!', p[0], p[1], '#ffb0a0', 19, 0.8); } else { on += u.on * 2; loi.noi(me, pick(['Á! Con sâu!', 'Eo ơi, sâu bò lên tay!'])); phat('oa', { to: 0.5, cao: 4 }); s.float('Sâu!', p[0], p[1], '#ffb0a0', 22, 0.8); }
  };
  const dienCay = (dt: number) => { const l = on * 0.05 + voi * 0.03; tan.rotation.z = sin(T * 17) * l; tan.position.x = sin(T * 13) * l * 0.6; tan.scale.y = 1 + sin(T * 21) * l * 0.4; cay.rotation.z = sin(T * 17) * l * 0.25;
    for (const q of qua) { if (q.cho > 0) { q.cho -= dt; q.o.visible = false; if (q.cho <= 0) { q.cho = 0; mocQua(q); } continue; } q.o.visible = true; q.t += dt; if (q.roi) { q.roi += dt; q.vy -= 11 * dt; q.y += q.vy * dt; q.o.position.set(q.x, q.y, q.z + min(0.5, q.roi)); q.o.rotation.x += dt * 6; if (q.y < 0.95) { if (!q.loai) { const g = trongGio[(dem - 1) % 9]; g.visible = true; } phat(q.loai ? 'roi' : 'bao', { to: 0.4 }); const goc = CHO[qua.indexOf(q)]; q.y = goc[1]; q.cho = rand(1.2, 2.6); q.roi = 0; } continue; } const S = min(1, q.t * 2.6) * (q.loai ? 1 : 1 + sin(T * 3 + q.x * 4) * 0.035); q.o.scale.setScalar(S); q.o.position.set(q.x + sin(T * 17 + q.y) * l * 1.6, q.y + sin(T * 2 + q.x * 3) * 0.012, q.z); q.o.rotation.set(0, sin(T + q.x * 5) * 0.4, sin(T * 1.7 + q.x) * 0.12); } };
  const dienGio = (x: number, y: number, z: number) => { gio.position.set(x, y, z); trongGio.forEach((o, i) => { const a = i * 2.4, d = i ? 0.17 : 0; o.position.set(x + cos(a) * d, y + 0.31 + (i > 5 ? 0.09 : 0), z + sin(a) * d); }); };
  const dienNha = (dt: number) => { const [x, z] = noiNha(-1.6, lerp(-0.62, -0.2, mo)); if (pha !== 'vo') { ong.dat(x, lerp(-0.42, 0.06, mo), z, gN + sin(T * 1.7) * 0.5 * mo, 1, 99); ong.dung(dt, T, 'yen'); ong.net(mo > 0.6 ? 'gian' : 'ngu', 2); } const [ax, bx] = [lerp(0.35, 2.35, mo), lerp(-0.35, -2.35, mo)]; canh2[0].rotation.y = gN - ax; canh2[1].rotation.y = gN - bx; cua.rotation.y = gN - cuaMo * 1.9; cho?.nam(dt, T, ngo === 'nhin' ? 0.6 : 0, ngo === 'cua' ? 1 : 0); };
  const banDung = (dt: number, hung = 0) => { const roi = qua.find((q) => q.roi && !q.loai), dich = roi ? roi.x : hung + sin(T * 0.7) * 0.25, a = ban[0].ng, x0 = a.root.position.x, di = clamp(dich - x0, -3.6 * dt, 3.6 * dt); a.dat(x0 + di, 0, 1.35, abs(di) > 0.008 ? Math.sign(di) * PI / 2 * 0.7 : 0, dt); if (abs(di) > 0.008) a.chay(dt, 2.6); else a.dung(dt, T, 'yen'); a.tay[0].rotation.set(-1.25, 0, 0.2); a.tay[1].rotation.set(-1.25, 0, -0.2); a.net(ngo === 'nhin' ? 'lo' : 'cuoi', 2); dienGio(a.root.position.x, 0.5, 1.68); const b = ban[1].ng; b.dat(-2.6, 0, -0.6, 2.6, dt, 9); b.dung(dt, T, ngo === 'ngu' ? 'chum' : 'vay'); b.net('lo', 2); const d = ban[2].ng; d.dat(2.5, 0, 1.6, ngo === 'nhin' ? PI - 0.4 : -0.4, dt, 9); d.dung(dt, T, ngo === 'nhin' ? 'chum' : 'yen'); d.net('vui', 2); if (ngo !== 'nhin') { d.tay[1].rotation.set(-2.05 + sin(T * 7) * 0.12, 0, -0.35); } };
  const meCay = (dt: number) => { voi = max(0, voi - dt); me.dat(clamp(voiX * 0.35, -0.5, 0.55) * min(1, voi * 4) + 0.02, 1.0, 0.36, ngo === 'nhin' ? 0.9 : clamp(voiX * 0.5, -0.8, 0.8) * min(1, voi * 4), dt, 10); me.dung(dt, T, 'ngoi'); me.net(ngo === 'nhin' ? 'lo' : voi > 0 ? 'cuoi' : 'vui', 2); const i = voiX > 0 ? 1 : 0; if (voi > 0) me.tay[i].rotation.set(-2.7, 0, (i ? -1 : 1) * -0.35); };
  const may = (dt: number, em: number, gan = 1) => K.nhin([0.1, lerp(2.9, 2.35, gan), lerp(10.5, 7.7, gan)], [0.25, lerp(1.9, 2.05, gan), -0.4], K.gocNhin(4.7, 7.7), dt, em);
  return {
    get xong() { return xong; },
    nghi(th, dt) { T = th; dienCay(0); dienNha(dt); meCay(dt); banDung(dt); K.nhin([sin(th * 0.2) * 1.1, 2.3, 7.9], [0.25, 1.75, -0.4], K.gocNhin(4.9, 7.8), dt, 0); K.ve(-5, dt); },
    frame(dt, c) {
      t += dt; T += dt; const y0 = ytren(s);
      if (pha === 'vao') {
        const k = min(1, t / 1.5); dienCay(dt); dienNha(dt); me.dat(lerp(-3.4, -0.15, k), k > 0.8 ? (k - 0.8) * 5 : 0, lerp(4.4, 0.5, k), PI - 0.7, dt); if (k < 0.8) me.chay(dt, 2); else me.dung(dt, T, 'ngoi'); if (k >= 1) meCay(dt); ban.forEach((b, i) => { const e = clamp(t / 1.7 - i * 0.12, 0, 1), d = [[-0.3, 1.35], [-2.6, -0.6], [2.5, 1.6]][i]; if (e < 1) { b.ng.dat(lerp(-4 + i * 0.4, d[0], e), 0, lerp(4.8, d[1], e), PI - 0.5, dt); b.ng.chay(dt, 2.2); b.ng.net('cuoi', 2); } }); dienGio(ban[0].ng.root.position.x, 0.5, ban[0].ng.root.position.z + 0.33); if (t > 1.9) banDung(dt);
        const i = floor((t - 0.5) / dai); if (i >= lc && i < cau.length && t > 0.5) { lc = i + 1; loi.noi([ban[0].ng, ban[1].ng, me][i % 3], cau[i], dai - 0.1); phat('phach', { to: 0.25 }); } may(dt, dt < t ? 3 : 0, min(1, t / 1.6)); K.ve(-5, dt); s.prompt(C.lanDau && t > 1.2 ? 'Chạm để bỏ qua' : ''); if (t > tong) { pha = 'hai'; t = 0; cT = rand(2.6, 3.8); }
      } else if (pha === 'hai') {
        on = max(0, on - dt * u.lang); chuot -= dt; cT -= dt; if (cT <= 0) { if (ngo === 'ngu') { ngo = 'cua'; cT = u.bao; phat('ket', { to: 0.7 }); } else if (ngo === 'cua') { ngo = 'nhin'; cT = u.mo * rand(0.85, 1.2); if (on > VACH) toang('rung'); else phat('coi', { to: 0 }); } else { ngo = 'ngu'; cT = rand(u.ngu[0], u.ngu[1]); } }
        mo += ((ngo === 'nhin' ? 1 : ngo === 'cua' ? 0.28 : 0) - mo) * min(1, dt * 9); if (ngo === 'ngu' && (ngay -= dt) < 0) { ngay = 2.1; phat('cuakeo', { to: 0.22, cao: -5 }); }
        if ((noiT -= dt) < 0) { noiT = rand(3.4, 5.4); loi.noi(ngo === 'nhin' ? ban[1].ng : pick([ban[0].ng, ban[1].ng, ban[2].ng]), ngo === 'nhin' ? 'Nằm im, ông ngó kìa!' : dem >= can ? pick(['Đi thôi, tham quá!', 'Đủ ăn cả tuần rồi!']) : pick(['Bên trái kìa!', 'Trái đó vàng ươm!', 'Khẽ thôi, rung cây kìa!', 'Tao hứng được hết!', 'Chừa cho ông mấy trái!']), 1.5); }
        if (on >= 1) toang('rung'); dienCay(dt); dienNha(dt); meCay(dt); banDung(dt); may(dt, 4); K.ve(-5, dt); s.prompt(ngo === 'nhin' ? 'Ông ngó ra! Nằm im!' : ngo === 'cua' && s.fresh ? 'Cửa sổ kêu kìa, dừng tay!' : s.fresh && dem < 2 ? 'Chạm vào trái ổi vàng để hái' : chuot < -4 && dem < can ? 'Hái trái vàng, đừng đụng trái xanh' : '', ngo !== 'ngu');
      } else {
        on = max(0.2, on - dt * 0.5); mo = min(1, mo + dt * 6); cuaMo = min(1, max(0, (t - 0.35) * 2.6)); dienCay(dt); dienNha(dt); const [dx, dz] = noiNha(1.05, 0), k = max(0, t - 0.55); if (k > 0) { ong.dat(lerp(dx, dx - 1.2, min(1, k)), 0.12, dz - 0.7 + k * 3.4, gN - 0.25, dt); ong.chay(dt, 4.5, { gio: true }); ong.net('gian', 2); } else { ong.dat(...([noiNha(-1.6, -0.2)[0], 0.06, noiNha(-1.6, -0.2)[1]] as [number, number, number]), gN, dt); ong.dung(dt, T, 'chong'); ong.net('gian', 2); }
        const chayRa = (n: typeof me, x: number, z: number, tre: number) => { const q = max(0, t - tre); if (q <= 0) { n.dung(dt, T, 'hai'); n.net('ngac', 2); return; } n.dat(x - q * q * 1.4, 0, z + q * 4.6, -0.35, dt); n.chay(dt, 6); n.net('ngac', 2); }; const nhay = clamp((t - 0.35) * 2.4, 0, 1); if (nhay < 1) { me.dat(0.1 - nhay * 0.4, 1 * (1 - nhay) + sin(nhay * PI) * 0.3, 0.36 + nhay * 1.2, 0, dt); me.nhay(dt, 0.8); me.net('ngac', 2); } else chayRa(me, -0.3, 1.56, 0.77); ban.forEach((b, i) => chayRa(b.ng, [-0.3, -2.6, 2.5][i], [1.35, -0.6, 1.6][i], 0.4 + i * 0.1)); dienGio(ban[0].ng.root.position.x, 0.62, ban[0].ng.root.position.z + 0.3); cho?.sua(dt, T, max(0, sin(t * 14))); if (!truot && t > 0.5) { truot = true; K.rung(0.6); s.shake(0.2); sfx.smash(); }
        K.nhin([0.3, 1.9 + t * 0.35, 7.2 + t * 0.9], [0.4, 1.1, -1.2], K.gocNhin(4.9, 8), dt, 5); K.ve(-5, dt); if (t > 2.2) xong = { cach: lo ? -0.4 : 1.6 - min(1.2, tham * 0.2), thuong: dem * 10 + (lo ? 0 : 30), nho: dem, duoi: [ong, ...(cho ? [cho] : [])] };
      }
      if (pha === 'hai') { const du = dem >= can; thanhDo(c, s, 'Rung cây', on, on > VACH ? '#d9382a' : '#7fb552', `${dem}/${can}`, { vach: VACH, t: T, nguy: on > VACH }); const [wx, wz] = noiNha(-1.6, 0.3), [px, py] = K.chieu(wx, 2.45, wz); if (ngo === 'ngu') { for (let i = 0; i < 3; i++) { const k = (T * 0.45 + i / 3) % 1; c.globalAlpha = sin(k * PI); chuTo(c, 'z', px + 4 + k * 20, py - k * 34, 10 + k * 11, '#fffdf6'); } c.globalAlpha = 1; } else chuTo(c, ngo === 'cua' ? '?' : '!', px, py - 6 - abs(sin(T * 10)) * 5, ngo === 'cua' ? 34 : 46, ngo === 'cua' ? '#ffd23f' : '#ff6a4a'); if (du) veNut(c, nut(), 'Chuồn thôi!', '#ffd23f', 'hoặc tham thêm vài trái', sin(T * 6) * 2); else { hop(c, 12, s.h - 46, 178, 32, 10, 'rgba(255,253,246,.92)', 2.2); c.fillStyle = '#ecd84e'; c.strokeStyle = '#2b1d15'; c.lineWidth = 2; c.beginPath(); c.arc(30, s.h - 30, 8, 0, TAU); c.fill(); c.stroke(); chuVua(c, `Hái ${can} trái ổi vàng`, 46, s.h - 30, 13, '#2b1d15', 'left'); } }
      if (pha === 'vo' && t > 0.25) hetToang(c, s, ['Ối giời ơi!', 'Bị phát hiện rồi, chạy mau!'], t - 0.25); loi.ve(c, K, s, dt, pha === 'vo' ? s.h * 0.22 + 66 : y0 + (pha === 'hai' ? 96 : 60));
    },
    down(x, y) { if (pha === 'vao') { t = max(t, tong); return; } if (pha !== 'hai') return; if (dem >= can && trong_(nut(), x, y)) { toang('chuon'); return; } let g: Qua | null = null, gd = max(34, s.w * 0.085); for (const q of qua) { if (q.cho || q.roi || q.t < 0.25) continue; const [px, py] = K.chieu(q.x, q.y, q.z), d = hypot(px - x, py - y); if (d < gd) { gd = d; g = q; } } if (g) hai(g); else { const [tx, ty] = K.chieu(0, 2.9, 0); if (hypot(tx - x, ty - y) < s.w * 0.4) { on += 0.05; phat('ao', { to: 0.3 }); } } },
    phim(x, y) { if (pha === 'vao' && (x || y)) t = max(t, tong); }, space(d) { if (!d) return; if (pha === 'vao') t = max(t, tong); else if (pha === 'hai') { if (dem >= can) toang('chuon'); else { const q = qua.find((o) => !o.loai && !o.cho && !o.roi && o.t > 0.3); if (q) hai(q); } } },
    don() { for (const o of [dat, cay, tan, cua, gio, ...canh2, ...trongGio, ...qua.map((q) => q.o), ...dem_]) K.bo(o); s.prompt(''); }, soi: () => ({ pha, on, ngo, dem, can, qua: qua.filter((q) => !q.cho && !q.roi && q.t > 0.4).map((q) => ({ l: q.loai, p: K.chieu(q.x, q.y, q.z) })) }),
  };
}

const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 120, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'cui', 'muong', 'canh', 'bun', 'ga'] },
  vung: (m) => (m === 0 ? ['lang'] : m === 1 ? ['lang', 'song', 'lang'] : ['lang', 'ngo', 'song', 'lang']), man1,
  chay: () => ({
    hieu: 'ĐỨNG LẠI! TRẢ ỔI ĐÂY!', ten: 'ông Năm', nho: 'oi', moi: 'chuoi', duoi: [], veDuoi: (c: Ctx, x, y, r) => matNguoiLon(c, x, y, r), tenNho: 'trái ổi', tenMoi: 'vỏ chuối', choang: 'Ông giẫm vỏ chuối!', roi: 2, mauRoi: '#ecd84e', tieng: (g, b) => phat('dap', { to: g * 0.5, ben: b }),
    la: ['Đứng lại! Trả ổi đây!', 'Tao mách mẹ tụi bây!', 'Cây ổi của tao!', 'Chạy đi đâu mậy?'], ban: ['Ôm chặt giỏ vô!', 'Rớt ổi kìa mày ơi!', 'Đợi tao với!', 'Chui qua hàng rào mau!', 'Ông chạy nhanh dữ thần!', 'Đừng có cười, chạy đi!'],
    bat: { chu: pick(['Ông Năm tóm được rồi!', 'Thôi rồi, ông tóm cổ áo!']), loi: pick(['Ông bắt cả bọn quét vườn, quét xong ông lại cho mỗi đứa hai trái', 'Cả bọn khoanh tay xin lỗi, ông cười khà: thích thì xin, ông cho']) },
    ve: { chu: 'Thoát rồi, chia ổi thôi!', loi: pick(['Mẹ biết chuyện, dắt cả bọn sang xin lỗi. Ông Năm bẻ cho luôn một rổ', 'Ổi chấm muối ớt ngon nhất trần đời. Mai nhớ sang xin lỗi ông Năm']) },
  }),
};
export const info = thongTin({
  id: 'trom-oi', lead: 'Ăn trộm ổi nhà hàng xóm, tui được', titles: ['Chưa kịp cắn miếng nào', 'Được mấy trái chấm muối', 'Tay hái ổi có hạng', 'Đầy giỏ mang về', 'Vua ổi của cả xóm'], goalText: (_, l) => [`Hái 5 trái rồi chạy 210 mét`, 'Hái 7 trái, thêm con chó vàng', 'Hái 8 trái, chạy 370 mét', 'Hái 10 trái, chạy 470 mét'][l],
  luatMot: 'Hái đủ ổi chín rồi ôm giỏ chạy về tới sân nhà là thắng. Mỗi trái mang về được nhà là thêm điểm, vấp ngã thì rơi mất hai trái.',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Ăn trộm ổi');
