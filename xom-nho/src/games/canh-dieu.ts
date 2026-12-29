// Năm nơi thả diều, mỗi nơi có ban ngày và ban đêm, và con diều của từng bạn. Màu trời ở đây dùng chung cho trò chơi và cho bộ dựng ảnh cong-cu/dieu, để chân trời khớp nhau.
import { MAU_SAN, SO_SAO, veDieuPhang, type MauDieu } from '../art/dieu-ve.ts';
import type { Ctx } from '../art/figures.ts';
import { THAT } from '../art/nguoi-that.ts';
import type { TenNen } from '../audio.ts';
import { save } from '../store.ts';
import type { Vung } from './duong-lang/canh.ts';

/** Diều đã làm của bạn thứ `i`; chưa làm thì mượn một mẫu có sẵn. */
export function dieuCua(i: number): MauDieu { const d = save.dieu?.[i]; return d && Array.isArray(d.hinh) && (SO_SAO as readonly number[]).includes(d.so) ? d : MAU_SAN[i % MAU_SAN.length].d; }
/** Vẽ con diều mẫu `mau` ở (x, y), nửa sải cánh `s`. Chưa có đồ họa 3D thì vẽ phẳng. */
export const veDieuMau = (c: Ctx, x: number, y: number, s: number, mau: MauDieu, nghieng = 0, gio = 0.5) => void (THAT.v?.dieu?.(c, x, y, s, { nghieng, gio, mau }) ?? veDieuPhang(c, x, y, s, nghieng, mau));

export interface NoiTha { id: string; ten: string; /** Trời từ đỉnh xuống chân trời. */ troi: [number, string][]; /** Màu mây ngả theo nắng. */ may: number; nen: TenNen; /** Bạn nhỏ đứng lệch khỏi giữa màn bao nhiêu lần chiều cao vùng đất. */ dung: number; /** Những khúc cảnh 3D của nơi này, kiểu trời trong `TROI`, và máy quay lùi sang hai bên được bao xa. */ vung: Vung; gio3d: number; xoayRong: number; /** Cảnh đêm có đèn: là đêm của nơi nào ban ngày. */ demCua?: string; domdom?: boolean }
/** In lại ảnh trong public/img/dieu thì tăng số này, vì máy người chơi giữ ảnh cũ một ngày. */
export const PHIEN_DIEU = 2;
/** Chân trời nằm ở đâu trong ảnh cảnh (từ trên xuống), và ảnh cao gấp mấy lần khoảng từ đỉnh vùng đất tới đáy màn. */
export const CHAN = 0.57;
/** Các đám mây trong tờ may.webp. */
export const MAY = { a: [0, 0, 640, 320], b: [642, 0, 520, 260], c: [0, 322, 560, 280], giong: [562, 322, 460, 230] } as const;
const DEM_TRANG: NoiTha['troi'] = [[0, '#141f4d'], [0.6, '#2c4684'], [1, '#5d7fb0']], DEM_KHUYA: NoiTha['troi'] = [[0, '#0b1233'], [0.6, '#182551'], [1, '#33497c']];
export const NOI: NoiTha[] = [
  { id: 'dong', ten: 'Cánh đồng', troi: [[0, '#2f86cf'], [0.5, '#7dbfe8'], [0.85, '#cfe8f0'], [1, '#eef4e6']], may: 1, nen: 'dong', dung: -0.16, vung: 'dong', gio3d: 0, xoayRong: 5.2 },
  { id: 'de', ten: 'Trên đê', troi: [[0, '#3f8ccb'], [0.5, '#8cc4e3'], [0.82, '#d8e6dc'], [1, '#fbe6bf']], may: 0, nen: 'gio', dung: -0.2, vung: 'de', gio3d: 0, xoayRong: 5.2 },
  { id: 'tre', ten: 'Bụi tre', troi: [[0, '#4396cf'], [0.5, '#96cfe6'], [0.85, '#dceee2'], [1, '#f4f3d6']], may: 2, nen: 'lang', dung: -0.19, vung: 'ngo', gio3d: 2, xoayRong: 3.5 },
  { id: 'song', ten: 'Bờ sông', troi: [[0, '#4a6fb4'], [0.45, '#a59fc4'], [0.75, '#f0b497'], [1, '#ffdf9f']], may: 3, nen: 'suoi', dung: -0.24, vung: 'song', gio3d: 1, xoayRong: 5.2 },
  { id: 'dinh', ten: 'Sân đình', troi: [[0, '#3c8dcc'], [0.5, '#8ec8e6'], [0.85, '#dcebe0'], [1, '#f8ecc8']], may: 0, nen: 'san', dung: -0.2, vung: 'hoi', gio3d: 0, xoayRong: 3.5 },
  // Ban đêm: đủ năm nơi trên, chỉ có trăng sao và đèn dầu, đèn lồng
  { id: 'dong-dem', ten: 'Đồng đêm trăng', troi: DEM_TRANG, may: 0, nen: 'dem', dung: -0.16, vung: 'dong', gio3d: 3, xoayRong: 5.2, demCua: 'dong', domdom: true },
  { id: 'de-dem', ten: 'Đê khuya', troi: DEM_KHUYA, may: 0, nen: 'dem', dung: -0.2, vung: 'de', gio3d: 4, xoayRong: 5.2, demCua: 'de', domdom: true },
  { id: 'tre-dem', ten: 'Xóm lên đèn', troi: DEM_KHUYA, may: 0, nen: 'dem', dung: -0.19, vung: 'ngo', gio3d: 4, xoayRong: 3.5, demCua: 'tre', domdom: true },
  { id: 'song-dem', ten: 'Sông hoa đăng', troi: DEM_KHUYA, may: 0, nen: 'dem', dung: -0.24, vung: 'song', gio3d: 4, xoayRong: 5.2, demCua: 'song' },
  { id: 'dinh-dem', ten: 'Hội đình đêm', troi: DEM_KHUYA, may: 0, nen: 'dem', dung: -0.2, vung: 'hoi', gio3d: 4, xoayRong: 3.5, demCua: 'dinh' },
];
