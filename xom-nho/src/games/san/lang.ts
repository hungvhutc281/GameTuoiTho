// Làng quanh sân 3D: đình, nhà, ao, rơm, tre bày thành vòng tròn, xoay phía nào cũng có cảnh để nhìn.
import type { Group, Mesh } from 'three';
import { Clay, type V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { nacVe } from '../../engine/loop.ts';
import { hat, type MON } from '../tron-tim-xom/mon.ts';
import { buiTre, mon } from '../duong-lang/canh.ts';
import type { KhungDuong } from '../duong-lang/khung-duong.ts';
import { luoi } from '../duong-lang/vat-lieu.ts';
import type { TenThu } from '../../thu/thu.ts';

export type KieuLang = 'dinh' | 'dong' | 'nha' | 'hoi' | 'song' | 'cua';
const { PI, sin, cos, min, abs, hypot } = Math, TAU = PI * 2;
type R = () => number;
type Mon = readonly [goc: number, xa: number, ve: (c: Clay, r: R) => void, xoay?: number];
const m = (k: keyof typeof MON & string, s = 1, so = 0, g = 0) => (c: Clay, r: R) => mon(c, k, r, 0, 0, g, s, so);
const nha = (w: number, la = false, tuong?: string) => (c: Clay) => { M.house(c, w, { la, tuong }); const h = w * 0.36; for (const q of [-1, 1]) c.cyl('#c9b48c', 0.09, 0.1, h, q * w * 0.45, 0.06, w * 0.42, 8); c.box('#d9b48a', w * 1.05, 0.03, 2, 0, 0, w * 0.31 + 1); };
const cay = (h: number, col?: string) => (c: Clay, r: R) => M.tree(c, h * (0.9 + r() * 0.2), col ?? M.RA, Math.floor(r() * 9));
const cau = (h: number) => (c: Clay, r: R) => M.palm(c, h * (0.92 + r() * 0.16), 0.3);
const tre = (h: number) => (c: Clay, r: R) => buiTre(c, r, 0, 0, h);
const co = (mau: string, h = 3.2) => (c: Clay) => M.flag(c, h, mau, false, 0.8);
/** Hàng rào tre thấp, dài `l` mét. */
const rao = (l: number) => (c: Clay, r: R) => { for (let i = 0; i <= l / 0.24; i++) { const x = -l / 2 + i * 0.24, h = 0.72 + r() * 0.16; c.bar(i % 2 ? M.TRE : '#d9b766', [x, 0, 0], [x + (r() - 0.5) * 0.05, h, 0], 0.03, 0.026, 5); } for (const y of [0.28, 0.58]) c.bar('#b98f45', [-l / 2 - 0.1, y, 0.04], [l / 2 + 0.1, y, 0.04], 0.024, 0.024, 5); };
/** Dây cờ đuôi nheo căng giữa hai cọc. */
const dayCo = (l: number, h = 2.9) => (c: Clay) => { const n = Math.round(l / 0.42), P = (i: number): V3 => [-l / 2 + (i / n) * l, h - sin((i / n) * PI) * 0.5, 0]; for (const s of [-1, 1]) c.bar(M.TRE, [(s * l) / 2, 0, 0], [(s * l) / 2, h + 0.15, 0], 0.045); c.soft(() => { c.rope('#fdf6e0', Array.from({ length: n + 1 }, (_, i) => P(i)), 0.012); for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1); c.tri(['#d3262f', '#ffd23f', '#2f7a4f', '#2f57a4', '#e8833a'][i % 5], [a[0] + 0.04, a[1], 0], [b[0] - 0.04, b[1], 0], [(a[0] + b[0]) / 2, a[1] - 0.36, 0], true); } }); };
const ruong = (w: number, d: number, col: string) => (c: Clay) => { c.box('#8fae4e', w, 0.05, d); c.box('#a3a552', w + 0.5, 0.12, 0.3, 0, 0, d / 2); c.box('#a3a552', w + 0.5, 0.12, 0.3, 0, 0, -d / 2); c.soft(() => { for (let x = -w / 2 + 0.2; x < w / 2; x += 0.46) for (let z = -d / 2 + 0.2; z < d / 2; z += 0.5) c.cone(col, 0.14, 0.5, x + sin(z * 7) * 0.08, 0.02, z + sin(x * 5) * 0.08, 4, sin(x + z) * 0.12); }); };
const nui = (r: number, h: number) => (c: Clay) => { M.karst(c, r, h); c.at(r * 1.2, 0, -r * 0.6, 0, 1, () => M.karst(c, r * 0.7, h * 0.66, '#9aa694')); };
const bui = (c: Clay, r: R) => { c.soft(() => { for (let i = 0; i < 4; i++) c.ball(['#5d9a50', '#6fa84c', '#4f8a45'][i % 3], (r() - 0.5) * 0.9, 0.24, (r() - 0.5) * 0.7, 0.4 + r() * 0.2, 0.32 + r() * 0.14, 0.38, 1); }); };
/** Bờ sông: dải nước rộng, thuyền nan, cầu tre nhỏ. */
const song = (l: number) => (c: Clay, r: R) => { c.box('#8a7350', l, 0.04, 9, 0, 0, -3.6); c.box('#5fb0bd', l, 0.03, 8.2, 0, 0.03, -3.8); c.soft(() => { for (let i = 0; i < 40; i++) c.box('#c9ecef', 0.5 + r() * 1.1, 0.01, 0.045, (r() - 0.5) * l * 0.95, 0.066, -0.4 - r() * 7); }); };

