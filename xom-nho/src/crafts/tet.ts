// Tám món ngày Tết trên Bàn thủ công: bánh chưng, bao lì xì, cành đào, dây pháo giấy, đầu lân, quả còn, cây nêu, mâm ngũ quả.
import { INK, type Ctx } from '../art/figures.ts';
import type { Buoc, Manh, MonThuCong, Vung } from './ban.ts';
import { LW, MAU, TAU, an, bongDo, cucBot, da, day, dongDau, giay, hop, kep, luot, mem, nutDay, to, tron, tua, type Bai, type Net, type XY } from './do-nghe.ts';

const { PI, sin, cos, abs, floor, min, max } = Math;
const TRE = '#d2a94e', GO = '#a9713a', HO = 'rgba(255,253,240,.92)', TRONG = '#fff6df', DO = '#e0402f', VANG = '#f6c343';
const v = (p: Path2D, eo = false): Vung => ({ p, eo });
const doan = (k: number, n: number, i: number) => min(1, max(0, k * n - i));
const dat = (c: Ctx, [x, y]: XY, goc: number, s: number, f: () => void) => { c.save(); c.translate(x, y); c.rotate(goc); c.scale(s, s); f(); c.restore(); };
/** Gắn sẵn những mảnh đã dán ở bước trước. */
const gan = (c: Ctx, b: Bai, ds: Manh[], n = ds.length) => ds.slice(0, n).forEach((m) => dat(c, m.den, m.goc ?? 0, 1, () => m.ve(c, b)));
export const chu = (c: Ctx, s: string, x: number, y: number, cao: number, mau = INK) => { c.save(); c.translate(x, y); c.scale(cao / 40, cao / 40); c.font = '700 40px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = mau; c.fillText(s, 0, 0); c.restore(); };

/* ---- Bánh chưng ---- */
const LA = '#3f8a45', LA2 = '#5aa552', GAO = '#fffdf0', NHAN = hop(-0.38, -0.38, 0.76, 0.76, 0.03), LONG = hop(-0.6, -0.6, 1.2, 1.2, 0.04), RUOT = hop(-0.57, -0.57, 1.14, 1.14, 0.07);
const pLa = (l: number, r: number) => { const p = new Path2D(); p.moveTo(0, -l); p.bezierCurveTo(r * 1.35, -l * 0.55, r * 1.2, l * 0.5, 0, l * 0.92); p.bezierCurveTo(-r * 1.2, l * 0.5, -r * 1.35, -l * 0.55, 0, -l); p.closePath(); return p; };
export const laDong = (c: Ctx, l = 0.98, r = 0.34, m = LA) => { to(c, pLa(l, r), m); c.strokeStyle = 'rgba(235,250,200,.5)'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(0, -l * 0.94); c.lineTo(0, l * 0.9); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { const y = i * l * 0.18, w = r * 0.86 * (1 - abs(i) * 0.12); c.moveTo(0, y + 0.06); c.quadraticCurveTo(s * w * 0.6, y + 0.02, s * w, y - 0.1); } c.stroke(); };
const khuonGo = (c: Ctx) => { bongDo(c, 0.74, 0.8); to(c, hop(-0.74, -0.74, 1.48, 1.48, 0.05), GO); to(c, LONG, '#6b4326'); };
const xepLa: Manh[] = ([[[-0.28, 0], 0], [[0, -0.28], PI / 2], [[0.28, 0], PI], [[0, 0.28], -PI / 2]] as [XY, number][]).map(([den, goc], i) => ({ ve: (c) => laDong(c, 0.98, 0.34, i % 2 ? LA2 : LA), tu: [[-0.78, 0.2], [0.1, -0.86], [0.82, 0.2], [0, 0.86]][i] as XY, den, goc }));
const vienKhuon = (c: Ctx) => { const p = hop(-0.74, -0.74, 1.48, 1.48, 0.05); p.addPath(LONG); c.save(); c.globalAlpha = 0.9; c.fillStyle = GO; c.fill(p, 'evenodd'); c.globalAlpha = 1; c.lineWidth = LW; c.strokeStyle = INK; c.stroke(p); c.restore(); };
/** Khuôn đã lót lá. */
const lotLa = (c: Ctx, b: Bai) => { khuonGo(c); gan(c, b, xepLa); vienKhuon(c); };
const hatGao = (c: Ctx) => { c.fillStyle = 'rgba(176,160,110,.55)'; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 0.058 * Math.sqrt(i); c.beginPath(); c.ellipse(cos(a) * r, sin(a) * r, 0.02, 0.009, i, 0, TAU); c.fill(); } };
const rai = (c: Ctx, b: Bai, l: string, xong = true) => { an(c, b, l); if (xong) hatGao(c); };
const dauXanh = (r: number): Manh['ve'] => (c) => { to(c, da(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU, q = r * (1 + sin(a * 7) * 0.03); return [cos(a) * q, sin(a) * q] as XY; })), '#f2cf5a'); c.fillStyle = 'rgba(160,110,20,.35)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * 0.17 * Math.sqrt(i); c.beginPath(); c.arc(cos(a) * q, sin(a) * q, 0.016, 0, TAU); c.fill(); } };
const thit: Manh['ve'] = (c) => { for (const y of [-0.1, 0.1]) dat(c, [0, y], y * 1.4, 1, () => { to(c, hop(-0.27, -0.075, 0.54, 0.15, 0.05), '#e58f86'); to(c, hop(-0.24, -0.02, 0.48, 0.045, 0.02), '#fff0e6', 0); }); };
const nhanBanh: Manh[] = [{ ve: dauXanh(0.4), tu: [-0.72, 0.84], den: [0, 0] }, { ve: thit, tu: [0.02, 0.9], den: [0, 0] }, { ve: dauXanh(0.33), tu: [0.74, 0.84], den: [0, 0] }];
const goiLa = (c: Ctx, k: number) => [0, PI, -PI / 2, PI / 2].forEach((g, i) => { const f = doan(k, 4, i); if (f <= 0 && k > 0 && i > 0) return; dat(c, [0, 0], g, 1, () => { const y = luot(-0.97, 0.02, f); to(c, da([[-0.62, -0.62], [0.62, -0.62], [0.62 - 0.03 * (1 - f), y], [-0.62 + 0.03 * (1 - f), y]]), f > 0.5 ? LA2 : LA); c.strokeStyle = 'rgba(235,250,200,.4)'; c.lineWidth = 0.012; c.beginPath(); for (let j = -3; j <= 3; j++) { c.moveTo(j * 0.16, -0.62); c.lineTo(j * 0.16, y); } c.stroke(); }); });
const LAT: XY[][] = [[[-0.25, -0.68], [-0.25, 0.68]], [[0.25, 0.68], [0.25, -0.68]], [[-0.68, -0.25], [0.68, -0.25]], [[0.68, 0.25], [-0.68, 0.25]]];
/** Chiếc bánh đã gói, `lat` là số sợi lạt đã buộc. */
export const banhChung = (c: Ctx, b: Bai, lat = 4, xoan = 1) => {
  bongDo(c, 0.7, 0.72); to(c, hop(-0.66, -0.66, 1.32, 1.32, 0.09), LA); kep(c, hop(-0.66, -0.66, 1.32, 1.32, 0.09), () => { to(c, da([[0, -0.7], [0.7, -0.7], [0.7, 0.7], [0, 0.7]]), LA2); c.strokeStyle = 'rgba(235,250,200,.42)'; c.lineWidth = 0.012; c.beginPath(); for (let i = -5; i <= 5; i++) { c.moveTo(-0.7, i * 0.13); c.lineTo(0, i * 0.13 + 0.05); c.moveTo(0, i * 0.13); c.lineTo(0.7, i * 0.13 - 0.05); } c.stroke(); });
  LAT.slice(0, Math.ceil(lat)).forEach((l, i) => { const f = min(1, lat - i); day(c, [l[0], [luot(l[0][0], l[1][0], f), luot(l[0][1], l[1][1], f)]], b.o.lat ?? '#f0dfa0', 0.05); }); if (lat >= 4) for (const x of [-0.25, 0.25]) nutDay(c, x, x, xoan * 0.45, b.o.lat ?? '#f0dfa0');
};
/** Nồi bánh trên ba hòn gạch, `k` là đã luộc được bao nhiêu phần. */
export const noiBanh = (c: Ctx, k: number, t: number) => {
  bongDo(c, 0.84, 0.8); for (const x of [-0.46, 0, 0.46]) to(c, hop(x - 0.13, 0.52, 0.26, 0.3, 0.02), '#b5552f');
  for (let i = 0; i < 5; i++) { const x = -0.34 + i * 0.17, h = 0.26 + sin(t * 9 + i * 2) * 0.05; const p = new Path2D(); p.moveTo(x - 0.09, 0.8); p.quadraticCurveTo(x - 0.1, 0.8 - h * 0.6, x, 0.8 - h); p.quadraticCurveTo(x + 0.1, 0.8 - h * 0.6, x + 0.09, 0.8); p.closePath(); to(c, p, i % 2 ? '#ffc23f' : '#ff8a2e', 0); }
  const p = new Path2D(); p.moveTo(-0.62, -0.3); p.lineTo(-0.56, 0.44); p.quadraticCurveTo(-0.54, 0.54, -0.4, 0.54); p.lineTo(0.4, 0.54); p.quadraticCurveTo(0.54, 0.54, 0.56, 0.44); p.lineTo(0.62, -0.3); p.closePath(); to(c, p, '#5d646a'); to(c, hop(-0.44, -0.2, 0.09, 0.56, 0.04), 'rgba(255,255,255,.22)', 0); for (const s of [-1, 1]) day(c, mem([s * 0.6, -0.12], [s * 0.6, 0.12], 0), '#3a3f44', 0.05); to(c, tron(0, -0.3, 0.64, 0.13), '#7d878b');
  to(c, tron(0, -0.36 - abs(sin(t * 7)) * 0.015, 0.6, 0.12), '#9aa3a8'); to(c, tron(0, -0.48, 0.09, 0.06), '#3a3f44');
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.035; for (const x of [-0.3, 0, 0.3]) { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(x + sin(i * 0.8 + t * 3 + x * 9) * 0.05, -0.56 - i * 0.026); c.stroke(); }
  if (k > 0) { to(c, hop(-0.52, -1.06, 1.04, 0.19, 0.09), '#fffdf6'); chu(c, `Đã luộc ${Math.round(k * 10)} tiếng`, 0, -0.96, 0.105); }
};
const nhanDo = (c: Ctx, b: Bai) => { banhChung(c, b); to(c, NHAN, DO); kep(c, NHAN, () => an(c, b, 'mat')); to(c, NHAN, null); to(c, hop(-0.33, -0.33, 0.66, 0.66, 0.02), null, 0.01, 'rgba(255,220,120,.9)'); };
const goiBanh: Buoc[] = [
  { loi: 'Lau lá dong cho sạch và khô', cu: { k: 'phet', vung: v(pLa(0.98, 0.62)), lop: 'lau', mau: 'rgba(225,255,190,.32)', tay: 'tay', co: 0.2 }, ve(c, b) { laDong(c, 0.98, 0.62); an(c, b, 'lau'); } },
  { loi: 'Xếp bốn chiếc lá vào khuôn', cu: { k: 'dan', manh: xepLa }, ve: khuonGo },
  { loi: 'Rải gạo nếp kín đáy khuôn, nhớ cả bốn góc', cu: { k: 'phet', vung: v(RUOT), lop: 'gao1', mau: GAO, tay: 'tay', co: 0.2 }, ve(c, b, k) { lotLa(c, b); rai(c, b, 'gao1', k >= 1); } },
  { loi: 'Đặt đậu xanh, thịt, rồi lại đậu xanh', cu: { k: 'dan', manh: nhanBanh }, ve(c, b) { lotLa(c, b); rai(c, b, 'gao1'); } },
  { loi: 'Phủ gạo nếp lên cho kín nhân', cu: { k: 'phet', vung: v(RUOT), lop: 'gao2', mau: GAO, tay: 'tay', co: 0.2 }, ve(c, b, k) { lotLa(c, b); rai(c, b, 'gao1'); gan(c, b, nhanBanh); rai(c, b, 'gao2', k >= 1); } },
  { loi: 'Gập bốn mép lá cho vuông', cu: { k: 'gap', lan: [[[0, -0.92], [0, -0.04]], [[0, 0.92], [0, 0.04]], [[-0.92, 0], [-0.04, 0]], [[0.92, 0], [0.04, 0]]] }, ve(c, b, k) { lotLa(c, b); rai(c, b, 'gao2'); goiLa(c, k); } },
  { loi: 'Chọn lạt để buộc bánh', cu: { k: 'chon', o: 'lat', loai: 'mau', tu: ['#f0dfa0', '#e5382c', '#8fc64a'], ten: { '#f0dfa0': 'Lạt giang', '#e5382c': 'Lạt nhuộm đỏ', '#8fc64a': 'Lạt tươi' } }, ve(c, b) { banhChung(c, b, 0); for (let i = 0; i < 4; i++) day(c, mem([-0.6 + i * 0.05, 0.86 + i * 0.05], [0.6 + i * 0.05, 0.84 + i * 0.05], 0.05), b.o.lat, 0.035); } },
  { loi: 'Luồn bốn sợi lạt theo nét', cu: { k: 'cat', net: LAT, tay: 'day' }, ve: (c, b, k) => banhChung(c, b, k * 4, 0) },
  { loi: 'Xoắn lạt vừa tay thôi, gạo còn nở nữa', cu: { k: 'quan', tam: [0, 0], r: 0.44, vong: 3 }, ve: (c, b, k) => banhChung(c, b, 4, k) },
  { loi: 'Người lớn đun nồi bánh, bé quạt cho lửa đều', cu: { k: 'go', lan: 6, tai: [0, 0.72], tieng: 'gio' }, ve: (c, _b, k, t) => noiBanh(c, k, t) },
  { loi: 'Dán giấy đỏ lên bánh, vẽ lời chúc theo ý bé', cu: { k: 'to', lop: 'mat', vung: v(NHAN), do: ['sap', 'dan', 'nhu', 'nuoc', 'tay'], mau: [VANG, '#fffdf6', ...MAU.filter((m) => m !== VANG && m !== '#fffdf6')] }, ve: nhanDo },
];

