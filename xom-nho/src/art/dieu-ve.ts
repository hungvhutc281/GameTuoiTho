// Con diều sáo do người chơi tự làm: màu vải, hình vẽ, số sáo, màu sáo. Tệp này vẽ tấm vải (dán lên diều 3D ở nguoi/dieu-3d.ts)
// và vẽ cả con diều bằng nét phẳng cho máy không có 3D. Toạ độ tính theo nửa sải cánh: x từ mũi trái -1 tới mũi phải 1, y lên trên là dương.
import type { Ctx } from './figures.ts';
import { baoCoNguoi, khiCoNguoi } from './nguoi-that.ts';

const { sin, cos, PI, min, max, abs, floor, hypot } = Math, TAU = PI * 2;
export const CON_GIAP = ['chuot', 'trau', 'ho', 'meo', 'rong', 'ran', 'ngua', 'de', 'khi', 'ga', 'cho', 'lon'] as const;
export const HOA_VAN = ['sao', 'mattroi', 'trang', 'sen', 'mai', 'may', 'tim'] as const;
export type TenVe = (typeof CON_GIAP)[number] | (typeof HOA_VAN)[number];
export const TEN_VE: Record<TenVe, string> = { chuot: 'Chuột', trau: 'Trâu', ho: 'Hổ', meo: 'Mèo', rong: 'Rồng', ran: 'Rắn', ngua: 'Ngựa', de: 'Dê', khi: 'Khỉ', ga: 'Gà', cho: 'Chó', lon: 'Lợn', sao: 'Ngôi sao', mattroi: 'Mặt trời', trang: 'Trăng', sen: 'Hoa sen', mai: 'Hoa mai', may: 'Mây', tim: 'Trái tim' };
export const laGiap = (h: TenVe) => (CON_GIAP as readonly string[]).includes(h);
/** Một hình vẽ trên vải. `x` luôn từ -1 tới 0: ở giữa thân thì là 0, trên cánh thì tự có thêm hình soi gương ở cánh kia. */
export interface HinhVe { h: TenVe; x: number; y: number; /** Bề ngang, tính theo nửa sải cánh. */ to: number; mau?: string; xoay?: number }
/** Kiểu ghép vải ở thân diều. Không có `kieu` thì thân một màu, mũi cánh màu khác. `mot`: cả con diều đúng một màu. */
export const KIEU_VAI = [['hai', 'Hai màu'], ['mot', 'Một màu'], ['caro', 'So le'], ['doc', 'Sọc dọc'], ['tia', 'Tia nắng'], ['vay', 'Vảy cá'], ['song', 'Sóng nước']] as const;
export type KieuVai = (typeof KIEU_VAI)[number][0];
/** `mau2`: màu xen với màu vải khi ghép so le, sọc, tia, vảy, sóng. */
export interface MauDieu { nen: string; mui: string; hinh: HinhVe[]; so: number; ong: string; kieu?: KieuVai; mau2?: string }
export const coXen = (d: MauDieu) => !!d.kieu && d.kieu !== 'hai' && d.kieu !== 'mot';

export const MAU_VAI: [string, string][] = [['#d4de68', 'Mạ non'], ['#e2402c', 'Đỏ'], ['#f7bd2e', 'Vàng'], ['#f0822a', 'Cam'], ['#f394b6', 'Hồng'], ['#8a5cb6', 'Tím'], ['#2d69bd', 'Xanh lam'], ['#4db4dc', 'Da trời'], ['#2f9959', 'Lá cây'], ['#fff5df', 'Trắng ngà']];
/** Thân ống và miệng ống. */
export const MAU_ONG: [string, string, string][] = [['#b8823f', '#7d3519', 'Tre vàng'], ['#7a3b1c', '#d9a441', 'Cánh gián'], ['#c2301f', '#f0b93a', 'Đỏ son'], ['#2b2320', '#c9912f', 'Đen then'], ['#3f8a4c', '#e9d9a0', 'Tre xanh'], ['#d9a42c', '#8c2f1a', 'Vàng thếp']];
/** Số sáo gắn được trên một con diều. */
export const SO_SAO = [1, 3, 5, 7, 9] as const;
export const miengOng = (ong: string) => MAU_ONG.find((m) => m[0] === ong)?.[1] ?? '#7d3519';

