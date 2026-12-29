// Ý tưởng để mỗi bé làm ra một món không giống ai, và mẫu tải về in ra giấy.
import { INK, type Ctx } from '../art/figures.ts';
import { luuAnh } from '../luu-anh.ts';
import { TAU, canh, da, dongDau, tron } from './do-nghe.ts';
import { PN, TRANH, matNa } from './mon.ts';

export const BIEN_TAU: Record<string, string[]> = {
  'dieu-sao': ['Ghép vải so le hai màu, đứng xa vẫn nhận ra diều nhà mình.', 'Vẽ con giáp tuổi của cả nhà lên hai cánh.', 'Gắn ba ống sáo dài ngắn khác nhau, nghe thử ống nào trầm, ống nào bổng.'],
  'qua-cau-giay': ['Trộn giấy báo, giấy gói quà, lá chuối khô thành tua ba lớp.', 'Tô đầu tua mỗi sợi một màu, lúc cầu xoay sẽ thành vòng màu.', 'Làm quả cầu tí hon bằng cúc áo cho búp bê.'],
  'thuyen-giay': ['Vẽ cửa sổ, mỏ neo, tên thuyền lên giấy trước khi gấp.', 'Tô kín mặt giấy bằng bút sáp, thuyền lâu thấm nước hơn.', 'Gấp cả một đoàn thuyền to nhỏ, buộc chỉ nối đuôi nhau.'],
  'dien-thoai-ong-bo': ['Biến hai ống thành hai con thú: dán tai, vẽ mắt mũi.', 'Thử dây chỉ, dây len, dây cước xem dây nào nghe rõ nhất.', 'Làm ống thứ ba, buộc vào giữa dây để ba bạn cùng nghe.'],
  'con-quay-bia': ['Tô nửa vàng nửa xanh lam rồi quay xem ra màu gì.', 'Vẽ xoáy ốc, nhìn con quay như đang chui vào trong.', 'Đục thêm lỗ tròn quanh mép, nghe con quay kêu vù vù.'],
  'trong-lon': ['Dán giấy vụn nhiều màu thành tranh ghép quanh thân trống.', 'Làm ba trống to nhỏ để có tiếng trầm, tiếng bổng.', 'Bỏ vài hạt gạo vào trong, vừa là trống vừa là cái lắc.'],
  'phao-dat': ['Ấn lá cây, vỏ sò, nắp bút lên đất để lấy hoa văn.', 'Nặn viền pháo thành cánh hoa hay tai thỏ.', 'Thi xem lỗ thủng của ai to hơn, rồi vá lại bằng đất.'],
  'trau-la': ['Làm trâu bằng lá mít, lá đa, lá chuối rồi so cặp sừng.', 'Vẽ yên, chuông, hoa lên mình trâu bằng bút dạ.', 'Nặn chú bé đất cưỡi trâu, thổi sáo bằng que tăm.'],
  'dieu-giay': ['Vẽ mặt diều thành cú mèo, cá vàng hay mặt ông mặt trời.', 'Cắt đuôi từ nhiều loại giấy xen kẽ nhau.', 'Dán dải giấy mỏng ở hai cánh, gió thổi nghe phần phật.'],
  'den-lon': ['Đục lỗ thành tên bé, chòm sao hoặc con cá.', 'Dán giấy bóng kính màu bên trong để ra đốm sáng nhiều màu.', 'Xếp ba lon chồng nhau thành ngọn hải đăng.'],
  'den-ong-sao': ['Mỗi cánh sao một màu, giữa dán ảnh cả nhà.', 'Đổi khung sao thành cá chép, bươm bướm hay quả bưởi.', 'Dán hoa lá ép khô giữa hai lớp giấy kính.'],
  'chong-chong': ['Vẽ xoáy ốc lên cánh, lúc quay trông như kẹo mút.', 'Gấp hai tờ giấy chồng nhau thành tám cánh.', 'Cắm cả hàng chong chóng trước cửa sổ để xem gió thổi từ đâu.'],
  'mat-na': ['Mỗi bé làm một nhân vật rồi cùng diễn lại chuyện Thánh Gióng.', 'Dán hạt đậu, len, vỏ trứng làm râu, tóc, vảy.', 'Tô nửa mặt cười, nửa mặt mếu.'],
  'tranh-dong-ho': ['In con vật trong tranh thành cả một đàn.', 'Làm thiệp Tết: in ở mặt ngoài, viết lời chúc bên trong.', 'Thử màu tự nhiên: nước nghệ, lá rau ngót, củ dền.'],
  'banh-chung': ['Gói chiếc bánh tí hon bằng bàn tay cho riêng bé.', 'Buộc bánh bằng lạt nhuộm đỏ, thắt nơ ở giữa.', 'Vẽ thiệp chúc Tết hình bánh chưng: mở lá ra là thấy lời chúc.'],
  'bao-li-xi': ['Vẽ con giáp của năm mới lên mặt bao: năm 2027 là năm con dê.', 'Gấp bao tí hon treo lên cành đào.', 'Viết phiếu quà bỏ vào bao: một cái ôm, một lần rửa bát giúp mẹ.'],
  'canh-dao': ['Trộn hoa đào và hoa mai trên một cành cho hai miền gặp nhau.', 'Viết điều ước lên mặt sau cánh hoa rồi mới dán.', 'Mỗi ngày trước Tết dán thêm một bông, đủ hoa là tới giao thừa.'],
  'day-phao': ['Mỗi quả pháo giấu một mẩu giấy ghi trò chơi, mùng Một bốc ra chơi.', 'Đổi giấy đỏ thành giấy báo, giấy gói quà cho lạ mắt.', 'Xếp mười quả thành dây đếm ngược tới Tết.'],
  'dau-lan': ['Làm lân mèo, lân trâu hay lân khủng long.', 'Dán nắp chai làm mắt, đội vào lắc nghe lách cách.', 'Làm thêm mặt nạ ông Địa bụng phệ cầm quạt đi trước lân.'],
  'qua-con': ['Mỗi múi còn một màu áo của người trong nhà.', 'Buộc chuông nhỏ vào tua, còn bay nghe leng keng.', 'Làm còn mềm nhồi bông để ném trong nhà, trúng rổ thì thắng.'],
  'neu-nho': ['Mỗi người viết một điều ước lên một lá giấy rồi treo quanh vòng.', 'Treo cá chép giấy cho ông Táo cưỡi về trời.', 'Cắm cây nêu vào chai nước lớn đổ đầy cát, đặt trước cửa phòng bé.'],
  'mam-ngu-qua': ['Nặn quả có mặt cười, mỗi quả một nét mặt.', 'Bày hai mâm Bắc, Nam cạnh nhau rồi đố cả nhà tìm chỗ khác.', 'Thử nặn những quả quê mình có: thanh long, vải, măng cụt.'],
  'to-he': ['Nặn con vật chưa từng có: mình trâu, cánh bướm, đuôi rồng.', 'Nặn cả nhà mình, mỗi người một que.', 'Trộn hai màu bột chưa đều để ra vân như đá cuội.'],
};