/* ---- Bao lì xì: gấp từ tờ giấy vuông, không cần kéo ---- */
const W = 0.45, H = 0.55, BF = hop(-0.62, -0.62, 1.24, 1.6, 0.04);
/** Tờ giấy vuông xoay chéo; `f` là độ gập của góc trái, phải, dưới, trên. */
export const baoMo = (c: Ctx, b: Bai, f: [number, number, number, number]) => {
  const [L, R, D, T] = f.map((x) => x > 0), m = () => giay(c, b.o.giay);
  to(c, da([...(T ? [[-W, -H], [W, -H]] : L ? [[-W, -H], [0, -1]] : [[0, -1]]) as XY[], ...(R ? [[W, -H], [W, H]] : [[1, 0]]) as XY[], ...(D ? [[W, H], [-W, H]] : [[0, 1]]) as XY[], ...(L ? [[-W, H], [-W, -H]] : [[-1, 0]]) as XY[]]), TRONG);
  if (L) to(c, da([[-W, -H], [-W, H], [luot(-1, 0.1, f[0]), 0]]), f[0] > 0.45 ? m() : TRONG); if (R) to(c, da([[W, -H], [W, H], [luot(1, -0.1, f[1]), 0]]), f[1] > 0.45 ? m() : TRONG); if (D) { an(c, b, 'ho'); to(c, da([[W, H], [-W, H], [0, luot(1, 0.1, f[2])]]), f[2] > 0.45 ? m() : TRONG); } if (T) to(c, da([[W, -H], [-W, -H], [0, luot(-1, -0.1, f[3])]]), f[3] > 0.45 ? m() : TRONG);
};
export const baoTruoc = (c: Ctx, b: Bai) => { bongDo(c, 1.0, 0.6); to(c, BF, giay(c, b.o.giay)); if (b.o.hinh) dongDau(c, b.o.hinh, 0, 0.1, 0.34, 0, VANG); kep(c, BF, () => an(c, b, 'mat')); to(c, BF, null); to(c, hop(-0.55, -0.55, 1.1, 1.46, 0.03), null, 0.014, '#ffdc78'); };
const thiep: Manh['ve'] = (c) => { to(c, hop(-0.5, -0.2, 1, 0.36, 0.03), '#fffdf6'); chu(c, 'An khang', 0, -0.06, 0.15, '#c23a24'); };
const biA = da([[0, -1], [1, 0], [0, 1], [-1, 0]]), liXi: Buoc[] = [
  { loi: 'Chọn tờ giấy vuông', cu: { k: 'chon', o: 'giay', loai: 'giay', tu: ['do', 'vang', 'hoa', 'hong', 'cham', 'soc', 'tim', 'vay', 'xanh'] }, ve(c, b) { to(c, biA, giay(c, b.o.giay)); to(c, da([[0, -1], [0.3, -0.7], [-0.02, -0.66]]), TRONG); } },
  { loi: 'Lật mặt sau, kéo hai góc bên vào giữa', cu: { k: 'gap', lan: [[[-0.92, 0], [0.06, 0]], [[0.92, 0], [-0.06, 0]]] }, ve: (c, b, k) => baoMo(c, b, [doan(k, 2, 0), doan(k, 2, 1), 0, 0]) },
  { loi: 'Phết hồ ở nửa dưới', cu: { k: 'phet', vung: v(da([[-0.42, 0.5], [0.42, 0.5], [0.1, 0.12], [-0.1, 0.12]])), lop: 'ho', mau: HO, co: 0.13 }, ve(c, b) { baoMo(c, b, [1, 1, 0, 0]); an(c, b, 'ho'); } },
  { loi: 'Gập góc dưới lên cho dính', cu: { k: 'gap', lan: [[[0, 0.93], [0, 0.08]]] }, ve: (c, b, k) => baoMo(c, b, [1, 1, k, 0]) },
  { loi: 'Miết nhẹ cho hồ khô', cu: { k: 'go', lan: 3, tai: [0, 0.3], tieng: 'gio' }, ve: (c, b) => baoMo(c, b, [1, 1, 1, 0]) },
  { loi: 'Lật mặt trước. Chọn hình in giữa bao', cu: { k: 'chon', o: 'hinh', loai: 'hinh', tu: ['hoa', 'ca', 'sen', 'tim', 'chim', 'trong', 'buom', 'cuoi', 'sao'] }, ve: baoTruoc },
  { loi: 'Vẽ và trang trí bao theo ý bé', cu: { k: 'to', lop: 'mat', vung: v(BF), net: (c, b) => dongDau(c, b.o.hinh, 0, 0.1, 0.34, 0, null), do: ['nhu', 'dan', 'sap', 'nuoc', 'tay'] }, ve: baoTruoc },
  { loi: 'Cho tờ lời chúc vào bao', cu: { k: 'dan', manh: [{ ve: thiep, tu: [0.45, -0.86], den: [0, -0.78] }] }, ve: baoTruoc },
];

