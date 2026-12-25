// Bốn món thêm sau: chong chóng, mặt nạ giấy bồi, tranh Đông Hồ, tò he.
import { INK, type Ctx } from '../art/figures.ts';
import { TAU, baiMoi, cucBot, day, giay, hop, to, tron, type Bai, type Net, type XY } from './do-nghe.ts';
import { arc, type Toy } from './game.ts';
import { DANG_HE, PN, TRANH, canhCC, matNa } from './mon.ts';

const TRE = '#d2a94e', bai = (o: Record<string, string>): Bai => ({ ...baiMoi(), o });
const CC = bai({ mat: 'do', lung: 'vang' }), VUONG: XY[] = [[-0.86, -0.86], [0.86, -0.86], [0.86, 0.86], [-0.86, 0.86], [-0.86, -0.86]];
const dat = (c: Ctx, p: XY, f: () => void) => { c.save(); c.translate(...p); f(); c.restore(); };
const khung = (c: Ctx) => to(c, hop(-0.8, -0.84, 1.6, 1.68, 0.01), '#f7ecd2');
const CUOI = arc(0, 0.26, 0.36, 0.36, Math.PI - 0.2, 0.2, 1, 40);
const nen: Record<string, string> = { m0: '#f0b52f', m1: '#d8432e' };
const GA = DANG_HE.ga.net, veBot = (c: Ctx, ds: Net[]) => { for (const n of ds) cucBot(c, n); };
const DUOI: XY[] = Array.from({ length: 30 }, (_, i) => { const k = i / 29; return [0.36 + k * 0.42, 0.06 - Math.sin(k * 2.2) * 0.5]; });

