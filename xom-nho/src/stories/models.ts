// Các mô hình nặn sẵn: người, nhà, đình, thuyền, voi, ngựa, trâu, rồng, rùa, cây cối, xe cộ.
// Quy ước: đứng tại gốc (0,0,0), mặt hướng về phía +z, người lớn cao khoảng 1.
import type { Clay, V3 } from './clay.ts';
import { nungThu } from '../thu/nung-thu.ts';
import { nungWho } from './nguoi-chuyen.ts';

const { PI, sin, cos, abs } = Math, TAU = PI * 2;
export const DA = '#e3ae7e', TOC = '#2a1d19', GO = '#7a4a2c', TRE = '#c9a455', RA = '#4f8a45', LA = '#6fa84c', NGOI = '#a8432e', VANG = '#f2c14a', SON = '#c23a24', TUONG = '#ecc56a', DA_XAM = '#a39c90', NUOC = '#5fb3bd';
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export type Mu = 'non' | 'rom' | 'khan' | 'vua' | 'long' | 'coi' | 'giap' | 'bui' | 'quan' | 'beo' | 'van' | 'hoa' | 'sung' | 'luc';
export type Cam = 'giao' | 'co' | 'lau' | 'guom' | 'tre' | 'den' | 'cam' | 'sach' | 'gau' | 'dui' | 'trong' | 'thu' | 'but' | 'gay' | 'hoa' | 'banh' | 'dua' | 'quat' | 'cuoc' | 'bat' | 'co-do' | 'no' | 'cheo' | 'buoi' | 'bua' | 'roi' | 'dieu';
export interface Who { /** Bản nung thứ mấy (0 tới 5), để trống thì tự đổi cho đám đông khỏi giống nhau. 3 là người già. */ i?: number; ao?: string; quan?: string; dai?: boolean; mu?: Mu; mauMu?: string; h?: number; tay?: [number, number]; cam?: Cam; ngoi?: boolean; choang?: string; da?: string }