/* ---- Cành đào giấy ---- */
const TENHOA: Record<string, string> = { hong: 'Đào phai', do: 'Đào bích', vang: 'Hoa mai', trang: 'Đào trắng', hoa: 'Giấy in hoa', cham: 'Chấm bi' };
const NETHOA = (r: number, n = 90): XY[] => Array.from({ length: n + 1 }, (_, i) => { const a = -PI / 2 + PI / 5 + (i / n) * TAU, q = r * (0.5 + 0.5 * Math.pow(abs(sin(2.5 * (a + PI / 2 - PI / 5))), 0.55)); return [cos(a) * q, sin(a) * q]; });
export const PHOA = NETHOA(0.86);
/** Bông hoa năm cánh; `cong` là độ cong của cánh sau khi vò. */
export const bong = (c: Ctx, m: string | CanvasPattern, r = 0.2, cong = 1) => {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - PI / 2, x = cos(a) * r * 0.56, y = sin(a) * r * 0.56; to(c, tron(x, y, r * 0.44), m, r * 0.06 + 0.004); if (cong) { c.strokeStyle = 'rgba(140,30,50,.3)'; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(cos(a) * r * 0.2, sin(a) * r * 0.2); c.lineTo(cos(a) * r * 0.72, sin(a) * r * 0.72); c.stroke(); } }
  if (cong) { c.strokeStyle = '#b8324a'; c.lineWidth = r * 0.05; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * r * 0.36, sin(a) * r * 0.36); c.stroke(); to(c, tron(cos(a) * r * 0.38, sin(a) * r * 0.38, r * 0.055), VANG, 0); } } to(c, tron(0, 0, r * 0.13), '#c23a24', 0);
};
const NHANH: [XY, XY, number, number][] = [[[0, 0.52], [-0.1, -0.88], 0.1, 0.07], [[-0.02, 0.1], [-0.68, -0.14], -0.06, 0.045], [[-0.03, -0.1], [0.66, -0.26], -0.08, 0.045], [[-0.06, -0.36], [-0.52, -0.6], -0.04, 0.035], [[-0.07, -0.42], [0.42, -0.72], -0.05, 0.035]];
export const canhKho = (c: Ctx) => { for (const [a, z, u, w] of NHANH) day(c, mem(a, z, u, 10), '#6b4630', w); for (const [x, y] of [[-0.36, 0.0], [0.34, -0.24], [-0.3, -0.5], [0.2, -0.58], [-0.06, -0.66]]) to(c, tron(x, y, 0.035, 0.05), '#a9c95b'); };
const loHoa = (c: Ctx, m: string) => { bongDo(c, 0.99, 0.36); const p = new Path2D(); p.moveTo(-0.15, 0.4); p.quadraticCurveTo(-0.12, 0.52, -0.3, 0.64); p.quadraticCurveTo(-0.4, 0.84, -0.2, 1.0); p.lineTo(0.2, 1.0); p.quadraticCurveTo(0.4, 0.84, 0.3, 0.64); p.quadraticCurveTo(0.12, 0.52, 0.15, 0.4); p.closePath(); to(c, p, m); dongDau(c, 'hoa', 0, 0.78, 0.13, 0, '#fffdf6'); to(c, tron(0, 0.4, 0.17, 0.045), '#2b1d15'); };
export const VITRI: XY[] = [[-0.1, -0.88], [0.42, -0.7], [-0.52, -0.58], [0.66, -0.26], [0.18, -0.24], [-0.68, -0.14], [-0.3, -0.06]];
const danHoa: Manh[] = VITRI.map((den, i) => ({ ve: (c, b) => bong(c, giay(c, b.o.hoa, 0.2), 0.19), tu: ([[-0.9, 0.9], [-0.62, 0.62], [0.9, 0.9], [0.62, 0.62], [0.9, 0.42], [-0.9, 0.42], [-0.56, 0.92]] as XY[])[i], den, goc: i }));
export const canhDao = (c: Ctx, b: Bai, n = 7) => { canhKho(c); loHoa(c, b.o.lo ?? '#2f6fa8'); gan(c, b, danHoa, n); };
const toGiay = (c: Ctx, b: Bai) => to(c, hop(-0.92, -0.92, 1.84, 1.84, 0.01), giay(c, b.o.hoa));
const lamDao: Buoc[] = [
  { loi: 'Chọn giấy: đào phai, đào bích hay hoa mai?', cu: { k: 'chon', o: 'hoa', loai: 'giay', tu: Object.keys(TENHOA), ten: TENHOA }, ve(c, b) { toGiay(c, b); bong(c, 'rgba(255,255,255,.25)', 0.8, 0); } },
  { loi: 'Gập giấy làm tư, cắt một lần được bốn bông', cu: { k: 'gap', lan: [[[0, -0.86], [0, 0.8]], [[-0.86, 0.46], [0.8, 0.46]]] }, ve(c, b, k) { const f = doan(k, 2, 0), g = doan(k, 2, 1), m = () => giay(c, b.o.hoa), x0 = g > 0 ? 0 : -0.92; to(c, hop(x0, 0, 0.92 - x0, 0.92, 0.01), m()); if (f < 1) { const y = luot(-0.92, 0.92, f); to(c, da([[-0.92, 0], [0.92, 0], [0.92, y], [-0.92, y]]), f > 0.5 ? TRONG : m()); } if (g > 0 && g < 1) { const x = luot(-0.92, 0.92, g); to(c, da([[0, 0], [x, 0.02], [x, 0.9], [0, 0.92]]), g > 0.5 ? m() : TRONG); } } },
  { loi: 'Cắt theo nét năm cánh', cu: { k: 'cat', net: [0, 1, 2, 3, 4].map((i) => PHOA.slice(i * 18, i * 18 + 19)) }, ve(c, b, k) { if (k < 1) { for (const d of [0.05, 0]) to(c, hop(-0.95 + d, -0.95 + d, 1.9, 1.9, 0.01), giay(c, b.o.hoa)); } to(c, da(PHOA), giay(c, b.o.hoa), k >= 1 ? LW : 0); } },
  { loi: 'Vặn nhẹ ở giữa cho cánh hoa cong lên', cu: { k: 'quan', tam: [0, 0], r: 0.44, vong: 3 }, ve(c, b, k) { c.save(); c.rotate(k * 0.6); const s = 1 - k * 0.1; c.scale(s, s); to(c, da(PHOA), giay(c, b.o.hoa)); c.globalAlpha = k; bong(c, giay(c, b.o.hoa), 0.86); c.globalAlpha = 1; c.restore(); } },
  { loi: 'Chọn lọ cắm cành', cu: { k: 'chon', o: 'lo', loai: 'mau', tu: ['#2f6fa8', '#c23a24', '#8a5a34', '#2f9e6a', '#7a55c0'], ten: { '#2f6fa8': 'Men lam', '#c23a24': 'Men đỏ', '#8a5a34': 'Gốm nâu', '#2f9e6a': 'Men ngọc', '#7a55c0': 'Men tím' } }, ve(c, b) { loHoa(c, b.o.lo); } },
  { loi: 'Cắm cành khô vào lọ', cu: { k: 'dan', manh: [{ ve: (c) => { c.translate(0, 0.18); canhKho(c); }, tu: [0.5, 0.12], den: [0, -0.18] }] }, ve(c, b) { loHoa(c, b.o.lo); } },
  { loi: 'Dán hoa lên cành', cu: { k: 'dan', manh: danHoa }, ve: (c, b) => canhDao(c, b, 0) },
  { loi: 'Vẽ nụ, treo bao lì xì, dán hình theo ý bé', cu: { k: 'to', lop: 'mat', vung: v(hop(-1.05, -1.05, 2.1, 1.5)), do: ['dan', 'sap', 'nhu', 'tay'], mau: ['#e86aa6', ...MAU.filter((m) => m !== '#e86aa6')] }, ve(c, b) { canhDao(c, b); an(c, b, 'mat'); } },
];

