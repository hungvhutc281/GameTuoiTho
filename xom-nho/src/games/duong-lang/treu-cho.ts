// Trêu chó quanh làng: lẻn vô sân nhà ông Sáu ném dép, ném đất, bắn súng phốc cho con chó giật đứt xích rồi chạy về nhà.
// Màn trong sân nằm ở san-cho.ts, ở đây là đường chạy và lời thoại.
import { pick } from '../../engine/util.ts';
import { type De } from './luat-chay.ts';
import { sanCho } from './san-cho.ts';
import { moTro, thongTin, type KichBan } from './tro.ts';
import { matCho } from './ve-tren.ts';

const DU = ['rao', 'rom', 'bun', 'ga', 'cui', 'chuoi', 'xe', 'muong'] as const;
const DE: [De, De, De, De] = [
  { dai: 250, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 4, thap: 3, mem: 3, ngang: 1.4 }, vat: [...DU] },
  { dai: 340, v: 7.1, nhip: 1.3, cach: 6.2, duoi: 1.033, them: 0.03, hang: { mot: 3, hai: 2, thap: 3, ngang: 2, cui: 2, mem: 2 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh'] },
  { dai: 430, v: 7.8, nhip: 1.16, cach: 5.8, duoi: 1.038, them: 0.036, hang: { mot: 2, hai: 3, thap: 3, ngang: 2, cui: 2, mem: 2, re: 2, cong: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau', 'thoc'] },
  { dai: 560, v: 8.7, nhip: 1, cach: 5.6, duoi: 1.039, them: 0.066, hang: { hai: 3, thap: 3, ngang: 2, cui: 2, mem: 1, cua: 2, doi: 2, re: 1, cong: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau', 'thoc'] },
];
const CON = (muc: number) => ['chó', 'con Mực', 'đàn chó', 'đàn chó'][muc];
const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 130, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'cui', 'muong', 'canh', 'bun', 'ga'] },
  vung: (m) => (m === 0 ? ['lang'] : m === 1 ? ['lang', 'ngo', 'lang'] : m === 2 ? ['lang', 'dong', 'lang'] : ['lang', 'dong', 'song', 'lang']),
  man1: (C) => sanCho(C, C.s.practice ? 130 : DE[C.muc].dai),
  chay: (C) => ({
    hieu: 'ỐI! CHÓ ĐUỔI KÌA!', ten: CON(C.muc), nho: 'xoan', moi: 'xuong', duoi: [], veDuoi: (c, x, y, r) => matCho(c, x, y, r, C.muc === 1 || C.muc === 3 ? '#4a3a34' : '#d9964a'), tenNho: 'quả xoan', lai: { k: 'sung', chu: 'Bắn', trung: ['Trúng mũi nó!', 'Bốp! Trúng tai!', 'Nó khựng lại rồi!'] }, tenMoi: 'khúc xương', choang: 'Chó mải gặm xương!',
    la: ['GÂU! GÂU!', 'Grừ… gâu!', 'Gâu gâu gâu!'], ban: ['Chạy mau! Chó đuổi kìa!', 'Đợi tao với!', 'Tại mày đấy, trêu nó làm gì!', 'Đừng quay lại nhìn!', 'Sắp về đến nhà rồi!', 'Dép tao đâu rồi?', 'Ha ha, chạy đi!', 'Mẹ ơi cứu con!'],
    bat: { chu: pick(['Chó tóm được rồi!', 'Bị liếm ướt cả mặt!', 'Hết đường chạy!']), loi: pick(['Nó liếm cho một mặt toàn nước miếng rồi ngồi vẫy đuôi', 'Nó ngoạm ống quần kéo lại đòi chơi tiếp', 'Nó nằm đè lên dép, chờ bạn xin lỗi']) },
    ve: { chu: 'Về tới nhà rồi!', loi: pick(['Chó ngồi ngoài cổng vẫy đuôi, hóa ra nó chỉ giữ nhà thôi. Mai mang cục xương sang xin lỗi nó nhé', 'Cả bọn ôm bụng cười, thở không ra hơi', 'Đứa nào cũng rơi mất một chiếc dép, mà vui ghê']) },
  }),
};
export const info = thongTin({
  id: 'treu-cho', lead: 'Trêu chó quanh làng, tớ được', titles: ['Chó tóm được ống quần', 'Chạy nhanh hơn chó con', 'Vua chạy đầu ngõ', 'Thoát cả đàn chó', 'Huyền thoại xuyên làng'],
  goalText: (_, l) => ['Chó xích đầu ngõ, chạy 250 mét', 'Ông Sửu hay thả chó, 340 mét', 'Thêm chó chạy rông, 430 mét', 'Chạy xuyên làng, 560 mét'][l], luatMot: 'Ném dép, ném đất, bắn súng phốc tới khi chó giật đứt xích, rồi chạy về tới sân nhà trước khi bị tóm là thắng. Đứng càng gần mà trúng thì càng nhiều điểm.',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Trêu chó quanh làng');
export { kb };
