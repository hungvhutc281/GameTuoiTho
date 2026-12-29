// Sổ kỷ niệm: những sự kiện ven đường làng bé đã dừng lại xem, mỗi sự kiện kèm một tấm ảnh chụp đúng lúc ấy.
import { sfx, unlockAudio } from '../audio.ts';
import type { KhungDuong } from '../games/duong-lang/khung-duong.ts';
import { persist, save } from '../store.ts';
import { CANH_LANG } from './canh-dao.ts';
import { SU_KIEN } from './kho-su-kien.ts';

export const TONG_KY = Object.values(SU_KIEN).reduce((n, x) => n + x.length, 0);
export const daXem = (id: string) => !!save.kyNiem?.[id];
export const soKy = () => Object.keys(save.kyNiem ?? {}).length;
export function ghiKy(id: string) { (save.kyNiem ??= {})[id] = 1; persist(); }

/** Ảnh để riêng một ngăn: máy hết chỗ thì chỉ mất ảnh, tiến trình vẫn còn. */
const NGAN = 'xom-nho-anh-ky', RONG = 208, CAO = 130;
let anh: Record<string, string> | null = null;
const layAnh = () => { if (!anh) try { anh = JSON.parse(localStorage.getItem(NGAN) ?? '{}') as Record<string, string>; } catch { anh = {}; } return anh; };
/** Chụp khung hình đang thấy, cắt lấy phần giữa. Gọi ngay sau khi vẽ. */
export function chupKy(id: string, K: KhungDuong) {
  try { const el = document.createElement('canvas'); el.width = RONG; el.height = CAO; const c = el.getContext('2d')!, W = K.canvas.width, H = K.canvas.height, s = Math.max(RONG / W, CAO / H) * 1.12; c.translate((RONG - W * s) / 2, (CAO - H * s) / 2); K.chup(c, W * s, H * s); layAnh()[id] = el.toDataURL('image/jpeg', 0.66); localStorage.setItem(NGAN, JSON.stringify(anh)); } catch { /* máy chặn hay hết chỗ lưu: sổ vẫn ghi tên */ }
}

/** Mở sổ trong khung `over`. `xong` là lúc đóng sổ đi tiếp. */
export function moSo(over: HTMLElement, canh: string, xong: () => void) {
  let nay = canh, chon = '';
  const ve = () => {
    const ds = SU_KIEN[nay] ?? [], e = ds.find((x) => x.id === chon), a = layAnh();
    over.innerHTML = `<div class="panel so-ky-niem" role="dialog" aria-label="Sổ kỷ niệm">
      <h3>Sổ kỷ niệm</h3><p class="mon-gi">Đã dừng xem <b>${soKy()}</b> trong ${TONG_KY} chuyện tuổi thơ ven đường</p>
      <div class="so-tab" role="tablist">${CANH_LANG.map((c) => `<button role="tab" data-c="${c.id}" aria-selected="${c.id === nay}">${c.ten}<small>${(SU_KIEN[c.id] ?? []).filter((x) => daXem(x.id)).length}/${(SU_KIEN[c.id] ?? []).length}</small></button>`).join('')}</div>
      ${e ? `<div class="ky-to">${a[e.id] ? `<img src="${a[e.id]}" alt="">` : ''}<b>${e.ten}</b><p>${e.loi}</p><button class="btn" data-lui>Xem các ảnh khác</button></div>` : `<div class="ky-luoi">${ds.map((x) => (daXem(x.id) ? `<button data-k="${x.id}">${a[x.id] ? `<img src="${a[x.id]}" alt="">` : '<i></i>'}<b>${x.ten}</b></button>` : `<div><i>?</i><b>${x.ten}</b></div>`)).join('')}</div>`}
      <button class="btn main" data-xong>Đi tiếp</button></div>`;
    over.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => { b.onclick = () => { sfx.lat(); nay = b.dataset.c!; chon = ''; ve(); }; });
    over.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => { b.onclick = () => { sfx.lat(); chon = b.dataset.k!; ve(); }; });
    const lui = over.querySelector<HTMLButtonElement>('[data-lui]'); if (lui) lui.onclick = () => { sfx.lat(); chon = ''; ve(); };
    over.querySelector<HTMLButtonElement>('[data-xong]')!.onclick = () => { unlockAudio(); sfx.tap(); xong(); };
  };
  ve();
}
