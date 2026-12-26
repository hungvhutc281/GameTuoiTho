// Cách chơi sáu trò 9x, 2k: mỗi bước là một đoạn phim ngắn quay từ chính trò chơi, thêm ngón tay chỉ và mũi tên.
import type { Ctx } from '../../art/figures.ts';
import { layAnh } from '../../art/anh.ts';
import { chu, lap, tay, type CachChoi, type Ve } from '../cach-choi-net.ts';
import { veNutTron, type Hinh, type Lenh, type Nut } from './nut-bam.ts';

/** Mỗi tấm phim xếp 3 cột 4 hàng, mười hai hình nối nhau. */
const COT = 3, HANG = 4;
function phim(c: Ctx, w: number, h: number, t: number, ten: string, dai = 1.5) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9dcf0'); g.addColorStop(0.5, '#f8ecc4'); g.addColorStop(1, '#cf9f6a'); c.fillStyle = g; c.fillRect(0, 0, w, h); const a = layAnh(ten); if (!a.complete || !a.naturalWidth) return;
  const i = Math.floor(lap(t, dai) * COT * HANG), fw = a.naturalWidth / COT, fh = a.naturalHeight / HANG, s = Math.max(w / fw, h / fh), sw = w / s, sh = h / s; c.imageSmoothingQuality = 'high'; c.drawImage(a, (i % COT) * fw + (fw - sw) / 2, Math.floor(i / COT) * fh + (fh - sh) / 2, sw, sh, 0, 0, w, h);
}
/** Hàng nút vẽ y như trong trò, thu nhỏ cho vừa đoạn phim. `bam` là nút ngón tay đang đè. */
const KIEU: Record<Lenh, { hinh: Hinh; chu?: string }> = { trai: { hinh: 'trai' }, phai: { hinh: 'phai' }, nhay: { hinh: 'len', chu: 'Nhảy' }, cui: { hinh: 'xuong', chu: 'Cúi' }, nhanh: { hinh: 'set', chu: 'Nhanh' } };
const hangNut = (c: Ctx, w: number, h: number, t: number, bam: Lenh | null, vong = 1) => { const r = Math.min(24, h * 0.13), y = h - r - 9, b = r * 2 + 7, n: Record<Lenh, Nut> = { trai: { x: 10 + r, y, r }, phai: { x: 10 + r + b, y, r }, nhay: { x: w - 10 - r, y: y - b, r }, cui: { x: w - 10 - r, y, r }, nhanh: { x: w - 10 - r - b, y, r } }; for (const k in n) veNutTron(c, n[k as Lenh], { ...KIEU[k as Lenh], bam: bam === k, ...(k === 'nhanh' ? { vong } : {}) }, t); return n; };
/** Bốn động tác chạy lần lượt: né hai bên, nhảy, cúi. */
const NE: Ve = (c, w, h, t) => { phim(c, w, h, t, 'chay-ne', 1.6); const k = (['trai', 'phai', 'nhay', 'cui'] as const)[Math.floor(t / 1.5) % 4], q = lap(t, 1.5), on = q > 0.3 && q < 0.75, n = hangNut(c, w, h, t, on ? k : null)[k]; chu(c, { trai: 'Né trái', phai: 'Né phải', nhay: 'Nhảy', cui: 'Cúi' }[k], w * 0.5, h * 0.15, 24); tay(c, n.x, n.y + 3, on ? 1 : 0); };
const NHANH = (ten = 'chay-nhanh'): Ve => (c, w, h, t) => { phim(c, w, h, t, ten, 1.4); const k = lap(t, 2.4), on = k > 0.2 && k < 0.85, n = hangNut(c, w, h, t, on ? 'nhanh' : null, on ? 1 - (k - 0.2) * 1.4 : 1).nhanh; tay(c, n.x, n.y + 3, on ? 1 : 0); };
/** Một nút tròn lớn ở góc phải, như nút Lặn, nút Cúi. */
const motNut = (c: Ctx, w: number, h: number, t: number, hinh: Hinh, ten: string, on: boolean, ben = 1) => { const r = Math.min(30, h * 0.17), n = { x: ben > 0 ? w - r - 12 : r + 12, y: h - r - 12, r }; veNutTron(c, n, { hinh, chu: ten, bam: on }, t); tay(c, n.x, n.y + 3, on ? 1 : 0); };
/** Cần tròn ở góc trái, ngón tay kéo núm vàng đi vòng vòng. */
const canKeo = (c: Ctx, h: number, t: number) => { const r = Math.min(36, h * 0.2), x = r + 14, y = h - r - 14, a = t * 1.5, dx = Math.cos(a) * r * 0.6, dy = Math.sin(a) * r * 0.6; c.globalAlpha = 0.75; c.fillStyle = '#fffdf6'; c.strokeStyle = '#2b1d15'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke(); c.globalAlpha = 1; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x + dx, y + dy, r * 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); tay(c, x + dx, y + dy + 3, 1); };
const cham = (ten: string, dai: number, x: number, y: number, T = 1.4): Ve => (c, w, h, t) => { phim(c, w, h, t, ten, dai); const k = lap(t, T); tay(c, w * x, h * y, k > 0.35 && k < 0.6 ? 1 : 0); };
const BUOC_CHAY = (ai: string): CachChoi['buoc'] => [
  { chu: 'Hai nút mũi tên bên trái để né sang làn khác. Nút Nhảy để qua rào, qua mương. Nút Cúi để chui dưới cành cây. Vuốt tay trên màn hình cũng được.', ve: NE },
  { chu: `Thanh ở trên cho biết ${ai} còn cách bao xa. Sắp bị bắt thì giữ nút Nhanh có hình tia chớp, nhưng coi chừng hết hơi.`, ve: NHANH() },
];

