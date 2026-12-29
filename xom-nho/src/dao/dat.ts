// Mặt đất hai bên đường làng: chỗ nào bước vào được, chỗ nào vướng tường, cây, ao; và phần đất xa để xoay nhìn bốn phía không thấy hụt.
import type { Clay, V3 } from '../stories/clay.ts';
import * as M from '../stories/models.ts';
import { hat } from '../games/tron-tim-xom/mon.ts';
import { KHUC, LE, buiTre, cayCoi, mon, nha, phoi, raoTre } from '../games/duong-lang/canh.ts';
import { duong, type Mat } from '../games/duong-lang/canh-9x.ts';

const { PI, sin, cos, abs, min, max, floor, hypot } = Math;
type R = () => number;
/** Mỗi ô nửa mét, đi xa đường nhất chừng này mét. */
const O = 0.5; export const XA_DUONG = 12.4;
/** Tám tầng cao: vật nào chiếm tầng nào thì bật bít ấy. Ba tầng đầu là chắn chân người. */
const TANG = [0.36, 0.72, 1.15, 1.65, 2.1, 2.6, 3.2, 4.1, 5.6];
/** Độ cao này thuộc tầng thứ mấy. */
export const tangCua = (y: number) => { let k = 0; while (k < 7 && y >= TANG[k + 1]) k++; return k; };
const bit = (y0: number, y1: number) => { let b = 0; for (let k = 0; k < 8; k++) if (y0 < TANG[k + 1] && y1 > TANG[k]) b |= 1 << k; return b; };

/** Lưới ô vuông soi từ một khối đất nặn: ô nào có đất phẳng, ô nào là nước, ô nào có vật cao tới tầng nào. */
export class LuoiDat {
  readonly tang: Uint8Array; /** 0 là hụt, 1 là đất, 2 là nước. */ readonly nen: Uint8Array; readonly x0: number; readonly z0: number; readonly nx: number; readonly nz: number;
  /** Mép ngoài cùng của khúc: bên trái, bên phải cao bao nhiêu, có phải nước không. */ readonly mep: [number, boolean][] = [[0, false], [0, false]];
  constructor(x0: number, z0: number, w: number, d: number) { this.x0 = x0; this.z0 = z0; this.nx = Math.ceil(w / O); this.nz = Math.ceil(d / O); this.tang = new Uint8Array(this.nx * this.nz); this.nen = new Uint8Array(this.nx * this.nz); }
  o(x: number, z: number) { const i = floor((x - this.x0) / O), j = floor((z - this.z0) / O); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  /** Đi qua mọi mặt của khối, nghỉ tay sau mỗi năm nghìn mặt cho khung hình khỏi khựng. */
  *soi(c: Clay): Generator<void> {
    const { x0, z0, nx, nz, tang, nen, mep } = this, x1 = x0 + nx * O, z1 = z0 + nz * O; const dem = [[0, 0, 0], [0, 0, 0]];
    const danh = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, nuoc: boolean, sau: number) => {
      const l = min(ax, bx, cx), r = max(ax, bx, cx), g = min(az, bz, cz), h = max(az, bz, cz); if (r < x0 || l > x1 || h < z0 || g > z1) return; const y0 = min(ay, by, cy), y1 = max(ay, by, cy);
      if (sau < 11 && (r - l > 0.7 || h - g > 0.7)) { const ab = (ax - bx) ** 2 + (az - bz) ** 2, bc = (bx - cx) ** 2 + (bz - cz) ** 2, ca = (cx - ax) ** 2 + (cz - az) ** 2; // chẻ đôi cạnh dài nhất
        if (ab >= bc && ab >= ca) { const x = (ax + bx) / 2, y = (ay + by) / 2, z = (az + bz) / 2; danh(ax, ay, az, x, y, z, cx, cy, cz, nuoc, sau + 1); danh(x, y, z, bx, by, bz, cx, cy, cz, nuoc, sau + 1); } else if (bc >= ca) { const x = (bx + cx) / 2, y = (by + cy) / 2, z = (bz + cz) / 2; danh(ax, ay, az, bx, by, bz, x, y, z, nuoc, sau + 1); danh(ax, ay, az, x, y, z, cx, cy, cz, nuoc, sau + 1); } else { const x = (ax + cx) / 2, y = (ay + cy) / 2, z = (az + cz) / 2; danh(ax, ay, az, bx, by, bz, x, y, z, nuoc, sau + 1); danh(x, y, z, bx, by, bz, cx, cy, cz, nuoc, sau + 1); } return; }
      const i0 = max(0, floor((l - x0) / O)), i1 = min(nx - 1, floor((r - x0) / O)), j0 = max(0, floor((g - z0) / O)), j1 = min(nz - 1, floor((h - z0) / O)); if (y1 < TANG[0]) { if (y0 < -0.3) return; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (nuoc) nen[k] = 2; else if (!nen[k]) nen[k] = 1; } return; }
      const b = bit(y0, y1); if (b) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) tang[j * nx + i] |= b;
    };
    for (let k = 0; k >= 0;) { k = c.quet(k, 5000, (p, i, r, g, b) => { const nuoc = b > r * 1.45 && b > g * 0.84, x = (p[i] + p[i + 3] + p[i + 6]) / 3; danh(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5], p[i + 6], p[i + 7], p[i + 8], nuoc, 0); if (max(abs(p[i]), abs(p[i + 3]), abs(p[i + 6])) > 26) { const q = dem[x < 0 ? 0 : 1]; q[0]++; q[1] += p[i + 1]; if (nuoc) q[2]++; } }); yield; }
    dem.forEach(([n, y, w], s) => { if (n) mep[s] = [y / n, w > n * 0.4]; });
  }
}