/** Vòng trong: những thứ đẹp nhất, quay mặt vào sân. Góc 0 là phía trên màn hình lúc đầu, tính theo chiều kim đồng hồ. */
const TRONG: Record<KieuLang, Mon[]> = {
  dinh: [[0, 2.6, m('dinh', 0.92)], [24, 1.6, co('#d3262f')], [-24, 1.6, co('#ffd23f')], [47, 1.4, m('da', 0.78)], [70, 1.6, m('gieng', 0.95)], [92, 2.6, nha(4.4)], [118, 0.6, m('rom', 0.95)], [136, 1.2, m('chuoi', 0.95)], [180, 1.4, m('cong', 0.95)], [158, 1, rao(3)], [203, 1, rao(3)], [226, 1.2, cau(4.2)], [246, 1.6, m('ao', 0.9)], [272, 2.6, nha(4.2, true)], [297, 0.6, m('chum', 0.9)], [318, 1.4, cay(3.4)]],
  dong: [[0, 1.6, m('da', 0.86)], [26, 2.6, ruong(5, 4, '#b9cf62')], [52, 0.8, m('rom', 1)], [74, 1.6, tre(4.2)], [98, 2.6, ruong(5, 4, '#9cc25a')], [124, 1.2, m('chuoi', 1)], [150, 1, bui], [172, 2.4, nha(3.6, true)], [198, 0.7, m('cui', 0.9)], [218, 2.6, ruong(5, 4, '#c8d06a')], [243, 1.8, m('ao', 0.95)], [268, 1.3, cau(4.4)], [286, 1, m('leu', 0.95)], [310, 2.6, ruong(5, 4, '#a8c95b')], [336, 1.2, cay(3.2)]],
  nha: [[0, 2.6, nha(6, false, '#f0cf7c')], [30, 1, m('chum', 1)], [48, 1.2, cau(4.4)], [58, 1.4, cau(4)], [78, 2, m('bep', 1)], [104, 0.6, m('rom', 0.92)], [126, 1.4, m('gian', 1)], [150, 1, rao(3.4)], [180, 1.3, m('cong', 0.86)], [210, 1, rao(3.4)], [236, 1.3, m('chuoi', 1)], [258, 1.7, m('gieng', 1)], [282, 2.5, nha(4, true)], [306, 0.8, m('cui', 0.9)], [330, 1.1, m('hoa', 1.1)]],
  hoi: [[0, 2.6, m('dinh', 0.96)], [22, 0.9, co('#d3262f', 3.6)], [-22, 0.9, co('#2f7a4f', 3.6)], [38, 0.8, m('trong', 1.1)], [58, 1.4, m('sap', 0.95, 0)], [80, 1.4, m('sap', 0.95, 1)], [100, 1, dayCo(5)], [122, 1.6, m('da', 0.76)], [150, 1, co('#ffd23f', 3.4)], [180, 1.4, m('cong', 0.95)], [210, 1, co('#e8833a', 3.4)], [234, 1.4, m('sap', 0.95, 2)], [256, 1, dayCo(5)], [278, 2.6, nha(4.4)], [303, 1.4, m('sap', 0.95, 3)], [324, 1.1, m('chum', 0.9)]],
  /** Cửa sông: dòng nước chạy dọc giữa sân ra tới chân trời, hai bên là lau, tre, núi đá. */
  cua: [[28, 3, nui(2.6, 5)], [-30, 3.4, nui(3, 6)], [52, 1.4, tre(4.4)], [74, 1.6, m('leu', 1)], [96, 1.2, tre(4)], [118, 1.5, cay(3.6)], [144, 2, nui(2, 3.6)], [-52, 1.4, cay(3.4)], [-74, 1.4, tre(4.6)], [-95, 2.4, nha(4, true)], [-118, 1.2, tre(4)], [-146, 1.6, m('chuoi', 1)]],
  song: [[0, 2.4, song(26)], [18, 3.4, m('thuyen', 1.1, 0, 1.2)], [-16, 4.6, m('thuyen', 1.1, 0, -1)], [58, 1.4, tre(4.4)], [84, 2.6, nha(4.2, true)], [108, 0.8, m('rom', 1)], [132, 1.4, m('chuoi', 1)], [156, 1, bui], [180, 1.6, m('da', 0.82)], [206, 1, rao(3)], [230, 2.6, ruong(5, 4, '#b9cf62')], [258, 1.4, cau(4.4)], [280, 2.5, nha(4)], [304, 1.4, tre(4)]],
};
/** Con vật sống quanh làng. */
const VAT: Record<KieuLang, [TenThu, number, number, number, number][]> = { cua: [['trau', 84, 1, 1.4, 1], ['chim', -60, 0.6, 0.7, 1.6]], dinh: [['ga', 104, 0.4, 0.62, 1.4], ['gamai', 112, 0.6, 0.5, 1.4], ['trau', 262, 3.2, 1.4, 0.8]], dong: [['trau', 36, 0.4, 1.4, 1.2], ['de', 186, 0.4, 0.8, 1.2], ['vit', 243, 1.5, 0.42, 0.9]], nha: [['ga', 92, 0.5, 0.62, 1.4], ['gamai', 118, 0.3, 0.5, 1.4], ['gacon', 116, 0.2, 0.28, 1.2]], hoi: [['ga', 110, 0.5, 0.6, 1.2]], song: [['trau', 146, 0.9, 1.4, 1], ['vit', 12, 3, 0.42, 1.4], ['vit', 6, 3.6, 0.42, 1.4]] };

