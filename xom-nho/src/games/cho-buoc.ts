// Những chỗ buộc được dây diều dọc đường trong trò Thả diều: bụi tre, cọc gỗ, chòi canh, điếm đê, cọc neo thuyền, cây cau, cột cờ, quán nhỏ.
// Chỗ nào cũng thắt một dải vải đỏ ngang tầm tay cho bé nhận ra. Mỗi khúc đường dài 24 mét có hai chỗ, chạy một quãng là gặp.
import type { Clay, V3 } from '../stories/clay.ts';
import * as M from '../stories/models.ts';
import { GO, NGOI, SON, TRE } from '../stories/models.ts';
import { KHUC, buiTre, la, mon } from './duong-lang/canh.ts';

const { PI, sin, cos, hypot, floor } = Math;
type R = () => number;
type Kieu = 'tre' | 'coc' | 'choi' | 'diem' | 'neo' | 'cau' | 'cotco' | 'quan';
/** Một chỗ buộc dây: chân cột ở (x, z), nút dây ở độ cao `cao`, cột to `r`. */
export interface ChoBuoc { x: number; z: number; cao: number; r: number; ten: string }

/** Dải vải đỏ thắt quanh cột, hai đuôi bay về phía lòng đường. */
const dai = (c: Clay, s: number, cao: number, r: number) => {
  c.cyl('#d92f2a', r + 0.022, r + 0.022, 0.1, 0, cao - 0.05, 0, 12); c.ball('#c22420', -s * (r + 0.03), cao, 0.02, 0.05, 0.05, 0.05, 1);
  c.soft(() => { for (const [q, d] of [[0.07, 0.34], [-0.06, 0.27]] as const) c.sheet(q > 0 ? '#e23a33' : '#cf2a26', 4, 1, (u, v) => [-s * (r + 0.04 + u * 0.16 + sin(u * 4) * 0.03), cao - u * d, 0.02 + q * u * 2 + (v - 0.5) * 0.09], true); });
};
/** Mái dốc hai bên, sống mái chạy dọc theo đường: từ `x0` tới `x1`, từ `z0` tới `z1`. */
const mai = (c: Clay, x0: number, x1: number, z0: number, z1: number, y: number, cao: number, m: readonly [string, string], song: string) => {
  const xm = (x0 + x1) / 2; for (const [a, b] of [[x0, xm], [xm, x1]] as const) c.sheet((_u, v) => (floor(v * 12) % 2 ? m[0] : m[1]), 4, 12, (u, v) => { const k = a === xm ? 1 - u : u; return [a + (b - a) * u, y + cao * k ** 1.25, z0 + (z1 - z0) * v]; }, true);
  c.bar(song, [xm, y + cao + 0.02, z0 - 0.06], [xm, y + cao + 0.02, z1 + 0.06], 0.06); for (const z of [z0 + 0.12, z1 - 0.12]) c.tri(m[1], [x0 + 0.12, y + 0.02, z], [x1 - 0.12, y + 0.02, z], [xm, y + cao - 0.05, z], true);
};
/** Nhà nhỏ bốn cột, để trống ba phía cho khỏi che máy quay. Cột gần đường nhất đứng ngay ở gốc. */
const nhaNho = (c: Clay, s: number, o: { cot: string; r: number; sau: number; dai: number; cao: number; nen: string; m: readonly [string, string]; song: string; mai: number }) => {
  const { sau: X, dai: L } = o; c.box(o.nen, X + 0.4, 0.14, L + 0.4, s * X * 0.5, 0, -L / 2); for (const x of [0, s * X]) for (const z of [0, -L]) { c.cyl('#a39c90', o.r * 1.6, o.r * 1.8, 0.12, x, 0.14, z, 8); c.cyl(o.cot, o.r, o.r * 1.06, o.cao - 0.2, x, 0.24, z, 10); }
  for (const x of [0, s * X]) c.bar(GO, [x, o.cao, 0.2], [x, o.cao, -L - 0.2], 0.05); for (const z of [0, -L]) c.bar(GO, [-s * 0.15, o.cao, z], [s * (X + 0.15), o.cao, z], 0.05);
  mai(c, -s * 0.42, s * (X + 0.42), 0.4, -L - 0.4, o.cao - 0.04, o.mai, o.m, o.song);
};

