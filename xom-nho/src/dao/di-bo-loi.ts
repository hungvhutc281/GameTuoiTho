// Lời của trò Đi bộ quanh làng: gặp nhau nói gì, dọc đường kể chuyện gì, câu đố, và điều ước của từng bạn.
// Điều ước tả mà không gọi tên, để mức khó thì phải đoán. Thêm sự kiện ở kho-su-kien.ts thì thêm một câu vào UOC.

/** Mỗi bạn đang làm gì lúc gặp, nói gì ban ngày và ban đêm, nhận lời ra sao. */
export const GAP: Record<string, { viec: string; ngay: string; dem: string; di: string; diDem?: string }> = {
  'Tôm': { viec: 'ngoi', ngay: 'Tớ vừa vót xong cái chong chóng này!', dem: 'Tớ ra đây hóng gió cho mát.', di: 'Đi luôn! Ngồi mãi chồn chân lắm rồi!' },
  'Hoa': { viec: 'chum', ngay: 'Tớ đang nhặt hoa rụng để xâu vòng.', dem: 'Tớ đang đếm xem có mấy con đom đóm.', di: 'Đợi tớ buộc lại tóc đã. Xong rồi, đi thôi!' },
  'Tèo': { viec: 'an', ngay: 'Tớ đang gặm bắp ngô. Cắn một miếng không?', dem: 'Mẹ vừa cho tớ bắp ngô nướng, thơm lắm!', di: 'Vừa đi vừa gặm ngô, sướng nhất đời!' },
  'Na': { viec: 'quy', ngay: 'Trời nắng quá, tớ ngồi bóng râm tí.', dem: 'Trăng sáng thế này mà ngủ sớm thì phí.', di: 'Đi chứ! Tớ có lá sen che nắng đây.', diDem: 'Đi chứ! Tớ cầm đèn soi đường cho.' },
  'Cu Tí': { viec: 'chum', ngay: 'Các anh các chị đi đâu thế?', dem: 'Em xin phép mẹ rồi, cho em đi với!', di: 'Hoan hô! Em đi được xa lắm đấy!' },
  'Bống': { viec: 'ngoi', ngay: 'Em đang ru búp bê ngủ.', dem: 'Búp bê của em chưa buồn ngủ.', di: 'Cho cả búp bê của em đi cùng nhé!' },
};
export const RU = ['Đi bộ quanh làng với tớ không?', 'Đi dạo một vòng không?', 'Cả bọn đang đi chơi, đi cùng nhé!', 'Xong việc chưa? Đi chơi đi!', 'Đi với bọn tớ cho vui!'];
export const GOI_BAN = ['Ơi! Các bạn ơi!', 'Có ai ở đấy không? Đi chơi nào!', 'Ú u! Tớ ở đây này!'], THUA_GOI = ['Ơi! Tớ ở đằng này!', 'Tớ đây! Lại đây đi!', 'Ơi! Chờ tớ một tí!'];
export const DO_TRUOC = ['Giải được câu đố này thì tớ đi!', 'Khoan, đố bạn một câu đã!', 'Đáp đúng thì tớ theo luôn!'];
export const DUNG_CHO = ['Đúng chỗ này rồi! Thích quá!', 'Đây rồi! Tớ mong mãi đấy!', 'Hay quá! Xem mãi không chán!', 'Cảm ơn cả bọn đã đưa tớ tới!', 'Về tớ phải kể cho bà nghe mới được!', 'Đẹp hơn cả tớ tưởng!'];
export const SAI_CHO = ['Không phải chỗ này, nhưng xem tí cũng vui!', 'Chưa đúng rồi. Nhớ lại lời tớ nói xem!', 'Gần giống thôi. Đi tìm tiếp đi!'];
export const MET = ['Chờ tớ với, mỏi chân quá!', 'Đi chậm thôi, tớ hụt hơi rồi!', 'Nghỉ tí đi, chân tớ như đeo đá ấy!'], LAC = ['Đợi với! Bỏ tớ lại à?', 'Quay lại đón tớ với!'], DON = ['May quá, bạn quay lại!', 'Tưởng bị bỏ quên rồi chứ!'];
export const NGHI = ['Ngồi đây mát thật!', 'Chia nhau cái bánh đa này!', 'Uống ngụm nước rồi đi tiếp.', 'Khoai còn nóng, thổi đi đã!', 'Duỗi chân ra một tí, sướng quá!', 'Miếng to nhất phần em bé nhé!'];
export const NAM_TAY = ['Nắm tay nhau cho khỏi lạc!', 'Dàn hàng ngang nào!', 'Tay ai mà ấm thế!'];
export const DUA = { moi: ['Đua tới chỗ cắm cờ không?', 'Ai tới cờ trước là nhất xóm!'], bat: 'Chuẩn bị… chạy!', thang: ['Bạn chạy nhanh như gió ấy!', 'Thua rồi! Bạn khỏe thật đấy!'], thua: ['Tớ về nhất rồi nhé!', 'Suýt nữa thì bạn thắng!'] };
export const DEP = { keu: ['Ối, dép tớ đứt quai rồi!', 'Khoan đã, quai dép tuột mất rồi!'], giup: ['Để tớ buộc tạm sợi dây chuối cho.', 'Đưa đây, tớ xỏ lại quai cho.'], xong: ['Đi được rồi! Cảm ơn bạn nhé!', 'Chắc hơn cả dép mới!'] };
export const KIA = ['Kìa, có gì vui lắm! Lại gần xem đi!', 'Dừng lại xem một tí đi!', 'Ơ, đông người thế kia kìa!', 'Vào xem đi, tớ thích chỗ này!', 'Lại đây mà xem này!'];
export const SAP_VE = { ngay: 'Sắp tới giờ cơm rồi đấy nhé!', dem: 'Sắp tới giờ ngủ rồi đấy nhé!' }, VE = { ngay: 'Về ăn cơm thôi con ơi!', dem: 'Muộn rồi, về ngủ thôi con ơi!' };
export const CHUP = ['Đứng sát vào nào! Cười lên!', 'Một, hai, ba, cười!'];

