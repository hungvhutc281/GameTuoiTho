// Chỗ nào nghe nhạc gì, tiếng nền gì.
import { can, khiMoTieng, khongKhi, taiSan, type TenNen, type TenNhac } from '../audio.ts';
import { monOf, type Part } from '../content.ts';
import { doc, sanDoc, thoiDoc } from '../giong.ts';
import { NHAC } from './bang.ts';
import { hieuVao, sanHieu } from './hieu.ts';
import { CHAO, loiMoi } from './loi.ts';

/** `nhac` chỉ dùng khi món đó chưa có bài riêng. `im`: trò phải lắng nghe nhịp trống, tiếng gọi hay câu hát, nên vào ván thì tắt nhạc, chỉ còn tiếng nền. `khe`: trò rình, trốn thì nhạc chỉ thoảng qua cho nghe được tiếng động. */
interface Phoi { nhac: TenNhac; nen: TenNen; im?: boolean; khe?: boolean; toNen?: number }

const TRO: Record<string, Phoi> = {
  'tron-tim-xom': { nhac: 'san-choi', nen: 'lang', khe: true },
  'tat-lon': { nhac: 'san-choi', nen: 'san' },
  'nhay-day': { nhac: 'hoi-lang', nen: 'san', im: true },
  'dap-nieu': { nhac: 'hoi-lang', nen: 'hoi', im: true, toNen: 0.3 },
  'ban-bi': { nhac: 'san-choi', nen: 'san' },
  'tha-dieu': { nhac: 'dong-que', nen: 'gio', im: true }, // trong ván thì sáo diều tự hát, xem sao-dieu.ts
  'rong-ran': { nhac: 'san-choi', nen: 'san' },
  'danh-quay': { nhac: 'san-choi', nen: 'san' },
  'co-lau': { nhac: 'xuat-quan', nen: 'gio' },
  'tron-tim': { nhac: 'dem-trang', nen: 'dem', khe: true },
  'keo-co': { nhac: 'thi-dau', nen: 'hoi', im: true, toNen: 0.6 },
  'lo-co': { nhac: 'san-choi', nen: 'lang' },
  'bat-de': { nhac: 'hoi-lang', nen: 'san', im: true, toNen: 0.22 },
  'chuyen': { nhac: 'hien-nha', nen: 've', khe: true },
  'bach-dang': { nhac: 'hung-trang', nen: 'bien' },
  'o-an-quan': { nhac: 'hien-nha', nen: 've' },
  'danh-khang': { nhac: 'san-choi', nen: 'dong' },
  'treu-cho': { nhac: 'xom-nho', nen: 'lang' },
  'phao-giay': { nhac: 'hoi-lang', nen: 'hoi', im: true, toNen: 0.35 },
  'nem-bun': { nhac: 'san-choi', nen: 'dong' },
  'dot-rom': { nhac: 'tha-dieu', nen: 'dong', khe: true, toNen: 0.5 },
  'di-bo': { nhac: 'dung-dang', nen: 'lang', toNen: 0.5 },
  'tam-song': { nhac: 'gieng-nuoc', nen: 'suoi', toNen: 0.55 },
  'be-ngo': { nhac: 'dong-que', nen: 'dong', khe: true, toNen: 0.55 },
  'trom-oi': { nhac: 'dong-que', nen: 'lang', khe: true, toNen: 0.5 },
  'da-cau': { nhac: 'san-choi', nen: 'san' },
  'ca-kheo': { nhac: 'hoi-lang', nen: 'hoi' },
  'bao-bo': { nhac: 'thi-dau', nen: 'hoi' },
  'cuop-co': { nhac: 'thi-dau', nen: 'hoi' },
  'nhay-sap': { nhac: 'hoi-lang', nen: 'lua', im: true },
  'dung-dang': { nhac: 'san-choi', nen: 'dong', im: true },
  'keo-cua': { nhac: 'hien-nha', nen: 'lang', im: true },
  'bac-kim-thang': { nhac: 'dong-que', nen: 'dong', im: true, toNen: 0.3 },
  'danh-phet': { nhac: 'thi-dau', nen: 'hoi' },
  'dau-vat': { nhac: 'thi-dau', nen: 'hoi', im: true, toNen: 0.6 },
  'danh-du': { nhac: 'hoi-lang', nen: 'hoi' },
  'day-gay': { nhac: 'thi-dau', nen: 'hoi' },
};
const TOAN: Record<string, TenNen> = { 'keo-gau': 'lang', 'dem-dan': 'dong', 'di-cho': 'hoi', 'cau-tre': 'suoi', 'chia-banh': 'lua', 'ga-gay': 'lang',
  'nghe-dem': 'gio', 'cho-lon': 'lang', 'meo-ca': 've', 'chim-se': 'lang', 'nhat-trung': 'lang', 'de-qua-cau': 'suoi', 'ech-nhay': 'suoi', 'ong-hoa': 'dong', 'tau-hoa': 'dong', 'xe-khach': 'hoi',
  'cho-xuong': 'lang', 'dieu-hinh': 'gio', 'lat-san': 'san', 'can-dua': 'hoi', 'voi-tam': 'suoi', 'ngua-dua': 'gio', 'cu-dem': 'dem', 'boc-lich': 'hoi', 'ruoc-den': 'dem', 'boc-bi': 'san' };
