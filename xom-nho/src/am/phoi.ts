// Chỗ nào nghe nhạc gì, tiếng nền gì.
import { can, khongKhi, type TenNen, type TenNhac } from '../audio.ts';
import type { Part } from '../content.ts';

/** `im`: trò phải lắng nghe nhịp trống, tiếng gọi hay câu hát, nên vào ván thì tắt nhạc, chỉ còn tiếng nền. */
interface Phoi { nhac: TenNhac; nen: TenNen; im?: boolean; toNen?: number }

const TRO: Record<string, Phoi> = {
  'tron-tim-xom': { nhac: 'san-choi', nen: 'lang', im: true },
  'tat-lon': { nhac: 'san-choi', nen: 'san' },
  'nhay-day': { nhac: 'hoi-lang', nen: 'san', im: true },
  'dap-nieu': { nhac: 'hoi-lang', nen: 'hoi', im: true, toNen: 0.3 },
  'ban-bi': { nhac: 'san-choi', nen: 'san' },
  'tha-dieu': { nhac: 'dong-que', nen: 'gio' },
  'rong-ran': { nhac: 'san-choi', nen: 'san' },
  'danh-quay': { nhac: 'san-choi', nen: 'san' },
  'co-lau': { nhac: 'xuat-quan', nen: 'gio' },
  'tron-tim': { nhac: 'dem-trang', nen: 'dem', im: true },
  'keo-co': { nhac: 'thi-dau', nen: 'hoi', im: true, toNen: 0.6 },
  'lo-co': { nhac: 'san-choi', nen: 'lang' },
  'bat-de': { nhac: 'hoi-lang', nen: 'san', im: true, toNen: 0.22 },
  'chuyen': { nhac: 'hien-nha', nen: 've', im: true },
  'bach-dang': { nhac: 'hung-trang', nen: 'bien' },
  'o-an-quan': { nhac: 'hien-nha', nen: 've' },
  'danh-khang': { nhac: 'san-choi', nen: 'dong' },
  'treu-cho': { nhac: 'xom-nho', nen: 'lang' },
  'phao-giay': { nhac: 'hoi-lang', nen: 'hoi', im: true, toNen: 0.35 },
  'nem-bun': { nhac: 'san-choi', nen: 'dong' },
  'tam-song': { nhac: 'gieng-nuoc', nen: 'suoi', toNen: 0.55 },
  'be-ngo': { nhac: 'dong-que', nen: 'dong', im: true, toNen: 0.55 },
  'trom-oi': { nhac: 'dong-que', nen: 'lang', im: true, toNen: 0.5 },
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
const TOAN: Record<string, TenNen> = { 'keo-gau': 'lang', 'dem-dan': 'dong', 'di-cho': 'hoi', 'cau-tre': 'suoi', 'chia-banh': 'lua', 'ga-gay': 'lang' };
/** Trò có nhiều đoạn thì tự chọn nhạc cho từng đoạn. Rời trò là trả về như cũ. */
let doan: Phoi | null = null, dang: [Part, string, boolean, TenNen?] | null = null;
export function nhacDoan(p: Phoi | null) { doan = p; if (dang) khiMon(...dang); }
const MAC: Phoi = { nhac: 'san-choi', nen: 'san' };

/** Không khí của một trò, một món đồ chơi hay một bài toán. `choi` là đang trong ván, khác với lúc đang chọn mức. */
export function khiMon(part: Part, id: string, choi: boolean, nen?: TenNen) {
  void can('chung', ...(part === 'choi' ? ['san', 'not'] as const : part === 'tho' ? ['san', 'not', 'thu', ...(id === 'phao-giay' ? ['nghe' as const] : [])] as const : part === 'lam' ? ['nghe', 'san'] as const : []));
  if (part === 'toan') return khongKhi('gieng-nuoc', TOAN[id] ?? 'lang', 0.32, 0.35);
  if (part === 'lam') return khongKhi('hien-nha', 've', 0.34, 0.16);
  dang = [part, id, choi, nen]; const p = (choi && doan) || (TRO[id] ?? MAC), to = p.toNen ?? 0.4;
  khongKhi(choi && p.im ? null : p.nhac, nen ?? p.nen, choi ? 0.3 : 0.44, to);
}

/** Trang ngoài cùng và các trang danh sách. */
export function khiTrang(path: string) {
  const [, a, id] = path.split('/'); doan = null; dang = null;
  if (id && a !== 'chuyen') return khiMon(a as Part, id, false);
  if (a === 'chuyen') return; // trang chuyện tự chọn nhạc theo từng trang
  if (a === 'goc-da') return khongKhi('dong-que', 'lang', 0.5, 0.42);
  if (a === 'hien-nha') return khongKhi('hien-nha', 've', 0.48, 0.16);
  if (a === 'duong-lang') return khongKhi('san-choi', 'lang', 0.5, 0.42);
  if (a === 'gieng-nuoc') return khongKhi('gieng-nuoc', 'suoi', 0.48, 0.3);
  if (a === 'hop') return khongKhi('ru-em', 'dem', 0.5, 0.2);
  khongKhi('xom-nho', a === 'san-dinh' ? 'san' : 'lang', 0.5, 0.42);
}
