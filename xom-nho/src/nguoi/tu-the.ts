// Bộ cử chỉ dùng chung cho mọi danh mục: đứng, vẫy, reo, chỉ, khoanh chân, quỳ, viết, chèo… Bàn tay tính theo phần của chiều cao.
import { Vector3 } from 'three';
import { HONG, LUNG, NguoiThat, TAY, the, type Ben, type MauThe } from './that.ts';

const { sin, cos, abs, PI, max, min } = Math;
/** Bàn tay ở đâu [ngang, cao, trước], nắm chặt cỡ nào, xoay cẳng tay, khuỷu chỉ về đâu. */
interface Tay3 { p: [number, number, number]; nam?: number; xoan?: number; khuyu?: [number, number, number]; tro?: boolean }
export interface CuChi { the?: MauThe; /** Chân ghim đất. */ ghim?: boolean; bam?: 0 | 1; chan?: [number, number, number][]; /** Tay phía +x và tay phía -x. Cho một thì tay kia buông. */ T?: Tay3; P?: Tay3; /** Hai tay soi gương. */ H?: Tay3; lay?: (t: number, n: NguoiThat) => void }
const guong = (a: Tay3): Tay3 => ({ ...a, p: [-a.p[0], a.p[1], a.p[2]], khuyu: a.khuyu && [-a.khuyu[0], a.khuyu[1], a.khuyu[2]] });
const di = (n: NguoiThat, s: Ben, x: number, y: number, z: number) => { const p = n.voi[s].p; p.x += x * n.H * (s === 'T' ? 1 : -1); p.y += y * n.H; p.z += z * n.H; };
const NGANG: [number, number, number] = [0.9, -0.45, -0.15];
export const CU_CHI: Record<string, CuChi> = {
  dung: { ghim: true },
  yen: { ghim: true },
  gio: { ghim: true, T: { p: [0.17, 1.12, 0.06], nam: 0.1, xoan: 1.2, khuyu: NGANG }, lay: (t, n) => di(n, 'T', sin(t * 2) * 0.008, 0, 0) },
  vay: { ghim: true, T: { p: [0.24, 0.97, 0.1], nam: 0.04, xoan: 1.6, khuyu: NGANG }, lay: (t, n) => di(n, 'T', sin(t * 7.5) * 0.055, -abs(sin(t * 7.5)) * 0.012, 0) },
  reo: { ghim: true, H: { p: [0.2, 1.14, 0.05], nam: 0.75, xoan: 1, khuyu: NGANG }, lay: (t, n) => { const y = abs(sin(t * 5)) ** 1.4; n.ghim = 0; n.dich[HONG + 1] = y * 0.13; for (const s of ['T', 'P'] as const) di(n, s, sin(t * 10) * 0.015, y * 0.05 + sin(t * 10 + 1) * 0.02, 0); n.dich[28 + 3] = n.dich[33 + 3] = 0.42 * (1 - y); n.dich[28] = n.dich[33] = -0.24 * (1 - y); } },
  chi: { ghim: true, T: { p: [0.13, 0.79, 0.4], nam: 0.85, xoan: 0.9, tro: true, khuyu: [0.7, -0.7, -0.2] }, lay: (t, n) => di(n, 'T', 0, sin(t * 2.6) * 0.006, max(0, sin(t * 2.6)) * 0.012) },
  dua: { ghim: true, the: { lung: [0.1, 0, 0], dau: [0.1, 0, 0] }, H: { p: [0.07, 0.64, 0.3], nam: 0.12, xoan: -2.2 } },
  om: { ghim: true, H: { p: [0.035, 0.67, 0.13], nam: 0.3, xoan: 0.5, khuyu: [0.8, -0.7, 0] } },
  chap: { ghim: true, the: { dau: [0.18, 0, 0], lung: [0.05, 0, 0] }, H: { p: [0.012, 0.74, 0.17], nam: 0.02, xoan: 0.1, khuyu: [0.85, -0.6, -0.1] }, lay: (t, n) => { const g = max(0, sin(t * 0.9)) ** 3; n.dich[LUNG] += g * 0.22; } },
  chong: { ghim: true, the: { lung: [-0.05, 0, 0] }, H: { p: [0.125, 0.585, 0.0], nam: 0.55, xoan: -0.6, khuyu: [1, 0.05, -0.45] } },
  nghi: { ghim: true, the: { dau: [0.12, 0.16, 0.08] }, T: { p: [0.03, 0.83, 0.13], nam: 0.7, xoan: 0.5, khuyu: [0.5, -1, 0.1] }, P: { p: [0.06, 0.63, 0.13], nam: 0.4, khuyu: [-0.7, -0.6, -0.2] } },
  cui: { ghim: true, the: { hong: [0, -0.02, -0.14], xhong: [0.34, 0, 0], lung: [0.5, 0, 0], dau: [0.12, 0, 0] }, H: { p: [0.05, 0.52, 0.33], nam: 0.2, xoan: 0.4 }, lay: (t, n) => { n.dich[LUNG] += sin(t * 1.1) * 0.06; } },
  keo: { ghim: true, the: { hong: [0, -0.13, -0.16], lung: [-0.18, 0.1, 0] }, chan: [[0.15, 0, 0.24], [-0.15, 0, -0.18]], T: { p: [0.06, 0.6, 0.27], nam: 1 }, P: { p: [-0.02, 0.62, 0.19], nam: 1 }, lay: (t, n) => { const g = sin(t * 2.6); n.dich[HONG + 2] -= g * 0.07; n.dich[LUNG] -= g * 0.1; for (const s of ['T', 'P'] as const) di(n, s, 0, 0, -g * 0.035); } },
  viet: { ghim: true, the: { lung: [0.16, 0, 0], dau: [0.38, 0, 0] }, T: { p: [0.05, 0.55, 0.25], nam: 0.72, xoan: 0.5 }, P: { p: [0.07, 0.53, 0.25], nam: 0.12, xoan: 1.6 }, lay: (t, n) => di(n, 'T', sin(t * 3.7) * 0.02 + ((t * 0.12) % 1) * 0.05 - 0.025, sin(t * 7.1) * 0.006, cos(t * 5.3) * 0.008) },
  cheo: { ghim: true, the: { hong: [0, -0.05, -0.05], lung: [0.18, 0.12, 0] }, chan: [[0.13, 0, 0.2], [-0.14, 0, -0.2]], T: { p: [0.1, 0.62, 0.24], nam: 1 }, P: { p: [0.0, 0.74, 0.22], nam: 1 }, lay: (t, n) => { const g = sin(t * 2.1), c = cos(t * 2.1); n.dich[LUNG] += g * 0.17; n.dich[HONG + 2] += g * 0.05; for (const s of ['T', 'P'] as const) di(n, s, 0, c * 0.035 - g * 0.05, g * 0.09); } },
  che: { ghim: true, the: { lung: [0.12, 0, 0], dau: [0.1, 0, 0] }, H: { p: [0.07, 0.95, 0.14], nam: 0.15, xoan: 1.6, khuyu: NGANG } },
  danh: { ghim: true, the: { lung: [0.06, 0.1, 0] }, chan: [[0.14, 0, 0.14], [-0.14, 0, -0.14]], T: { p: [0.14, 0.72, 0.28], nam: 1, khuyu: [0.8, -0.5, -0.3] }, P: { p: [0.05, 0.6, 0.18], nam: 0.6 }, lay: (t, n) => { const g = max(0, sin(t * 5)); di(n, 'T', 0, g * 0.17, -g * 0.1); n.dich[LUNG] -= g * 0.05; } },
  huyt: { ghim: true, the: { dau: [0.06, 0, 0.05], lung: [0.08, 0, 0] }, T: { p: [0.028, 0.835, 0.125], nam: 0.9, tro: true, xoan: 1, khuyu: [0.6, -1, 0] } },
  mat: { ghim: true, the: { lung: [0.2, 0, 0], dau: [0.28, 0, 0] }, H: { p: [0.034, 0.9, 0.1], nam: 0.75, xoan: 1, khuyu: [0.7, -0.8, 0] }, lay: (t, n) => { n.dich[LUNG] += sin(t * 8) * 0.02; for (const s of ['T', 'P'] as const) di(n, s, sin(t * 6) * 0.008, 0, 0); } },
  lac: { ghim: true, the: { lung: [0.12, 0, 0] }, T: { p: [0.2, 0.93, 0.18], nam: 1, xoan: 1, khuyu: NGANG }, lay: (t, n) => di(n, 'T', 0, sin(t * 13) * 0.025, sin(t * 13 + 1) * 0.035) },
  hai: { ghim: true, the: { lung: [-0.12, 0, 0], dau: [-0.42, 0, 0] }, H: { p: [0.06, 1.2, 0.13], nam: 0.35, xoan: 0.5, khuyu: [0.8, -0.3, 0.2] }, lay: (t, n) => { for (const s of ['T', 'P'] as const) di(n, s, 0, sin(t * 6 + (s === 'T' ? 0 : 2)) * 0.02, 0); } },
  tho: { ghim: true, the: { hong: [0, -0.06, -0.16], xhong: [0.42, 0, 0], lung: [0.42, 0, 0], dau: [-0.35, 0, 0] }, H: { p: [0.085, 0.33, 0.09], nam: 0.3, khuyu: [0.8, 0.2, -0.5] }, lay: (t, n) => { n.dich[LUNG] += sin(t * 7.5) * 0.05; } },
  // Cầm đồ: một tay, tay chống gậy giáo, hai tay bưng
  cam1: { ghim: true, T: { p: [0.14, 0.6, 0.19], nam: 0.92, xoan: 0.2 } },
  'cam-cao': { ghim: true, T: { p: [0.2, 0.66, 0.1], nam: 0.95, xoan: 0.1, khuyu: [0.8, -0.8, -0.2] } },
  bung: { ghim: true, the: { lung: [0.03, 0, 0] }, H: { p: [0.085, 0.6, 0.2], nam: 0.35, xoan: -1.7 } },
  // Ngồi, quỳ, nằm
  chum: { ghim: true, the: { hong: [0, -0.68, -0.16], xhong: [0.2, 0, 0], lung: [0.45, 0, 0], dau: [-0.4, 0, 0] }, chan: [[0.17, 0, 0.06], [-0.17, 0, 0.06]], H: { p: [0.09, 0.27, 0.25], nam: 0.3 } },
  ngoi: { bam: 0, the: { hong: [0, -0.82, 0], cT: [-1.42, 0.86, 0.2, 2.2, 0.5], cP: [-1.42, 0.78, 0.2, 2.35, 0.5] }, H: { p: [0.115, 0.17, 0.2], nam: 0.25, xoan: -0.4 } },
  quy: { bam: 0, the: { hong: [0, -0.5, 0], cT: [-0.32, 0.12, 0.06, 1.62, 0.9], cP: [-0.32, 0.12, 0.06, 1.62, 0.9] }, H: { p: [0.07, 0.35, 0.18], nam: 0.25 } },
  ghe: { bam: 0, the: { hong: [0, -0.44, 0], cT: [-1.5, 0.12, 0.06, 1.5, 0], cP: [-1.5, 0.16, 0.06, 1.5, 0] }, H: { p: [0.075, 0.36, 0.22], nam: 0.22 } },
  cuoi: { bam: 0, the: { hong: [0, -0.42, 0], cT: [-1.05, 0.2, 0.62, 1.1, 0.1], cP: [-1.05, 0.2, 0.62, 1.1, 0.1] }, H: { p: [0.05, 0.6, 0.24], nam: 0.9 } },
  nam: { bam: 0, the: { dau: [0.12, 0.2, 0], tay: [0.1, 0, 0.3, 0.6], cT: [-0.12, 0.2, 0.08, 0.25, 0.4], cP: [-0.05, 0.2, 0.1, 0.12, 0.4] } },
};
/** Vài kiểu tay khi đang nói, đổi qua đổi lại cho tự nhiên. */
const TAY_NOI: [Tay3 | null, Tay3 | null][] = [[{ p: [0.14, 0.63, 0.22], nam: 0.15, xoan: -1.6 }, null], [{ p: [0.15, 0.62, 0.23], nam: 0.12, xoan: -1.8 }, { p: [-0.15, 0.61, 0.21], nam: 0.12, xoan: -1.8 }], [null, { p: [-0.12, 0.66, 0.22], nam: 0.3, xoan: 0.6 }], [{ p: [0.06, 0.73, 0.13], nam: 0.15, xoan: 0.6 }, null], [null, null]];
export const TRO: WeakMap<NguoiThat, Record<Ben, number>> = new WeakMap();
const voi = (n: NguoiThat, s: Ben, a: Tay3 | null | undefined) => { const v = n.voi[s], b = TAY[s], g = s === 'T' ? 1 : -1; v.k = a ? 1 : 0; n.tro[s] = a?.tro ? 1 : 0; if (!a) return; v.p.set(a.p[0], a.p[1], a.p[2]).multiplyScalar(n.H); if (a.khuyu) v.khuyu.set(...a.khuyu); else v.khuyu.set(0.55 * g, -0.8, -0.35); if (a.nam !== undefined) n.dich[b + 7] = a.nam; if (a.xoan !== undefined) n.dich[b + 4] = a.xoan; };
/** Đặt một người vào cử chỉ. Gọi mỗi khung rồi `nhip(dt)`. `noi` là đang nói: tay rảnh sẽ khua theo lời. */
export function datDang(n: NguoiThat, ten: string, t: number, noi = false, tayTen?: string) {
  const m = CU_CHI[ten] ?? CU_CHI.dung; the(m.the, n.dich); n.ghim = m.ghim ? 1 : 0; n.bam = m.bam ?? 1; const c = m.chan; n.cho.T.set(...((c?.[0] ?? [0.13, 0, 0.02]) as [number, number, number])).multiplyScalar(c ? 1.9 : 1); n.cho.P.set(...((c?.[1] ?? [-0.13, 0, -0.03]) as [number, number, number])).multiplyScalar(c ? 1.9 : 1);
  const mt = tayTen && CU_CHI[tayTen] && tayTen !== ten ? CU_CHI[tayTen] : m, thapDi = mt === m ? 0 : ((m.the?.hong?.[1] ?? 0) * n.L * n.root.scale.x) / n.H, doi = (a?: Tay3) => (a && thapDi ? { ...a, p: [a.p[0], a.p[1] + thapDi, a.p[2]] as [number, number, number] } : a); let T = doi(mt.H ?? mt.T), P = doi(mt.H ? guong(mt.H) : mt.P); const tayRanh = !mt.H; if (noi && ten !== 'nam') { const k = TAY_NOI[Math.floor(t / 2.1 + n.H * 7) % TAY_NOI.length], ngoi = m.the?.hong?.[1] ?? 0, ha = (a: Tay3 | null) => a && { ...a, p: [a.p[0], a.p[1] + ngoi * 0.5, a.p[2]] as [number, number, number] }; if (tayRanh && !mt.T) T = ha(k[0]) ?? T; if (tayRanh && !mt.P) P = ha(k[1]) ?? P; }
  voi(n, 'T', T); voi(n, 'P', P); m.lay?.(t, n); if (mt !== m) mt.lay?.(t, n); if (noi) { const e = sin(t * 5.3) * 0.5 + sin(t * 8.1) * 0.5; if (tayRanh && !mt.T && T) di(n, 'T', e * 0.012, e * 0.022, e * 0.01); if (tayRanh && !mt.P && P) di(n, 'P', e * 0.012, -e * 0.022, e * 0.01); n.dich[LUNG] += 0.03 + sin(t * 1.7) * 0.03; n.dich[LUNG + 1] += sin(t * 0.8) * 0.07; }
}
/** Dừng với tay, trả về cho khớp tự buông. */
export const thaTay = (n: NguoiThat) => { for (const s of ['T', 'P'] as const) { n.voi[s].k = 0; n.tro[s] = 0; } };
void Vector3; void PI; void min;
