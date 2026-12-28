// Danh sách mọi con vật và cách dựng một con.
import type { Material } from 'three';
import { BonChan, rgb } from './bon-chan.ts';
import { CHO, ChoThat } from './cho.ts';
import { CHIM } from './chim-thu.ts';
import { BON, type Loai } from './muong-thu.ts';
const CHO_: Loai = { g: CHO, cao: 0.95, dai: 1.05, goc: '#c98d4c', mi: '#8a5a2e', ngoi: true, mau: () => () => [1, 1, 1] };
export const LOAI = { ...BON, ...CHIM, cho: CHO_ };
export type TenThu = keyof typeof LOAI;
export function taoThu(ten: TenThu, mau?: string, boc?: <T extends Material>(m: T) => T, nhe = false): BonChan { if (ten === 'cho') return new ChoThat({ mau: mau ?? '#c98d4c', vong: '#b8342a' }, boc, nhe); const l: Loai = LOAI[ten], c = rgb(mau ?? l.goc), b = new BonChan(ten, l.g, l.mau(c), boc, l.mi, nhe); l.them?.(b, c); return b; }
