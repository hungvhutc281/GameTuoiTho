// Khung bài hát: trình phát chính thức của YouTube nằm cạnh màn chơi, luôn nhìn thấy được, còn trang thì thu lại nhường chỗ.
// Đang hát thì nhạc của app nghỉ; video dừng, bị gỡ hay máy mất mạng thì nhạc của app chơi lại ngay, nên lúc nào cũng có nhạc.
import { dangDoc, khiMoTieng, ngungNhac } from './audio.ts';
import { baiCua, type Bai } from './bai-hat-mon.ts';
import { persist, save } from './store.ts';
import { hinhNet } from './ui.ts';

/** Phần của trình phát YouTube mà app dùng tới. */
interface May { playVideo(): void; pauseVideo(): void; setVolume(v: number): void; loadVideoById(id: string): void; destroy(): void }
interface YT { Player: new (el: HTMLElement, o: object) => May }
type CoYT = typeof window & { YT?: YT; onYouTubeIframeAPIReady?: () => void };
const HET = 0, HAT = 1, DUNG = 2, CHO = 3;

let taiMay: Promise<YT> | null = null;
/** Tải mã của trình phát một lần, chỉ khi cần tới. */
const layYT = () => (taiMay ??= new Promise<YT>((ok, hong) => {
  const w = window as CoYT; if (w.YT?.Player) return ok(w.YT);
  w.onYouTubeIframeAPIReady = () => ok(w.YT!); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
  s.onerror = () => { taiMay = null; s.remove(); hong(new Error('Không tải được trình phát YouTube')); }; document.head.append(s); setTimeout(() => hong(new Error('Mạng chậm')), 15000);
}));
/** iPhone, iPad không cho trang web chỉnh âm lượng của video, nên lúc có giọng đọc thì phải tạm dừng bài hát. */
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let khung: HTMLElement | null = null, may: May | null = null, san = false, dang = '', dangHat = false, an = false, nhuong = false, nhip = 0, to = -1, lan = 0;
const hong = new Set<string>();
const datHat = (on: boolean) => { if (dangHat !== on) { dangHat = on; ngungNhac(on, true); } };

function dong() {
  lan++; clearInterval(nhip); datHat(false); try { may?.destroy(); } catch { /* khung đã bị gỡ trước */ }
  khung?.remove(); khung = null; may = null; san = false; dang = ''; an = nhuong = false; document.body.classList.remove('co-hat');
}

/** Bài hát to theo hai thanh Cả app và Nhạc nền, có giọng đọc thì nhỏ hẳn lại. */
function canh() {
  if (!may || !san || an) return; const doc = dangDoc(), tat = !!(save.tat.tong || save.tat.nhac);
  if (APPLE) { if ((doc || tat) && dangHat) { nhuong = true; may.pauseVideo(); } else if (nhuong && !doc && !tat) { nhuong = false; may.playVideo(); } return; }
  const v = tat ? 0 : Math.round((save.am.tong * save.am.nhac) / 100 * (doc ? 0.28 : 1)); if (v !== to) { to = v; may.setVolume(v); }
}