/** Nặn dần từng món, mỗi `yield` là một nhịp nghỉ để hình không khựng. Mọi thứ gộp thành 8 múi, múi nào khuất thì khỏi vẽ. */
export function* dungLang(k: KhungDuong, nhom: Group, kieu: KieuLang, R0: number, hx: number, hz: number): Generator<void> {
  const r = hat(501 + kieu.length * 97), nac = nacVe(), mui: Mon[][] = Array.from({ length: 8 }, () => []), them = (x: Mon) => mui[Math.floor((((x[0] % 360) + 360) % 360) / 45)].push(x);
  for (const x of TRONG[kieu]) them(x); const co_ = R0 < 9 ? 0.75 : 1; // sân nhỏ thì bớt món để khỏi chen nhau
  // Bụi cỏ, hoa thấp sát mép sân
  for (let i = 0; i < 26; i++) them([i * 13.8 + r() * 9, -1.1 + r() * 0.7, i % 6 ? bui2(i) : m('hoa', 0.6)]);
  // Vòng ngoài: cây, tre, nhà xa
  const xa = nac > 1 ? 14 : 28; for (let i = 0; i < xa; i++) { const a = (i / xa) * 360 + r() * 8, q = r(); if (kieu === 'song' && abs(((a + 180) % 360) - 180) < 40) continue; them([a, 7.5 + r() * 9, q < 0.34 ? tre(4.6) : q < 0.58 ? cay(4) : q < 0.74 ? cau(5) : q < 0.86 ? nha(4.6, r() < 0.5) : m('chuoi', 1.1)]); }
  if (kieu === 'cua') for (const e of mui) for (let i = e.length; i--;) { const [g, dx] = e[i], a = (g * PI) / 180, R = dx < 0 ? mep(a, hx, hz) + 2.7 + dx : R0 + dx; if (abs(sin(a) * R) < hx + 0.7) e.splice(i, 1); }
  const D = [0, 45, 90, 135, 180, 225, 270, 315];
  for (let j = 0; j < 8; j++) {
    const c = new Clay(); for (const [goc, dx, ve, g] of mui[j]) { if (co_ < 1 && dx > 0 && dx < 4 && r() < 0.2) continue; const a = (goc * PI) / 180, R = dx < 0 ? mep(a, hx, hz) + 2.7 + dx : R0 + dx, s = dx < 0 || dx > 7 ? 1 : 1; c.at(sin(a) * R, 0, -cos(a) * R, -a + (g ?? 0), s, () => ve(c, r)); yield; }
    const o = luoi(c) as Mesh; o.frustumCulled = true; o.geometry.computeBoundingSphere(); for (const e of o.children as Mesh[]) { e.frustumCulled = true; e.geometry.computeBoundingSphere(); } o.name = `mui${D[j]}`; nhom.add(o); yield;
  }
  for (const [ten, goc, dx, cao, ban] of VAT[kieu]) { const a = (goc * PI) / 180, R = R0 + dx; k.thaThu(ten, { cao, x: sin(a) * R, z: -cos(a) * R, g: r() * TAU, r: ban, viec: ten === 'vit' ? ['dung', 'di'] : ['an', 'dung', 'di'], v: 0.4 }); yield; }
}
/** Từ tâm ra mép sân theo hướng `a`. */
const mep = (a: number, hx: number, hz: number) => { const s = abs(sin(a)), c = abs(cos(a)); return min(s ? hx / s : 99, c ? hz / c : 99, hypot(hx, hz)); };
const bui2 = (i: number) => (c: Clay, r: R) => { c.soft(() => { for (let k = 0; k < 6; k++) c.cone(k % 2 ? '#6fa04c' : '#8fbb5a', 0.05, 0.2 + r() * 0.2, (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.4, 4, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5); if (i % 5 === 0) c.ball('#fffdf6', 0.1, 0.24, 0.05, 0.05, 0.04, 0.05, 0); }); };
