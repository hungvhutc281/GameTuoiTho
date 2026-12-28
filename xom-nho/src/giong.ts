// Giọng đọc của cả app: mỗi khu một giọng nữ Bắc trầm ấm, thu sẵn từng câu, xem cong-cu/giong.
// Không dùng giọng có sẵn trên máy, vì mỗi máy một kiểu và nhiều máy đọc sai dấu.
import { BAN_GIONG } from './am/ban-giong.ts';
import { maGiong } from './am/loi.ts';
import { khiMoTieng, phatLoi, taiTruoc, toGiong } from './audio.ts';

/** Những câu đã thu. Câu nào chưa có thì im lặng, bé vẫn đọc được chữ trên màn hình. */
let co: Set<string> | null = null, dangTai: Promise<unknown> | null = null;
const taiDanhSach = () => (dangTai ??= fetch(`./am/giong/ds.txt?v=${BAN_GIONG}`).then((r) => r.text()).then((t) => { if (!/^[0-9a-z]+$/.test(t)) throw new Error('Danh sách giọng đọc hỏng'); co = new Set(t.match(/.{8}/g)); }).catch(() => { dangTai = null; }));
const tepGiong = (chu: string) => `./am/giong/${maGiong(chu)}.mp3?v=${BAN_GIONG}`;
/** Câu này đã thu chưa. Danh sách chưa tải xong thì coi như chưa. */
export const coGiong = (chu: string) => { void taiDanhSach(); return !!co?.has(maGiong(chu)); };

/** Tải sẵn một câu sắp đọc. */
export const sanDoc = (chu: string) => void taiDanhSach().then(() => { if (coGiong(chu)) taiTruoc(tepGiong(chu)); });

/** Đọc xong một câu thì nghỉ bao lâu, tính bằng phần nghìn giây: hỏi xong thì chờ, reo xong thì tiếp ngay. */
const nghiSau = (chu: string) => (/\?$/.test(chu) ? 460 : /…$/.test(chu) ? 560 : /!$/.test(chu) ? 280 : 380);

let phien = 0, hen = 0, dangTat: (() => void) | null = null;
/** Ngừng câu đang đọc và mọi câu đang chờ. */
export function thoiDoc() { phien++; clearTimeout(hen); dangTat?.(); dangTat = null; }

/** `tre` chờ mấy giây rồi mới đọc, `khi(i)` báo đang tới câu thứ mấy, `xong` gọi khi đọc hết hoặc khi không có gì để đọc. */
export interface KieuDoc { tre?: number; khi?: (i: number) => void; xong?: () => void }

/** Đọc một câu hay nhiều câu nối nhau. Gọi câu mới thì câu cũ dừng ngay, và `xong` của câu cũ không được gọi nữa.
    Trình duyệt chưa cho phát tiếng (trang mở thẳng từ đường dẫn) thì chờ tới lúc bé chạm màn hình lần đầu. */
export function doc(chu: string | readonly string[], k: KieuDoc = {}) {
  thoiDoc(); const minh = phien, het = () => { if (minh === phien) { dangTat = null; k.xong?.(); } };
  if (!toGiong()) { hen = window.setTimeout(het); return; }
  const cau = (typeof chu === 'string' ? [chu] : chu).map((c, i) => ({ c, i }));
  void taiDanhSach().then(() => khiMoTieng(() => {
    if (minh !== phien) return;
    const ds = cau.filter((x) => coGiong(x.c)); if (ds[0]) taiTruoc(tepGiong(ds[0].c));
    const toi = (n: number) => {
      if (minh !== phien) return; const x = ds[n]; if (!x) return het();
      k.khi?.(x.i); if (ds[n + 1]) taiTruoc(tepGiong(ds[n + 1].c));
      dangTat = phatLoi(tepGiong(x.c), () => { if (minh === phien) hen = window.setTimeout(() => toi(n + 1), ds[n + 1] ? nghiSau(x.c) : 0); });
    };
    hen = window.setTimeout(() => toi(0), (k.tre ?? 0) * 1000);
  }));
}
