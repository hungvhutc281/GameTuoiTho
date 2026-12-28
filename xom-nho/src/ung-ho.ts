// Thẻ "Ủng hộ tác giả" ở trang đầu: bấm vào thì mở mã QR chuyển khoản, kèm tên chủ tài khoản và số tài khoản.
// Đổi tài khoản thì thay tệp public/img/ung-ho.png và sửa TAI_KHOAN cho khớp với mã.
import { UNG_HO } from './am/loi.ts';
import { sfx } from './audio.ts';
import { doc, thoiDoc } from './giong.ts';
import { copy } from './share.ts';
import { hinhNet } from './ui.ts';

const TAI_KHOAN = { ten: 'HOANG VAN HUNG', so: '1027453526', nganHang: 'Vietcombank' };

export const theUngHo = () => '<button class="khu" data-ung-ho aria-haspopup="dialog"><canvas data-heo aria-hidden="true"></canvas><b>Ủng hộ tác giả</b><small>Mã QR, số tài khoản</small></button>';

export function moUngHo() {
  if (document.querySelector('.ung-ho')) return;
  sfx.tap();
  const d = document.createElement('dialog'), { ten, so, nganHang } = TAI_KHOAN; d.className = 'ung-ho'; d.setAttribute('aria-label', 'Ủng hộ tác giả');
  d.innerHTML = `<div class="panel"><button class="round" data-dong aria-label="Đóng">${hinhNet('<path d="M6 6l12 12M18 6L6 18"/>')}</button>
    <img src="./img/ung-ho.png" width="900" height="900" alt="Mã QR chuyển khoản tới số tài khoản ${so}, ${nganHang}, chủ tài khoản ${ten}">
    <div class="tai-khoan"><h3>Ủng hộ tác giả</h3><p><small>Chủ tài khoản</small><b>${ten}</b></p><p><small>Số tài khoản ${nganHang}</small><b class="so">${so}</b></p>
      <button class="btn" data-chep>Sao chép số tài khoản</button><p class="chuc">${UNG_HO.replace(/(tác|mã|tài|niềm) /g, '$1&nbsp;')}</p></div></div>`;
  const dong = () => d.close(), thoi = () => { thoiDoc(); dong(); }, // tự tay đóng thì thôi đọc; còn sang trang khác thì trang ấy đã có lời riêng
     nut = d.querySelector<HTMLButtonElement>('[data-chep]')!;
  d.querySelector<HTMLButtonElement>('[data-dong]')!.onclick = () => { sfx.tap(); thoi(); };
  nut.onclick = async () => { sfx.tap(); nut.textContent = (await copy(so, d)) ? 'Đã sao chép' : 'Chưa chép được, bạn nhấn giữ vào số'; };
  d.onclick = (e) => { if (e.target === d) thoi(); }; d.oncancel = thoiDoc; // bấm ra ngoài bảng
  addEventListener('hashchange', dong);
  d.onclose = () => { removeEventListener('hashchange', dong); d.remove(); };
  document.body.append(d); d.showModal(); doc(UNG_HO, { tre: 0.25 });
}
