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
/** Nơ vải đỏ buộc giữa dây thừng kéo co. */
export const noDo = (c: Clay) => { c.ball('#c9202a', 0, 0, 0, 0.055, 0.055, 0.055, 1); for (const q of [-1, 1]) c.sheet('#d3262f', 3, 5, (u, v) => [q * (0.01 + v * 0.05) + (u - 0.5) * 0.09, -0.02 - v * 0.34, 0.02 * sin(v * 5 + q)]); };
/** Trống cái đặt trên giá, mặt trống quay ra trước. */
export const trongCai = (c: Clay) => { for (const x of [-0.34, 0.34]) for (const z of [-0.2, 0.2]) c.bar('#7a4a28', [x * 1.25, 0, z * 1.3], [x, 0.5, z], 0.035, 0.03, 6); for (const z of [-0.2, 0.2]) c.bar('#7a4a28', [-0.42, 0.42, z], [0.42, 0.42, z], 0.03, 0.03, 6); c.at(0, 0.86, -0.32, 0, 1, () => { for (let i = 0; i < 6; i++) { const f = (k: number) => 0.4 + 0.075 * sin(k * PI); c.bar(i % 2 ? '#c8372c' : '#d8452f', [0, 0, (i / 6) * 0.64], [0, 0, ((i + 1) / 6) * 0.64], f(i / 6), f((i + 1) / 6), 20); } c.bar('#f4e6c4', [0, 0, 0.64], [0, 0, 0.66], 0.375, 0.375, 20); c.bar('#e4cfa0', [0, 0, 0.66], [0, 0, 0.665], 0.16, 0.16, 16); }); };
/** Hòn sỏi trắng to bằng nắm tay. */
export const honSoi = (c: Clay) => { c.ball('#efe9dc', 0, 0.045, 0, 0.075, 0.05, 0.06, 1); };
/** Khúc gỗ kê dưới các cặp sào sạp, nằm dọc sân, dài một mét. */
export const gocKe = (c: Clay) => { c.bar('#7a5230', [0, 0.05, -0.5], [0, 0.05, 0.5], 0.055, 0.055, 9); };
/** Khăn piêu trải trên đất. */
export const khanPieu = (c: Clay) => { c.box('#2c3a6b', 0.86, 0.02, 0.17, 0, 0.01, 0); for (const q of [-1, 1]) (['#d8342a', '#ffd23f', '#f7f1e2', '#2f9a5a'] as const).forEach((m, i) => c.box(m, 0.045, 0.024, 0.172, q * (0.41 - i * 0.05), 0.01, 0)); };
/** Đống lửa trại: củi xếp chéo và ngọn lửa. */
export const cuiLua = (c: Clay) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.bar('#5b3a22', [cos(a) * 0.5, 0.05, sin(a) * 0.5], [cos(a) * 0.06, 0.4, sin(a) * 0.06], 0.055, 0.045, 7); } for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; c.ball('#8d8478', cos(a) * 0.66, 0.06, sin(a) * 0.66, 0.13, 0.09, 0.12, 0); } };
export const ngonLua = (c: Clay) => c.soft(() => M.fire(c, 0.62));
/** Khúc gỗ tròn dài một mét nằm dọc theo z, tâm ở gốc, bán kính 0,17. */
export const khucTron = (c: Clay) => { c.bar('#a9713d', [0, 0, 0], [0, 0, 1], 0.17, 0.165, 18); for (const [z, k] of [[-0.004, 1], [1.004, 0.97]] as const) { c.bar('#e9c68c', [0, 0, z - 0.002], [0, 0, z + 0.002], 0.158 * k, 0.158 * k, 18); c.bar('#c9995a', [0, 0, z - 0.004], [0, 0, z + 0.004], 0.1 * k, 0.1 * k, 16); c.bar('#e9c68c', [0, 0, z - 0.006], [0, 0, z + 0.006], 0.07 * k, 0.07 * k, 14); c.bar('#a9713d', [0, 0, z - 0.008], [0, 0, z + 0.008], 0.022, 0.022, 10); } c.soft(() => { for (let i = 0; i < 7; i++) { const a = i * 2.3; c.ball('#8a5a2c', cos(a) * 0.162, sin(a) * 0.162, 0.12 + i * 0.12, 0.022, 0.022, 0.05, 0); } }); };
/** Vạch mực quanh khúc gỗ ở chỗ sắp cưa. */
export const vachMuc = (c: Clay) => { c.bar('#3a2415', [0, 0, -0.007], [0, 0, 0.007], 0.173, 0.173, 18); };
/** Giá chữ X đỡ khúc gỗ. */
export const giaX = (c: Clay) => { for (const q of [-1, 1]) c.bar('#8a5a2c', [q * 0.34, 0, 0], [-q * 0.2, 0.62, 0], 0.034, 0.03, 7); c.bar('#7a4a28', [-0.2, 0.18, 0.02], [0.2, 0.18, 0.02], 0.02, 0.02, 6); };
/** Cưa hai người kéo: lưỡi thép dài mét rưỡi có răng, hai đầu có tay cầm gỗ. */
export const cuaXe = (c: Clay) => { c.box('#c9d2d8', 1.44, 0.085, 0.006, 0, 0.02, 0); c.box('#9aa7b0', 1.44, 0.016, 0.009, 0, 0.09, 0); for (let i = 0; i < 36; i++) { const x = -0.7 + i * 0.04; c.tri('#dfe6ea', [x - 0.018, 0.024, 0], [x + 0.018, 0.024, 0], [x, -0.012, 0], true); } for (const q of [-1, 1]) { c.cyl('#8a4a24', 0.019, 0.021, 0.24, q * 0.75, -0.02, 0, 9); c.ball('#a9632f', q * 0.75, 0.225, 0, 0.026); } };
export const nemGo = (c: Clay) => { c.box('#e0b35c', 0.07, 0.1, 0.05, 0, 0.05, 0); c.box('#d09c45', 0.05, 0.07, 0.03, 0, -0.02, 0); };
/** Búa gỗ, tay cầm chĩa sang phải, đầu búa ở gốc. */
export const buaGo = (c: Clay) => { c.bar('#a06a35', [0, 0.05, 0], [0.5, 0.05, 0], 0.017, 0.02, 7); c.box('#7d868e', 0.075, 0.13, 0.075, 0, -0.015, 0); };
/** Tấm ván vừa xẻ. */
export const tamVan = (c: Clay) => { c.box('#e2b878', 1.25, 0.035, 0.24, 0, 0, 0); c.soft(() => { for (const z of [-0.06, 0.05]) c.box('#c9995a', 1.2, 0.003, 0.008, 0, 0.035, z); }); };
/** Bàn đu bằng gỗ buộc thừng. */
export const banDu = (c: Clay) => { c.box('#b5532a', 0.92, 0.045, 0.62, 0, -0.045, 0); c.box('#8f3f1e', 0.94, 0.03, 0.05, 0, -0.06, 0.25); c.box('#8f3f1e', 0.94, 0.03, 0.05, 0, -0.06, -0.25); for (const z of [-0.27, 0.27]) c.ball('#e8d6a8', 0, 0.01, z, 0.045, 0.04, 0.045, 1); };
/** Quả cầu đá: đế cao su đỏ vàng, chùm lông gà xoè lên trên. */
export const quaCau = (c: Clay) => { for (let i = 0; i < 3; i++) c.cyl(i % 2 ? '#ffd23f' : '#c8372c', 0.034, 0.036, 0.011, 0, i * 0.011, 0, 12); const M4 = ['#f2f0e6', '#e8573f', '#3f8fa8', '#5fae4a']; c.soft(() => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = cos(a), z = sin(a); c.sheet(M4[i % 4], 2, 4, (u, v) => { const r = 0.012 + v * 0.052, q = (u - 0.5) * 0.045 * (0.5 + v); return [x * r - z * q, 0.033 + v * 0.15, z * r + x * q]; }); } }); };
/** Lưới đá cầu cao 1,2 mét căng theo chiều z, hai cọc tre hai đầu. */
export const luoiCau = (c: Clay) => { for (const z of [-1.25, 1.25]) { c.bar('#d9b061', [0, 0, z], [0, 1.24, z], 0.032, 0.028, 8); c.box('#8a6a45', 0.24, 0.04, 0.24, 0, 0, z); } c.soft(() => { for (let i = 0; i <= 6; i++) c.box('#fffdf6', 0.008, 0.008, 2.5, 0, 0.62 + i * 0.095, 0); for (let i = 1; i < 24; i++) c.box('#f4efe0', 0.007, 0.57, 0.007, 0, 0.62, -1.25 + i * 0.104); c.box('#c8372c', 0.02, 0.05, 2.5, 0, 1.17, 0); }); };
/** Khăng con: khúc gỗ ngắn vót nhọn hai đầu, tâm ở gốc. */
export const khangCon3 = (c: Clay) => { c.bar('#d9a860', [-0.13, 0, 0], [0.13, 0, 0], 0.026, 0.026, 9); for (const q of [-1, 1]) c.bar('#f0d29a', [q * 0.13, 0, 0], [q * 0.2, 0, 0], 0.026, 0.006, 9); c.bar('#c23a24', [-0.02, 0, 0], [0.02, 0, 0], 0.0275, 0.0275, 9); };
/** Lỗ khăng đào dưới đất, dài một gang rưỡi. */
export const loKhang = (c: Clay) => { c.ball('#5b3a22', 0, -0.01, 0, 0.17, 0.02, 0.075, 1); c.soft(() => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.ball('#b98754', cos(a) * 0.19, 0.01, sin(a) * 0.09, 0.04, 0.028, 0.035, 0); } }); };
/** Mặt ao bán kính 1, viền bùn. */
export const matAo = (c: Clay) => c.soft(() => { for (const [m, r, y] of [['#7a5a34', 1.07, 0.012], ['#4f93a8', 1, 0.02], ['#6fb4c4', 0.82, 0.027]] as const) for (let i = 0; i < 30; i++) { const p = (i / 30) * TAU, q = ((i + 1) / 30) * TAU, f = (z: number) => r * (1 + sin(z * 4) * 0.035); c.tri(m, [0, y, 0], [cos(q) * f(q), y, sin(q) * f(q)], [cos(p) * f(p), y, sin(p) * f(p)]); } });
/** Con quay gỗ tiện, cao chừng một, mũi đinh ở gốc toạ độ. */
export const conQuay = (mau: string) => (c: Clay) => { const T: [number, number, string][] = [[0.0, 0.012, '#8d949c'], [0.09, 0.02, '#8d949c'], [0.1, 0.07, '#c98a4a'], [0.34, 0.3, '#c98a4a'], [0.5, 0.43, mau], [0.62, 0.45, mau], [0.7, 0.4, '#fbe7bf'], [0.76, 0.3, mau], [0.82, 0.13, '#c98a4a'], [0.86, 0.075, '#a06a35'], [1, 0.085, '#a06a35'], [1.03, 0.04, '#a06a35']]; for (let i = 1; i < T.length; i++) c.bar(T[i][2], [0, T[i - 1][0], 0], [0, T[i][0], 0], T[i - 1][1], T[i][1], 16); c.soft(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.ball('#fffdf6', cos(a) * 0.435, 0.56, sin(a) * 0.435, 0.035, 0.05, 0.035, 0); } }); };
/** Roi vụt quay nằm trên đất: cán tre, dây gai cuộn. */
export const roiQuay = (c: Clay) => { c.bar('#d9b061', [-0.3, 0.03, 0.06], [0.12, 0.05, -0.02], 0.017, 0.014, 7); c.bar('#c23a24', [-0.3, 0.03, 0.06], [-0.2, 0.034, 0.042], 0.02, 0.02, 7); c.rope('#e9d3a0', Array.from({ length: 13 }, (_, i): [number, number, number] => { const a = i * 0.75, r = 0.05 + i * 0.008; return [0.17 + cos(a) * r, 0.03, 0.02 + sin(a) * r]; }), 0.009, 0.006); };
/** Viên kẹo gói giấy bóng, tâm ở gốc. */
export const vienKeo = (mau: string) => (c: Clay) => { c.ball(mau, 0, 0, 0, 0.09, 0.07, 0.07, 1); for (const q of [-1, 1]) c.at(q * 0.13, 0, 0, 0, 1, () => c.sheet(mau, 2, 2, (u, v) => [(u - 0.5) * 0.09 * 1, (v - 0.5) * 0.1 * (q > 0 ? 0.4 + u : 1.4 - u), 0])); c.soft(() => c.ball('#fffdf6', 0.02, 0.04, 0.045, 0.02, 0.02, 0.02, 0)); };
export const giotNuoc = (c: Clay) => { c.ball('#3f9fd8', 0, 0, 0, 0.075, 0.075, 0.075, 1); c.cone('#3f9fd8', 0.068, 0.13, 0, 0.03, 0, 10); c.soft(() => c.ball('#e6f6ff', 0.025, 0.02, 0.055, 0.018, 0.025, 0.015, 0)); };
/** Bao đay có vạch sơn màu của từng bạn, miệng bao ở ngang hông. */
export const baoDay = (mau: string) => (c: Clay) => c.soft(() => { const f = (u: number, v: number): [number, number, number] => { const a = u * TAU, r = (0.262 - 0.05 * v + 0.03 * sin(v * PI)) * (1 + 0.055 * sin(a * 5 + v * 2.4) * (0.35 + v) + 0.03 * sin(a * 9 - v * 3)); return [cos(a) * r * 1.14, 0.015 + v * 0.57 - v * v * v * 0.07 * sin(a) * sin(a), sin(a) * r * 0.95]; }, sang = (h: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join(''); c.sheet((u, v) => sang(v > 0.24 && v < 0.4 ? mau : v > 0.93 ? '#a5834b' : '#cdab70', 0.9 + 0.13 * sin(u * TAU * 5 + v * 2.4 + 1.2)), 40, 14, f, true); for (const g of [-1, 1]) c.ball('#bf9a5e', g * 0.27, 0.045, 0, 0.06, 0.045, 0.07, 1); c.cyl('#8a6a3a', 0.25, 0.26, 0.012, 0, 0.01, 0, 14); });
/** Bó rơm nằm ngang chắn đường, dài theo trục z. */
export const boRom = (c: Clay) => c.soft(() => { c.bar('#dfae4a', [0, 0.17, -0.42], [0, 0.17, 0.42], 0.165, 0.165, 12); for (let i = 0; i < 34; i++) { const a = i * 2.4, z = -0.4 + ((i * 0.37) % 0.62); c.bar(['#f0cf7a', '#cf9d3c', '#e6bd5e'][i % 3], [cos(a) * 0.168, 0.17 + sin(a) * 0.168, z], [cos(a + 0.2) * 0.176, 0.17 + sin(a + 0.2) * 0.176, z + 0.26], 0.012, 0.008, 4); } for (const z of [-0.2, 0.2]) c.bar('#a9803c', [0, 0.17, z - 0.022], [0, 0.17, z + 0.022], 0.178, 0.178, 12); c.soft(() => { for (const g of [-1, 1]) for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.035; c.bar(i % 2 ? '#f0cf7a' : '#cf9d3c', [cos(a) * r, 0.17 + sin(a) * r, g * 0.4], [cos(a) * r * 1.6, 0.17 + sin(a) * r * 1.6, g * (0.52 + (i % 3) * 0.05)], 0.012, 0.006, 4); } }); });
/** Khúc mía tím có mắt. */
export const khucMia = (c: Clay) => { c.bar('#7d3650', [0, 0, 0], [0, 0.46, 0], 0.036, 0.034, 10); for (let i = 0; i < 4; i++) c.bar('#d8c08a', [0, 0.05 + i * 0.12, 0], [0, 0.063 + i * 0.12, 0], 0.039, 0.039, 10); c.bar('#f3e6bd', [0, 0.458, 0], [0, 0.464, 0], 0.031, 0.031, 10); };
/** Cột tre nhỏ có hai đầu cờ, làm cọc vòng lại. */
export const cocCo = (c: Clay) => { c.bar(M.TRE, [0, 0, 0], [0, 1.5, 0], 0.03, 0.026, 8); for (let i = 0; i < 5; i++) c.bar(i % 2 ? '#fffdf6' : '#d3262f', [0, 0.1 + i * 0.13, 0], [0, 0.23 + i * 0.13, 0], 0.036, 0.036, 8); c.tri('#ffd23f', [0, 1.48, 0], [0, 1.18, 0], [0.42, 1.33, 0.03], true); };
/** Kèn loe bằng đồng, miệng thổi ở gốc, loa quay về phía z dương. */
export const kenLoa = (c: Clay) => { c.bar('#d9a326', [0, 0, 0], [0, 0, 0.4], 0.018, 0.03, 10); c.bar('#ffd23f', [0, 0, 0.38], [0, 0, 0.56], 0.032, 0.12, 14); c.ring('#c98a1a', 0.12, 0.014, 0, 0, 0.56, 0, 0); for (const z of [0.12, 0.2, 0.28]) c.ball('#8a5a12', 0, 0.03, z, 0.012, 0.012, 0.012, 0); };
/** Cái mõ gỗ tròn, miệng xẻ ngang. */
export const moGo = (c: Clay) => { c.ball('#a5612d', 0, 0, 0, 0.13, 0.1, 0.1, 2); c.box('#2b1408', 0.21, 0.024, 0.02, 0, -0.045, 0.086); c.ring('#7a4320', 0.03, 0.012, 0, 0.11, 0, 0, 0); };
/** Giỏ tre đựng ếch, có quai. */
export const gioEch = (c: Clay) => { c.cyl('#b98a45', 0.1, 0.17, 0.12, 0, 0.14, 0, 12); c.cyl('#c99c56', 0.17, 0.12, 0.14, 0, 0, 0, 12); for (const y of [0.05, 0.11, 0.17, 0.23]) c.ring('#8a5f27', y < 0.14 ? 0.12 + y * 0.35 : 0.215 - y * 0.42, 0.008, 0, y, 0); c.ring('#7a5320', 0.105, 0.012, 0, 0.265, 0); };
/** Cọc gỗ lim đầu bịt sắt, gốc ở y = -0.6. */
export const cocLim = (c: Clay) => { c.bar('#6b4326', [0, -0.6, 0], [0.05, 0.46, 0], 0.085, 0.075, 8); c.bar('#b9c3c7', [0.05, 0.45, 0], [0.085, 0.78, 0], 0.078, 0.006, 8); c.bar('#7f898d', [0.047, 0.42, 0], [0.052, 0.48, 0], 0.086, 0.086, 8); };
/** Thuyền chiến của giặc, mũi quay về phía z dương. */
export const thuyenGiac = (c: Clay) => { M.boat(c, { l: 1.75, w: 0.56, col: '#7c4a2a', sail: '#3a4a78', cabin: true }); c.at(0, 0, -0.62, 0, 1, () => { c.bar(M.TRE, [0, 0.2, 0], [0, 0.95, 0], 0.014); c.sheet('#22283a', 3, 1, (u, v) => [u * 0.36, 0.95 - v * 0.2, sin(u * 5) * 0.03], true); }); };
export const thuyenMac = (c: Clay) => { M.boat(c, { l: 1.75, w: 0.56, col: '#7c4a2a', sail: '#fffdf6', cabin: true }); };
/** Thuyền nhẹ của quân ta: hai tay chèo, cờ đỏ. */
export const thuyenTa = (c: Clay) => { M.boat(c, { l: 1.35, w: 0.42, col: '#d9a94f', row: 2, crew: { ao: '#8a3a2c', quan: '#4a3a30', mu: 'khan' } }); c.bar(M.TRE, [0, 0.15, -0.5], [0, 0.95, -0.5], 0.014); c.sheet('#d3262f', 4, 1, (u, v) => [u * 0.42, 0.95 - v * 0.26, -0.5 + sin(u * 5) * 0.04], true); };
/** Cồn cát mọc lau giữa dòng. */
export const conCat = (c: Clay) => { c.ball('#c9b98a', 0, 0, 0, 1.15, 0.14, 0.85, 2); c.ball('#7ba35a', 0, 0.05, 0, 0.8, 0.15, 0.55, 1); c.soft(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 * Math.sqrt(i) * 1.6, x = cos(a) * r, z = sin(a) * r; c.bar('#8f9a4a', [x, 0.1, z], [x + 0.08, 0.75 + (i % 3) * 0.1, z], 0.014, 0.008, 4); c.ball('#f3ead2', x + 0.1, 0.84 + (i % 3) * 0.1, z, 0.04, 0.12, 0.04, 0); } }); };
/** Lính ta đứng trên bờ. */
export const linhBo = (c: Clay) => { M.person(c, M.LINH); };
/** Rổ tre nông đựng quân đã ăn, miệng rộng 0,5 mét. */
export const roQuan = (c: Clay) => { c.cyl('#c99c56', 0.25, 0.17, 0.1, 0, 0, 0, 18); c.cyl('#8a5f27', 0.225, 0.225, 0.004, 0, 0.098, 0, 18); for (const [y, r] of [[0.02, 0.184], [0.05, 0.212], [0.096, 0.25]] as const) c.ring(y > 0.09 ? '#e2bb75' : '#a5752f', r, y > 0.09 ? 0.016 : 0.007, 0, y, 0, PI / 2); };
/** Hòn đá sần, bán kính 1. */
export const hoDa3 = (c: Clay) => { c.ball('#9b9384', 0, 0.35, 0, 1, 0.68, 0.9, 0); c.ball('#b3aa98', -0.28, 0.6, -0.12, 0.56, 0.4, 0.5, 0); c.ball('#7d7567', 0.5, 0.2, 0.4, 0.5, 0.36, 0.42, 0); };