/* ---- Dáng diều, đo từ ảnh con diều thật bằng cong-cu/dieu/vai.py ---- */
/** Viền trên, viền dưới của cánh từ sống diều ra mũi cánh. */
export const TREN = [0.218, 0.222, 0.216, 0.204, 0.189, 0.173, 0.156, 0.137, 0.115, 0.09, 0.063, 0.035, 0.009], DUOI = [-0.158, -0.166, -0.168, -0.17, -0.172, -0.171, -0.164, -0.148, -0.125, -0.096, -0.067, -0.039, -0.009];
export const LA_TREN = [0.009, 0.015, 0.026, 0.034, 0.041, 0.046, 0.049, 0.041, 0.008], LA_DUOI = [-0.007, -0.027, -0.045, -0.058, -0.063, -0.06, -0.049, -0.031, -0.011];
/** Gốc lá lái, hướng và độ dài của nó. */
export const GOC = [0.192, -0.317] as const, HX = 0.95, HY = -0.311, DAI = 0.346;
/** Chồng sáo, từ ống to nhất lên ống bé nhất: tâm cao bao nhiêu, dài, bán kính. */
export const SAO: [number, number, number][] = [[0.282, 0.36, 0.0205], [0.337, 0.25, 0.0155], [0.383, 0.18, 0.0125], [0.42, 0.125, 0.0105], [0.45, 0.085, 0.0085], [0.476, 0.058, 0.0068], [0.497, 0.038, 0.0054], [0.514, 0.028, 0.0043], [0.528, 0.019, 0.0034]];
/** Đường cong mượt đi qua các số đo, `u` từ 0 tới 1. */
export const cong = (a: readonly number[], u: number) => { const x = min(0.99999, max(0, u)) * (a.length - 1), i = floor(x), f = x - i, p = a[max(0, i - 1)], q = a[i], r = a[i + 1], s = a[min(a.length - 1, i + 2)]; return q + 0.5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p))); };

/* ---- Tấm vải ---- */
/** Tờ vải: phần trên là hai cánh trải phẳng, góc dưới bên trái là lá lái. Mỗi nửa sải cánh `PX` điểm ảnh. */
const PX = 640; export const VAI_W = PX * 2, VAI_H = 352; const DINH = 0.236, LA_Y = 276;
/** Điểm trên cánh, điểm trên lá lái nằm đâu trong tờ vải, tính từ 0 tới 1. */
export const uvCanh = (x: number, y: number): [number, number] => [((x + 1) * PX) / VAI_W, ((DINH - y) * PX) / VAI_H], uvLa = (x: number, y: number): [number, number] => [(4 + x * PX) / VAI_W, (LA_Y + (0.052 - y) * PX) / VAI_H];

