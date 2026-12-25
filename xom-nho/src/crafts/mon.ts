// Mười bốn món trên Bàn thủ công. Mỗi món một chuỗi việc riêng, đúng thứ tự làm thật ở nhà.
import { INK, type Ctx } from '../art/figures.ts';
import type { Buoc, Manh, MonThuCong, Vung } from './ban.ts';
import { GIAY, LW, MAU, TAU, an, canh, cucBot, da, day, dongDau, giay, hop, luot, mem, to, tron, type Bai, type Net, type XY } from './do-nghe.ts';

const { PI, sin, cos, floor } = Math;
const TRE = '#d2a94e', GO = '#a9713a', HO = 'rgba(255,253,240,.92)', TON = '#c9d2d4', TOI = 'rgba(43,29,21,.2)';
const MOI = Object.keys(GIAY), v = (p: Path2D, eo = false): Vung => ({ p, eo });
const vong = (ngoai: XY[], trong: XY[]) => { const p = da(ngoai); p.addPath(da(trong)); return v(p, true); };
const nhan = (pts: XY[], s: number): XY[] => pts.map(([x, y]) => [x * s, y * s] as XY);
export const tua = (c: Ctx, x: number, y: number, m: string, L = 0.42, w = 0.12) => { to(c, tron(x, y + 0.03, 0.05), '#f6c343'); for (let i = -2; i <= 2; i++) day(c, mem([x + i * w * 0.18, y + 0.07], [x + i * w * 0.42, y + L], i * 0.01, 5), m, 0.02, 0.006); };
const kep = (c: Ctx, p: Path2D, f: () => void) => { c.save(); c.clip(p); f(); c.restore(); };
const bongDo = (c: Ctx, y: number, r: number) => to(c, tron(0, y, r, r * 0.16), TOI, 0);

/* ---- Diều giấy ---- */
const D: XY[] = [[0, -0.95], [0.76, -0.24], [0, 0.66], [-0.76, -0.24]], PD = da(D);
export const matDieu = (c: Ctx, b: Bai) => { to(c, PD, giay(c, b.o.than), LW * 1.3); kep(c, PD, () => { an(c, b, 'mat'); }); if (b.o.hinh) dongDau(c, b.o.hinh, 0, -0.2, 0.4, 0, null); };
const nanDoc = (c: Ctx) => day(c, [[0, -0.8], [0, 0.8]], TRE, 0.045), nanNgang = (c: Ctx) => day(c, mem([-0.74, 0.06], [0.74, 0.06], -0.16), TRE, 0.045);
const khungDieu = (c: Ctx) => { c.save(); c.translate(0, -0.14); nanDoc(c); c.restore(); c.save(); c.translate(0, -0.28); nanNgang(c); c.restore(); };
const nutDay = (c: Ctx, x: number, y: number, k: number, m = '#c23a24') => { const n = floor(k * 7) + 1; for (let i = 0; i < n; i++) { const a = i % 2 ? 0.7 : -0.7; day(c, [[x - 0.07 * cos(a), y - 0.07 * sin(a) + i * 0.008], [x + 0.07 * cos(a), y + 0.07 * sin(a) - i * 0.008]], m, 0.018, 0.005); } };
const vat = (c: Ctx, a: XY, z: XY, f: number, m: string) => { const dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, o = 0.15 * (1 - 2 * f), q = 0.12; to(c, da([a, z, [z[0] - dx * q + nx * o, z[1] - dy * q + ny * o], [a[0] + dx * q + nx * o, a[1] + dy * q + ny * o]]), m); };
const duoi = (m: string, L = 0.44): Manh['ve'] => (c, b) => { for (let i = 0; i < 2; i++) { c.save(); c.rotate((i - 0.5) * 0.3); const p = new Path2D(); p.moveTo(-0.045, 0); p.bezierCurveTo(-0.13, L * 0.35, 0.05, L * 0.65, -0.05, L); p.lineTo(0.06, L * 0.96); p.bezierCurveTo(0.14, L * 0.65, -0.03, L * 0.35, 0.045, 0); p.closePath(); to(c, p, giay(c, b.o[m] ?? 'do')); c.restore(); } };

const dieu: Buoc[] = [
  { loi: 'Chọn giấy làm thân diều', cu: { k: 'chon', o: 'than', loai: 'giay', tu: MOI }, ve(c, b) { to(c, hop(-0.95, -1.02, 1.9, 1.84), giay(c, b.o.than)); c.setLineDash([0.04, 0.04]); to(c, PD, null, 0.012); c.setLineDash([]); } },
  { loi: 'Cắt theo nét đứt', cu: { k: 'cat', net: [[D[0], D[1]], [D[1], D[2]], [D[2], D[3]], [D[3], D[0]]] }, ve(c, b, k) { c.globalAlpha = k >= 1 ? 0 : 1; to(c, hop(-0.95, -1.02, 1.9, 1.84), giay(c, b.o.than)); c.globalAlpha = 1; to(c, PD, giay(c, b.o.than), k >= 1 ? LW : 0); } },
  { loi: 'Đặt hai nan tre lên giấy', cu: { k: 'dan', manh: [{ ve: nanDoc, tu: [0.98, 0.05], den: [0, -0.14] }, { ve: nanNgang, tu: [0, 0.95], den: [0, -0.28] }] }, ve(c, b) { to(c, PD, giay(c, b.o.than)); } },
  { loi: 'Quay tròn để buộc dây chỗ hai nan giao nhau', cu: { k: 'quan', tam: [0, -0.33], r: 0.3, vong: 4 }, ve(c, b, k) { to(c, PD, giay(c, b.o.than)); khungDieu(c); nutDay(c, 0, -0.34, k); } },
  { loi: 'Phết hồ quanh mép giấy', cu: { k: 'phet', vung: vong(D, nhan(D, 0.74)), lop: 'ho', mau: HO }, ve(c, b) { to(c, PD, giay(c, b.o.than)); an(c, b, 'ho'); khungDieu(c); nutDay(c, 0, -0.34, 1); } },
  { loi: 'Gập bốn mép ôm lấy khung', cu: { k: 'gap', lan: D.map((a, i) => { const z = D[(i + 1) % 4], m: XY = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; return [[m[0] * 1.36, m[1] * 1.36 - 0.04], [m[0] * 0.62, m[1] * 0.62 - 0.04]] as [XY, XY]; }) }, ve(c, b, k) { to(c, PD, giay(c, b.o.than)); khungDieu(c); D.forEach((a, i) => vat(c, a, D[(i + 1) % 4], Math.min(1, Math.max(0, k * 4 - i)), '#fff6df')); } },
  { loi: 'Lật mặt lại. Chọn hình để vẽ lên diều', cu: { k: 'chon', o: 'hinh', loai: 'hinh', tu: ['ca', 'chim', 'buom', 'sen', 'trong', 'cuoi', 'sao', 'trang', 'hoa'] }, ve: (c, b) => matDieu(c, b) },
  { loi: 'Tô màu cho diều theo ý bé', cu: { k: 'to', lop: 'mat', vung: v(PD), net: (c, b) => dongDau(c, b.o.hinh, 0, -0.2, 0.4, 0, null) }, ve: (c, b) => matDieu(c, b) },
  { loi: 'Chọn giấy làm đuôi', cu: { k: 'chon', o: 'duoi', loai: 'giay', tu: ['do', 'vang', 'xanh', 'hong', 'soc', 'cham', 'bao', 'tim'] }, ve(c, b) { matDieu(c, b); c.save(); c.translate(0, 0.64); duoi('duoi')(c, b); c.restore(); } },
  { loi: 'Dán ba cái đuôi vào diều', cu: { k: 'dan', manh: [{ ve: duoi('duoi'), tu: [-0.75, 0.5], den: [0, 0.64] }, { ve: duoi('duoi', 0.36), tu: [-0.35, 0.72], den: [-0.72, -0.2] }, { ve: duoi('duoi', 0.36), tu: [0.5, 0.62], den: [0.72, -0.2] }] }, ve: (c, b) => matDieu(c, b) },
];