/** Mũ nón, khăn, búi tóc; tính theo đầu bán kính 0.155 ở độ cao 0.775. */
export function hat(c: Clay, w: Mu, mu?: string) {
  if (w === 'quan') { const k = mu ?? '#1f1a22'; c.cyl(k, 0.13, 0.165, 0.09, 0, 0.84, -0.01, 14); c.ball(k, 0, 0.95, -0.05, 0.1, 0.085, 0.08); for (const s of [-1, 1]) c.ball(k, s * 0.26, 0.92, -0.08, 0.13, 0.032, 0.012); }
  if (w === 'beo') { const k = mu ?? '#7f8f58'; c.cyl(k, 0.17, 0.25, 0.05, 0, 0.82, 0, 16); c.ball(k, 0, 0.87, 0, 0.17, 0.11, 0.17); }
  if (w === 'van') c.rope(mu ?? '#2b1d2c', Array.from({ length: 11 }, (_, i): V3 => { const a = PI * 0.04 + (i / 10) * PI * 0.92; return [cos(a) * 0.165, 0.81 + sin(a) * 0.09, 0.02 - sin(a) * 0.02]; }), 0.03);
  if (w === 'hoa') for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; c.ball(['#f08aa4', '#ffd873', '#fffdf6'][i % 3], cos(a) * 0.16, 0.865, sin(a) * 0.155, 0.036); }
  if (w === 'sung') { for (const s of [-1, 1]) c.rope(mu ?? '#f3dfae', [[s * 0.08, 0.92, 0.02], [s * 0.15, 1.04, -0.01], [s * 0.13, 1.15, -0.05]], 0.03, 0.01); c.cyl(VANG, 0.158, 0.162, 0.05, 0, 0.86, 0, 14); }
  if (w === 'luc') { c.cyl(mu ?? SON, 0.17, 0.168, 0.045, 0, 0.845, 0, 14); }
  if (w === 'non') c.cone(mu ?? '#ecd9a0', 0.28, 0.19, 0, 0.83, 0, 12);
  if (w === 'bui') c.ball(TOC, 0, 0.93, -0.09, 0.075);
  if (w === 'rom') { c.cyl(mu ?? '#e0b04c', 0.27, 0.29, 0.045, 0, 0.83, 0, 12); c.ball(mu ?? '#d9a640', 0, 0.86, 0, 0.18, 0.12, 0.18); }
  if (w === 'coi') { c.cyl(mu ?? '#6b7d46', 0.22, 0.25, 0.03, 0, 0.84, 0, 12); c.ball(mu ?? '#75894c', 0, 0.86, 0, 0.175, 0.13, 0.185); }
  if (w === 'khan') { c.cyl(mu ?? '#2c3352', 0.175, 0.172, 0.07, 0, 0.83, 0, 12); }
  if (w === 'giap') { c.cone(mu ?? '#7a4a2c', 0.19, 0.17, 0, 0.83, 0, 8); c.ball(SON, 0, 1.01, 0, 0.032, 0.05, 0.032, 0); }
  if (w === 'vua') { c.cyl(mu ?? VANG, 0.15, 0.17, 0.1, 0, 0.85, 0, 10); c.box(mu ?? VANG, 0.36, 0.025, 0.2, 0, 0.95, 0.01); for (const s of [-1, 1]) c.ball(SON, s * 0.16, 0.92, 0.1, 0.022, 0.03, 0.022, 0); }
  if (w === 'long') for (let i = -3; i <= 3; i++) c.bar(i % 2 ? '#fdf6e0' : mu ?? '#e8b93f', [i * 0.035, 0.88, -0.02], [i * 0.1, 1.24 - abs(i) * 0.035, -0.08], 0.03, 0.008, 4);
}
/** Vật cầm ở bàn tay (x, y, z). */
export function hold(c: Clay, w: Cam, x: number, y: number, z: number, mu?: string) {
  if (w === 'thu') { c.box('#fff6dd', 0.17, 0.1, 0.012, x, y - 0.02, z + 0.05, 0, -0.5); c.box(SON, 0.03, 0.03, 0.016, x, y + 0.02, z + 0.055, 0, -0.5); }
  if (w === 'but') { c.bar(GO, [x, y - 0.05, z + 0.02], [x - 0.03, y + 0.17, z - 0.02], 0.012); c.cone(TOC, 0.02, 0.05, x, y - 0.11, z + 0.03, 6, PI); }
  if (w === 'gay') { c.bar('#8a5a34', [x + 0.02, 0.02, z + 0.03], [x, y + 0.24, z], 0.02); c.ball('#a9713d', x, y + 0.26, z, 0.035); }
  if (w === 'hoa') { for (let i = 0; i < 5; i++) { const a = i * 1.26; c.bar(RA, [x, y - 0.04, z], [x + cos(a) * 0.06, y + 0.13, z + sin(a) * 0.06], 0.008); c.ball(i % 2 ? '#f08aa4' : '#ffd873', x + cos(a) * 0.06, y + 0.15, z + sin(a) * 0.06, 0.035); } }
  if (w === 'banh') { c.box('#3d7a3e', 0.17, 0.09, 0.17, x, y, z + 0.05); c.box('#f0dfa0', 0.03, 0.094, 0.174, x, y, z + 0.05); c.box('#f0dfa0', 0.174, 0.094, 0.03, x, y, z + 0.05); }
  if (w === 'dua') melon(c, x, y + 0.06, z + 0.07, 0.12);
  if (w === 'quat') { c.bar(GO, [x, y - 0.04, z], [x, y + 0.08, z], 0.012); c.ball('#e8c56a', x, y + 0.16, z, 0.1, 0.09, 0.012); }
  if (w === 'cuoc') { c.bar(GO, [x, y - 0.34, z + 0.06], [x, y + 0.42, z - 0.05], 0.018); c.box('#8d979d', 0.12, 0.02, 0.17, x, y + 0.4, z + 0.02); }
  if (w === 'bat') { c.cyl('#fffdf6', 0.075, 0.04, 0.055, x, y, z + 0.05, 14); c.ball('#fff', x, y + 0.055, z + 0.05, 0.062, 0.03, 0.062); }
  if (w === 'co-do') { c.bar(TRE, [x, y - 0.06, z], [x, y + 0.34, z], 0.01); c.box(SON, 0.24, 0.16, 0.012, x + 0.12, y + 0.18, z); star5(c, VANG, x + 0.12, y + 0.26, 0.055, 0.01 + z); }
  if (w === 'no') { c.bar(GO, [x, y, z - 0.12], [x, y + 0.02, z + 0.26], 0.026); c.rope(TRE, [[x - 0.24, y + 0.02, z + 0.04], [x - 0.12, y + 0.02, z + 0.2], [x, y + 0.02, z + 0.24], [x + 0.12, y + 0.02, z + 0.2], [x + 0.24, y + 0.02, z + 0.04]], 0.018); c.bar('#f3ead0', [x - 0.24, y + 0.02, z + 0.04], [x + 0.24, y + 0.02, z + 0.04], 0.006); }
  if (w === 'cheo') { c.bar(TRE, [x, y + 0.36, z - 0.16], [x, y - 0.42, z + 0.3], 0.016); c.box('#c98f4a', 0.1, 0.24, 0.02, x, y - 0.6, z + 0.36, 0, -0.5); }
  if (w === 'buoi') { c.ball('#a9c44e', x, y + 0.06, z + 0.08, 0.13, 0.125, 0.13, 2); c.bar(RA, [x, y + 0.18, z + 0.08], [x + 0.02, y + 0.22, z + 0.08], 0.012); }
  if (w === 'bua') { c.bar(GO, [x, y - 0.06, z], [x, y + 0.24, z + 0.06], 0.018); c.box('#6f7a84', 0.19, 0.09, 0.09, x, y + 0.2, z + 0.06); }
  if (w === 'roi') c.bar('#59616a', [x, y - 0.06, z], [x, y + 0.56, z + 0.2], 0.022, 0.014);
  if (w === 'dieu') kite(c, x, y + 0.1, z + 0.06, 0.2);
  if (w === 'giao') { c.bar(GO, [x, y - 0.5, z], [x, y + 0.78, z], 0.018); c.cone('#cfd6d6', 0.04, 0.16, x, y + 0.76, z, 4); }
  if (w === 'co') { c.bar(TRE, [x, y - 0.3, z], [x, y + 0.8, z], 0.018); c.sheet(mu ?? SON, 4, 1, (u, v) => [x + u * 0.5, y + 0.8 - v * 0.32, z + sin(u * 5) * 0.04], true); }
  if (w === 'lau') { c.bar('#b9a24f', [x, y - 0.25, z], [x + 0.06, y + 0.62, z], 0.014); c.ball('#fbf4e0', x + 0.08, y + 0.74, z, 0.055, 0.17, 0.055); }
  if (w === 'guom') { c.bar(GO, [x, y - 0.06, z], [x, y + 0.05, z], 0.024); c.box(VANG, 0.13, 0.025, 0.04, x, y + 0.05, z); c.box('#dfe6e8', 0.045, 0.5, 0.014, x, y + 0.07, z); }
  if (w === 'tre') c.bar(RA, [x, y - 0.3, z - 0.3], [x, y + 0.7, z + 0.7], 0.03);
  if (w === 'den') { c.bar(TRE, [x, y, z], [x, y + 0.34, z + 0.2], 0.014); c.ball('#ffcf4d', x, y + 0.36, z + 0.24, 0.1, 0.1, 0.05, 0); }
  if (w === 'cam') c.ball('#ef8f22', x, y + 0.05, z + 0.03, 0.085);
  if (w === 'sach') { c.box('#fffaf0', 0.2, 0.03, 0.15, x - 0.08, y, z + 0.05); c.box(SON, 0.21, 0.012, 0.16, x - 0.08, y - 0.012, z + 0.05); }
  if (w === 'gau') { c.cyl('#a9713d', 0.1, 0.075, 0.13, x, y - 0.2, z, 8); c.ring('#5e4632', 0.09, 0.01, x, y - 0.07, z, 0); }
  if (w === 'dui') { c.bar(TRE, [x, y, z], [x - 0.02, y + 0.1, z + 0.24], 0.02); c.ball(SON, x - 0.02, y + 0.1, z + 0.26, 0.04, 0.04, 0.04, 0); }
  if (w === 'trong') { c.cyl(SON, 0.13, 0.13, 0.16, 0, 0.36, 0.26, 10); c.cyl('#f7e3b4', 0.12, 0.12, 0.02, 0, 0.52, 0.26, 10); }
}
/** Người chibi. `tay` là góc hai tay: 0 buông, 0.5 đưa ra trước, 1 giơ cao. */
export function person(c: Clay, w: Who = {}) {
  if (nungWho(c, w)) return; // có người thật thì dùng người thật
  const ao = w.ao ?? '#8a5a3c', quan = w.quan ?? '#4b3a34', da = w.da ?? DA, [tl, tr] = w.tay ?? [0.12, 0.12];
  c.at(0, w.ngoi ? -0.2 : 0, 0, 0, w.h ?? 1, () => {
    if (w.dai) c.cyl(ao, 0.12, 0.2, 0.42, 0, 0.02, 0, 9);
    else if (w.ngoi) for (const s of [-1, 1]) { c.bar(quan, [s * 0.07, 0.27, 0], [s * 0.1, 0.27, 0.22], 0.062); c.bar(quan, [s * 0.1, 0.27, 0.22], [s * 0.1, 0.08, 0.24], 0.05); }
    else for (const s of [-1, 1]) { c.cyl(quan, 0.066, 0.06, 0.3, s * 0.072, 0.02, 0, 6); c.box('#5e4632', 0.09, 0.04, 0.14, s * 0.072, 0, 0.02); }
    c.cyl(ao, 0.105, 0.14, 0.34, 0, 0.28, 0, 8);
    c.cyl(w.mu === 'vua' ? VANG : '#5e3a26', 0.137, 0.142, 0.035, 0, 0.33, 0, 8);
    const hand: V3[] = [];
    for (const [s, a] of [[-1, tl], [1, tr]] as const) { const p: V3 = [s * 0.125, 0.585, 0], e: V3 = [s * (0.17 + 0.05 * sin(a * PI)), 0.585 - cos(a * PI) * 0.26, sin(a * PI) * 0.26 + 0.02]; c.bar(ao, p, [mix(p[0], e[0], 0.72), mix(p[1], e[1], 0.72), mix(p[2], e[2], 0.72)], 0.05, 0.058); c.ball(da, e[0], e[1], e[2], 0.05, 0.05, 0.05, 0); hand.push(e); }
    c.at(0, 0.62 - 0.62 * 1.2, 0, 0, 1.2, () => {
      c.ball(da, 0, 0.775, 0, 0.155, 0.158, 0.15);
      c.ball(TOC, 0, 0.81, -0.034, 0.164, 0.15, 0.152);
      for (const s of [-1, 1]) c.ball(TOC, s * 0.055, 0.775, 0.142, 0.017, 0.023, 0.014, 0);
      if (w.mu) hat(c, w.mu, w.mauMu);
      c.bar('#8a2f22', [-0.022, 0.715, 0.146], [0.022, 0.715, 0.146], 0.007); // miệng
    });
    const mu = w.mauMu;
    if (w.choang) c.sheet(w.choang, 1, 3, (u, v) => [(u - 0.5) * mix(0.26, 0.46, v), 0.6 - v * 0.52, -0.12 - v * 0.12], true);
    const [x, y, z] = hand[1];
    if (w.cam) hold(c, w.cam, x, y, z, mu);
  });
}
export const LINH: Who = { ao: '#8a3a2c', quan: '#4a3a30', mu: 'giap', cam: 'giao', tay: [0.1, 0.42] };
export const DAN: Who[] = [{ ao: '#7a5a48', mu: 'non' }, { ao: '#5d6b4a', mu: 'khan', mauMu: '#4b3a34' }, { ao: '#a06a4a', mu: 'bui', dai: true }, { ao: '#4f6d7a', mu: 'non' }, { ao: '#8b5f3c' }, { ao: '#6b4a5c', mu: 'bui', dai: true }];

