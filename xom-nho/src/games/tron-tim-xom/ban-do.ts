// Bốn bản đồ của Trốn tìm cả xóm: đồ vật đặt ở đâu, cái nào chắn đường, cái nào che mắt, cái nào chui vào nấp được.
// Tệp này chỉ có số liệu, hình 3D của từng món nằm ở dung.ts.

/** Nửa cạnh sân chơi, tính bằng mét. */
export const S = 16;

/** Khối chắn: tròn (r) hoặc hộp xoay (w, d, q). `che` là cao quá đầu, mắt không nhìn xuyên được. */
export interface Khoi { x: number; z: number; r?: number; w?: number; d?: number; q?: number; che: boolean }
export interface Loai {
  khoi?: { x?: number; z?: number; r?: number; w?: number; d?: number; che?: boolean }[];
  /** Chỗ nấp: bán kính, chứa mấy bạn, tên gọi. `che` là cao, chắn được ánh mắt. */
  nap?: { r: number; suc: number; ten: string; che?: boolean };
}

export const LOAI: Record<string, Loai> = {
  // Chui vào nấp được
  rom: { nap: { r: 1.05, suc: 2, ten: 'đống rơm', che: true } },
  tre: { nap: { r: 1.1, suc: 2, ten: 'bụi tre', che: true } },
  chuoi: { nap: { r: 1.1, suc: 2, ten: 'khóm chuối', che: true } },
  bui: { nap: { r: 0.95, suc: 1, ten: 'bụi dâm bụt', che: true } },
  lau: { nap: { r: 1.05, suc: 2, ten: 'đám lau', che: true } },
  ngo: { nap: { r: 1.15, suc: 2, ten: 'luống ngô', che: true } },
  lua: { nap: { r: 1.15, suc: 1, ten: 'ruộng lúa' } },
  sap: { nap: { r: 1, suc: 2, ten: 'gầm sạp hàng', che: true } },
  xe: { nap: { r: 1, suc: 1, ten: 'gầm xe bò' } },
  thuyen: { nap: { r: 1, suc: 1, ten: 'chiếc thuyền úp' } },
  nong: { nap: { r: 0.85, suc: 1, ten: 'cái nong to', che: true } },
  leu: { nap: { r: 1.05, suc: 2, ten: 'lều vịt', che: true } },
  chum: { nap: { r: 0.95, suc: 1, ten: 'dãy chum', che: true } },
  gian: { nap: { r: 1.25, suc: 2, ten: 'giàn bầu', che: true } },
  chong: { nap: { r: 0.95, suc: 1, ten: 'gầm chõng tre' } },
  thung: { nap: { r: 0.85, suc: 1, ten: 'chồng thúng', che: true } },
  sen: { nap: { r: 0.95, suc: 1, ten: 'đám khoai nước' } },
  // Chắn đường, chắn mắt
  da: { khoi: [{ r: 1.05, che: true }] },
  dinh: { khoi: [{ w: 8.4, d: 4.6, che: true }] },
  nha: { khoi: [{ w: 5.4, d: 3.5, che: true }] },
  bep: { khoi: [{ w: 3.2, d: 2.2, che: true }] },
  mieu: { khoi: [{ w: 2, d: 1.5, che: true }] },
  cong: { khoi: [{ x: -1.75, w: 1.3, d: 1, che: true }, { x: 1.75, w: 1.3, d: 1, che: true }] },
  tuong: { khoi: [{ w: 4, d: 0.42, che: true }] },
  rao: { khoi: [{ w: 3.4, d: 0.8, che: true }] },
  bia: { khoi: [{ w: 1, d: 0.6, che: true }] },
  trong: { khoi: [{ r: 0.75, che: true }] },
  cui: { khoi: [{ w: 2.2, d: 0.8, che: true }] },
  gach: { khoi: [{ w: 1.6, d: 0.9, che: true }] },
  trau: { khoi: [{ w: 0.9, d: 1.8, che: true }] },
  cay: { khoi: [{ r: 0.34 }] },
  cau: { khoi: [{ r: 0.22 }] },
  gieng: { khoi: [{ r: 0.85 }] },
  ao: { khoi: [{ w: 5, d: 3.4 }] },
  muong: { khoi: [{ w: 5, d: 1.3 }] },
  co: { khoi: [{ r: 0.2 }] },
  coi: { khoi: [{ r: 0.4 }] },
  ban: { khoi: [{ w: 2, d: 1 }] },
  bunhin: { khoi: [{ r: 0.2 }] },
  // Đi qua được, chỉ để đẹp
  cautre: {}, hoa: {}, ga: {}, dua: {}, chieu: {}, non: {}, ghe: {},
};

