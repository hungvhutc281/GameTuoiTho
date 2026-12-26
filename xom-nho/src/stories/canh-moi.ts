// Phông cảnh của các chuyện cận đại và hiện đại: bến cảng, đường tàu, cầu sắt, chiến khu, công trường, đảo xa, vũ trụ.
import { bui, cay, co, cuaSo, karsts, may, nguoi, phong, san, xa } from './canh.ts';
import type { Clay, V3 } from './clay.ts';
import type { Kit } from './kit.ts';
import * as M from './models.ts';
import { DO_MOI } from './do-moi.ts';
import { GO, SON, TRE, VANG } from './models.ts';

const { PI, sin, cos, abs, max, hypot } = Math;
const CO = '#93b85a', DAT = '#d3a068', GACH = '#cf7f60', THEP = '#6f7f88', BT = '#c9c3b6';
const nuocSong = (z0: number, rong: number) => (_x: number, z: number) => { const d = abs(z - z0); return d < rong ? -0.6 : d < rong + 0.4 ? -0.6 * (1 - (d - rong) / 0.4) : 0; };
/** Dãy nhà kiểu Pháp: tường vàng, cửa chớp xanh, có hàng cột. */
const nhaTay = (c: Clay, w: number, tang = 2, col = '#ecc56a', mai = '#8a4a3a') => { const h = tang * 0.9; c.box(col, w, h, 1.1); for (let f = 0; f < tang; f++) { for (let x = -w / 2 + 0.35; x < w / 2 - 0.1; x += 0.6) { c.box('#fff3cf', 0.36, 0.6, 0.03, x, f * 0.9 + 0.16, 0.56); c.box('#3f7f6a', 0.28, 0.52, 0.04, x, f * 0.9 + 0.18, 0.57); } c.box('#fff3cf', w + 0.08, 0.06, 1.18, 0, f * 0.9 + 0.86); } c.quad(mai, [-w / 2 - 0.1, h, 0.65], [w / 2 + 0.1, h, 0.65], [w / 2 - 0.3, h + 0.55, 0], [-w / 2 + 0.3, h + 0.55, 0], true); c.tri(mai, [w / 2 + 0.1, h, 0.65], [w / 2 + 0.1, h, -0.55], [w / 2 - 0.3, h + 0.55, 0], true); c.tri(mai, [-w / 2 - 0.1, h, 0.65], [-w / 2 - 0.1, h, -0.55], [-w / 2 + 0.3, h + 0.55, 0], true); };
/** Dàn thép tam giác của cầu sắt, dài `n` nhịp. */
const danThep = (c: Clay, n: number, col = THEP, h = 1.1) => { c.box(col, n * 1.1, 0.1, 0.9); c.box('#8a5a34', n * 1.1, 0.03, 0.6, 0, 0.1); for (const z of [-0.45, 0.45]) { c.bar(col, [-n * 0.55, 0.08, z], [n * 0.55, 0.08, z], 0.05); c.bar(col, [-n * 0.55 + 0.55, h, z], [n * 0.55 - 0.55, h, z], 0.045); for (let i = 0; i < n; i++) { const x = -n * 0.55 + i * 1.1; c.bar(col, [x, 0.08, z], [x + 0.55, h, z], 0.035); c.bar(col, [x + 0.55, h, z], [x + 1.1, 0.08, z], 0.035); } } for (let i = 0; i < n; i++) c.bar(col, [-n * 0.55 + 0.55 + i * 1.1, h, -0.45], [-n * 0.55 + 0.55 + i * 1.1, h, 0.45], 0.03); };
const baoCat = (c: Clay, n: number, tang = 2) => { for (let t = 0; t < tang; t++) for (let i = 0; i < n - t; i++) c.ball(i % 2 ? '#c9b083' : '#bfa273', -((n - t - 1) * 0.42) / 2 + i * 0.42, 0.11 + t * 0.19, 0, 0.23, 0.11, 0.15); };
const sang = (k: Kit) => (k.night ? '#ffd873' : '#8fa8a0');