/** Mái cong bốn phía, đầu đao vểnh. Tâm mái ở giữa, `y` là mép dưới. */
export function roof(c: Clay, col: string, w: number, d: number, h: number, y: number, lift = 0.22, ridge = 0.5, dark = '#6d2517') {
  const W = w / 2, D = d / 2, R = W * ridge, g = (s: number, t: number) => y + h * t ** 1.45 + lift * abs(s) ** 4 * (1 - t) ** 2;
  const nu = 8, nv = 4, tone = (_: number, v: number) => (v > 0.8 ? dark : col);
  for (const k of [1, -1]) {
    c.sheet(tone, nu, nv, (u, v) => { const s = (u * 2 - 1) * k; return [s * mix(W, R, v), g(s, v), k * mix(D, 0.02, v)]; }, true);
    c.sheet(tone, 6, nv, (u, v) => { const s = (1 - u * 2) * k; return [k * mix(W, R, v), g(s, v), s * mix(D, 0.02, v)]; }, true);
  }
  c.box(dark, R * 2 + 0.1, 0.09, 0.12, 0, y + h - 0.03, 0);
  for (const k of [1, -1]) c.bar(dark, [k * R, y + h, 0], [k * (R + 0.16), y + h + 0.2, 0], 0.05, 0.02);
}
/** Đình, điện: bệ đá, cột son, một hoặc hai tầng mái. */
export function hall(c: Clay, w = 3, d = 1.8, o: { tang?: number; ngoi?: string; cot?: string; tuong?: string; cao?: number } = {}) {
  const h = o.cao ?? 0.85, cot = o.cot ?? SON;
  c.box('#b9b2a2', w * 1.06, 0.12, d * 1.1); c.box('#cbc4b4', w * 0.98, 0.1, d * 1.0, 0, 0.12); c.box('#b9b2a2', w * 0.3, 0.1, 0.24, 0, 0, d * 0.6);
  c.box(o.tuong ?? '#6b2f1f', w * 0.82, h, d * 0.62, 0, 0.22, -d * 0.06);
  const n = Math.max(4, Math.round(w / 0.55)); for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * w * 0.88; for (const z of [d * 0.42, -d * 0.42]) c.cyl(cot, 0.05, 0.055, h, x, 0.22, z, 6); }
  for (let i = 0; i < 3; i++) c.box('#e8b44a', w * 0.1, h * 0.66, 0.03, (i - 1) * w * 0.24, 0.22, d * 0.26);
  roof(c, o.ngoi ?? NGOI, w * 1.22, d * 1.35, 0.72, 0.22 + h, 0.26);
  if ((o.tang ?? 1) > 1) { c.box(o.tuong ?? '#6b2f1f', w * 0.46, 0.4, d * 0.42, 0, 0.22 + h + 0.45, 0); roof(c, o.ngoi ?? NGOI, w * 0.72, d * 0.86, 0.5, 0.22 + h + 0.82, 0.2); }
}
export function house(c: Clay, w = 1.7, o: { la?: boolean; tuong?: string; den?: boolean } = {}) {
  const d = w * 0.62, h = w * 0.36, wall = o.tuong ?? (o.la ? '#c9a06a' : TUONG);
  c.box('#b89b78', w * 1.08, 0.06, d * 1.15); c.box(wall, w, h, d, 0, 0.06);
  c.box(o.den ? '#ffd873' : '#4a3020', w * 0.2, h * 0.76, 0.03, 0, 0.06, d / 2);
  for (const s of [-1, 1]) { c.box(o.den ? '#ffd873' : '#4a3020', w * 0.14, h * 0.4, 0.03, s * w * 0.32, 0.06 + h * 0.34, d / 2); if (!o.la) for (const q of [-1, 1]) c.box('#2b7f74', w * 0.06, h * 0.44, 0.035, s * w * 0.32 + q * w * 0.095, 0.06 + h * 0.32, d / 2 + 0.01); }
  roof(c, o.la ? '#b98f45' : NGOI, w * 1.24, d * 1.5, w * (o.la ? 0.42 : 0.3), 0.04 + h, 0, 0.72, o.la ? '#8f6b2f' : '#7d2f1f');
}
/** Nhà sàn mái cong như trên trống đồng. */
export function stilt(c: Clay, w = 1.8) {
  const d = w * 0.6;
  for (const x of [-0.42, 0, 0.42]) for (const z of [-0.4, 0.4]) c.cyl(GO, 0.05, 0.06, 0.5, x * w, 0, z * d, 6);
  c.box('#a9773f', w, 0.07, d, 0, 0.48); c.box('#c09355', w * 0.8, 0.42, d * 0.8, 0, 0.55); c.box('#4a3020', w * 0.18, 0.34, 0.03, 0, 0.55, d * 0.41);
  const f = (k: number) => (u: number, v: number): V3 => { const s = u * 2 - 1; return [s * w * mix(0.5, 0.74, v), 0.9 + v * 0.62 + abs(s) ** 2.4 * 0.42 * v, k * d * mix(0.68, 0.02, v)]; };
  for (const k of [1, -1]) c.sheet('#b98f45', 8, 3, (u, v) => f(k)(k > 0 ? u : 1 - u, v), true);
  for (let i = 0; i < 4; i++) c.bar('#a9773f', [-0.16, 0.1 + i * 0.12, d * 0.5 + 0.4 - i * 0.12], [0.16, 0.1 + i * 0.12, d * 0.5 + 0.4 - i * 0.12], 0.025);
}

