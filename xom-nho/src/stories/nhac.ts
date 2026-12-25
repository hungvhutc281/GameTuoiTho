// Nhạc và tiếng động cho từng trang chuyện. Chuyện sử thì hào hùng, trang trọng; chuyện tuổi thơ thì êm như lời ru.
import { khongKhi, phatSau, type Ten, type TenNen, type TenNhac } from '../audio.ts';
import type { Trang } from './kich-ban.ts';

const BAN: Record<string, TenNhac> = {
  h: 'hung-trang', x: 'xuat-quan', k: 'khai-hoan', t: 'tu-hao', n: 'trang-nghiem', l: 'lo-au', b: 'thuong-nho',
  d: 'dong-que', r: 'ru-em', o: 'hoi-lang', v: 'san-choi', e: 'dem-trang',
};

/** Mười chữ cho mười trang, mỗi chữ là một bản nhạc ở bảng trên. */
const NHAC: Record<string, string> = {
  'con-rong-chau-tien': 'nnhddonkbt', 'son-tinh-thuy-tinh': 'nonlnxhhhd', 'an-tiem': 'ndlbdddodk', 'lang-lieu': 'nodedddrnk', 'thanh-giong': 'drlnxxhhhn',
  'van-lang': 'ndddoxnort', 'co-loa': 'xlntnxhlbb', 'hai-ba-trung': 'nlnbxxhhkb', 'ba-trieu': 'nlxlnxhhbr', 'van-xuan': 'nblnhkonlx',
  'phung-hung': 'nxlxhlxhkt', 'ngo-quyen': 'nlxnxxhhkt', 'dinh-bo-linh': 'dxoovnlhko', 'le-hoan': 'llxnxlhtdo', 'doi-do': 'dennnxkont',
  'nhu-nguyet': 'nhxlhnthkt', 'nguyen-hien': 'dddedndvvr', 'tran-quoc-toan': 'xllnnnxxhb', 'dien-hong': 'lnxnxnkhxt', 'tran-hung-dao': 'nxxhnxhhkt',
  'le-loi': 'lnxbbnhknt', 'luong-the-vinh': 'dvvdorndod', 'hoang-sa': 'nnbxnltbnt', 'quang-trung': 'nlxxohhhkd', 'kinh-thanh-hue': 'tknxtnoxbt',
  'ham-nghi': 'lnhbxbnlbt', 'kim-dong': 'dlnxxlnlbt', 'ba-dinh': 'blnxttnktk', 'dien-bien-phu': 'lxxxhlxhkt', 'mu-rom': 'bddvddldrd',
  'thong-nhat': 'bbxhxhkkdt', 'so-gao': 'drddrdveor', 'xom-nho': 'dvvdvrdred', 'hom-nay': 'dtotdtndtk',
};