const CO_XA = ['#8fb657', '#a9b84c', '#7fae4e', '#c8b645', '#86a24a', '#98be5e', '#b9bf4e'];
/** Đồng ruộng, bụi cây, mái nhà ở tít xa hai bên, nối tiếp mép khúc đường ra tới chân trời. */
export function datXa(c: Clay, r: R, mep: readonly [number, boolean][]) {
  mep.forEach(([y, nuoc], k) => {
    const s = k ? 1 : -1, X = [25.8, 34, 44, 56, 72, 96], mat = (i: number) => (nuoc ? (i < 3 ? (r() < 0.5 ? '#5fb3bd' : '#67bac3') : CO_XA[floor(r() * 7)]) : CO_XA[floor(r() * 7)]);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const m = mat(i), z0 = -j * 8 + (j ? 0 : 0.02), z1 = -(j + 1) * 8 - (j === 2 ? 0.02 : 0), y0 = i ? y - 0.04 : y - 0.01, y1 = y - 0.04, q: V3[] = [[s * X[i], y0, z0], [s * X[i + 1], y1, z0], [s * X[i + 1], y1, z1], [s * X[i], y0, z1]]; if (s < 0) q.reverse(); c.quad(m, ...(q as [V3, V3, V3, V3])); }
    c.soft(() => {
      for (let i = 0; i < 7; i++) { const x = s * (nuoc ? 58 + r() * 26 : 29 + r() * 44), z = -r() * KHUC, h = 1.6 + r() * 2.6, m = ['#5d9a50', '#4d8a48', '#6fa84c', '#3f7f42'][floor(r() * 4)]; if (r() < 0.24) { c.at(x, y, z, r() * 6, 1, () => { c.bar('#8a6a4a', [0, 0, 0], [0.5, h * 1.9, 0], 0.16, 0.1, 5); for (let q = 0; q < 6; q++) { const a = q * 1.05; c.tri(m, [0.5, h * 1.9, 0], [0.5 + cos(a) * 1.7, h * 1.75, sin(a) * 1.7], [0.5 + cos(a + 0.5) * 1.1, h * 2.05, sin(a + 0.5) * 1.1], true); } }); continue; } c.ball(m, x, y + h * 0.55, z, h * 0.95, h * 0.72, h * 0.95, 0); c.ball(m, x + h * 0.8, y + h * 0.36, z + h * 0.3, h * 0.66, h * 0.5, h * 0.66, 0); }
      if (!nuoc && r() < 0.6) c.at(s * (34 + r() * 16), y, -6 - r() * 12, r() * 6, 1, () => { c.box('#efdcb0', 6, 2.5, 3.6); c.quad(M.NGOI, [-3.4, 2.4, 2.3], [3.4, 2.4, 2.3], [3.2, 4, 0], [-3.2, 4, 0], true); c.quad('#8f3626', [-3.4, 2.4, -2.3], [3.4, 2.4, -2.3], [3.2, 4, 0], [-3.2, 4, 0], true); });
    });
  });
}