/* ---- Đèn ông sao ---- */
const S5 = canh(5, 0.94), S10 = canh(5, 0.94, 0.37), PS = da(S10);
const nanSao = (i: number): Manh => { const a = S5[i], z = S5[(i + 2) % 5], m: XY = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; return { ve: (c) => day(c, [[a[0] - m[0], a[1] - m[1]], [z[0] - m[0], z[1] - m[1]]], TRE, 0.045), tu: [(i - 2) * 0.06, 0.12 + i * 0.13], den: m }; };
const khungSao = (c: Ctx, chong = 0) => { for (let i = 0; i < 5; i++) { const g = nanSao(i); c.save(); c.translate(...g.den); g.ve(c, { o: {}, lop: {}, lo: [], nan: [] }); c.restore(); } for (let i = 0; i < floor(chong * 5 + 0.01); i++) { const p = S10[i * 2 + 1]; to(c, tron(p[0], p[1], 0.05), '#c98f4a'); } };
const muiSao = (c: Ctx) => { to(c, PS, null, LW * 1.5); c.beginPath(); for (const p of S10) { c.moveTo(0, 0); c.lineTo(...p); } c.lineWidth = LW; c.strokeStyle = INK; c.stroke(); };
export const matSao = (c: Ctx, b: Bai, sang = 0) => { if (sang) { const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 1.1); g.addColorStop(0, `rgba(255,226,140,${sang})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(-1.2, -1.2, 2.4, 2.4); } to(c, PS, '#fff6df'); kep(c, PS, () => { an(c, b, 'kinh'); an(c, b, 'mat'); }); muiSao(c); };
const sao: Buoc[] = [
  { loi: 'Ghép năm nan tre thành ngôi sao', cu: { k: 'dan', manh: [0, 1, 2, 3, 4].map(nanSao) }, ve() { /* bàn trống */ } },
  { loi: 'Quay tròn để buộc chặt đầu nan', cu: { k: 'quan', tam: [0, -0.8], r: 0.28, vong: 4 }, ve(c, _b, k) { khungSao(c); S5.forEach((p, i) => nutDay(c, p[0] * 0.94, p[1] * 0.94, i ? (k >= 1 ? 1 : k) : k)); } },
  { loi: 'Gõ năm que chống vào giữa cho sao phồng', cu: { k: 'go', lan: 5, tai: [0, 0.1], tieng: 'go' }, ve(c, _b, k) { khungSao(c, k); S5.forEach((p) => nutDay(c, p[0] * 0.94, p[1] * 0.94, 1)); } },
  { loi: 'Phết hồ lên nan tre', cu: { k: 'phet', vung: vong(nhan(S10, 1.04), nhan(S10, 0.68)), lop: 'ho', mau: HO, co: 0.14 }, ve(c, b) { khungSao(c, 1); c.globalAlpha = 0.8; an(c, b, 'ho'); c.globalAlpha = 1; } },
  { loi: 'Chọn màu, chạm từng mảnh để dán giấy kính', cu: { k: 'to', lop: 'kinh', vung: v(PS), net: muiSao, do: ['xo'], mau: ['#ff4b3e', '#ffd23f', '#39b54a', '#2fa8e0', '#ff8fc0', '#9a6be0', '#ff9a3c'] }, ve: (c, b) => matSao(c, b) },
  { loi: 'Vẽ và dán thêm hình cho đèn', cu: { k: 'to', lop: 'mat', vung: v(PS), net: muiSao, do: ['dan', 'nhu', 'sap', 'nuoc', 'tay'] }, ve: (c, b) => matSao(c, b) },
  { loi: 'Gắn cán tre và hai chùm tua', cu: { k: 'dan', manh: [{ ve: (c) => day(c, [[0, -0.2], [0, 0.5]], TRE, 0.05), tu: [0.85, 0.72], den: [0, 0.6] }, { ve: (c) => tua(c, 0, 0, '#e5382c'), tu: [-0.92, 0.1], den: [-0.55, 0.76] }, { ve: (c) => tua(c, 0, 0, '#f6c343'), tu: [0.95, 0.1], den: [0.55, 0.76] }] }, ve: (c, b) => matSao(c, b) },
  { loi: 'Lắp đèn điện nhỏ vào giữa rồi bật lên', cu: { k: 'go', lan: 3, tai: [0, 0] }, ve(c, b, k) { matSao(c, b, 0.2 + k * 0.7); day(c, [[0, 0.4], [0, 1.1]], TRE, 0.05); tua(c, -0.55, 0.76, '#e5382c'); tua(c, 0.55, 0.76, '#f6c343'); } },
];

/* ---- Đèn lon và trống lon ---- */
export const PL = (() => { const p = new Path2D(); p.moveTo(-0.62, -0.62); p.lineTo(-0.62, 0.6); p.ellipse(0, 0.6, 0.62, 0.15, 0, PI, 0, true); p.lineTo(0.62, -0.62); p.ellipse(0, -0.62, 0.62, 0.15, 0, 0, PI, false); p.closePath(); return p; })();
const than = (c: Ctx, b: Bai, o: string, l: string) => { bongDo(c, 0.72, 0.72); to(c, PL, giay(c, b.o[o] ?? 'trang')); kep(c, PL, () => { an(c, b, l); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-0.46, -1, 0.1, 2); c.fillStyle = 'rgba(43,29,21,.13)'; c.fillRect(0.38, -1, 0.3, 2); }); to(c, PL, null); };
const mieng = (c: Ctx, m: string | CanvasPattern = '#7d878b') => { to(c, tron(0, -0.62, 0.62, 0.15), TON); to(c, tron(0, -0.62, 0.54, 0.115), m); };
export const loThung = (c: Ctx, b: Bai, sang: number) => { for (const p of b.lo) { if (sang) { const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 0.13); g.addColorStop(0, `rgba(255,214,110,${sang})`); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(p[0] - 0.14, p[1] - 0.14, 0.28, 0.28); } to(c, tron(p[0], p[1], 0.03), sang ? '#fff2b8' : '#3a2c26', LW * 0.6); } };
const PV = hop(-0.52, -0.4, 1.04, 0.92, 0.05), nenDen: Manh = { ve(c) { to(c, hop(-0.06, -0.16, 0.12, 0.3), '#fffdf6'); to(c, tron(0, -0.24, 0.05, 0.09), '#ffb52e'); }, tu: [0.9, 0.5], den: [0, -0.7] }, banh: Manh['ve'] = (c) => { to(c, tron(0, 0, 0.19), GO); to(c, tron(0, 0, 0.07), '#fbe3a0'); };
const quaiDen = (c: Ctx) => { c.strokeStyle = INK; c.lineWidth = 0.05; c.beginPath(); c.arc(0, -0.6, 0.5, PI * 1.08, PI * 1.92); c.stroke(); c.strokeStyle = '#9aa3a8'; c.lineWidth = 0.028; c.stroke(); };
const denLon: Buoc[] = [
  { loi: 'Chọn giấy bọc quanh lon', cu: { k: 'chon', o: 'boc', loai: 'giay', tu: ['trang', 'vang', 'do', 'bien', 'xanh', 'hong', 'soc', 'vo', 'song', 'vay'] }, ve(c, b) { than(c, b, 'boc', '-'); mieng(c); } },
  { loi: 'Vẽ và tô vỏ đèn theo ý bé', cu: { k: 'to', lop: 'mat', vung: v(PL) }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); } },
  { loi: 'Bé chạm chỗ nào, người lớn đục lỗ chỗ đó', cu: { k: 'duc', vung: v(PV), it: 16 }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); if (b.lo.length < 3) { c.fillStyle = 'rgba(43,29,21,.3)'; for (const p of canh(5, 0.34, 0.15)) { c.beginPath(); c.arc(p[0], p[1] + 0.05, 0.02, 0, TAU); c.fill(); } } loThung(c, b, 0); } },
  { loi: 'Lắp bánh xe bằng lõi chỉ, đặt nến điện vào lon', cu: { k: 'dan', manh: [{ ve: banh, tu: [-0.92, 0.9], den: [-0.36, 0.78] }, { ve: banh, tu: [0.92, 0.95], den: [0.36, 0.78] }, nenDen] }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); loThung(c, b, 0); } },
  { loi: 'Quay tròn để vặn dây kẽm làm quai', cu: { k: 'quan', tam: [0, -0.7], r: 0.34, vong: 4 }, ve(c, b, k) { than(c, b, 'boc', 'mat'); mieng(c); loThung(c, b, 0); for (const x of [-0.36, 0.36]) { c.save(); c.translate(x, 0.78); banh(c, b); c.restore(); } c.globalAlpha = k; quaiDen(c); c.globalAlpha = 1; } },
  { loi: 'Tắt đèn trong nhà, bật nến điện lên nào', cu: { k: 'go', lan: 3, tai: [0, 0.1] }, ve(c, b, k) { c.fillStyle = `rgba(20,24,52,${0.62 * k})`; c.fillRect(-3, -3, 6, 6); than(c, b, 'boc', 'mat'); mieng(c, '#ffd46a'); loThung(c, b, 0.3 + k * 0.7); for (const x of [-0.36, 0.36]) { c.save(); c.translate(x, 0.78); banh(c, b); c.restore(); } quaiDen(c); } },
];
const matTrong: Manh['ve'] = (c, b) => { to(c, tron(0, 0, 0.68, 0.18), giay(c, b.o.da)); }, dui: Manh['ve'] = (c) => { day(c, [[0, -0.34], [0, 0.34]], TRE, 0.05); to(c, tron(0, -0.38, 0.085), '#e5382c'); };
const trong: Buoc[] = [
  { loi: 'Chọn giấy bọc thân trống', cu: { k: 'chon', o: 'boc', loai: 'giay', tu: MOI }, ve(c, b) { than(c, b, 'boc', '-'); mieng(c); } },
  { loi: 'Tô vẽ thân trống', cu: { k: 'to', lop: 'mat', vung: v(PL) }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); } },
  { loi: 'Chọn giấy làm mặt trống', cu: { k: 'chon', o: 'da', loai: 'giay', tu: ['trang', 'vang', 'hong', 'vo', 'bao', 'cham', 'hoa'] }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); c.save(); c.translate(0, -0.98); matTrong(c, b); c.restore(); } },
  { loi: 'Phết hồ quanh miệng lon', cu: { k: 'phet', vung: (() => { const p = tron(0, -0.62, 0.7, 0.23); p.addPath(tron(0, -0.62, 0.46, 0.08)); return v(p, true); })(), lop: 'ho', mau: HO, co: 0.12 }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); an(c, b, 'ho'); } },
  { loi: 'Úp mặt trống lên miệng lon', cu: { k: 'dan', manh: [{ ve: matTrong, tu: [0.1, 0.98], den: [0, -0.64] }] }, ve(c, b) { than(c, b, 'boc', 'mat'); mieng(c); } },
  { loi: 'Quay tròn để quấn dây chun cho căng', cu: { k: 'quan', tam: [0, -0.5], r: 0.4, vong: 5 }, ve(c, b, k) { than(c, b, 'boc', 'mat'); for (let i = 0; i < floor(k * 4) + 1; i++) { c.strokeStyle = INK; c.lineWidth = 0.04; c.beginPath(); c.ellipse(0, -0.5 + i * 0.035, 0.64, 0.15, 0, 0.05, PI - 0.05); c.stroke(); c.strokeStyle = '#c23a24'; c.lineWidth = 0.022; c.stroke(); } c.save(); c.translate(0, -0.64); matTrong(c, b); c.restore(); } },
  { loi: 'Nhìn từ trên xuống: trang trí mặt trống', cu: { k: 'to', lop: 'da', vung: v(tron(0, 0, 0.92)), net: (c) => { to(c, tron(0, 0, 0.92), null); to(c, tron(0, 0, 0.62), null); to(c, tron(0, 0, 0.3), null); to(c, da(canh(8, 0.6, 0.3)), null); } }, ve(c, b) { to(c, tron(0, 0, 0.98), TON); to(c, tron(0, 0, 0.92), giay(c, b.o.da)); an(c, b, 'da'); to(c, tron(0, 0, 0.92), null); to(c, tron(0, 0, 0.62), null); to(c, tron(0, 0, 0.3), null); to(c, da(canh(8, 0.6, 0.3)), null); } },
  { loi: 'Lấy đôi dùi trống', cu: { k: 'dan', manh: [{ ve: dui, tu: [-0.98, 0.5], den: [-0.4, -0.72], goc: 0.6 }, { ve: dui, tu: [0.98, 0.5], den: [0.4, -0.72], goc: -0.6 }] }, ve(c, b) { than(c, b, 'boc', 'mat'); c.save(); c.translate(0, -0.64); matTrong(c, b); c.restore(); } },
];

/* ---- Con quay bìa ---- */
const PC = tron(0, 0, 0.88), vongCat: XY[] = Array.from({ length: 49 }, (_, i) => [sin((i / 48) * TAU) * 0.88, -cos((i / 48) * TAU) * 0.88]);
export const mui = (c: Ctx, kieu: string) => { c.strokeStyle = INK; c.lineWidth = LW; c.beginPath(); if (kieu === 'oc') for (let i = 0; i < 4; i++) for (let j = 0; j <= 30; j++) { const u = j / 30, a = (i / 4) * TAU + u * 2.6, r = u * 0.88; if (j) c.lineTo(cos(a) * r, sin(a) * r); else c.moveTo(0, 0); } else if (kieu === 'bia') for (const r of [0.22, 0.44, 0.66]) { c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU); } else { const n = Number(kieu); for (let i = 0; i < n; i++) { const a = (i / n) * TAU - PI / 2; c.moveTo(0, 0); c.lineTo(cos(a) * 0.88, sin(a) * 0.88); } } c.stroke(); };
export const quayBia = (c: Ctx, b: Bai) => { to(c, PC, giay(c, b.o.bia)); an(c, b, 'mat'); if (b.o.mui) mui(c, b.o.mui); to(c, PC, null); };
const quay: Buoc[] = [
  { loi: 'Chọn tấm bìa', cu: { k: 'chon', o: 'bia', loai: 'giay', tu: ['trang', 'vang', 'vo', 'bao', 'hong', 'bien'] }, ve(c, b) { to(c, hop(-1, -1, 2, 2), giay(c, b.o.bia)); c.setLineDash([0.04, 0.04]); to(c, PC, null, 0.012); c.setLineDash([]); } },
  { loi: 'Cắt thành hình tròn', cu: { k: 'cat', net: [vongCat.slice(0, 17), vongCat.slice(16, 33), vongCat.slice(32)] }, ve(c, b, k) { if (k < 1) to(c, hop(-1, -1, 2, 2), giay(c, b.o.bia)); to(c, PC, giay(c, b.o.bia), k >= 1 ? LW : 0); } },
  { loi: 'Chọn kiểu chia múi', cu: { k: 'chon', o: 'mui', loai: 'hinh', tu: ['6', '8', '4', 'oc', 'bia'], ten: { 4: '4 múi', 6: '6 múi', 8: '8 múi', oc: 'Xoáy ốc', bia: 'Vòng bia' }, ve(c, x) { to(c, tron(0, 0, 0.88), '#fffaf0', 0.05); c.save(); mui(c, x); c.restore(); } }, ve: (c, b) => quayBia(c, b) },
  { loi: 'Tô mỗi múi một màu, lát quay sẽ trộn màu đấy', cu: { k: 'to', lop: 'mat', vung: v(PC), net: (c, b) => mui(c, b.o.mui), do: ['xo', 'sap', 'nuoc', 'dan', 'tay'] }, ve: (c, b) => quayBia(c, b) },
  { loi: 'Gõ nhẹ để xuyên que qua tâm', cu: { k: 'go', lan: 4, tai: [0, 0] }, ve(c, b, k) { quayBia(c, b); to(c, tron(0, 0, 0.07), GO); to(c, tron(0, 0, 0.03 + k * 0.02), TRE); } },
];

/* ---- Chong chóng ---- */
const G = 0.86, goc4: XY[] = [[-G, -G], [G, -G], [G, G], [-G, G]];
export const canhCC = (c: Ctx, b: Bai, f: (i: number) => number) => goc4.forEach((a, i) => { const z = goc4[(i + 1) % 4], m: XY = [a[0] / 2, a[1] / 2], e: XY = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2], k = f(i), tip: XY = [luot(a[0], a[0] * 0.04, k), luot(a[1], a[1] * 0.04, k)], front = da(k > 0.02 ? [[0, 0], m, e, z] : [[0, 0], a, z]); to(c, front, giay(c, b.o.mat)); kep(c, front, () => an(c, b, 've')); to(c, front, null); if (k > 0.02) to(c, da([m, e, tip]), giay(c, b.o.lung)); });
const chong: Buoc[] = [
  { loi: 'Chọn giấy cho mặt trước', cu: { k: 'chon', o: 'mat', loai: 'giay', tu: MOI }, ve(c, b) { to(c, hop(-G, -G, G * 2, G * 2, 0.01), giay(c, b.o.mat)); } },
  { loi: 'Chọn giấy cho mặt sau, khác màu mới đẹp', cu: { k: 'chon', o: 'lung', loai: 'giay', tu: [...MOI].reverse() }, ve(c, b) { to(c, hop(-G, -G, G * 2, G * 2, 0.01), giay(c, b.o.mat)); to(c, da([[G, G], [G * 0.3, G], [G, G * 0.3]]), giay(c, b.o.lung)); } },
  { loi: 'Vẽ lên mặt trước', cu: { k: 'to', lop: 've', vung: v(hop(-G, -G, G * 2, G * 2, 0.01)) }, ve(c, b) { to(c, hop(-G, -G, G * 2, G * 2, 0.01), giay(c, b.o.mat)); an(c, b, 've'); } },
  { loi: 'Cắt bốn đường chéo, chừa lại ở giữa', cu: { k: 'cat', net: goc4.map((a) => [a, [a[0] * 0.2, a[1] * 0.2]] as XY[]) }, ve(c, b, k) { to(c, hop(-G, -G, G * 2, G * 2, 0.01), giay(c, b.o.mat)); an(c, b, 've'); goc4.slice(0, floor(k * 4 + 0.01)).forEach((a) => day(c, [a, [a[0] * 0.2, a[1] * 0.2]], '#fbe3a0', 0.02, 0.008)); } },
  { loi: 'Kéo bốn góc vào giữa', cu: { k: 'gap', lan: goc4.map((a) => [a, [a[0] * 0.05, a[1] * 0.05]] as [XY, XY]) }, ve(c, b, k) { canhCC(c, b, (i) => Math.min(1, Math.max(0, k * 4 - i))); } },
  { loi: 'Gõ đinh ghim vào giữa', cu: { k: 'go', lan: 3, tai: [0, 0] }, ve(c, b, k) { canhCC(c, b, () => 1); to(c, tron(0, 0, 0.09 - k * 0.02), '#f6c343'); } },
  { loi: 'Gắn cán tre', cu: { k: 'dan', manh: [{ ve: (c) => day(c, [[0, -0.55], [0, 0.55]], TRE, 0.06), tu: [0.95, 0.3], den: [0, 0.56] }] }, ve(c, b) { canhCC(c, b, () => 1); to(c, tron(0, 0, 0.07), '#f6c343'); } },
];

/* ---- Quả cầu giấy ---- */
export const cau = (c: Ctx, b: Bai, mo: number) => { for (let i = -6; i <= 6; i++) { const a = i * (0.05 + 0.08 * mo); c.save(); c.translate(0, 0.5); c.rotate(a); const p = new Path2D(), y = -1.2 + Math.abs(i) * 0.03; p.moveTo(-0.03, 0); p.quadraticCurveTo(-0.07 - 0.03 * mo, y * 0.5, -0.05, y); p.lineTo(0.05, y); p.quadraticCurveTo(0.07 + 0.03 * mo, y * 0.5, 0.03, 0); p.closePath(); to(c, p, giay(c, i % 2 ? b.o.b : b.o.a)); c.restore(); } }, xu: Manh['ve'] = (c) => { to(c, tron(0, 0, 0.27, 0.1), '#e0b04c'); to(c, hop(-0.05, -0.03, 0.1, 0.06, 0.005), '#7a4a2c'); };
const PT = hop(-0.85, -0.7, 1.7, 1.3, 0.01), cauGiay: Buoc[] = [
  { loi: 'Chọn tờ giấy thứ nhất', cu: { k: 'chon', o: 'a', loai: 'giay', tu: MOI }, ve(c, b) { to(c, PT, giay(c, b.o.a)); } },
  { loi: 'Chọn tờ giấy thứ hai để tua xen màu', cu: { k: 'chon', o: 'b', loai: 'giay', tu: [...MOI].reverse() }, ve(c, b) { to(c, hop(-0.75, -0.6, 1.7, 1.3, 0.01), giay(c, b.o.b)); to(c, PT, giay(c, b.o.a)); } },
  { loi: 'Gập đôi hai tờ, rồi gập đôi lần nữa', cu: { k: 'gap', lan: [[[0, -0.66], [0, 0.4]], [[-0.8, 0.1], [0.7, 0.1]]] }, ve(c, b, k) { const f = Math.min(1, k * 2), g = Math.max(0, k * 2 - 1), x = luot(-0.85, 0, g); to(c, hop(x, -0.05, 0.85 - x, 0.65, 0.01), giay(c, b.o.b)); if (f < 1) { const y = luot(-0.7, 0.55, f); to(c, da([[-0.85, -0.05], [0.85, -0.05], [0.85 + (0.5 - Math.abs(f - 0.5)) * 0.1, y], [-0.85 - (0.5 - Math.abs(f - 0.5)) * 0.1, y]]), giay(c, b.o.a)); } else { to(c, hop(x, -0.05, 0.85 - x, 0.6, 0.01), giay(c, b.o.a)); if (g < 1 && g > 0) { const q = luot(-0.85, 0.85, g); to(c, da([[0, -0.05], [q, -0.08], [q, 0.6], [0, 0.55]]), giay(c, b.o.a)); } } } },
  { loi: 'Cắt thành từng tua dài', cu: { k: 'cat', net: [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((x) => [[x, 0.62], [x, -0.42]] as XY[]) }, ve(c, b, k) { for (let i = 0; i < 7; i++) { const x = -0.84 + i * 0.24, cat = floor(k * 6 + 0.01), l = i <= cat && k > 0 ? (i % 2 ? 0.02 : -0.02) : 0; c.save(); c.translate(l, 0); to(c, da([[x, -0.42], [x + 0.24, -0.42], [x + 0.24, 0.62], [x, 0.62]]), giay(c, i % 2 ? b.o.b : b.o.a), k > 0 ? LW : 0); c.restore(); } to(c, hop(-0.86, -0.64, 1.72, 0.24, 0.01), giay(c, b.o.a)); } },
  { loi: 'Lồng hai đồng xu vào gốc cho nặng', cu: { k: 'dan', manh: [{ ve: xu, tu: [-0.8, 0.86], den: [0, 0.52] }, { ve: xu, tu: [0.8, 0.86], den: [0, 0.62] }] }, ve(c, b) { cau(c, b, 0); } },
  { loi: 'Quay tròn để buộc chỉ thật chặt', cu: { k: 'quan', tam: [0, 0.36], r: 0.3, vong: 5 }, ve(c, b, k) { cau(c, b, 0.1); for (const y of [0.52, 0.62]) { c.save(); c.translate(0, y); xu(c, b); c.restore(); } nutDay(c, 0, 0.38, k); } },
  { loi: 'Vỗ cho tua xòe ra', cu: { k: 'go', lan: 5, tai: [0, -0.4], tieng: 'gio' }, ve(c, b, k) { cau(c, b, 0.1 + k * 0.9); for (const y of [0.52, 0.62]) { c.save(); c.translate(0, y); xu(c, b); c.restore(); } nutDay(c, 0, 0.38, 1); } },
];

/* ---- Thuyền giấy ---- */
const PG = hop(-0.66, -0.95, 1.32, 1.9, 0.01);
export const thuyen = (c: Ctx, b: Bai) => { const giua = da([[-0.4, 0.14], [0, -0.55], [0.4, 0.14]]), p = da([[-0.98, 0], [-0.3, 0.14], [0.3, 0.14], [0.98, 0], [0.6, 0.52], [-0.6, 0.52]]); for (const x of [giua, p]) { to(c, x, giay(c, b.o.giay)); kep(c, x, () => an(c, b, 'mat')); to(c, x, null); } day(c, [[0, -0.55], [0, 0.14]], 'rgba(43,29,21,.4)', 0.006, 0); };
const thuyenGiay: Buoc[] = [
  { loi: 'Chọn tờ giấy gấp thuyền', cu: { k: 'chon', o: 'giay', loai: 'giay', tu: ['vo', 'bao', 'do', 'vang', 'bien', 'song', 'vay', 'hoa', 'soc', 'cham', 'trang'] }, ve(c, b) { to(c, PG, giay(c, b.o.giay)); } },
  { loi: 'Tô vẽ tờ giấy, gấp xong hình sẽ nằm trên mạn thuyền', cu: { k: 'to', lop: 'mat', vung: v(PG) }, ve(c, b) { to(c, PG, giay(c, b.o.giay)); an(c, b, 'mat'); to(c, PG, null); } },
  {
    loi: 'Gấp theo mũi tên', cu: { k: 'gap', lan: [[[0, -0.9], [0, 0.7]], [[-0.62, -0.42], [0, 0.18]], [[0.62, -0.42], [0, 0.18]], [[0, 0.6], [0, -0.1]], [[0, 0.3], [0.85, 0.3]]] },
    ve(c, b, k) {
      const n = floor(k * 5 + 1e-6), f = k * 5 - n, P = () => giay(c, b.o.giay), L = '#fff6df', dan = (q: XY[]) => { const p = da(q); to(c, p, P()); kep(c, p, () => an(c, b, 'mat')); to(c, p, null); };
      if (n === 0) { dan([[-0.66, 0], [0.66, 0], [0.66, 0.95], [-0.66, 0.95]]); const y = luot(-0.95, 0.93, f); to(c, da([[-0.66, 0], [0.66, 0], [0.66, y], [-0.66, y]]), f > 0.5 ? L : P()); return; }
      const T = -0.5, B = 0.45; // sau lần gập đầu tờ giấy nằm ngang
      const tam = (s: number, g: number) => { const cx = luot(s * 0.72, 0, g), cy = luot(T, 0.22, g); if (g > 0) to(c, da([[0, T], [s * 0.72, 0.22], [cx, cy]]), g > 0.5 ? L : P()); };
      const g1 = n > 1 ? 1 : f, g2 = n > 2 ? 1 : n === 2 ? f : 0;
      if (n < 4) {
        const q: XY[] = [[0, T]]; if (g2 <= 0) q.push([0.72, T]); q.push([0.72, 0.22], [0.72, B + 0.2], [-0.72, B + 0.2], [-0.72, 0.22]); if (g1 <= 0) q.push([-0.72, T]); dan(q); tam(-1, g1); if (n >= 2) tam(1, g2);
        if (n === 3) { const y = luot(B + 0.2, -0.1, f); to(c, da([[-0.78, 0.22], [0.78, 0.22], [0.78, y], [-0.78, y]]), f > 0.5 ? P() : L); }
      } else if (k >= 1) thuyen(c, b); else { c.save(); c.scale(1, 1); const s = luot(0.55, 1, f); dan([[0, T], [0.72 * s, 0.22], [0.3 * s, 0.24], [-0.3 * s, 0.24], [-0.72 * s, 0.22]]); dan([[-0.95 * s, 0.05], [0.95 * s, 0.05], [0.6 * s, 0.55], [-0.6 * s, 0.55]]); c.restore(); }
    },
  },
  { loi: 'Chọn màu lá cờ', cu: { k: 'chon', o: 'co', loai: 'giay', tu: ['do', 'vang', 'xanh', 'hong', 'tim', 'soc', 'cham'] }, ve(c, b) { thuyen(c, b); c.save(); c.translate(0, -0.62); coThuyen(c, b); c.restore(); } },
  { loi: 'Cắm cờ, thả bạn ếch lên thuyền', cu: { k: 'dan', manh: [{ ve: (c, b) => coThuyen(c, b), tu: [0.75, -0.7], den: [0, -0.62] }, { ve: (c) => ech(c), tu: [-0.8, 0.85], den: [0.52, -0.06] }] }, ve: (c, b) => thuyen(c, b) },
];
function coThuyen(c: Ctx, b: Bai) { day(c, [[0, -0.32], [0, 0.14]], TRE, 0.03); to(c, da([[0.01, -0.32], [0.4, -0.2], [0.01, -0.06]]), giay(c, b.o.co)); }
function ech(c: Ctx) { to(c, tron(0, 0.02, 0.16, 0.12), '#7cc04f'); for (const s of [-1, 1]) { to(c, tron(s * 0.08, -0.1, 0.055), '#fffdf6'); to(c, tron(s * 0.08, -0.1, 0.022), INK, 0); } c.strokeStyle = INK; c.lineWidth = LW; c.beginPath(); c.arc(0, 0, 0.08, 0.3, PI - 0.3); c.stroke(); }

/* ---- Điện thoại ống bơ ---- */
export const lonNho = (c: Ctx, b: Bai, l: string, x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); than(c, b, l === 'l1' ? 'g1' : 'g2', l); mieng(c); c.restore(); };
const dayNoi = mem([-0.52, 0.42], [0.52, 0.42], 0.34, 24), dtDay = (c: Ctx, b: Bai, k: number) => { if (k > 0) day(c, dayNoi.slice(0, Math.max(2, Math.ceil(k * dayNoi.length))), b.o.day ?? '#c23a24', 0.026); lonNho(c, b, 'l1', -0.56, 0, 0.56); lonNho(c, b, 'l2', 0.56, 0, 0.56); };
const loa: Buoc[] = [
  { loi: 'Chọn giấy bọc ống của bé', cu: { k: 'chon', o: 'g1', loai: 'giay', tu: MOI }, ve(c, b) { than(c, b, 'g1', 'l1'); mieng(c); } },
  { loi: 'Trang trí ống của bé', cu: { k: 'to', lop: 'l1', vung: v(PL) }, ve(c, b) { than(c, b, 'g1', 'l1'); mieng(c); } },
  { loi: 'Chọn giấy bọc ống tặng bạn', cu: { k: 'chon', o: 'g2', loai: 'giay', tu: [...MOI].reverse() }, ve(c, b) { than(c, b, 'g2', 'l2'); mieng(c); } },
  { loi: 'Trang trí ống tặng bạn', cu: { k: 'to', lop: 'l2', vung: v(PL) }, ve(c, b) { than(c, b, 'g2', 'l2'); mieng(c); } },
  { loi: 'Nhờ người lớn đục lỗ dưới đáy hai ống', cu: { k: 'go', lan: 4, tai: [0, 0.1] }, ve(c, b, k) { dtDay(c, b, 0); if (k > 0) to(c, tron(-0.56, 0.34, 0.03), INK); if (k > 0.5) to(c, tron(0.56, 0.34, 0.03), INK); } },
  { loi: 'Chọn màu sợi dây', cu: { k: 'chon', o: 'day', loai: 'mau', tu: ['#c23a24', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6', '#fffdf6'] }, ve(c, b) { dtDay(c, b, 0); day(c, mem([-0.4, 0.8], [0.4, 0.8], 0.12), b.o.day, 0.03); } },
  { loi: 'Luồn dây từ ống này sang ống kia', cu: { k: 'cat', net: [dayNoi], tay: 'day' }, ve: (c, b, k) => dtDay(c, b, k) },
  { loi: 'Quay tròn để thắt nút cho chắc', cu: { k: 'quan', tam: [0.56, 0.36], r: 0.27, vong: 3 }, ve(c, b, k) { dtDay(c, b, 1); nutDay(c, 0.52, 0.4, k, b.o.day); } },
];

/* ---- Pháo đất ---- */
const dat = (c: Ctx, m: string, sau: number, r = 0.78) => { bongDo(c, 0.42, r * 1.1); to(c, tron(0, 0, r, r * (0.72 + 0.06 * (1 - sau))), m); if (sau > 0) { to(c, tron(0, -0.02, r * 0.74 * sau, r * 0.52 * sau), m, LW); c.save(); c.clip(tron(0, -0.02, r * 0.74 * sau, r * 0.52 * sau)); c.fillStyle = `rgba(43,29,21,${0.26 * sau})`; c.fillRect(-1, -1, 2, 2); c.fillStyle = 'rgba(255,240,210,.16)'; c.beginPath(); c.ellipse(0, 0.16, r * 0.6, r * 0.34, 0, 0, TAU); c.fill(); c.restore(); } c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 0.035; c.beginPath(); c.ellipse(0, 0, r * 0.88, r * 0.63, 0, PI * 1.1, PI * 1.55); c.stroke(); };
const DAY = tron(0, -0.02, 0.56, 0.39), phaoDat: Buoc[] = [
  { loi: 'Chọn đất. Mỗi vùng quê một màu đất', cu: { k: 'chon', o: 'dat', loai: 'mau', tu: ['#9a6238', '#b5552f', '#8d8478', '#c98b5a', '#6d4c36'], ten: { '#9a6238': 'Đất ruộng', '#b5552f': 'Đất đỏ', '#8d8478': 'Đất sét', '#c98b5a': 'Đất phù sa', '#6d4c36': 'Đất ao' } }, ve(c, b) { bongDo(c, 0.5, 0.8); const p = da([[-0.7, 0.42], [-0.62, -0.1], [-0.3, -0.5], [0.16, -0.58], [0.6, -0.3], [0.74, 0.2], [0.5, 0.48], [-0.3, 0.52]]); to(c, p, b.o.dat); } },
  { loi: 'Đập và nhào cho đất dẻo', cu: { k: 'go', lan: 8, tai: [0, -0.1], tieng: 'dap' }, ve(c, b, k) { bongDo(c, 0.5, 0.8); const r = (a: number) => 0.62 + (1 - k) * 0.07 * (sin(a * 3 + k * 9) + sin(a * 5 - k * 6)) + k * 0.06; to(c, da(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * TAU; return [cos(a) * r(a) * (1.05 + k * 0.1), sin(a) * r(a) * 0.8] as XY; })), b.o.dat); c.fillStyle = 'rgba(43,29,21,.2)'; for (let i = 0; i < (1 - k) * 9; i++) { c.beginPath(); c.arc(sin(i * 5) * 0.4, cos(i * 3) * 0.3, 0.035, 0, TAU); c.fill(); } } },
  { loi: 'Quay tròn để nặn thành cái chảo', cu: { k: 'quan', tam: [0, 0], r: 0.5, vong: 5 }, ve: (c, b, k) => dat(c, b.o.dat, k) },
  { loi: 'Xoa cho đáy mỏng đều, mỏng thì mới nổ to', cu: { k: 'phet', vung: v(DAY), lop: 'day', mau: 'rgba(255,236,200,.16)', tay: 'tay', co: 0.13 }, ve(c, b) { dat(c, b.o.dat, 1); an(c, b, 'day'); } },
  { loi: 'Ấn hoa văn lên lòng pháo', cu: { k: 'to', lop: 'mat', vung: v(tron(0, 0, 0.78, 0.56)), do: ['dan', 'sap', 'tay'], mau: ['#5a3a26', '#7a4a2c', '#d8a878', '#f0d2a8', '#c23a24'] }, ve(c, b) { dat(c, b.o.dat, 1); an(c, b, 'day'); an(c, b, 'mat'); } },
];

/* ---- Trâu lá ---- */
const LA: Record<string, string> = { mit: '#5fae57', vang: '#e0b03c', do: '#c9603a', chuoi: '#8fc64a' };
const la = (c: Ctx, b: Bai, xe: number) => { const p = new Path2D(); p.moveTo(0, 0.86); p.bezierCurveTo(-0.95, 0.5, -0.8, -0.6, 0, -0.95); p.bezierCurveTo(0.8, -0.6, 0.95, 0.5, 0, 0.86); to(c, p, LA[b.o.la]); c.strokeStyle = 'rgba(255,253,230,.7)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, 0.86); c.lineTo(0, -0.85); for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { c.moveTo(0, i * 0.2 + 0.1); c.lineTo(s * (0.52 - Math.abs(i) * 0.07), i * 0.2 - 0.12); } c.stroke(); day(c, [[0, 0.84], [0.04, 1.1]], '#8a6a3a', 0.035); for (let i = 0; i < 2; i++) if (xe * 2 > i) { const s = i ? 1 : -1; day(c, [[s * 0.2, -0.8], [s * 0.24, luot(-0.8, 0.1, xe * 2 - i)]], '#fbe3a0', 0.02, 0.008); } };
const dauTrau = (c: Ctx, b: Bai) => { const m = LA[b.o.la]; for (const s of [-1, 1]) { c.save(); c.translate(-0.52, -0.12); c.scale(s, 1); day(c, mem([0.1, -0.12], [0.44, -0.52], 0.2, 10), m, 0.07); c.restore(); } to(c, tron(-0.52, 0.04, 0.25, 0.32), m); }, hatDau: Manh['ve'] = (c) => { to(c, tron(0, 0, 0.055, 0.07), '#2b1d15', 0); to(c, tron(0.018, -0.025, 0.018), '#fffdf6', 0); }, chanTam: Manh['ve'] = (c) => day(c, [[0, -0.24], [0, 0.24]], TRE, 0.045);
const thanTrau = (c: Ctx, b: Bai, k = 1) => { const p = hop(-0.44, -0.32, luot(1.5, 1.16, k), luot(0.7, 0.56, k), 0.26); to(c, p, LA[b.o.la]); c.strokeStyle = TOI; c.lineWidth = 0.03; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-0.3, -0.16 + i * 0.16); c.lineTo(0.56, -0.16 + i * 0.16); } c.stroke(); };
const trauDu = (c: Ctx, b: Bai) => { thanTrau(c, b); dauTrau(c, b); day(c, mem([0.7, -0.1], [0.98, 0.28], -0.08), '#8a6a3a', 0.03); }, trau: Buoc[] = [
  { loi: 'Chọn chiếc lá', cu: { k: 'chon', o: 'la', loai: 'mau', tu: ['mit', 'vang', 'do', 'chuoi'], ten: { mit: 'Lá mít xanh', vang: 'Lá mít vàng', do: 'Lá đa đỏ', chuoi: 'Lá chuối' }, ve(c, x) { la(c, { o: { la: x }, lop: {}, lo: [], nan: [] }, 0); } }, ve: (c, b) => la(c, b, 0) },
  { loi: 'Xé hai bên sống lá để làm sừng', cu: { k: 'cat', net: [[[-0.2, -0.8], [-0.24, 0.1]], [[0.2, -0.8], [0.24, 0.1]]], tay: 'xe' }, ve: (c, b, k) => la(c, b, k) },
  { loi: 'Cuộn thân lá lại ba vòng', cu: { k: 'gap', lan: [[[0.95, 0], [0.4, 0]], [[0.9, 0.1], [0.3, 0.1]], [[0.8, -0.1], [0.2, -0.1]]] }, ve(c, b, k) { thanTrau(c, b, k); dauTrau(c, b); } },
  { loi: 'Quay tròn để buộc cuống lá', cu: { k: 'quan', tam: [0.2, -0.04], r: 0.42, vong: 3 }, ve(c, b, k) { trauDu(c, b); for (let i = 0; i < floor(k * 3 + 1); i++) day(c, [[0.14 + i * 0.05, -0.31], [0.14 + i * 0.05, 0.24]], '#fbe3a0', 0.022); } },
  { loi: 'Cắm bốn que tăm làm chân, gắn hai hạt đậu làm mắt', cu: { k: 'dan', manh: [...[-0.28, -0.02, 0.36, 0.6].map((x, i) => ({ ve: chanTam, tu: [-0.75 + i * 0.5, 0.92] as XY, den: [x, 0.44] as XY })), ...[-0.62, -0.42].map((x, i) => ({ ve: hatDau, tu: [0.5 + i * 0.3, -0.75] as XY, den: [x, 0] as XY }))] }, ve: (c, b) => trauDu(c, b) },
  { loi: 'Khoác áo, đeo hoa cho trâu theo ý bé', cu: { k: 'to', lop: 'mat', vung: (() => { const p = hop(-0.44, -0.32, 1.16, 0.56, 0.26); p.addPath(tron(-0.52, 0.04, 0.25, 0.32)); return v(p); })(), do: ['sap', 'dan', 'nuoc', 'nhu', 'tay'], mau: ['#2b2b33', ...MAU.filter((m) => m !== '#2b2b33')] }, ve(c, b) { for (const x of [-0.28, -0.02, 0.36, 0.6]) { c.save(); c.translate(x, 0.44); chanTam(c, b); c.restore(); } trauDu(c, b); an(c, b, 'mat'); for (const x of [-0.62, -0.42]) { c.save(); c.translate(x, 0); hatDau(c, b); c.restore(); } } },
];

/* ---- Mặt nạ giấy bồi ---- */
/** Lật đối xứng mà vẫn giữ chiều vẽ, để tai và mặt nhập thành một mảng. */
const xuoi = (s: number, pts: XY[]) => da(s > 0 ? pts : pts.map(([x, y]) => [-x, y] as XY).reverse());
const MATNA = tron(0, 0.08, 0.76, 0.8), NGOAI = (() => { const p = new Path2D(); p.rect(-2, -2, 4, 4); p.addPath(MATNA); return p; })();
const TAI: Record<string, (p: Path2D) => void> = {
  teu() { /* mặt tròn */ }, tho(p) { for (const s of [-1, 1]) p.addPath(tron(s * 0.34, -0.72, 0.15, 0.42)); }, ho(p) { for (const s of [-1, 1]) p.addPath(tron(s * 0.52, -0.58, 0.22)); },
  meo(p) { for (const s of [-1, 1]) p.addPath(xuoi(s, [[0.7, -0.98], [0.66, -0.2], [0.18, -0.62]])); }, trau(p) { for (const s of [-1, 1]) p.addPath(xuoi(s, [[0.5, -0.42], [1.02, -0.92], [0.96, -0.36], [0.62, -0.1]])); },
};
const TEN_NA: Record<string, string> = { teu: 'Chú Tễu', tho: 'Thỏ ngọc', ho: 'Ông hổ', meo: 'Mèo mướp', trau: 'Con trâu' };
export const PN: Record<string, Path2D> = Object.fromEntries(Object.entries(TAI).map(([k, f]) => { const p = new Path2D(MATNA); f(p); return [k, p]; }));
export const matNa = (c: Ctx, k: string) => {
  c.save(); c.clip(NGOAI, 'evenodd'); to(c, PN[k], null, 0.024); c.restore(); to(c, MATNA, null, 0.024); for (const s of [-1, 1]) to(c, tron(s * 0.3, -0.06, 0.13, 0.1), '#2b1d15'); c.strokeStyle = INK; c.lineWidth = 0.028; const cung = (x: number, y: number, r: number, a: number, z: number) => { c.beginPath(); c.arc(x, y, r, a, z); c.stroke(); };
  for (const s of [-1, 1]) cung(s * 0.3, -0.1, 0.24, PI * 1.2, PI * 1.8);
  if (k === 'teu') { to(c, tron(0, 0.18, 0.11), null, 0.028); cung(0, 0.3, 0.36, 0.2, PI - 0.2); cung(0, 0.22, 0.52, 0.42, PI - 0.42); for (const s of [-1, 1]) to(c, tron(s * 0.48, 0.24, 0.14), null, 0.022); to(c, tron(0, -0.56, 0.13), null, 0.028); }
  else { to(c, da([[-0.1, 0.18], [0.1, 0.18], [0, 0.3]]), null, 0.028); cung(-0.12, 0.34, 0.13, 0, PI); cung(0.12, 0.34, 0.13, 0, PI); if (k === 'trau') { to(c, tron(0, 0.38, 0.44, 0.27), null, 0.028); for (const s of [-1, 1]) to(c, tron(s * 0.16, 0.26, 0.04, 0.06), null, 0.022); } else for (const s of [-1, 1]) for (const y of [0.24, 0.34, 0.44]) { c.beginPath(); c.moveTo(s * 0.34, y); c.lineTo(s * 0.68, y + (y - 0.34) * 0.7); c.stroke(); } if (k === 'ho') for (const x of [-0.16, 0, 0.16]) { c.beginPath(); c.moveTo(x, -0.62); c.lineTo(x * 0.6, -0.4); c.stroke(); } if (k === 'tho') to(c, hop(-0.08, 0.46, 0.16, 0.14, 0.02), null, 0.022); }
};
const soiDay: Manh['ve'] = (c) => day(c, mem([-0.24, -0.1], [0.24, 0.12], 0.14), '#c23a24', 0.035);
const khuon = (b: Bai) => v(PN[b.o.na]), na: Buoc[] = [
  { loi: 'Chọn khuôn mặt nạ', cu: { k: 'chon', o: 'na', loai: 'hinh', tu: Object.keys(PN), ten: TEN_NA, ve(c, x) { c.scale(0.94, 0.94); to(c, PN[x], '#d8b98a', 0.03); matNa(c, x); } }, ve(c, b) { bongDo(c, 0.98, 0.7); to(c, PN[b.o.na], '#c99b62'); c.globalAlpha = 0.35; matNa(c, b.o.na); c.globalAlpha = 1; } },
  { loi: 'Phết hồ lên khuôn', cu: { k: 'phet', vung: khuon, lop: 'ho', mau: HO, co: 0.2 }, ve(c, b) { to(c, PN[b.o.na], '#c99b62'); an(c, b, 'ho'); to(c, PN[b.o.na], null); } },
  { loi: 'Xé giấy vụn, chạm để dán kín khuôn', cu: { k: 'xe', lop: 'g1', vung: khuon, giay: ['bao', 'vo', 'trang'] }, ve(c, b) { to(c, PN[b.o.na], '#c99b62'); an(c, b, 'ho'); an(c, b, 'g1'); to(c, PN[b.o.na], null); } },
  { loi: 'Dán thêm một lớp giấy đẹp', cu: { k: 'xe', lop: 'g2', vung: khuon, giay: ['trang', 'vang', 'hong', 'do', 'xanh', 'cham', 'hoa', 'vay', 'tim'] }, ve(c, b) { to(c, PN[b.o.na], '#fff6df'); an(c, b, 'g1'); an(c, b, 'g2'); to(c, PN[b.o.na], null); } },
  { loi: 'Quạt cho mau khô', cu: { k: 'go', lan: 5, tai: [0, 0], tieng: 'gio' }, ve(c, b) { to(c, PN[b.o.na], '#fff6df'); an(c, b, 'g2'); to(c, PN[b.o.na], null); } },
  { loi: 'Vẽ mặt theo ý bé: vui, dữ hay ngộ nghĩnh', cu: { k: 'to', lop: 'mat', vung: khuon, net: (c, b) => matNa(c, b.o.na) }, ve(c, b) { veNa(c, b); } },
  { loi: 'Buộc hai sợi dây đeo', cu: { k: 'dan', manh: [{ ve: soiDay, tu: [-0.7, 0.98], den: [-0.92, 0.1] }, { ve: soiDay, tu: [0.7, 0.98], den: [0.92, 0.1], goc: 2.4 }] }, ve(c, b) { veNa(c, b); } },
];
export function veNa(c: Ctx, b: Bai) { const p = PN[b.o.na]; to(c, p, '#fff6df'); kep(c, p, () => { an(c, b, 'g2'); an(c, b, 'mat'); }); matNa(c, b.o.na); }

/* ---- Tranh Đông Hồ ---- */
interface Tranh { ten: string; khoi: [string, Path2D][]; net(c: Ctx): void }
const gop = (...ps: Path2D[]) => { const p = new Path2D(); for (const x of ps) p.addPath(x); return p; };
const cung = (f: (p: Path2D) => void) => { const p = new Path2D(); f(p); return p; };
const LON = cung((p) => { p.moveTo(-0.78, 0.06); p.quadraticCurveTo(-0.7, -0.22, -0.46, -0.28); p.quadraticCurveTo(0.1, -0.56, 0.62, -0.3); p.quadraticCurveTo(0.86, -0.05, 0.66, 0.28); p.lineTo(0.6, 0.56); p.lineTo(0.42, 0.56); p.lineTo(0.38, 0.36); p.quadraticCurveTo(0, 0.46, -0.2, 0.36); p.lineTo(-0.24, 0.56); p.lineTo(-0.42, 0.56); p.lineTo(-0.46, 0.3); p.quadraticCurveTo(-0.7, 0.3, -0.78, 0.06); p.closePath(); });
const GA = cung((p) => { p.moveTo(-0.34, -0.5); p.quadraticCurveTo(-0.1, -0.5, -0.06, -0.2); p.quadraticCurveTo(0.2, 0, 0.5, -0.14); p.quadraticCurveTo(0.5, 0.4, 0, 0.44); p.quadraticCurveTo(-0.44, 0.4, -0.46, -0.1); p.quadraticCurveTo(-0.6, -0.4, -0.34, -0.5); p.closePath(); }), duoiGa = cung((p) => { p.moveTo(0.3, -0.1); p.quadraticCurveTo(0.4, -0.8, 0.86, -0.72); p.quadraticCurveTo(0.7, -0.5, 0.92, -0.3); p.quadraticCurveTo(0.7, -0.3, 0.82, 0); p.quadraticCurveTo(0.6, 0.1, 0.4, 0.1); p.closePath(); });
const CA = cung((p) => { p.moveTo(-0.62, 0.36); p.quadraticCurveTo(-0.5, -0.24, 0.06, -0.2); p.quadraticCurveTo(0.34, -0.14, 0.44, 0.1); p.lineTo(0.84, -0.1); p.lineTo(0.7, 0.26); p.lineTo(0.88, 0.56); p.lineTo(0.46, 0.36); p.quadraticCurveTo(0, 0.74, -0.62, 0.36); p.closePath(); });
const coLa = gop(...[-0.8, -0.56, 0.06, 0.8].map((x) => da([[x - 0.12, 0.84], [x - 0.02, 0.6], [x + 0.03, 0.72], [x + 0.12, 0.58], [x + 0.14, 0.84]])));
const nhanh = (c: Ctx, f: () => void) => { c.strokeStyle = INK; c.lineWidth = 0.022; c.beginPath(); f(); c.stroke(); };
export const TRANH: Record<string, Tranh> = {
  lon: { ten: 'Lợn âm dương', khoi: [['Mình lợn', LON], ['Xoáy âm dương và tai', gop(tron(0.3, 0, 0.19), tron(-0.12, 0.04, 0.16), da([[-0.5, -0.28], [-0.62, -0.5], [-0.32, -0.4]]))], ['Cỏ và mặt trời', gop(coLa, tron(0.66, -0.7, 0.16))]], net(c) { to(c, LON, null, 0.026); for (const [x, y, r] of [[0.3, 0, 0.19], [-0.12, 0.04, 0.16]]) { to(c, tron(x, y, r), null, 0.022); nhanh(c, () => { c.moveTo(x, y - r); c.bezierCurveTo(x + r, y - r * 0.5, x - r, y + r * 0.5, x, y + r); }); } to(c, da([[-0.5, -0.28], [-0.62, -0.5], [-0.32, -0.4]]), null, 0.022); to(c, tron(-0.6, -0.06, 0.035), INK, 0); nhanh(c, () => { c.moveTo(0.74, -0.06); c.quadraticCurveTo(0.96, -0.2, 0.88, -0.34); c.moveTo(-0.78, 0.08); c.lineTo(-0.7, 0.12); }); to(c, coLa, null, 0.022); to(c, tron(0.66, -0.7, 0.16), null, 0.022); } },
  ga: { ten: 'Gà gáy sáng', khoi: [['Mình gà', GA], ['Đuôi và cánh', gop(duoiGa, tron(0.06, 0.12, 0.24, 0.15))], ['Mào, hoa và cỏ', gop(cung((p) => { p.moveTo(-0.46, -0.5); p.lineTo(-0.48, -0.72); p.lineTo(-0.36, -0.6); p.lineTo(-0.28, -0.78); p.lineTo(-0.2, -0.58); p.lineTo(-0.1, -0.64); p.lineTo(-0.16, -0.44); p.closePath(); }), tron(-0.44, -0.2, 0.06, 0.1), coLa)]], net(c) { to(c, GA, null, 0.026); to(c, duoiGa, null, 0.024); to(c, tron(0.06, 0.12, 0.24, 0.15), null, 0.022); to(c, da([[-0.48, -0.36], [-0.68, -0.28], [-0.48, -0.24]]), '#f6c343', 0.022); to(c, tron(-0.34, -0.36, 0.035), INK, 0); nhanh(c, () => { c.moveTo(-0.46, -0.5); c.lineTo(-0.48, -0.72); c.lineTo(-0.36, -0.6); c.lineTo(-0.28, -0.78); c.lineTo(-0.2, -0.58); c.lineTo(-0.1, -0.64); c.lineTo(-0.16, -0.44); for (const x of [-0.1, 0.14]) { c.moveTo(x, 0.42); c.lineTo(x, 0.76); c.moveTo(x - 0.1, 0.8); c.lineTo(x, 0.74); c.lineTo(x + 0.1, 0.8); } c.moveTo(0.36, -0.1); c.quadraticCurveTo(0.5, -0.5, 0.78, -0.6); c.moveTo(0.42, -0.04); c.quadraticCurveTo(0.6, -0.26, 0.84, -0.28); }); to(c, tron(-0.44, -0.2, 0.06, 0.1), null, 0.022); to(c, coLa, null, 0.022); } },
  ca: { ten: 'Cá chép trông trăng', khoi: [['Mình cá', CA], ['Vây và rong', gop(cung((p) => { p.moveTo(-0.2, -0.2); p.quadraticCurveTo(0, -0.5, 0.26, -0.14); p.closePath(); }), da([[-0.1, 0.56], [0.06, 0.84], [0.16, 0.52]]), ...[-0.86, 0.68].map((x) => da([[x, 0.88], [x - 0.08, 0.5], [x + 0.05, 0.62], [x + 0.12, 0.44], [x + 0.14, 0.88]])))], ['Mặt trăng', tron(-0.44, -0.62, 0.24)]], net(c) { to(c, CA, null, 0.026); to(c, tron(-0.44, -0.62, 0.24), null, 0.024); to(c, tron(-0.42, 0.2, 0.045), null, 0.022); to(c, tron(-0.42, 0.2, 0.018), INK, 0); nhanh(c, () => { c.moveTo(-0.24, -0.08); c.quadraticCurveTo(-0.14, 0.2, -0.26, 0.48); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -0.08 + i * 0.13, y = 0 + j * 0.15 + (i % 2) * 0.07; c.moveTo(x + 0.06, y - 0.06); c.arc(x, y, 0.08, -0.8, 0.8); } c.moveTo(-0.2, -0.2); c.quadraticCurveTo(0, -0.5, 0.26, -0.14); c.moveTo(-0.1, 0.56); c.lineTo(0.06, 0.84); c.lineTo(0.16, 0.52); for (let i = 0; i < 4; i++) { c.moveTo(-0.9 + i * 0.5, 0.94); c.quadraticCurveTo(-0.78 + i * 0.5, 0.86, -0.66 + i * 0.5, 0.94); } c.moveTo(0.5, 0.1); c.lineTo(0.72, 0.02); c.moveTo(0.5, 0.3); c.lineTo(0.74, 0.42); }); } },
};
const TO = hop(-0.94, -0.98, 1.88, 1.96, 0.01), MAUDH = ['#d8432e', '#f0b52f', '#3f8f5a', '#2f7f9a', '#e88a9a', '#8a5a34'];
export const veTranh = (c: Ctx, b: Bai, net = 1) => { to(c, TO, '#f7ecd2'); kep(c, TO, () => { an(c, b, 'diep'); for (const l of ['in0', 'in1', 'in2']) an(c, b, l); if (net > 0) { c.globalAlpha = net; TRANH[b.o.tranh].net(c); c.globalAlpha = 1; } an(c, b, 'mat'); }); to(c, TO, null); };
const khoi = (i: number): Buoc[] => [
  { loi: ['Chọn màu in lên mình con vật', 'Chọn màu cho ván thứ hai', 'Chọn màu cho ván thứ ba'][i], cu: { k: 'chon', o: `m${i}`, loai: 'mau', tu: [...MAUDH.slice(i), ...MAUDH.slice(0, i)], ten: { '#d8432e': 'Đỏ sỏi son', '#f0b52f': 'Vàng hoa hòe', '#3f8f5a': 'Xanh lá', '#2f7f9a': 'Xanh chàm', '#e88a9a': 'Hồng cánh sen', '#8a5a34': 'Nâu đất' } }, ve(c, b) { veTranh(c, b, 0.18); to(c, TRANH[b.o.tranh].khoi[i][1], b.o[`m${i}`], 0); c.globalAlpha = 0.25; TRANH[b.o.tranh].net(c); c.globalAlpha = 1; } },
  { loi: 'Xoa đều tay để màu ăn vào giấy', cu: { k: 'phet', vung: (b) => v(TRANH[b.o.tranh].khoi[i][1]), lop: `in${i}`, mau: (b) => b.o[`m${i}`], tay: 'tay', co: 0.24 }, ve(c, b) { veTranh(c, b, 0.18); } },
];
const tranh: Buoc[] = [
  { loi: 'Chọn bức tranh', cu: { k: 'chon', o: 'tranh', loai: 'hinh', tu: Object.keys(TRANH), ten: Object.fromEntries(Object.entries(TRANH).map(([k, x]) => [k, x.ten])), ve(c, x) { c.fillStyle = '#f7ecd2'; c.fillRect(-2, -2, 4, 4); c.lineWidth = 0.03; TRANH[x].net(c); } }, ve(c, b) { to(c, TO, '#c99b62'); TRANH[b.o.tranh].net(c); } },
  { loi: 'Quét bột điệp cho giấy óng ánh', cu: { k: 'phet', vung: v(TO), lop: 'diep', mau: 'rgba(255,250,232,.75)', co: 0.26 }, ve(c, b) { to(c, TO, '#efdcb4'); an(c, b, 'diep'); c.fillStyle = 'rgba(255,255,255,.7)'; if (b.lop.diep) for (let i = 0; i < 26; i++) c.fillRect(sin(i * 9) * 0.86, cos(i * 5) * 0.9, 0.012, 0.012); to(c, TO, null); } },
  ...khoi(0), ...khoi(1), ...khoi(2),
  { loi: 'Ván nét đen in sau cùng. Xoa khắp mặt giấy', cu: { k: 'phet', vung: v(TO), lop: 'muc', mau: 'rgba(0,0,0,.001)', tay: 'tay', co: 0.26 }, ve(c, b, k) { veTranh(c, b, 0.18 + k * 0.82); } },
  { loi: 'Bé tô thêm và ký tên', cu: { k: 'to', lop: 'mat', vung: v(TO), net: (c, b) => TRANH[b.o.tranh].net(c), do: ['sap', 'xo', 'dan', 'nhu', 'nuoc', 'tay'] }, ve(c, b) { veTranh(c, b, 1); } },
];

/* ---- Tò he ---- */
const N = (ax: number, ay: number, bx: number, by: number, r: number, mau: string): Net => ({ a: [ax, ay], b: [bx, by], r, mau });
export const DANG_HE: Record<string, { ten: string; net: Net[] }> = {
  'tu-do': { ten: 'Tự nghĩ ra', net: [] },
  ga: { ten: 'Gà trống', net: [N(-0.1, 0.1, 0.24, 0.12, 0.24, '#f6c343'), N(-0.22, -0.08, -0.32, -0.34, 0.14, '#f6c343'), N(-0.36, -0.46, -0.36, -0.46, 0.14, '#f6c343'), N(-0.42, -0.64, -0.26, -0.62, 0.06, '#e5382c'), N(-0.52, -0.44, -0.62, -0.42, 0.045, '#f0803c'), N(0.42, 0, 0.72, -0.36, 0.08, '#2f9e6a'), N(0.44, 0.08, 0.8, -0.16, 0.08, '#e5382c'), N(0.44, 0.16, 0.8, 0.06, 0.07, '#2f6fd0'), N(0, 0.36, 0, 0.56, 0.04, '#f0803c'), N(0.2, 0.36, 0.2, 0.56, 0.04, '#f0803c')] },
  hoa: { ten: 'Bông hoa', net: [...Array.from({ length: 6 }, (_, i) => N(cos((i / 6) * TAU) * 0.28, sin((i / 6) * TAU) * 0.28 - 0.2, cos((i / 6) * TAU) * 0.46, sin((i / 6) * TAU) * 0.46 - 0.2, 0.16, '#e86aa6')), N(0, -0.2, 0, -0.2, 0.19, '#f6c343'), N(0.12, 0.6, 0.42, 0.44, 0.08, '#2f9e6a'), N(-0.12, 0.66, -0.42, 0.5, 0.08, '#2f9e6a')] },
  trau: { ten: 'Con trâu', net: [N(-0.16, 0.06, 0.4, 0.06, 0.28, '#7a7f8a'), N(-0.5, -0.06, -0.58, 0.08, 0.17, '#7a7f8a'), N(-0.56, -0.24, -0.86, -0.46, 0.055, '#fffdf6'), N(-0.42, -0.26, -0.24, -0.54, 0.055, '#fffdf6'), ...[-0.26, -0.02, 0.3, 0.5].map((x) => N(x, 0.34, x, 0.52, 0.075, '#5a5f6a')), N(0.68, 0, 0.82, 0.24, 0.035, '#5a5f6a')] },
  rong: { ten: 'Con rồng', net: [N(-0.62, -0.38, -0.44, -0.4, 0.17, '#2f9e6a'), N(-0.36, -0.28, -0.2, 0.06, 0.13, '#2f9e6a'), N(-0.16, 0.14, 0.14, 0.18, 0.13, '#2f9e6a'), N(0.22, 0.1, 0.34, -0.2, 0.12, '#2f9e6a'), N(0.42, -0.28, 0.66, -0.24, 0.1, '#2f9e6a'), N(0.74, -0.16, 0.84, 0.06, 0.06, '#2f9e6a'), N(-0.5, -0.56, -0.36, -0.76, 0.045, '#f6c343'), N(-0.66, -0.54, -0.72, -0.76, 0.045, '#f6c343'), N(-0.24, 0.28, -0.3, 0.46, 0.045, '#f6c343'), N(0.3, 0.26, 0.36, 0.44, 0.045, '#f6c343'), N(-0.82, -0.34, -0.96, -0.3, 0.05, '#e5382c')] },
};
const que = (c: Ctx) => day(c, [[0, 0.2], [0, 1.1]], TRE, 0.05), bot = ['#f6c343', '#e5382c', '#2f9e6a', '#2f6fd0', '#e86aa6', '#fffdf6', '#2b2b33', '#7a7f8a', '#f0803c', '#7a55c0'];
const toHe: Buoc[] = [
  { loi: 'Quay tròn để nhào bột gạo cho dẻo', cu: { k: 'quan', tam: [0, 0], r: 0.52, vong: 4 }, ve(c, _b, k, t) { bot.slice(0, 5).forEach((m, i) => { const a = (i / 5) * TAU + t * 0.2, r = 0.46; cucBot(c, N(cos(a) * r, sin(a) * r * 0.8, cos(a) * r + 0.1 * (1 - k), sin(a) * r * 0.8, 0.16 + 0.03 * sin(k * 20 + i), m)); }); } },
  { loi: 'Chọn dáng để nặn theo, hoặc tự nghĩ ra', cu: { k: 'chon', o: 'dang', loai: 'hinh', tu: ['ga', 'hoa', 'trau', 'rong', 'tu-do'], ten: Object.fromEntries(Object.entries(DANG_HE).map(([k, x]) => [k, x.ten])), ve(c, x) { c.fillStyle = '#fbe3a0'; c.fillRect(-2, -2, 4, 4); if (x === 'tu-do') dongDau(c, 'cuoi', 0, 0, 0.7, 0, '#f6c343'); else for (const n of DANG_HE[x].net) cucBot(c, n); } }, ve(c, b) { que(c); for (const n of DANG_HE[b.o.dang].net) cucBot(c, n); } },
  { loi: 'Chọn bột, chạm là cục tròn, vuốt là kéo dài', cu: { k: 'nan', mau: bot }, ve(c, b) { que(c); c.globalAlpha = 0.2; for (const n of DANG_HE[b.o.dang].net) cucBot(c, n); c.globalAlpha = 1; for (const n of b.nan) cucBot(c, n); } },
];

/** Vẽ món đồ đã xong, dùng cho ảnh bìa và cảnh 3D. */
export function thanhPham(id: string, c: Ctx, b: Bai) { const s = MON[id].buoc.at(-1)!; s.ve(c, b, 1, 0); if (s.cu.k === 'dan') for (const g of s.cu.manh) { c.save(); c.translate(...g.den); c.rotate(g.goc ?? 0); g.ve(c, b); c.restore(); } }

export const MON: Record<string, MonThuCong> = {
  'dieu-giay': { id: 'dieu-giay', xong: 'Diều của bé bay rồi kìa!', dong: 'Giật dây cho diều lượn', buoc: dieu },
  'den-ong-sao': { id: 'den-ong-sao', xong: 'Đèn của bé sáng nhất xóm!', dong: 'Xoay đèn', buoc: sao },
  'den-lon': { id: 'den-lon', xong: 'Hoa nắng nở khắp sân!', dong: 'Đẩy đèn lăn', buoc: denLon },
  'trong-lon': { id: 'trong-lon', xong: 'Cả xóm nghe trống của bé!', dong: 'Đánh trống', buoc: trong },
  'con-quay-bia': { id: 'con-quay-bia', xong: 'Quay nhanh thì các màu trộn vào nhau!', dong: 'Búng cho quay', buoc: quay },
  'chong-chong': { id: 'chong-chong', xong: 'Chong chóng đón gió đồng!', dong: 'Chạy lấy gió', buoc: chong },
  'qua-cau-giay': { id: 'qua-cau-giay', xong: 'Đá cầu thôi!', dong: 'Tâng cầu', buoc: cauGiay },
  'thuyen-giay': { id: 'thuyen-giay', xong: 'Thuyền ra khơi rồi!', dong: 'Thổi cho thuyền chạy', buoc: thuyenGiay },
  'dien-thoai-ong-bo': { id: 'dien-thoai-ong-bo', xong: 'A lô, bạn ơi có nghe không?', dong: 'Nói vào ống', buoc: loa },
  'phao-dat': { id: 'phao-dat', xong: 'Ném úp xuống sân nào!', dong: 'Ném pháo đất', buoc: phaoDat },
  'trau-la': { id: 'trau-la', xong: 'Trâu của bé ra đồng!', dong: 'Họ họ, đi nào', buoc: trau },
  'mat-na': { id: 'mat-na', xong: 'Đeo mặt nạ đi rước đèn!', dong: 'Làm trò', buoc: na },
  'tranh-dong-ho': { id: 'tranh-dong-ho', xong: 'Tranh của bé treo giữa nhà!', dong: 'Mời cả nhà xem', buoc: tranh },
  'to-he': { id: 'to-he', xong: 'Tò he của bé đẹp quá!', dong: 'Xoay một vòng', buoc: toHe },
};