export function tree(c: Clay, h = 1.8, col = RA, seed = 1) {
  c.cyl('#7b5a3e', h * 0.045, h * 0.07, h * 0.5, 0, 0, 0, 6);
  const r = h * 0.26; [[0, 0.66, 0, 1], [0.7, 0.55, 0.2, 0.72], [-0.62, 0.58, -0.3, 0.76], [0.1, 0.84, -0.1, 0.7]].forEach(([x, y, z, s], i) => c.ball(i % 2 ? LA : col, x * r, y * h, z * r * (seed % 2 ? 1 : -1), r * s, r * s * 0.86, r * s));
}
export function banyan(c: Clay, h = 3.4) {
  c.cyl('#7b5a3e', h * 0.09, h * 0.15, h * 0.5, 0, 0, 0, 8);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; c.bar('#6f5038', [cos(a) * h * 0.24, 0, sin(a) * h * 0.24], [cos(a) * h * 0.06, h * 0.32, sin(a) * h * 0.06], h * 0.035, h * 0.02); c.bar('#7f6146', [cos(a + 0.4) * h * 0.3, h * 0.12, sin(a + 0.4) * h * 0.3], [cos(a + 0.4) * h * 0.28, h * 0.6, sin(a + 0.4) * h * 0.28], h * 0.009); }
  c.ball('#2f6b3a', 0, h * 0.74, 0, h * 0.34, h * 0.2, h * 0.34); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.ball(i % 2 ? RA : '#3a7a40', cos(a) * h * 0.3, h * (0.68 + (i % 3) * 0.04), sin(a) * h * 0.3, h * 0.19, h * 0.14, h * 0.19); }
}
export function palm(c: Clay, h = 2.2, lean = 0.15) {
  c.rope('#a78d6c', [[0, 0, 0], [lean * 0.3, h * 0.5, 0], [lean, h, 0]], h * 0.032, h * 0.024);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = h * 0.3; c.sheet(i % 2 ? '#3d7a3e' : '#4f8f47', 3, 1, (u, v) => [lean + cos(a) * r * u - sin(a) * (v - 0.5) * 0.17 * (1 - u * 0.8), h + sin(u * PI * 0.62) * h * 0.08 - u * u * h * 0.16, sin(a) * r * u + cos(a) * (v - 0.5) * 0.17 * (1 - u * 0.8)], true); }
}
export function bamboo(c: Clay, h = 2, n = 7) {
  for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.09 * Math.sqrt(i), k = 0.75 + ((i * 37) % 10) / 34, x = cos(a) * r, z = sin(a) * r, tx = x + cos(a) * 0.32 * k, tz = z + sin(a) * 0.32 * k; c.rope(i % 2 ? '#7fa84a' : '#93b552', [[x, 0, z], [mix(x, tx, 0.3), h * k * 0.6, mix(z, tz, 0.3)], [tx, h * k, tz]], 0.032, 0.012); for (let j = 0; j < 4; j++) { const q = 0.5 + j * 0.15, b = a + j * 1.9; c.cone('#5d9448', 0.09, 0.34, mix(x, tx, q * q) + cos(b) * 0.13, h * k * q, mix(z, tz, q * q) + sin(b) * 0.13, 4, sin(b) * 0.9, -cos(b) * 0.9); } }
}
export function peach(c: Clay, h = 1.3, col = '#f08aa4') { for (const [x, z] of [[0.3, 0.1], [-0.26, 0.2], [0.05, -0.3]]) { c.rope('#6b4630', [[0, 0, 0], [x * 0.4, h * 0.45, z * 0.4], [x, h * 0.9, z]], 0.045, 0.02); for (let i = 0; i < 7; i++) c.ball(i % 3 ? col : '#ffc3d0', x * (0.5 + i * 0.1) + sin(i * 5) * 0.16, h * (0.55 + i * 0.07), z * (0.5 + i * 0.1) + cos(i * 5) * 0.16, 0.09, 0.08, 0.09, 0); } }
/** Núi đá vôi. */
export function karst(c: Clay, r = 0.9, h = 2.2, col = '#8d9a86') { c.ball(col, 0, h * 0.28, 0, r, h * 0.72, r * 0.9); c.ball('#6f9a5a', 0, h * 0.62, 0, r * 0.72, h * 0.42, r * 0.66); c.ball(col, r * 0.62, h * 0.1, r * 0.3, r * 0.55, h * 0.42, r * 0.5); }
export function hill(c: Clay, r = 1.6, h = 1.8, col = '#6c9a5c') { c.cone(col, r, h, 0, -0.05, 0, 7, 0, 0, r); c.cone('#80ad68', r * 0.72, h * 0.66, r * 0.55, -0.05, r * 0.28, 6); }
export function rice(c: Clay, w: number, d: number, col = '#a9c95b') { c.box('#8fae4e', w, 0.05, d); for (let x = -w / 2 + 0.12; x < w / 2; x += 0.24) for (let z = -d / 2 + 0.12; z < d / 2; z += 0.24) c.cone(col, 0.06, 0.2, x + sin(x * 9 + z * 5) * 0.03, 0.04, z, 4); }