/* ---- Dây pháo giấy treo nhà ---- */
const PP = (() => { const p = new Path2D(); p.moveTo(-0.36, -0.66); p.lineTo(-0.36, 0.64); p.ellipse(0, 0.64, 0.36, 0.1, 0, PI, 0, true); p.lineTo(0.36, -0.66); p.ellipse(0, -0.66, 0.36, 0.1, 0, 0, PI, false); p.closePath(); return p; })();
const loi = (c: Ctx) => { to(c, PP, '#c99b62'); to(c, tron(0, -0.66, 0.36, 0.1), '#8a6236'); };
/** Một quả pháo giấy; `boc` là đã cuốn giấy được bao nhiêu phần. */
export const phao = (c: Ctx, b: Bai, boc = 1, nap = true) => {
  loi(c); if (boc <= 0) return; kep(c, PP, () => { c.fillStyle = giay(c, b.o.vo ?? 'do'); c.fillRect(-0.4, -0.8, 0.8 * boc, 1.7); an(c, b, 'mat'); c.fillStyle = 'rgba(255,255,255,.26)'; c.fillRect(-0.27, -1, 0.07, 2); c.fillStyle = 'rgba(43,29,21,.13)'; c.fillRect(0.2, -1, 0.2, 2); if (nap) for (const y of [-0.46, 0.5]) { c.strokeStyle = VANG; c.lineWidth = 0.08; c.beginPath(); c.ellipse(0, y, 0.36, 0.1, 0, 0, PI); c.stroke(); } }); to(c, PP, null);
  to(c, tron(0, -0.66, 0.36, 0.1), nap ? VANG : '#8a6236'); if (nap) to(c, tron(0, -0.66, 0.08, 0.026), DO, LW * 0.6);
};
const napPhao: Manh['ve'] = (c) => { to(c, tron(0, 0, 0.36, 0.1), VANG); to(c, tron(0, 0, 0.08, 0.026), DO, LW * 0.6); };
/** Nắp dưới dán xong thì chỉ còn thấy vành cong ở đáy. */
const napDay: Manh['ve'] = (c) => { const p = new Path2D(); p.ellipse(0, 0, 0.36, 0.1, 0, 0, PI); p.lineTo(-0.36, -0.07); p.ellipse(0, -0.07, 0.36, 0.1, 0, PI, 0, true); p.closePath(); to(c, p, VANG); };
const daiPhao: Manh[] = [...[-0.66, -0.24, 0.18].flatMap((y, i) => [-1, 1].map((s) => ({ ve: (c: Ctx, b: Bai) => { c.scale(0.33, 0.33); phao(c, b); }, tu: [s * (0.62 + i * 0.15), 0.82 - i * 0.42] as XY, den: [s * 0.23, y + (s > 0 ? 0.1 : 0)] as XY, goc: s * -0.55 }))), { ve: (c: Ctx) => tua(c, 0, 0, '#f6c343'), tu: [0, 0.98] as XY, den: [0, 0.48] as XY }];
export const dayPhao = (c: Ctx, k = 1) => { day(c, [[0, -1.02], [0, luot(-1.02, 0.5, k)]], '#c23a24', 0.035); to(c, tron(0, -1.02, 0.05), VANG); };
const MEP = hop(0.12, -0.6, 0.2, 1.22, 0.02), lamPhao: Buoc[] = [
  { loi: 'Chọn giấy cuốn pháo', cu: { k: 'chon', o: 'vo', loai: 'giay', tu: ['do', 'vang', 'hong', 'hoa', 'cham', 'soc', 'vay'] }, ve(c, b) { to(c, hop(-0.98, -0.5, 0.94, 1.1, 0.01), giay(c, b.o.vo)); c.save(); c.translate(0.5, 0); loi(c); c.restore(); } },
  { loi: 'Quay tròn để cuốn giấy quanh lõi', cu: { k: 'quan', tam: [0, 0], r: 0.54, vong: 3 }, ve: (c, b, k) => phao(c, b, k, false) },
  { loi: 'Phết hồ dọc mép giấy', cu: { k: 'phet', vung: v(MEP), lop: 'ho', mau: HO, co: 0.11 }, ve(c, b) { phao(c, b, 1, false); an(c, b, 'ho'); } },
  { loi: 'Dán hai tấm giấy tròn bịt hai đầu', cu: { k: 'dan', manh: [{ ve: napPhao, tu: [-0.68, -0.4], den: [0, -0.66] }, { ve: napDay, tu: [0.68, 0.2], den: [0, 0.64] }] }, ve: (c, b) => phao(c, b, 1, false) },
  { loi: 'Vẽ hoa văn lên quả pháo', cu: { k: 'to', lop: 'mat', vung: v(PP), do: ['dan', 'sap', 'nhu', 'nuoc', 'tay'], mau: [VANG, ...MAU.filter((m) => m !== VANG)] }, ve: (c, b) => phao(c, b) },
  { loi: 'Thả sợi dây đỏ từ trên xuống', cu: { k: 'cat', net: [[[0, -1], [0, 0.5]]], tay: 'day' }, ve: (c, _b, k) => dayPhao(c, k) },
  { loi: 'Buộc từng cặp pháo so le, dưới cùng là tua vàng', cu: { k: 'dan', manh: daiPhao }, ve: (c) => dayPhao(c) },
];