/** [món, x, z, góc xoay (độ), cỡ] */
export type Dat = [k: string, x: number, z: number, q?: number, s?: number];
export interface BanDo { ten: string; loi: string; /** Gốc cây cô Bống úp mặt vào đếm. */ goc: [number, number]; vat: Dat[] }

export const BAN_DO: BanDo[] = [
  {
    ten: 'Ngoài đồng', loi: 'Rơm, lúa, lau và lều vịt', goc: [0, 0],
    vat: [
      ['da', 0, -2.3, 0], ['chieu', 2.9, -1.4, 10],
      // Mương nước chảy ngang, có hai cầu tre
      ['muong', -13.5, 5.2], ['muong', -6.2, 5.2], ['muong', 1, 5.2], ['muong', 6, 5.2], ['muong', 13.5, 5.2], ['cautre', -9.85, 5.2], ['cautre', -2.6, 5.2], ['cautre', 9.75, 5.2],
      // Ruộng lúa chín
      ['lua', -12.5, -4], ['lua', -10.4, -4], ['lua', -12.5, -6.1], ['lua', -10.4, -6.1], ['lua', 9.6, 9.6], ['lua', 11.7, 9.6], ['lua', 9.6, 11.7], ['lua', 11.7, 11.7], ['lua', -4.4, 10.8], ['lua', -2.3, 10.8], ['lua', -4.4, 12.9], ['lua', -2.3, 12.9],
      ['rom', -5.6, -3.8], ['rom', 6.2, -4.6], ['rom', 4.4, 8.4], ['rom', -11.6, 1.4], ['rom', 12.6, 1.6], ['rom', -8.4, 8.6],
      ['lau', -3.2, -11.6], ['lau', 3.6, -12.4], ['lau', 13.4, -9.8], ['lau', -13.6, 13.2], ['lau', 6.4, 13.6],
      ['leu', 9.4, -10.6, -20], ['leu', -13, 9.2, 30], ['tre', -8.6, -12.8], ['tre', 13.2, 14], ['tre', -14, -12.6],
      ['thuyen', 9.6, 2.8, 25], ['thuyen', -5.4, 3, -15], ['sen', 3.2, 3.4], ['sen', 13, 7.2], ['xe', 1.6, -7.6, 60],
      ['trau', -8.4, -8.4, 60], ['trau', 5.4, 1, -70], ['bunhin', -11.4, -8.2, 20], ['bunhin', 13.6, 10.6, -30], ['cui', 9.4, -3.2, 90], ['mieu', -1.6, -14.4, 0],
      ['cay', 10.6, -6.6], ['cay', -2.4, 8.2], ['cau', -6.4, -6.6], ['cau', 14.4, -2.4], ['cau', 1, 14.4], ['hoa', 5, -9.6], ['hoa', -7, 0.6], ['hoa', 8, 7.2], ['ga', 3.6, -4.4], ['ga', -9.6, -1.2],
    ],
  },
  {
    ten: 'Sân đình', loi: 'Đình, giếng, bia đá, bờ tường', goc: [0, 1.6],
    vat: [
      ['dinh', 0, -9.4], ['da', 0, -0.7, 0], ['chieu', 2.9, 0.3, -10], ['cong', 0, 13.4],
      ['tuong', -4.4, 13.4], ['tuong', 4.4, 13.4], ['tuong', -12.4, 13.4], ['tuong', 12.4, 13.4], ['tuong', -13.4, -2, 90], ['tuong', 13.4, -2, 90], ['tuong', -7.6, 6.8, 90], ['tuong', 7.8, 5.6, 90],
      ['gieng', 9.8, -1.6], ['ao', -11.2, 8.4], ['sen', -8, 9.6], ['sen', -13.2, 5.8], ['co', 5.8, -4.6], ['trong', -5.8, -6], ['trong', 5.8, -7.2],
      ['bia', -9, -4.8, 15], ['bia', -10.6, -4.2, 15], ['bia', 9.4, -5.6, -15], ['bia', 11, -5, -15], ['mieu', -12.6, -11.4, 20], ['mieu', 12.8, 9.4, -25],
      ['bui', -4.6, -4], ['bui', 3.6, -5.2], ['bui', -5.4, 10.6], ['bui', 5.6, 10.8], ['bui', 12.4, 1.8], ['bui', -10.4, 0.6], ['bui', -13.6, 11.2],
      ['tre', -13.4, -14], ['tre', -7.4, -13.8], ['tre', 7.6, -13.8], ['tre', 13.4, -13.6], ['tre', 14, 5.8],
      ['chuoi', 10.4, -10.4], ['chuoi', -9.4, -9], ['chuoi', 9.8, 11.4], ['chum', 6.4, -1.8, 90], ['chum', -6, 1.8, 70], ['nong', -3.4, 7.2, 20], ['nong', 9.6, 3.8, -40], ['sap', 3.6, 6.4, 10], ['sap', -9.6, 13.8 - 2.6, 0], ['xe', 4.6, 14.6 - 7.2, 90],
      ['rom', -13.6, 1.8], ['rom', 13.2, 12.8], ['thung', 0.4, -5, 0], ['chong', -2.8, -14.2, 0], ['chong', 3.4, -14.2, 0],
      ['cay', 7.6, 8.8], ['cau', -3.8, 12], ['cau', 3.8, 12], ['cau', -6.6, -11.8], ['cau', 6.6, -11.8], ['hoa', -2.2, 9.4], ['hoa', 11, 7], ['ga', 5.4, 2.6], ['ga', -8.6, 3.6], ['ghe', 3.2, 1.8],
    ],
  },
  {
    ten: 'Nhà vườn', loi: 'Vườn chuối, giàn bầu, chum nước', goc: [0.6, 2.4],
    vat: [
      ['nha', -1.6, -6.6], ['bep', -9, -7.6, 90], ['da', 0.6, 0.6, 0, 0.72], ['chieu', 3.4, 1.2, 0], ['cong', 0.4, 13.6, 0, 0.8],
      ['rao', -3.8, 13.6], ['rao', -7.4, 13.6], ['rao', -11, 13.6], ['rao', 4.6, 13.6], ['rao', 8.2, 13.6], ['rao', 11.8, 13.6], ['rao', -6.4, 6.6, 90], ['rao', 6.8, -9, 90], ['rao', 7, 7.8, 90],
      ['ao', 11, 3.6], ['sen', 8, 5.6], ['sen', 13.6, 6.4], ['sen', 7.8, 1.4], ['gieng', -5.4, -1.8], ['coi', -3.4, -2.8], ['ban', 1.8, -3.2, 0],
      ['chuoi', 9.8, -11.6], ['chuoi', 12.6, -12.8], ['chuoi', 12.4, -9.2], ['chuoi', 10, -8.2], ['chuoi', -13.2, 4.6],
      ['gian', -10.8, 1], ['gian', -10.6, 9.4], ['gian', 4.2, 8.4], ['ngo', -13.4, -12.6], ['ngo', -10.9, -13], ['ngo', -13.6, -10.2], ['ngo', 13.2, 11], ['ngo', 10.8, 11.2],
      ['bui', -3.6, 10.8], ['bui', 3.4, 11.4], ['bui', 6.4, -4.6], ['bui', -13.6, -4], ['bui', 13.6, -1.8], ['tre', 14, -5.4], ['tre', -14, 12],
      ['chum', 2.4, -8, 90], ['chum', -7, -4.2, 0], ['nong', -4.6, -9.6, 180], ['nong', -9.4, -4.2, 20], ['rom', -7.8, -12], ['rom', 9.4, -3.2], ['rom', -2.6, 6.2], ['chong', 4.4, -5.4, 90], ['chong', -5.6, 3, 0], ['thung', -11.4, -7.4, 0], ['xe', 0.4, 9.4, 80],
      ['cui', -12, -5.8, 0], ['cui', 4.6, -11.6, 90], ['cay', 6, -13], ['cay', -8.6, 5], ['cay', 10, 8.6], ['cau', -4.6, -4.4], ['cau', 1.6, -4.4], ['cau', 2.6, 13], ['hoa', -1, -12], ['hoa', 4.8, 4.6], ['hoa', -7.6, 11], ['ga', -6.6, 0.4], ['ga', 5.6, -1.6], ['ga', -9, -10.4],
    ],
  },
  {
    ten: 'Chợ quê', loi: 'Sạp hàng, xe bò, chồng thúng', goc: [0, 1.4],
    vat: [
      ['da', 0, -0.9, 0], ['chieu', 2.9, 0.1, 0], ['cong', 0, 13.8, 0], ['tuong', -5, 13.8], ['tuong', 5, 13.8],
      ['sap', -5, -4.4], ['sap', -8.6, -4.4], ['sap', -12.2, -4.4], ['sap', 5, -4.4], ['sap', 8.6, -4.4], ['sap', 12.2, -4.4], ['sap', -5, 5.4, 180], ['sap', -9, 5.4, 180], ['sap', 5, 5.4, 180], ['sap', 9, 5.4, 180],
      ['ban', -5, -8, 0], ['ban', -10.4, -8, 0], ['ban', 5.4, -8, 0], ['ban', 10.4, -8, 0], ['nha', 0, -12.4], ['mieu', 13.4, -13.4, -30], ['bep', -13.2, -12.6, 40],
      ['thung', -7, -8.2], ['thung', 7.8, -8.2], ['thung', -12.8, 1], ['thung', 12.8, 1.4], ['thung', 2.2, 9.6], ['thung', -2.8, -8.8],
      ['nong', -13, 7.6, 60], ['nong', 13, 7.4, -60], ['nong', 3.4, -9.6, 10], ['chum', -3.8, 9.8, 0], ['chum', 13.4, -8.6, 90], ['chum', -13.8, -8, 90],
      ['xe', -7.2, 9.6, 80], ['xe', 7.4, 9.6, -80], ['xe', -9.2, 0.4, 0], ['xe', 9.4, 0.6, 0], ['chong', -6.2, -12.6, 0], ['chong', 6.6, -12.4, 0],
      ['tre', -14, 13.6], ['tre', 14, 13.4], ['bui', -10.6, 13.2], ['bui', 10.4, 13], ['bui', -9.4, -14], ['rom', 10.2, -14], ['chuoi', -14, 3.8], ['chuoi', 14, 4.2],
      ['gieng', 5, 1], ['gach', -5.2, 1.2, 20], ['gach', 3.8, -1.6, -30], ['trau', -11.6, 9.6, 30], ['trau', 11.8, 10.4, -40], ['cay', -2.4, 5], ['cay', 6.8, 2.8], ['cau', -3.4, 12.4], ['cau', 3.4, 12.4], ['co', 2.6, -6.4],
      ['dua', -3, -5.2], ['dua', 7, -5.6], ['dua', -7, 6.8], ['non', 3, 5.8], ['non', -10.6, -5.6], ['non', 10.8, 6.6], ['hoa', -1.4, 11], ['ga', 1.8, -3.6], ['ga', -6.8, 2.8], ['ghe', -2.6, -2.4],
    ],
  },
];