/** Câu đồng dao hát đối: bé hát một câu, các bạn đáp một câu. */
export const DONG_DAO: readonly (readonly string[])[] = [
  ['Dung dăng dung dẻ', 'Dắt trẻ đi chơi', 'Đến ngõ nhà trời', 'Lạy cậu lạy mợ', 'Cho cháu về quê', 'Cho dê đi học', 'Cho cóc ở nhà', 'Cho gà bới bếp'],
  ['Con mèo mà trèo cây cau', 'Hỏi thăm chú chuột đi đâu vắng nhà', 'Chú chuột đi chợ đường xa', 'Mua mắm mua muối giỗ cha con mèo'],
  ['Ông giẳng ông giăng', 'Xuống chơi với tôi', 'Có bầu có bạn', 'Có ván cơm xôi', 'Có nồi cơm nếp', 'Có trâu cày ruộng', 'Có muống thả ao', 'Ông sao trên trời'],
  ['Nhong nhong nhong nhong', 'Ngựa ông đã về', 'Cắt cỏ Bồ Đề', 'Cho ngựa ông ăn'],
  ['Cái Bống là cái bống bang', 'Khéo sảy khéo sàng cho mẹ nấu cơm', 'Mẹ Bống đi chợ đường trơn', 'Bống ra gánh đỡ chạy cơn mưa ròng'],
  ['Thằng Bờm có cái quạt mo', 'Phú ông xin đổi ba bò chín trâu', 'Bờm rằng Bờm chẳng lấy trâu', 'Phú ông xin đổi ao sâu cá mè', 'Bờm rằng Bờm chẳng lấy mè', 'Phú ông xin đổi nắm xôi, Bờm cười'],
];

