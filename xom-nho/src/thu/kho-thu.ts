// Tải những con vật cần dùng: thân đã nặn sẵn từ trước, khỏi bắt máy người chơi phải nặn.
import { goi } from '../nguoi/kho.ts';
import { coKhuon, layKhuon, napKhuon } from './bon-chan.ts';
import type { Da } from './nan.ts';
import type { TenThu } from './thu.ts';
interface Hop { m: Record<string, [number, number, string]>; mat: number; he: number; nm: number; hh?: number; hnm?: number; [k: string]: unknown }
export const coThu = (...ds: TenThu[]) => ds.every((t) => coKhuon(t, false));
const mot = async (ten: TenThu) => {
  if (layKhuon(ten, false)) return; const g = await goi<Hop>('thu/' + ten), { he, nm, hh, hnm, mat } = g.h, so = (a: ArrayLike<number>, k: number) => Float32Array.from(a, (x) => x / k), xi = g.l('xi') as Uint8Array, xw = g.l('xw') as Uint8Array;
  for (let i = 0; i < xw.length; i += 4) { const t = xw[i] + xw[i + 1] + xw[i + 2] + xw[i + 3]; if (t !== 255) xw[i] += 255 - t; }
  const phan = (tt: string, h: number, n: number) => { const pos = so(g.l(tt + 'p'), h), nor = so(g.l(tt + 'n'), 127), m = so(g.l(tt + 'm'), 255); return [0, 1].map((l): Da => ({ pos, nor, m, nm: n, xi: tt ? new Uint8Array(0) : xi, xw: tt ? new Uint8Array(0) : xw, idx: Uint32Array.from(g.l(`${tt}I${l}`)) })); }, d = phan('', he, nm), h = hh ? phan('h', hh, hnm!) : null;
  [false, true].forEach((yeu, l) => napKhuon(ten, yeu, { d: d[l], h: h && h[l], mat }));
};
/** Tải các con vật này; con nào hỏng thì thôi, chỗ dùng tự vẽ kiểu cũ. */
export const taiThu = (ds: Iterable<TenThu>) => Promise.all([...new Set(ds)].map((t) => mot(t).catch((e) => console.warn('Không tải được con', t, e)))).then(() => {});