export const TOYS_MOI: Toy[] = [
  {
    id: 'chong-chong', lead: 'Tui làm chong chóng được',
    steps: [
      { say: 'Cắt tờ giấy hình vuông', kind: 've', path: VUONG, tool: 'keo' },
      { say: 'Kéo góc trên vào giữa', kind: 'keo', from: [-0.82, -0.82], to: [0, 0] },
      { say: 'Kéo góc dưới vào giữa', kind: 'keo', from: [0.82, 0.82], to: [0, 0] },
      { say: 'Quấn dây giữ cánh vào cán', kind: 'quan', at: [0, 0], r: 0.6, turns: 3 },
      { say: 'Đón gió: chạm khi gió vào vạch xanh', kind: 'canh', times: 3, hit: 'Tít mù!' },
    ],
    art(c, n, k, p, t) {
      if (n === 0) { to(c, hop(-1, -1, 2, 2, 0.01), giay(c, 'do')); return; }
      if (n >= 3) day(c, [[0, 0], [0, 1.1]], TRE, 0.06);
      c.save(); if (n > 3) c.rotate(t * (n > 4 ? 9 : 4)); c.scale(n > 2 ? 0.86 : 1, n > 2 ? 0.86 : 1);
      canhCC(c, CC, (i) => (n > 2 ? 1 : i === 0 || i === 1 ? (n > 1 ? 1 : p ? Math.min(1, Math.hypot(p[0] + 0.82, p[1] + 0.82) / 1.16) : 0) : n === 2 && p ? Math.min(1, Math.hypot(p[0] - 0.82, p[1] - 0.82) / 1.16) : 0));
      if (n > 2) to(c, tron(0, 0, 0.08), '#f6c343'); c.restore(); void k;
    },
    need: '1 tờ giấy màu vuông 15 × 15 cm, 1 đinh ghim có mũ, 1 cục tẩy nhỏ, 1 que tre hoặc ống hút cứng.',
    how: ['Tô hai mặt giấy hai màu khác nhau.', 'Gấp chéo hai lần để lấy đường chéo, rồi mở ra.', 'Cắt theo bốn đường chéo, chừa lại 2 cm ở giữa.', 'Cứ cách một góc thì kéo một góc vào tâm, giữ bằng ngón tay.', 'Người lớn ghim đinh xuyên qua tâm và đầu que, cắm mũi đinh vào cục tẩy.', 'Chạy ngược gió cho chong chóng quay.'],
    safe: 'Đinh ghim để người lớn làm. Mũi đinh phải cắm hẳn vào cục tẩy, không để lòi ra.',
    why: 'Bốn cánh cong hứng gió về cùng một phía nên bị đẩy thành vòng tròn. Cánh cong đều thì quay êm.',
  },
  {
    id: 'mat-na', lead: 'Tui bồi mặt nạ được',
    steps: [
      { say: 'Quét hồ đều tay khắp khuôn', kind: 'quan', at: [0, 0.08], r: 0.6, turns: 3 },
      { say: 'Đắp lớp giấy báo lên khuôn', kind: 'keo', from: [0.76, 0.76], to: [0, 0.08] },
      { say: 'Đắp lớp giấy trắng lên trên', kind: 'keo', from: [-0.76, 0.76], to: [0, 0.08] },
      { say: 'Vẽ miệng cười theo nét', kind: 've', path: CUOI, tool: 'but' },
      { say: 'Buộc dây: chạm khi vừa tay', kind: 'canh', times: 2, hit: 'Vừa khít!' },
    ],
    art(c, n, k, p) {
      to(c, PN.teu, n < 2 ? '#c99b62' : n === 2 ? giay(c, 'bao') : '#fff6df');
      if (n === 0) { c.save(); c.clip(PN.teu); to(c, da0(k), 'rgba(255,253,240,.85)', 0); c.restore(); }
      if ((n === 1 || n === 2) && p) dat(c, p, () => { c.scale(0.96, 0.96); c.globalAlpha = 0.9; to(c, tron(0, 0, 0.74, 0.78), giay(c, n === 1 ? 'bao' : 'trang')); c.globalAlpha = 1; });
      if (n >= 3) { if (n > 3) { c.fillStyle = '#f2938a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 0.48, 0.24, 0.14, 0, TAU); c.fill(); } matNa(c, 'teu'); } else { for (const s of [-1, 1]) to(c, tron(s * 0.3, -0.06, 0.13, 0.1), INK); c.strokeStyle = '#c23a24'; c.lineWidth = 0.05; c.beginPath(); for (const q of CUOI.slice(0, Math.max(1, Math.ceil(CUOI.length * k)))) c.lineTo(...q); c.stroke(); } }
      if (n > 3) for (const s of [-1, 1]) day(c, [[s * 0.74, 0], [s * 0.96, 0.2 + k * 0.1]], '#c23a24', 0.03);
    },
    need: '1 cái bát hoặc quả bóng bay làm khuôn, màng bọc thực phẩm, giấy báo, giấy trắng, hồ bột nấu chín, màu nước, dây chun.',
    how: ['Bọc màng quanh đáy bát để sau này dễ gỡ.', 'Xé giấy báo thành miếng bằng hai ngón tay. Xé chứ không cắt thì mép mới êm.', 'Phết hồ, dán kín một lớp. Làm bốn, năm lớp, lớp cuối dùng giấy trắng.', 'Phơi chỗ thoáng một đến hai ngày cho cứng.', 'Gỡ khỏi khuôn. Người lớn khoét hai lỗ mắt và hai lỗ xỏ dây.', 'Tô nền trước, đợi khô rồi mới vẽ mắt, mũi, râu.'],
    safe: 'Người lớn dùng dao, kéo khoét lỗ. Lỗ mắt phải đủ to để bé nhìn rõ đường khi đeo.',
    why: 'Hồ khô lại thì dính các lớp giấy thành một tấm cứng. Các miếng giấy xé đè chéo lên nhau nên mặt nạ khó rách.',
  },
  {
    id: 'tranh-dong-ho', lead: 'Tui in tranh Đông Hồ được',
    steps: [
      { say: 'Quét điệp đều tay lên giấy', kind: 'quan', at: [0, 0], r: 0.6, turns: 3 },
      { say: 'Úp ván màu thứ nhất cho khớp khung', kind: 'keo', from: [0.72, 0.8], to: [0, 0] },
      { say: 'Úp ván màu thứ hai cho khớp khung', kind: 'keo', from: [-0.72, 0.8], to: [0, 0] },
      { say: 'Úp ván nét đen sau cùng', kind: 'keo', from: [0.72, -0.7], to: [0, 0] },
      { say: 'Xoa giấy: chạm khi vừa tay', kind: 'canh', times: 3, hit: 'Rõ nét!' },
    ],
    art(c, n, k, p) {
      const T = TRANH.ga; khung(c); c.save(); c.scale(0.82, 0.82);
      if (n === 0) { c.save(); c.clip(tron(0, 0, 0.2 + k * 1.2)); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 60; i++) c.fillRect(Math.sin(i * 9) * 0.9, Math.cos(i * 5) * 0.94, 0.03, 0.03); c.restore(); }
      if (n > 1) to(c, T.khoi[0][1], nen.m0, 0); if (n > 2) { to(c, T.khoi[1][1], '#3f8f5a', 0); to(c, T.khoi[2][1], nen.m1, 0); } if (n > 3) T.net(c); c.restore();
      if (n > 0 && n < 4) dat(c, p ?? [0.72, 0.8], () => { c.globalAlpha = 0.72; to(c, hop(-0.74, -0.78, 1.48, 1.56, 0.03), '#a9713a'); c.globalAlpha = 1; c.scale(0.82, 0.82); if (n === 3) T.net(c); else for (const [, q] of n === 1 ? [T.khoi[0]] : T.khoi.slice(1)) to(c, q, n === 1 ? nen.m0 : nen.m1, 0.012); });
    },
    need: 'Vài củ khoai tây to, giấy dó hoặc giấy vẽ dày, màu nước đặc, bút dạ đen, dao nhỏ (người lớn dùng).',
    how: ['Vẽ con vật lên giấy bằng nét to, đơn giản.', 'Người lớn bổ đôi củ khoai, khắc nổi từng mảng màu: một nửa cho mình, một nửa cho cánh hoặc đuôi.', 'Bé phết màu lên mặt khoai, ấn thẳng xuống giấy rồi nhấc lên.', 'Đợi màu thứ nhất khô rồi in màu thứ hai.', 'Tô nét đen sau cùng, giống thứ tự in của các nghệ nhân.', 'Viết tên bé và ngày in ở góc tranh.'],
    safe: 'Chỉ người lớn khắc khoai. Bé dùng màu nước loại rửa được.',
    why: 'Mỗi màu cần một ván riêng nên tranh có mấy màu thì in mấy lần. Nét đen in sau cùng để che những chỗ màu lệch.',
  },
  {
    id: 'to-he', lead: 'Tui nặn tò he được',
    steps: [
      { say: 'Nhào bột cho dẻo', kind: 'quan', at: [0, 0], r: 0.5, turns: 4 },
      { say: 'Gắn mình gà lên que', kind: 'keo', from: [0.7, 0.8], to: [0.07, 0.11] },
      { say: 'Gắn đầu gà', kind: 'keo', from: [-0.74, 0.76], to: [-0.33, -0.4] },
      { say: 'Vuốt cái đuôi cong theo nét', kind: 've', path: DUOI, tool: 'tay' },
      { say: 'Xoay que: chạm khi vào vạch xanh', kind: 'canh', times: 2, hit: 'Đẹp quá!' },
    ],
    art(c, n, k, p, t) {
      if (n === 0) { cucBot(c, { a: [-0.2 + 0.1 * Math.sin(k * 20), 0], b: [0.2, 0.06], r: 0.36, mau: '#f6c343' }); return; }
      day(c, [[0, 0.1], [0, 1.1]], TRE, 0.05); c.save(); if (n > 4) c.scale(Math.cos(t * 2), 1);
      if (n > 1) veBot(c, [...GA.slice(8), GA[0]]); if (n > 2) veBot(c, GA.slice(1, 5));
      if (n > 3) veBot(c, GA.slice(5, 8)); else if (n === 3) { const m = Math.max(1, Math.ceil(DUOI.length * k)); for (let i = 1; i < m; i++) cucBot(c, { a: DUOI[i - 1], b: DUOI[i], r: 0.07, mau: '#2f9e6a' }); }
      if (n === 1) dat(c, p ?? [0.7, 0.8], () => cucBot(c, { a: [-0.17, 0], b: [0.17, 0.02], r: 0.24, mau: '#f6c343' }));
      if (n === 2) dat(c, p ?? [-0.74, 0.76], () => { c.translate(0.33, 0.4); veBot(c, GA.slice(1, 5)); }); c.restore();
    },
    need: '2 phần bột gạo, 1 phần bột nếp, nước ấm, màu thực phẩm, que tre vót nhẵn, một ít dầu ăn.',
    how: ['Trộn hai loại bột với nước ấm, nhào tới khi không dính tay.', 'Nặn thành bánh dẹt, người lớn luộc cho bột chín nổi lên.', 'Để ấm rồi nhào lại thật dẻo, chia phần, mỗi phần nhỏ một màu.', 'Xoa chút dầu vào tay. Nặn mình trước, gắn lên que, rồi tới đầu, cánh, đuôi.', 'Vuốt dài làm đuôi, ấn dẹt làm cánh, vê tròn làm mắt.', 'Cắm que vào cốc gạo cho đứng, để khô chỗ mát.'],
    safe: 'Người lớn luộc bột. Tò he tự làm để ngắm và chơi, không ăn sau khi đã cầm chơi. Bọc tròn đầu nhọn của que.',
    why: 'Bột nếp dẻo giúp các cục màu dính vào nhau, bột gạo giữ cho hình đứng, không chảy xệ.',
  },
];
function da0(k: number) { const p = new Path2D(); p.moveTo(0, 0.08); p.arc(0, 0.08, 1.2, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(0.9999, k)); p.closePath(); return p; }
