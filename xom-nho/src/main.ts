import '@fontsource/bungee/vietnamese-400.css';
import '@fontsource/bungee/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import './styles.css';
import './man-hinh.ts';
import { khiTrang } from './am/phoi.ts';
import { can, nhuongLoi, sfx } from './audio.ts';
import { KHU, PARTS, monOf, type Part } from './content.ts';
import { napNguoi } from './art/nguoi-that.ts';
import { napVat } from './art/vat-that.ts';
import type { TenThu } from './thu/thu.ts';
import { coTen, hoiTen } from './ho-ten.ts';
import { home } from './pages/home.ts';
import { veNutAm } from './am-luong.ts';
import { moCong } from './mo-cong.ts';
import { ghiKhach, ghiMon } from './so-khach.ts';

type Cleanup = void | (() => void);
type Page = (root: HTMLElement) => Cleanup | Promise<Cleanup>;

// Trò chơi và trang phụ chỉ tải khi mở tới, nên trang đầu luôn nhẹ.
const GAMES: Record<string, () => Promise<{ mount(root: HTMLElement): Cleanup }>> = {
  'tat-lon': () => import('./games/tat-lon/index.ts'),
  'nhay-day': () => import('./games/nhay-day.ts'),
  'dap-nieu': () => import('./games/dap-nieu.ts'),
  'ban-bi': () => import('./games/ban-bi/index.ts'),
  'tha-dieu': () => import('./games/tha-dieu.ts'),
  'rong-ran': () => import('./games/rong-ran.ts'),
  'danh-quay': () => import('./games/danh-quay.ts'),
  'co-lau': () => import('./games/co-lau.ts'),
  'bach-dang': () => import('./games/bach-dang.ts'),
  'o-an-quan': () => import('./games/o-an-quan/index.ts'),
  'tron-tim': () => import('./games/tron-tim.ts'),
  'tron-tim-xom': () => import('./games/tron-tim-xom/index.ts'),
  'keo-co': () => import('./games/keo-co.ts'),
  'lo-co': () => import('./games/lo-co.ts'),
  'bat-de': () => import('./games/bat-de.ts'),
  'chuyen': () => import('./games/chuyen.ts'),
  'ca-kheo': () => import('./games/ca-kheo.ts'),
  'bao-bo': () => import('./games/bao-bo.ts'),
  'da-cau': () => import('./games/da-cau.ts'),
  'dung-dang': () => import('./games/dung-dang.ts'),
  'keo-cua': () => import('./games/keo-cua.ts'),
  'cuop-co': () => import('./games/cuop-co.ts'),
  'nhay-sap': () => import('./games/nhay-sap.ts'),
  'bac-kim-thang': () => import('./games/bac-kim-thang.ts'),
  'danh-phet': () => import('./games/danh-phet.ts'),
  'dau-vat': () => import('./games/dau-vat.ts'),
  'danh-du': () => import('./games/danh-du.ts'),
  'day-gay': () => import('./games/day-gay.ts'),
  'danh-khang': () => import('./games/danh-khang.ts'),
  'treu-cho': () => import('./games/duong-lang/treu-cho.ts'),
  'trom-oi': () => import('./games/duong-lang/trom-oi.ts'),
  'be-ngo': () => import('./games/duong-lang/be-ngo.ts'),
  'tam-song': () => import('./games/duong-lang/tam-song.ts'),
  'phao-giay': () => import('./games/duong-lang/phao-giay.ts'),
  'nem-bun': () => import('./games/duong-lang/nem-bun.ts'),
  'dot-rom': () => import('./games/duong-lang/dot-rom.ts'),
  'di-bo': () => import('./dao/di-bo.ts'),
};

