// Giọng kể chuyện thu sẵn, mỗi câu một tệp, xem cong-cu/giong. Sáu giọng nữ Bắc trầm ấm thay nhau kể, mỗi chuyện một người; nhân vật nam nói bằng giọng nam trầm hùng, trẻ con và phụ nữ có giọng riêng.
import { BAN_CHUYEN } from '../am/ban-giong.ts';
import { phatLoi, taiTruoc } from '../audio.ts';
import type { Chuyen } from './kich-ban.ts';

/** Câu 0 là lời kể, từ câu 1 là lời thoại. */
const tepLoi = (id: string, trang: number, cau: number) => `./am/chuyen/${id}/${trang}-${cau}.mp3?v=${BAN_CHUYEN}`;

/** Tải sẵn cả trang này và câu mở đầu của trang sau, để lật tới là nghe được ngay. */
export function taiLoi(id: string, c: Chuyen, trang: number) {
  const t = c.trang[trang]; if (!t) return;
  for (let k = 0; k <= t.noi.length; k++) taiTruoc(tepLoi(id, trang, k));
  if (c.trang[trang + 1]) taiTruoc(tepLoi(id, trang + 1, 0));
}

/** Nghỉ bao lâu giữa câu `cau` và câu sau: chuyện buồn thì lặng lâu, đang quát tháo hay ngạc nhiên thì đáp lại ngay, câu hỏi thì chờ một nhịp rồi mới trả lời. */
export function nghiGiua(t: Chuyen['trang'][number], cau: number): number {
  const net = (k: number) => (k ? t.noi[k - 1].net ?? t.ai.find((d) => d.id === t.noi[k - 1].id)?.net : undefined), sau = net(cau + 1), chu = cau ? t.noi[cau - 1].loi : t.ke;
  if ([net(cau), sau].some((n) => n === 'khoc' || n === 'buon')) return 640; if (sau === 'gian' || sau === 'ngac') return 240;
  return /\?$/.test(chu) ? 460 : /…$/.test(chu) ? 600 : cau ? 330 : 430;
}

/** Đọc một câu rồi gọi `xong`. Mất mạng nên thiếu tệp thì im lặng, chờ đủ lâu để bé tự đọc; không nhờ giọng có sẵn trên máy vì nhiều máy đọc sai dấu. Trả về hàm dừng. */
export function docLoi(id: string, c: Chuyen, trang: number, cau: number, xong: () => void): () => void {
  const t = c.trang[trang]; let hen = 0;
  const tat = phatLoi(tepLoi(id, trang, cau), (ok) => { if (ok) xong(); else hen = window.setTimeout(xong, 1200 + (cau ? t.noi[cau - 1].loi : t.ke).length * 75); });
  return () => { tat(); clearTimeout(hen); };
}
