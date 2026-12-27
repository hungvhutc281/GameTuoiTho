// Bảng lưu ảnh: hiện tấm ảnh to rõ, tự lưu theo cách mà máy đó cho phép, và nói rõ ảnh nằm ở đâu.
// iPhone, iPad thì mở bảng Chia sẻ (có mục Lưu hình ảnh); trình duyệt thường thì tải tệp về;
// trang mở trong Zalo, Facebook không cho tải tệp nên phải nhấn giữ vào ảnh.
import { sfx } from './audio.ts';
import { hinhNet } from './ui.ts';

const may = navigator.userAgent, APPLE = /iPhone|iPad|iPod/.test(may) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const TRONG_APP = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Messenger|Line\/|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(may), CAM_UNG = matchMedia('(pointer: coarse)').matches;

/** Đổi ảnh dạng chữ thành tệp ngay lập tức, để trình duyệt còn tính là đang trong lượt bấm của người dùng. */
export function tepAnh(data: string, ten: string) {
  const [dau, than] = data.split(','), kieu = /data:([^;]+)/.exec(dau)![1], s = atob(than), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new File([b], ten, { type: kieu });
}
export const guiDuoc = (tep: File) => { try { return !!navigator.share && !!navigator.canShare?.({ files: [tep] }); } catch { return false; } };

/** `data` là ảnh dạng data:, `ten` là tên tệp. `tu`: mở bảng ra là lưu luôn. `loi`: lời nhắn thay cho lời chỉ chỗ lưu. */
export function luuAnh(data: string, ten: string, { tu = true, loi = '' } = {}) {
  document.querySelector<HTMLDialogElement>('.luu-anh')?.close();
  const tep = tepAnh(data, ten), gui = guiDuoc(tep) && (CAM_UNG || APPLE), giu = CAM_UNG ? 'nhấn giữ vào ảnh' : 'bấm chuột phải vào ảnh';
  const d = document.createElement('dialog'); d.className = 'luu-anh'; d.setAttribute('aria-label', 'Lưu ảnh');
  d.innerHTML = `<div class="panel"><button class="round" data-dong aria-label="Đóng">${hinhNet('<path d="M6 6l12 12M18 6L6 18"/>')}</button><img src="${data}" alt="Ảnh để lưu về máy">
    <div class="luu-loi"><p aria-live="polite"></p><div class="pair">${TRONG_APP ? '' : `<button class="btn ${gui && APPLE ? '' : 'main'}" data-tai>Tải về máy</button>`}${gui ? `<button class="btn ${APPLE ? 'main' : ''}" data-gui>${APPLE ? 'Lưu hoặc gửi' : 'Gửi cho bạn'}</button>` : ''}</div></div></div>`;
  const noi = d.querySelector('p')!, cu = `Chưa thấy ảnh thì ${giu} rồi chọn Lưu hình ảnh.`;
  const tai = () => {
    const a = document.createElement('a'), u = URL.createObjectURL(tep); a.href = u; a.download = ten; a.hidden = true; d.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    noi.innerHTML = `<b>Ảnh đang về thư mục Tải xuống.</b> Tên tệp là ${ten}. ${cu}`;
  };
  const chiaSe = async () => {
    noi.textContent = APPLE ? 'Chọn Lưu hình ảnh trong bảng vừa mở.' : 'Chọn nơi muốn gửi trong bảng vừa mở.';
    try { await navigator.share({ files: [tep] }); noi.innerHTML = `<b>Xong rồi!</b> ${cu}`; } catch { noi.textContent = cu; } // người chơi đóng bảng, hay máy không cho
  };
  noi.textContent = [loi, !loi || TRONG_APP ? `Muốn lưu thì ${giu} rồi chọn Lưu hình ảnh.` : ''].filter(Boolean).join(' ');
  const bam = (s: string, f: () => void) => { const b = d.querySelector<HTMLButtonElement>(s); if (b) b.onclick = () => { sfx.tap(); f(); }; };
  const dong = () => d.close(); bam('[data-dong]', dong); bam('[data-tai]', tai); bam('[data-gui]', () => void chiaSe());
  d.onclick = (e) => { if (e.target === d) dong(); };
  addEventListener('hashchange', dong); d.onclose = () => { removeEventListener('hashchange', dong); d.remove(); };
  document.body.append(d); d.showModal();
  if (tu) { if (APPLE && gui) void chiaSe(); else if (!TRONG_APP) tai(); }
}