const MUC = '#2a0f0c', KEM = '#fff4d8', BAN_GIAP = 1;
const so = (m: string) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
/** Pha màu `a` với `b`, `k` là phần của `b`. */
export const pha = (a: string, b: string, k: number) => { const p = so(a), q = so(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
const xa = (a: string, b: string) => { const p = so(a), q = so(b); return hypot(...p.map((v, i) => v - q[i])); };
/** Dải viền giữa thân và mũi cánh: tự chọn màu tương phản với cả hai. */
const mauDai = (d: MauDieu) => ['#fff5df', '#2d69bd', '#f7bd2e', '#8c1f18'].reduce((a, b) => (min(xa(b, d.nen), xa(b, d.mui)) > min(xa(a, d.nen), xa(a, d.mui)) ? b : a));

let to12: HTMLImageElement | null = null, dangTai = false;
/** Tờ hình 12 con giáp. Tải xong thì báo mọi tranh tĩnh vẽ lại. */
export function giapSan(): HTMLImageElement | null { if (to12) return to12; if (!dangTai) { dangTai = true; const a = new Image(); a.onload = () => { to12 = a; baoCoNguoi(); }; a.onerror = () => { dangTai = false; }; a.src = `./vat/giap.webp?v=${BAN_GIAP}`; } return null; }

const canhSao = (c: Ctx, n: number, r: number, r2: number, a0 = -PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + (i * PI) / n, q = i & 1 ? r2 : r; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); };
/** Vẽ một hình cỡ 1 x 1 quanh gốc toạ độ. Hoa văn nhận màu tùy chọn, con giáp thì có màu sẵn. */
export function veHinh(c: Ctx, h: TenVe, mau = '#f7bd2e') {
  if (laGiap(h)) { const a = giapSan(), i = CON_GIAP.indexOf(h as never); if (a) { const o = a.naturalWidth / 4; c.drawImage(a, (i % 4) * o, floor(i / 4) * o, o, o, -0.5, -0.5, 1, 1); } return; }
  const sang = pha(mau, '#ffffff', 0.42), toi = pha(mau, '#3a0d08', 0.34); c.lineJoin = c.lineCap = 'round';
  /** Tô một mảng có viền mực, ngoài cùng là viền kem. */
  const mang = (ve: () => void, m: string, kem = true) => { if (kem) { ve(); c.strokeStyle = KEM; c.lineWidth = 0.085; c.stroke(); } ve(); c.strokeStyle = MUC; c.lineWidth = 0.042; c.stroke(); c.fillStyle = m; c.fill(); }, tron = (x: number, y: number, r: number) => () => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  if (h === 'sao') { mang(() => canhSao(c, 5, 0.46, 0.19), mau); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * TAU) / 5, b = a + PI / 5; c.fillStyle = sang; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * 0.45, sin(a) * 0.45); c.lineTo(cos(a - PI / 5) * 0.185, sin(a - PI / 5) * 0.185); c.closePath(); c.fill(); c.fillStyle = toi; c.globalAlpha *= 0.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * 0.45, sin(a) * 0.45); c.lineTo(cos(b) * 0.185, sin(b) * 0.185); c.closePath(); c.fill(); c.globalAlpha /= 0.4; } }
  else if (h === 'mattroi') { mang(() => canhSao(c, 14, 0.47, 0.33), mau); mang(tron(0, 0, 0.27), sang, false); c.strokeStyle = toi; c.lineWidth = 0.03; c.beginPath(); for (let i = 0; i < 44; i++) { const a = i * 0.36, r = 0.012 * i ** 0.78; c.lineTo(cos(a) * r, sin(a) * r); } c.stroke(); }
  else if (h === 'trang') { const ve = () => { c.beginPath(); c.arc(-0.02, 0, 0.44, 0.62, TAU - 0.62); c.arc(0.13, 0, 0.325, TAU - 0.88, 0.88, true); c.closePath(); }; mang(ve, mau); c.save(); ve(); c.clip(); c.fillStyle = sang; c.beginPath(); c.arc(-0.08, -0.07, 0.42, 0, TAU); c.arc(0.02, 0.02, 0.4, 0, TAU, true); c.fill(); c.restore(); c.save(); c.translate(0.2, -0.02); c.scale(0.4, 0.4); c.rotate(0.15); mang(() => canhSao(c, 5, 0.46, 0.19), sang); c.restore(); }
  else if (h === 'tim') { const ve = () => { c.beginPath(); c.moveTo(0, 0.43); c.bezierCurveTo(-0.62, 0.02, -0.46, -0.44, -0.18, -0.4); c.bezierCurveTo(-0.07, -0.385, 0, -0.29, 0, -0.22); c.bezierCurveTo(0, -0.29, 0.07, -0.385, 0.18, -0.4); c.bezierCurveTo(0.46, -0.44, 0.62, 0.02, 0, 0.43); }; mang(ve, mau); c.strokeStyle = sang; c.lineWidth = 0.05; c.beginPath(); c.arc(-0.19, -0.18, 0.13, PI * 0.95, PI * 1.6); c.stroke(); }
  else if (h === 'mai') { const canh = (q: number, r = 0.205) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * TAU) / 5; c.moveTo(cos(a) * q + r, sin(a) * q); c.arc(cos(a) * q, sin(a) * q, r, 0, TAU); } }; canh(0.25); c.strokeStyle = KEM; c.lineWidth = 0.085; c.stroke(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * TAU) / 5; mang(tron(cos(a) * 0.25, sin(a) * 0.25, 0.205), mau, false); } canh(0.22, 0.17); c.fillStyle = mau; c.fill(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * TAU) / 5; c.fillStyle = sang; c.beginPath(); c.ellipse(cos(a) * 0.31, sin(a) * 0.31, 0.075, 0.115, a, 0, TAU); c.fill(); c.strokeStyle = toi; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a + 0.34) * 0.2, sin(a + 0.34) * 0.2); c.moveTo(0, 0); c.lineTo(cos(a - 0.34) * 0.2, sin(a - 0.34) * 0.2); c.stroke(); for (const b of [-0.34, 0.34]) { c.fillStyle = MUC; c.beginPath(); c.arc(cos(a + b) * 0.21, sin(a + b) * 0.21, 0.02, 0, TAU); c.fill(); } } mang(tron(0, 0, 0.075), '#ffd84a', false); }
  else if (h === 'sen') { const canh = (a: number, L: number, w: number) => () => { c.beginPath(); c.moveTo(0, 0.24); const p = (r: number, q: number): [number, number] => [sin(a) * r + cos(a) * q, 0.24 - cos(a) * r + sin(a) * q]; c.bezierCurveTo(...p(L * 0.3, -w), ...p(L * 0.78, -w * 0.9), ...p(L, 0)); c.bezierCurveTo(...p(L * 0.78, w * 0.9), ...p(L * 0.3, w), 0, 0.24); }, ds: [number, number, number][] = [[-1.32, 0.47, 0.13], [1.32, 0.47, 0.13], [-0.92, 0.52, 0.16], [0.92, 0.52, 0.16], [-0.46, 0.58, 0.17], [0.46, 0.58, 0.17], [0, 0.64, 0.18]]; for (const [a, L, w] of ds) { canh(a, L, w)(); c.strokeStyle = KEM; c.lineWidth = 0.085; c.stroke(); } ds.forEach(([a, L, w], i) => { mang(canh(a, L, w), i < 2 ? toi : mau, false); canh(a, L * 0.72, w * 0.5)(); c.fillStyle = sang; c.globalAlpha *= 0.75; c.fill(); c.globalAlpha /= 0.75; }); c.strokeStyle = '#2f8a4c'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.36, 0.33); c.quadraticCurveTo(0, 0.42, 0.36, 0.33); c.stroke(); }
  else { const ve = () => { c.beginPath(); c.moveTo(-0.42, 0.17); c.arc(-0.3, 0.05, 0.145, PI * 0.72, PI * 1.62); c.arc(-0.09, -0.08, 0.19, PI * 1.12, PI * 1.86); c.arc(0.17, -0.02, 0.15, PI * 1.35, PI * 2.08); c.arc(0.35, 0.09, 0.1, PI * 1.45, PI * 2.4); c.closePath(); }; mang(ve, mau); c.lineWidth = 0.034; c.strokeStyle = toi; for (const [x, y, r, d] of [[-0.29, 0.05, 0.085, 1], [-0.08, -0.06, 0.12, 1], [0.18, 0, 0.09, -1]]) { c.beginPath(); for (let i = 0; i < 26; i++) { const a = PI * 0.9 + i * 0.27 * d, q = r * (1 - i / 30); c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.stroke(); } c.strokeStyle = sang; c.beginPath(); c.moveTo(-0.3, 0.17); c.lineTo(0.28, 0.17); c.stroke(); }
}
/** Hình nằm trên cánh thì có đôi, quay mặt vào giữa. */
export const cacBan = (q: HinhVe): { x: number; lat: boolean }[] => (abs(q.x) < 0.02 ? [{ x: 0, lat: false }] : [{ x: -abs(q.x), lat: false }, { x: abs(q.x), lat: true }]);