/** Trò vẽ phẳng: tải người thật cùng lúc với trò, chờ thêm nhiều nhất 2,5 giây. Mạng chậm hơn thì vào chơi với nét vẽ trước, người thật tới sau. */
const THU_CUA: Record<string, TenThu[]> = { 'bat-de': ['de'], 'bac-kim-thang': ['vit', 'se', 'ech'], 'danh-khang': ['trau'], 'tha-dieu': ['chim'], 'tron-tim': ['ga'], 'tat-lon': ['ga'], 'tron-tim-xom': ['trau', 'gamai', 'gacon'], 'dem-dan': ['vit', 'gamai', 'trau', 'cho'], 'cau-tre': ['vit'], 'ga-gay': ['ga'], 'nghe-dem': ['ga', 'gamai', 'vit', 'lon', 'meo', 'cho', 'de', 'trau', 'ech'], 'cho-lon': ['lon'], 'meo-ca': ['meo', 'ca'], 'chim-se': ['se'], 'nhat-trung': ['gamai'], 'de-qua-cau': ['de'], 'ech-nhay': ['ech'], 'ong-hoa': ['ong'], 'cho-xuong': ['cho'], 'voi-tam': ['voi'], 'ngua-dua': ['ngua'], 'cu-dem': ['cu'] }, THU_9X: TenThu[] = ['cho', 'trau', 'ga', 'gamai', 'gacon', 'vit', 'se', 'meo', 'chim'];
const thu = (ds: TenThu[] | undefined) => (ds ? import('./thu/kho-thu.ts').then((m) => m.taiThu(ds)).catch(() => {}) : undefined);
const kem = async <T>(tro: Promise<T>, ds?: TenThu[]) => { const n = Promise.all([napNguoi(), napVat(), thu(ds)]), t = await tro; await Promise.race([n, new Promise((r) => setTimeout(r, 2500))]); return t; };

/** Trang của một món. `extra` là phần sau id: "ban" (bàn thủ công), "thu" (thử tài bốn mức), "lang" (mang món đi khắp làng) hoặc "do" (đố vui). */
const lang = async (r: HTMLElement, part: Part, id: string) => (await import('./dao/trang.ts')).diLang(r, part, id);
const ITEM: Record<Part, (root: HTMLElement, id: string, extra?: string) => Promise<Cleanup>> = {
  choi: async (r, id, extra) => { if (extra === 'lang') return lang(r, 'choi', id); const g = kem(GAMES[id](), THU_CUA[id]); if (id === 'tron-tim-xom' || id === 'tha-dieu') await Promise.all([import('./nguoi/san.ts').then((m) => m.sanNguoi(id === 'tha-dieu' ? m.CAN_9X : m.CAN_XOM)).catch(() => {}), thu(THU_CUA[id])]); return (await g).mount(r); },
  tho: async (r, id) => { const g = kem(GAMES[id](), THU_9X); await Promise.all([import('./nguoi/san.ts').then((m) => m.sanNguoi(id === 'dot-rom' || id === 'di-bo' ? m.CAN_DOT : m.CAN_9X)).catch(() => {}), thu(THU_9X)]); return (await g).mount(r); },
  lam: async (r, id, extra) => { if (extra === 'lang') return lang(r, 'lam', id); if (id === 'dieu-sao' && extra === 'ban') return (await import('./crafts/ban-dieu.ts')).banDieu(r); const p = await import('./pages/craft.ts'); if (extra === 'ban') return (await import('./crafts/ban.ts')).banThuCong(r, id); return extra === 'thu' ? p.playCraft(r, id) : p.craftPage(r, id); },
  chuyen: async (r, id, extra) => { const p = await import('./pages/story.ts'); return extra === 'do' ? p.storyQuiz(r, id) : p.story(r, id); },
  toan: async (r, id) => (await kem(import('./math/index.ts'), THU_CUA[id])).mount(r, id),
};

function find(path: string): [title: string, page: Page] {
  const [, a, id, extra] = path.split('/');
  const part = PARTS.find((p) => KHU[p].link === `#${path}`);
  if (part) return [KHU[part].loai, async (r) => (await import('./pages/lists.ts')).list(r, part)];
  if (path === '/hop') return ['Hộp thiếc', async (r) => (await import('./pages/lists.ts')).box(r)];
  const mon = (PARTS as string[]).includes(a) && id ? monOf(a as Part, id) : undefined;
  return mon ? [mon.ten, (r) => ITEM[a as Part](r, id, extra)] : ['Xóm Nhỏ', home];
}