/** Thân thuyền dài theo trục z. */
export function hull(c: Clay, l = 2, w = 0.6, h = 0.3, col = GO, up = 0.3) {
  const sec = (t: number) => { const s = t * 2 - 1, k = Math.max(0.03, 1 - abs(s) ** 2.6); return { z: (s * l) / 2, w: (w / 2) * k, y: up * abs(s) ** 3 }; };
  for (const k of [1, -1]) c.sheet(col, 10, 2, (u, v) => { const a = sec(k > 0 ? u : 1 - u); return [k * a.w * mix(0.55, 1, v), a.y + v * h, a.z]; }, true);
  c.sheet(col, 10, 1, (u, v) => { const a = sec(u); return [(v * 2 - 1) * a.w * 0.55, a.y, a.z]; }, true); c.sheet('#b98a55', 10, 1, (u, v) => { const a = sec(u); return [(v * 2 - 1) * a.w * 0.86, a.y + h * 0.62, a.z]; }, true);
}
export function boat(c: Clay, o: { l?: number; w?: number; col?: string; sail?: string; flag?: string; row?: number; cabin?: boolean; crew?: Who } = {}) {
  const l = o.l ?? 2, w = o.w ?? l * 0.3, h = l * 0.14;
  hull(c, l, w, h, o.col ?? GO, l * 0.13);
  if (o.sail) { c.bar(GO, [0, h * 0.6, 0], [0, h + l * 0.78, 0], l * 0.018); c.sheet(o.sail, 3, 5, (u, v) => [(u - 0.5) * l * 0.44 * (1 - v * 0.25), h + l * (0.14 + v * 0.58), sin(u * PI) * l * 0.09 * (1 - v * 0.3) + 0.03], true); for (let i = 0; i < 4; i++) c.bar(TRE, [-l * 0.21, h + l * (0.2 + i * 0.15), 0.03], [l * 0.21, h + l * (0.2 + i * 0.15), 0.03], l * 0.008); }
  if (o.cabin) { c.sheet('#c79a4b', 7, 1, (u, v) => { const a = u * PI; return [cos(a) * w * 0.42, h * 0.6 + sin(a) * w * 0.52, (v - 0.5) * l * 0.36]; }, true); }
  if (o.flag) { c.bar(TRE, [0, h, -l * 0.4], [0, h + l * 0.5, -l * 0.4], l * 0.012); c.sheet(o.flag, 3, 1, (u, v) => [u * l * 0.24, h + l * 0.5 - v * l * 0.17, -l * 0.4 + sin(u * 5) * 0.03], true); }
  for (let i = 0; i < (o.row ?? 0); i++) { const z = (i / Math.max(1, (o.row ?? 1) - 1) - 0.5) * l * 0.56; for (const s of [-1, 1]) c.bar(TRE, [s * w * 0.3, h * 1.1, z], [s * (w * 0.5 + l * 0.2), -0.02, z - 0.08], l * 0.012); if (o.crew) c.at(0, h * 0.55, z, 0, 0.42 * (l / 2), () => person(c, { ...o.crew, ngoi: true })); }
}
export function stake(c: Clay, h = 0.9, lean = 0.22) { c.bar('#6b4a32', [0, -0.3, 0], [lean * 0.7, h * 0.72, 0], 0.075, 0.07, 6); c.bar('#c9cfcf', [lean * 0.7, h * 0.72, 0], [lean, h, 0], 0.07, 0.008, 6); }

