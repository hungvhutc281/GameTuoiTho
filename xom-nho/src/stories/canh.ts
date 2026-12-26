// Phông cảnh dùng chung cho các trang chuyện. Diễn viên đứng quanh gốc tọa độ, máy quay ở phía +z.
import { CANH_MOI } from './canh-moi.ts';
import type { Clay, V3 } from './clay.ts';
import type { Kit } from './kit.ts';
import * as M from './models.ts';
import { GO, RA, SON, TRE, VANG, person, type Who } from './models.ts';

const { PI, sin, cos, abs, max, min, hypot } = Math, TAU = PI * 2;
const CO = '#93b85a', DAT = '#d3a068', CAT = '#eed69c', GACH = '#cf7f60', DA = '#c6bdab';
export const ring = (n: number, r0: number, r1: number, a0: number, a1: number, fn: (x: number, z: number, i: number, q: number) => void) => { let s = 7 + n; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n; i++) { const a = a0 + ((i + 0.5) / n) * (a1 - a0) + (rnd() - 0.5) * 0.2, r = r0 + rnd() * (r1 - r0); fn(sin(a) * r, -cos(a) * r, i, rnd()); } };
/** Rặng núi xa mờ ở chân trời. */
export const xa = (k: Kit, col = '#7fae95', h = 3, z = -13) => { k.clay.soft(() => { for (let i = 0; i < 9; i++) k.put(-14 + i * 3.6, z - (i % 3) * 1.4, 0, 1, (c) => c.ball(col, 0, 0, 0, 2.8, h * (0.6 + ((i * 37) % 10) / 16), 1.4, 1), -0.1); }); };
export const karsts = (k: Kit, z = -10, n = 7, col = '#8fa898') => { for (let i = 0; i < n; i++) k.put(-9.6 + i * (19 / n) + sin(i * 9), z - (i % 3) * 1.3, i, 1, (c) => M.karst(c, 1.1 + (i % 2) * 0.4, 2.4 + ((i * 7) % 5) * 0.5, col), -0.15); };
export const may = (k: Kit, n = 4, y = 4.3) => { for (let i = 0; i < n; i++) k.move(-6 + i * (12 / n) + sin(i * 5), -11, 0, 1 + (i % 2) * 0.4, (c) => M.cloud(c, 1), (o, t) => { o.position.x += sin(t * 0.1 + i) * 0.0012; }, y + sin(i * 4) * 0.7); };
export const bui = (k: Kit, n = 16, r0 = 2.4, r1 = 7) => k.clay.soft(() => ring(n, r0, r1, -1.7, 1.7, (x, z, i) => k.put(x, z, i, 1, (c) => { c.cone('#7fab4c', 0.09, 0.24, 0, 0, 0, 4); c.cone('#a3c863', 0.07, 0.2, 0.09, 0, 0.04, 4); })));
export const cay = (k: Kit, n: number, r0: number, r1: number, h = 1.9, a0 = -1.25, a1 = 1.25) => ring(n, r0, r1, a0, a1, (x, z, i, q) => k.put(x, z, q * 6, 0.85 + q * 0.4, (c) => M.tree(c, h, i % 2 ? RA : '#5d9a50', i)));
export const tuong = (c: Clay, w: number, h: number, col: string, z: number, soc = '') => { c.box(col, w, h, 0.1, 0, 0, z); if (soc) for (let x = -w / 2 + 0.2; x < w / 2; x += 0.4) c.box(soc, 0.035, h, 0.02, x, 0, z + 0.06); };
export const phong = (k: Kit, san: string, vach: string, soc: string, w = 6.4, h = 2.7) => { k.indoor = true; k.land(san); k.put(0, 0, 0, 1, (c) => { tuong(c, w, h, vach, -1.9, soc); for (const s of [-1, 1]) c.at(s * (w / 2 + 0.75), 0, -0.9, -s * 1.05, 1, () => tuong(c, 2.6, h, vach, 0, soc)); for (const s of [-1, 1]) { c.cyl(GO, 0.07, 0.08, h, s * 1.75, 0, -1.72, 10); c.cyl(GO, 0.07, 0.08, h, s * (w / 2), 0, -1.8, 10); } c.box(GO, w + 0.3, 0.12, 0.14, 0, h - 0.1, -1.8); }); };
export const cuaSo = (c: Clay, x: number, y: number, col = '#bfe6ee') => { c.box(GO, 0.78, 0.72, 0.05, x, y - 0.04, -1.84); c.box(col, 0.66, 0.6, 0.06, x, y + 0.02, -1.83); for (const d of [-0.16, 0, 0.16]) c.box(GO, 0.025, 0.6, 0.07, x + d, y + 0.02, -1.82); };
const troi = (k: Kit) => (k.night ? '#ffd873' : '#c9ecf0');
export const san = (k: Kit, col: string | ((x: number, z: number) => string)) => k.land(col);
export const co = (k: Kit, x: number, z: number, col = SON, star = false, h = 2.3, w = 0.8) => k.move(x, z, 0, 1, (c) => M.flag(c, h, col, star, w), (o, t) => { o.rotation.y = sin(t * 1.3 + x) * 0.14; });
export const nguoi = (k: Kit, pts: [number, number][], ry: number, who: (i: number) => Who, s = 0.85) => pts.forEach(([x, z], i) => k.put(x, z, ry + sin(i * 7) * 0.2, s, (c) => person(c, who(i))));

