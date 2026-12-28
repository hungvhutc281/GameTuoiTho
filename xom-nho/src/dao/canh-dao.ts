// Bốn cảnh làng để bé mang món vừa làm, vừa chơi đi khoe. Mỗi cảnh là một con đường khép vòng, đi hết lại về chỗ cũ.
import type { TenNen, TenNhac } from '../audio.ts';
import type { TenThu } from '../thu/thu.ts';
import type { ViecThu } from '../thu/song.ts';

/** Một con vật bên đường: loài, cao mấy mét, ở mét thứ mấy, lệch bao nhiêu, đi quanh bao xa, hay làm gì. */
export interface VatNuoi { ten: TenThu; cao: number; s: number; x: number; r: number; viec: ViecThu[]; di?: ViecThu; y?: number }
export interface CanhLang {
  id: string; ten: string; loi: string;
  /** Kiểu trời của khung đường: 0 chiều hè, 1 hoàng hôn, 3 đêm trăng. */
  troi: 0 | 1 | 3; nen: TenNen; /** Đêm thì hắt thêm ánh đèn dầu cho da người, tường nhà ấm lên. */ am?: number;
  /** Các khúc đường nối nhau, mỗi khúc 24 mét. Có dấu @ là khúc riêng của một cảnh 9x, không có là khúc quen của vùng ấy. */
  vong: string[];
  /** Mấy bài hợp cảnh: đầu tiên là liên khúc dân ca của cảnh, nghe xen với bài riêng của món. */
  nhac: TenNhac[];
  dieu?: boolean; domdom?: boolean; /** Lá, hoa, trấu bay theo gió: màu và nhiều ít. */ roi?: [string[], number];
  thu: VatNuoi[];
  /** Màu trời, màu đất, màu đèn cho tấm hình ở bảng chọn. */
  mau: [string, string, string];
}

export const CANH_LANG: CanhLang[] = [
  {
    id: 'dong-que', ten: 'Đồng quê', loi: 'Giếng nước, luỹ tre, khói bếp, phiên chợ', troi: 0, nen: 'lang', mau: ['#8fd0ee', '#8fbf5a', '#fff6d0'],
    vong: ['lang0', '@gieng0', '@gieng1', 'tre0', '@khoi0', 'lang4', '@cho0', '@cho1', '@taphoa0', 'lang2', 'dong1', 'song2', '@khoi1', 'lang5'],
    nhac: ['su-lang-que', 'dong-que', 'san-choi'], dieu: true, roi: [['#a9c95b', '#d9c46a', '#8fb04a'], 1.4],
    thu: [{ ten: 'gamai', cao: 0.5, s: 14, x: 3.5, r: 1.1, viec: ['an', 'an', 'dung'] }, { ten: 'ga', cao: 0.66, s: 17, x: -3.4, r: 0.9, viec: ['an', 'dung'] }, { ten: 'cho', cao: 0.6, s: 104, x: 3.3, r: 0.8, viec: ['ngoi', 'dung', 'nam'] }, { ten: 'trau', cao: 1.6, s: 250, x: -5.4, r: 1.2, viec: ['an', 'dung'] }, { ten: 'vit', cao: 0.42, s: 270, x: 3.7, r: 0.9, viec: ['dung', 'an'] }],
  },
  {
    id: 'ruoc-den', ten: 'Đêm rước đèn', loi: 'Đèn lồng treo kín ngõ, trống múa lân rộn ràng', troi: 3, nen: 'hoi', am: 0.6, mau: ['#1c2a63', '#8a4a34', '#ff9a4a'],
    vong: ['@trungthu0', '@trungthu1', 'hoi2', '@phim0', 'lang2', '@trungthu1', '@trungthu0', '@dientu0', 'hoi0', '@tet0', '@tet1', 'lang0', '@phim1', '@trungthu1'],
    nhac: ['su-lang-den', 'den-ong-sao', 'hoi-lang'],
    thu: [{ ten: 'cho', cao: 0.6, s: 60, x: 3.3, r: 0.6, viec: ['ngoi', 'dung'] }, { ten: 'meo', cao: 0.36, s: 210, x: -3.2, r: 0.7, viec: ['ngoi', 'dung'] }],
  },
  {
    id: 'trang-sao', ten: 'Đêm trăng sao', loi: 'Trăng tròn, sao dày, đom đóm bay khắp bờ ao', troi: 3, nen: 'dem', am: 0.4, mau: ['#101a45', '#2f4a4a', '#e6ff6a'],
    vong: ['@domdom0', '@domdom1', 'song0', '@matdien0', 'lang3', 'dong1', '@domdom0', 'tre1', '@matdien1', 'lang5', '@tivi0', '@tivi1', 'song2', 'dong4'],
    nhac: ['su-lang-trang', 'dem-trang', 'ru-em'], domdom: true,
    thu: [{ ten: 'ech', cao: 0.2, s: 20, x: -3.1, r: 0.5, viec: ['dung'], di: 'nhay' }, { ten: 'meo', cao: 0.36, s: 84, x: 3.3, r: 0.7, viec: ['ngoi', 'dung'] }, { ten: 'cho', cao: 0.6, s: 250, x: -3.4, r: 0.6, viec: ['nam', 'ngoi'] }],
  },
  {
    id: 'canh-dong', ten: 'Cánh đồng', loi: 'Lúa chín vàng, đê lộng gió, đầm sen, hoa cải', troi: 1, nen: 'dong', mau: ['#f2ab7c', '#e6be4e', '#ffef9f'],
    vong: ['@gat0', '@gat1', 'dong2', 'dong4', 'devao0', 'de0', 'de1', 'de2', 'dera0', '@cai0', '@cai1', 'dong0', '@sen0', '@sen1', 'dong3'],
    nhac: ['su-lang-dong', 'tha-dieu', 'trau-la'], dieu: true, roi: [['#f3d488', '#dfae4a', '#f7e6a8'], 2],
    thu: [{ ten: 'trau', cao: 1.6, s: 58, x: 5.6, r: 1.4, viec: ['an', 'dung'] }, { ten: 'vit', cao: 0.42, s: 292, x: 3.8, r: 0.8, viec: ['dung', 'an'] }, { ten: 'gamai', cao: 0.5, s: 12, x: -3.4, r: 0.9, viec: ['an', 'dung'] }],
  },
];
