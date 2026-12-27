// Tám món ngày Tết: các bước ở phần thi khéo tay và cách làm thật ở nhà.
import type { Ctx } from '../art/figures.ts';
import { TAU, baiMoi, cucBot, da, day, giay, hop, luot, mem, to, tron, tua, type Bai, type XY } from './do-nghe.ts';
import { arc, type Toy } from './game.ts';
import { MAM, PHOA, VITRI, banhChung, baoMo, baoTruoc, boPhan, bong, canhDao, canhKho, canhTre, cayNeu, chu, con, dauLan, dayPhao, doNeu, laDong, mamSon, mieng, noiBanh, phao, rauVaBong, vongNeu } from './tet.ts';

const { sin, cos, min, max, hypot, ceil } = Math;
const bai = (o: Record<string, string>): Bai => ({ ...baiMoi(), o });
const dat = (c: Ctx, p: XY, f: () => void, s = 1, g = 0) => { c.save(); c.translate(...p); c.rotate(g); c.scale(s, s); f(); c.restore(); };
/** Tay đã kéo được bao xa từ `a` tới `z`. */
const di = (p: XY | null, a: XY, z: XY) => (p ? min(1, hypot(p[0] - a[0], p[1] - a[1]) / hypot(z[0] - a[0], z[1] - a[1])) : 0);
const net = (ds: XY[], k: number) => ds.slice(0, max(2, ceil(ds.length * k)));

const BC = bai({ lat: '#f0dfa0' }), KHUON = hop(-0.74, -0.74, 1.48, 1.48, 0.05), LONG = hop(-0.6, -0.6, 1.2, 1.2, 0.04), BUOC: XY[] = [[-0.25, -0.72], [-0.25, 0.72], [0.25, 0.72], [0.25, -0.72]];
const lx = bai({ giay: 'do', hinh: 'hoa' }), GOC: XY[] = [[-0.86, 0], [0.86, 0], [0, 0.88]], HOA = arc(0, 0.1, 0.3, 0.3, -Math.PI / 2, Math.PI * 1.5, 1, 80).map(([x, y], i): XY => { const q = 0.72 + 0.28 * cos((i / 80) * TAU * 5); return [x * q * 1.3, 0.1 + (y - 0.1) * q * 1.3]; });
const DAO = bai({ hoa: 'hong', lo: '#2f6fa8' }), PHAO = bai({ vo: 'do' }), LAN = bai({ mat: 'do', rau: '#fffdf6' }), CON = bai({ m1: 'do', m2: 'vang' }), NEU = bai({ phuon: 'do' });
const MIENG = arc(0, 0.6, 0.46, 0.46, Math.PI, TAU, 0.84, 40), DAY: XY[] = Array.from({ length: 30 }, (_, i) => [sin(i * 0.4) * 0.02, -1 + (i / 29) * 1.5]);
const VAI: XY[] = [...Array.from({ length: 24 }, (_, i): XY => [sin((i / 23) * Math.PI) * 0.42, -0.84 + (i / 23) * 1.68]), ...Array.from({ length: 24 }, (_, i): XY => [-sin((i / 23) * Math.PI) * 0.42, 0.84 - (i / 23) * 1.68])];
const KHAU: XY[] = Array.from({ length: 30 }, (_, i) => [sin((i / 29) * Math.PI) * 0.2, -0.72 + (i / 29) * 1.44]), CUONG: XY[] = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [0.02 + u * 0.4, -0.5 - sin(u * 2.6) * 0.34]; });
const BAC = MAM.bac.net, quaDat = (c: Ctx, a: number, z?: number) => { for (const n of BAC.slice(a, z)) cucBot(c, n); };
const daiPhao = (c: Ctx, n: number) => { dayPhao(c); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; dat(c, [s * 0.23, -0.66 + Math.floor(i / 2) * 0.42 + (s > 0 ? 0.1 : 0)], () => phao(c, PHAO), 0.33, s * -0.55); } if (n > 5) tua(c, 0, 0.48, '#f6c343'); };
const treo = (c: Ctx, ds: typeof doNeu, i: number, p: XY | null) => dat(c, p ?? ds[i].tu, () => ds[i].ve(c, NEU));