export const CACH9X: Record<string, CachChoi> = {
  'treu-cho': {
    buoc: [
      { chu: 'Giữ nút bàn chân để rón rén lại gần con chó đang ngủ. Tai nó vểnh lên thì buông tay ra, đứng im!', ve: (c, w, h, t) => { const k = lap(t, 3), giu = k < 0.62; phim(c, w, h, t, 'treu-cho-1', 2); motNut(c, w, h, t, 'chan', giu ? 'Giữ để đi' : 'Đứng im', giu); chu(c, giu ? 'Giữ' : 'Buông!', w * 0.74, h * 0.2, 22, giu ? '#ffd23f' : '#ff8a70'); } },
      { chu: 'Lại càng gần, độ gan càng cao, điểm càng nhiều. Chọn một cách chọc cho nó dậy rồi quay đầu chạy.', ve: cham('treu-cho-2', 2.2, 0.76, 0.72, 2.2) }, ...BUOC_CHAY('chó'),
    ],
    that: { can: 'một khoảng sân rộng và viên phấn. Trò này một bạn đóng vai chó, tuyệt đối không trêu chó thật.', nguoi: 'từ 4 tới 10 bạn.', luat: ['Vẽ một vòng tròn làm ổ chó, cách đó 15 bước vẽ một vạch làm sân nhà.', 'Oẳn tù tì chọn một bạn làm chó, nằm ngủ trong ổ, nhắm mắt.', 'Cả nhóm rón rén lại gần, ai cũng phải chạm được một chân vào vòng tròn.', 'Khi bạn làm chó sủa "Gâu! Gâu!" và bật dậy thì tất cả chạy về sân nhà.', 'Ai bị chạm vào người trước khi qua vạch thì ván sau làm chó.'], nho: 'Chó thật có thể cắn và lây bệnh dại. Gặp chó lạ thì đứng yên, không nhìn thẳng vào mắt nó, không chạy, và gọi người lớn. Lỡ bị cắn hay cào thì rửa vết thương bằng xà phòng dưới vòi nước 15 phút rồi đi tiêm ngay.' },
  },
  'trom-oi': {
    buoc: [
      { chu: 'Chạm vào trái ổi vàng để hái. Trái xanh thì chát, trái có sâu thì làm cả bọn la lên.', ve: cham('trom-oi-1', 2, 0.6, 0.36) },
      { chu: 'Mỗi lần hái là cây rung. Cửa sổ kêu cọt kẹt thì dừng tay. Ông Năm ngó ra mà cây còn rung quá vạch đỏ là lộ!', ve: (c, w, h, t) => { phim(c, w, h, t, 'trom-oi-2', 2); chu(c, 'Dừng tay!', w * 0.3, h * 0.18, 22, '#ff8a70'); } },
      { chu: 'Đủ ổi thì bấm Chuồn thôi. Tham thêm vài trái cũng được, mà dễ bị phát hiện lắm nha.', ve: cham('trom-oi-3', 2, 0.5, 0.74, 1.8) }, ...BUOC_CHAY('ông Năm'),
    ],
    that: { can: 'một sợi dây, vài trái cây cắt bằng giấy, mấy cái chuông nhỏ hoặc lon có sỏi.', nguoi: 'từ 3 tới 8 bạn.', luat: ['Căng dây ngang ngực, treo trái cây giấy xen với chuông.', 'Một bạn làm ông chủ vườn, đứng quay lưng lại.', 'Từng bạn rón rén vào hái. Chuông kêu thì ông chủ vườn quay lại, ai còn nhúc nhích là bị bắt.', 'Hái được trái nào thì mang về nhà. Hết giờ, ai nhiều trái nhất là thắng.'], nho: 'Trái cây trong vườn là công chăm bón của người ta. Muốn ăn thì gõ cửa xin một tiếng, cô bác vui vẻ cho ngay. Leo cây phải có người lớn đứng cạnh.' },
  },
  'be-ngo': {
    buoc: [
      { chu: 'Kéo cần tròn ở góc trái để đi trong ruộng ngô. Vệt sáng là chỗ chú Ba đang nhìn, đừng chạy vào đó.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-1', 2.4); canKeo(c, h, t); } },
      { chu: 'Lỡ bị rọi trúng thì đứng im trong ngô, chú tưởng là gió. Cử động là lộ liền.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-2', 2.4); chu(c, 'Đứng im!', w * 0.74, h * 0.18, 22, '#ff8a70'); } },
      { chu: 'Đứng cạnh bắp ngô vàng một chút là bẻ được. Bẻ lúc gió thổi thì không ai nghe tiếng rắc.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-3', 2); chu(c, lap(t, 2) > 0.5 ? 'Rắc!' : 'Gió lên!', w * 0.28, h * 0.18, 22); } }, ...BUOC_CHAY('chú Ba'),
    ],
    that: { can: 'một sân có vài chỗ nấp, ít que hoặc bắp ngô nhựa làm "ngô", một chiếc đèn pin.', nguoi: 'từ 4 tới 10 bạn.', luat: ['Rải "ngô" khắp sân. Một bạn làm chú Ba cầm đèn pin, đi tuần chậm rãi.', 'Các bạn khác xuất phát từ mép sân, vào nhặt từng bắp mang về.', 'Đèn rọi trúng thì phải đứng im như cây ngô. Ai nhúc nhích thì trả ngô, về vạch làm lại.', 'Nhặt hết ngô thì cả đội thắng. Hết 3 phút còn ngô là chú Ba thắng.'], nho: 'Ruộng ngô là mồ hôi của người nông dân. Muốn ăn ngô nướng thì xin hoặc mua, đừng bẻ trộm và đừng giẫm nát ruộng. Không chơi trong ruộng lúc trời tối.' },
  },
  'tam-song': {
    buoc: [
      { chu: 'Kéo cần tròn ở góc trái để bơi, chạm vào bạn nào là bắt được bạn đó. Đừng bơi qua dây phao đỏ.', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-1', 2.2); canKeo(c, h, t); } },
      { chu: 'Bấm nút Lặn để chui xuống nước, bơi nhanh hơn mà bạn không thấy mình tới.', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-2', 2); const k = lap(t, 2); motNut(c, w, h, t, 'xuong', 'Lặn', k > 0.35 && k < 0.6); } },
      { chu: 'Mẹ gọi về ăn cơm thì bơi lẹ vô bờ, nhặt đủ đôi dép, cái nón, cái khăn rồi chạy!', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-3', 2.2); chu(c, 'Mẹ gọi!', w * 0.72, h * 0.18, 22, '#ff8a70'); } }, ...BUOC_CHAY('mẹ'),
    ],
    that: { can: 'hồ bơi hoặc bãi tắm có người cứu hộ, áo phao vừa người, và người lớn biết bơi xuống nước cùng.', nguoi: 'từ 3 bạn trở lên, cộng ít nhất một người lớn đứng canh suốt buổi.', luat: ['Khởi động tay chân 5 phút, vỗ nước lên ngực và gáy cho quen lạnh.', 'Người lớn chăng dây phao, chỉ chơi ở chỗ nước tới ngực.', 'Một bạn đi bắt, các bạn khác bơi né. Bị chạm vào vai thì đổi vai.', 'Nghe còi thì tất cả lên bờ ngay, lau khô và uống nước ấm.'], nho: 'Không bao giờ tắm sông, ao, hồ khi không có người lớn. Thấy bạn đuối nước thì đừng nhảy xuống: hô to gọi người lớn, ném phao, can nhựa hoặc đưa sào cho bạn bám. Gọi 115.' },
  },
  'phao-giay': {
    buoc: [
      { chu: 'Ba cái pháo giấy, ba nút tròn cùng màu ở dưới. Vòng sáng khép lại vừa khít pháo nào thì bấm ngay nút màu đó.', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-1', 1.8); const k = lap(t, 1.2), x = w * 0.5, y = h * 0.5; c.strokeStyle = k > 0.8 ? '#ffd23f' : '#fffdf6'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 18 + (1 - k) * 42, 0, Math.PI * 2); c.stroke(); tay(c, x, y + 4, k > 0.86 || k < 0.1 ? 1 : 0); } },
      { chu: 'Bấm trúng nhịp liền nhau thì giấy màu bay càng cao, khán giả càng vỗ tay to.', ve: cham('phao-giay-2', 1.8, 0.24, 0.6, 1.2) },
      { chu: 'Diễn xong phải dọn! Chạy dọc đường hội, nhặt hết giấy màu trước khi bác trưởng ban đi kiểm tra tới.', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-3', 1.6); chu(c, 'Nhặt giấy!', w * 0.26, h * 0.16, 20); } }, ...BUOC_CHAY('bác trưởng ban'),
    ],
    that: { can: 'một tờ giấy vở hoặc giấy báo khổ lớn. Muốn có giấy màu bay thì thêm lõi giấy vệ sinh, một quả bóng bay và giấy vụn.', nguoi: 'một mình cũng làm được, càng đông càng vui.', meoTen: 'Ống tung giấy màu', meo: ['Buộc thắt đáy quả bóng bay, cắt bỏ phần đầu rồi bọc kín một đầu lõi giấy.', 'Bỏ giấy vụn vào ống.', 'Hướng ống lên trời, kéo núm bóng ra rồi thả tay: phụt!'], luat: ['Gập đôi tờ giấy theo chiều dài rồi mở ra lấy nếp.', 'Gập bốn góc vào nếp giữa, gập đôi tờ giấy lại theo chiều dài.', 'Gập đôi lần nữa, bẻ hai mũi nhọn xuống thành hình tam giác.', 'Cầm hai mũi nhọn, vung mạnh tay từ trên xuống: BỐP! Giấy bung ra kêu thật to.'], nho: 'Pháo giấy kêu nhờ hơi, không có thuốc nổ, nên an toàn. Đừng tự chế pháo diêm hay pháo có thuốc: rất dễ bỏng tay, hỏng mắt, và pháp luật cấm. Vung pháo giấy xa tai bạn, chơi xong nhớ nhặt sạch giấy.' },
  },
  'nem-bun': {
    buoc: [
      { chu: 'Chạm thẳng vào mục tiêu, hoặc bấm nút Ném cho tự nhắm. Trúng bù nhìn, trúng cái mẹt, trúng xô là có điểm.', ve: cham('nem-bun-1', 2, 0.55, 0.36, 1.1) },
      { chu: 'Bên kia ném lại thì bấm nút Cúi cho kịp. Trúng một cục là bùn che hết mắt!', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-2', 2); const k = lap(t, 2); motNut(c, w, h, t, 'xuong', 'Cúi', k > 0.4 && k < 0.7); chu(c, 'Cúi!', w * 0.24, h * 0.16, 22, '#ff8a70'); } },
      { chu: 'Hết giờ thì chạy đua về nhà. Đội bên kia tay đầy bùn đuổi sát sau lưng!', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-3', 1.6); chu(c, 'Chạy!', w * 0.24, h * 0.16, 22); } }, ...BUOC_CHAY('đội bên kia'),
    ],
    that: { can: 'một bãi đất trống, đất mềm đã nhặt hết sỏi, mảnh sành, và một chậu nước. Quần áo cũ, kính bơi càng tốt.', nguoi: 'từ 4 bạn, chia hai đội.', luat: ['Trộn đất với nước cho dẻo, vo thành viên nhỏ bằng quả chanh, để mềm chứ đừng phơi khô.', 'Dựng vài tấm mẹt, thùng giấy làm mục tiêu cho mỗi bên.', 'Đứng sau vạch, cách nhau 6 bước. Mỗi lượt mỗi bạn ném một viên.', 'Trúng mục tiêu của đội kia được 1 điểm. Đội nào tới 10 điểm trước là thắng.', 'Chơi xong cả hai đội cùng dọn sân rồi đi tắm.'], nho: 'Chỉ ném vào mục tiêu hoặc từ vai trở xuống, không bao giờ ném vào mặt. Không ném đất khô, đất có sỏi đá. Bùn vào mắt thì rửa bằng nước sạch, đừng dụi.' },
  },
};
