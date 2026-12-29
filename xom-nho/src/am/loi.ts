// Lời của người kể chuyện: chào ở từng khu, khen, động viên. Mọi chữ app đọc lên đều là tệp tiếng làm sẵn, xem cong-cu/giong.
import type { Mon, Part } from '../content.ts';

/** Tên tệp tiếng của một câu: băm chữ hiện trên màn hình, nên sửa chữ thì phải làm lại tiếng. */
export function maGiong(chu: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (const k of chu.normalize('NFC').replace(/\s+/g, ' ').trim()) { const n = k.codePointAt(0)!; a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(8, '0').slice(-8);
}

/** Vào khu nào lần đầu trong buổi chơi thì nghe lời chào của khu đó. */
export const CHAO: Record<string, string> = {
  '': 'A, bé đến chơi rồi! Mừng bé đến với Xóm Nhỏ. Hôm nay mình chơi gì nào?',
  'san-dinh': 'Sân đình đông vui quá! Bé chọn một trò chơi dân gian nhé.',
  'duong-lang': 'Buổi trưa, cả bọn rủ nhau ra đường làng nghịch. Bé chọn trò nào?',
  'hien-nha': 'Ông đang ngồi ngoài hiên, giấy màu và hồ dán đã sẵn sàng. Bé muốn làm món đồ chơi nào?',
  'goc-da': 'Dưới bóng cây đa mát rượi, bé ngồi xuống đây nghe kể chuyện ngày xưa nhé.',
  'gieng-nuoc': 'Nước giếng làng mát lắm. Mình vừa múc nước vừa tập đếm nào.',
  hop: 'Đây là chiếc hộp thiếc của bé, cất hết những gì bé đã làm được.',
};
/** Tên món và lời mời ngắn, đọc lên khi mở món đó ra. */
export const loiMoi = (p: Part, m: Mon) => (p === 'choi' || p === 'tho' ? `${m.ten}. ${m.note}.` : `${m.ten}.`);

/** Xưởng làm diều trong trò Thả diều: bốn chặng, lúc xong, và lúc quay lại với con diều đã làm. */
export const LOI_DIEU = ['Mình làm diều sáo nhé! Bấm vào chỗ sáng để buộc khung tre.', 'Khung chắc rồi! Chọn màu vải cho diều nào.', 'Chạm vào hình để vẽ, rồi kéo hình tới chỗ mình thích.', 'Gắn sáo thôi! Càng nhiều sáo, tiếng càng vang.', 'Đẹp quá! Mình đem diều đi đâu thả nào?', 'Diều của mình đây rồi. Mang đi thả thôi!', 'Diều tự đổi mẫu đấy! Ưng mẫu nào thì bấm chọn mẫu đó nhé.'];

export const THU_GIONG = 'Bé nghe rõ chưa nào?';
/** Bấm "Ủng hộ tác giả" thì một giọng nam trầm miền Bắc cảm ơn. */
export const UNG_HO = 'Yêu quý và ủng hộ tác giả qua mã QR hoặc số tài khoản, chúc bạn thật nhiều niềm vui!';
export const KHEN = ['Thắng rồi! Bé giỏi quá!', 'Hay quá! Cả xóm vỗ tay khen bé kìa.', 'Tuyệt vời! Mình chơi mức khó hơn nhé?', 'Bé làm được rồi! Giỏi lắm!'];
export const DONG_VIEN = ['Suýt được rồi! Mình thử lại lần nữa nhé.', 'Không sao đâu, chơi lại là quen tay ngay.', 'Tiếc quá! Bé làm lại nào, cố lên!', 'Gần đến đích rồi đấy, thử thêm một ván nhé.'];
export const DUNG = ['Đúng rồi!', 'Giỏi quá!', 'Chính xác!'];
export const SAI = 'Chưa đúng rồi. Bé nhìn hình phía trên rồi chọn lại nhé!';
export const HET_CHUYEN = ['Bé nhớ hết cả chuyện!', 'Bé nghe chuyện giỏi quá!', 'Bé đọc hết chuyện rồi!'];
export const LUOT = (ten: string, dau: boolean) => (dau ? `Mời ${ten} chơi trước` : `Đưa máy cho ${ten}`);
/** Tên tự nhập thì không có tiếng thu sẵn, đọc câu chung này. */
export const LUOT_CHUNG = ['Mời bạn chơi trước nhé', 'Đưa máy cho bạn tiếp theo nhé'];
export const HOI_TEN = 'Bạn chơi cùng tên gì nào?';
export const SO = ['Số một', 'Số hai', 'Số ba', 'Số bốn', 'Số năm', 'Số sáu', 'Số bảy', 'Số tám', 'Số chín'];
