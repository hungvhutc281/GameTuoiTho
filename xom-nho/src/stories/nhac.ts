// Nhạc và tiếng động cho từng trang chuyện. Chuyện sử nào cũng có bản hào hùng riêng của thời đó; chuyện tuổi thơ thì êm như lời ru.
import { NHAC_SU } from '../am/nhac-su.ts';
import { khongKhi, phatSau, themNhac, type Ten, type TenNen, type TenNhac } from '../audio.ts';
import { chuyenDaTai, type Trang } from './kich-ban.ts';

const BAN: Record<string, TenNhac> = {
  h: 'hung-trang', x: 'xuat-quan', k: 'khai-hoan', t: 'tu-hao', n: 'trang-nghiem', l: 'lo-au', b: 'thuong-nho',
  d: 'dong-que', r: 'ru-em', o: 'hoi-lang', v: 'san-choi', e: 'dem-trang',
  // Chữ hoa là nhạc riêng của từng thời: Lạc Hồng, Mê Linh, Bạch Đằng, Nam quốc sơn hà, hào khí Đông A, Lam Sơn, Tây Sơn, Cần Vương, Việt Nam, biển Đảo
  L: 'su-lac-hong', M: 'su-me-linh', B: 'su-bach-dang', Q: 'su-nam-quoc', A: 'su-dong-a', S: 'su-lam-son', T: 'su-tay-son', C: 'su-can-vuong', V: 'su-viet-nam', D: 'su-bien-dao',
};
themNhac(NHAC_SU);

/** Mười chữ cho mười trang, mỗi chữ là một bản nhạc ở bảng trên. */
const NHAC: Record<string, string> = {
  'con-rong-chau-tien': 'LnLddonkbL', 'son-tinh-thuy-tinh': 'nonlnLLLLd', 'an-tiem': 'ndlbdddodk', 'lang-lieu': 'nodedddrnL', 'thanh-giong': 'drlnLLLLLn',
  'van-lang': 'LdddoLnorL', 'co-loa': 'LlnLnLLlbb', 'hai-ba-trung': 'MlnbMMMMkb', 'ba-trieu': 'MlMlnMMMbr', 'van-xuan': 'SblnSkonlS',
  'phung-hung': 'SxlSSlSSkS', 'ngo-quyen': 'BlBnBBBBkB', 'dinh-bo-linh': 'dSoovnlSko', 'le-hoan': 'llBnBlBBdo', 'doi-do': 'QennnQkonQ',
  'nhu-nguyet': 'QQQlQnQQkQ', 'nguyen-hien': 'dddedndvvr', 'tran-quoc-toan': 'AllnnnAAAb', 'dien-hong': 'lnAnAnAAAA', 'tran-hung-dao': 'nAAAnBBBkB',
  'le-loi': 'lnSbbnSknS', 'luong-the-vinh': 'dvvdorndod', 'hoang-sa': 'DnbDnlDbnD', 'quang-trung': 'TlTToTTTkd', 'kinh-thanh-hue': 'QknQQnoxbV',
  'ham-nghi': 'lnCbCbnlbC', 'kim-dong': 'dlnCClnlbC', 'ba-dinh': 'blnVVVnkVV', 'dien-bien-phu': 'lVVVVlVVkV', 'mu-rom': 'bddvddldrd',
  'thong-nhat': 'bbVVVVkkdV', 'so-gao': 'drddrdveor', 'xom-nho': 'dvvdvrdred', 'hom-nay': 'dVoVdVndVk',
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

/** Chuyện viết sau thì mang sẵn dòng nhac: và tieng: trong tệp chuyện. */
const nhacCua = (id: string) => NHAC[id] ?? chuyenDaTai(id)?.nhac ?? '';
const tiengCua = (id: string, i: number) => (DONG[id] ?? chuyenDaTai(id)?.tieng)?.[i]?.split(' ') ?? [];

/** Trang này có đang phát nhạc riêng hào hùng không. */
export const hungTrang = (id: string, i: number) => /[A-Z]/.test(nhacCua(id)[i] ?? '');
/** Nhạc riêng của chuyện, nếu có. */
const RIENG = (id: string) => { const m = nhacCua(id).match(/[A-Z]/); return m ? BAN[m[0]] : null; };
const TO = 1; // nhạc hào hùng vang hơn hẳn nhạc nền khác; lúc có lời kể thì tự nhỏ lại

/** Đặt nhạc cho một trang rồi điểm vài tiếng động. `con` trả false khi người đọc đã sang trang khác. */
export function nhacTrang(id: string, i: number, t: Trang, con: () => boolean) {
  const sa = t.canh === 'sa', hung = hungTrang(id, i), nen: TenNen | null = t.the.includes('mua') ? 'mua' : t.the.includes('dem') && t.canh !== 'tran' ? 'dem' : sa ? null : CANH[t.canh] ?? 'lang';
  khongKhi(BAN[nhacCua(id)[i] ?? 'n'], nen, hung ? TO : 0.52, TRONG_NHA.has(t.canh) ? 0.18 : hung ? 0.3 : 0.42);
  let tre = 0.45;
  for (const s of tiengCua(id, i)) { void phatSau(LAM[s] ?? (s as Ten), { to: hung ? 0.68 : 0.55, tre }, con); tre += 1.1; }
}
/** Nhạc của bìa sách: chuyện sử thì nghe ngay bản của thời đó. */
export const nhacBia = (id: string) => { const r = RIENG(id); khongKhi(r ?? BAN[nhacCua(id)[0] ?? 'n'], 'lang', r ? 0.75 : 0.45, 0.2); };
export const nhacDo = (id: string) => khongKhi(RIENG(id) ?? BAN[/[dv]/.test(nhacCua(id)[0] ?? '') || /^(an-tiem|lang-lieu|mu-rom|xom-nho|hom-nay)$/.test(id) ? 'd' : 't'], null, 0.26);
/** Nghe xong chuyện: nhạc vang lên lần cuối. */
export const nhacKet = (id: string) => khongKhi(RIENG(id) ?? 'dong-que', null, RIENG(id) ? TO : 0.5);