/** Bài toán nào chưa có bài riêng thì mượn một bài quen, không bài nào trùng bài nào. */
const NHAC_TOAN: Record<string, TenNhac> = {
  'nghe-dem': 'ru-em', 'cho-lon': 'dung-dang', 'meo-ca': 'hien-nha', 'chim-se': 'dong-que', 'nhat-trung': 'san-choi', 'de-qua-cau': 'bac-kim-thang', 'ech-nhay': 'lo-co', 'ong-hoa': 'da-cau', 'tau-hoa': 'thi-dau', 'xe-khach': 'xom-nho',
  'cho-xuong': 'bat-de', 'dieu-hinh': 'tha-dieu', 'lat-san': 'hoi-lang', 'can-dua': 'dap-nieu', 'voi-tam': 'bao-bo', 'ngua-dua': 'co-lau', 'cu-dem': 'dem-trang', 'boc-lich': 'danh-du', 'ruoc-den': 'den-ong-sao', 'boc-bi': 'ban-bi',
};
const LAM: Record<string, TenNen> = { 'banh-chung': 'lua', 'dau-lan': 'hoi', 'qua-con': 'hoi', 'neu-nho': 'gio', 'dieu-giay': 'gio', 'dieu-sao': 'gio', 'thuyen-giay': 'suoi', 'trong-lon': 'hoi', 'den-ong-sao': 'dem' };
/** Bài riêng của từng món: trùng tên với món đó, xem cong-cu/am-thanh/dongdao.py. */
const rieng = (id: string, thay: TenNhac): TenNhac => (id in NHAC ? (id as TenNhac) : thay);
/** Nhạc lúc bị rượt trong game 9x: mỗi trò một bài chạy khác nhau. */
const DUOI: Record<string, TenNhac> = { 'treu-cho': 'cuop-co', 'trom-oi': 'thi-dau', 'be-ngo': 'danh-phet', 'tam-song': 'bao-bo', 'nem-bun': 'bat-de', 'phao-giay': 'dau-vat' };
/** Trò có nhiều đoạn thì tự chọn nhạc cho từng đoạn. Rời trò là trả về như cũ. */
let doan: Phoi | null = null, dang: [Part, string, boolean, TenNen?] | null = null;
export function nhacDoan(p: Phoi | null) { doan = p; if (dang) khiMon(...dang); }
const MAC: Phoi = { nhac: 'san-choi', nen: 'san' };

/** Không khí của một trò, một món đồ chơi hay một bài toán. `choi` là đang trong ván, khác với lúc đang chọn mức. */
export function khiMon(part: Part, id: string, choi: boolean, nen?: TenNen) {
  void can('chung', ...(part === 'choi' ? ['san', 'not'] as const : part === 'tho' ? ['san', 'not', 'thu', ...(id === 'phao-giay' || id === 'dot-rom' || id === 'di-bo' ? ['nghe' as const] : [])] as const : part === 'lam' ? ['nghe', 'san', 'not'] as const : ['san', 'not'] as const));
  if (part === 'toan') { const nghe = id === 'nghe-dem'; return khongKhi(NHAC_TOAN[id] ?? rieng(id, 'gieng-nuoc'), TOAN[id] ?? 'lang', nghe ? 0.09 : 0.3, nghe ? 0.1 : 0.35); } // trò nghe tiếng thì nhạc chỉ thoảng qua
  if (part === 'lam') return khongKhi(rieng(id === 'dieu-sao' ? 'tha-dieu' : id, 'hien-nha'), LAM[id] ?? 've', 0.36, 0.16);
  dang = [part, id, choi, nen]; const chay = choi ? doan : null, p = chay || (TRO[id] ?? MAC), to = p.toNen ?? 0.4;
  khongKhi(choi && p.im ? null : chay ? DUOI[id] ?? p.nhac : rieng(id, p.nhac), nen ?? p.nen, choi ? (p.khe ? 0.13 : 0.3) : 0.44, to);
}

const daChao = new Set<string>();
/** Khu nào vào lần đầu trong buổi chơi thì nghe tiếng của khu đó rồi nghe lời chào; trang của một món thì nghe tên món. */
function chao(path: string) {
  const [, a, id, them] = path.split('/'), con = () => (location.hash.slice(1) || '/') === path;
  if (id) { const m = a === 'lam' && !them ? monOf('lam', id) : undefined; if (m) doc(loiMoi('lam', m), { tre: 0.3 }); return; }
  if (!CHAO[a] || daChao.has(a)) return;
  if (taiSan()) setTimeout(() => { sanHieu(a); sanDoc(CHAO[a]); }); // nhường nhạc nền tải trước
  khiMoTieng(() => setTimeout(() => { if (!con() || daChao.has(a) || document.querySelector('.ung-ho')) return; daChao.add(a); hieuVao(a, con); doc(CHAO[a], { tre: a === 'san-dinh' ? 1.5 : 1.9 }); }, 200));
}

/** Trang ngoài cùng và các trang danh sách. */
export function khiTrang(path: string) {
  const [, a, id] = path.split('/'); doan = null; dang = null; thoiDoc(); chao(path);
  if (id && a !== 'chuyen') return khiMon(a as Part, id, false);
  if (a === 'chuyen') return; // trang chuyện tự chọn nhạc theo từng trang
  if (a === 'goc-da') return khongKhi('dong-que', 'lang', 0.5, 0.42);
  if (a === 'hien-nha') return khongKhi('hien-nha', 've', 0.48, 0.16);
  if (a === 'duong-lang') return khongKhi('san-choi', 'lang', 0.5, 0.42);
  if (a === 'gieng-nuoc') return khongKhi('gieng-nuoc', 'suoi', 0.48, 0.3);
  if (a === 'hop') return khongKhi('ru-em', 'dem', 0.5, 0.2);
  if (a === 'san-dinh') return khongKhi('hoi-lang', 'san', 0.44, 0.42);
  khongKhi('xom-nho', 'lang', 0.5, 0.42);
}