/** Bãi trống ven đường, chỗ bày sự kiện: bên trái giữa bãi là mét thứ 8, bên phải là mét thứ 16. */
export const CHO_BAI = [{ x: -7.6, z: -8 }, { x: 7.6, z: -16 }] as const;
export type KieuBai = 'lang' | 'hoi' | 'dem' | 'dong';
const SAN: Record<KieuBai, { mat: Mat; dat: string[]; bo: string }> = {
  lang: { mat: 'dat', dat: ['#d2a672', '#cb9d68', '#d9b07c', '#c8995f'], bo: '#a3a552' }, hoi: { mat: 'gach', dat: ['#c98a62', '#c07f58', '#d1946c', '#b9774f'], bo: '#a89a84' }, dem: { mat: 'dat', dat: ['#b9a070', '#ae9566', '#c4ab7a', '#a89062'], bo: '#8fae4e' }, dong: { mat: 'de', dat: ['#b5bf5e', '#a9b854', '#c4c766', '#d2c26a'], bo: '#93bd58' },
};
/** Nền bãi, cây cối viền xa. Chỗ dựng sự kiện để trống, bên còn lại trồng một cái cây cho đỡ trống. */
export function* nenBai(c: Clay, r: R, k: KieuBai, so: number, co: readonly [boolean, boolean]): Generator<void> {
  const o = SAN[k]; duong(c, r, o.mat); yield;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const x0 = LE + 0.5 + i * 2.45, x1 = x0 + 2.45, z0 = -0.6 - j * 2.533, z1 = z0 - 2.533, gx = (x: number) => x + (x > 12 ? (r() - 0.5) * 0.9 : 0), q: V3[] = [[s * x0, 0.056, z0], [s * gx(x1), 0.056, z0], [s * gx(x1), 0.056, z1], [s * x0, 0.056, z1]]; if (s < 0) q.reverse(); c.quad(o.dat[floor(r() * 4)], ...(q as [V3, V3, V3, V3])); }
  c.soft(() => { for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = s * (LE + 0.4 + r() * 10), z = -r() * KHUC; if (k === 'hoi') { if (i % 4 === 0) c.ball('#d9b98a', x, 0.06, z, 0.07, 0.015, 0.06, 0); } else c.cone(i % 3 ? o.bo : '#86b355', 0.05, 0.1 + r() * 0.16, x, 0.04, z, 4, 0, (r() - 0.5) * 0.5); } }); yield;
  for (const [i, s] of ([[0, -1], [1, 1]] as const)) {
    const zc = CHO_BAI[i].z, xa = (z: number) => abs(z - zc) > 5.4; // cây viền xa: dày ở hai đầu, thưa sau lưng sự kiện
    for (let j = 0; j < 7; j++) { const z = -1.6 - j * 3.45 + (r() - 0.5); if (xa(z)) cayCoi(c, r, s * (13.8 + r() * 2), z); else mon(c, 'bui', r, s * (17 + r() * 2.4), z, r() * 6, 1.2); yield; }
    if (so % 3 === i) nha(c, r, s, zc + (i ? 9 : -8.6), 19.5, 6); else if (so % 3 === 2) buiTre(c, r, s * 18.4, zc, 6); yield;
    const zp = i ? -4.4 : -19.6; if (!co[i]) continue; if (k === 'dong') { mon(c, so % 2 ? 'rom' : 'hoa', r, s * 10.6, zp, r() * 6, so % 2 ? 1.1 : 1.5); if (so % 2 === 0) c.at(s * 10.4, 0, zp - 1.6, 0, 1, () => M.palm(c, 5.2, 0.3)); }
    else if (k === 'hoi') { c.at(s * 10.8, 0, zp, 0, 1, () => M.tree(c, 4.2, '#5a9a48', so)); mon(c, 'ghe', r, s * 8.4, zp, s * 1.2, 1); } else { if (so % 2) phoi(c, r, s, zp + 1.3, 10.8); else mon(c, 'chuoi', r, s * 10.8, zp, r() * 6, 1.05); raoTre(c, r, s, zp + 2.4, 9, 9.2 + (so % 2)); } yield;
  }
}
/** Hạt giống cố định cho từng bãi. */
export const giongBai = (canh: number, so: number) => hat(7001 + canh * 331 + so * 97);
void hypot; void PI; void sin;