/** Chuyện phiếm dọc đường. Số đứng đầu là ai nói: 0 là bé, 1 và 2 là hai bạn đi cùng. `ai` là chuyện riêng của bạn nào. */
export interface Chuyen { l: readonly (readonly [0 | 1 | 2, string])[]; khi?: 'ngay' | 'dem'; ai?: readonly string[] }
/** Chuyện trò và câu đố chia đôi: mỗi cảnh một nửa, cảnh ngày kia cảnh đêm nọ nửa còn lại, nên giọng nói cũng chỉ tải một nửa. */
export const cuaCanh = (i: number, canh: number) => i % 2 === (canh > 1 ? 1 : 0);
export const CHUYEN: readonly Chuyen[] = [
  { l: [[1, 'Mai được nghỉ học, đi câu cá nhé!'], [0, 'Đi chứ! Tớ đào giun cho.'], [2, 'Nhớ lấy con to to ấy!']] },
  { l: [[1, 'Hôm qua tớ được mười điểm chính tả đấy!'], [0, 'Giỏi thế! Thảo nào cười suốt từ nãy.'], [1, 'Mẹ thưởng cho hẳn quả trứng luộc.']] },
  { l: [[1, 'Bạn thích mùa nào nhất?'], [0, 'Mùa hè, được nghỉ ba tháng liền!'], [2, 'Tớ thích Tết, có bánh chưng với áo mới.']] },
  { l: [[1, 'Đám mây kia giống con trâu quá!'], [2, 'Không, giống cái bánh mì chứ!'], [0, 'Hai bạn đói bụng rồi đấy.']], khi: 'ngay' },
  { l: [[1, 'Bà tớ bảo ăn cơm không được bỏ thừa.'], [0, 'Bà tớ cũng bảo thế. Hạt gạo là hạt ngọc mà.']] },
  { l: [[1, 'Lớn lên tớ lái máy bay.'], [2, 'Tớ làm thầy giáo làng.'], [0, 'Tớ thì làm người dẫn cả bọn đi chơi!']] },
  { l: [[1, 'Con mèo nhà tớ đẻ năm con rồi.'], [0, 'Cho tớ xin một con nhé!'], [1, 'Đợi nó mở mắt đã.']] },
  { l: [[1, 'Đố bạn đi mà không giẫm vào bóng mình đấy!'], [0, 'Ơ, khó thật!'], [2, 'Nhảy lên thì được một tí thôi.']], khi: 'ngay' },
  { l: [[1, 'Sợ ma thì nắm tay tớ này.'], [0, 'Ai thèm sợ! Mà… nắm tay cũng được.']], khi: 'dem' },
  { l: [[1, 'Nhìn lên trăng xem có thấy chú Cuội không?'], [0, 'Thấy! Chú đang ngồi gốc đa.'], [2, 'Trâu của chú ăn lúa rồi kìa!']], khi: 'dem' },
  { l: [[1, 'Đom đóm bỏ vào vỏ trứng là thành cái đèn đấy.'], [0, 'Xem một tí rồi thả nó ra nhé.'], [1, 'Ừ, kẻo nó nhớ nhà.']], khi: 'dem' },
  { l: [[1, 'Hôm nào cả bọn sang làng bên chơi nhé.'], [0, 'Phải xin phép mẹ đã.'], [2, 'Nhớ rủ cả tớ đấy!']] },
  { l: [[1, 'Áo này là áo của anh tớ để lại đấy.'], [0, 'Áo tớ cũng thế, mặc vào mát lắm!']] },
  { l: [[1, 'Có mùi khoai nướng ở đâu ấy nhỉ?'], [0, 'Mũi thính như cún!'], [2, 'Đi theo mùi là tới nơi.']] },
  { l: [[1, 'Ông tớ bảo cây đa này già hơn cả ông.'], [0, 'Thế thì nó phải biết nhiều chuyện lắm.'], [2, 'Giá mà nó biết kể nhỉ!']] },
  { l: [[1, 'Hát bài gì đi cho đỡ mỏi chân!'], [0, 'Được, cả bọn cùng hát nhé!']] },
  { l: [[1, 'Tớ biết đường tắt đấy.'], [0, 'Lần trước đi đường tắt, lội cả xuống ruộng!'], [2, 'Đi đường làng cho chắc!']] },
  { l: [[1, 'Bi của tớ thua hết rồi.'], [0, 'Mai tớ cho mượn năm viên.'], [1, 'Bạn tốt nhất xóm!']] },
  { l: [[1, 'Chiều nay mẹ tớ nấu canh cua.'], [2, 'Nhà tớ có cà pháo.'], [0, 'Ghép lại là được một mâm rồi!']] },
  { l: [[1, 'Nghe tiếng dế kìa, rích rích rích.'], [0, 'Nó đang gọi bạn đấy.'], [2, 'Giống mình lúc nãy gọi nhau.']], khi: 'dem' },
  { l: [[1, 'Đi chậm thôi, chân em ngắn lắm!'], [0, 'Ừ, cả bọn chờ em nhé.']], ai: ['Cu Tí', 'Bống'] },
  { l: [[1, 'Búp bê của em mỏi chân rồi.'], [0, 'Thế thì em bế nó lên.'], [1, 'Em bế từ nãy đấy chứ!']], ai: ['Bống'] },
  { l: [[1, 'Chong chóng của tớ quay tít rồi này!'], [0, 'Chạy nhanh nữa là nó kêu vù vù đấy!']], ai: ['Tôm'], khi: 'ngay' },
  { l: [[1, 'Ngô ngọt thật đấy, ai cắn một miếng không?'], [0, 'Cho tớ hai hàng hạt thôi!']], ai: ['Tèo'] },
  { l: [[1, 'Tớ nhặt được bông hoa này, đẹp chưa?'], [0, 'Đẹp! Cài lên tóc đi.']], ai: ['Hoa'], khi: 'ngay' },
  { l: [[1, 'Vào đi chung lá sen với tớ cho mát.'], [0, 'Lá sen to bằng cái ô ấy nhỉ!']], ai: ['Na'], khi: 'ngay' },
  { l: [[1, 'Mai tới lượt ai trực nhật ấy nhỉ?'], [0, 'Hình như là… tớ!'], [2, 'Thế thì về ngủ sớm đi!']] },
  { l: [[1, 'Hôm nọ mưa to, tắm mưa vui nhỉ!'], [0, 'Về bị mẹ mắng một trận.'], [2, 'Nhưng mà vẫn vui!']] },
  { l: [[1, 'Sau này lớn rồi, còn đi với nhau thế này không?'], [0, 'Còn chứ! Hẹn nhau ở cổng làng nhé.'], [2, 'Ngoắc tay nào!']] },
  { l: [[1, 'Có ông sao vừa rơi kìa! Ước đi!'], [0, 'Ước rồi, nhưng không nói đâu.'], [2, 'Tớ ước mai lại được đi chơi.']], khi: 'dem' },
  { l: [[1, 'Con chó nhà ông Sửu có ở ngoài không đấy?'], [0, 'Nó ngủ rồi, đi khẽ thôi.'], [2, 'Suỵt!']] },
  { l: [[1, 'Đếm xem đi được bao nhiêu bước rồi?'], [0, 'Một nghìn, hay hai nghìn ấy.'], [2, 'Đếm lại từ đầu đi!']] },
  { l: [[1, 'Nhà bà tớ có cây ổi sai lắm.'], [0, 'Hôm nào xin bà mấy quả nhé.'], [2, 'Nhớ mang theo muối ớt!']] },
  { l: [[1, 'Bác Bính bảo ra Tết làng có hội đấy.'], [0, 'Có đánh đu không?'], [2, 'Có cả kéo co nữa!']] },
  { l: [[1, 'Tớ thuộc bảng cửu chương bảy rồi.'], [0, 'Bảy tám?'], [1, 'Năm mươi… sáu! Đúng không?']] },
  { l: [[1, 'Gió mát quá, dang tay ra đi!'], [0, 'Như sắp bay lên ấy!'], [2, 'Bay về nhà ăn cơm luôn!']] },
];

