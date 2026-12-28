// Trêu chó quanh làng: lẻn vào sân nhà ông Sửu ném dép, ném đất, ghé ống nhòm bắn súng phốc cho con chó giật đứt xích.
// Chó đuổi thì không về nhà ngay mà chạy vòng quanh hai làng: đồng lúa, con đê, lũy tre, chợ, cầu tre rồi mới về.
// Màn trong sân nằm ở san-cho.ts, ở đây là các chặng đường và lời thoại.
import { pick } from '../../engine/util.ts';
import { DOAN, type Chang, type De } from './luat-chay.ts';
import type { Vung } from './canh.ts';
import { sanCho } from './san-cho.ts';
import { moTro, thongTin, type KichBan } from './tro.ts';
import { matCho } from './ve-tren.ts';

const DU = ['rao', 'rom', 'bun', 'ga', 'cui', 'chuoi', 'xe', 'muong'] as const;
/** Bảy chặng của chuyến chạy. Mức dễ thì chặng ngắn và ít kiểu chướng ngại, mức khó thì dài và dồn dập hơn. */
const chang = (m: number): Chang[] => {
  const n = (...a: number[]) => a[m], kho = m > 1, sieu = m > 2, them = (dk: boolean, o: Chang['hang']) => (dk ? o : {});
  return [
    { k: 'xom', ten: 'Xóm mình', n: n(3, 3, 4, 5), hang: { mot: 3, thap: 3, mem: 2, ...them(m > 0, { hai: 2, ngang: 1, cui: 2 }), ...them(kho, { cong: 1 }), ...them(sieu, { cua: 2, doi: 2 }) }, vat: ['rao', 'rom', 'ga', 'cui', 'chuoi', 'xe', 'chum', 'day', ...(m ? ['ganh', 'dap'] as const : [])], nhip: n(1, 1.05, 1.12, 1.18) },
    { k: 'dong', ten: 'Cánh đồng', n: n(3, 4, 4, 5), hang: { mot: 2, ngang: 2, mem: 3, ...them(m > 0, { hai: 2, thap: 2 }), ...them(sieu, { doi: 2, cua: 1 }) }, vat: ['rom', 'bun', 'muong', 'bao', 'xe', ...(m ? ['trau', 'thoc'] as const : [])] },
    { k: 'de', ten: 'Con đê', n: n(5, 5, 6, 6), hang: { mot: 3, thap: 2, ...them(m > 0, { hai: 3, mem: 1 }), ...them(sieu, { doi: 1 }) }, vat: ['rom', 'xe', 'dat', 'bao', 'rao', ...(m ? ['trau', 'dap', 'ganh', 'bun'] as const : [])], cuoi: 'mo' },
    { k: 'tre', ten: 'Lũy tre làng Hạ', n: n(2, 3, 4, 4), hang: { chui: 4, ...them(m > 0, { cui: 2, thap: 1 }), ...them(kho, { hai: 1 }) }, vat: ['canh', 'rao', 'cui', 'chuoi'], nhip: n(1, 1.12, 1.1, 1.06) },
    { k: 'cho', ten: 'Chợ làng Hạ', n: n(3, 3, 4, 5), hang: { mot: 3, thap: 2, ...them(m > 0, { hai: 4, mem: 1 }) }, vat: ['sap', 'thung', 'bao', 'chum', 'ga', 'day', ...(m ? ['ganh', 'dap'] as const : [])], cuoi: 'nap' },
    { k: 'cau', ten: 'Cầu tre', n: n(3, 4, 4, 4), hang: { mot: 3, mem: 2, thap: 1, ...them(m > 0, { hai: 2, cui: 1 }) }, vat: ['rao', 'bun', 'chuoi', 'cui', 'canh', 'ga'], cuoi: 'cau' },
    { k: 'nha', ten: 'Về xóm mình', n: n(3, 3, 4, 5), hang: { mot: 2, thap: 3, ngang: 2, ...them(m > 0, { hai: 2, cui: 2 }), ...them(sieu, { cua: 2, doi: 2 }) }, vat: [...DU, 'day', 'chum', ...(m ? ['ganh', 'dap'] as const : [])] },
  ];
};
const de = (m: number, o: Omit<De, 'dai' | 'hang' | 'vat'>): De => { const g = chang(m); return { ...o, dai: g.reduce((a, x) => a + x.n, 0) * DOAN, hang: {}, vat: [], chang: g }; };
const DE: [De, De, De, De] = [
  de(0, { v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.012, dao: 1 }),
  de(1, { v: 7.1, nhip: 1.3, cach: 6.6, duoi: 1.022, them: 0.02, dao: 1 }),
  de(2, { v: 7.8, nhip: 1.16, cach: 6.6, duoi: 1.02, them: 0.028, dao: 2 }),
  de(3, { v: 8.7, nhip: 1, cach: 7.5, duoi: 1.012, them: 0.052, dao: 2 }),
];
/** Mỗi khúc 24 mét là cảnh nào, theo từng chặng. */
const VUNG: Record<string, (i: number, n: number) => Vung> = { dong: () => 'dong', de: (i, n) => (i ? (i === n - 1 ? 'deraa' : i === n - 2 ? 'dera' : 'de') : 'devao'), tre: () => 'tre', cho: (i, n) => (i === n - 1 ? 'chora' : 'cho'), cau: (i, n) => (i === n - 1 ? 'cau' : i % 2 ? 'dong' : 'ngo') };
const khuc = (m: number): Vung[] => chang(m).flatMap((g) => Array.from({ length: g.n }, (_, i) => VUNG[g.k]?.(i, g.n) ?? 'lang'));
const CON = (muc: number) => ['chó', 'con Mực', 'đàn chó', 'đàn chó'][muc];
const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 130, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'cui', 'muong', 'canh', 'bun', 'ga'] },
  vung: () => ['lang'], khuc,
  man1: (C) => sanCho(C, C.s.practice ? 130 : DE[C.muc].dai),
  chay: (C) => ({
    hieu: 'ỐI! CHÓ ĐUỔI KÌA!', ten: CON(C.muc), nho: 'xoan', moi: 'xuong', duoi: [], veDuoi: (c, x, y, r) => matCho(c, x, y, r, C.muc === 1 || C.muc === 3 ? '#4a3a34' : '#d9964a'), tenNho: 'quả xoan', lai: { k: 'sung', chu: 'Bắn', trung: ['Trúng mũi nó!', 'Bốp! Trúng tai!', 'Nó khựng lại rồi!'] }, tenMoi: 'khúc xương', choang: 'Chó mải gặm xương!',
    chang: {
      xom: { chu: '', loi: ['Đừng chạy về nhà, mẹ biết là ăn đòn đấy! Vòng ra đồng mau!', 'Dẫn nó chạy vòng quanh làng cho nó mệt đi!'] },
      dong: { chu: 'RA CÁNH ĐỒNG!', loi: ['Nhảy qua mương đi, chó ngại nước lắm!', 'Chạy theo bờ ruộng, đừng giẫm vào lúa!'], nen: 'dong' },
      de: { chu: 'LÊN CON ĐÊ!', loi: ['Lên đê đi! Cuối đê có mo cau để trượt đấy!', 'Trên đê gió mát thật, mà nó vẫn đuổi kìa!'], nen: 'gio' },
      tre: { chu: 'LŨY TRE LÀNG HẠ!', loi: ['Chui qua lỗ rào đi, nó to thế nào cũng kẹt!', 'Cúi thấp xuống mà chui!'], nen: 'lang' },
      cho: { chu: 'QUA CHỢ LÀNG HẠ!', loi: ['Xin lỗi bà, cho cháu chạy nhờ ạ!', 'Cuối chợ có đống rơm, nấp vào đấy!'], nen: 'hoi' },
      cau: { chu: 'RA BỜ SÔNG!', loi: ['Phía trước là cầu tre, chạy vào giữa nhé!', 'Cầu tre gãy mấy nhịp, nhớ mà nhảy!'], nen: 'suoi' },
      nha: { chu: 'VỀ XÓM MÌNH RỒI!', loi: ['Đến xóm mình rồi, cố lên!', 'Kia rồi, cổng nhà mình kia rồi!'], nen: 'lang' },
    },
    nap: { suyt: ['Suỵt! Nằm im!', 'Đừng thở mạnh!'], thoat: ['Nó đi rồi! Chạy khẽ thôi!', 'Thoát rồi! Đi mau!'], lo: ['Nó thấy rồi! Chạy mau!', 'Lộ rồi, chạy đi!'] },
    traDep: ['Ơ, nó mang dép trả cho tớ này!', 'Thế mà cả bọn chạy hết hai làng!'],
    la: ['GÂU! GÂU!', 'Grừ… gâu!', 'Gâu gâu gâu!'], ban: ['Chạy mau! Chó đuổi kìa!', 'Đợi tao với!', 'Tại mày đấy, trêu nó làm gì!', 'Đừng quay lại nhìn!', 'Nó vẫn đuổi kìa!', 'Dép tao đâu rồi?', 'Ha ha, chạy đi!', 'Mẹ ơi cứu con!'],
    bat: { chu: pick(['Chó tóm được rồi!', 'Bị liếm ướt cả mặt!', 'Hết đường chạy!']), loi: pick(['Nó liếm cho một mặt toàn nước miếng rồi ngồi vẫy đuôi', 'Nó ngoạm ống quần kéo lại đòi chơi tiếp', 'Nó nằm đè lên dép, chờ bạn xin lỗi']) },
    ve: { chu: 'Về tới nhà rồi!', loi: pick(['Chó đuổi theo hai làng chỉ để trả chiếc dép. Mai mang cục xương sang xin lỗi nó nhé', 'Hóa ra nó ngậm chiếc dép chạy theo trả. Cả bọn ôm bụng cười, thở không ra hơi', 'Nó ngồi vẫy đuôi, nhả chiếc dép ra trước mặt. Từ nay đừng trêu nó nữa nhé']) },
  }),
};
export const info = thongTin({
  id: 'treu-cho', lead: 'Trêu chó quanh làng, tớ được', titles: ['Chó tóm được ống quần', 'Chạy nhanh hơn chó con', 'Vua chạy đầu ngõ', 'Thoát cả đàn chó', 'Huyền thoại xuyên làng'],
  goalText: (_, l) => ['Bảy chặng quanh làng, 528 mét', 'Vòng qua hai làng, 600 mét', 'Thêm chó chạy rông, 720 mét', 'Cả đàn chó đuổi, 816 mét'][l], luatMot: 'Ghé mắt vào ống nhòm mà bắn súng phốc, ném dép, ném đất tới khi chó giật đứt xích. Rồi chạy vòng qua cánh đồng, con đê, lũy tre, phiên chợ, cầu tre. Về tới sân nhà trước khi bị tóm là thắng.',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Trêu chó quanh làng');
export { kb };