function mo(id: string, b: Bai) {
  dong(); dang = id; to = -1; const minh = ++lan, con = () => minh === lan && !!khung, [ma, ten, ai, thay] = b; let ds = [ma, ...(thay ? [thay] : [])].filter((x) => !hong.has(x)); if (!ds.length) return;
  const k = khung = document.createElement('aside'); k.className = 'khung-hat'; k.setAttribute('aria-label', `Bài hát ${ten}`);
  k.innerHTML = `<div class="hat-man"><div></div></div><div class="hat-chu"><b>${ten}</b><small>${ai}</small><small class="hat-cho">Chưa nghe thấy thì chạm vào hình</small></div><button class="round" data-dong aria-label="Đóng bài hát">${hinhNet('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  k.querySelector<HTMLButtonElement>('[data-dong]')!.onclick = () => { save.dongHat = true; persist(); dong(); };
  document.body.append(k); document.body.classList.add('co-hat');
  const thoi = () => { if (con()) dong(); };
  const hen = setTimeout(() => { if (con() && !san) thoi(); }, 14000);
  layYT().then((yt) => {
    if (!con()) return;
    may = new yt.Player(k.querySelector<HTMLElement>('.hat-man div')!, {
      host: 'https://www.youtube-nocookie.com', videoId: ds[0], width: '100%', height: '100%',
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, loop: 1, playlist: ds[0], hl: 'vi', origin: location.origin },
      events: {
        onReady: () => { if (!con()) return; clearTimeout(hen); san = true; canh(); nhip = window.setInterval(canh, 250); if (an) may!.pauseVideo(); else may!.playVideo(); setTimeout(() => { if (con() && !dangHat && !an) k.classList.add('cho-cham'); }, 3500); },
        onStateChange: (e: { data: number }) => { if (!con()) return; if (e.data === HAT) { k.classList.remove('cho-cham'); datHat(!an); if (an) may!.pauseVideo(); } else if (e.data === HET || (e.data === DUNG && !nhuong)) datHat(false); else if (e.data === CHO) k.classList.remove('cho-cham'); },
        // Video bị gỡ hay không cho nhúng nữa thì chuyển sang bản dự phòng, hết bản thì thôi
        onError: () => { if (!con()) return; hong.add(ds[0]); ds = ds.slice(1); datHat(false); if (ds[0]) may!.loadVideoById(ds[0]); else thoi(); },
      },
    });
  }).catch(thoi);
}

/** Còn đủ chỗ cho cả màn chơi lẫn khung bài hát không. Máy yếu thì thôi, để dành sức cho trò. */
const duCho = () => { const w = innerWidth, h = innerHeight; return ((navigator as { deviceMemory?: number }).deviceMemory ?? 4) >= 3 && (w > h ? w >= 760 && h >= 340 : w >= 340 && h >= 740); };
/** Đang trong ván mà trò cần yên hay màn hình chật thì cất khung đi, ra bảng chọn mức lại hiện ra hát tiếp. */
function datAn(on: boolean) {
  if (!khung || an === on) return; an = on; khung.hidden = on; document.body.classList.toggle('co-hat', !on);
  if (on) { datHat(false); if (san) may!.pauseVideo(); } else if (san) may!.playVideo();
}

/** Đang ở món nào thì hát bài của món đó. `yen`: đang trong ván của trò phải lắng nghe. Cùng một món thì hát tiếp chứ không hát lại từ đầu. */
export function hatMon(id: string, choi = false, yen = false) {
  const b = baiCua(id); if (!b) return dong();
  if (dang !== id) { dong(); if (save.dongHat || save.tat.tong || save.tat.nhac || !navigator.onLine) return; const minh = lan; khiMoTieng(() => { if (minh === lan) { mo(id, b); datAn(choi && (yen || !duCho())); } }); return; }
  datAn(choi && (yen || !duCho()));
}
export const thoiHat = dong;

/** Nút mở bài hát, tự ẩn khi khung đang mở. */
export const nutHatMon = (id: string) => { const b = baiCua(id); return b ? `<button class="btn nut-hat nut-hat-mon" data-hat-mon="${id}"><i aria-hidden="true">♪</i> Bài hát: ${b[1]}</button>` : ''; };
// Trình duyệt chưa cho tự hát thì lần chạm đầu tiên ở đâu cũng được là hát
document.addEventListener('click', () => { if (may && san && !an && khung?.classList.contains('cho-cham')) may.playVideo(); });
document.addEventListener('click', (e) => {
  const id = (e.target as Element).closest?.<HTMLElement>('[data-hat-mon]')?.dataset.hatMon, b = id && baiCua(id); if (!b) return;
  save.dongHat = false; if (save.tat.nhac) save.tat.nhac = false; if (save.tat.tong) save.tat.tong = false; persist(); mo(id, b);
});
