// Bong bóng "Ủng hộ tôi" ở cổng làng: bấm vào thì mở mã QR chuyển khoản, to bằng hai phần ba màn hình.
// Đổi tài khoản thì thay tệp public/img/ung-ho.png.
import { sfx } from './audio.ts';
import { hinhNet } from './ui.ts';

export const nutUngHo = () => '<button class="bong-bong" data-ung-ho>Ủng hộ tôi</button>';

export function moUngHo() {
  if (document.querySelector('.ung-ho')) return;
  sfx.tap();
  const d = document.createElement('dialog'); d.className = 'ung-ho'; d.setAttribute('aria-label', 'Ủng hộ tôi');
  d.innerHTML = `<div class="panel"><button class="round" aria-label="Đóng">${hinhNet('<path d="M6 6l12 12M18 6L6 18"/>')}</button><img src="./img/ung-ho.png" width="900" height="900" alt="Mã QR chuyển khoản ủng hộ"><p>Chúc bạn sức khỏe và nhiều niềm vui!</p></div>`;
  const dong = () => d.close();
  d.querySelector('button')!.onclick = () => { sfx.tap(); dong(); };
  d.onclick = (e) => { if (e.target === d) dong(); }; // bấm ra ngoài bảng
  addEventListener('hashchange', dong);
  d.onclose = () => { removeEventListener('hashchange', dong); d.remove(); };
  document.body.append(d); d.showModal();
}