const KIEU: Record<Kieu, { cao: number; r: number; ten: string; ve: (c: Clay, s: number, r: R) => void }> = {
  tre: { cao: 1.12, r: 0.075, ten: 'bụi tre', ve(c, s, r) {
    const doc = (x: number, z: number, h: number, R0: number, ng: number, m: string) => { const p = (u: number): V3 => [x + s * ng * u * u, h * u, z + ng * 0.3 * u * u]; for (let i = 0; i < 9; i++) { c.bar(m, p(i / 9), p((i + 1) / 9), R0 * (1 - i * 0.07), R0 * (0.93 - i * 0.07), 8); if (i) { const q = p(i / 9); c.cyl('#6c8a35', R0 * (1.16 - i * 0.07), R0 * (1.16 - i * 0.07), 0.03, q[0], q[1] - 0.015, q[2], 8); } } c.soft(() => { for (let i = 0; i < 20; i++) { const q = p(0.5 + (i / 20) * 0.5), a = i * 2.4; la(c, i % 3 ? '#6fa84c' : '#5d9448', q[0], q[1], q[2], a, 0.72, 0.15, 0.7); } }); };
    doc(0, 0, 5.4, 0.075, 0.9, '#93b552'); doc(s * 0.24, -0.16, 5, 0.055, 1.3, '#86ab4a'); doc(s * 0.1, -0.32, 4.6, 0.05, 0.5, '#7fa84a'); buiTre(c, r, s * 1.5, -0.5, 4.8);
    c.soft(() => { for (let i = 0; i < 5; i++) c.cone('#b98f45', 0.07, 0.28 + r() * 0.3, s * (0.1 + r() * 0.5), 0, (r() - 0.6) * 0.7, 6); });
  } },
  coc: { cao: 1.14, r: 0.09, ten: 'cọc gỗ', ve(c, s) {
    c.bar('#9a6b3f', [0, 0, 0], [s * 0.03, 1.85, 0], 0.1, 0.085, 10); c.ball('#b98350', s * 0.03, 1.85, 0, 0.09, 0.04, 0.09); for (const y of [0.42, 1.5]) c.ring('#c9a455', 0.1, 0.018, s * 0.01, y, 0);
    for (let i = 0; i < 6; i++) c.ball(i % 2 ? '#a39c90' : '#b9b2a2', cos(i * 1.05) * 0.19, 0.04, sin(i * 1.05) * 0.19, 0.09, 0.07, 0.09, 1); c.bar('#8a5a34', [s * 0.03, 1.66, 0], [s * 0.03, 1.66, 0.42], 0.035); c.sheet('#f2c14a', 5, 1, (u, v) => [s * 0.03 + s * sin(u * 5) * 0.04, 1.62 - v * 0.4 * (1 - u * 0.5), 0.05 + u * 0.36], true);
  } },
  choi: { cao: 1.12, r: 0.065, ten: 'chòi canh ruộng', ve(c, s) {
    const X = 1.15, L = 1.6; for (const x of [0, s * X]) for (const z of [0, -L]) c.bar(z ? TRE : '#b98a4a', [x, 0, z], [x, 2.5, z], 0.065, 0.055, 8); for (const z of [0, -L]) c.bar(TRE, [0, 0.55, z], [s * X, 1.3, z], 0.03); for (let i = 0; i < 9; i++) c.box(i % 2 ? '#d9b766' : TRE, X + 0.3, 0.05, L / 9 + 0.01, s * X * 0.5, 1.42, -(i + 0.5) * (L / 9)); for (const y of [1.72]) { c.bar(TRE, [s * X, y, 0], [s * X, y, -L], 0.03); c.bar(TRE, [0, y, -L], [s * X, y, -L], 0.03); }
    mai(c, -s * 0.4, s * (X + 0.4), 0.35, -L - 0.35, 2.4, 0.62, ['#c79a48', '#b98a3c'], '#8f6b2f'); c.soft(() => { for (let i = 0; i < 22; i++) { const q = i % 2 ? -0.4 : X + 0.4, z = 0.3 - (i / 22) * (L + 0.6); c.bar('#e0b860', [s * q, 2.44, z], [s * (q + (i % 2 ? -0.06 : 0.06)), 2.24, z], 0.018, 0.007, 4); } });
    for (const q of [-0.16, 0.16]) c.bar('#a9803c', [s * X * 0.5 + q, 0, 0.42], [s * X * 0.5 + q, 1.46, 0.02], 0.028); for (let i = 1; i < 5; i++) c.bar(TRE, [s * X * 0.5 - 0.18, i * 0.29, 0.42 - i * 0.08], [s * X * 0.5 + 0.18, i * 0.29, 0.42 - i * 0.08], 0.022); c.ball('#d9b061', s * 0.8, 1.55, -0.8, 0.2, 0.1, 0.2);
  } },
  diem: { cao: 1.14, r: 0.12, ten: 'cột điếm canh đê', ve(c, s) {
    nhaNho(c, s, { cot: '#c9704c', r: 0.12, sau: 1.05, dai: 2.1, cao: 2.05, nen: '#b9b2a2', m: ['#a8432e', '#b9523a'], song: '#7f3324', mai: 0.72 }); c.box('#d98a62', 0.12, 0.62, 1.8, s * 1.05, 0.14, -1.05); c.box('#8a5a34', 0.34, 0.06, 1.5, s * 0.78, 0.5, -1.05); for (const z of [-0.45, -1.65]) c.box('#7a4a2c', 0.3, 0.36, 0.07, s * 0.78, 0.14, z);
    c.at(s * 0.52, 1.52, -2.02, 0, 1, () => { c.cyl(SON, 0.17, 0.17, 0.32, 0, -0.16, 0, 14, ); c.cyl('#f0dcb4', 0.15, 0.15, 0.34, 0, -0.17, 0, 14); c.bar(GO, [0, 0.16, 0], [0, 0.5, 0], 0.02); });
  } },
  neo: { cao: 1.08, r: 0.1, ten: 'cọc neo thuyền', ve(c, s) {
    c.bar('#7d5a3c', [0, -0.1, 0], [0, 1.45, 0], 0.115, 0.1, 10); c.ball('#a9835a', 0, 1.45, 0, 0.1, 0.045, 0.1); for (let i = 0; i < 4; i++) c.ring('#d9c08a', 0.115, 0.022, 0, 0.52 + i * 0.045, 0); c.bar('#7d5a3c', [s * 0.5, -0.1, -0.7], [s * 0.5, 0.75, -0.72], 0.08, 0.07, 8);
    c.at(s * 3.6, 0.07, -1.1, 0.24, 1, () => M.boat(c, { l: 2.9, col: '#8a5a34' })); c.soft(() => c.rope('#d9c08a', [[0, 0.58, 0], [s * 0.9, 0.24, -0.2], [s * 1.9, 0.14, -0.34], [s * 3.1, 0.42, -0.4]], 0.018));
  } },
  cau: { cao: 1.12, r: 0.13, ten: 'thân cau', ve(c, s) {
    M.palm(c, 4.6, s * 0.16); for (let i = 1; i < 9; i++) c.ring('#cbb596', 0.142 - i * 0.004, 0.009, s * 0.16 * (i / 9) ** 1.6 * 0.6, i * 0.42, 0); c.soft(() => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 0.06 + (i % 5) * 0.03; c.ball(i % 3 ? '#e8953a' : '#7fa84a', s * 0.16 + cos(a) * d, 4.35 - (i % 7) * 0.06, sin(a) * d + 0.14, 0.05, 0.06, 0.05, 0); } });
    for (let i = 0; i < 5; i++) c.ball('#b9b2a2', cos(i * 1.26) * 0.26, 0.03, sin(i * 1.26) * 0.26, 0.1, 0.07, 0.1, 1);
  } },
  cotco: { cao: 1.14, r: 0.07, ten: 'cột cờ hội', ve(c, s, r) {
    c.box('#b9b2a2', 0.5, 0.2, 0.5); c.box('#cbc4b4', 0.36, 0.14, 0.36, 0, 0.2); c.bar(SON, [0, 0.3, 0], [0, 2.2, 0], 0.07, 0.062, 10); mon(c, 'co', r, 0, 0, s > 0 ? 0 : PI, 1);
  } },
  quan: { cao: 1.14, r: 0.085, ten: 'cột quán', ve(c, s) {
    nhaNho(c, s, { cot: SON, r: 0.085, sau: 1.05, dai: 2.2, cao: 2.1, nen: '#cbc4b4', m: [NGOI, '#bb5138'], song: '#7f3324', mai: 0.78 }); c.box('#a9713d', 0.32, 0.06, 1.7, s * 0.8, 0.52, -1.1); for (const z of [-0.45, -1.75]) c.box(GO, 0.28, 0.38, 0.07, s * 0.8, 0.14, z); c.bar(GO, [s * 1.05, 0.95, 0], [s * 1.05, 0.95, -2.2], 0.035);
    for (const [z, m] of [[-0.55, '#e8453a'], [-1.65, '#ffb52e']] as const) { c.bar(GO, [0, 2.05, z], [0, 1.95, z], 0.012); c.ball(m, 0, 1.78, z, 0.13, 0.16, 0.13); }
  } },
};