type Ve = (c: Ctx, lan: number) => void;
const trong = (c: Ctx, p: Path2D, w = 0.014) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(p); };
const NA = Object.keys(PN), TR = Object.keys(TRANH);
/** Tờ mẫu để bé tô bằng tay, vẽ trong hệ tọa độ tâm. Bấm nhiều lần thì ra mẫu khác. */
export const MAU_IN: Record<string, Ve> = {
  'chong-chong'(c) { const g = da([[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]]); trong(c, g); c.setLineDash([0.04, 0.03]); for (const [x, y] of canh(4, 1.34, 1.34, -Math.PI / 4)) { const p = new Path2D(); p.moveTo(x, y); p.lineTo(x * 0.2, y * 0.2); trong(c, p, 0.01); } c.setLineDash([]); trong(c, tron(0, 0, 0.05)); for (const [i, h] of ['hoa', 'sao', 'buom', 'la'].entries()) { const a = (i / 4) * TAU; dongDau(c, h, Math.sin(a) * 0.6, -Math.cos(a) * 0.6, 0.2, a, null); } },
  'mat-na'(c, n) { const k = NA[n % NA.length]; matNa(c, k); },
  'tranh-dong-ho'(c, n) { trong(c, da([[-0.98, -1.02], [0.98, -1.02], [0.98, 1.02], [-0.98, 1.02]]), 0.02); TRANH[TR[n % TR.length]].net(c); },
  'con-quay-bia'(c, n) { trong(c, tron(0, 0, 0.95), 0.02); trong(c, tron(0, 0, 0.04)); const p = new Path2D(); if (n % 3 === 1) for (let i = 0; i < 4; i++) for (let j = 0; j <= 30; j++) { const u = j / 30, a = (i / 4) * TAU + u * 2.6, r = u * 0.95; if (j) p.lineTo(Math.cos(a) * r, Math.sin(a) * r); else p.moveTo(0, 0); } else { const m = n % 3 ? 12 : 8; for (let i = 0; i < m; i++) { const a = (i / m) * TAU; p.moveTo(0, 0); p.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95); } if (n % 3) p.addPath(tron(0, 0, 0.5)); } trong(c, p); },
  'dieu-giay'(c, n) { trong(c, da([[0, -1.05], [0.88, -0.25], [0, 0.95], [-0.88, -0.25]]), 0.02); dongDau(c, ['ca', 'chim', 'buom', 'sen', 'trong', 'cuoi'][n % 6], 0, -0.16, 0.5, 0, null); },
};
let lan = 0;
export function taiMau(id: string, ten: string) {
  const W = 1240, H = 1754, el = document.createElement('canvas'); el.width = W; el.height = H; const c = el.getContext('2d')!; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.textAlign = 'center'; c.font = '700 54px "Be Vietnam Pro", sans-serif'; c.fillText(ten, W / 2, 150); c.font = '500 34px "Be Vietnam Pro", sans-serif'; c.fillText('Tô màu, cắt theo nét rồi làm nhé. Tên bé: ..............................', W / 2, 1640);
  c.translate(W / 2, 880); c.scale(520, 520); c.lineCap = c.lineJoin = 'round'; MAU_IN[id](c, lan++); luuAnh(el.toDataURL('image/png'), `mau-${id}-${lan}.png`);
}