/* ---- Đầu lân bìa ---- */
const PM = hop(-0.8, -0.56, 1.6, 1.3, 0.2), MIENG: XY[] = Array.from({ length: 25 }, (_, i) => { const a = PI + (i / 24) * PI; return [cos(a) * 0.44, 0.6 + sin(a) * 0.38]; }), PMI = da(MIENG);
export const mieng = (c: Ctx, luoi: number) => { to(c, PMI, '#5a1f1c'); for (const x of [-0.24, -0.08, 0.08, 0.24]) to(c, da([[x - 0.07, 0.6 - Math.sqrt(max(0, 0.19 - x * x)) * 0.86], [x + 0.07, 0.6 - Math.sqrt(max(0, 0.19 - x * x)) * 0.86], [x, 0.6 - Math.sqrt(max(0, 0.19 - x * x)) * 0.86 + 0.09]]), '#fffdf6', LW * 0.6); if (luoi > 0) { const L = luot(-0.2, 0.32, luoi), p = new Path2D(); p.moveTo(-0.24, 0.58); p.quadraticCurveTo(-0.24, 0.6 + L * 1.3, 0, 0.6 + L * 1.3); p.quadraticCurveTo(0.24, 0.6 + L * 1.3, 0.24, 0.58); p.closePath(); to(c, p, '#ee7a72'); } };
const matLan: Manh['ve'] = (c) => { const p = new Path2D(); p.moveTo(0, -0.23); p.quadraticCurveTo(0.24, 0.02, 0, 0.2); p.quadraticCurveTo(-0.24, 0.02, 0, -0.23); p.closePath(); to(c, p, '#fffdf6'); to(c, tron(0, 0.05, 0.075), '#2b1d15', 0); to(c, tron(0.025, 0.025, 0.024), '#fff', 0); };
const mayLan = (s: number): Manh['ve'] => (c) => { const p = new Path2D(); p.moveTo(-0.22 * s, 0.08); p.quadraticCurveTo(-0.05 * s, -0.14, 0.24 * s, -0.12); p.quadraticCurveTo(0.12 * s, 0.02, -0.22 * s, 0.08); p.closePath(); to(c, p, VANG); };
const muiLan: Manh['ve'] = (c) => { for (const s of [-1, 1]) to(c, tron(s * 0.09, 0.02, 0.085, 0.07), VANG); to(c, tron(0, -0.03, 0.1, 0.085), '#f0803c'); }, sungLan: Manh['ve'] = (c) => { to(c, da([[-0.12, 0.2], [0.12, 0.2], [0.03, -0.24], [-0.03, -0.24]]), VANG); for (const y of [0.1, 0, -0.1]) day(c, [[-0.07 + y * 0.1, y], [0.07 - y * 0.1, y]], '#e5382c', 0.022, 0); };
const taiLan = (s: number): Manh['ve'] => (c, b) => { to(c, da([[0, 0.2], [s * 0.24, 0.02], [s * 0.22, -0.26], [s * 0.02, -0.06]]), giay(c, b.o.mat)); to(c, da([[s * 0.04, 0.1], [s * 0.17, 0.0], [s * 0.16, -0.14]]), '#f7b7c8', LW * 0.6); };
export const boPhan: Manh[] = [{ ve: taiLan(-1), tu: [-0.9, -0.9], den: [-0.76, -0.42] }, { ve: taiLan(1), tu: [0.9, -0.9], den: [0.76, -0.42] }, { ve: sungLan, tu: [0.4, -0.94], den: [0, -0.72] }, { ve: matLan, tu: [-0.94, 0.9], den: [-0.36, -0.1], goc: -0.2 }, { ve: matLan, tu: [0.94, 0.9], den: [0.36, -0.1], goc: 0.2 }, { ve: mayLan(-1), tu: [-0.96, 0.44], den: [-0.4, -0.36] }, { ve: mayLan(1), tu: [0.96, 0.44], den: [0.4, -0.36] }, { ve: muiLan, tu: [0, 0.92], den: [0, 0.1] }];
const mieng1 = (c: Ctx, b: Bai) => { bongDo(c, 0.86, 0.72); to(c, PM, giay(c, b.o.mat)); };
/** Mặt lân, `n` là số bộ phận đã gắn. */
export const dauLan = (c: Ctx, b: Bai, n = 8) => { mieng1(c, b); kep(c, PM, () => an(c, b, 've')); to(c, PM, null); mieng(c, 1); gan(c, b, boPhan, n); };
const rauLan: Manh['ve'] = (c, b) => { for (let i = 0; i < 13; i++) { const x = -0.54 + i * 0.09, L = 0.24 + 0.07 * sin(i * 2.1); day(c, mem([x, -0.06], [x + sin(i) * 0.02, L], 0, 5), b.o.rau ?? '#fffdf6', 0.055, 0.008); } to(c, hop(-0.6, -0.12, 1.2, 0.1, 0.04), VANG); };
const bongLan = (m: string): Manh['ve'] => (c) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; to(c, tron(cos(a) * 0.09, sin(a) * 0.09, 0.05), m, LW * 0.6); } to(c, tron(0, 0, 0.09), m, 0); };
export const rauVaBong: Manh[] = [{ ve: rauLan, tu: [0, -0.9], den: [0, 0.8] }, { ve: bongLan('#2f9e6a'), tu: [-0.94, 0.62], den: [-0.52, -0.62] }, { ve: bongLan('#2f9e6a'), tu: [0.94, 0.62], den: [0.52, -0.62] }];
const lamLan: Buoc[] = [
  { loi: 'Chọn giấy bọc thùng bìa làm mặt lân', cu: { k: 'chon', o: 'mat', loai: 'giay', tu: ['do', 'vang', 'hong', 'xanh', 'bien', 'vay', 'cham', 'tim'] }, ve: mieng1 },
  { loi: 'Nhờ người lớn rạch miệng theo nét', cu: { k: 'cat', net: [MIENG] }, ve(c, b, k) { mieng1(c, b); if (k >= 1) mieng(c, 0); } },
  { loi: 'Gập miếng bìa vừa rạch xuống làm lưỡi', cu: { k: 'gap', lan: [[[0, 0.28], [0, 0.92]]] }, ve(c, b, k) { mieng1(c, b); mieng(c, max(0.05, k)); } },
  { loi: 'Vẽ vằn, vẽ vảy cho lân', cu: { k: 'to', lop: 've', vung: v(PM), net: (c) => to(c, PMI, null), do: ['sap', 'dan', 'nhu', 'nuoc', 'tay'], mau: [VANG, ...MAU.filter((m) => m !== VANG)] }, ve: (c, b) => dauLan(c, b, 0) },
  { loi: 'Dán tai, sừng, mắt, lông mày và mũi', cu: { k: 'dan', manh: boPhan }, ve: (c, b) => dauLan(c, b, 0) },
  { loi: 'Chọn màu bộ râu', cu: { k: 'chon', o: 'rau', loai: 'mau', tu: ['#fffdf6', '#f6c343', '#e5382c', '#2b2b33', '#8fc64a'], ten: { '#fffdf6': 'Râu bạc', '#f6c343': 'Râu vàng', '#e5382c': 'Râu đỏ', '#2b2b33': 'Râu đen', '#8fc64a': 'Râu xanh' } }, ve(c, b) { to(c, hop(-0.8, -0.4, 1.6, 0.8, 0.02), b.o.rau); } },
  { loi: 'Cắt giấy thành tua làm râu', cu: { k: 'cat', net: [-0.54, -0.27, 0, 0.27, 0.54].map((x) => [[x, 0.42], [x, -0.24]] as XY[]) }, ve(c, b, k) { for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.267, l = i <= floor(k * 5 + 0.01) && k > 0 ? (i % 2 ? 0.03 : -0.02) : 0; to(c, da([[x, -0.26], [x + 0.267, -0.26], [x + 0.267 + l, 0.4], [x + l, 0.4]]), b.o.rau, k > 0 ? LW : 0); } to(c, hop(-0.81, -0.42, 1.62, 0.2, 0.02), VANG); } },
  { loi: 'Gắn râu và hai quả bông', cu: { k: 'dan', manh: rauVaBong }, ve: (c, b) => dauLan(c, b) },
];