/** Câu đố dân gian: đáp án đúng đứng đầu. */
export const CAU_DO: readonly (readonly [string, string, string, string])[] = [
  ['Da cóc mà bọc trứng gà, bổ ra thơm phức cả nhà muốn ăn.', 'Quả mít', 'Quả bưởi', 'Quả cam'],
  ['Thân em nửa chuột nửa chim, ngày treo chân ngủ, tối tìm mồi bay.', 'Con dơi', 'Con cú', 'Con sóc'],
  ['Con gì ăn no, bụng to mắt híp, mồm kêu ụt ịt?', 'Con lợn', 'Con trâu', 'Con mèo'],
  ['Con gì mào đỏ, gáy ò ó o, gọi người thức dậy?', 'Con gà trống', 'Con vịt', 'Con chim sẻ'],
  ['Áo xanh lạt buộc vuông vuông, trong đỗ trong thịt, Tết thường có em.', 'Bánh chưng', 'Bánh đa', 'Bánh rán'],
  ['Vừa bằng hạt đỗ, ăn giỗ cả làng.', 'Con ruồi', 'Con chuột', 'Con gà'],
  ['Trong nhà có bà hay quét.', 'Cái chổi', 'Cái quạt', 'Cái nồi'],
  ['Ngày rằm tròn vành vạnh, mồng một trốn đi đâu mất?', 'Mặt trăng', 'Mặt trời', 'Cái đèn'],
  ['Có răng mà chẳng có mồm, nhai cỏ nhồm nhoàm, cơm chẳng chịu ăn.', 'Cái liềm', 'Cái lược', 'Con trâu'],
  ['Cây gì nhiều đốt, làm đũa, làm nôi, làm cả sáo diều?', 'Cây tre', 'Cây chuối', 'Cây cau'],
  ['Con gì mắt sáng trong veo, thích nằm sưởi nắng, thích trèo cây cau?', 'Con mèo', 'Con chó', 'Con gà'],
  ['Con gì nhỏ bé mà hát khỏe ghê, suốt cả mùa hè râm ran trong lá?', 'Con ve', 'Con dế', 'Con ếch'],
  ['Con gì đuôi ngắn tai dài, mắt hồng lông mượt, có tài chạy nhanh?', 'Con thỏ', 'Con chuột', 'Con bò'],
  ['Con gì có cánh mà lại biết bơi, ngày xuống ao chơi, đêm về đẻ trứng?', 'Con vịt', 'Con cá', 'Con ong'],
  ['Cái gì đi thì đứng, đứng thì đổ?', 'Xe đạp', 'Cái ghế', 'Cái thang'],
  ['Con gì nghiến răng là trời đổ mưa?', 'Con cóc', 'Con ốc', 'Con gà'],
  ['Trong đầm gì đẹp nhất, lá xanh, bông trắng, nhị vàng?', 'Hoa sen', 'Hoa cúc', 'Hoa đào'],
  ['Hạt gì chín vàng ngoài đồng, xay ra trắng ngần, nấu lên dẻo thơm?', 'Hạt lúa', 'Hạt đỗ', 'Hạt na'],
  ['Bốn chân mà chẳng biết đi, quanh năm đứng yên cho bé ngồi lên.', 'Cái ghế', 'Con bò', 'Cái nồi'],
  ['Con gì cõng nhà trên lưng, trời mưa mới bò ra chơi?', 'Con ốc sên', 'Con giun', 'Con cóc'],
  ['Áo vàng nhiều lớp, tóc râu đỏ hoe, hạt xếp hàng đều như răng bé?', 'Bắp ngô', 'Củ khoai', 'Quả na'],
  ['Mình tròn, mặt bịt da trâu, gõ vào tùng tùng, trường nào cũng có.', 'Cái trống', 'Cái mâm', 'Cái giếng'],
  ['Không cánh mà bay, có đuôi có dây, gió to thì thích, trời mưa thì sầu.', 'Cái diều', 'Con chim', 'Đám mây'],
  ['Cái gì ngày nằm góc bếp, tối tới thì thắp sáng cả nhà?', 'Cây đèn dầu', 'Cái chổi', 'Cái chum'],
  ['Lá tròn như cái ô xanh, mưa rơi không ướt, giữa đầm che cá.', 'Lá sen', 'Lá tre', 'Lá mít'],
  ['Con gì đi thì ngang, có hai càng to tướng?', 'Con cua', 'Con cá', 'Con tôm'],
];
export const DO_DUNG = ['Đúng rồi! Giỏi thật!', 'Chuẩn luôn! Đi nhanh lên nào!', 'Biết ngay là bạn đoán được!'], DO_SAI = ['Sai rồi, nghĩ lại xem!', 'Ha ha, không phải đâu!'], DO_HET = 'Chịu à? Để tớ nói cho nhé:';

