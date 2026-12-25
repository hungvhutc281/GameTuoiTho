import '@fontsource/bungee/vietnamese-400.css';
import '@fontsource/bungee/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import './styles.css';
import { KHU, PARTS, monOf, type Part } from './content.ts';
import { home } from './pages/home.ts';

type Cleanup = void | (() => void);
type Page = (root: HTMLElement) => Cleanup | Promise<Cleanup>;

// Trò chơi và trang phụ chỉ tải khi mở tới, nên trang đầu luôn nhẹ.
const GAMES: Record<string, () => Promise<{ mount(root: HTMLElement): Cleanup }>> = {
  'tat-lon': () => import('./games/tat-lon/index.ts'),
  'nhay-day': () => import('./games/nhay-day.ts'),
  'dap-nieu': () => import('./games/dap-nieu.ts'),
  'ban-bi': () => import('./games/ban-bi.ts'),
  'tha-dieu': () => import('./games/tha-dieu.ts'),
  'rong-ran': () => import('./games/rong-ran.ts'),
  'danh-quay': () => import('./games/danh-quay.ts'),
  'co-lau': () => import('./games/co-lau.ts'),
  'bach-dang': () => import('./games/bach-dang.ts'),
  'o-an-quan': () => import('./games/o-an-quan/index.ts'),
};

/** Trang của một món. `extra` là phần sau id: "thu" (làm thử) hoặc "do" (đố vui). */
const ITEM: Record<Part, (root: HTMLElement, id: string, extra?: string) => Promise<Cleanup>> = {
  choi: async (r, id) => (await GAMES[id]()).mount(r),
  lam: async (r, id, extra) => { const p = await import('./pages/craft.ts'); return extra === 'thu' ? p.playCraft(r, id) : p.craftPage(r, id); },
  chuyen: async (r, id, extra) => { const p = await import('./pages/story.ts'); return extra === 'do' ? p.storyQuiz(r, id) : p.story(r, id); },
  toan: async (r, id) => (await import('./math/index.ts')).mount(r, id),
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
let cleanup: Cleanup;
let visit = 0;

async function show() {
  const path = location.hash.slice(1) || '/';
  const [title, page] = find(path);
  const mine = ++visit;
  cleanup?.();
  cleanup = undefined;
  const root = document.createElement('div');
  root.className = 'view';
  app.replaceChildren(root);
  document.title = title === 'Xóm Nhỏ' ? 'Xóm Nhỏ: trò chơi dân gian, đồ chơi, chuyện sử, toán' : `${title} | Xóm Nhỏ`;
  try {
    const off = await page(root);
    if (mine === visit) cleanup = off; else off?.(); // người chơi đã chuyển trang trong lúc tải
  } catch (err) {
    console.error(err);
    if (mine === visit) root.innerHTML = '<main class="page"><p class="lead">Mạng yếu quá, chưa tải được trang này.</p><button class="btn main" onclick="location.reload()">Tải lại</button></main>';
  }
}

addEventListener('hashchange', () => void show());
// Chữ trên canvas cần phông sẵn sàng; chờ tối đa 1,2 giây rồi vẫn chạy.
const fonts = Promise.all([document.fonts.load('400 20px Bungee', 'Đ'), document.fonts.load('700 16px "Be Vietnam Pro"', 'Đ')]);
void Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).catch(() => {}).then(show);