export function elephant(c: Clay, rider?: (c: Clay) => void, col = '#8b8a90') {
  { const r = nungThu('voi', { cao: 1.82, yen: true, mau: col === '#8b8a90' ? undefined : col, gio: rider ? 0.8 : 0, pha: rider ? 0.6 : 0.2 }); if (r) { c.nap(r); if (rider) c.at(0, 1.4, -0.02, 0, 0.95, () => rider(c)); return; } }
  for (const [x, z] of [[-0.26, 0.36], [0.26, 0.36], [-0.26, -0.36], [0.26, -0.36]]) { c.cyl(col, 0.15, 0.14, 0.62, x, 0, z, 8); c.cyl('#e8ddc8', 0.142, 0.145, 0.06, x, 0, z, 8); }
  c.ball(col, 0, 0.98, 0, 0.5, 0.48, 0.72); c.ball(col, 0, 1.2, 0.76, 0.33, 0.35, 0.3);
  for (const s of [-1, 1]) { c.ball('#9d9aa0', s * 0.38, 1.2, 0.62, 0.2, 0.3, 0.06); c.rope('#fbf4e0', [[s * 0.16, 1.02, 1.0], [s * 0.2, 0.9, 1.18], [s * 0.18, 0.96, 1.36]], 0.05, 0.015); c.ball(TOC, s * 0.2, 1.28, 0.99, 0.03, 0.035, 0.02, 0); }
  c.rope(col, [[0, 1.16, 1.02], [0, 0.86, 1.2], [0, 0.5, 1.22], [0, 0.32, 1.34], [0, 0.4, 1.46]], 0.13, 0.05); c.rope(col, [[0, 1.05, -0.7], [0, 0.6, -0.84]], 0.03, 0.02);
  c.box(SON, 0.86, 0.05, 0.62, 0, 1.42, -0.04); for (const s of [-1, 1]) c.box(SON, 0.05, 0.44, 0.6, s * 0.46, 1.0, -0.04, 0, 0, s * 0.12); c.box(VANG, 0.6, 0.1, 0.46, 0, 1.46, -0.04);
  if (rider) c.at(0, 1.36, 0.02, 0, 0.95, () => rider(c));
}
export function horse(c: Clay, col = '#8a5232', rider?: (c: Clay) => void, run = 0) {
  { const r = nungThu('ngua', { cao: 1.46, viec: run ? 'chay' : 'dung', mau: col, yen: !!rider, pha: run ? 0.62 : 0.3 }); if (r) { c.nap(r); if (rider) c.at(0, 0.9, 0, 0, 0.95, () => rider(c)); return; } }
  for (const [x, z, k] of [[-0.12, 0.3, 1], [0.12, 0.3, -1], [-0.12, -0.32, -1], [0.12, -0.32, 1]]) c.rope(col, [[x, 0.62, z], [x, 0.32, z + run * k * 0.16], [x, 0, z + run * k * 0.22]], 0.065, 0.045);
  c.ball(col, 0, 0.72, 0, 0.21, 0.23, 0.46); c.bar(col, [0, 0.82, 0.34], [0, 1.2, 0.6], 0.14, 0.09); c.ball(col, 0, 1.22, 0.7, 0.095, 0.1, 0.2);
  c.rope(TOC, [[0, 1.34, 0.56], [0, 1.1, 0.4], [0, 0.94, 0.26]], 0.05); c.rope(TOC, [[0, 0.84, -0.44], [0, 0.7, -0.64], [0, 0.4, -0.7]], 0.05, 0.03);
  for (const s of [-1, 1]) { c.cone(col, 0.035, 0.1, s * 0.05, 1.3, 0.6, 4); c.ball(TOC, s * 0.085, 1.25, 0.74, 0.018, 0.022, 0.018, 0); }
  c.box(SON, 0.44, 0.04, 0.34, 0, 0.92, 0); if (rider) c.at(0, 0.8, 0, 0, 0.95, () => rider(c));
}
export function buffalo(c: Clay, rider?: (c: Clay) => void) {
  { const r = nungThu('trau', { cao: 1.06, viec: rider ? 'dung' : 'an', pha: rider ? 0.3 : 0.8 }); if (r) { c.nap(r); if (rider) c.at(0, 0.8, -0.02, 0, 0.85, () => rider(c)); return; } }
  const col = '#5f5652'; for (const [x, z] of [[-0.17, 0.32], [0.17, 0.32], [-0.17, -0.34], [0.17, -0.34]]) c.cyl(col, 0.085, 0.07, 0.42, x, 0, z, 6);
  c.ball(col, 0, 0.62, 0, 0.29, 0.27, 0.54); c.ball(col, 0, 0.7, 0.62, 0.17, 0.18, 0.24); for (const s of [-1, 1]) { c.rope('#d8cdb8', [[s * 0.1, 0.84, 0.54], [s * 0.38, 0.92, 0.46], [s * 0.42, 1.1, 0.34]], 0.05, 0.015); c.ball(TOC, s * 0.13, 0.76, 0.76, 0.02, 0.026, 0.02, 0); }
  c.rope(col, [[0, 0.7, -0.5], [0, 0.36, -0.6]], 0.025); if (rider) c.at(0, 0.7, -0.02, 0, 0.85, () => rider(c));
}
export function flag(c: Clay, h = 2.4, col = SON, star = false, w = 0.9) {
  c.bar('#d8c9a8', [0, 0, 0], [0, h, 0], 0.03); c.ball(VANG, 0, h + 0.03, 0, 0.05, 0.05, 0.05, 0);
  c.sheet(col, 7, 1, (u, v) => [0.03 + u * w, h - 0.04 - v * w * 0.66, sin(u * 6) * 0.06 * u], true);
  if (star) for (const z of [1, -1]) star5(c, VANG, 0.03 + w * 0.5, h - 0.04 - w * 0.33, w * 0.2, z * 0.012, (u) => sin(((u - 0.03) / w) * 6) * 0.06 * ((u - 0.03) / w));
}
export function star5(c: Clay, col: string, x: number, y: number, r: number, dz = 0, bend: (x: number) => number = () => 0) {
  const p = (i: number): V3 => { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.4 : r, px = x + cos(a) * q; return [px, y + sin(a) * q, bend(px) + dz]; }, m: V3 = [x, y, bend(x) + dz];
  for (let i = 0; i < 10; i++) c.tri(col, m, p(i), p(i + 1), true);
}
/** Trống đồng: tang phình, thân thắt, chân choãi, mặt có ngôi sao. */
export function drum(c: Clay, r = 0.9, col = '#a07a3a') {
  const g = '#8a6a34'; c.cyl(col, r * 0.72, r * 0.98, r * 0.42, 0, 0, 0, 20); c.cyl(g, r * 0.74, r * 0.72, r * 0.42, 0, r * 0.42, 0, 20); c.cyl(col, r * 1.08, r * 0.76, r * 0.24, 0, r * 0.84, 0, 20); c.cyl(col, r, r * 1.08, r * 0.16, 0, r * 1.08, 0, 20);
  const y = r * 1.24; for (const [k, q] of [[0.98, '#c49a4e'], [0.78, g], [0.72, '#c49a4e'], [0.5, g], [0.45, '#c49a4e']] as const) c.cyl(q, r * k, r * k, 0.012, 0, y + (1 - k) * 0.03, 0, 24);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = 0.11; c.tri('#e6c069', [cos(a) * r * 0.42, y + 0.04, sin(a) * r * 0.42], [cos(a - b * 1.6) * r * 0.14, y + 0.04, sin(a - b * 1.6) * r * 0.14], [cos(a + b * 1.6) * r * 0.14, y + 0.04, sin(a + b * 1.6) * r * 0.14], true); }
  c.cyl('#e6c069', r * 0.15, r * 0.15, 0.02, 0, y + 0.025, 0, 14); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.ball('#5f4a26', cos(a) * r * 0.62, y + 0.03, sin(a) * r * 0.62, 0.07 * r, 0.015, 0.035 * r, 0); } // chim Lạc cách điệu
  for (const s of [-1, 1]) c.ring(g, r * 0.16, r * 0.035, s * r * 0.86, r * 0.82, 0, 0, 0);
}
export function skinDrum(c: Clay, r = 0.45) { for (const s of [-1, 1]) c.bar(GO, [s * r * 1.1, 0, -r * 0.5], [s * r * 1.1, r * 1.9, 0], 0.05); c.at(0, r * 1.25, -r * 0.7, 0, 1, () => { c.cyl(SON, r * 0.9, r * 0.9, r * 1.4, 0, 0, 0, 14); c.cyl('#f7e3b4', r * 0.86, r * 0.86, 0.03, 0, r * 1.4, 0, 14); }, PI / 2); }