/** Điều ước ứng với từng sự kiện ven đường. */
export const UOC: Record<string, string> = {
  'cho-coc': 'Tới chỗ các bà bán rau bán cá, tớ thèm bánh rán!', 'gieng-lang': 'Tớ khát rồi, tới chỗ có gầu múc nước mát lạnh đi!', 'cat-toc': 'Tới chỗ có tông đơ lách cách, gương treo trên cây ấy!', 'keo-keo': 'Tớ thèm thứ kéo dài dẻo quẹo, ngọt lịm ấy!',
  'kem-que': 'Nóng quá! Tìm chỗ có chuông leng keng mát lạnh đi!', 'o-an-quan': 'Tìm chỗ có hai ô quan to với mấy chục viên sỏi ấy!', 'nhay-day': 'Tới chỗ mấy bạn nhảy qua sợi dây chun ấy!', 'ban-bi': 'Tới chỗ mấy bạn bò ra đất ngắm viên thủy tinh ấy!',
  'co-tuong': 'Tới chỗ các cụ hô chiếu tướng, râu rung rung ấy!', 'tem-trau': 'Tớ muốn xem bà gấp lá xanh thành con chim phượng!', 'to-he': 'Tới chỗ có con gà, con lợn bằng bột cắm trên que!', 'lop-hoc': 'Tới chỗ đọc a, bờ, cờ dưới bóng cây ấy!',
  'phoi-thoc': 'Tới cái sân vàng óng, có bầy gà rình ăn vụng ấy!', 'gia-gao': 'Tới chỗ thình thịch, chày nện vào cối ấy!', 'dan-ro': 'Tới chỗ ông vót nan, tay luồn thoăn thoắt ấy!', 'sua-xe': 'Tới chỗ có chậu nước tìm lỗ thủng, bơm xì xịch ấy!',
  'dong-nat': 'Tớ có đôi dép đứt này, tới chỗ đổi được kẹo đi!', 'keo-co-xom': 'Tới chỗ hai xóm giằng nhau một sợi dây thừng ấy!', 'da-cau': 'Tới chỗ có cái lông gà bay lên bay xuống ấy!', 'lo-co': 'Tới chỗ có mấy ô vẽ bằng gạch non, nhảy một chân ấy!',
  'hai-oi': 'Tới vườn bà có quả thơm lắm, phải lấy sào mới tới!', 'chup-anh': 'Tớ muốn có tấm hình! Tới chỗ bác đeo cái hộp đen ấy!', 'thue-truyen': 'Tới cái sạp có cả trăm quyển tranh cho thuê ấy!', 'nghe-dai': 'Tới chỗ các chú hét vào cái hộp biết nói: Sút! Vào!', 'dam-cuoi': 'Tới chỗ có cô dâu ngồi sau xe đạp ấy!',
  'hop-lang': 'Tới sân đình nghe các cụ bàn chuyện cả làng đi!', 'mua-lan': 'Tìm con gì đầu to sặc sỡ, nhảy theo tiếng trống ấy!', 'pha-co': 'Tớ thèm bưởi với hồng trên mâm cỗ trông trăng rồi!', 'lam-den-sao': 'Tới chỗ dán giấy bóng kính lên khung tre năm cánh!',
  'chieu-phim': 'Tới chỗ có tấm vải trắng to, người chạy được trên đó!', 'roi-nuoc': 'Tới chỗ chú Tễu cười trên mặt ao ấy, hay lắm!', 'hat-cheo': 'Tới chiếu hoa có người vẽ mặt, trống tom tom chát!', 'trong-hoi': 'Nghe tùng tùng tùng vang cả làng, tìm người đánh đi!',
  'luoc-banh': 'Tới chỗ nồi to sôi sùng sục, cả nhà thức canh lửa!', 'dien-tu': 'Tới quán có tay bấm bốn nút tạch tạch ấy!', 'ruoc-den': 'Tới đoàn người xách ánh sáng đi vòng quanh sân ấy!', 'den-keo-quan': 'Tìm cái đèn có đàn ngựa chạy mãi không mỏi chân!',
  'den-lon': 'Tới chỗ đẩy vỏ hộp sữa có nến, đục đầy lỗ sáng ấy!', 'bong-bay': 'Tớ thích thứ tròn tròn, buông tay ra là bay mất!', 'nem-vong': 'Tới chỗ ném cái vòng tre, trúng cổ chai là có quà!', 'ngua-go': 'Tớ muốn cưỡi con ngựa không ăn cỏ, chạy vòng tròn ấy!',
  'dap-nieu': 'Tới chỗ bịt mắt đập cái nồi đất, vỡ ra toàn kẹo!', 'chuyen-ma': 'Tới chỗ đèn dầu leo lét, ai cũng co chân lên ấy!', 'nuong-ngo': 'Tới chỗ than đỏ, quạt phành phạch, thơm nức mũi ấy!', 'ong-do': 'Tới chỗ ông mài mực, viết chữ lên giấy đỏ ấy!',
  'phao-bong': 'Tới chỗ que cháy tóe sao li ti trên tay ấy!', 'quan-ho': 'Tới chỗ liền anh liền chị hát đối nhau đi!', 'danh-du': 'Tới chỗ hai người đứng trên bàn, nhún bổng lên trời ấy!', 'banh-deo': 'Tới chỗ gõ khuôn gỗ cộp một cái ra bông hoa ngọt!', 'do-choi-trung-thu': 'Tới hàng có mặt nạ, trống ếch, tàu thủy sắt tây ấy!',
  'ngam-trang': 'Tới chỗ cả nhà trải chiếu, ngửa cổ nhìn trời ấy!', 'dieu-dem': 'Nghe vi vu trên cao không? Tìm người cầm dây đi!', 'xem-ti-vi': 'Tới cái sân cả xóm chụm đầu trước cái hộp sáng ấy!', 'dom-dom': 'Tớ muốn bắt thứ nhấp nháy như sao mà bay là là ấy!',
  'dem-sao': 'Tới đống rơm có bạn nằm đếm một, hai, ba tới nghìn!', 'chuyen-cuoi': 'Tới nghe bà kể vì sao có người ngồi trên trăng!', 'soi-ech': 'Nghe ộp ộp chưa? Tìm bác cầm đèn đi rón rén ấy!', 'cat-vo': 'Tới bờ ao có tấm lưới vuông, nhấc lên là cá nhảy!',
  'bong-tay': 'Tới chỗ mất điện, bàn tay hóa thành con chim ấy!', 'nuong-khoai': 'Tới đống lửa có thứ vùi trong tro, bóc ra bỏng tay!', 'dap-lua': 'Tới chỗ quật bó lúa bồm bộp dưới trăng ấy!', 'tat-nuoc': 'Tới chỗ hai người kéo dây, hất cả trăng lên ruộng!',
  'ru-em': 'Khẽ thôi, tới chỗ có tiếng à ơi kẽo kẹt ấy!', 'thoi-sao': 'Có ai thổi ống tre nghe hay quá, tới đi!', 'dan-bau': 'Tìm cây đàn chỉ có mỗi một dây đi!', 'che-xanh': 'Khát rồi, tới chỗ có ấm ủ trong giỏ với kẹo lạc ấy!',
  'no-bong': 'Bịt tai vào! Tới chỗ nổ bùm một cái, thơm lừng ấy!', 'tron-tim': 'Tới chỗ có bạn úp mặt vào cây đếm năm, mười ấy!', 'rong-ran': 'Tới chỗ túm áo nhau thành cái đuôi dài ấy!', 'hoc-den-dau': 'Tới nhà bạn chăm nhất xóm, đèn bé bằng hạt đỗ ấy!',
  'gia-com': 'Tới chỗ có mùi lúa non gói lá sen ấy!', 'mac-man': 'Tới cái hiên có nhà vải trắng, nằm trong khỏi muỗi!', 'hoa-dang': 'Tới bờ nước có những ngọn nến biết bơi ấy!', 'bat-de': 'Tới chỗ bịt mắt đi tìm con be be ấy!', 'nghe-radio': 'Tới chỗ cả nhà nín thở nghe cái hộp kể chuyện khuya!',
  'tha-dieu-de': 'Lên đê đi! Có cánh giấy đang no gió ấy!', 'chan-trau': 'Tìm bạn ngồi trên lưng trâu mà thổi sáo ấy!', 'gat-lua': 'Tới chỗ các cô đội nón, liềm đưa xoèn xoẹt ấy!', 'tuot-lua': 'Tới cái máy đạp chân kêu rù rù, thóc bắn rào rào!',
  'chau-chau': 'Tới chỗ rón rén úp tay bắt con nhảy tanh tách ấy!', 'mo-cua': 'Tới chỗ thò tay xuống hang, cẩn thận bị kẹp ấy!', 'up-nom': 'Tới chỗ chụp cái lồng tre xuống nước bắt cá ấy!', 'da-bong': 'Tới chỗ lấy hai cái dép làm khung thành ấy!',
  'tam-trau': 'Tới chỗ kỳ lưng cho bạn có hai cái sừng ấy!', 'co-lau': 'Tới chỗ quân ta phất bông lau, hô xung phong ấy!', 'choi-chuyen': 'Tới chỗ tung bóng nhặt que, miệng đếm một mốt ấy!', 'com-dong': 'Đói rồi! Tới chỗ giở nắm cơm, cà muối ngoài ruộng ấy!',
  'dot-dong': 'Tới chỗ có khói lam với mùi cá nướng ấy!', 'hai-sen': 'Tới chỗ người ngồi thuyền giữa lá to lá nhỏ ấy!', 'cay-lua': 'Tới chỗ các cô lom khom, hàng mạ xanh thẳng tắp ấy!', 'cay-ruong': 'Tới chỗ hô vắt, vắt! Đất lật lên từng luống ấy!',
  'nhao-rom': 'Tới chỗ lộn nhào không đau, tóc dính đầy rơm ấy!', 'xe-trau': 'Tới cái xe bánh gỗ, chở cao như cái nhà vàng ấy!', 'cau-ca': 'Suỵt! Tới chỗ nhìn cái phao, nó chìm là giật ấy!', 'may-bay': 'Tới chỗ cả bọn vẫy tay lên trời gọi bác phi công ấy!',
  'bu-nhin': 'Tìm ông đứng giữa ruộng, đội nón mà không biết nói!', 'thuyen-giay': 'Tới con mương có đoàn tàu gấp bằng giấy vở ấy!', 'co-dau-chu-re': 'Tới đám cưới mà cô dâu cài hoa dại, chú rể sún răng!', 'keo-mo-cau': 'Tớ muốn đi cái xe không bánh, bạn kéo bạn ngồi ấy!', 'hoa-cai': 'Tới cánh đồng vàng rực, ai cũng tạo dáng chụp hình!',
};
