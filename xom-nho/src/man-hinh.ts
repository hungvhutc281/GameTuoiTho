// Giữ màn hình đứng yên trên mọi máy: chạm nhanh hay chụm tay không làm trang phóng to,
// điện thoại thì tự mở toàn màn hình ở lần chạm đầu, đang nghe kể thì màn hình không tắt.
import { hinhNet } from './ui.ts';

type Goc = HTMLElement & { webkitRequestFullscreen?: () => void };
type Trang = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
const goc = document.documentElement as Goc, trang = document as Trang;
const dangMo = () => !!(trang.fullscreenElement ?? trang.webkitFullscreenElement);
const moDuoc = !!(document.fullscreenEnabled ?? goc.webkitRequestFullscreen);
/** Đã cài ra màn hình chính thì vốn đã đầy màn hình rồi. */
const laApp = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || !!(navigator as { standalone?: boolean }).standalone;
/** Safari trên iPhone không cho trang web tự mở toàn màn hình. */
const iphone = /iPhone|iPod/.test(navigator.userAgent);

// Safari bỏ qua user-scalable=no nên phải chặn riêng cử chỉ chụm tay.
for (const k of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

async function mo() {
  try { if (goc.requestFullscreen) await goc.requestFullscreen({ navigationUI: 'hide' }); else goc.webkitRequestFullscreen?.(); } catch { /* trình duyệt trong Zalo, Facebook có khi không cho */ }
}

/** Người chơi tự thoát ra thì thôi, không ép mở lại. Bị thoát vì khóa máy hay chuyển ứng dụng thì lần chạm sau mở lại như cũ. */
let tuThoat = false, daMo = false, lucAn = -9e9;
document.addEventListener('visibilitychange', () => { lucAn = performance.now(); });
if (moDuoc && !iphone && matchMedia('(pointer: coarse)').matches) addEventListener('click', (e) => { if ((e.target as Element).closest?.('input, label')) return; /* đang gõ tên mà đổi màn hình thì bàn phím bị tắt */ if (!daMo && !tuThoat && !laApp()) { daMo = true; void mo(); } }, true);
for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { if (!dangMo()) { if (document.hidden || performance.now() - lucAn < 1500) daMo = false; else tuThoat = true; } ve(); });

const hinh = () => hinhNet(dangMo() ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');
const ve = () => document.querySelectorAll<HTMLButtonElement>('[data-man]').forEach((b) => { b.innerHTML = hinh(); b.setAttribute('aria-label', dangMo() ? 'Thu nhỏ màn hình' : 'Mở toàn màn hình'); });
/** Nút toàn màn hình ở trang đầu; máy không cần hoặc không có cách nào thì không hiện. */
export const nutMan = () => (laApp() || !(moDuoc || iphone) ? '' : `<button class="round nut-man" data-man aria-label="Mở toàn màn hình">${hinh()}</button>`);

function chiIphone() {
  const d = document.createElement('dialog'); d.className = 'am-luong'; d.setAttribute('aria-label', 'Mở toàn màn hình');
  d.innerHTML = '<div class="panel"><h3>Mở toàn màn hình</h3><p class="sub">Trên iPhone, bấm nút Chia sẻ của Safari, chọn "Thêm vào MH chính", rồi mở Xóm Nhỏ từ hình lon sữa bò ngoài màn hình.</p><button class="btn main">Đã hiểu</button></div>';
  d.querySelector('button')!.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest?.('[data-man]')) return;
  if (iphone && !moDuoc) return chiIphone();
  if (dangMo()) { if (trang.exitFullscreen) void trang.exitFullscreen(); else trang.webkitExitFullscreen?.(); } else if (!daMo || tuThoat) { daMo = true; tuThoat = false; void mo(); }
});

/** Đang kể chuyện thì giữ màn hình sáng, không để máy tự tắt giữa chừng. */
let khoa: WakeLockSentinel | null = null, can = false;
export async function giuSang(on: boolean) {
  can = on; if (!on) { void khoa?.release().catch(() => {}); khoa = null; return; }
  if (khoa || !('wakeLock' in navigator) || document.hidden) return;
  try { const k = await navigator.wakeLock.request('screen'); if (!can) { void k.release(); return; } khoa = k; k.addEventListener('release', () => { if (khoa === k) khoa = null; }); } catch { /* máy sắp hết pin thì không cho */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && can) void giuSang(true); });