export const CANH: Record<string, (k: Kit) => void> = {
  lang(k) {
    san(k, (x, z) => (abs(x + sin(z * 0.8) * 0.5) < 1.5 && z < 0.4 || hypot(x, z * 1.3) < 2.3 ? DAT : CO)); xa(k); may(k); bui(k);
    k.put(-2.9, -2.7, 0.45, 1.25, (c) => M.house(c, 1.9, { la: true, den: k.night })); k.put(2.8, -3.2, -0.4, 1.2, (c) => M.house(c, 1.9, { la: true, den: k.night })); k.put(0.6, -6, 0, 1.2, (c) => M.house(c, 1.7, { la: true, den: k.night }));
    k.put(-4.4, -4.6, 0, 1.3, (c) => M.bamboo(c, 2.8, 10)); k.put(4.9, -5, 0, 1.3, (c) => M.bamboo(c, 2.8, 10)); k.put(3.4, -1.2, 0.5, 1, (c) => M.banana(c, 1.7)); k.put(-3.6, -0.9, 0, 1, (c) => { c.cone('#e3b94f', 0.62, 1.3, 0, 0, 0, 14); c.bar(GO, [0, 1.1, 0], [0, 1.6, 0], 0.03); }); cay(k, 5, 7, 9);
  },
  dinh(k) {
    san(k, (x, z) => (abs(x) < 3.4 && z < 2.4 && z > -4.6 ? ((Math.floor(x * 1.6) + Math.floor(z * 1.6)) % 2 ? GACH : '#c87455') : CO)); xa(k); may(k);
    k.put(0, -4.1, 0, 1.5, (c) => M.hall(c, 3.1, 1.8)); k.put(-3.9, -2.6, 0, 1, (c) => M.banyan(c, 3.6)); k.put(4, -3, 0, 1, (c) => M.palm(c, 3)); k.put(4.7, -4.6, 0, 1, (c) => M.palm(c, 2.6, -0.2)); for (const x of [-2.6, 2.6]) k.put(x, -2.3, 0, 1, (c) => { c.cyl(DA, 0.16, 0.2, 0.5, 0, 0, 0, 10); c.cyl('#8a7a5a', 0.24, 0.18, 0.24, 0, 0.5, 0, 12); c.ball(RA, 0, 0.9, 0, 0.26); }); cay(k, 6, 8, 10);
  },
  nha(k) {
    phong(k, '#c08a5a', '#d6b178', '#b98f58');
    k.put(0, 0, 0, 1, (c) => { cuaSo(c, 0.95, 1.05, troi(k)); c.box('#8a5a34', 1.3, 0.07, 0.4, -1.0, 1.2, -1.68); c.box('#8a5a34', 0.05, 0.3, 0.05, -1.55, 0.9, -1.75); c.cyl('#2f6fa8', 0.08, 0.06, 0.18, -1.35, 1.27, -1.66, 12); c.cyl('#c9973f', 0.09, 0.11, 0.12, -1.0, 1.27, -1.66, 12); c.bar(SON, [-1.0, 1.39, -1.66], [-1.0, 1.56, -1.66], 0.008); c.box('#c0301f', 0.34, 0.44, 0.02, -0.98, 1.72, -1.83); c.cyl('#8a5a3a', 0.24, 0.17, 0.4, 2.3, 0, -1.3, 14); c.cyl('#a9714a', 0.18, 0.13, 0.3, 1.86, 0, -1.4, 14); c.cyl('#e8c98a', 0.5, 0.5, 0.02, 0, 0, 0.1, 20); });
  },
  cung(k) {
    k.indoor = true; san(k, (x, z) => (abs(x) < 0.8 ? '#b63a2a' : (Math.floor(x * 1.4) + Math.floor(z * 1.4)) % 2 ? '#9a5a3c' : '#a8674a'));
    k.put(0, 0, 0, 1, (c) => {
      tuong(c, 9, 3.4, '#7a2a1e', -3.1); for (const s of [-1, 1]) for (const [x, z] of [[1.55, -1.7], [2.9, -1.1], [2.2, -2.7]]) { c.cyl(SON, 0.14, 0.15, 3.3, s * x, 0, z, 16); c.cyl(DA, 0.22, 0.24, 0.12, s * x, 0, z, 16); c.cyl(VANG, 0.155, 0.155, 0.09, s * x, 2.6, z, 16); }
      c.box('#c9a24a', 2.5, 0.14, 1.2, 0, 0, -2.3); c.box('#b63a2a', 2.2, 0.12, 1.0, 0, 0.14, -2.35); c.box(VANG, 0.9, 0.12, 0.5, 0, 0.56, -2.45); c.box(SON, 0.84, 0.3, 0.44, 0, 0.26, -2.45); c.box(VANG, 0.98, 0.95, 0.09, 0, 0.6, -2.74); c.box(SON, 0.8, 0.76, 0.1, 0, 0.68, -2.72); for (const s of [-1, 1]) { c.box(VANG, 0.09, 0.24, 0.44, s * 0.43, 0.66, -2.46); c.ball(VANG, s * 0.43, 0.94, -2.26, 0.07); }
      c.cyl(VANG, 0.56, 0.56, 0.04, 0, 2.2, -3.02, 26, ); c.at(0, 2.3, -3.0, 0, 1, () => { c.ball('#ffdf7a', 0, 0, 0, 0.5, 0.5, 0.05, 2); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.bar(VANG, [cos(a) * 0.55, sin(a) * 0.55, 0], [cos(a) * 0.8, sin(a) * 0.8, 0], 0.03, 0.006); } });
      for (const s of [-1, 1]) { c.sheet('#d9a441', 5, 3, (u, v): V3 => [s * (1.0 + u * 0.5 + v * 0.15 * (1 - u)), 3.1 - v * 1.5, -2.95 + sin(u * 9) * 0.05], true); }
    });
    for (const s of [-1, 1]) { k.put(s * 1.55, -1.6, 0, 1, (c) => { c.bar(GO, [0, 2.3, 0.1], [0, 2.3, 0.32], 0.02); c.cyl('#ff9d3e', 0.12, 0.12, 0.26, 0, 1.92, 0.32, 10); c.cyl(VANG, 0.09, 0.13, 0.05, 0, 2.18, 0.32, 10); }); k.glow(s * 1.55, 2.05, -1.2, 0.3, '#ffc06a', 5); }
  },
  nui(k) {
    k.land((_x, _z, h) => (h > 0.25 ? '#8fa05e' : '#a9b46a'), (x, z) => (z < -2.2 ? min(2.6, (-z - 2.2) * 0.34) + sin(x * 1.3) * 0.12 : 0)); xa(k, '#7a9f9a', 5); may(k, 5, 4.6);
    for (const [x, z, r, h] of [[-4.6, -5, 1.3, 3.2], [4.4, -5.6, 1.4, 3.6], [0.8, -8, 1.7, 4]]) k.put(x, z, x, 1, (c) => M.karst(c, r, h)); for (const [x, z, h] of [[-3, -2.4, 2.2], [2.9, -2.2, 2.4], [-1.5, -3.8, 2], [4.2, -2.9, 2.2], [1.6, -4.4, 1.8]]) k.put(x, z, 0, 1, (c) => M.pine(c, h)); for (const [x, z, s] of [[-2.2, -0.9, 0.4], [2.5, -0.7, 0.34], [3.4, 0.6, 0.3]]) k.put(x, z, x, 1, (c) => M.rock(c, s)); bui(k, 14);
  },
  dinhnui(k) {
    k.land((x, z, h) => (h < -0.3 ? '#9aa88a' : hypot(x, z) < 2.6 ? '#b9b48e' : '#96a672'), (x, z) => { const r = hypot(x * 0.85, z + 0.2); return r < 3 ? 0 : max(-6, -(r - 3) * 1.6); }); xa(k, '#93b0b4', 4); karsts(k, -9, 7, '#8ea7a2');
    for (let i = 0; i < 9; i++) k.move(-7 + i * 1.8, -5 - (i % 3), 0, 1.3, (c) => M.cloud(c, 1.1), (o, t) => { o.position.y = -0.7 + (i % 3) * 0.24 + sin(t * 0.5 + i) * 0.08; }, -0.6); k.put(-2.4, -1.2, 0, 1, (c) => M.pine(c, 2.4)); k.put(2.4, -1, 0, 1, (c) => M.rock(c, 0.5)); k.put(1.6, -1.8, 0, 1, (c) => M.pine(c, 1.8));
  },
  rung(k) {
    san(k, (x, z) => (abs(x + sin(z) * 0.4) < 0.9 ? '#a98a58' : '#7fa355')); xa(k, '#5f8f6c', 3.4, -11);
    ring(20, 2.8, 8, -1.5, 1.5, (x, z, i, q) => k.put(x, z, q * 6, 1, (c) => { c.cyl('#6f5038', 0.12, 0.2, 2.6 + q, 0, 0, 0, 8); c.ball(i % 2 ? '#3f7f45' : '#4f9150', 0, 2.9 + q * 0.7, 0, 1.1, 0.8, 1.0, 1); c.ball('#5fa257', 0.5, 2.5 + q * 0.6, 0.3, 0.7, 0.5, 0.6, 1); })); k.clay.soft(() => ring(22, 1.9, 5, -1.7, 1.7, (x, z, i) => k.put(x, z, i, 1, (c) => { for (let j = 0; j < 5; j++) c.cone('#5d9a4a', 0.05, 0.42, cos(j * 1.25) * 0.1, 0, sin(j * 1.25) * 0.1, 4, sin(j * 1.25) * 0.5, -cos(j * 1.25) * 0.5); }))); k.put(-2, -0.9, 1, 1, (c) => M.rock(c, 0.32));
  },
  bien(k) {
    const m = k.land((_x, z, h) => (h < -0.1 ? '#d9c48a' : z > 2.4 ? CO : CAT), (x, z) => { const d = z + 1.5 + sin(x * 0.7) * 0.3; return d < 0 ? max(-0.7, d * 0.35) : 0; }, '#3fa7c0'); void m; may(k, 5, 4); karsts(k, -14, 5, '#8fb3ad'); k.put(-3.2, -0.6, 0, 1, (c) => M.palm(c, 3, 0.5)); k.put(3.5, -0.8, 0, 1, (c) => M.palm(c, 2.5, -0.4)); k.put(2.4, -1.1, 0, 1, (c) => M.rock(c, 0.36));
    for (let i = 0; i < 4; i++) k.move(0, -2.1 - i * 1.1, 0, 1, (c) => c.soft(() => c.rope('#f2fbf6', Array.from({ length: 15 }, (_, j): V3 => [-7 + j, 0, sin(j * 1.3 + i) * 0.14]), 0.028)), (o, t) => { o.position.z = -2.2 - i * 1.1 + sin(t * 0.8 + i) * 0.24; }, -0.07);
  },
  dao(k) {
    k.land((x, z, h) => (h < -0.08 ? '#e3cf94' : hypot(x, z + 1) < 1.9 && z < -0.6 ? CO : CAT), (x, z) => { const r = hypot(x * 0.72, z + 0.3); return r > 2.6 ? max(-0.8, -(r - 2.6) * 0.5) : 0; }, '#3fa7c0'); may(k, 5, 4); k.put(-1.9, -1.3, 0, 1, (c) => M.palm(c, 2.8, 0.4)); k.put(2, -1.5, 0, 1, (c) => M.palm(c, 2.3, -0.3)); k.put(2.7, -0.5, 0, 1, (c) => M.rock(c, 0.5)); k.put(-2.8, -0.2, 0, 1, (c) => M.rock(c, 0.36));
  },
  song(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#b99a62' : z < -4 ? '#86ad58' : CO), (x, z) => { const d = abs(z + 3 + sin(x * 0.5) * 0.4); return d < 1.5 ? -0.5 : d < 2 ? -0.5 * (1 - (d - 1.5) / 0.5) : 0; }, '#57adb9'); xa(k); may(k); for (const [x, z] of [[-4.6, -5.8], [-1.6, -6.4], [2.4, -6], [5, -5.6]]) k.put(x, z, x, 1.3, (c) => M.bamboo(c, 2.6, 9)); bui(k, 12, 2.6, 4); k.put(-3.3, -0.6, 0, 1, (c) => M.tree(c, 2.4)); k.put(3.2, -0.8, 0, 1, (c) => M.rock(c, 0.3));
    k.clay.soft(() => { for (let i = 0; i < 12; i++) k.put(-5 + i * 0.9, -1.35 + sin(i * 5) * 0.12, 0, 1, (c) => { c.bar('#7f9f4a', [0, 0, 0], [0.06, 0.7, 0], 0.012); c.ball('#fbf4e0', 0.07, 0.78, 0, 0.03, 0.12, 0.03); }); });
  },
  thuyen(k) {
    k.land('#8a9a6a', (x, z) => (z < -9 ? 0.1 : -0.8 + 0 * x), '#4c9fb4'); karsts(k, -11, 8); may(k, 4, 4.4); for (let i = 0; i < 9; i++) k.move(-5 + ((i * 3.7) % 10), -3.4 + (i % 4) * 1.3, 0, 1, (c) => c.soft(() => c.rope('#cdeef0', [[-0.5, 0, 0], [-0.15, 0, 0.05], [0.2, 0, 0], [0.55, 0, 0.04]], 0.014)), (o, t) => { o.position.x += sin(t * 0.7 + i) * 0.0016; }, -0.07);
  },
  dong(k) {
    san(k, (x, z) => (abs(x) < 0.75 || abs(z + 0.2) < 0.75 ? '#c79b62' : '#8fae4e')); xa(k); may(k, 5); for (const sx of [-1, 1]) for (const [z, col] of [[-2.1, '#e0c24e'], [-4.3, '#a9c95b'], [-6.6, '#dcbf52']] as const) for (const x of [1.95, 4.4]) k.clay.soft(() => k.put(sx * x, z, 0, 1, (c) => M.rice(c, 2.2, 1.9, col)));
    k.put(-5, -8.6, 0, 1.5, (c) => M.bamboo(c, 2.6, 9)); k.put(4.6, -9, 0, 1.5, (c) => M.bamboo(c, 2.6, 9)); k.put(1.5, -9.4, 0, 1.2, (c) => M.house(c, 1.8, { la: true })); k.put(3.4, -0.9, 0, 1, (c) => M.palm(c, 2.6));
  },
  san(k) {
    san(k, (x, z) => (hypot(x * 0.8, z) < 3 ? DAT : CO)); xa(k); may(k); k.put(0, -3.1, 0, 1.75, (c) => M.house(c, 2.1, { la: true, den: k.night })); for (const x of [-2.9, 3]) k.put(x, -2, 0, 1, (c) => M.palm(c, 3.2, 0.1)); k.put(-2.4, -1.4, 0, 1, (c) => { c.cyl('#8a5a3a', 0.3, 0.22, 0.52, 0, 0, 0, 14); c.cyl('#6d4630', 0.32, 0.32, 0.05, 0, 0.5, 0, 14); }); k.put(3.3, -0.4, 0, 1, (c) => M.banana(c, 1.8)); k.put(-4.4, -3.4, 0, 1.2, (c) => M.bamboo(c, 2.6)); bui(k, 10, 3.4, 5);
  },
  thanh(k) {
    san(k, (x, z) => (abs(x) < 1.3 ? '#dcb27c' : z < -2.6 ? CO : DAT)); xa(k); may(k); k.put(0, -4, 0, 1.6, (c) => { M.gate(c, 1.9, 1.35, '#b0755a'); for (const s of [-1, 1]) c.at(s * 3.2, 0, 0, 0, 1, () => M.wall(c, 4.6, 1.15, 0.5, '#b98563')); }); co(k, -2.6, -2.7); co(k, 2.6, -2.7, VANG); k.put(-4.4, -2.2, 0, 1, (c) => M.tree(c, 2)); k.put(4.4, -2.3, 0, 1, (c) => M.tree(c, 2.1));
  },
  tran(k) {
    san(k, (x, z) => (sin(x * 2.1) * cos(z * 1.7) > 0.35 ? '#b98c58' : DAT)); xa(k, '#a99a86', 2.6); for (const [x, z, col] of [[-3.4, -2.6, SON], [3.5, -3, '#4a5a86'], [-1.5, -5, SON], [2, -5.6, '#4a5a86']] as const) co(k, x, z, col); for (const [x, z] of [[-2.7, -0.9], [2.7, -1], [-4, -1.4], [4, -1.8]]) k.put(x, z, x, 1, (c) => { c.bar(GO, [0, 0, 0], [0.2, 0.9, 0.05], 0.02); c.cone('#cfd6d6', 0.04, 0.15, 0.2, 0.88, 0.05, 4); });
    for (let i = 0; i < 6; i++) k.move(-5 + i * 2, -4.6 - (i % 2) * 1.4, 0, 0.7, (c) => M.cloud(c, 1, '#d8cbb4'), (o, t) => { o.position.y = 0.7 + ((t * 0.22 + i * 0.37) % 1.6); o.scale.setScalar(0.5 + ((t * 0.22 + i * 0.37) % 1.6) * 0.4); });
  },
  trai(k) {
    san(k, (x, z) => (hypot(x, z) < 2.6 ? DAT : CO)); xa(k); k.night || may(k); for (const [x, z, r] of [[-3, -2.4, 0.4], [3, -2.6, -0.4], [0.2, -4.6, 0], [-5, -4.6, 0.3], [5, -4.8, -0.3]]) k.put(x, z, r, 1.1, (c) => { for (const s of [-1, 1]) c.quad(s > 0 ? '#e6d6ae' : '#d4c092', [0, 1.3, 0.8], [s * 0.95, 0, 0.8], [s * 0.95, 0, -0.8], [0, 1.3, -0.8], true); c.tri('#efe2bf', [0, 1.3, 0.76], [-0.95, 0, 0.76], [0.95, 0, 0.76], true); c.tri('#5a4632', [0, 0.95, 0.78], [-0.5, 0, 0.78], [0.5, 0, 0.78], true); c.bar(GO, [0, 0, 0.82], [0, 1.45, 0.82], 0.03); }); co(k, -1.6, -2.8); co(k, 1.7, -3, VANG); cay(k, 8, 6.5, 9, 2.2); for (let i = 0; i < 9; i++) k.put(-5.4 + i * 0.32, -1 - i * 0.08, 0, 1, (c) => c.bar('#8a5a34', [0, 0, 0], [0, 0.6, 0], 0.045, 0.012));
  },
  hang(k) {
    k.indoor = true; san(k, '#8f8578'); const d = '#6d675f'; for (let i = 0; i < 15; i++) { const a = -0.15 + (i / 14) * (PI + 0.3); k.put(cos(a) * 3.5, -1.8 - sin(a * 3) * 0.3, i, 1, (c) => c.ball(i % 2 ? d : '#7a736a', 0, 0, 0, 0.95, 0.8, 0.9, 1), sin(a) * 2.6); } k.put(0, -3.2, 0, 1, (c) => c.box('#57524c', 9, 4.4, 0.2)); for (let i = 0; i < 9; i++) k.put(-2.4 + i * 0.6, -2.2 + sin(i * 4) * 0.4, 0, 1, (c) => c.cone('#8a8278', 0.14, 0.5 + (i % 3) * 0.22, 0, 1.9 - (i % 3) * 0.1, 0, 7, PI)); for (const [x, z] of [[-2.3, -0.8], [2.4, -1], [1.7, -1.7]]) k.put(x, z, x, 1, (c) => M.rock(c, 0.4, '#8a8278'));
  },
  chua(k) {
    san(k, (x, z) => (abs(x) < 1.3 || z > -1.2 && abs(x) < 2.8 ? GACH : CO)); xa(k); may(k); k.put(0.4, -4.3, 0, 1.45, (c) => M.hall(c, 2.6, 1.7, { tuong: '#caa05c', tang: 2 })); k.put(-3.4, -2.6, 0, 1, (c) => { for (let i = 0; i < 5; i++) { c.cyl('#d9c9a4', 0.56 - i * 0.09, 0.6 - i * 0.09, 0.42, 0, i * 0.5, 0, 8); c.cyl('#a8432e', 0.5 - i * 0.09, 0.76 - i * 0.1, 0.1, 0, 0.42 + i * 0.5, 0, 8); } c.cone(VANG, 0.1, 0.4, 0, 2.5, 0, 8); }); k.put(3.7, -2.6, 0, 1, (c) => M.banyan(c, 3)); k.put(-2.4, -0.7, 0, 1, (c) => { c.cyl('#8a7a5a', 0.3, 0.24, 0.3, 0, 0, 0, 14); c.ball('#f3a9bd', 0, 0.42, 0, 0.16, 0.14, 0.16); });
  },
  lop(k) {
    phong(k, '#b98a5e', '#e9d9a8', ''); k.put(0, 0, 0, 1, (c) => { c.box(GO, 2.3, 1.12, 0.05, -0.2, 0.82, -1.83); c.box('#27463c', 2.14, 0.98, 0.06, -0.2, 0.89, -1.82); cuaSo(c, 2.1, 1.05, troi(k)); for (const x of [-1.5, 1.5]) { c.at(x, 0, 1.5, 0, 1, () => M.table(c, 1.1, 0.4, 0.34)); } });
  },
  cho(k) {
    san(k, '#d3a876'); xa(k); may(k); for (const [x, z, r, col] of [[-2.6, -1.9, 0.35, '#d9643a'], [2.7, -2, -0.35, '#2f8f8a'], [0, -3.6, 0, '#e0a530'], [-4.8, -4, 0.2, '#7a9f4a'], [4.8, -4.2, -0.2, '#c23a4a']] as const) k.put(x, z, r, 1.1, (c) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.bar(TRE, [sx * 0.85, 0, sz * 0.5], [sx * 0.85, sz > 0 ? 1.25 : 1.6, sz * 0.5], 0.03); c.quad(col, [-1, 1.2, 0.7], [1, 1.2, 0.7], [1, 1.62, -0.6], [-1, 1.62, -0.6], true); M.table(c, 1.6, 0.7, 0.45); for (let i = 0; i < 6; i++) c.ball(['#e8473f', '#f6c343', '#7fb552', '#ef8f22'][i % 4], -0.6 + i * 0.24, 0.57, 0.08 + (i % 2) * 0.16, 0.09); }); k.put(-1.1, -5.6, 0, 1, (c) => M.tree(c, 2.6)); nguoi(k, [[-1.2, -3], [1.3, -2.9], [3.6, -3.2], [-3.7, -3]], 0, (i) => M.DAN[i % 6]);
  },
  pho(k) {
    san(k, (x) => (abs(x) < 3 ? '#b7a58c' : GACH)); may(k); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.put(s * (3.3 + (i % 2) * 0.1), 0.2 - i * 1.7, -s * PI / 2, 1, (c) => { const h = 1.5 + (i % 3) * 0.5; c.box(['#ecc56a', '#e7b590', '#d8d3a4', '#e6a96c'][(i + (s > 0 ? 2 : 0)) % 4], 1.55, h, 1.2, 0, 0, -0.6); c.box('#7a4a2c', 0.62, 0.86, 0.04, -0.3, 0, 0.02); c.box(k.night ? '#ffd873' : '#8fc3c0', 0.42, 0.4, 0.04, 0.36, h * 0.6, 0.02); c.quad(M.NGOI, [-0.85, h, 0.2], [0.85, h, 0.2], [0.85, h + 0.5, -0.6], [-0.85, h + 0.5, -0.6], true); }); k.put(0, -8.4, 0, 1.4, (c) => M.gate(c, 2.2, 1.4, '#c9a86a')); for (const x of [-2.2, 2.2]) k.put(x, -2.6, 0, 1, (c) => M.tree(c, 2.2));
  },
  phomoi(k) {
    san(k, (_x, z) => (z < -1.6 && z > -3.6 ? '#8b8f94' : z > -1.6 ? '#d9cdb8' : '#9cc06a')); may(k, 5, 5.4); for (let i = 0; i < 10; i++) k.put(-9 + i * 2, -7.4 - (i % 3) * 1.6, 0, 1, (c) => M.tower(c, 1.1 + (i % 2) * 0.3, 2.6 + ((i * 7) % 5) * 0.85, ['#8fb6c9', '#e6cfa4', '#a9c7b4', '#d8a893'][i % 4])); for (let i = 0; i < 6; i++) k.put(-5.5 + i * 2.2, -4.5, 0, 1, (c) => M.tree(c, 1.7)); for (const [x, col, v] of [[-3, '#e0503a', 1], [2, '#f6c343', 1.4], [5, '#2f8f8a', 1.2]] as const) k.move(x, -2.6, PI / 2, 1, (c) => { c.box(col, 0.6, 0.3, 1.2, 0, 0.14); c.box('#cfe8ee', 0.52, 0.26, 0.66, 0, 0.44, -0.05); for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.ball('#2b2522', sx * 0.28, 0.14, sz * 0.38, 0.07, 0.14, 0.14); }, (o, t) => { o.position.x = ((x + t * v * 0.8 + 9) % 18) - 9; });
  },
  ho(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#a99a68' : z > -1.4 ? '#c9a878' : CO), (x, z) => { const d = hypot(x * 0.75, (z + 5) * 1.25); return d < 4 ? -0.6 : d < 4.5 ? -0.6 * (1 - (d - 4) * 2) : 0; }, '#4f9f8f'); may(k); xa(k, '#6fa07e', 2.4, -14);
    k.put(0.9, -5.2, 0, 1, (c) => { c.cyl('#8fae5a', 0.95, 1.1, 0.3, 0, -0.2, 0, 16); c.box('#cbbf9f', 0.9, 0.55, 0.7, 0, 0.1); c.box('#d9ceb0', 0.68, 0.42, 0.54, 0, 0.65); c.box('#cbbf9f', 0.46, 0.34, 0.38, 0, 1.07); for (let i = 0; i < 3; i++) c.box('#5a4a38', 0.13, 0.3, 0.02, -0.28 + i * 0.28, 0.16, 0.36); M.roof(c, '#8a6a52', 0.62, 0.5, 0.26, 1.4, 0.12); }, 0);
    for (const x of [-3.4, 3.7]) k.put(x, -1.7, 0, 1, (c) => { c.rope('#6f5038', [[0, 0, 0], [0.1, 0.9, -0.1], [-x * 0.08, 1.8, -0.5]], 0.14, 0.08); c.ball('#5f9f4c', -x * 0.1, 2.1, -0.6, 0.95, 0.55, 0.8, 1); c.soft(() => { for (let i = 0; i < 9; i++) c.bar('#7fb552', [-x * 0.1 + cos(i) * 0.7, 2, -0.6 + sin(i) * 0.6], [-x * 0.1 + cos(i) * 0.85, 1.1 + (i % 3) * 0.2, -0.6 + sin(i) * 0.7], 0.02, 0.01); }); });
  },
  ham(k) {
    k.indoor = true; san(k, '#a87a4e'); k.put(0, 0, 0, 1, (c) => { c.box('#8f6238', 8, 1.9, 0.3, 0, 0, -1.8); for (const s of [-1, 1]) c.at(s * 3, 0, -0.6, -s * 0.9, 1, () => c.box('#9a6b40', 3, 1.9, 0.3)); for (let i = 0; i < 5; i++) { c.bar(GO, [-2.4 + i * 1.2, 0, -1.6], [-2.4 + i * 1.2, 1.95, -1.6], 0.06); } for (let i = 0; i < 4; i++) c.bar('#8a5a34', [-3.2, 1.95, -1.6 + i * 0.5], [3.2, 1.95, -1.6 + i * 0.5], 0.07); for (let i = 0; i < 10; i++) c.ball('#c9b083', -2.8 + (i % 5) * 0.52 + (i > 4 ? 0.2 : 0), 0.12 + (i > 4 ? 0.2 : 0), -1.4, 0.26, 0.13, 0.18); });
  },
  doi(k) {
    k.land((_x, z, h) => (h > 1.2 ? '#7f9a58' : z > -1 ? '#b98c58' : '#93a75c'), (x, z) => (z < -1.5 ? min(2.8, (-z - 1.5) * 0.42) * (0.75 + sin(x * 0.7) * 0.3) : 0)); xa(k, '#7d9c94', 5.4, -14); for (const [x, z] of [[-3.7, -3], [3.8, -3.2], [-5, -5], [5.2, -5.2], [1.3, -6.4], [-1.6, -5.6]]) k.put(x, z, x, 1, (c) => M.tree(c, 1.7)); k.put(-2.4, -1.1, 0, 1, (c) => M.rock(c, 0.34)); bui(k, 14, 2.4, 5);
  },
  quangtruong(k) {
    san(k, (_x, z) => (z > -3 ? '#d9c49c' : CO)); may(k, 5); k.put(0, -5, 0, 1, (c) => { c.box('#f1dfb4', 3.4, 1.0, 1.4); c.box(SON, 3.42, 0.5, 1.42, 0, 0.3); c.box('#f1dfb4', 2.8, 0.5, 1.0, 0, 1.0); for (const x of [-1, 1]) c.box('#f6e9c8', 0.24, 2.6, 0.24, x * 1.5, 0, -0.5); c.quad(SON, [-1.5, 2.6, -0.5], [1.5, 2.6, -0.5], [1.5, 2.0, -0.5], [-1.5, 2.0, -0.5], true); M.star5(c, VANG, 0, 2.3, 0.22, -0.46); }); co(k, -2.9, -3.6, SON, true, 3.4, 1.2); co(k, 2.9, -3.6, SON, true, 3.4, 1.2); cay(k, 8, 9, 11, 2.6); nguoi(k, Array.from({ length: 22 }, (_, i): [number, number] => [-3.3 + (i % 11) * 0.66, -2.3 + Math.floor(i / 11) * 0.7]), PI, (i) => ({ ao: ['#fffdf6', '#7a5a48', '#4f6d7a', '#e8d9b0', '#8b5f3c'][i % 5], mu: (['non', undefined, 'coi', 'non', 'bui'] as const)[i % 5] }));
  },
  troi(k) {
    k.land('#fdf3e0', (x, z) => sin(x * 1.1) * 0.1 + cos(z * 1.3) * 0.1 - 0.1); for (let i = 0; i < 16; i++) k.move(-7 + ((i * 3.3) % 14), -2 - ((i * 1.7) % 7), 0, 1.1 + (i % 3) * 0.3, (c) => M.cloud(c, 1, i % 3 ? '#fffdf6' : '#ffe9d2'), (o, t) => { o.position.y = -0.1 + (i % 4) * 0.2 + sin(t * 0.6 + i) * 0.1; });
  },
  thuycung(k) {
    k.land((x, z) => (sin(x * 2) + cos(z * 2.3) > 0.8 ? '#7fb8a8' : '#d8c896')); k.put(0, -4.6, 0, 1.4, (c) => M.hall(c, 2.8, 1.6, { ngoi: '#2f8f9a', cot: '#e8b44a', tuong: '#d9708a', tang: 2 })); for (const [x, z, col] of [[-3, -1.8, '#e8657a'], [3, -2, '#f09a4a'], [-4, -3.6, '#b06ac0'], [4.2, -3.4, '#e8657a'], [2.4, -0.7, '#f6c343']] as const) k.put(x, z, x, 1, (c) => { for (let i = 0; i < 6; i++) { const a = i * 1.05; c.rope(col, [[0, 0, 0], [cos(a) * 0.2, 0.4, sin(a) * 0.2], [cos(a) * 0.36, 0.85, sin(a) * 0.3]], 0.07, 0.04); } }); for (let i = 0; i < 7; i++) k.move(-4 + i * 1.3, -2.6 - (i % 3), 0, 0.8, (c) => { c.ball(['#f6a03a', '#5ab0d8', '#f0d040'][i % 3], 0, 0, 0, 0.2, 0.13, 0.07); c.cone(['#f6a03a', '#5ab0d8', '#f0d040'][i % 3], 0.1, 0.16, -0.24, -0.08, 0, 4, 0, -PI / 2); c.ball('#2a1d19', 0.13, 0.03, 0.06, 0.02); }, (o, t) => { o.position.x += sin(t * 0.5 + i) * 0.006; o.position.y = 1.3 + (i % 3) * 0.5 + sin(t + i) * 0.1; o.rotation.y = cos(t * 0.5 + i) > 0 ? 0 : PI; });
    k.dust(50, 0.09, '#eafcff', (i) => [sin(i * 7) * 4, (i * 0.13) % 3.4, -1 + cos(i * 5) * 2.4], (p, i, _t, dt) => { p[i + 1] += dt * 0.35; if (p[i + 1] > 3.6) p[i + 1] = 0; });
  },
  kinh(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#a99a68' : z > -1 ? '#dcb27c' : CO), (_x, z) => { const d = abs(z + 2.4); return d < 0.7 ? -0.5 : d < 1 ? -0.5 * (1 - (d - 0.7) / 0.3) : 0; }, '#57adb9'); xa(k, '#83aa9a', 2.4); may(k); k.put(0, -5.4, 0, 1.5, (c) => { c.box('#a85a44', 4.4, 0.95, 1.1); for (const x of [-1, 0, 1]) c.box('#3a2418', 0.36, 0.7, 0.04, x * 0.95, 0, 0.56); for (const s of [-1, 1]) c.box('#a85a44', 0.7, 0.95, 1.2, s * 2, 0, 0.7); for (const x of [-1.5, 0, 1.5]) c.at(x, 0.95, 0, 0, 0.62, () => M.hall(c, x ? 1.5 : 2.4, 1.3, { ngoi: x ? '#3f8f5a' : '#e0a93a', cao: 0.6, tang: x ? 1 : 2 })); for (const s of [-1, 1]) c.at(s * 4.4, 0, 0, 0, 1, () => M.wall(c, 4, 0.8, 0.4, '#a85a44')); }); k.put(-3.6, -1.2, 0, 1, (c) => M.palm(c, 2.6)); k.put(3.7, -1.2, 0, 1, (c) => M.tree(c, 2.2, '#d9643a'));
  },
  lo(k) {
    phong(k, '#9a7450', '#a9805a', '#8a6644'); k.put(-1.7, -1.15, 0.2, 1, (c) => { c.box('#7a736a', 1.1, 0.8, 0.8); c.box('#3a2418', 0.6, 0.44, 0.1, 0, 0.14, 0.38); c.cyl('#6d675f', 0.24, 0.42, 1.9, 0, 0.8, -0.1, 10); }); k.put(-1.62, -0.75, 0, 1, (c) => M.fire(c, 0.2), 0.16); k.glow(-1.6, 0.4, -0.5, 0.5, '#ff8a3a', 8); k.put(1.9, -1.3, 0, 1, (c) => { M.table(c, 1.2, 0.5, 0.5); for (let i = 0; i < 4; i++) c.bar('#8d979d', [-0.4 + i * 0.27, 0.58, -0.1], [-0.4 + i * 0.27, 0.58, 0.2], 0.03); });
  },
  khu(k) {
    san(k, (_x, z) => (z > -2.6 ? '#c9b292' : CO)); may(k); k.put(0, -5.4, 0, 1, (c) => { c.box('#e2c06f', 9, 3.7, 1.5); for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { c.box(i % 3 === 1 ? '#5f8f7a' : k.night ? '#ffd873' : '#8fa8a0', 0.5, 0.66, 0.06, -3.9 + i * 0.97, 0.36 + f * 1.2, 0.76); if (i % 2) c.box(['#d9643a', '#fffdf6', '#5aa5d6'][(i + f) % 3], 0.3, 0.34, 0.03, -3.5 + i * 0.97, 0.5 + f * 1.2, 1.1); } for (let f = 0; f < 3; f++) c.box('#cfae5c', 9, 0.1, 0.5, 0, 0.22 + f * 1.2, 0.94); }); for (const x of [-3.6, 3.6]) k.put(x, -2.7, 0, 1, (c) => M.tree(c, 2.5));
  },
  ben(k) {
    k.land((_x, z, h) => (h < -0.1 ? '#a99a68' : z > -0.9 ? '#c9a878' : CO), (_x, z) => (z < -1.3 ? -0.6 : z < -0.9 ? (z + 0.9) * 1.5 : 0), '#4c9fb4'); may(k, 5, 4.4); xa(k, '#86aeb0', 1.8, -15); k.put(0, -2.4, 0, 1, (c) => { for (let i = 0; i < 9; i++) c.box(i % 2 ? '#a9773f' : '#b98a55', 1.3, 0.06, 0.32, 0, 0.02, 1.2 - i * 0.34); for (const x of [-0.62, 0.62]) for (let i = 0; i < 4; i++) c.cyl(GO, 0.06, 0.06, 0.9, x, -0.6, 1.1 - i * 0.85, 8); }, 0);
    k.move(-3.4, -3.6, 0.9, 1.5, (c) => M.boat(c, { l: 2.4, sail: '#d98f5a', flag: SON }), (o, t) => { o.position.y = -0.05 + sin(t * 1.2) * 0.03; o.rotation.z = sin(t) * 0.02; }, -0.05); k.move(3.4, -4, -0.9, 1.5, (c) => M.boat(c, { l: 2.2, sail: '#e6cf94' }), (o, t) => { o.position.y = -0.05 + sin(t * 1.1 + 2) * 0.03; }, -0.05);
  },
};
CANH.phu = (k) => { phong(k, '#a8694a', '#c98a52', '#8a4a2c'); k.put(0, 0, 0, 1, (c) => { for (const x of [-0.9, 0.9]) { c.box('#5a2a1a', 0.94, 1.7, 0.05, x, 0.35, -1.83); c.box('#e8c46a', 0.78, 1.5, 0.06, x, 0.45, -1.82); for (let i = 0; i < 5; i++) c.box('#5a2a1a', 0.78, 0.03, 0.07, x, 0.62 + i * 0.28, -1.81); } c.at(2.2, 0, -1.1, -0.3, 1, () => { M.table(c, 0.8, 0.5, 0.55, '#7a3a20'); c.cyl('#2f6fa8', 0.12, 0.09, 0.3, 0, 0.6, 0, 14); c.at(0, 0.88, 0, 0, 0.4, () => M.peach(c, 1.2)); }); }); };
void max; void TAU;
Object.assign(CANH, CANH_MOI);
