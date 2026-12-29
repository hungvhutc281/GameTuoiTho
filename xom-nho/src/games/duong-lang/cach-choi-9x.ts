// Cách chơi tám trò 9x, 2k: mỗi bước là một đoạn phim ngắn quay từ chính trò chơi, thêm ngón tay chỉ và mũi tên.
// Quay lại phim thì giữ khung 3 cột 4 hàng, mỗi hình 360x225, lưu ở public/img/9x.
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
const KIEU: Record<Lenh, { hinh: Hinh; chu?: string }> = { trai: { hinh: 'trai' }, phai: { hinh: 'phai' }, nhay: { hinh: 'len', chu: 'Nhảy' }, cui: { hinh: 'xuong', chu: 'Cúi' }, nhanh: { hinh: 'set', chu: 'Nhanh' }, nem: { hinh: 'sung', chu: 'Ném' } };
const hangNut = (c: Ctx, w: number, h: number, t: number, bam: Lenh | null, vong = 1) => { const r = Math.min(24, h * 0.13), y = h - r - 9, b = r * 2 + 7, n: Record<Lenh, Nut> = { trai: { x: 10 + r, y, r }, phai: { x: 10 + r + b, y, r }, nhay: { x: w - 10 - r, y: y - b, r }, cui: { x: w - 10 - r, y, r }, nhanh: { x: w - 10 - r - b, y, r }, nem: { x: w - 10 - r - b, y: y - b, r } }; for (const k in n) veNutTron(c, n[k as Lenh], { ...KIEU[k as Lenh], bam: bam === k, ...(k === 'nhanh' ? { vong } : {}) }, t); return n; };
/** Bốn động tác chạy lần lượt: né hai bên, nhảy, cúi. */
const NE: Ve = (c, w, h, t) => { phim(c, w, h, t, 'chay-ne', 1.6); const k = (['trai', 'phai', 'nhay', 'cui'] as const)[Math.floor(t / 1.5) % 4], q = lap(t, 1.5), on = q > 0.3 && q < 0.75, n = hangNut(c, w, h, t, on ? k : null)[k]; chu(c, { trai: 'Né trái', phai: 'Né phải', nhay: 'Nhảy', cui: 'Cúi' }[k], w * 0.5, h * 0.15, 24); tay(c, n.x, n.y + 3, on ? 1 : 0); };
const NHANH = (ten = 'chay-nhanh'): Ve => (c, w, h, t) => { phim(c, w, h, t, ten, 1.4); const k = lap(t, 2.4), on = k > 0.2 && k < 0.85, n = hangNut(c, w, h, t, on ? 'nhanh' : null, on ? 1 - (k - 0.2) * 1.4 : 1).nhanh; tay(c, n.x, n.y + 3, on ? 1 : 0); };
/** Một nút tròn lớn ở góc phải, như nút Lặn, nút Cúi. */
const motNut = (c: Ctx, w: number, h: number, t: number, hinh: Hinh, ten: string, on: boolean, ben = 1) => { const r = Math.min(30, h * 0.17), n = { x: ben > 0 ? w - r - 12 : r + 12, y: h - r - 12, r }; veNutTron(c, n, { hinh, chu: ten, bam: on }, t); tay(c, n.x, n.y + 3, on ? 1 : 0); };
/** Cần tròn ở góc trái, ngón tay kéo núm vàng đi vòng vòng. */
const canKeo = (c: Ctx, h: number, t: number) => { const r = Math.min(36, h * 0.2), x = r + 14, y = h - r - 14, a = t * 1.5, dx = Math.cos(a) * r * 0.6, dy = Math.sin(a) * r * 0.6; c.globalAlpha = 0.75; c.fillStyle = '#fffdf6'; c.strokeStyle = '#2b1d15'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke(); c.globalAlpha = 1; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x + dx, y + dy, r * 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); tay(c, x + dx, y + dy + 3, 1); };
const cham = (ten: string, dai: number, x: number, y: number, T = 1.4): Ve => (c, w, h, t) => { phim(c, w, h, t, ten, dai); const k = lap(t, T); tay(c, w * x, h * y, k > 0.35 && k < 0.6 ? 1 : 0); };
/** Giữ nút tròn, kéo ra để ngắm rồi buông: ngón tay trượt từ nút lên, nhấc lên đúng lúc ném. */
const keoNem = (c: Ctx, w: number, h: number, t: number, hinh: Hinh, ten: string, T = 2) => { const k = lap(t, T), on = k > 0.12 && k < 0.72, q = Math.min(1, Math.max(0, (k - 0.2) / 0.4)), r = Math.min(30, h * 0.17), n = { x: w - r - 12, y: h - r - 12, r }; veNutTron(c, n, { hinh, chu: ten, bam: on }, t); const x = n.x - q * 34, y = n.y - q * 20; if (on && q > 0.1) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(n.x, n.y); c.lineTo(x, y); c.stroke(); c.setLineDash([]); } tay(c, x, y + 3, on ? 1 : 0); };
const BUOC_CHAY = (ai: string, nut: string, hinh: Hinh, mon: string, nhom = false): CachChoi['buoc'] => [
  { chu: 'Hai nút mũi tên bên trái để né sang làn khác. Nút Nhảy để qua rào, qua mương. Nút Cúi để chui dưới cành cây. Vuốt tay trên màn hình cũng được.', ve: NE },
  nhom ? { chu: `Đang chạy mà giữ nút Bắn thì mình ngoái lại, nhòm qua ống nhòm. Vạch chuyển vàng thì buông tay, trúng là chó khựng lại. Mỗi lần tốn ba quả xoan.`, ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-6', 2); keoNem(c, w, h, t, hinh, nut); } } : { chu: `Đang chạy mà giữ nút ${nut} thì mình ngoái lại ngắm. Tâm ngắm chuyển vàng thì buông tay, trúng là ${ai} khựng lại. Mỗi lần tốn ba ${mon}.`, ve: (c, w, h, t) => { phim(c, w, h, t, 'chay-nem', 2); keoNem(c, w, h, t, hinh, nut); } },
  { chu: `Thanh ở trên cho biết ${ai} còn cách bao xa. Sắp bị bắt thì giữ nút Nhanh có hình tia chớp, nhưng cẩn thận kẻo hết hơi.`, ve: NHANH() },
];

export const CACH9X: Record<string, CachChoi> = {
  'treu-cho': {
    buoc: [
      { chu: 'Kéo cần tròn để đi vòng quanh rào tre. Chó bị xích ở trong, đứng càng sát rào thì ném trúng càng nhiều điểm. Nó chồm lên thì lùi ra ngay!', ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-1', 2.2); canKeo(c, h, t); } },
      { chu: 'Giữ nút Bắn để ghé mắt vào ống nhòm. Kéo cho vạch vào con chó hay cái lon, vạch chuyển vàng thì buông tay. Chạm mấy ô nhỏ để đổi dép, cục đất hay khúc xương.', ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-2', 2); keoNem(c, w, h, t, 'sung', 'Bắn'); } },
      { chu: 'Chạm ô que tre rồi lại sát rào. Bấm một cái là vụt, giữ nút thì khua que qua rào. Nó ngoạm được que thì bấm liên tục mà giằng lại!', ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-7', 2.4); const k = lap(t, 2.4); motNut(c, w, h, t, 'que', k < 0.4 ? 'Vụt' : 'Giằng!', k < 0.4 ? k > 0.12 && k < 0.24 : Math.sin(t * 22) > 0); } },
      { chu: 'Ông Sửu ra thì nấp sau chum nước hay đống củi. Để ông thấy là ông thả chó ra, lúc đó trèo ngay lên đống rơm!', ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-3', 2.2); chu(c, 'Nấp mau!', w * 0.26, h * 0.16, 22, '#ff8a70'); } },
      { chu: 'Xích đứt thì dẫn chó chạy vòng qua hai làng: nhảy mương ngoài đồng, ngồi mo cau trượt dốc đê, chui lỗ rào tre, qua chợ rồi qua cầu tre về nhà.', ve: (c, w, h, t) => phim(c, w, h, t, 'treu-cho-4', 3.6) },
      { chu: 'Cuối chợ nhớ chạy vào nấp sau đống rơm. Chó tới gần đánh hơi thì giữ nút Nín thở, nó đi xa thì thả ra mà thở.', ve: (c, w, h, t) => { phim(c, w, h, t, 'treu-cho-5', 2.4); chu(c, 'Nín thở!', w * 0.26, h * 0.16, 22, '#ff8a70'); } }, ...BUOC_CHAY('chó', 'Bắn', 'sung', 'quả xoan', true),
    ],
    that: { can: 'một khoảng sân rộng và viên phấn. Trò này một bạn đóng vai chó, tuyệt đối không trêu chó thật.', nguoi: 'từ 4 tới 10 bạn.', luat: ['Vẽ một vòng tròn làm ổ chó, cách đó 15 bước vẽ một vạch làm sân nhà.', 'Oẳn tù tì chọn một bạn làm chó, nằm ngủ trong ổ, nhắm mắt.', 'Cả nhóm rón rén lại gần, ai cũng phải chạm được một chân vào vòng tròn.', 'Khi bạn làm chó sủa "Gâu! Gâu!" và bật dậy thì tất cả chạy về sân nhà.', 'Ai bị chạm vào người trước khi qua vạch thì ván sau làm chó.'], nho: 'Chó thật có thể cắn và lây bệnh dại. Gặp chó lạ thì đứng yên, không nhìn thẳng vào mắt nó, không chạy, và gọi người lớn. Lỡ bị cắn hay cào thì rửa vết thương bằng xà phòng dưới vòi nước 15 phút rồi đi tiêm ngay.' },
  },
  'trom-oi': {
    buoc: [
      { chu: 'Kéo cần tròn để bò trên cành, tới gần quả ổi vàng rồi bấm nút Hái. Chạm thẳng vào quả ổi cũng được.', ve: (c, w, h, t) => { phim(c, w, h, t, 'trom-oi-1', 2.2); canKeo(c, h, t); const k = lap(t, 2.2); motNut(c, w, h, t, 'qua', 'Hái', k > 0.55 && k < 0.75); } },
      { chu: 'Ông Nhâm nhìn ra cửa sổ thì nằm im. Ông ra tận gốc cây thì giữ nút Nấp để chui vào lá.', ve: (c, w, h, t) => { phim(c, w, h, t, 'trom-oi-2', 2.2); motNut(c, w, h, t, 'nap', 'Nấp', lap(t, 2.2) > 0.15); } },
      { chu: 'Quả xanh để dành mà ném. Ném trúng cái chum thì ông Nhâm nhìn chỗ khác. Chó sủa dưới gốc thì ném cho nó chạy.', ve: (c, w, h, t) => { phim(c, w, h, t, 'trom-oi-3', 2); keoNem(c, w, h, t, 'qua', 'Ném'); } },
      { chu: 'Giữ nút Sào để với quả ổi ở xa. Kiến lửa bò lên thì bấm Phủi thật nhanh. Ông Nhâm chọc gậy lên lá thì chờ vòng tròn khít lại rồi chạm để né.', ve: (c, w, h, t) => { phim(c, w, h, t, 'trom-oi-5', 2.4); motNut(c, w, h, t, 'chan', 'Phủi', Math.sin(t * 20) > 0); } },
      { chu: 'Đủ ổi thì bấm Chuồn thôi. Tham thêm vài quả cũng được, mà dễ bị phát hiện lắm đấy.', ve: cham('trom-oi-4', 2, 0.5, 0.2, 1.8) }, ...BUOC_CHAY('ông Nhâm', 'Ném', 'qua', 'quả ổi'),
    ],
    that: { can: 'một sợi dây, vài quả cây cắt bằng giấy, mấy cái chuông nhỏ hoặc lon có sỏi.', nguoi: 'từ 3 tới 8 bạn.', luat: ['Căng dây ngang ngực, treo quả giấy xen với chuông.', 'Một bạn làm ông chủ vườn, đứng quay lưng lại.', 'Từng bạn rón rén vào hái. Chuông kêu thì ông chủ vườn quay lại, ai còn nhúc nhích là bị bắt.', 'Hái được quả nào thì mang về nhà. Hết giờ, ai nhiều quả nhất là thắng.'], nho: 'Hoa quả trong vườn là công chăm bón của người ta. Muốn ăn thì gõ cửa xin một tiếng, các cô các bác vui vẻ cho ngay. Trèo cây phải có người lớn đứng cạnh.' },
  },
  'be-ngo': {
    buoc: [
      { chu: 'Kéo cần tròn ở góc trái để đi trong ruộng ngô. Vệt sáng là chỗ chú Bính đang nhìn, đừng chạy vào đó.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-1', 2.4); canKeo(c, h, t); } },
      { chu: 'Giữ nút Bò để bò thấp xuống. Bò giữa luống ngô thì chú khó thấy, mà bầy quạ cũng không bay lên.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-2', 2.4); motNut(c, w, h, t, 'bo', 'Bò', lap(t, 2.4) > 0.12); } },
      { chu: 'Giữ nút Ném, kéo ra chỗ xa rồi buông tay. Chú Bính nghe tiếng sẽ chạy lại xem, mình rảnh tay bẻ ngô.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-3', 2.2); keoNem(c, w, h, t, 'dat', 'Ném', 2.2); } },
      { chu: 'Chú Bính sắp nhìn thấy thì bấm Bù nhìn rồi đứng im. Chú lại gần soi, vòng tròn khít thì chạm để nhịn, kẻo hắt xì là lộ ngay!', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-5', 2.8); motNut(c, w, h, t, 'bunhin', 'Bù nhìn', lap(t, 2.8) < 0.25); } },
      { chu: 'Đứng cạnh bắp ngô vàng một chút là bẻ được. Bẻ lúc gió thổi thì không ai nghe tiếng rắc.', ve: (c, w, h, t) => { phim(c, w, h, t, 'be-ngo-4', 2); chu(c, lap(t, 2) > 0.5 ? 'Rắc!' : 'Gió lên!', w * 0.28, h * 0.18, 22); } }, ...BUOC_CHAY('chú Bính', 'Ném', 'qua', 'bắp ngô'),
    ],
    that: { can: 'một sân có vài chỗ nấp, ít que hoặc bắp ngô nhựa làm "ngô", một chiếc đèn pin.', nguoi: 'từ 4 tới 10 bạn.', luat: ['Rải "ngô" khắp sân. Một bạn làm chú Bính cầm đèn pin, đi tuần chậm rãi.', 'Các bạn khác xuất phát từ mép sân, vào nhặt từng bắp mang về.', 'Đèn chiếu trúng thì phải đứng im như cây ngô. Ai nhúc nhích thì trả ngô, về vạch làm lại.', 'Nhặt hết ngô thì cả đội thắng. Hết 3 phút còn ngô là chú Bính thắng.'], nho: 'Ruộng ngô là mồ hôi của người nông dân. Muốn ăn ngô nướng thì xin hoặc mua, đừng bẻ trộm và đừng giẫm nát ruộng. Không chơi trong ruộng lúc trời tối.' },
  },
  'tam-song': {
    buoc: [
      { chu: 'Kéo cần tròn ở góc trái để bơi, chạm vào bạn nào là bắt được bạn đó. Đừng bơi qua dây phao đỏ.', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-1', 2.2); canKeo(c, h, t); } },
      { chu: 'Bấm nút Té nước cho bạn khựng lại rồi bơi tới bắt. Bơi lại cầu ao thì nút đó thành Nhảy ùm, cả đám choáng nước luôn!', ve: (c, w, h, t) => { const ho = Math.floor(t / 2.2) % 2 === 0, k = lap(t, 2.2); phim(c, w, h, t, ho ? 'tam-song-2' : 'tam-song-3', 2.2); motNut(c, w, h, t, ho ? 'nuoc' : 'len', ho ? 'Té nước' : 'Nhảy ùm', k > 0.12 && k < 0.36); } },
      { chu: 'Bấm nút Lặn để chui xuống nước, bơi nhanh hơn. Thấy bạn giơ tay sắp té nước thì lặn là khỏi ướt.', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-4', 2); const k = lap(t, 2); motNut(c, w, h, t, 'xuong', 'Lặn', k > 0.1 && k < 0.4); } },
      { chu: 'Bơi lại bè chuối rồi bấm Leo bè. Chúng nó xúm vào lật bè, bè nghiêng bên nào thì gạt cần sang bên kia. Giữ nút Ống thụt cho đầy nước rồi thả ra là bắn được rất xa.', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-6', 2.4); canKeo(c, h, t); chu(c, 'Giữ thăng bằng!', w * 0.62, h * 0.9, 18); } },
      { chu: 'Mẹ gọi về ăn cơm thì bơi nhanh vào bờ, nhặt đủ đôi dép, cái nón, cái khăn rồi chạy!', ve: (c, w, h, t) => { phim(c, w, h, t, 'tam-song-5', 2.2); chu(c, 'Mẹ gọi!', w * 0.72, h * 0.18, 22, '#ff8a70'); } }, ...BUOC_CHAY('mẹ', 'Thả', 'cua', 'con cua'),
    ],
    that: { can: 'bể bơi hoặc bãi tắm có người cứu hộ, áo phao vừa người, và người lớn biết bơi xuống nước cùng.', nguoi: 'từ 3 bạn trở lên, cộng ít nhất một người lớn đứng canh suốt buổi.', luat: ['Khởi động tay chân 5 phút, vỗ nước lên ngực và gáy cho quen lạnh.', 'Người lớn chăng dây phao, chỉ chơi ở chỗ nước tới ngực.', 'Một bạn đi bắt, các bạn khác bơi né. Bị chạm vào vai thì đổi vai.', 'Nghe còi thì tất cả lên bờ ngay, lau khô và uống nước ấm.'], nho: 'Không bao giờ tắm sông, ao, hồ khi không có người lớn. Thấy bạn đuối nước thì đừng nhảy xuống: hô to gọi người lớn, ném phao, can nhựa hoặc đưa sào cho bạn bám. Gọi 115.' },
  },
  'phao-giay': {
    buoc: [
      { chu: 'Ghé gian hàng trước đã. Giữ nút Bắn để ghé mắt vào ống nhòm, kéo cho vạch vào quả bóng rồi buông tay. Đổi sang dép để ném đổ chồng lon.', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-2', 2); keoNem(c, w, h, t, 'sung', 'Bắn'); } },
      { chu: 'Bước sang bên phải có chuồng vịt. Ngắm vòng tre vào cổ con vịt, vòng chuyển vàng thì buông tay. Ba con dính vòng là được thưởng một con!', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-4', 2.2); keoNem(c, w, h, t, 'vong', 'Ném', 2.2); } },
      { chu: 'Ba cái pháo giấy, ba nút tròn cùng màu ở dưới. Vòng sáng khép lại vừa khít pháo nào thì bấm ngay nút màu đó.', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-1', 1.8); const k = lap(t, 1.2), x = w * 0.5, y = h * 0.5; c.strokeStyle = k > 0.8 ? '#ffd23f' : '#fffdf6'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 18 + (1 - k) * 42, 0, Math.PI * 2); c.stroke(); tay(c, x, y + 4, k > 0.86 || k < 0.1 ? 1 : 0); } },
      { chu: 'Diễn xong phải dọn! Chạy dọc đường hội, nhặt hết giấy màu trước khi bác trưởng ban đi kiểm tra tới.', ve: (c, w, h, t) => { phim(c, w, h, t, 'phao-giay-3', 1.6); chu(c, 'Nhặt giấy!', w * 0.26, h * 0.16, 20); } }, ...BUOC_CHAY('bác trưởng ban', 'Tung', 'giay', 'mớ giấy'),
    ],
    that: { can: 'một tờ giấy vở hoặc giấy báo khổ lớn. Muốn có giấy màu bay thì thêm lõi giấy vệ sinh, một quả bóng bay và giấy vụn.', nguoi: 'một mình cũng làm được, càng đông càng vui.', meoTen: 'Ống tung giấy màu', meo: ['Buộc thắt đáy quả bóng bay, cắt bỏ phần đầu rồi bọc kín một đầu lõi giấy.', 'Bỏ giấy vụn vào ống.', 'Hướng ống lên trời, kéo núm bóng ra rồi thả tay: phụt!'], luat: ['Gập đôi tờ giấy theo chiều dài rồi mở ra lấy nếp.', 'Gập bốn góc vào nếp giữa, gập đôi tờ giấy lại theo chiều dài.', 'Gập đôi lần nữa, bẻ hai mũi nhọn xuống thành hình tam giác.', 'Cầm hai mũi nhọn, vung mạnh tay từ trên xuống: BỐP! Giấy bung ra kêu thật to.'], nho: 'Pháo giấy kêu nhờ hơi, không có thuốc nổ, nên an toàn. Đừng tự chế pháo diêm hay pháo có thuốc: rất dễ bỏng tay, hỏng mắt, và pháp luật cấm. Vung pháo giấy xa tai bạn, chơi xong nhớ nhặt sạch giấy.' },
  },
  'dot-rom': {
    buoc: [
      { chu: 'Kéo cần tròn đi quanh đống rơm, tới chỗ có vòng tròn. Giữ nút Bật lửa tới khi rơm bén, cầm lâu quá thì nóng tay.', ve: (c, w, h, t) => { phim(c, w, h, t, 'dot-rom-1', 2.4); const k = lap(t, 2.4); motNut(c, w, h, t, 'batlua', 'Bật lửa', k > 0.15 && k < 0.85); } },
      { chu: 'Bấm nút nhỏ để đổi sang diêm. Kim chạy vào khoảng xanh thì quẹt, trúng vạch vàng là lửa cháy lâu hơn. Gió thổi hay bác Dần nhìn sang thì thả bật lửa ra, còn diêm thì giữ nút để che lửa.', ve: (c, w, h, t) => { phim(c, w, h, t, 'dot-rom-2', 2.4); const k = lap(t, 1.6); motNut(c, w, h, t, 'diem', 'Quẹt', k > 0.42 && k < 0.6); } },
      { chu: 'Rơm bùng lên là chạy! Cứ một đoạn lại chui qua một khung ảnh, tách một cái là có tấm hình cất vào tập. Trên đường có kỷ vật tuổi thơ, nhớ nhặt.', ve: (c, w, h, t) => phim(c, w, h, t, 'dot-rom-3', 2.2) },
      { chu: 'Chọn chạy 5, 10 hay 20 phút. Mệt thì bấm Xin dừng: nghỉ một lát rồi chạy tiếp, hoặc ra nhận lỗi, không tính là thua. Mỗi ván được vùng ra mấy lần khi bị tóm.', ve: (c, w, h, t) => { phim(c, w, h, t, 'dot-rom-4', 2); chu(c, 'Mệt thì xin dừng', w * 0.5, h * 0.15, 21); } }, ...BUOC_CHAY('bác', 'Ném khoai', 'khoai', 'củ khoai'),
    ],
    that: { can: 'một sân rộng hay bãi cỏ, vài tấm bìa cắt thành khung ảnh lớn và một cái điện thoại của bố mẹ để chụp. Không cần lửa.', nguoi: 'từ 4 bạn trở lên, có người lớn chụp ảnh.', meoTen: 'Khung ảnh bằng bìa', meo: ['Cắt thùng giấy thành khung chữ nhật rộng hơn vai một bạn.', 'Mỗi khung vẽ một cảnh: cây đa, cầu ao, đêm Trung thu.', 'Dựng các khung quanh sân, cách nhau chừng mười bước.'], luat: ['Oẳn tù tì chọn một bạn đi đuổi, đứng sau vạch đếm tới mười.', 'Các bạn khác chạy vòng quanh sân, phải chui qua từng khung.', 'Tới khung nào thì tạo dáng, đếm một hai ba rồi mới được chạy tiếp.', 'Ai bị chạm vào vai thì đổi vai. Ai mệt giơ tay hô "Xin dừng!" là được nghỉ.'], nho: 'Trò đốt rơm chỉ có trong máy thôi. Lửa rơm cháy rất nhanh, trẻ con không nghịch diêm và bật lửa. Thấy cháy thì tránh xa, gọi người lớn và gọi 114. Quần áo bén lửa thì nằm xuống, lăn tròn.' },
  },
  'di-bo': {
    buoc: [
      { chu: 'Kéo cần tròn để đi dọc đường làng. Thấy bạn đứng ven đường thì lại gần, bấm nút đỏ Rủ đi cùng. Có bạn đố một câu, đáp trúng thì bạn mới đi.', ve: (c, w, h, t) => { phim(c, w, h, t, 'di-bo-1', 4.2); const k = lap(t, 4.2); if (k < 0.3) canKeo(c, h, t); else motNut(c, w, h, t, 'chan', 'Rủ bạn', k > 0.36 && k < 0.5); } },
      { chu: 'Mỗi bạn muốn xem một thứ trong làng. Tấm thẻ ở góc trái chỉ hướng và chỉ còn bao xa. Tới nơi thì bấm Xem cùng, ngồi xem một lúc là bạn ấy vui.', ve: (c, w, h, t) => { phim(c, w, h, t, 'di-bo-2', 4.2); const k = lap(t, 4.2); tay(c, w * 0.5, h * 0.84, k > 0.04 && k < 0.14 ? 1 : 0); if (k > 0.35) chu(c, 'Cùng ngồi xem!', w * 0.5, h * 0.15, 21); } },
      { chu: 'Bấm Nắm tay để cả bọn dàn hàng ngang, đi chậm nhưng không ai mỏi. Bạn nào mỏi chân sẽ tụt lại: quay lại đón, rồi bấm Nghỉ chân cho cả bọn ngồi ăn quà.', ve: (c, w, h, t) => { phim(c, w, h, t, 'di-bo-3', 2); chu(c, 'Dắt tay nhau đi!', w * 0.5, h * 0.15, 21); } },
      { chu: 'Đang đi mà bạn rủ đua tới lá cờ thì bấm nút đỏ thật nhanh. Kéo màn hình để nhìn quanh bốn phía. Đưa mọi bạn đi xem đủ rồi về trước giờ mẹ gọi là thắng.', ve: (c, w, h, t) => { phim(c, w, h, t, 'di-bo-4', 2.6); motNut(c, w, h, t, 'set', 'Chạy!', Math.sin(t * 22) > 0); } },
    ],
    that: { can: 'một con đường làng, ngõ xóm hay công viên ít xe, đôi dép đi êm chân và một chai nước.', nguoi: 'từ 3 bạn trở lên, có người lớn đi cùng.', meoTen: 'Bản đồ kỷ niệm quanh xóm', meo: ['Vẽ con đường quanh xóm lên một tờ giấy to.', 'Mỗi bạn chấm một chỗ mình thích: cây đa, quán nước, ao cá.', 'Đi tới đâu thì dán một chiếc lá hay vẽ một hình nhỏ vào chỗ đó.'], luat: ['Hẹn nhau ở đầu ngõ, đếm đủ người rồi mới đi.', 'Lần lượt mỗi bạn dẫn cả bọn tới chỗ mình đã chấm.', 'Tới nơi, bạn ấy kể một chuyện về chỗ đó, hoặc đố cả bọn một câu.', 'Vừa đi vừa đọc đồng dao, ai mỏi thì cả bọn cùng ngồi nghỉ, không bỏ bạn lại sau.'], nho: 'Đi sát lề đường, nắm tay em nhỏ, không ra gần bờ ao và nhớ dặn bố mẹ đi đâu, mấy giờ về.' },
  },
  'nem-bun': {
    buoc: [
      { chu: 'Kéo cần tròn để chạy trên ruộng. Áp càng sát đội bên kia, trúng một cục càng nhiều điểm.', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-1', 2.2); canKeo(c, h, t); } },
      { chu: 'Giữ nút Ném rồi kéo để ngắm, buông tay là ném. Chúng nó đang chạy thì nhớ ngắm đón đầu.', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-2', 2); keoNem(c, w, h, t, 'bun', 'Ném'); } },
      { chu: 'Giữ nút Mẹt để giơ mẹt lên đỡ bùn. Giơ đúng lúc bùn vừa tới thì nó bật ngược lại! Ra vũng nước thì bấm Tát bùn, hắt một phát ướt cả phe bên kia.', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-4', 2.2); motNut(c, w, h, t, 'met', 'Mẹt', lap(t, 2.2) > 0.1); } },
      { chu: 'Thấy vòng đỏ dưới đất là bùn sắp rơi. Chạy ra chỗ khác, hoặc giữ nút Nấp sau bó rơm. Hết bùn thì lại vũng mà vốc.', ve: (c, w, h, t) => { phim(c, w, h, t, 'nem-bun-3', 2); chu(c, 'Né!', w * 0.24, h * 0.16, 24, '#ff8a70'); } }, ...BUOC_CHAY('đội bên kia', 'Ném', 'bun', 'cục bùn'),
    ],
    that: { can: 'một bãi đất trống, đất mềm đã nhặt hết sỏi, mảnh sành, và một chậu nước. Quần áo cũ, kính bơi càng tốt.', nguoi: 'từ 4 bạn, chia hai đội.', luat: ['Trộn đất với nước cho dẻo, vo thành viên nhỏ bằng quả chanh, để mềm chứ đừng phơi khô.', 'Dựng vài tấm mẹt, thùng giấy làm mục tiêu cho mỗi bên.', 'Đứng sau vạch, cách nhau 6 bước. Mỗi lượt mỗi bạn ném một viên.', 'Trúng mục tiêu của đội kia được 1 điểm. Đội nào tới 10 điểm trước là thắng.', 'Chơi xong cả hai đội cùng dọn sân rồi đi tắm.'], nho: 'Chỉ ném vào mục tiêu hoặc từ vai trở xuống, không bao giờ ném vào mặt. Không ném đất khô, đất có sỏi đá. Bùn vào mắt thì rửa bằng nước sạch, đừng dụi.' },
  },
};
