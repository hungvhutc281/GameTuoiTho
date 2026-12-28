// Màn mở cổng: mỗi lần mở app đều hiện logo, tên app và nút Vào chơi, khách mới hay cũ cũng vậy.
// Chạm chỗ nào cũng vào được, và cú chạm đó mở luôn nhạc, lời chào (điện thoại thì cả toàn màn hình, xem man-hinh.ts).
import { tuMoTieng } from './audio.ts';

/** Phủ màn mở cổng lên trang. Lời hứa trả về xong khi người chơi đã vào. */
export function moCong(): Promise<void> {
  void tuMoTieng(); // trình duyệt nào cho thì nhạc vang ngay từ màn này
  const app = document.getElementById('app')!, b = document.createElement('button');
  b.className = 'mo-cua cong'; b.innerHTML = '<img class="logo" src="./img/logo.webp" alt="" width="560" height="560" /><b>Xóm Nhỏ</b><i>Ôn lại kỷ niệm</i><span class="btn main big">Vào chơi</span>';
  document.body.append(b); app.inert = true; b.focus({ preventScroll: true });
  // Mờ dần rồi mới gỡ, để cú chạm không lọt xuống thẻ nằm phía dưới
  return new Promise((xong) => { b.onclick = () => { b.onclick = null; app.inert = false; b.classList.add('mo'); setTimeout(() => b.remove(), 400); xong(); }; });
}