const app = document.getElementById('app')!;
// Trình duyệt giữ bộ nhớ của tranh vẽ rất lâu sau khi màn cũ đã đóng, điện thoại yếu chơi một lúc là sập trang.
// Tranh nào vừa bị gỡ khỏi trang thì trả bộ nhớ ngay.
new MutationObserver((ds) => { for (const d of ds) for (const n of d.removedNodes) if (n instanceof Element && !n.isConnected) for (const el of n instanceof HTMLCanvasElement ? [n] : n.querySelectorAll('canvas')) el.width = el.height = 0; }).observe(app, { childList: true, subtree: true });
let cleanup: Cleanup;
let visit = 0;

async function show() {
  const path = location.hash.slice(1) || '/';
  const [title, page] = find(path);
  const [, phan, ma] = path.split('/'); ghiMon((PARTS as string[]).includes(phan) && ma && monOf(phan as Part, ma) ? `${phan}/${ma}` : '');
  const mine = ++visit;
  cleanup?.();
  cleanup = undefined;
  nhuongLoi(false); khiTrang(path);
  const root = document.createElement('div');
  root.className = 'view';
  app.replaceChildren(root);
  document.title = title === 'Xóm Nhỏ' ? 'Xóm Nhỏ: trò chơi dân gian, game 9x 2k, đồ chơi, chuyện sử, toán' : `${title} | Xóm Nhỏ`;
  try {
    const off = await page(root);
    if (mine === visit) { cleanup = off; veNutAm(); } else off?.(); // người chơi đã chuyển trang trong lúc tải
  } catch (err) {
    console.error(err);
    if (mine === visit) root.innerHTML = '<main class="page"><p class="lead">Mạng yếu quá, chưa tải được trang này.</p><button class="btn main" onclick="location.reload()">Tải lại</button></main>';
  }
}

addEventListener('hashchange', () => void show());
addEventListener('click', (e) => { if ((e.target as Element).closest?.('a[href^="#"]')) sfx.tap(); }, true);
// Chữ trên canvas cần phông sẵn sàng; chờ tối đa 1,2 giây rồi vẫn chạy.
const fonts = Promise.all([document.fonts.load('400 20px Bungee', 'Đ'), document.fonts.load('700 16px "Be Vietnam Pro"', 'Đ')]);
ghiKhach();
// Cổng phủ lên trước, trang đầu dựng sẵn ở dưới. Khách mới thì vào cổng xong mới hỏi tên, có tên rồi mới dựng trang.
void Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).catch(() => {}).then(() => { const vao = moCong(); return coTen() ? undefined : vao.then(() => hoiTen(0, 1, true)); }).then(show);
// Trang đầu hiện xong mới tải tiếng và phần mã hay dùng, để không giành mạng với chữ và hình.
const tietKiem = !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
if (!tietKiem) setTimeout(() => { void can('chung'); void import('./pages/lists.ts').catch(() => {}); }, 2500);
// Ngón tay vừa đặt xuống thẻ nào thì tải trước mã của trang đó, tới lúc nhấc lên là mở được ngay.
const nong = new Set<string>();
addEventListener('pointerdown', (e) => {
  const a = (e.target as Element).closest?.('a[href^="#/"]')?.getAttribute('href')?.split('/'); if (!a || nong.has(a.join())) return; nong.add(a.join());
  const [, part, id, extra] = a, tai = extra === 'lang' ? [() => import('./dao/trang.ts')] : part === 'chuyen' ? [() => import('./pages/story.ts'), () => import('./stories/san-khau.ts'), () => import('./stories/scenes.ts')] : part === 'choi' || part === 'tho' ? [GAMES[id]] : part === 'lam' ? [() => import('./pages/craft.ts')] : part === 'toan' ? [() => import('./math/index.ts')] : [() => import('./pages/lists.ts')];
  for (const f of tai) void f?.().catch(() => { /* tải lại khi mở trang */ });
}, { capture: true, passive: true });