/** Đường viền cánh trên tờ vải. */
const vienCanh = (c: Ctx, thut = 0) => { const N = 96, P = (x: number, y: number) => c.lineTo((x + 1) * PX, (DINH - y) * PX); c.beginPath(); for (let i = -N; i <= N; i++) { const u = abs(i) / N; P(i / N, cong(TREN, u) - thut); } for (let i = N; i >= -N; i--) { const u = abs(i) / N; P(i / N, cong(DUOI, u) + thut); } c.closePath(); };
/** Đường lượn ngăn thân với mũi cánh, `x` là chỗ gần sống diều nhất. */
const luon = (c: Ctx, x: number, ben: number) => { const X = (q: number) => PX + ben * q * PX; c.beginPath(); c.moveTo(X(x + 0.17), -4); c.bezierCurveTo(X(x - 0.02), PX * 0.1, X(x - 0.05), PX * 0.25, X(x + 0.11), LA_Y - 2); c.lineTo(X(1.02), LA_Y - 2); c.lineTo(X(1.02), -4); c.closePath(); };
/** Nền vải ghép màu trong khung `w` x `h`, đối xứng qua giữa; `o` là cỡ một ô. */
export function veKieu(c: Ctx, d: MauDieu, w: number, h: number, o: number) {
  c.fillStyle = d.nen; c.fillRect(0, 0, w, h); if (!coXen(d)) return; const m = w / 2, n = Math.ceil(m / o) + 1, k = d.kieu; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = d.mau2 ?? d.mui; c.strokeStyle = 'rgba(42,15,12,.5)'; c.lineWidth = max(1, o * 0.035);
  const to = () => { c.fill(); c.stroke(); };
  if (k === 'doc') for (let i = -n; i <= n; i++) { if (i & 1) { c.beginPath(); c.rect(m + (i - 0.5) * o, -4, o, h + 8); to(); } }
  else if (k === 'caro') for (let j = 0; j * o < h; j++) for (let i = -n; i <= n; i++) { if ((i + j) & 1) { c.beginPath(); c.rect(m + (i - 0.5) * o, j * o, o, o); to(); } }
  else if (k === 'tia') for (let i = -n; i <= n; i++) { if (i & 1) { c.beginPath(); c.moveTo(m + (i - 0.5) * o * 1.5, -4); c.lineTo(m + (i + 0.5) * o * 1.5, -4); c.lineTo(m + (i + 0.5) * o * 0.6, h + 4); c.lineTo(m + (i - 0.5) * o * 0.6, h + 4); c.closePath(); to(); } }
  else if (k === 'vay') { const cao = o * 0.52, r = o * 0.6; for (let j = Math.ceil(h / cao) + 1; j >= -1; j--) { c.fillStyle = j & 1 ? d.mau2 ?? d.mui : d.nen; for (let i = -n; i <= n; i++) { c.beginPath(); c.arc(m + (i + (j & 1 ? 0.5 : 0)) * o, j * cao - r * 0.4, r, 0, TAU); to(); } } }
  else for (let j = 0, b = o * 0.62; j * b < h + b; j += 2) { const y = (x: number, q: number) => (j + q) * b + sin((abs(x - m) / o) * PI + PI / 2) * o * 0.17; c.beginPath(); for (let x = -4; x <= w + 4; x += 6) c.lineTo(x, y(x, 0)); for (let x = w + 4; x >= -4; x -= 6) c.lineTo(x, y(x, 1)); c.closePath(); to(); }
  c.restore();
}
let vaiMoc: HTMLCanvasElement | null = null;
/** Sợi vải, nếp nhăn, bóng nan tre phía sau: lớp phủ dùng chung cho mọi màu vải. */
function lopVai() {
  if (vaiMoc) return vaiMoc; const e = document.createElement('canvas'); e.width = VAI_W; e.height = VAI_H; const c = e.getContext('2d')!;
  const o = document.createElement('canvas'); o.width = o.height = 12; const q = o.getContext('2d')!; q.fillStyle = 'rgba(60,30,10,.10)'; for (let i = 0; i < 12; i += 3) { q.fillRect(i, 0, 1, 12); q.fillRect(0, i, 12, 1); } q.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 1; i < 12; i += 3) { q.fillRect(i, 0, 1, 12); q.fillRect(0, i, 12, 1); } q.fillStyle = 'rgba(60,30,10,.12)'; q.fillRect(0, 0, 12, 1); q.fillRect(0, 0, 1, 12); c.fillStyle = c.createPattern(o, 'repeat')!; c.fillRect(0, 0, VAI_W, VAI_H);
  const moc = (n: number) => { const x = sin(n * 127.1 + 3.3) * 43758.5453; return x - floor(x); };
  for (let i = 0; i < 20; i++) { const x0 = moc(i) * VAI_W, y0 = moc(i + 50) * LA_Y, L = 90 + moc(i + 90) * 240, a = (moc(i + 130) - 0.5) * 0.7, w = 9 + moc(i + 170) * 20; for (const [m, d] of [['rgba(255,255,255,.028)', -w * 0.5], ['rgba(50,20,0,.026)', w * 0.5]] as const) for (let k = 0; k < 3; k++) { c.strokeStyle = m; c.lineWidth = w * (1.4 - k * 0.4); c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0 + d); c.quadraticCurveTo(x0 + L * 0.5, y0 + d + a * L * 0.2, x0 + L * cos(a), y0 + d + L * sin(a)); c.stroke(); } } // nếp nhăn mềm
  const nan = (ps: [number, number][], w: number, m: number) => { for (let k = 0; k < 4; k++) { c.strokeStyle = `rgba(70,34,10,${m / 4})`; c.lineWidth = w * (2.6 - k * 0.6); c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } };
  for (const b of [-1, 1]) { nan(Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [PX + b * u * PX, (DINH - (cong(TREN, u) * 0.16 + 0.004)) * PX]; }), 5, 0.34); nan(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [PX + b * u * 0.985 * PX, (DINH - (cong(TREN, u) - 0.014)) * PX]; }), 5, 0.3); for (const u of [0.27, 0.54]) nan([[PX + b * u * PX, (DINH - cong(TREN, u)) * PX], [PX + b * (u - 0.01) * PX, (DINH - cong(DUOI, u)) * PX]], 3, 0.2); }
  nan([[PX, 0], [PX, LA_Y]], 8, 0.42); nan([[4, LA_Y + 0.052 * PX], [4 + DAI * PX, LA_Y + 0.052 * PX]], 4, 0.34);
  const g = c.createLinearGradient(0, 0, 0, LA_Y); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,0,.16)'); c.fillStyle = g; c.fillRect(0, 0, VAI_W, LA_Y); return (vaiMoc = e);
}
/** Vẽ cả tờ vải.*/
export function veVai(e: HTMLCanvasElement, d: MauDieu) {
  if (e.width !== VAI_W) { e.width = VAI_W; e.height = VAI_H; } const c = e.getContext('2d')!, mot = d.kieu === 'mot', mui = mot ? d.nen : d.mui, dai = mot ? pha(d.nen, '#2a0f0c', 0.14) : mauDai(d); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, VAI_W, VAI_H);
  veKieu(c, d, VAI_W, LA_Y, PX * 0.1); if (!mot) for (const b of [-1, 1]) { luon(c, 0.62, b); c.fillStyle = dai; c.fill(); c.strokeStyle = MUC; c.lineWidth = 2.5; c.stroke(); luon(c, 0.7, b); c.fillStyle = d.mui; c.fill(); c.stroke(); }
  // Vải ghép nhiều màu thì mỗi hình nằm trên một miếng tròn, nhìn mới rõ
  if (coXen(d)) for (const q of d.hinh) for (const b of cacBan(q)) { c.beginPath(); c.arc((b.x + 1) * PX, (DINH - q.y) * PX, q.to * PX * 0.57, 0, TAU); c.fillStyle = d.nen; c.strokeStyle = MUC; c.lineWidth = 3; c.fill(); c.stroke(); }
  for (const q of d.hinh) for (const b of cacBan(q)) { c.save(); c.translate((b.x + 1) * PX, (DINH - q.y) * PX); if (b.lat) c.scale(-1, 1); c.rotate(q.xoay ?? 0); c.scale(q.to * PX, q.to * PX); veHinh(c, q.h, q.mau); c.restore(); }
  // Viền may gấp mép, có đường chỉ
  c.save(); vienCanh(c); c.clip(); vienCanh(c); c.strokeStyle = pha(mui, '#2a0f0c', 0.22); c.lineWidth = 15; c.stroke(); vienCanh(c, 0.0155); c.strokeStyle = 'rgba(255,248,225,.75)'; c.lineWidth = 1.8; c.setLineDash([7, 5]); c.stroke(); c.restore();
  c.fillStyle = mui; c.fillRect(0, LA_Y, VAI_W, VAI_H - LA_Y); c.fillStyle = dai; c.fillRect(0, LA_Y, 40, VAI_H - LA_Y); c.fillStyle = MUC; c.fillRect(40, LA_Y, 2.5, VAI_H - LA_Y);
  c.drawImage(lopVai(), 0, 0);
}
/** Chờ tờ con giáp tải xong, dành cho nơi chỉ dựng con diều một lần. Mạng yếu quá thì thôi không chờ nữa. */
export const napGiap = () => new Promise<void>((xong) => { if (giapSan()) return xong(); const thoi = khiCoNguoi(() => { if (to12) het(); }), hen = setTimeout(() => het(), 4000), het = () => { clearTimeout(hen); thoi(); xong(); }; });