export const TOYS_TET: Toy[] = [
  {
    id: 'banh-chung', lead: 'Tui gói bánh chưng được',
    steps: [
      { say: 'Đặt lá dong vào khuôn', kind: 'keo', from: [0.78, -0.72], to: [0, 0] },
      { say: 'Rải gạo nếp đều khắp khuôn', kind: 'quan', at: [0, 0], r: 0.42, turns: 3 },
      { say: 'Đặt nhân đậu xanh và thịt vào giữa', kind: 'keo', from: [-0.76, 0.8], to: [0, 0] },
      { say: 'Luồn lạt buộc bánh', kind: 've', path: BUOC, tool: 'day' },
      { say: 'Canh lửa: chạm khi lửa vừa vạch xanh', kind: 'canh', times: 3, hit: 'Lửa đều!' },
    ],
    art(c, n, k, p, t) {
      if (n < 3) {
        to(c, KHUON, '#a9713a'); to(c, LONG, '#6b4326'); if (n > 0) { c.save(); c.clip(LONG); for (const g of [0, Math.PI / 2]) dat(c, [0, 0], () => laDong(c, 0.98, 0.7, g ? '#5aa552' : '#3f8a45'), 1, g); c.restore(); }
        if (n === 0) dat(c, p ?? [0.78, -0.72], () => laDong(c, 0.86, 0.36), 0.9, 0.5);
        const r = n === 1 ? 0.14 + k * 0.44 : 0.56; if (n > 0) { c.save(); c.clip(LONG); to(c, n === 1 ? tron(0, 0, r) : hop(-r, -r, r * 2, r * 2, 0.08), '#fffdf0'); c.fillStyle = 'rgba(176,160,110,.55)'; for (let i = 0; i < 70; i++) { const a = i * 2.4, q = r * 0.115 * Math.sqrt(i); c.beginPath(); c.ellipse(cos(a) * q, sin(a) * q, 0.022, 0.01, i, 0, TAU); c.fill(); } c.restore(); }
        if (n === 2) dat(c, p ?? [-0.76, 0.8], () => { to(c, tron(0, 0, 0.34), '#f2cf5a'); to(c, hop(-0.22, -0.08, 0.44, 0.16, 0.05), '#e58f86'); }); return;
      }
      if (n === 3) { banhChung(c, BC, 0); day(c, net(BUOC, 1).flatMap((q, i, l) => (i ? Array.from({ length: 10 }, (_, j): XY => [luot(l[i - 1][0], q[0], (j + 1) / 10), luot(l[i - 1][1], q[1], (j + 1) / 10)]) : [q])).slice(0, max(2, ceil(31 * k))), '#f0dfa0', 0.05); return; }
      if (n === 4) { noiBanh(c, k, t); return; }
      banhChung(c, BC); to(c, hop(-0.3, -0.3, 0.6, 0.6, 0.03), '#e0402f'); chu(c, 'TẾT', 0, 0.01, 0.24, '#ffdc78');
    },
    need: '1 kg gạo nếp, 500 g đậu xanh đã đãi vỏ, 500 g thịt ba chỉ, 20 đến 30 lá dong, lạt giang, muối, hạt tiêu, khuôn gỗ vuông.',
    how: ['Ngâm gạo nếp 6 đến 8 tiếng, đậu xanh 4 tiếng. Để ráo rồi trộn chút muối.', 'Rửa sạch lá dong, lau khô từng chiếc, cắt bớt sống lá cho mềm. Việc này bé làm rất giỏi.', 'Xếp bốn lá vào khuôn. Rải gạo, đậu, thịt, đậu, rồi phủ thêm một lớp gạo, dàn kín bốn góc.', 'Gập lá cho vuông, nhấc khuôn ra, buộc lạt chữ thập. Buộc vừa tay vì gạo còn nở.', 'Người lớn xếp bánh vào nồi, đổ ngập nước. Bánh nhỏ luộc khoảng 5 tiếng, bánh to 10 đến 12 tiếng, nước cạn thì châm nước sôi.', 'Vớt bánh, rửa qua nước lạnh rồi ép dưới vật nặng 5 đến 8 tiếng cho ráo và phẳng.'],
    safe: 'Nồi bánh to và sôi rất lâu. Chỉ người lớn nhóm lửa, châm nước và vớt bánh. Bé ngồi canh thì cách bếp ít nhất hai bước chân.',
    why: 'Gạo nếp chín thì nở ra và dính vào nhau. Lá và lạt giữ chặt bên ngoài nên hạt gạo nở đầy khuôn, thành chiếc bánh vuông.',
  },
  {
    id: 'bao-li-xi', lead: 'Tui gấp bao lì xì được',
    steps: [
      { say: 'Kéo góc trái vào giữa', kind: 'keo', from: GOC[0], to: [0, 0] },
      { say: 'Kéo góc phải vào giữa', kind: 'keo', from: GOC[1], to: [0, 0] },
      { say: 'Bôi hồ rồi kéo góc dưới lên', kind: 'keo', from: GOC[2], to: [0, 0.1] },
      { say: 'Vẽ bông hoa mai theo nét', kind: 've', path: HOA, tool: 'but' },
      { say: 'Gấp nắp bao: chạm khi vừa tay', kind: 'canh', times: 2, hit: 'Vuông vắn!' },
    ],
    art(c, n, k, p) {
      if (n < 3) { baoMo(c, lx, [n > 0 ? 1 : di(p, GOC[0], [0, 0]), n > 1 ? 1 : n ? di(p, GOC[1], [0, 0]) : 0, n === 2 ? di(p, GOC[2], [0, 0.1]) : 0, 0]); return; }
      if (n === 3) { baoTruoc(c, { ...lx, o: { giay: 'do' } }); day(c, net(HOA, k), '#ffdc78', 0.05, 0); return; }
      if (n > 4) { to(c, hop(-0.5, -0.92, 1, 0.5, 0.03), '#fffdf6'); chu(c, 'An khang', 0, -0.77, 0.15, '#c23a24'); } baoTruoc(c, lx);
    },
    need: '1 tờ giấy màu vuông 16 × 16 cm cho mỗi bao, hồ dán, bút màu, giấy trắng nhỏ để viết lời chúc.',
    how: ['Đặt tờ giấy nằm chéo như hình quả trám, mặt màu úp xuống.', 'Gập góc trái và góc phải vào giữa, chồng lên nhau một chút.', 'Bôi hồ nửa dưới rồi gập góc dưới lên, miết cho dính.', 'Viết một lời chúc cho từng người: ông bà mạnh khỏe, bố mẹ vui vẻ, em chóng lớn.', 'Bỏ lời chúc vào, có thể kèm tờ tiền mới gấp đôi, rồi gập nắp trên xuống.', 'Vẽ hoa, cá chép hay con giáp của năm lên mặt trước.'],
    safe: 'Món này không cần kéo, bé nhỏ cũng làm được. Nhận lì xì thì bé đưa hai tay và nói lời cảm ơn.',
    why: 'Bốn góc của hình vuông gập vào tâm thì vừa khít che kín phần giữa, nên một tờ giấy thành chiếc bao mà không cần cắt.',
  },
  {
    id: 'canh-dao', lead: 'Tui làm cành đào giấy được',
    steps: [
      { say: 'Cắt bông hoa năm cánh theo nét', kind: 've', path: PHOA, tool: 'keo' },
      { say: 'Vặn nhẹ giữa bông cho cánh cong lên', kind: 'quan', at: [0, 0], r: 0.5, turns: 3 },
      { say: 'Cắm cành khô vào lọ', kind: 'keo', from: [0.72, 0.1], to: [0, 0] },
      { say: 'Dán bông hoa đầu tiên lên ngọn', kind: 'keo', from: [-0.76, 0.76], to: VITRI[0] },
      { say: 'Dán tiếp nụ và hoa: chạm khi vào vạch xanh', kind: 'canh', times: 3, hit: 'Nở rồi!' },
    ],
    art(c, n, k, p) {
      if (n === 0) { to(c, hop(-0.95, -0.95, 1.9, 1.9, 0.01), giay(c, 'hong')); day(c, net(PHOA, k), '#fffdf6', 0.03, 0.006); return; }
      if (n === 1) { bong(c, giay(c, 'hong'), 0.9 - k * 0.12, k > 0.15 ? 1 : 0); return; }
      if (n === 2) { c.save(); c.beginPath(); c.rect(-2, 0.36, 4, 2); c.clip(); canhDao(c, DAO, 0); c.restore(); dat(c, p ?? [0.72, 0.1], () => canhKho(c)); return; }
      canhDao(c, DAO, n === 3 ? 0 : n === 4 ? 1 + Math.floor(k * 5) : 7); if (n === 3) dat(c, p ?? [-0.76, 0.76], () => bong(c, giay(c, 'hong', 0.2), 0.19));
    },
    need: 'Giấy nhún hoặc giấy màu hồng, đỏ hay vàng, giấy xanh làm lá, 1 cành cây khô nhiều nhánh, hồ dán, 1 cái lọ, ít sỏi.',
    how: ['Nhặt một cành khô đã rụng có nhiều nhánh nhỏ, lau sạch.', 'Cắt giấy thành ô vuông cỡ 5 cm, gập làm tư rồi vẽ bông năm cánh. Cắt một lần được bốn bông.', 'Đặt đầu ngón tay vào giữa bông, vặn nhẹ cho cánh khum lại.', 'Vê một dải giấy vàng tí hon làm nhụy, dán vào giữa.', 'Dán hoa ở chỗ nhánh rẽ và đầu cành. Vo vài viên giấy nhỏ làm nụ, cắt lá xanh thon dài.', 'Bỏ sỏi vào lọ cho nặng, cắm cành rồi treo thêm bao lì xì.'],
    safe: 'Người lớn bẻ bỏ các mẩu cành nhọn. Dùng hồ dán hoặc băng dính, súng bắn keo nóng thì để người lớn cầm.',
    why: 'Giấy bị vặn thì thớ giấy gãy nhẹ và giữ nếp, nên cánh hoa cong lên thay vì nằm bẹt. Miền Bắc hay chơi hoa đào, miền Nam hay chơi hoa mai.',
  },
  {
    id: 'day-phao', lead: 'Tui làm dây pháo giấy được',
    steps: [
      { say: 'Cuốn giấy đỏ quanh lõi giấy', kind: 'quan', at: [0, 0], r: 0.52, turns: 3 },
      { say: 'Dán tấm giấy tròn bịt đầu pháo', kind: 'keo', from: [0.72, 0.62], to: [0, -0.66] },
      { say: 'Thả sợi dây đỏ từ trên xuống', kind: 've', path: DAY, tool: 'day' },
      { say: 'Buộc quả pháo đầu tiên vào dây', kind: 'keo', from: [-0.72, 0.72], to: [-0.23, -0.66] },
      { say: 'Buộc cho đủ dây: chạm khi vào vạch xanh', kind: 'canh', times: 3, hit: 'Đì đẹt!' },
    ],
    art(c, n, k, p) {
      if (n < 2) { phao(c, PHAO, n ? 1 : k, false); if (n) dat(c, p ?? [0.72, 0.62], () => { to(c, tron(0, 0, 0.36, 0.1), '#f6c343'); }); return; }
      if (n === 2) { day(c, net(DAY, k), '#c23a24', 0.035); return; }
      daiPhao(c, n === 3 ? 0 : n === 4 ? 1 + Math.floor(k * 4) : 6); if (n === 3) dat(c, p ?? [-0.72, 0.72], () => phao(c, PHAO), 0.33, 0.55);
    },
    need: 'Lõi giấy vệ sinh hoặc giấy bìa cuộn tròn, giấy nhún đỏ, giấy vàng, 1 sợi dây dù hoặc len đỏ dài 1 m, hồ dán, kéo.',
    how: ['Cắt đôi lõi giấy cho nhỏ, hoặc cuộn bìa thành ống dài bằng ngón tay.', 'Cuốn giấy đỏ kín quanh ống, dán mép bằng hồ.', 'Cắt giấy tròn dán bịt hai đầu, thêm hai vòng giấy vàng làm viền.', 'Dán một mẩu dây ngắn vào đầu mỗi quả làm ngòi giả.', 'Buộc từng cặp pháo vào sợi dây dài, cặp trên cách cặp dưới một đốt tay.', 'Thắt tua vàng ở cuối dây rồi treo cạnh cửa.'],
    safe: 'Đây là pháo giấy để ngắm, trong ruột rỗng, không có thuốc. Pháo nổ thật gây bỏng rất nặng và pháp luật cấm tự làm, bé không được nhặt hay đốt pháo lạ.',
    why: 'Ống giấy tròn chịu lực tốt hơn tờ giấy phẳng, nên cuộn lại là đứng vững dù rất nhẹ. Nhờ vậy cả dây dài treo lên vẫn không nặng.',
  },
  {
    id: 'dau-lan', lead: 'Tui làm đầu lân được',
    steps: [
      { say: 'Rạch miệng lân theo nét', kind: 've', path: MIENG, tool: 'keo' },
      { say: 'Dán con mắt thứ nhất', kind: 'keo', from: [-0.76, 0.82], to: boPhan[3].den },
      { say: 'Dán con mắt thứ hai', kind: 'keo', from: [0.76, 0.82], to: boPhan[4].den },
      { say: 'Gắn sừng lên trán', kind: 'keo', from: [0.72, -0.84], to: boPhan[2].den },
      { say: 'Gõ trống múa lân: chạm khi vào vạch xanh', kind: 'canh', times: 3, hit: 'Tùng cheng!' },
    ],
    art(c, n, k, p, t) {
      if (n > 4) { c.save(); c.translate(0, -0.1); c.scale(0.86, 0.86); c.rotate(n === 5 ? 0 : sin(t * 5) * 0.06); dauLan(c, LAN); for (const m of rauVaBong) dat(c, m.den, () => m.ve(c, LAN)); c.restore(); return; }
      const F = hop(-0.8, -0.56, 1.6, 1.3, 0.2), gan = (i: number) => dat(c, boPhan[i].den, () => boPhan[i].ve(c, LAN), 1, boPhan[i].goc ?? 0); to(c, F, giay(c, 'do'));
      if (n === 0) { day(c, net(MIENG, k), '#fbe3a0', 0.03, 0.008); return; } mieng(c, 1); gan(0); gan(1); if (n > 1) gan(3); if (n > 2) gan(4); if (n > 3) gan(2);
      const i = [0, 3, 4, 2][n]; if (i) dat(c, p ?? [n === 1 ? -0.76 : n === 2 ? 0.76 : 0.72, n < 3 ? 0.82 : -0.84], () => boPhan[i].ve(c, LAN));
    },
    need: '1 thùng bìa vừa đầu bé, vài tấm bìa rời, giấy màu, màu nước, kéo, hồ dán, dây chun, 1 mảnh vải đỏ hoặc vàng dài 1,5 m làm mình lân.',
    how: ['Úp thùng bìa cho miệng thùng quay xuống. Người lớn vẽ nửa hình tròn ở mặt trước, cách mép dưới 2 đến 3 cm, rồi rạch theo nét.', 'Gập miếng bìa vừa rạch ra ngoài làm cái lưỡi. Bé nhìn đường qua chỗ này nên phải rạch đủ rộng.', 'Tô kín thùng bằng màu đỏ hoặc vàng, để khô rồi vẽ vảy.', 'Cắt bìa hình giọt nước làm mắt, hình tam giác làm sừng, dán lên mặt.', 'Cắt giấy thành tua làm râu và lông mày.', 'Dán mảnh vải vào mép sau thùng. Một bạn đội đầu, một bạn cầm đuôi, bạn thứ ba gõ trống.'],
    safe: 'Người lớn dùng dao rọc giấy và keo nóng. Múa ở sân phẳng, không múa gần bậc thềm hay ngoài đường.',
    why: 'Bìa thùng có lớp giấy gợn sóng ở giữa nên rất nhẹ mà vẫn cứng, đội lâu không mỏi cổ.',
  },
  {
    id: 'qua-con', lead: 'Tui khâu quả còn được',
    steps: [
      { say: 'Cắt miếng vải hình múi bưởi', kind: 've', path: VAI, tool: 'keo' },
      { say: 'Khâu theo đường chỉ', kind: 've', path: KHAU, tool: 'day' },
      { say: 'Nhồi thóc cho căng', kind: 'quan', at: [0, 0], r: 0.42, turns: 3 },
      { say: 'Đính tua vào đuôi còn', kind: 'keo', from: [0.76, -0.6], to: [0, 0.48] },
      { say: 'Quay lấy đà: chạm khi vào vạch xanh', kind: 'canh', times: 3, hit: 'Trúng vòng!' },
    ],
    art(c, n, k, p, t) {
      if (n === 0) { to(c, hop(-0.7, -0.98, 1.4, 1.96, 0.02), giay(c, 'do')); day(c, net(VAI, k), '#fbe3a0', 0.03, 0.006); return; }
      if (n === 1) { con(c, CON, 0); day(c, net(KHAU, k), '#fffdf6', 0.03, 0.006); return; }
      if (n === 2) { to(c, tron(0, 0, 0.74), giay(c, 'do')); to(c, tron(0, 0, 0.66), '#7a4a2c'); to(c, tron(0, 0, 0.12 + k * 0.52), '#e0b84c'); return; }
      c.save(); if (n === 4) c.rotate(sin(t * 4) * 0.3); day(c, mem([0, -0.42], [0.16, -1.04], 0, 6), '#c23a24', 0.04); dat(c, [0, 0], () => con(c, CON), 0.64);
      if (n > 3) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62; if (n > 4 || i === 2) dat(c, [-sin(a) * 0.47, cos(a) * 0.47], () => tua(c, 0, 0, ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'][i], 0.36), 1, a); } else dat(c, p ?? [0.76, -0.6], () => tua(c, 0, 0, '#2f9e6a', 0.36)); c.restore();
    },
    need: 'Vải vụn nhiều màu, 1 bát thóc hoặc hạt đỗ, kim chỉ, 1 sợi dây dài khoảng 50 cm, dải vải ngũ sắc làm tua, 1 vòng tròn và cây tre cao.',
    how: ['Cắt vải thành 4 đến 8 miếng hình múi bưởi, dài khoảng một gang tay của bé.', 'Người lớn khâu các múi lại, chừa một khe nhỏ.', 'Bé đổ thóc vào cho căng rồi người lớn khâu kín khe.', 'Khâu sợi dây vào một đầu để cầm quay lấy đà.', 'Đính tua xanh, đỏ, tím, vàng vào đuôi và quanh thân.', 'Buộc vòng tròn rộng khoảng 50 cm lên ngọn tre, đứng xa rồi ném còn qua vòng.'],
    safe: 'Kim và kéo để người lớn cầm. Khi ném, cả nhà đứng cùng một phía, không ai đứng dưới cột còn.',
    why: 'Quay sợi dây thì quả còn chạy nhanh dần. Buông tay, nó bay thẳng theo hướng đang chạy, và chùm tua kéo phía sau giữ cho nó không lộn vòng.',
  },
  {
    id: 'neu-nho', lead: 'Tui dựng cây nêu được',
    steps: [
      { say: 'Cắm cành tre vào chậu', kind: 'keo', from: [0.72, 0.1], to: [0, 0] },
      { say: 'Uốn nan tre thành vòng tròn', kind: 'quan', at: [-0.09, -0.4], r: 0.36, turns: 3 },
      { say: 'Treo chiếc khánh đất lên vòng', kind: 'keo', from: [-0.76, 0.6], to: doNeu[1].den },
      { say: 'Treo lá phướn lên ngọn', kind: 'keo', from: [0.76, 0.5], to: doNeu[4].den },
      { say: 'Đợi gió: chạm khi gió vào vạch xanh', kind: 'canh', times: 2, hit: 'Leng keng!' },
    ],
    art(c, n, _k, p) {
      if (n > 4) { cayNeu(c, NEU); return; }
      if (n === 0) { cayNeuGoc(c); dat(c, p ?? [0.72, 0.1], () => canhTre(c)); return; }
      canhTre(c); cayNeuGoc(c); vongNeu(c, n === 1 ? max(0.02, _k) : 1); if (n > 2) dat(c, doNeu[1].den, () => doNeu[1].ve(c, NEU)); if (n > 3) dat(c, doNeu[4].den, () => doNeu[4].ve(c, NEU)); if (n === 2) treo(c, doNeu, 1, p ?? [-0.76, 0.6]); if (n === 3) treo(c, doNeu, 4, p ?? [0.76, 0.5]);
    },
    need: '1 cành tre hoặc trúc dài 60 cm còn túm lá ở ngọn, 1 chậu đất nhỏ, 1 nan tre, đất nặn, giấy đỏ, chỉ đỏ, 1 chuông nhỏ.',
    how: ['Tỉa hết cành ngang, chỉ để lại túm lá trên ngọn.', 'Cắm cành tre vào chậu, nén đất thật chặt.', 'Uốn nan tre thành vòng tròn, buộc gần ngọn cây.', 'Nặn chiếc khánh bằng đất, xâu chỉ rồi treo cạnh cái chuông nhỏ.', 'Cắt con cá chép và dải phướn bằng giấy đỏ, viết điều ước năm mới.', 'Theo tục xưa, nêu dựng ngày 23 tháng Chạp và hạ vào mùng 7 tháng Giêng. Bé đánh dấu hai ngày ấy lên lịch nhé.'],
    safe: 'Người lớn vót nhẵn nan tre và cắt cành. Đặt chậu nêu ở góc thoáng, không vướng lối đi, tránh xa dây điện.',
    why: 'Gió đẩy khánh và chuông chạm vào nhau nên phát ra tiếng. Người xưa tin tiếng leng keng ấy nhắc ma quỷ tránh xa nhà mình.',
  },
  {
    id: 'mam-ngu-qua', lead: 'Tui nặn mâm ngũ quả được',
    steps: [
      { say: 'Nhào đất nặn cho mềm', kind: 'quan', at: [0, 0], r: 0.5, turns: 4 },
      { say: 'Đặt nải chuối xuống dưới cùng', kind: 'keo', from: [-0.74, -0.62], to: [0, 0.2] },
      { say: 'Đặt quả bưởi vào giữa', kind: 'keo', from: [0.74, -0.7], to: [0, -0.2] },
      { say: 'Vuốt cái cuống bưởi theo nét', kind: 've', path: CUONG, tool: 'tay' },
      { say: 'Bày cam, hồng, quất: chạm khi vào vạch xanh', kind: 'canh', times: 3, hit: 'Tròn xoe!' },
    ],
    art(c, n, k, p) {
      if (n === 0) { cucBot(c, { a: [-0.2 + 0.1 * sin(k * 20), 0], b: [0.2, 0.06], r: 0.36, mau: '#6fae4c' }); return; }
      mamSon(c); if (n > 1) quaDat(c, 0, 7); if (n > 2) quaDat(c, 7, 8); if (n > 4) quaDat(c, 8); else if (n === 4) quaDat(c, 8, 8 + Math.floor(k * 8));
      if (n === 3) for (const [i, q] of net(CUONG, k).entries()) { if (i) cucBot(c, { a: CUONG[i - 1], b: q, r: 0.045, mau: '#2f9e6a' }); } else if (n > 3) for (const q of [[-0.1, -0.52], [0.1, -0.52]] as XY[]) cucBot(c, { a: [0, -0.46], b: q, r: 0.045, mau: '#2f9e6a' });
      if (n === 1) dat(c, p ?? [-0.74, -0.62], () => { c.translate(0, -0.2); quaDat(c, 0, 7); }, 0.9); if (n === 2) dat(c, p ?? [0.74, -0.7], () => { c.translate(0, 0.2); quaDat(c, 7, 8); });
    },
    need: 'Đất nặn nhiều màu hoặc bột mì trộn muối và màu thực phẩm, 1 cái đĩa, tăm tre bẻ đầu nhọn, vài chiếc lá thật.',
    how: ['Chọn năm loại quả nhà mình hay bày. Miền Bắc thường có chuối, bưởi, đào, hồng, quýt. Miền Nam hay bày mãng cầu, dừa, đu đủ, xoài, sung.', 'Nặn năm, sáu thỏi dài hơi cong, chụm một đầu lại thành nải chuối, đặt xuống dưới cùng.', 'Vê một viên thật to làm quả bưởi, đặt giữa nải chuối.', 'Vê các viên nhỏ làm cam, hồng, quất, chèn vào chỗ trống quanh quả bưởi.', 'Lấy tăm chấm lỗ nhỏ lên vỏ cam, khía múi cho quả hồng.', 'Cắm thêm lá thật rồi đặt lên bàn cho cả nhà đoán tên từng quả.'],
    safe: 'Chọn đất nặn loại dùng cho trẻ em. Quả nặn để ngắm, không ăn, và để xa tầm tay em bé dưới 3 tuổi.',
    why: 'Nải chuối cong như bàn tay nên đỡ được các quả tròn không lăn đi. Vật to, nặng nằm dưới thì cả mâm đứng vững.',
  },
];
function cayNeuGoc(c: Ctx) { to(c, da([[-0.34, 0.66], [0.34, 0.66], [0.25, 1.0], [-0.25, 1.0]]), '#b5552f'); to(c, hop(-0.39, 0.58, 0.78, 0.12, 0.03), '#c9683a'); }

