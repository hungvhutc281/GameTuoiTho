// Bảng Âm lượng: bốn thanh kéo, mở được từ trang nào cũng được. Kéo tới đâu nghe tới đó, và nhớ cho lần sau.
import { datAm, ngheNhac, phat, sfx, unlockAudio } from './audio.ts';
import { docTo, giong } from './giong.ts';
import { AM_GOC, save, type Thanh } from './store.ts';
import { hinhNet, nhacIcon, soundIcon } from './ui.ts';

const gach = (on: boolean) => (on ? '' : '<path d="M3.5 3.5l17 17"/>');
const HANG: { k: Thanh; ten: string; loi: string; mau: string; hinh: (on: boolean) => string }[] = [
  { k: 'tong', ten: 'Cả app', loi: 'Tất cả âm thanh', mau: '#c23a24', hinh: (on) => soundIcon(!on) },
  { k: 'dong', ten: 'Trò chơi', loi: 'Tiếng trống, bước chân', mau: '#1f8f8a', hinh: (on) => hinhNet(`<ellipse cx="12" cy="7.5" rx="7.5" ry="3"/><path d="M4.5 7.5V16c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V7.5"/>${gach(on)}`) },
  { k: 'nhac', ten: 'Nhạc nền', loi: 'Nhạc, tiếng chim, tiếng gió', mau: '#e0567a', hinh: nhacIcon },
  { k: 'giong', ten: 'Giọng đọc', loi: 'Kể chuyện, chỉ cách chơi', mau: '#4d8f3c', hinh: (on) => hinhNet(`<path d="M4 5h16v11h-9l-4.5 4v-4H4zM8.5 9h7M8.5 12.2h4.5"/>${gach(on)}`) },
];

/** Vẽ lại các nút mở bảng: đang tắt tiếng thì hình có dấu gạch. `data-am="nhac"` dùng nốt nhạc thay cho cái loa. */
export const veNutAm = () => document.querySelectorAll<HTMLButtonElement>('[data-am]').forEach((b) => {
  const im = !!save.tat.tong; b.innerHTML = b.dataset.am === 'nhac' ? nhacIcon(!im && !save.tat.nhac) : soundIcon(im); b.setAttribute('aria-label', im ? 'Âm lượng, đang tắt tiếng' : 'Âm lượng');
});
document.addEventListener('click', (e) => { const b = (e.target as Element).closest?.<HTMLElement>('[data-am]'); if (b && b.dataset.am !== 'rieng') moAmLuong(); });

export function moAmLuong(khiDong?: () => void) {
  if (document.querySelector('.am-luong')) return;
  unlockAudio(); sfx.tap();
  const d = document.createElement('dialog'); d.className = 'am-luong'; d.setAttribute('aria-label', 'Âm lượng');
  d.innerHTML = `<div class="panel"><h3>Âm lượng</h3>${HANG.map((x) => `
    <div class="am-hang" data-k="${x.k}" style="--c:${x.mau}"><button class="round"></button>
      <label><span><b>${x.ten}</b><output></output></span><small>${x.loi}</small><input type="range" min="0" max="100" step="5"></label></div>`).join('')}
    <button class="btn main" data-xong>Xong</button></div>`;
  document.body.append(d);
  const hang = HANG.map((x) => { const el = d.querySelector<HTMLElement>(`[data-k="${x.k}"]`)!; return { ...x, el, nut: el.querySelector('button')!, thanh: el.querySelector('input')!, so: el.querySelector('output')! }; });
  const ve = () => { for (const x of hang) {
    const on = !save.tat[x.k], v = on ? save.am[x.k] : 0;
    x.thanh.value = String(v); x.thanh.style.setProperty('--v', String(v / 100)); x.thanh.setAttribute('aria-valuetext', on ? `${v} phần trăm` : 'Tắt'); x.so.textContent = on ? `${v}%` : 'Tắt';
    x.nut.innerHTML = x.hinh(on); x.nut.setAttribute('aria-label', `${on ? 'Tắt' : 'Bật'} ${x.ten.toLowerCase()}`);
  } veNutAm(); };
  let nghe = 0;
  /** Cho nghe thử ngay loại tiếng đang chỉnh. */
  const thu = (k: Thanh, xong: boolean) => {
    if (k === 'giong') { if (xong && !speechSynthesis.speaking) docTo('Bé nghe rõ chưa nào?'); return; }
    if (k !== 'dong') ngheNhac(true);
    if ((k === 'dong' || save.tat.nhac) && performance.now() - nghe > 140) { nghe = performance.now(); phat('trong', { to: 0.8 }); }
  };
  for (const x of hang) {
    let dau: number | null = null; // kéo về 0 là tắt; bật lại thì về mức trước khi kéo
    x.thanh.oninput = () => { dau ??= save.am[x.k]; datAm(x.k, +x.thanh.value); ve(); thu(x.k, false); };
    x.thanh.onchange = () => { if (save.tat[x.k] && dau !== null) datAm(x.k, 0, dau); dau = null; thu(x.k, true); };
    x.nut.onclick = () => { datAm(x.k, save.tat[x.k] ? save.am[x.k] || AM_GOC[x.k] : 0); ve(); thu(x.k, true); };
  }
  const coGiong = () => { hang[3].el.hidden = !giong(); }; coGiong(); // máy không có giọng Việt thì khỏi hiện
  if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', coGiong);
  const dong = () => d.close();
  d.querySelector<HTMLButtonElement>('[data-xong]')!.onclick = () => { sfx.tap(); dong(); };
  let ngoai = false; d.onpointerdown = (e) => { ngoai = e.target === d; }; d.onclick = (e) => { if (ngoai && e.target === d) dong(); }; // kéo quá tay ra ngoài bảng thì không bị đóng
  d.onkeydown = (e) => e.stopPropagation(); // phím mũi tên chỉnh thanh kéo, không điều khiển trò phía sau
  addEventListener('hashchange', dong);
  d.onclose = () => { removeEventListener('hashchange', dong); if ('speechSynthesis' in window) speechSynthesis.removeEventListener?.('voiceschanged', coGiong); ngheNhac(false); d.remove(); veNutAm(); khiDong?.(); };
  ve(); d.showModal();
}