export function dragonHead(c: Clay, col = VANG) {
  c.ball(col, 0, 0, 0, 0.3, 0.27, 0.36); c.ball(col, 0, -0.04, 0.36, 0.2, 0.15, 0.24); c.box('#8c2f2a', 0.24, 0.04, 0.2, 0, -0.2, 0.36);
  for (const s of [-1, 1]) { c.rope('#fbf4e0', [[s * 0.13, 0.22, -0.02], [s * 0.26, 0.48, -0.2], [s * 0.2, 0.62, -0.4]], 0.05, 0.015); c.ball('#fff', s * 0.16, 0.14, 0.22, 0.075, 0.075, 0.075, 1); c.ball(TOC, s * 0.175, 0.15, 0.28, 0.035, 0.04, 0.03, 0); c.rope(SON, [[s * 0.15, -0.05, 0.52], [s * 0.36, 0.1, 0.62], [s * 0.5, 0.0, 0.42]], 0.025, 0.008); }
  for (let i = 0; i < 6; i++) { const a = PI * 0.15 + (i / 5) * PI * 0.7; c.cone(SON, 0.09, 0.34, cos(a) * 0.24, sin(a) * 0.18, -0.24, 4, -1.9, 0); }
}
export function dragonLink(c: Clay, col = VANG) { c.ball(col, 0, 0, 0, 0.23, 0.23, 0.28); c.cone(SON, 0.07, 0.2, 0, 0.18, 0, 4, -0.4); c.ball('#fbe3a0', 0, -0.09, 0, 0.17, 0.16, 0.24, 1); }
export function turtle(c: Clay, s = 1, sword = false) {
  c.at(0, 0, 0, 0, s, () => {
    const r = nungThu('rua', { cao: 0.84, viec: 'di', mieng: sword ? 0.3 : 0 }); if (r) { c.nap(r); if (sword) { c.box('#e6eef0', 0.07, 0.03, 1.15, 0.42, 0.56, 0.98, PI / 2); c.box(VANG, 0.05, 0.06, 0.26, -0.18, 0.55, 0.98); c.bar(GO, [-0.2, 0.57, 0.98], [-0.42, 0.57, 0.98], 0.035); } return; }
    c.ball('#6f8f4a', 0, 0.2, 0, 0.62, 0.36, 0.76); c.ball('#5a7a3f', 0, 0.3, 0, 0.46, 0.33, 0.58); c.cyl('#c9b47a', 0.6, 0.56, 0.12, 0, 0.06, 0, 14);
    c.bar('#9aa860', [0, 0.16, 0.66], [0, 0.44, 1.02], 0.13, 0.11); c.ball('#9aa860', 0, 0.5, 1.08, 0.17, 0.15, 0.2); for (const x of [-1, 1]) { c.ball(TOC, x * 0.13, 0.55, 1.16, 0.028, 0.034, 0.028, 0); for (const z of [0.42, -0.46]) c.ball('#9aa860', x * 0.6, 0.06, z, 0.24, 0.07, 0.16); }
    if (sword) { c.box('#e6eef0', 0.07, 0.03, 1.15, 0.42, 0.42, 1.26, PI / 2); c.box(VANG, 0.05, 0.06, 0.26, -0.18, 0.4, 1.26); c.bar(GO, [-0.2, 0.43, 1.26], [-0.42, 0.43, 1.26], 0.035); }
  });
}
export function crane(c: Clay, flap = 0) { const r = nungThu('chim', { cao: 0.7, viec: 'bay', pha: flap > 0.1 ? 0.05 : 0.62 }); if (r) { c.at(0, -0.42, 0, 0, 1, () => c.nap(r)); return; } c.ball('#fffaf0', 0, 0, 0, 0.12, 0.1, 0.26); c.rope('#fffaf0', [[0, 0.02, 0.22], [0, 0.12, 0.42], [0, 0.1, 0.56]], 0.04, 0.03); c.cone('#e8912b', 0.025, 0.16, 0, 0.02, 0.64, 4, PI / 2); c.ball(SON, 0, 0.14, 0.55, 0.035, 0.03, 0.04, 0); for (const s of [-1, 1]) c.sheet('#fffaf0', 3, 1, (u, v) => [s * u * 0.62, sin(u * PI * 0.5) * flap, (v - 0.5) * 0.26 * (1 - u * 0.6)], true); c.bar('#6b5a4a', [0, -0.03, -0.2], [0, -0.05, -0.55], 0.015); }

/** Tường thành thẳng dài `l` theo trục x. */
export function wall(c: Clay, l: number, h = 0.7, t = 0.3, col = '#b08a68', teeth = true) { c.box(col, l, h, t); if (teeth) for (let x = -l / 2 + 0.12; x < l / 2; x += 0.26) c.box(col, 0.14, 0.13, t, x, h); }
export function gate(c: Clay, w = 1.6, h = 1.1, col = '#a9694a') { for (const s of [-1, 1]) c.box(col, w * 0.34, h, 0.62, s * w * 0.33); c.box(col, w, h * 0.32, 0.62, 0, h * 0.68); c.box('#3a2418', w * 0.32, h * 0.68, 0.36, 0, 0, -0.04); c.at(0, h, 0, 0, 0.5, () => hall(c, w * 1.5, 1.1, { cao: 0.5 })); }