/** Tiếng động khi mở trang, tính từ trang 0. Hai tiếng thì tiếng sau nối theo tiếng trước. */
const DONG: Record<string, Record<number, string>> = {
  'con-rong-chau-tien': { 1: 'songbien', 2: 'songbien guom', 5: 'trong reo', 7: 'cuoi', 9: 'cong' },
  'son-tinh-thuy-tinh': { 1: 'trong', 3: 'sam', 5: 'voi nguahi gagay', 6: 'songbien', 7: 'sam songbien', 8: 'go2 sam' },
  'an-tiem': { 3: 'songbien', 5: 'chimbay', 8: 'songbien', 9: 'trong reo' },
  'lang-lieu': { 1: 'reo', 4: 'gagay', 6: 'go2 go2', 9: 'trong reo' },
  'thanh-giong': { 0: 'chimhot', 2: 'trong trong', 5: 'bua bua bua', 6: 'nguahi', 7: 'nguaphi quanreo', 8: 'tre quanreo', 9: 'nguahi' },
  'van-lang': { 0: 'trong', 2: 'trau', 3: 'go2 go2', 4: 'cheo', 5: 'bua bua', 7: 'trong reo', 9: 'trong cong' },
  'co-loa': { 0: 'go2', 1: 'sam', 2: 'nuoc', 4: 'cong', 5: 'bua bua', 6: 'ten quanreo', 9: 'nguaphi songbien' },
  'hai-ba-trung': { 1: 'nguaphi', 4: 'trong trong quanreo', 6: 'voi trong', 7: 'guom quanreo', 8: 'cong reo' },
  'ba-trieu': { 1: 'voi', 2: 'voi nuoc', 5: 'trong quanreo', 6: 'cong voi', 7: 'guom voi quanreo' },
  'van-xuan': { 0: 'trong', 4: 'trong quanreo', 5: 'cong trong', 7: 'mo mo', 8: 'cheo', 9: 'ech' },
  'phung-hung': { 1: 'trau', 6: 'trong quanreo', 7: 'trong quanreo', 8: 'reo' },
  'ngo-quyen': { 1: 'nguaphi', 4: 'go2', 5: 'bua nuoc', 6: 'trong quanreo', 7: 'dut nuoc quanreo', 8: 'quanreo', 9: 'trong reo' },
  'dinh-bo-linh': { 1: 'trau reo', 2: 'reo', 4: 'trau', 5: 'nuoc', 7: 'guom quanreo', 8: 'cong trong', 9: 'reo' },
  'le-hoan': { 1: 'nguaphi', 2: 'quanreo', 4: 'go2 bua', 6: 'guom quanreo', 8: 'trau', 9: 'trong' },
  'doi-do': { 0: 'mo mo', 1: 'ech', 5: 'cheo', 6: 'cong', 7: 'reo' },
  'nhu-nguyet': { 1: 'trong quanreo', 2: 'go2', 4: 'nuoc quanreo', 6: 'cong', 7: 'cheo guom quanreo', 8: 'trong' },
  'nguyen-hien': { 1: 'mo', 2: 'trau', 3: 'ech', 4: 'co', 6: 'cuoi', 8: 'cuoi reo' },
  'tran-quoc-toan': { 0: 'ten', 2: 'dap', 5: 'oa', 7: 'guom guom', 8: 'nguahi quanreo guom' },
  'dien-hong': { 0: 'nguaphi', 5: 'trong', 6: 'quanreo trong', 7: 'trong quanreo' },
  'tran-hung-dao': { 1: 'trong', 2: 'nuoc', 3: 'no quanreo', 5: 'go2 bua', 6: 'trong quanreo', 7: 'dut nuoc quanreo', 8: 'trong reo' },
  'le-loi': { 1: 'nuoc', 2: 'trong quanreo', 4: 'nguaphi', 6: 'guom quanreo', 7: 'cong reo', 9: 'nuoc' },
  'luong-the-vinh': { 1: 'reo', 2: 'oa', 3: 'nuoc', 4: 'reo', 7: 'voi', 8: 'ga' },
  'hoang-sa': { 0: 'songbien', 3: 'cheo songbien', 5: 'sam songbien', 6: 'songbien', 8: 'trong' },
  'quang-trung': { 2: 'trong quanreo', 3: 'nguaphi', 4: 'reo', 5: 'trong trong', 6: 'voi no quanreo', 7: 'nguahi nguaphi', 8: 'trong reo' },
  'kinh-thanh-hue': { 1: 'trong', 3: 'go2 bua', 4: 'cong', 6: 'trongcon chum', 9: 'reo' },
  'ham-nghi': { 2: 'no no', 4: 'trong', 5: 'sam', 8: 'songbien' },
  'kim-dong': { 0: 'chimhot', 2: 'chimhot', 7: 'cho', 8: 'nuoc' },
  'ba-dinh': { 3: 'reo', 4: 'gagay', 7: 'reo reo', 9: 'phaohoa phaohoa' },
  'dien-bien-phu': { 4: 'quanreo', 6: 'cuoc', 7: 'no no', 8: 'quanreo reo', 9: 'reo' },
  'mu-rom': { 1: 'ga', 3: 'cuoi', 4: 'chimhot', 6: 'cong', 9: 'cuoi' },
  'thong-nhat': { 5: 'quanreo', 6: 'reo', 7: 'reo votay', 9: 'coi' },
  'so-gao': { 2: 'gagay', 6: 'cuoi', 7: 'reo', 8: 'ga' },
  'xom-nho': { 0: 'cuoi', 1: 'cuoi', 3: 'reo', 4: 'troi', 7: 'ga', 8: 'votay reo', 9: 'cuoi' },
  'hom-nay': { 0: 'cuoi', 2: 'trong reo', 3: 'songbien', 9: 'phaohoa phaohoa' },
};
const LAM: Record<string, Ten> = { cuoc: 'boc' };

/** Tiếng nền theo cảnh; giờ và thời tiết được ưu tiên hơn. */
const CANH: Record<string, TenNen> = {
  bien: 'bien', thuyen: 'bien', dao: 'bien', thuycung: 'bien', song: 'suoi', ho: 'suoi', ben: 'suoi', rung: 'dong', nui: 'gio', doi: 'gio', dinhnui: 'gio', hang: 'suoi', tran: 'tran',
  dong: 'dong', lang: 'lang', san: 'lang', nha: 'lang', khu: 'lang', lop: 'san', cho: 'hoi', pho: 'hoi', quangtruong: 'hoi', phomoi: 'hoi', lo: 'lua', dinh: 'lang', chua: 'lang', trai: 'gio', cung: 'lang', phu: 'lang', kinh: 'lang', thanh: 'gio',
};
const TRONG_NHA = new Set(['cung', 'phu', 'nha', 'dinh', 'thuycung', 'ham']);

/** Đặt nhạc cho một trang rồi điểm vài tiếng động. `con` trả false khi người đọc đã sang trang khác. */
export function nhacTrang(id: string, i: number, t: Trang, con: () => boolean) {
  const sa = t.canh === 'sa', nen: TenNen | null = t.the.includes('mua') ? 'mua' : t.the.includes('dem') && t.canh !== 'tran' ? 'dem' : sa ? null : CANH[t.canh] ?? 'lang';
  khongKhi(BAN[NHAC[id]?.[i] ?? 'n'], nen, 0.5, TRONG_NHA.has(t.canh) ? 0.18 : 0.42);
  let tre = 0.45;
  for (const s of DONG[id]?.[i]?.split(' ') ?? []) { void phatSau(LAM[s] ?? (s as Ten), { to: 0.55, tre }, con); tre += 1.1; }
}
/** Nhạc của bìa sách và lúc trả lời câu hỏi. */
export const nhacBia = (id: string) => khongKhi(BAN[NHAC[id]?.[0] ?? 'n'], 'lang', 0.42, 0.25);
export const nhacDo = (id: string) => khongKhi(BAN[/[dv]/.test(NHAC[id]?.[0] ?? '') || /^(an-tiem|lang-lieu|mu-rom|xom-nho|hom-nay)$/.test(id) ? 'd' : 't'], null, 0.26);