/* ---- Quả còn ---- */
const MUI6 = 6, PCON = tron(0, 0, 0.74), mui = (r: number, i: number): XY => { const a = (i / MUI6) * TAU - PI / 2; return [cos(a) * r, sin(a) * r]; };
const cung = (i: number, n = 14): XY[] => { const [x, y] = mui(0.74, i), nx = -y * 0.3, ny = x * 0.3; return Array.from({ length: n + 1 }, (_, j) => { const u = j / n, s = sin(u * PI); return [x * u + nx * s, y * u + ny * s] as XY; }); };
const mieng2 = (i: number) => { const p = new Path2D(), a = cung(i), z = cung((i + 1) % MUI6), g = (i / MUI6) * TAU - PI / 2; a.forEach(([x, y], j) => (j ? p.lineTo(x, y) : p.moveTo(x, y))); p.arc(0, 0, 0.74, g, g + TAU / MUI6); [...z].reverse().forEach(([x, y]) => p.lineTo(x, y)); p.closePath(); return p; };
const MIENG6 = Array.from({ length: MUI6 }, (_, i) => mieng2(i)), duongKhau = (c: Ctx, n: number) => { c.save(); c.setLineDash([0.045, 0.03]); c.strokeStyle = '#fffdf6'; c.lineWidth = 0.022; for (let i = 0; i < Math.ceil(n); i++) { const p = cung(i), m = Math.ceil(p.length * min(1, n - i)); c.beginPath(); for (const q of p.slice(0, max(2, m))) c.lineTo(...q); c.stroke(); } c.restore(); };
/** Quả còn sáu múi, `khau` là số đường đã khâu. */
export const con = (c: Ctx, b: Bai, khau = 6) => { MIENG6.forEach((p, i) => to(c, p, giay(c, (i % 2 ? b.o.m2 : b.o.m1) ?? 'do'))); kep(c, PCON, () => { an(c, b, 'mat'); c.fillStyle = 'rgba(43,29,21,.12)'; c.beginPath(); c.arc(0.16, 0.2, 0.82, 0, TAU); c.rect(-2, -2, 4, 4); c.fill('evenodd'); }); to(c, PCON, null); duongKhau(c, khau); };
const LUIVAI: XY[] = Array.from({ length: 19 }, (_, i) => { const u = i / 18; return [sin(u * PI) * 0.42, -0.86 + u * 1.72]; }), PVAI = da([...LUIVAI, ...LUIVAI.map(([x, y]) => [-x, -y] as XY)]);
const conNho = (c: Ctx, b: Bai) => { day(c, mem([0, -0.42], [0.16, -1.06], 0.0, 6), '#c23a24', 0.04); c.save(); c.translate(0, 0.02); c.scale(0.64, 0.64); con(c, b); c.restore(); nutDay(c, 0, -0.45, 0.4); };
const tuaCon: Manh[] = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'].map((m, i) => { const a = (i - 2) * 0.62; return { ve: (c: Ctx) => tua(c, 0, 0, m, 0.36), tu: [[-0.86, 0.9], [-0.94, 0.3], [0.86, -0.6], [0.94, 0.3], [0.86, 0.9]][i] as XY, den: [-sin(a) * 0.47, 0.02 + cos(a) * 0.47] as XY, goc: a }; });
const lamCon: Buoc[] = [
  { loi: 'Chọn vải thứ nhất', cu: { k: 'chon', o: 'm1', loai: 'giay', tu: ['do', 'vang', 'hong', 'tim', 'soc', 'cham', 'hoa', 'xanh', 'bien'] }, ve(c, b) { to(c, hop(-0.95, -0.95, 1.9, 1.9, 0.02), giay(c, b.o.m1)); } },
  { loi: 'Chọn vải thứ hai để xen màu', cu: { k: 'chon', o: 'm2', loai: 'giay', tu: ['bien', 'xanh', 'vang', 'do', 'cham', 'soc', 'hoa', 'tim', 'hong'] }, ve(c, b) { to(c, hop(-0.95, -0.95, 1.6, 1.6, 0.02), giay(c, b.o.m1)); to(c, hop(-0.65, -0.65, 1.6, 1.6, 0.02), giay(c, b.o.m2)); } },
  { loi: 'Cắt miếng vải hình múi bưởi', cu: { k: 'cat', net: [LUIVAI, LUIVAI.map(([x, y]) => [-x, -y] as XY)] }, ve(c, b, k) { if (k < 1) to(c, hop(-0.7, -0.98, 1.4, 1.96, 0.02), giay(c, b.o.m1)); to(c, PVAI, giay(c, b.o.m1), k >= 1 ? LW : 0); } },
  { loi: 'Khâu sáu múi lại với nhau', cu: { k: 'cat', net: Array.from({ length: MUI6 }, (_, i) => cung(i)), tay: 'day' }, ve: (c, b, k) => con(c, b, k * 6) },
  { loi: 'Nhồi thóc vào cho căng tròn', cu: { k: 'phet', vung: v(tron(0, 0, 0.66)), lop: 'thoc', mau: '#e0b84c', tay: 'tay', co: 0.2 }, ve(c, b, k) { c.save(); c.scale(0.9 + k * 0.1, 0.9 + k * 0.1); to(c, tron(0, 0, 0.74), giay(c, b.o.m1)); to(c, tron(0, 0, 0.68), '#7a4a2c'); c.restore(); an(c, b, 'thoc'); c.fillStyle = 'rgba(120,80,20,.5)'; for (let i = 0; i < k * 70; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i); c.beginPath(); c.ellipse(cos(a) * r, sin(a) * r, 0.028, 0.011, i, 0, TAU); c.fill(); } } },
  { loi: 'Thêu, dán hình lên quả còn', cu: { k: 'to', lop: 'mat', vung: v(PCON), net: (c) => MIENG6.forEach((p) => to(c, p, null)), do: ['dan', 'sap', 'nhu', 'nuoc', 'tay'] }, ve: (c, b) => con(c, b) },
  { loi: 'Buộc dây để cầm quay lấy đà', cu: { k: 'quan', tam: [0, -0.46], r: 0.28, vong: 3 }, ve(c, b, k) { c.save(); c.translate(0, 0.02); c.scale(0.64, 0.64); con(c, b); c.restore(); day(c, mem([0, -0.42], [0.16 * k, luot(-0.5, -1.06, k)], 0, 6), '#c23a24', 0.04); nutDay(c, 0, -0.45, k * 0.6); } },
  { loi: 'Đính tua ngũ sắc', cu: { k: 'dan', manh: tuaCon }, ve: conNho },
];