/** Chỗ buộc ở từng khúc của năm nơi: kiểu gì, bên nào của đường, cách đầu khúc bao xa. Nhà cửa để bên trái cho máy quay khỏi vướng. */
const BANG: Record<string, [Kieu, -1 | 1, number][][]> = {
  dong: [[['coc', 1, -6.5], ['choi', -1, -17.5]], [['tre', 1, -6], ['coc', -1, -17.5]], [['choi', -1, -6], ['tre', 1, -17]], [['coc', -1, -6.5], ['tre', 1, -18]], [['coc', 1, -8.5], ['choi', -1, -17.5]], [['tre', 1, -6], ['coc', -1, -17.5]]],
  de: [[['coc', 1, -6.5], ['diem', -1, -17.5]], [['tre', -1, -6], ['coc', 1, -16.5]], [['diem', -1, -6], ['coc', 1, -18]]],
  tre: [[['tre', 1, -6], ['cau', -1, -15.8]], [['tre', -1, -7.5], ['tre', 1, -18.5]], [['quan', -1, -7], ['tre', 1, -18]], [['tre', 1, -6], ['cau', -1, -17.5]]],
  song: [[['neo', -1, -6.5], ['cau', 1, -17.5]], [['tre', 1, -4], ['neo', -1, -17.5]], [['neo', -1, -6.5], ['cau', 1, -16]], [['cau', 1, -4.5], ['neo', -1, -18]], [['tre', 1, -4], ['quan', -1, -17]], [['cau', 1, -4.5], ['neo', -1, -17.5]]],
  dinh: [[['cotco', 1, -6], ['cau', -1, -15.8]], [['cotco', -1, -7.5], ['cau', 1, -17]], [['quan', -1, -7], ['cotco', 1, -18]], [['cau', 1, -6], ['cotco', -1, -17.5]], [['cotco', 1, -6.5], ['cau', -1, -18.5]], [['cau', 1, -6], ['quan', -1, -20]]],
};
const X = 2.64;
/** Chỗ treo đèn ban đêm ở từng chỗ buộc, để tối trời vẫn thấy cọc: (x, y, z) và có mái che để treo thẳng lên kèo không. */
export const mocCho = (id: string, so: number): [number, number, number, boolean][] => (BANG[id]?.[so] ?? []).map(([k, s, z]) => (k === 'choi' ? [s * (X + 0.55), 2.36, z - 0.5, true] : k === 'diem' || k === 'quan' ? [s * (X + 0.45), 2.02, z - 0.7, true] : [s * X, k === 'neo' ? 1.42 : k === 'coc' ? 1.72 : 1.95, z, false]));
/** Dựng những chỗ buộc của khúc thứ `so` ở nơi `id`. */
export function* veChoBuoc(c: Clay, id: string, so: number, r: R): Generator<void> { for (const [k, s, z] of BANG[id]?.[so] ?? []) { const q = KIEU[k]; c.at(s * X, 0, z, 0, 1, () => { q.ve(c, s, r); dai(c, s, q.cao, q.r); }); yield; } }
/** Chỗ buộc gần (x, z) nhất trong vòng `xa` mét; `n` là số kiểu khúc của nơi ấy. */
export function choGan(id: string, n: number, x: number, z: number, xa: number): ChoBuoc | null {
  let g: ChoBuoc | null = null, d = xa; const i0 = floor(-z / KHUC); for (let i = i0 - 1; i <= i0 + 1; i++) for (const [k, s, zk] of BANG[id]?.[((i % n) + n) % n] ?? []) { const px = s * X, pz = zk - i * KHUC, q = hypot(px - x, pz - z); if (q < d) { d = q; g = { x: px, z: pz, cao: KIEU[k].cao, r: KIEU[k].r, ten: KIEU[k].ten }; } } return g;
}
