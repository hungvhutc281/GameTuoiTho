// Đồ vật bằng khối của các trò dân gian trong sân 3D, thước là mét, đáy ở y = 0.
import { Clay } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';

const { PI, sin, cos } = Math, TAU = PI * 2;
/** Nhà tranh nhỏ có hiên, cửa quay ra trước. */
export const nhaTranh = (c: Clay) => { M.house(c, 3.6, { la: true }); for (const q of [-1, 1]) c.cyl('#c9b48c', 0.08, 0.09, 1.3, q * 1.6, 0.06, 1.5, 8); c.box('#d9b48a', 3.9, 0.04, 1.6, 0, 0, 1.9); };
/** Nắm lá thuốc buộc lạt. */
export const laThuoc = (c: Clay) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, k = i % 2 ? 0.16 : 0.13; c.ball(i % 2 ? '#5f9a3c' : '#86bd52', cos(a) * k * 0.7, 0.16 + (i % 3) * 0.03, sin(a) * k * 0.7, 0.07, 0.15, 0.035, 0); } c.cyl('#d9b061', 0.05, 0.05, 0.07, 0, 0.03, 0, 8); c.cyl('#86723c', 0.03, 0.045, 0.08, 0, -0.03, 0, 7); };
/** Cờ đuôi nheo đỏ cắm đất: cán tre, lá cờ quay sang phải. */
export const laCoDo = (c: Clay) => { c.bar(M.TRE, [0, 0, 0], [0, 1.35, 0], 0.022, 0.018, 7); c.ball('#f2c14a', 0, 1.37, 0, 0.035); c.sheet('#d3262f', 7, 3, (u, v) => { const n = 0.5 * (1 - Math.abs(v - 0.5) * 0.0) * u; return [0.02 + n + u * 0.12 * (v === 0.5 ? 1 : 0.4), 1.32 - v * 0.42 - u * 0.02, sin(u * 5) * 0.045 * u]; }, true); };
/** Mũi chỉ vàng nhún nhảy trên đầu chỗ cần tới. */
export const muiChi = (c: Clay) => { c.cone('#ffd23f', 0.17, 0.34, 0, -0.17, 0, 4, PI); c.cyl('#ffd23f', 0.07, 0.07, 0.2, 0, 0.16, 0, 8); };
/** Gậy phết: cán thẳng, đầu uốn cong; gốc toạ độ ở chỗ tay nắm, đầu cong chúc ra trước. */
export const gayPhet3 = (c: Clay) => { c.bar('#b98350', [0, 0.16, -0.06], [0, -0.42, 0.2], 0.024, 0.022, 7); c.rope('#a9713d', [[0, -0.42, 0.2], [0, -0.49, 0.26], [0, -0.51, 0.35], [0, -0.47, 0.42]], 0.026, 0.024); for (const y of [0.06, 0]) c.cyl('#c23a24', 0.03, 0.03, 0.03, 0, y, -0.02 + (0.06 - y) * 0.4, 7); };
/** Quả phết gỗ tròn sơn đỏ, có vòng vàng; tâm ở gốc, bán kính 1. */
export const quaPhet = (c: Clay) => { c.ball('#c8442c', 0, 0, 0, 1, 1, 1, 2); c.soft(() => { c.ring('#f2c14a', 0.98, 0.09, 0, 0, 0, PI / 2); c.ring('#f2c14a', 0.98, 0.09, 0, 0, 0, 0); }); };
/** Miệng lỗ: vành đất vun quanh, lòng tối. */
export const loDat = (c: Clay) => { c.cyl('#2f1c10', 0.98, 0.98, 0.012, 0, 0.004, 0, 22); c.soft(() => { for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; c.ball(i % 2 ? '#c79a62' : '#b98754', cos(a) * 1.06, 0.03, sin(a) * 1.06, 0.2, 0.09, 0.2, 0); } }); };
/** Một khóm lau cao ngang đầu, bông trắng ngà. */
export const buiLau = (so: number) => (c: Clay) => { c.soft(() => { for (let i = 0; i < 15; i++) { const a = i * 2.4 + so, d = 0.13 * Math.sqrt(i), x = cos(a) * d, z = sin(a) * d, h = 1.15 + ((i * 7 + so * 3) % 5) * 0.11, n = cos(a) * 0.16, m = sin(a) * 0.16; c.bar('#a8b06a', [x, 0, z], [x + n, h, z + m], 0.014, 0.009, 4); c.ball(i % 3 ? '#f3e9cf' : '#e2d3ae', x + n * 1.12, h + 0.1, z + m * 1.12, 0.035, 0.15, 0.035, 0); if (i % 2) { const b = a + 1; c.tri(i % 4 ? '#8fb257' : '#a3c065', [x, 0.05, z], [x + cos(b) * 0.1, 0.55, z + sin(b) * 0.1], [x + cos(b) * 0.4, 0.62, z + sin(b) * 0.4], true); } } }); };
/** Mảnh ngói vỡ bằng nửa bàn tay. */
export const manhNgoi = (c: Clay) => { c.box('#b04a30', 0.2, 0.026, 0.15, 0, 0, 0, 0.2); c.box('#c25a3c', 0.11, 0.024, 0.1, 0.07, 0.003, 0.06, 0.7); c.soft(() => c.box('#d97a58', 0.15, 0.006, 0.03, 0, 0.026, -0.02, 0.2)); };
/** Vũng nước mưa giữa đường, rộng hơn ba mét. */
export const vungNuoc = (c: Clay) => { const dia = (col: string, a: number, b: number, y: number) => { for (let i = 0; i < 26; i++) { const p = (i / 26) * TAU, q = ((i + 1) / 26) * TAU, f = (z: number) => 1 + sin(z * 3 + 1) * 0.08; c.tri(col, [0, y, 0], [cos(q) * a * f(q), y, sin(q) * b * f(q)], [cos(p) * a * f(p), y, sin(p) * b * f(p)]); } }; c.soft(() => { dia('#86643c', 1.72, 0.5, 0.012); dia('#6aa9c9', 1.6, 0.42, 0.02); dia('#93c9de', 0.9, 0.2, 0.026); }); };
export { gieng };
const gieng = (c: Clay) => MON.gieng(c, hat(3), 0);