const canGiap = (d: MauDieu) => d.hinh.some((q) => laGiap(q.h));
/** Khóa của một mẫu diều: hai mẫu giống nhau thì dùng chung tờ vải. Đổi khi tờ con giáp vừa tải xong. */
export const khoaDieu = (d: MauDieu) => JSON.stringify([d.nen, d.mui, d.kieu, d.mau2, d.hinh, canGiap(d) && !!giapSan()]);
const khoVai = new Map<string, HTMLCanvasElement>();
export function layVai(d: MauDieu): HTMLCanvasElement { const k = khoaDieu(d); let e = khoVai.get(k); if (e) { khoVai.delete(k); khoVai.set(k, e); return e; } if (khoVai.size > 3) { const [cu, x] = khoVai.entries().next().value!; khoVai.delete(cu); e = x; } else e = document.createElement('canvas'); veVai(e, d); khoVai.set(k, e); return e; }

/** Chồng sáo nhìn thẳng, gốc ở sống diều, `s` là nửa sải cánh. */
export function veGianSao(c: Ctx, s: number, n: number, ong: string) {
  if (!n) return; const mieng = miengOng(ong); c.lineCap = 'round'; c.strokeStyle = '#8d6a3a'; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(0, -0.2 * s); c.lineTo(0, -(SAO[n - 1][0] + 0.02) * s); c.stroke();
  for (let i = 0; i < n; i++) { const [y, dai, r] = SAO[i], w = dai * s, R = r * s, Y = -y * s, g = c.createLinearGradient(0, Y - R, 0, Y + R); g.addColorStop(0, pha(ong, '#ffffff', 0.35)); g.addColorStop(0.4, ong); g.addColorStop(1, pha(ong, '#140604', 0.5)); c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, Y - R, w, R * 2, R * 0.4); c.fill(); for (const b of [-1, 1]) { c.fillStyle = mieng; c.beginPath(); c.ellipse((b * w) / 2, Y, R * 0.75, R * 1.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,6,2,.8)'; c.beginPath(); c.ellipse((b * w) / 2, Y - R * 0.1, R * 0.28, R * 0.6, 0, 0, TAU); c.fill(); } }
}
/** Khung tre nhìn thẳng; `k` từ 0 tới 1: các nan lần lượt vào chỗ. */
export function veKhung(c: Ctx, s: number, k = 1) {
  const net = (w: number, f: () => void) => { for (const [m, z] of [['#5c3d17', 1], ['#b98a45', 0.72], ['#e3bf7c', 0.26]] as const) { c.strokeStyle = m; c.lineWidth = w * s * z; c.beginPath(); f(); c.stroke(); } }; c.lineCap = c.lineJoin = 'round'; const doan = (a: number, b: number) => min(1, max(0, (k - a) / (b - a)));
  const q1 = doan(0, 0.25), q2 = doan(0.2, 0.6), q3 = doan(0.5, 0.85), q4 = doan(0.75, 1);
  if (q2 > 0) for (const v of [TREN, DUOI]) net(0.016, () => { for (let i = -30; i <= 30; i++) { const u = abs(i) / 30; if (u > q2) continue; const y = -cong(v, u) * s; i / 30 <= -q2 + 0.034 ? c.moveTo((i / 30) * s, y) : c.lineTo((i / 30) * s, y); } });
  if (q3 > 0) { net(0.013, () => { c.moveTo(-q3 * s, 0); c.lineTo(q3 * s, 0); }); for (const u of [0.27, 0.54]) for (const b of [-1, 1]) if (q3 > u) net(0.009, () => { c.moveTo(b * u * s, -cong(TREN, u) * s); c.lineTo(b * (u - 0.01) * s, -cong(DUOI, u) * s); }); }
  if (q4 > 0) for (const b of [-1, 1]) net(0.01, () => { c.moveTo(b * 0.022 * s, 0.162 * s); c.lineTo(b * GOC[0] * q4 * s, 0.317 * q4 * s); c.lineTo(b * (GOC[0] + DAI * HX * q4) * s, (0.317 + DAI * 0.311 * q4) * s); });
  if (q1 > 0) net(0.022, () => { c.moveTo(0, 0.295 * s); c.lineTo(0, (0.295 - 0.64 * q1) * s); });
}
/** Cả con diều bằng nét phẳng, cho máy không vẽ được 3D. Trả về chỗ buộc dây. */
export function veDieuPhang(c: Ctx, x: number, y: number, s: number, rot: number, d: MauDieu): [number, number] {
  const vai = layVai(d); c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = '#8d6a3a'; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(-GOC[0] * s, 0.317 * s); c.lineTo(0, 0.16 * s); c.lineTo(GOC[0] * s, 0.317 * s); c.closePath(); c.stroke();
  for (const b of [-1, 1]) { c.save(); c.scale(b, 1); c.translate(GOC[0] * s, 0.317 * s); c.rotate(-Math.atan2(HY, HX)); c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo((i / 16) * DAI * s, -cong(LA_TREN, i / 16) * s); for (let i = 16; i >= 0; i--) c.lineTo((i / 16) * DAI * s, -cong(LA_DUOI, i / 16) * s); c.clip(); c.drawImage(vai, 4, LA_Y, DAI * PX, VAI_H - LA_Y, 0, -0.052 * s, DAI * s, ((VAI_H - LA_Y) / PX) * s); c.restore(); }
  veGianSao(c, s, d.so, d.ong); c.save(); c.beginPath(); for (let i = -48; i <= 48; i++) c.lineTo((i / 48) * s, -cong(TREN, abs(i) / 48) * s); for (let i = 48; i >= -48; i--) c.lineTo((i / 48) * s, -cong(DUOI, abs(i) / 48) * s); c.closePath(); c.clip(); c.drawImage(vai, 0, 0, VAI_W, LA_Y, -s, -DINH * s, s * 2, (LA_Y / PX) * s); c.restore(); c.restore();
  return [x - sin(rot) * -0.04 * s, y - cos(rot) * 0.04 * s];
}

/** Sân gạch trải chiếu cói, vẽ một lần rồi giữ lại. */
export function veChieu(c: Ctx, w: number, h: number) {
  c.fillStyle = '#b5643f'; c.fillRect(0, 0, w, h); const g = 46; for (let y = 0, r = 0; y < h; y += g / 2, r++) for (let x = (r & 1) * -g * 0.5; x < w; x += g) { const k = sin(x * 12.9 + y * 78.2) * 43758.5, q = k - Math.floor(k); c.fillStyle = `rgba(${q > 0.5 ? '255,190,140' : '70,20,8'},${0.05 + abs(q - 0.5) * 0.2})`; c.fillRect(x + 1.2, y + 1.2, g - 2.4, g / 2 - 2.4); }
  const m = min(16, w * 0.03), x0 = m, y0 = m, W = w - m * 2, H = h - m * 2; c.save(); c.shadowColor = 'rgba(40,10,0,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = '#e6cd8f'; c.beginPath(); c.roundRect(x0, y0, W, H, 5); c.fill(); c.restore(); c.save(); c.beginPath(); c.roundRect(x0, y0, W, H, 5); c.clip();
  for (let x = x0; x < x0 + W; x += 3) { c.fillStyle = `rgba(120,80,20,${0.05 + 0.05 * abs(sin(x * 7.3))})`; c.fillRect(x, y0, 1, H); } for (let y = y0; y < y0 + H; y += 9) { c.fillStyle = 'rgba(110,70,20,.10)'; c.fillRect(x0, y, W, 1.6); c.fillStyle = 'rgba(255,250,220,.16)'; c.fillRect(x0, y + 2, W, 1.2); }
  for (const [d, b, mau] of [[7, 5, '#b8342a'], [15, 2, '#2f7a4c'], [20, 1.4, '#b8342a']] as const) { c.strokeStyle = mau; c.globalAlpha = 0.72; c.lineWidth = b; c.strokeRect(x0 + d, y0 + d, W - d * 2, H - d * 2); } c.globalAlpha = 1; const bo = c.createRadialGradient(w / 2, h / 2, min(w, h) * 0.3, w / 2, h / 2, max(w, h) * 0.7); bo.addColorStop(0, 'rgba(255,240,190,.2)'); bo.addColorStop(1, 'rgba(70,30,0,.2)'); c.fillStyle = bo; c.fillRect(x0, y0, W, H); c.restore();
}

/* ---- Mẫu có sẵn ---- */
const DO = '#e2402c', VANG = '#f7bd2e', LAM = '#2d69bd';
export const MAU_SAN: { ten: string; d: MauDieu }[] = [
  { ten: 'Lưỡng long chầu nhật', d: { nen: VANG, mui: DO, so: 5, ong: '#b8823f', hinh: [{ h: 'mattroi', x: 0, y: 0.035, to: 0.27, mau: DO }, { h: 'rong', x: -0.36, y: 0.02, to: 0.37 }] } },
  { ten: 'Hoa đồng nội', d: { nen: '#d4de68', mui: DO, so: 5, ong: '#b8823f', hinh: [{ h: 'mai', x: 0, y: 0.03, to: 0.34, mau: DO }, { h: 'mai', x: -0.38, y: 0.02, to: 0.2, mau: VANG }] } },
  { ten: 'Sao sáng', d: { nen: DO, mui: VANG, so: 7, ong: '#d9a42c', hinh: [{ h: 'sao', x: 0, y: 0.03, to: 0.35, mau: VANG }, { h: 'sao', x: -0.31, y: 0.035, to: 0.2, mau: VANG }, { h: 'sao', x: -0.51, y: 0.01, to: 0.14, mau: VANG }] } },
  { ten: 'Sen hồng', d: { nen: '#4db4dc', mui: '#f394b6', so: 5, ong: '#3f8a4c', hinh: [{ h: 'sen', x: 0, y: 0.03, to: 0.34, mau: '#f07aa5' }, { h: 'may', x: -0.38, y: 0.03, to: 0.28, mau: '#fff5df' }] } },
  { ten: 'Gà gáy sáng', d: { nen: '#fff5df', mui: LAM, so: 3, ong: '#7a3b1c', hinh: [{ h: 'mattroi', x: 0, y: 0.035, to: 0.28, mau: '#f0822a' }, { h: 'ga', x: -0.36, y: 0.02, to: 0.33 }] } },
  { ten: 'Đêm trăng', d: { nen: LAM, mui: '#8a5cb6', so: 9, ong: '#2b2320', hinh: [{ h: 'trang', x: 0, y: 0.03, to: 0.33, mau: VANG }, { h: 'sao', x: -0.33, y: 0.05, to: 0.17, mau: '#fff5df' }, { h: 'sao', x: -0.5, y: -0.03, to: 0.12, mau: VANG }] } },
];
/* ---- Mẫu ngẫu nhiên: máy tự ghép màu, kiểu vải và hình ---- */
export const LOAI_NGAU = [['tatca', 'Tất cả'], ['sole', 'So le'], ['mot', 'Một màu'], ['hoa', 'Hoa văn'], ['giap', 'Con giáp']] as const;
export type LoaiNgau = (typeof LOAI_NGAU)[number][0];
const M: Record<string, string> = { M: '#d4de68', D: '#e2402c', V: '#f7bd2e', C: '#f0822a', H: '#f394b6', T: '#8a5cb6', L: '#2d69bd', S: '#4db4dc', X: '#2f9959', N: '#fff5df' };
/** Các bộ màu đi được với nhau: vải, mũi cánh, màu xen, hai màu hình. */
const BO_MAU = 'VDNDL DVNVN LVSVN SDNDV MDNDL NDSDL NLVCD XVMVN HTNTL TVHVN CLVLN SHNLD LDNVN NXMXD VXNDX HDNDL MTNTD DNVVN VLSLD CXVNV TNHNV LNSNV'.split(' ').map((x) => [...x].map((k) => M[k]));
/** Các cách xếp hình trên cánh: chỗ, cao thấp, to nhỏ. Hình nào lệch giữa thì có đôi ở cánh kia. */
const XEP: [number, number, number][][] = [
  [[0, 0.03, 0.34], [-0.36, 0.02, 0.3]], [[0, 0.03, 0.35], [-0.31, 0.035, 0.2], [-0.5, 0.01, 0.14]], [[0, 0.03, 0.3], [-0.24, 0.085, 0.14], [-0.38, -0.05, 0.16], [-0.53, 0.05, 0.13]],
  [[-0.17, 0.02, 0.27], [-0.46, 0.01, 0.22]], [[0, 0.03, 0.37]], [[0, 0.03, 0.25], [-0.21, 0.03, 0.19], [-0.38, 0.02, 0.16], [-0.52, 0.01, 0.12]], [[0, 0.03, 0.34], [-0.27, 0.1, 0.13], [-0.27, -0.07, 0.13], [-0.45, 0.02, 0.21]],
];
const bo = <T>(a: readonly T[]) => a[floor(Math.random() * a.length)], khac = <T>(a: readonly T[], b: T) => { let x = bo(a); for (let i = 0; i < 9 && x === b; i++) x = bo(a); return x; };
/** Ghép một mẫu mới theo loại đang chọn, giữ nguyên số sáo của `d`. */
export function mauNgau(loai: LoaiNgau, d: MauDieu): MauDieu {
  const o = loai === 'tatca' ? bo(['sole', 'sole', 'mot', 'hoa', 'hoa', 'giap', 'giap'] as const) : loai, [nen, m1, m2, a, b] = khac(BO_MAU, BO_MAU.find((x) => x[0] === d.nen)!), dao = Math.random() < 0.35;
  const kieu: KieuVai = o === 'mot' ? 'mot' : o === 'sole' ? khac(['caro', 'caro', 'doc', 'tia', 'vay', 'song'] as const, d.kieu as 'caro') : bo(['hai', 'hai', 'hai', 'doc', 'tia', 'vay', 'song'] as const);
  const xep = o === 'giap' ? bo([XEP[0], XEP[0], XEP[3], XEP[4]]) : o === 'sole' ? bo([XEP[1], XEP[2], XEP[5], XEP[6], XEP[0], []]) : o === 'mot' ? bo([...XEP, []]) : bo(XEP), con = bo(CON_GIAP), h1 = bo(HOA_VAN), h2 = o === 'mot' ? h1 : khac(HOA_VAN, h1), giapGiua = Math.random() < 0.4;
  const hinh = xep.map(([x, y, to], i): HinhVe => { const g = o === 'giap' && (xep.length === 1 || (giapGiua ? i === 0 : i === (xep === XEP[3] ? 0 : 1))); return g ? { h: con, x, y, to: to * (xep.length === 1 ? 1.2 : 1.1) } : { h: i & 1 ? h2 : h1, x, y, to, mau: o === 'mot' || !(i & 1) ? a : b }; });
  return { nen, mui: dao && kieu !== 'mot' ? m2 : m1, mau2: dao ? m1 : m2, kieu, hinh, so: d.so, ong: bo(MAU_ONG)[0] };
}
export const chepMau = (d: MauDieu): MauDieu => ({ ...d, hinh: d.hinh.map((q) => ({ ...q })) });