export const CANH_MOI: Record<string, (k: Kit) => void> = {
  /** Bến cảng Sài Gòn đầu thế kỉ XX, có tòa nhà mái cong và tàu hơi nước. */
  cang(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#8a8a78' : z > -1.2 ? '#cbb79a' : CO), (_x, z) => (z < -1.7 ? -0.7 : z < -1.4 ? (z + 1.4) * 2.3 : 0), '#4c92a4'); may(k, 5, 4.6);
    k.put(-3.6, -1.1, 0.5, 1, (c) => { nhaTay(c, 2.8, 2, '#e8b0a0', '#7f4a3a'); for (const s of [-1, 1]) c.at(s * 0.7, 2.2, 0, s > 0 ? 0 : PI, 0.36, () => M.dragonHead(c, '#4f9a7a')); }); for (let i = 0; i < 4; i++) k.put(1.4 + i * 0.9, -1.3, 0, 1, (c) => { c.cyl('#4a4a4a', 0.09, 0.12, 0.26, 0, 0, 0, 10); c.cyl('#4a4a4a', 0.13, 0.13, 0.05, 0, 0.26, 0, 10); });
    k.move(1.2, -4.8, PI / 2, 1.5, DO_MOI['tau-thuy'], (o, t) => { o.position.y = -0.12 + sin(t * 0.9) * 0.03; }, -0.1); for (const [x, z] of [[-5.4, -4.4], [5.8, -3.2]]) k.move(x, z, 0.6, 0.9, (c) => M.boat(c, { l: 1.6, sail: '#d9a86a' }), (o, t) => { o.position.y = -0.06 + sin(t * 1.2 + x) * 0.02; }, -0.06);
  },
  /** Sân ga và đường ray. */
  ga(k) {
    san(k, (_x, z) => (z > -0.8 ? '#cdbb9c' : z > -3.4 ? '#a39786' : CO)); xa(k); may(k); k.put(0, 0, 0, 1, (c) => { for (let i = 0; i < 26; i++) c.box('#6b4a32', 0.16, 0.05, 1.2, -9.4 + i * 0.75, 0, -2); for (const z of [-2.35, -1.65]) c.box(THEP, 19.5, 0.07, 0.07, 0, 0.05, z); c.box('#d9cdb8', 12, 0.12, 0.3, 0, 0, -0.9); });
    k.put(-2.8, -4.6, 0, 1, (c) => { nhaTay(c, 3.4, 1, '#f0cf7a', '#a8432e'); c.box('#fffdf6', 1.5, 0.3, 0.05, 0, 0.98, 0.7); c.cyl('#fffdf6', 0.2, 0.2, 0.05, 1.3, 1.0, 0.62, 14); }); k.move(2.2, -2, -PI / 2, 1.05, (c) => { DO_MOI['dau-tau'](c); for (let i = 1; i < 4; i++) c.at(0, 0, -i * 2.1, 0, 1, () => DO_MOI['toa-tau'](c)); }, (o, t) => { o.position.x = 2.2 + sin(t * 0.3) * 0.12; }); for (const x of [-5, 5]) k.put(x, -0.6, 0, 1, (c) => { c.bar('#4a5a52', [0, 0, 0], [0, 2, 0], 0.04); c.ball('#ffe9a8', 0, 2.06, 0, 0.13); }); cay(k, 5, 7, 9, 2.4);
  },
  /** Cầu sắt bắc qua sông lớn. */
  cau(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#b99a62' : z > -1 ? CO : '#86ad58'), nuocSong(-4.4, 2.9), '#7fa7a0'); xa(k); may(k); k.put(0, -4.4, 0, 1, (c) => { c.at(0, 0.7, 0, 0, 1, () => danThep(c, 15, '#7d6a5c', 1.25)); for (let i = -3; i <= 3; i++) c.box(BT, 0.5, 1.7, 0.9, i * 2.4, -1); }, 0); for (const [x, z] of [[-3.8, -1.2], [4, -1.1]]) k.put(x, z, x, 1, (c) => M.tree(c, 1.8)); bui(k, 12, 2.6, 4.5);
    k.move(-3, -2.9, 1.2, 0.8, (c) => M.boat(c, { l: 1.8, sail: '#d9a86a' }), (o, t) => { o.position.x = -3 + sin(t * 0.12) * 1.5; o.position.y = -0.06 + sin(t * 1.3) * 0.02; }, -0.06);
  },
  /** Chiến hào có bao cát trên đồi. */
  chienhao(k) {
    k.land((x, z, h) => (h < -0.1 ? '#8a5f3a' : sin(x * 2.3) * cos(z * 1.9) > 0.3 ? '#a87a4e' : '#b98c58'), (x, z) => { const d = abs(z + 1.7 + sin(x * 0.9) * 0.3); return z < -5 ? (-z - 5) * 0.3 : d < 0.4 ? -0.5 : d < 0.65 ? -0.5 * (1 - (d - 0.4) / 0.25) : 0; }); xa(k, '#7d8f84', 4, -15); for (const [x, r] of [[-3.1, 0.2], [0.4, 0], [3.4, -0.2]]) k.put(x, -2.75, r, 1, (c) => baoCat(c, 6, 3)); for (const [x, z] of [[-4.6, -3.8], [4.8, -4], [1.8, -5]]) k.put(x, z, x, 1, (c) => { c.bar('#5a4636', [0, 0, 0], [0.1, 1.2, 0], 0.07, 0.03); c.bar('#5a4636', [0.06, 0.7, 0], [0.4, 1.1, 0.1], 0.03, 0.01); });
    for (let i = 0; i < 5; i++) k.move(-5 + i * 2.5, -6.5 - (i % 2), 0, 0.8, (c) => M.cloud(c, 1, '#b8ab98'), (o, t) => { const u = (t * 0.12 + i * 0.29) % 1; o.position.y = 1 + u * 2.4; o.scale.setScalar(0.5 + u * 0.8); });
  },
  /** Đồn bót giặc: lô cốt, tháp canh, hàng rào. */
  don(k) {
    san(k, (x, z) => (hypot(x, z) < 2.8 ? DAT : CO)); xa(k); may(k); k.put(0.4, -4.4, 0, 1, (c) => { c.cyl('#a39c90', 1.25, 1.4, 1.5, 0, 0, 0, 12); c.cyl('#8d867a', 1.42, 1.42, 0.16, 0, 1.5, 0, 12); for (let i = 0; i < 5; i++) { const a = PI * (0.15 + i * 0.175); c.box('#2b2522', 0.34, 0.12, 0.1, cos(a) * 1.3, 0.85, sin(a) * 1.3, PI / 2 - a); } }); k.put(3.2, -3.6, -0.2, 1, (c) => { for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) c.bar(GO, [x * 1.2, 0, z * 1.2], [x, 2, z], 0.05); c.box('#8a6a44', 1.1, 0.5, 1.1, 0, 2); c.cone('#7a5a3a', 0.95, 0.5, 0, 2.75, 0, 4, 0, 0, PI / 4); for (const x of [-0.45, 0.45]) c.bar(GO, [x, 2.4, 0.45], [x, 2.8, 0.45], 0.03); });
    k.put(0, -2.4, 0, 1, (c) => { for (let i = 0; i < 12; i++) { c.bar(GO, [-5.5 + i, 0, 0], [-5.5 + i, 0.75, 0], 0.045); } c.soft(() => { for (const y of [0.25, 0.45, 0.65]) c.rope('#6d6d6d', Array.from({ length: 23 }, (_, i): V3 => [-5.5 + i * 0.5, y + (i % 2 ? 0.04 : -0.04), 0]), 0.012); }); });
  },
  /** Đường rừng Trường Sơn. */
  duongrung(k) {
    k.land((x, z, h) => (abs(x - sin(z * 0.5) * 1.1) < 1.35 ? '#b5764a' : h > 1 ? '#5f8a4c' : '#79a058'), (x, z) => { const d = abs(x - sin(z * 0.5) * 1.1) - 2.4; return d > 0 && z < 0 ? Math.min(2.4, d * 0.5) : 0; }); xa(k, '#5f8f7c', 5, -14); for (const [x, z, s] of [[-3.4, -1.6, 1.1], [3.6, -1.8, 1.1], [-4.4, -3.6, 1.3], [4.9, -4, 1.3], [-3.6, -6, 1.3], [4, -6.6, 1.3], [-6, -5.6, 1.4], [6.6, -6, 1.4]]) k.put(x, z, x * 2, s, (c) => M.tree(c, 2.9, x * z > 6 ? '#3f7a45' : '#4f8a45', x)); for (const [x, z] of [[-2.7, -0.6], [2.9, -0.7], [-2.6, -4.4]]) k.put(x, z, x, 1, (c) => M.banana(c, 1.3)); bui(k, 18, 2.5, 5);
  },
  /** Chiến khu Việt Bắc: lán nứa dưới tán rừng, suối chảy qua. */
  chienkhu(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#a99a78' : z > -1 ? '#b99a68' : '#7fa35a'), nuocSong(-6.4, 0.5), '#6fb3b0'); xa(k, '#5f917c', 4.6, -14); karsts(k, -12, 6, '#7f9f8c'); k.put(-2.3, -2.8, 0.25, 1.15, (c) => M.stilt(c, 2)); k.put(2.7, -3.4, -0.3, 1.1, (c) => { for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) c.bar(TRE, [x, 0, z], [x, 1.1, z], 0.04); c.quad('#a98a4a', [-1.1, 0.95, 0.8], [1.1, 0.95, 0.8], [1.1, 1.65, 0], [-1.1, 1.65, 0], true); c.quad('#98793e', [-1.1, 0.95, -0.8], [1.1, 0.95, -0.8], [1.1, 1.65, 0], [-1.1, 1.65, 0], true); M.table(c, 1.3, 0.5, 0.4, TRE); }); for (const [x, z] of [[-4.6, -2], [5, -2.4], [-5, -5], [0.4, -5.4], [4.6, -5.6]]) k.put(x, z, x, 1.2, (c) => M.tree(c, 2.8, '#4b8748', x)); k.put(-3.9, -0.6, 0, 0.8, (c) => M.bamboo(c, 2.4, 8)); bui(k, 14, 2.6, 5);
  },
  /** Tây Nguyên: nhà rông mái cao vút, nhà dài, cây nêu. */
  taynguyen(k) {
    k.land((x, z) => (hypot(x, z) < 3 ? '#c4693f' : '#a9b35a')); xa(k, '#7f9f7c', 3.4); may(k); k.put(0.3, -4.2, 0, 1.25, (c) => { for (const x of [-0.9, -0.3, 0.3, 0.9]) for (const z of [-0.6, 0.6]) c.bar(GO, [x, 0, z], [x, 0.75, z], 0.06); c.box('#8a5a34', 2.2, 0.1, 1.4, 0, 0.72); c.box('#c9a05a', 2.0, 0.55, 1.2, 0, 0.82); c.quad('#8f6f3c', [-1.25, 1.3, 0.85], [1.25, 1.3, 0.85], [1.05, 3.6, 0], [-1.05, 3.6, 0], true); c.quad('#7f6133', [-1.25, 1.3, -0.85], [1.25, 1.3, -0.85], [1.05, 3.6, 0], [-1.05, 3.6, 0], true); for (let i = 0; i < 7; i++) c.bar(SON, [-0.9 + i * 0.3, 3.6, 0], [-0.9 + i * 0.3, 3.85, 0], 0.02); c.box('#5a3a22', 0.4, 0.5, 0.05, 0, 0.83, 0.61); for (let i = 0; i < 4; i++) c.box(GO, 0.5, 0.05, 0.12, 0, 0.14 + i * 0.17, 1.05 - i * 0.1); });
    k.put(-4, -3, 0.5, 1, (c) => M.stilt(c, 2.2)); k.put(4.3, -3.2, -0.5, 1, (c) => M.stilt(c, 2.2)); k.put(2.3, -1.9, 0, 1, (c) => { c.bar(TRE, [0, 0, 0], [0, 2.8, 0], 0.04, 0.02); c.bar(TRE, [0, 2.8, 0], [0.4, 2.9, 0], 0.02); for (let i = 0; i < 4; i++) c.box([SON, '#fffdf6', '#2c3352', VANG][i], 0.1, 0.12, 0.1, 0, 0.6 + i * 0.5); c.ball(SON, 0.4, 2.78, 0, 0.07); }); cay(k, 6, 7, 9, 2.6);
  },
  /** Bên ngoài nhà máy: mái răng cưa, ống khói. */
  nhamay(k) {
    san(k, (_x, z) => (z > -2.4 ? '#c7b59a' : '#a9a58f')); may(k); k.put(0, -5, 0, 1, (c) => { c.box('#d08a68', 8.4, 1.5, 2); for (let i = 0; i < 6; i++) { const x = -3.5 + i * 1.4; c.quad('#8a8f92', [x - 0.7, 1.5, 1], [x - 0.7, 1.5, -1], [x + 0.6, 2.25, -1], [x + 0.6, 2.25, 1], true); c.tri('#e6c9a8', [x - 0.7, 1.5, 1], [x + 0.7, 1.5, 1], [x + 0.6, 2.25, 1], true); c.box(sang(k), 0.8, 0.6, 0.05, x, 0.5, 1.02); } for (const x of [-2.6, 2.4]) { c.cyl('#b0644a', 0.2, 0.34, 3.6, x, 0.6, -1.2, 12); c.cyl('#fffdf6', 0.225, 0.235, 0.2, x, 3.7, -1.2, 12); } }); k.put(0, -2.8, 0, 1, (c) => { for (const s of [-1, 1]) c.box('#e6d2a4', 0.4, 1.5, 0.4, s * 1.3, 0); c.box(SON, 3, 0.42, 0.14, 0, 1.45); M.star5(c, VANG, 0, 1.66, 0.14, 0.09); for (const s of [-1, 1]) c.box('#d9c49c', 3, 0.7, 0.16, s * 3, 0); });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) k.move(j ? 2.4 : -2.6, -6.2, 0, 0.5, (c) => M.cloud(c, 1, '#d6d0c6'), (o, t) => { const u = (t * 0.1 + i / 4) % 1; o.position.set((j ? 2.4 : -2.6) + u * 1.6, 4.4 + u * 1.4, -6.2); o.scale.setScalar(0.3 + u * 0.7); });
  },
  /** Trong xưởng: máy móc, bàn thợ. */
  xuong(k) {
    phong(k, '#a89a88', '#b9a68c', '#8f8068', 7); k.put(0, 0, 0, 1, (c) => { for (const x of [-1.6, 0, 1.6]) cuaSo(c, x, 1.45, sang(k)); c.at(-2.1, 0, -1.1, 0.2, 1, () => { c.box('#5f7a6a', 1, 0.6, 0.6); c.cyl('#8d979d', 0.18, 0.18, 0.5, 0.1, 0.6, 0, 12); c.ring('#4a5a52', 0.3, 0.05, -0.45, 0.85, 0.32, 0); }); c.at(2.1, 0, -1.1, -0.2, 1, () => { M.table(c, 1.4, 0.6, 0.52); c.box('#7a8a92', 0.3, 0.16, 0.2, -0.35, 0.58); c.bar('#8d979d', [0.1, 0.6, -0.1], [0.5, 0.62, 0.1], 0.03); c.box(SON, 0.22, 0.12, 0.14, 0.42, 0.58, -0.15); }); });
  },
  /** Công trường đập thủy điện. */
  dap(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#a08a68' : z > -1.2 ? '#c4a070' : '#8a9a5c'), (x, z) => (z < -1.6 && z > -5 ? (abs(x) > 4.6 ? 0.4 + (abs(x) - 4.6) * 0.8 : -0.7) : z <= -5 ? 0.5 : 0), '#5fa3ae'); xa(k, '#6f9484', 6, -15); may(k); k.put(0, -5.4, 0, 1, (c) => { c.box(BT, 9.6, 2.7, 0.8, 0, -0.4); c.quad('#b9b3a6', [-4.6, 2.2, 0.4], [4.6, 2.2, 0.4], [4.6, -0.4, 1.5], [-4.6, -0.4, 1.5], true); for (let i = 0; i < 6; i++) { c.box('#8d8a80', 0.16, 2.3, 0.9, -3.4 + i * 1.36, 0.1, 0.7); } c.box('#a8a296', 9.8, 0.12, 1, 0, 2.3); }, 0);
    k.clay.soft(() => { for (let i = 0; i < 3; i++) k.put(-1.36 + i * 1.36, -4.2, 0, 1, (c) => c.quad('#eaf8fa', [-0.45, 1.5, -0.4], [0.45, 1.5, -0.4], [0.6, -0.1, 0.9], [-0.6, -0.1, 0.9], true), 0); }); k.dust(60, 0.2, '#f4fdff', (i) => [sin(i * 7) * 2.2, (i * 0.11) % 0.9, -3.1 + cos(i * 5) * 0.4], (p, i, _t, dt) => { p[i + 1] += dt * 0.5; if (p[i + 1] > 1) p[i + 1] = 0; }); k.put(3.9, -1.8, -0.6, 1, (c) => { for (const x of [-0.2, 0.2]) c.bar(VANG, [x, 0, 0], [x, 3, 0], 0.05); c.bar(VANG, [-0.8, 3, 0], [2, 3, 0], 0.05); c.bar('#4a4a4a', [1.7, 3, 0], [1.7, 1.6, 0], 0.012); });
  },
  /** Phố Tây thời xưa: nhà cao mái xám, đèn khí, trời lạnh. */
  photay(k) {
    san(k, (x) => (abs(x) < 2.6 ? '#a7a199' : '#c4bdb0')); may(k, 5, 5.4); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.put(s * 3.7, 0.4 - i * 2, -s * PI / 2, 1, (c) => { const h = 2.5 + (i % 2) * 0.5; c.box(['#e9e0cc', '#dcd2bd', '#e6d6c2'][i % 3], 1.9, h, 1.2, 0, 0, -0.6); for (let f = 0; f < 3; f++) for (const x of [-0.6, 0, 0.6]) c.box(f ? sang(k) : '#6f5a48', 0.3, 0.5, 0.04, x, 0.2 + f * 0.78, 0.02); c.quad('#66707a', [-0.98, h, 0.1], [0.98, h, 0.1], [0.98, h + 0.6, -0.4], [-0.98, h + 0.6, -0.4], true); c.box('#a8654a', 0.2, 0.6, 0.2, 0.5, h + 0.2, -0.6); });
    k.put(0, -10, 0, 1.1, (c) => { for (const a of [-1, 1]) for (const b of [-1, 1]) c.rope('#8a7f74', [[a * 1.6, 0, b * 1.6], [a * 0.75, 2, b * 0.75], [a * 0.34, 4, b * 0.34], [0, 7.4, 0]], 0.16, 0.05); c.box('#8a7f74', 2.1, 0.16, 2.1, 0, 1.9); c.box('#8a7f74', 1, 0.14, 1, 0, 3.8); }); for (const x of [-2.3, 2.3]) k.put(x, -1.6, 0, 1, (c) => { c.bar('#3a4442', [0, 0, 0], [0, 1.9, 0], 0.04); c.box('#ffe9a8', 0.18, 0.26, 0.18, 0, 1.9); c.cone('#3a4442', 0.17, 0.12, 0, 2.16, 0, 4); });
  },
  /** Phòng họp lớn: bàn dài, rèm, cờ. */
  hoinghi(k) {
    phong(k, '#a3483a', '#efe2c4', '', 7.4, 3); k.put(0, 0, 0, 1, (c) => { for (const x of [-2.2, 0, 2.2]) { c.box('#d6eef2', 0.9, 1.6, 0.05, x, 0.8, -1.84); for (const s of [-1, 1]) c.box('#b5483a', 0.3, 1.85, 0.09, x + s * 0.55, 0.62, -1.8); c.box('#b5483a', 1.4, 0.18, 0.1, x, 2.42, -1.8); } c.box('#7a4a2c', 5.4, 0.08, 0.8, 0, 0.62, -1); c.box('#3f7f5a', 5.2, 0.5, 0.7, 0, 0.12, -1); for (let i = 0; i < 6; i++) { c.box('#fffdf6', 0.26, 0.015, 0.2, -2.2 + i * 0.88, 0.71, -0.9); c.cyl('#d6eef2', 0.035, 0.03, 0.1, -1.9 + i * 0.88, 0.7, -1.05, 8); } });
  },
  /** Phòng thí nghiệm. */
  phongthi(k) {
    phong(k, '#c9d2cc', '#e6efe8', '', 6.6); k.put(0, 0, 0, 1, (c) => { cuaSo(c, 1.9, 1.2, '#cdeef4'); for (const y of [1.05, 1.6]) { c.box('#8a6a4a', 2.6, 0.05, 0.3, -1, y, -1.68); for (let i = 0; i < 8; i++) c.cyl(['#7fc4d0', '#e8b44a', '#a9d08a', '#e58f7a'][i % 4], 0.05, 0.07, 0.18 + (i % 3) * 0.05, -2.1 + i * 0.31, y + 0.05, -1.68, 10); } c.box('#f4f7f2', 3, 0.06, 0.6, -0.8, 0.62, -1.2); c.box('#dfe6de', 2.8, 0.6, 0.5, -0.8, 0, -1.22); c.at(-1.5, 0.68, -1.15, 0, 1, () => DO_MOI['kinh-hien-vi'](c)); c.at(-0.3, 0.68, -1.15, 0, 1, () => DO_MOI['ong-nghiem'](c)); });
  },
  /** Trong ngục: tường đá, song sắt. */
  nguc(k) {
    phong(k, '#8a8378', '#9a9488', '#8a8478', 6, 2.6); k.put(0, 0, 0, 1, (c) => { c.box('#cfe6ec', 0.9, 0.55, 0.05, 0.9, 1.5, -1.83); for (let i = 0; i < 6; i++) c.bar('#4a4a4a', [0.52 + i * 0.15, 1.48, -1.78], [0.52 + i * 0.15, 2.07, -1.78], 0.022); c.box('#7a7468', 2, 0.32, 0.6, -1.5, 0, -1.45); for (let i = 0; i < 12; i++) c.soft(() => c.box('#8a8376', 0.5, 0.02, 0.02, -2.6 + (i % 6) * 1.0, 0.5 + Math.floor(i / 6) * 0.9, -1.84)); });
  },
  /** Quảng trường Nhà hát Lớn Hà Nội. */
  nhahat(k) {
    san(k, (_x, z) => (z > -3.4 ? '#d6c4a2' : CO)); may(k, 5, 5.4); k.put(0, -5.6, 0, 1.05, (c) => { c.box('#f0dca8', 5.2, 2.2, 1.6); for (let i = 0; i < 6; i++) c.cyl('#fff3d6', 0.13, 0.15, 1.5, -1.5 + i * 0.6, 0.6, 0.95, 10); c.box('#fff3d6', 3.6, 0.14, 0.5, 0, 2.1, 0.85); for (const s of [-1, 1]) { c.box('#f0dca8', 1, 2.6, 1.8, s * 2.4, 0, 0.1); c.ball('#7a8a92', s * 2.4, 2.75, 0.1, 0.55, 0.5, 0.7, 2); for (const y of [0.4, 1.5]) c.box('#3f7f6a', 0.4, 0.7, 0.05, s * 2.4, y, 1.02); } c.box('#7a8a92', 3.6, 0.5, 1.4, 0, 2.2); for (let i = 0; i < 5; i++) c.box('#8a5a34', 0.34, 0.9, 0.04, -1.2 + i * 0.6, 0.62, 0.82); for (let i = 0; i < 4; i++) c.box('#d9c9a4', 3.6 + i * 0.2, 0.15, 0.4, 0, 0.45 - i * 0.15, 1.2 + i * 0.26); }); co(k, -3.6, -3.2, SON, true, 3, 1); co(k, 3.6, -3.2, SON, true, 3, 1); nguoi(k, Array.from({ length: 20 }, (_, i): [number, number] => [-3.2 + (i % 10) * 0.7, -2.6 + Math.floor(i / 10) * 0.7]), 0, (i) => ({ ao: ['#fffdf6', '#7a5a48', '#4f6d7a', '#e8d9b0', '#8b5f3c'][i % 5], mu: (['non', undefined, 'coi', 'bui', undefined] as const)[i % 5], tay: [0.1, i % 3 ? 0.2 : 0.95] }));
  },
  /** Dinh lũy cũ và phố lớn miền Nam. */
  phosaigon(k) {
    san(k, (x, z) => (abs(x) < 2.8 ? '#a9a49a' : z > -9 ? '#d6c9b0' : CO)); may(k, 5, 5); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.put(s * 3.6, 0.2 - i * 1.9, -s * PI / 2, 1, (c) => { const h = 1.9 + (i % 3) * 0.6; c.box(['#e9dcc0', '#cfe0dc', '#ecc9a0', '#d8d3b4'][i % 4], 1.75, h, 1.2, 0, 0, -0.6); for (let f = 0; f < Math.floor(h / 0.7); f++) c.box(sang(k), 1.3, 0.34, 0.04, 0, 0.25 + f * 0.7, 0.02); c.box(['#c23a24', '#2f6fa8', '#e8a530'][i % 3], 0.9, 0.24, 0.06, 0.2, 1.0, 0.1); }); k.put(0, -10, 0, 1.1, (c) => { c.box('#f0dfb0', 4.4, 1.6, 1.4); c.box('#f0dfb0', 1.1, 2.7, 1.5); c.cone('#a8432e', 0.95, 0.8, 0, 2.7, 0, 4, 0, 0, PI / 4); c.cyl('#fffdf6', 0.24, 0.24, 0.05, 0, 2.05, 0.74, 14); }); for (const x of [-2.4, 2.4]) k.put(x, -3, 0, 1, (c) => M.palm(c, 2.8));
  },
  /** Địa đạo trong lòng đất. */
  diadao(k) {
    k.indoor = true; san(k, '#a5663e'); k.put(0, 0, 0, 1, (c) => { for (let i = 0; i < 17; i++) { const a = -0.12 + (i / 16) * (PI + 0.24); c.ball(i % 2 ? '#8f5633' : '#9c6039', cos(a) * 3.3, sin(a) * 2.3 - 0.1, -1.5 - sin(a * 3) * 0.2, 0.9, 0.75, 0.9, 1); } c.box('#7a4728', 9, 4, 0.2, 0, 0, -3); c.ball('#3a2014', 0.9, 0.75, -2.8, 0.75, 0.9, 0.2, 2); for (let i = 0; i < 6; i++) c.box('#8f5633', 0.6, 0.12, 0.3, -2, 0.05 + i * 0.22, -1.7 - i * 0.18); for (const x of [-1.2, 2.2]) c.bar('#7a4a2c', [x, 0, -2.3], [x, 2.2, -2.3], 0.07); c.bar('#7a4a2c', [-1.4, 2.1, -2.3], [2.4, 2.1, -2.3], 0.08); }); k.put(2.2, -1.6, 0, 1, (c) => c.box('#6d3f24', 0.4, 0.5, 0.3)); k.glow(2.2, 0.75, -1.5, 0.3, '#ffb85a', 4);
  },
  /** Ngoài Trường Sa: đảo có bia chủ quyền và hải đăng. */
  truongsa(k) {
    k.land((x, z, h) => (h < -0.08 ? '#d8e2b0' : hypot(x, z + 1.6) < 2.2 && z < -1.2 ? '#a9bf72' : '#f3e4b8'), (x, z) => { const r = hypot(x * 0.66, z + 0.5); return r > 2.9 ? max(-0.8, -(r - 2.9) * 0.5) : 0; }, '#2f9fc0'); may(k, 5, 4.4); k.put(-2, -1.9, 0.15, 1, DO_MOI['bia-chu-quyen']); k.put(2.5, -2.3, 0, 1, DO_MOI['hai-dang']); k.put(0.6, -2.7, 0, 1, (c) => { c.box('#f6e9c8', 2, 0.9, 1); c.box('#c23a24', 2.2, 0.1, 1.2, 0, 0.9); for (const x of [-0.6, 0, 0.6]) c.box('#5aa5c4', 0.34, 0.44, 0.04, x, 0.24, 0.51); }); for (const x of [-3, 3.5]) k.put(x, -0.9, 0, 0.9, (c) => M.tree(c, 1.6, '#4f9a5a')); for (let i = 0; i < 3; i++) k.move(0, -4 - i, 0, 1, (c) => c.soft(() => c.rope('#f2fbf6', Array.from({ length: 15 }, (_, j): V3 => [-7 + j, 0, sin(j * 1.3 + i) * 0.14]), 0.03)), (o, t) => { o.position.z = -4 - i * 1.1 + sin(t * 0.8 + i) * 0.24; }, -0.07);
  },
  /** Nhà giàn DK1 giữa biển. */
  nhagian(k) {
    k.land((_x, _z, h) => (h > -0.2 ? '#8a949a' : '#3f8fa8'), (x, z) => (abs(x) < 3 && z > -2.1 && z < 1.3 ? -0.01 : -0.8), '#2f8fb0'); may(k, 5, 4.6); k.put(0, 0, 0, 1, (c) => { c.box('#8a949a', 6, 0.14, 3.4, 0, -0.14, -0.4); c.box(VANG, 6, 0.05, 0.06, 0, 0.4, -2); for (let i = 0; i < 9; i++) c.bar(VANG, [-3 + i * 0.75, 0, -2], [-3 + i * 0.75, 0.42, -2], 0.02); for (const x of [-2.6, 2.6]) for (const z of [-1.8, 1]) c.bar('#c9a23a', [x, 0, z], [x * 1.25, -1.6, z * 1.2], 0.14); c.box('#f0ead8', 2.8, 1.1, 1.1, 0.5, 0, -1.3); for (const x of [-0.4, 0.5, 1.4]) c.box('#5aa5c4', 0.42, 0.4, 0.04, x, 0.42, -0.73); c.box('#c23a24', 3, 0.1, 1.3, 0.5, 1.1, -1.3); }, 0); co(k, -2.2, -1.4, SON, true, 2.6, 0.9); for (let i = 0; i < 6; i++) k.move(0, -4 - i * 1.4, 0, 1, (c) => c.soft(() => c.rope('#d6f0f4', Array.from({ length: 19 }, (_, j): V3 => [-9 + j, 0, sin(j * 1.1 + i) * 0.2]), 0.035)), (o, t) => { o.position.z = -4 - i * 1.4 + sin(t * 0.8 + i) * 0.4; o.position.y = -0.55 + sin(t + i) * 0.08; }, -0.6);
  },
  /** Ngoài vũ trụ, nhìn về Trái Đất. */
  vutru(k) {
    k.night = true; k.land('#cfd6da', () => 0); k.put(0, 0, 0, 1, (c) => { c.box('#aeb8be', 7, 0.1, 4, 0, -0.1); }, 0); k.move(2.6, -9, 0, 1, (c) => { c.ball('#3f8fd0', 0, 0, 0, 3.4, 3.4, 3.4, 3); for (const [a, b, r] of [[0.3, 0.5, 1.1], [-0.6, 0.1, 0.9], [0.9, -0.4, 0.8], [-0.2, -0.7, 1]]) c.ball('#6fb56a', sin(a) * 2.6, b * 2.4, cos(a) * 2.6, r, r * 0.7, 0.9, 2); for (let i = 0; i < 6; i++) c.soft(() => c.ball('#f4fbff', sin(i * 2.1) * 2.6, sin(i * 1.3) * 2.2, 2.4, 0.9, 0.14, 0.7, 1)); }, (o, t) => { o.rotation.y = t * 0.05; }, 3.2); k.move(-3, -4.4, 0.4, 1, DO_MOI['tram-vu-tru'], (o, t) => { o.position.y = 2.6 + sin(t * 0.4) * 0.12; o.rotation.z = sin(t * 0.3) * 0.05; }, 2.6);
  },
  /** Sân vận động. */
  sanvan(k) {
    san(k, (x, z) => (z > -4.2 ? (Math.floor((x + 40) * 0.8) % 2 ? '#6fae4c' : '#7fbb58') : '#c9643f')); may(k, 3, 6); k.put(0, -7.4, 0, 1, (c) => { for (let r = 0; r < 5; r++) { c.box('#d6d2c6', 17, 0.5, 0.9, 0, r * 0.5, -r * 0.9); for (let i = 0; i < 30; i++) c.ball([SON, VANG, '#fffdf6', SON, '#2f6fa8'][(i * 7 + r * 3) % 5], -8 + i * 0.55, 0.72 + r * 0.5, -r * 0.9, 0.17, 0.22, 0.15, 0); } }); for (const x of [-6, 6]) k.put(x, -6.6, 0, 1, (c) => { c.bar('#8d979d', [0, 0, 0], [0, 5, 0], 0.08); c.box('#fffbe0', 1.2, 0.7, 0.12, 0, 4.7); }); k.put(0, -4.2, 0, 1, (c) => { for (const x of [-1.5, 1.5]) c.bar('#fffdf6', [x, 0, 0], [x, 1.5, 0], 0.05); c.bar('#fffdf6', [-1.5, 1.5, 0], [1.5, 1.5, 0], 0.05); c.soft(() => { for (let i = 0; i < 13; i++) c.bar('#eef2ee', [-1.5 + i * 0.25, 0, -0.5], [-1.5 + i * 0.25, 1.5, 0], 0.008); for (let i = 0; i < 6; i++) c.bar('#eef2ee', [-1.5, i * 0.28, -0.4], [1.5, i * 0.28, -0.4], 0.008); }); });
  },
  /** Tháp Chăm ở Mỹ Sơn. */
  thapcham(k) {
    k.land((x, z) => (hypot(x, z) < 2.6 ? '#c98a5c' : '#8aa85a')); xa(k, '#6f9a74', 5, -14); may(k); for (const [x, z, s, r] of [[-0.6, -4.2, 1.25, 0], [-3.7, -3.6, 0.8, 0.3], [2.9, -3.6, 0.9, -0.3]]) k.put(x, z, r, s, DO_MOI['thap-cham']); for (const [x, z] of [[-5, -2], [5, -2.4], [1.2, -6.8]]) k.put(x, z, x, 1, (c) => M.tree(c, 2.4)); bui(k, 14, 2.6, 5);
  },
  /** Văn Miếu: Khuê Văn Các, hàng bia rùa. */
  vanmieu(k) {
    san(k, (x) => (abs(x) < 1.1 ? GACH : abs(x) < 3.4 ? '#d6b48a' : CO)); may(k); k.put(0, -4.6, 0, 1.15, (c) => { for (const x of [-0.75, 0.75]) for (const z of [-0.6, 0.6]) c.box('#d9c9a4', 0.26, 1.5, 0.26, x, 0, z); c.box('#b0603c', 1.9, 0.1, 1.6, 0, 1.5); c.box('#a8432e', 1.3, 0.8, 1.0, 0, 1.6); c.ring('#f2c14a', 0.3, 0.05, 0, 2, 0.52, 0); for (let i = 0; i < 8; i++) c.bar('#f2c14a', [0, 2, 0.51], [cos(i * PI / 4) * 0.3, 2 + sin(i * PI / 4) * 0.3, 0.51], 0.018); M.roof(c, '#a8432e', 1.1, 0.9, 0.5, 2.4, 0.2); }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) k.put(s * 2.7, -0.9 - i * 1.15, -s * PI / 2, 0.55, (c) => { M.turtle(c, 1); c.box('#a9a294', 0.62, 1.2, 0.16, 0, 0.28, -0.04); c.ball('#a9a294', 0, 1.48, -0.04, 0.31, 0.2, 0.08); }); k.put(s * 4.4, -4.8, 0, 1, (c) => M.tree(c, 2.8)); }
  },
  /** Bản làng miền núi có ruộng bậc thang, dùng cho vùng biên giới. */
  biengioi(k) {
    k.land((_x, z, h) => (h > 0.1 ? (Math.floor(h * 3) % 2 ? '#a9c95b' : '#93b850') : z > -1.4 ? '#c9a070' : CO), (x, z) => (z < -2.4 ? Math.floor((-z - 2.4) * 1.1 + sin(x * 0.5) * 0.6) * 0.34 + 0.02 : 0)); xa(k, '#6f9f8c', 6, -15); may(k, 6, 3.6); k.put(-3, -1.9, 0.4, 1, (c) => M.stilt(c, 1.9)); k.put(2.7, -1.9, 0, 1, DO_MOI['cot-moc']); k.put(4.2, -2.6, 0, 1, (c) => M.pine(c, 2.6)); k.put(-4.8, -3, 0, 1, (c) => M.pine(c, 2.4)); bui(k, 12, 2.6, 4);
  },
};