/* ---- Cây nêu tí hon ---- */
const chau = (c: Ctx) => { bongDo(c, 1.0, 0.44); to(c, da([[-0.34, 0.66], [0.34, 0.66], [0.25, 1.0], [-0.25, 1.0]]), '#b5552f'); to(c, hop(-0.39, 0.58, 0.78, 0.12, 0.03), '#c9683a'); to(c, tron(0, 0.59, 0.32, 0.05), '#5a3a26'); };
const than: XY[] = [[-0.1, 0.6], [-0.1, -0.3], [-0.08, -0.62], [0.02, -0.84], [0.22, -0.97], [0.46, -0.98]];
export const canhTre = (c: Ctx, tuoc = 1) => { day(c, than, '#8fae4a', 0.045); for (const y of [0.36, 0.1, -0.16, -0.42]) day(c, [[-0.13, y], [-0.07, y]], '#5f7f34', 0.02, 0); const la = (x: number, y: number, a: number, s = 0.17) => dat(c, [x, y], a, 1, () => { const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(s * 0.4, -s * 0.22, s, 0); p.quadraticCurveTo(s * 0.4, s * 0.22, 0, 0); p.closePath(); to(c, p, '#6fae4c', LW * 0.6); }); for (const [x, y, a] of [[0.46, -0.98, 0.5], [0.4, -0.99, -0.5], [0.3, -0.98, 1.2], [0.16, -0.94, -0.9], [0.06, -0.88, 2.6], [0.5, -0.97, 1.3]]) la(x, y, a); for (const [i, y] of [0.24, -0.02, -0.28].entries()) if (tuoc * 3 < i + 1) for (const s of [-1, 1]) { day(c, [[-0.1, y], [-0.1 + s * 0.3, y - 0.14]], '#8fae4a', 0.022, 0.006); la(-0.1 + s * 0.3, y - 0.14, s > 0 ? -0.4 : PI + 0.4); la(-0.1 + s * 0.2, y - 0.1, s > 0 ? 0.5 : PI - 0.5); } };
export const vongNeu = (c: Ctx, k = 1) => { c.lineCap = 'round'; for (const [m, w] of [[INK, 0.06], [TRE, 0.036]] as const) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.ellipse(-0.09, -0.52, 0.36, 0.09, 0, -PI / 2, -PI / 2 + TAU * k); c.stroke(); } };
const PPH = hop(-0.34, -0.96, 0.68, 1.8, 0.03);
const phuon = (c: Ctx, b: Bai) => { to(c, PPH, giay(c, b.o.phuon ?? 'do')); kep(c, PPH, () => an(c, b, 'mat')); to(c, PPH, null); for (const x of [-0.24, -0.08, 0.08, 0.24]) day(c, [[x, 0.84], [x, 1.02]], VANG, 0.03, 0.008); };
const khanh: Manh['ve'] = (c) => { day(c, [[0, -0.18], [0, -0.06]], '#c23a24', 0.018, 0.005); const p = new Path2D(); p.moveTo(-0.16, 0.08); p.quadraticCurveTo(-0.14, -0.08, 0, -0.08); p.quadraticCurveTo(0.14, -0.08, 0.16, 0.08); p.quadraticCurveTo(0.08, 0.02, 0, 0.06); p.quadraticCurveTo(-0.08, 0.02, -0.16, 0.08); p.closePath(); to(c, p, '#b5552f'); }, caGiay: Manh['ve'] = (c) => { day(c, [[0, -0.2], [0, -0.08]], '#c23a24', 0.018, 0.005); dongDau(c, 'ca', 0, 0.02, 0.17, -0.1, '#f0803c'); }, laDua: Manh['ve'] = (c) => { for (let i = -3; i <= 3; i++) dat(c, [0, 0], i * 0.42, 1, () => { const p = new Path2D(); p.moveTo(-0.025, 0); p.lineTo(0, 0.3); p.lineTo(0.025, 0); p.closePath(); to(c, p, i % 2 ? '#7fb552' : '#4f8a45', LW * 0.6); }); to(c, tron(0, 0, 0.045), '#c23a24'); }, gio: Manh['ve'] = (c) => { day(c, [[-0.09, 0.0], [0, -0.2], [0.09, 0.0]], '#c23a24', 0.016, 0.005); to(c, tron(-0.03, -0.01, 0.05), '#4f8a45'); to(c, tron(0.05, -0.01, 0.045), '#e0a03c'); to(c, da([[-0.12, 0], [0.12, 0], [0.09, 0.13], [-0.09, 0.13]]), TRE); };
export const doNeu: Manh[] = [{ ve: laDua, tu: [-0.86, -0.86], den: [-0.09, -0.62] }, { ve: khanh, tu: [-0.86, 0.1], den: [-0.42, -0.3] }, { ve: caGiay, tu: [0.9, 0.5], den: [0.2, -0.28] }, { ve: gio, tu: [-0.86, 0.72], den: [-0.18, -0.24] }, { ve: (c, b) => { c.scale(0.36, 0.36); phuon(c, b); }, tu: [0.86, 0.04], den: [0.47, -0.58] }];
export const cayNeu = (c: Ctx, b: Bai, n = 5) => { canhTre(c); chau(c); vongNeu(c); if (n > 4) day(c, [[0.46, -0.98], [0.47, -0.9]], '#c23a24', 0.016, 0.005); gan(c, b, doNeu, n); };
const lamNeu: Buoc[] = [
  { loi: 'Cắm cành tre vào chậu đất', cu: { k: 'dan', manh: [{ ve: (c) => canhTre(c, 0), tu: [0.52, 0.1], den: [0, 0] }] }, ve: (c) => chau(c) },
  { loi: 'Tỉa cành hai bên, chừa túm lá trên ngọn', cu: { k: 'cat', net: [0.24, -0.02, -0.28].map((y) => [[-0.34, y - 0.24], [-0.02, y + 0.1]] as XY[]) }, ve(c, _b, k) { canhTre(c, k); chau(c); } },
  { loi: 'Uốn nan tre thành vòng tròn', cu: { k: 'quan', tam: [-0.09, -0.5], r: 0.34, vong: 3 }, ve(c, _b, k) { canhTre(c); chau(c); vongNeu(c, k); } },
  { loi: 'Chọn giấy làm lá phướn', cu: { k: 'chon', o: 'phuon', loai: 'giay', tu: ['do', 'vang', 'hong', 'xanh', 'hoa', 'soc', 'tim'] }, ve: phuon },
  { loi: 'Vẽ điều ước năm mới lên lá phướn', cu: { k: 'to', lop: 'mat', vung: v(PPH), do: ['sap', 'dan', 'nhu', 'nuoc', 'tay'], mau: [VANG, ...MAU.filter((m) => m !== VANG)] }, ve: phuon },
  { loi: 'Treo lá dứa, khánh đất, cá chép, giỏ trầu cau và phướn', cu: { k: 'dan', manh: doNeu }, ve: (c, b) => cayNeu(c, b, 0) },
];

