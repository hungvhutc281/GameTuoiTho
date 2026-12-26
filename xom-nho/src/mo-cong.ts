// Màn mở cổng: chỉ hiện khi trình duyệt không cho web tự phát tiếng lúc vừa mở link.
// Chạm chỗ nào cũng vào được, và cú chạm đó mở luôn nhạc, lời chào (điện thoại thì cả toàn màn hình, xem man-hinh.ts).
import { khiMoTieng, tuMoTieng } from './audio.ts';

export async function moCong() {
  if (await tuMoTieng()) return;
  const app = document.getElementById('app')!, b = document.createElement('button');
  b.className = 'mo-cua cong'; b.innerHTML = '<img src="./icon.svg" alt="" width="92" height="92" /><b>Xóm Nhỏ</b><span class="btn main big">Chạm để vào chơi</span>';
  document.body.append(b); app.inert = true;
  // Mờ dần rồi mới gỡ, để cú chạm không lọt xuống thẻ nằm phía dưới
  khiMoTieng(() => { app.inert = false; b.classList.add('mo'); setTimeout(() => b.remove(), 400); });
}
