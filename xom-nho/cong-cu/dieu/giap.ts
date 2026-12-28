// Mười hai con giáp vẽ lên diều: chụp con vật 3D của app rồi chuyển thành nét khắc gỗ, mảng màu phẳng, viền đậm, để in trên vải vẫn rõ khi bay xa.
// Ra tờ public/vat/giap.webp, 4 cột 3 hàng, xem giap.mjs.
import { moAnh } from '../../src/nguoi/anh2d.ts'; import { taiThu } from '../../src/thu/kho-thu.ts'; import { veRong } from './rong.ts'; import type { ThuDang } from '../../src/art/nguoi-that.ts';
type Con = Omit<ThuDang, 'tinh'> & { /** Màu áp lên lông: sáng dần từ bóng tối tới chỗ sáng nhất. */ m: [string, string, string, string]; tron?: number };
const DS: Con[] = [
  { ten: 'chuot', viec: 'dung', ngang: 0.55, m: ['#4a3f55', '#7f7390', '#b3a7c2', '#e6deee'] }, { ten: 'trau', viec: 'di', ngang: 0.4, m: ['#1d2436', '#38445f', '#5d6d90', '#a9b7d3'] }, { ten: 'ho', viec: 'di', ngang: 0.55, tron: 0.3, m: ['#5a1f0a', '#d9651a', '#f79a2b', '#ffe3a0'] }, { ten: 'meo', viec: 'di', ngang: 0.5, tron: 0.04, m: ['#272c33', '#5f6b74', '#a7b4b8', '#fbf6e8'] /* mèo mướp xám, khỏi nhầm với hổ */ },
  { ten: 'rong', viec: 'bay', ngang: 0.35, m: ['#6e1509', '#d8361c', '#f7a51f', '#ffe98a'] }, { ten: 'ran', viec: 'dung', ngang: 0.7, m: ['#123f24', '#2c8443', '#74bf4b', '#e3f2a0'] }, { ten: 'ngua', viec: 'chay', ngang: 0.3, m: ['#4a1c10', '#93401f', '#c9713a', '#f3bf8a'] }, { ten: 'de', viec: 'dung', ngang: 0.4, m: ['#5a4a35', '#b59b74', '#e6d4b0', '#fffaf0'] },
  { ten: 'khi', viec: 'ngoi', ngang: 0.5, m: ['#3f2414', '#7d4b28', '#b87c48', '#f3d0a2'] }, { ten: 'ga', viec: 'dung', ngang: 0.25, tron: 0.62, m: ['#3b1512', '#b03018', '#ee8a21', '#ffdf7a'] }, { ten: 'cho', viec: 'dung', ngang: 0.5, m: ['#5a3212', '#b8742f', '#e2a758', '#fff0d2'] }, { ten: 'lon', viec: 'dung', ngang: 0.4, m: ['#7a2f3d', '#d9788a', '#f4a9b4', '#ffe4e4'] },
];
const v = (await moAnh())!; await taiThu(DS.map((d) => d.ten)); const N = 720, O = 256, { max, min, hypot, exp } = Math;
const tam = (w: number, h = w) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; };
/** Làm mờ theo khoảng cách, tách hai chiều. */
function mo(a: Float32Array, w: number, s: number) { const r = Math.ceil(s * 2.6), k = Array.from({ length: 2 * r + 1 }, (_, i) => exp(-((i - r) ** 2) / (2 * s * s))), t = k.reduce((x, y) => x + y, 0), b = new Float32Array(a.length), c = new Float32Array(a.length); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let q = 0; for (let i = -r; i <= r; i++) q += a[y * w + min(w - 1, max(0, x + i))] * k[i + r]; b[y * w + x] = q / t; } for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let q = 0; for (let i = -r; i <= r; i++) q += b[min(w - 1, max(0, y + i)) * w + x] * k[i + r]; c[y * w + x] = q / t; } return c; }
const rgb = (m: string) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
function chup(d: Con) { // vẽ hai lần: lần đầu đo khung, lần sau phóng vừa ô
  const e = tam(N), c = e.getContext('2d', { willReadFrequently: true })!, { m: _m, tron: _t, ...o } = d; const ve = (x: number, y: number, h: number) => { c.clearRect(0, 0, N, N); v.thu(c, x, y, h, 1, { ...o, tinh: true }); const D = c.getImageData(0, 0, N, N).data; let a = N, b = N, p = 0, q = 0; for (let i = 0; i < N * N; i++) if (D[i * 4 + 3] > 40) { const X = i % N, Y = (i / N) | 0; a = min(a, X); p = max(p, X); b = min(b, Y); q = max(q, Y); } return [a, b, p, q]; };
  let x = N / 2, y = N * 0.75, h = N * 0.4; for (let i = 0; i < 3; i++) { const [a, b, p, q] = ve(x, y, h), z = (N * 0.9) / max(p - a, q - b); x = N / 2 + (x - (a + p) / 2) * z; y = N / 2 + (y - (b + q) / 2) * z; h *= z; } ve(x, y, h); return c.getImageData(0, 0, N, N);
}
/** Nét khắc: mảng màu bốn bậc theo sáng tối, nét đen ở chỗ gấp, viền đậm quanh thân. */
function khac(D: ImageData, d: Con) {
  const n = N * N, A = new Float32Array(n), L = new Float32Array(n), R = [0, 1, 2].map(() => new Float32Array(n)); for (let i = 0; i < n; i++) { const a = D.data[i * 4 + 3] / 255; A[i] = a; for (let k = 0; k < 3; k++) R[k][i] = (D.data[i * 4 + k] / 255) * a; L[i] = (0.3 * R[0][i] + 0.59 * R[1][i] + 0.11 * R[2][i]); }
  const Am = mo(A, N, 5), chia = (x: Float32Array, s: number) => { const a = mo(A, N, s), b = mo(x, N, s); for (let i = 0; i < n; i++) b[i] = a[i] > 0.02 ? b[i] / a[i] : 0; return b; };
  const l1 = chia(L, 2.2), l2 = chia(L, 4.6), l5 = chia(L, 3.2), xa = mo(A, N, 6), C = R.map((x) => chia(x, 3)); // viền: chỗ mờ của mặt nạ
  const v5: number[] = []; for (let i = 0; i < n; i += 7) if (A[i] > 0.9) v5.push(l5[i]); v5.sort((a, b) => a - b); const p = (k: number) => v5[(v5.length * k) | 0], n1 = p(0.2), n2 = p(0.52), n3 = p(0.84);
  const o = new ImageData(N, N), M = d.m.map(rgb), muc = rgb('#2a0f0c'), em = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < n; i++) {
    const w = 0.012; let q = [0, 1, 2].map((k) => { let c = M[0][k]; c += (M[1][k] - c) * em(n1 - w, n1 + w, l5[i]); c += (M[2][k] - c) * em(n2 - w, n2 + w, l5[i]); c += (M[3][k] - c) * em(n3 - w, n3 + w, l5[i]); return c; });
    const sac = [0, 1, 2].map((k) => C[k][i] * 255), tr = d.tron ?? 0.18; q = q.map((c, k) => c * (1 - tr) + min(255, sac[k] * 1.25) * tr);
    const net = em(0.012, 0.045, l2[i] - l1[i]) * em(0.6, 0.95, Am[i]); // nét gấp bên trong
    q = q.map((c, k) => c + (muc[k] - c) * net);
    const trong = em(0.62, 0.72, xa[i]), ngoai = em(0.1, 0.2, xa[i]); q = q.map((c, k) => muc[k] + (c - muc[k]) * trong);
    o.data[i * 4] = q[0]; o.data[i * 4 + 1] = q[1]; o.data[i * 4 + 2] = q[2]; o.data[i * 4 + 3] = 255 * ngoai;
  }
  const e = tam(N); e.getContext('2d')!.putImageData(o, 0, 0); return e;
}
/** Viền kem bên ngoài nét đen, để vẽ lên vải màu nào cũng nổi. */
function vien(e: HTMLCanvasElement) { const r = tam(N), q = r.getContext('2d')!, bong = tam(N), b = bong.getContext('2d')!; b.drawImage(e, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fff4d8'; b.fillRect(0, 0, N, N); for (let i = 0; i < 28; i++) q.drawImage(bong, Math.cos((i / 28) * 6.2832) * 11, Math.sin((i / 28) * 6.2832) * 11); q.drawImage(e, 0, 0); return r; }
const to = tam(O * 4, O * 3), c = to.getContext('2d')!; c.imageSmoothingQuality = 'high'; const goc = tam(O * 4, O * 3), g = goc.getContext('2d')!;
DS.forEach((d, i) => { const D = chup(d), x = (i % 4) * O, y = ((i / 4) | 0) * O, e = tam(N); if (d.ten === 'rong') { const q = e.getContext('2d')!; q.translate(N * 0.03, N * 0.03); q.scale(0.94, 0.94); veRong(q); } else e.getContext('2d')!.drawImage(khac(D, d), 0, 0); const nua = tam(N / 2); nua.getContext('2d')!.drawImage(vien(e), 0, 0, N / 2, N / 2); c.drawImage(nua, x, y, O, O); const t = tam(N); t.getContext('2d')!.putImageData(D, 0, 0); g.drawImage(t, x, y, O, O); }); void hypot;
document.body.style.background = '#d5dc6e'; document.body.append(goc, to); Object.assign(window, { anh: () => to.toDataURL('image/webp', 0.9) }); document.title = 'xong';