/* ---- Mâm ngũ quả bằng đất nặn ---- */
const N = (ax: number, ay: number, bx: number, by: number, r: number, mau: string): Net => ({ a: [ax, ay], b: [bx, by], r, mau }), CHUOI = '#6fae4c', BUOI = '#e8cf4a', CAM = '#ef8f22', HONG = '#e0402f';
export const MAM: Record<string, { ten: string; net: Net[]; mau: string[] }> = {
  bac: { ten: 'Mâm miền Bắc', mau: [CHUOI, BUOI, CAM, HONG, '#f6b03c', '#8a5a34', '#2b2b33'], net: [...[-3, -2, -1, 0, 1, 2, 3].map((i) => N(i * 0.1, 0.44, i * 0.23, 0.02 + abs(i) * 0.05, 0.085, CHUOI)), N(0, -0.2, 0, -0.2, 0.3, BUOI), N(-0.44, 0.0, -0.44, 0.0, 0.16, CAM), N(0.44, 0.0, 0.44, 0.0, 0.16, CAM), N(-0.33, -0.32, -0.33, -0.32, 0.13, HONG), N(0.33, -0.32, 0.33, -0.32, 0.13, HONG), N(-0.62, 0.26, -0.62, 0.26, 0.085, '#f6b03c'), N(0.62, 0.26, 0.62, 0.26, 0.085, '#f6b03c'), N(-0.12, 0.2, -0.12, 0.2, 0.085, '#f6b03c'), N(0.12, 0.2, 0.12, 0.2, 0.085, '#f6b03c')] },
  nam: { ten: 'Mâm miền Nam', mau: ['#9cc65a', '#4f8a45', '#ef9a3c', '#f2c14a', '#b5553a', '#8a5a34', '#2b2b33'], net: [N(-0.44, 0.2, -0.44, 0.2, 0.23, '#9cc65a'), N(0.02, 0.18, 0.02, 0.18, 0.27, '#4f8a45'), N(0.46, 0.24, 0.56, -0.1, 0.16, '#ef9a3c'), N(-0.3, -0.2, -0.16, -0.24, 0.15, '#f2c14a'), N(0.2, -0.22, 0.32, -0.16, 0.15, '#f2c14a'), ...([[-0.04, -0.44], [0.12, -0.46], [0.04, -0.56], [-0.66, 0.42], [0.24, 0.42]] as XY[]).map(([x, y]) => N(x, y, x, y, 0.08, '#b5553a'))] },
};
export const mamSon = (c: Ctx) => { bongDo(c, 0.98, 0.6); to(c, da([[-0.24, 0.6], [0.24, 0.6], [0.36, 0.94], [-0.36, 0.94]]), '#8f2a1a'); to(c, tron(0, 0.56, 0.94, 0.17), '#a8301f'); to(c, tron(0, 0.53, 0.86, 0.13), DO); };
const lamMam: Buoc[] = [
  { loi: 'Bày mâm miền Bắc hay miền Nam?', cu: { k: 'chon', o: 'mien', loai: 'hinh', tu: Object.keys(MAM), ten: Object.fromEntries(Object.entries(MAM).map(([k, x]) => [k, x.ten])), ve(c, x) { c.fillStyle = '#fbe3a0'; c.fillRect(-2, -2, 4, 4); mamSon(c); for (const n of MAM[x].net) cucBot(c, n); } }, ve(c, b) { mamSon(c); for (const n of MAM[b.o.mien].net) cucBot(c, n); } },
  { loi: 'Quay tròn để nhào đất nặn cho mềm', cu: { k: 'quan', tam: [0, 0], r: 0.52, vong: 4 }, ve(c, b, k, t) { MAM[b.o.mien].mau.slice(0, 5).forEach((m, i) => { const a = (i / 5) * TAU + t * 0.2; cucBot(c, N(cos(a) * 0.46, sin(a) * 0.38, cos(a) * 0.46 + 0.1 * (1 - k), sin(a) * 0.38, 0.17 + 0.03 * sin(k * 20 + i), m)); }); } },
  { loi: 'Nặn quả: chạm là quả tròn, vuốt là quả dài', cu: { k: 'nan', mau: MAU }, ve(c, b) { mamSon(c); c.globalAlpha = 0.22; for (const n of MAM[b.o.mien].net) cucBot(c, n); c.globalAlpha = 1; for (const n of b.nan) cucBot(c, n); } },
  { loi: 'Vẽ cuống, vẽ lá, dán thêm hoa cho mâm quả', cu: { k: 'to', lop: 'mat', vung: v(hop(-1.05, -1.05, 2.1, 1.75)), do: ['sap', 'dan', 'nhu', 'tay'], mau: ['#2f9e6a', ...MAU.filter((m) => m !== '#2f9e6a')] }, ve(c, b) { mamSon(c); for (const n of b.nan) cucBot(c, n); an(c, b, 'mat'); } },
];

export const MON_TET: Record<string, MonThuCong> = {
  'banh-chung': { id: 'banh-chung', xong: 'Bánh chưng của bé vuông vức quá!', dong: 'Mở nắp nồi', buoc: goiBanh },
  'bao-li-xi': { id: 'bao-li-xi', xong: 'Bao lì xì của bé xong rồi, đi chúc Tết thôi!', dong: 'Mừng tuổi', buoc: liXi },
  'canh-dao': { id: 'canh-dao', xong: 'Xuân về trong nhà bé rồi!', dong: 'Rung cành hoa', buoc: lamDao },
  'day-phao': { id: 'day-phao', xong: 'Treo dây pháo lên là thấy Tết!', dong: 'Lắc dây pháo', buoc: lamPhao },
  'dau-lan': { id: 'dau-lan', xong: 'Lân của bé ra sân múa nào!', dong: 'Múa lân', buoc: lamLan },
  'qua-con': { id: 'qua-con', xong: 'Đi hội ném còn thôi!', dong: 'Ném còn', buoc: lamCon },
  'neu-nho': { id: 'neu-nho', xong: 'Cây nêu của bé đón Tết về!', dong: 'Gọi gió', buoc: lamNeu },
  'mam-ngu-qua': { id: 'mam-ngu-qua', xong: 'Mâm quả của bé đủ sắc màu!', dong: 'Xoay mâm quả', buoc: lamMam },
};
