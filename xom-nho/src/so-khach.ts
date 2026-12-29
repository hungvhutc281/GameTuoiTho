// Sổ khách: báo cho máy chủ nhỏ ở so-khach/ biết có người mở link, nhập tên hoặc mở một món. Người làm app xem ở trang quản lý.
// Chỉ gửi mã máy ngẫu nhiên, tên và tuổi của nhân vật chính, món vừa mở. Tên các bạn chơi cùng và tiến trình chơi không gửi đi.
import { persist, save } from './store.ts';

const NOI: string = import.meta.env.VITE_SO_KHACH ?? '';
/** Chơi thử trên máy nhà hay trong Wi-Fi thì không ghi, trừ khi sổ khách cũng đang chạy thử ở máy nhà. */
const BAT = !!NOI && (NOI.includes('//localhost') || !/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname));

function gui(them: Record<string, unknown> = {}) {
  if (!BAT) return;
  if (!save.ma) { save.ma = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); persist(); }
  const p = save.daBao ? save.nguoi[0] : null;
  // Gửi dạng chữ thường để trình duyệt khỏi hỏi trước; mất mạng hay máy chủ bận thì thôi, không ảnh hưởng ván chơi
  void fetch(`${NOI}/ghi`, { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ id: save.ma, ten: p?.ten, tuoi: p?.tuoi, ...them }) }).catch(() => {});
}

/** Vừa mở link, hoặc vừa nhập tên xong. */
export const ghiKhach = () => gui();
let vua = '';
/** Vừa mở một món, `mon` dạng "choi/tat-lon". Đi qua lại giữa các trang của cùng một món chỉ tính một lượt. */
export function ghiMon(mon: string) { if (mon && mon !== vua) gui({ mon }); vua = mon; }