export function bike(c: Clay, load = false, col = '#2f5f86') {
  for (const z of [-0.42, 0.42]) { c.ring('#2b2522', 0.27, 0.035, 0, 0.29, z, 0, PI / 2); for (let i = 0; i < 4; i++) { const a = (i * PI) / 4; c.bar('#aab3b5', [0, 0.29 + sin(a) * 0.25, z + cos(a) * 0.25], [0, 0.29 - sin(a) * 0.25, z - cos(a) * 0.25], 0.008, 0.008, 3); } }
  const L: [V3, V3][] = [[[0, 0.29, -0.42], [0, 0.29, -0.04]], [[0, 0.29, -0.04], [0, 0.7, 0.3]], [[0, 0.7, 0.3], [0, 0.66, -0.18]], [[0, 0.66, -0.18], [0, 0.29, -0.04]], [[0, 0.66, -0.18], [0, 0.29, -0.42]], [[0, 0.86, 0.28], [0, 0.29, 0.42]]]; for (const [a, b] of L) c.bar(col, a, b, 0.024);
  c.bar('#2b2522', [-0.2, 0.88, 0.24], [0.2, 0.88, 0.24], 0.02); c.box('#2b2522', 0.12, 0.05, 0.2, 0, 0.7, -0.2);
  if (load) { for (const s of [-1, 1]) { c.ball('#c9b083', s * 0.22, 0.52, -0.08, 0.17, 0.26, 0.4); c.ball('#b99f70', s * 0.2, 0.86, -0.14, 0.15, 0.2, 0.34); } c.ball('#7f8a4e', 0, 1.02, -0.14, 0.22, 0.14, 0.36); c.bar(TRE, [0.02, 0.88, 0.24], [0.52, 0.94, 0.1], 0.018); }
}
export function cannon(c: Clay) { for (const s of [-1, 1]) { c.ring('#3a3a34', 0.32, 0.07, s * 0.36, 0.34, 0, 0, PI / 2); c.ball('#4b5638', s * 0.36, 0.34, 0, 0.06, 0.2, 0.2); } c.bar('#4b5638', [-0.36, 0.34, 0], [0.36, 0.34, 0], 0.06); c.bar('#56633f', [0, 0.5, -0.3], [0, 0.86, 1.5], 0.09, 0.06, 8); c.box('#5f6d46', 0.9, 0.56, 0.05, 0, 0.4, 0.2, 0, -0.2); for (const s of [-1, 1]) c.bar('#4b5638', [s * 0.12, 0.3, -0.1], [s * 0.36, 0.08, -1.2], 0.05); }
export function tank(c: Clay, no = 843) {
  const g = '#5a6b3e', d = '#3e4a2c'; for (const s of [-1, 1]) { c.box('#33372a', 0.28, 0.3, 2.0, s * 0.52, 0.02, 0); for (let i = 0; i < 5; i++) c.at(s * 0.67, 0.18, -0.72 + i * 0.36, 0, 1, () => c.cyl('#6d7550', 0.13, 0.13, 0.03, 0, 0, 0, 10), 0, PI / 2); c.box(g, 0.32, 0.05, 2.06, s * 0.52, 0.33, 0); }
  c.box(g, 0.86, 0.3, 1.8, 0, 0.2, 0); c.box(g, 0.86, 0.24, 0.3, 0, 0.24, 0.92, 0, -0.6); c.cyl(g, 0.34, 0.48, 0.28, 0, 0.5, -0.08, 12); c.ball(g, 0, 0.76, -0.08, 0.32, 0.12, 0.32); c.bar(d, [0, 0.66, 0.24], [0, 0.72, 1.5], 0.055, 0.045, 8);
  c.cyl(d, 0.12, 0.12, 0.06, 0.12, 0.84, -0.16, 10); star5(c, VANG, 0.0, 0.66, 0.1, 0.415); if (no) for (const s of [-1, 1]) c.box('#fffaf0', 0.02, 0.1, 0.3, s * 0.42, 0.62, -0.1, 0, 0, s * 0.45);
}
export function tv(c: Clay, s = 1) { c.box('#5b3a24', 0.8 * s, 0.4 * s, 0.4 * s); c.box('#4a2e1c', 0.72 * s, 0.52 * s, 0.42 * s, 0, 0.4 * s); c.box('#d8f4ff', 0.5 * s, 0.38 * s, 0.03, -0.06 * s, 0.47 * s, 0.21 * s); for (const y of [0.56, 0.7]) c.ball('#e8d9a8', 0.28 * s, y * s, 0.22 * s, 0.03 * s, 0.03 * s, 0.02 * s, 0); for (const k of [-1, 1]) c.bar('#aab3b5', [0, 0.92 * s, 0], [k * 0.26 * s, 1.36 * s, 0], 0.012); }
export function tower(c: Clay, w: number, h: number, col = '#8fb6c9') { c.box(col, w, h, w * 0.9); for (let y = 0.16; y < h - 0.1; y += 0.24) for (const [x, z, a, b] of [[0, w * 0.45, w * 0.8, 0.02], [0, -w * 0.45, w * 0.8, 0.02], [w * 0.5, 0, 0.02, w * 0.7], [-w * 0.5, 0, 0.02, w * 0.7]]) c.box('#d8ecf0', a, 0.09, b, x, y, z); c.box('#6d8b99', w * 0.6, 0.12, w * 0.5, 0, h); }
export function cake(c: Clay, s = 0.5) { c.box('#3d7a3e', s, s * 0.36, s); c.box('#4f8f47', s * 0.96, 0.012, s * 0.96, 0, s * 0.36); for (const o of [-0.17, 0.17]) { c.box('#f0dfa0', s * 0.05, s * 0.375, s * 1.02, s * o, -0.001); c.box('#f0dfa0', s * 1.02, s * 0.375, s * 0.05, 0, -0.001, s * o); } }
export function fire(c: Clay, s = 0.3) { for (const [x, z, k, col] of [[0, 0, 1, '#ff9d2e'], [0.4, 0.2, 0.7, '#ffc23f'], [-0.36, 0.24, 0.76, '#f3702a'], [0.06, -0.36, 0.66, '#ffd873']] as const) c.cone(col, s * 0.42 * k, s * 1.9 * k, x * s, 0, z * s, 5); }
export function table(c: Clay, w = 0.9, d = 0.4, h = 0.36, col = '#a9713d') { c.box(col, w, 0.05, d, 0, h); for (const x of [-1, 1]) for (const z of [-1, 1]) c.box(GO, 0.05, h, 0.05, x * w * 0.44, 0, z * d * 0.4); }
export function melon(c: Clay, x: number, y: number, z: number, r: number) { c.ball('#4f9a45', x, y, z, r * 1.12, r, r, 2); for (let i = 0; i < 7; i++) { const a = (i / 7) * PI; c.at(x, y, z, a, r, () => c.ring('#23582f', 1.0, 0.055, 0, 0, 0, 0, 0)); } c.bar('#7a9a4a', [x, y + r * 0.9, z], [x + r * 0.2, y + r * 1.3, z], r * 0.09); }
export function slice(c: Clay, r = 0.2) { const f = (k: number, col: string, z: number) => { for (let i = 0; i < 10; i++) { const a = PI + (i / 10) * PI, b = PI + ((i + 1) / 10) * PI; c.tri(col, [0, 0, z], [cos(a) * r * k, sin(a) * r * k, z], [cos(b) * r * k, sin(b) * r * k, z], true); } }; for (const z of [-0.02, 0.02]) { f(1, '#3f8a3c', z); f(0.92, '#f7f3d8', z * 1.1); f(0.84, '#e8473f', z * 1.2); for (let i = 0; i < 5; i++) c.ball(TOC, (i - 2) * r * 0.27, -r * (0.3 + (i % 2) * 0.2), z * 1.3, r * 0.05, r * 0.08, r * 0.03, 0); } }
export function kite(c: Clay, x: number, y: number, z: number, r: number, col = '#e8573f', col2 = '#f6c343') {
  c.sheet((u) => (abs(u - 0.5) < 0.2 ? col2 : col), 12, 3, (u, v) => { const a = (u - 0.5) * 2, w = 1 - abs(a) ** 2.2; return [x + a * r * 1.9, y + (v - 0.5) * r * w + abs(a) ** 2 * r * 0.35, z + abs(a) * r * 0.2]; }, true);
  c.bar(TRE, [x, y - r * 0.6, z], [x, y + r * 0.6, z], r * 0.04); c.sheet(col, 5, 1, (u, v) => [x + sin(u * 7) * r * 0.16 + (v - 0.5) * r * 0.16, y - r * 0.5 - u * r * 1.5, z], true);
}
/** Mây tròn mềm, không viền mực. */
export function cloud(c: Clay, s = 1, col = '#fffdf6') { c.soft(() => { for (const [x, y, r] of [[-0.7, 0, 0.42], [-0.2, 0.14, 0.56], [0.36, 0.08, 0.5], [0.84, -0.02, 0.34]]) c.ball(col, x * s, y * s, 0, r * s, r * s * 0.72, r * s * 0.6, 2); }); }
export function rock(c: Clay, s = 0.4, col = '#a9a294') { c.ball(col, 0, s * 0.3, 0, s, s * 0.62, s * 0.8, 0); c.ball(col, s * 0.7, s * 0.14, s * 0.3, s * 0.5, s * 0.34, s * 0.44, 0); }
export function pine(c: Clay, h = 2) { c.cyl('#6f5038', h * 0.03, h * 0.045, h * 0.4, 0, 0, 0, 6); for (let i = 0; i < 4; i++) c.cone(i % 2 ? '#3a7350' : '#2f6446', h * (0.24 - i * 0.045), h * 0.34, 0, h * (0.22 + i * 0.17), 0, 9); }
export function banana(c: Clay, h = 1.6) { c.cyl('#a9b86a', h * 0.05, h * 0.07, h * 0.5, 0, 0, 0, 8); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = h * 0.4; c.sheet(i % 2 ? '#7fb552' : '#5f9d45', 4, 1, (u, v) => [cos(a) * r * u - sin(a) * (v - 0.5) * h * 0.2 * sin(0.4 + u * 2.4), h * 0.5 + sin(u * 2.1) * h * 0.36 - u * u * h * 0.1, sin(a) * r * u + cos(a) * (v - 0.5) * h * 0.2 * sin(0.4 + u * 2.4)], true); } }
