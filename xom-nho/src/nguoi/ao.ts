// Quần áo: lấy bộ áo dài tay, quần dài ôm dáng rồi cắt tay, cắt ống, nới rộng, nối thêm thân váy. Màu và hoa văn vẽ lên tờ nếp vải.
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three';
import { anhNguoi, diemAo, layChung, nhaChung, phapTuyen, type Lod, type TenDang, trungAo } from './kho.ts';
import { khung } from './than.ts';

export interface Do {
  /** Cởi trần đóng khố, chỉ cho đàn ông. */
  tran?: boolean;
  /** Màu áo và màu quần. */
  ao: string; quan: string;
  /** Tay áo: ba lỗ, cộc, dài, thụng. */
  tay?: 'khong' | 'coc' | 'dai' | 'thung';
  /** Ống quần: đùi, lửng, dài, rộng. */
  ong?: 'dui' | 'lung' | 'dai' | 'rong';
  /** Thân váy hay vạt áo dài phủ xuống: tỉ lệ từ hông (0) tới đất (1). */
  vat?: number; vatMau?: string; xoe?: number;
  /** Viền cổ, viền tay. */
  vien?: string; /** Thắt lưng vải. */ lung?: string;
  /** Hoạ tiết trên vải. */
  hoa?: string; /** Hoa trên quần. */ quanHoa?: string; kieuHoa?: 'hoa' | 'soc' | 'ke' | 'vay' | 'rong'; in?: string; khuy?: string; /** Áo giao lĩnh, hai vạt vắt chéo. */ cheo?: string; yem?: string;
  /** Cổ áo: bẻ kiểu sơ mi, đứng kiểu áo dài. */ co?: 'be' | 'dung'; mauCo?: string; /** Túi: một túi ngực, hai túi ngực có nắp, hai túi dưới vạt. */ tui?: 'mot' | 'hai' | 'duoi'; /** Khuy cài chéo sang nách như áo dài. */ khuyCheo?: string; /** Vạt áo xẻ hai bên, quần lộ ra ngoài. */ xe?: boolean;
}
const { min, max, hypot, PI, sin, cos, abs } = Math, kep = (x: number) => min(1, max(0, x)), em = (x: number) => { x = kep(x); return x * x * (3 - 2 * x); };
const CAT = { khong: 0.1, coc: 0.62, dai: 9, thung: 9 }, ONG = { dui: 0.72, lung: 1.25, dai: 9, rong: 9 };
const luu = new Map<string, BufferGeometry>();

export function luoiAo(d: TenDang, o: Do, lod: Lod): BufferGeometry {
  const tay = o.tay ?? 'dai', ong = o.ong ?? 'dai', key = [d, tay, ong, o.vat ?? 0, o.xoe ?? 0, lod, +!!o.tran, +!!o.xe].join(); let g = luu.get(key); if (g) return g;
  const c = layChung(), P0 = diemAo(d), uv0 = c.l('auv'), xi0 = c.l('axi'), xw0 = c.l('axw'), I0 = c.l('A' + lod), n0 = P0.length / 3, TT = new Float32Array(n0).fill(-1), K = khung(d), ten = c.h.xuong, X = (t: string) => K.goc[ten.indexOf(t)].vi, them: [number, number, number][] = [];
  let P = P0.slice(), uv: ArrayLike<number> = uv0, xi: ArrayLike<number> = xi0, xw: ArrayLike<number> = xw0, n = n0;
  // Mỗi đỉnh thuộc mảnh nào: 0 thân áo, 1 tay áo, 2 quần
  const manh = (i: number) => { const u = uv[i * 2] / 65535, w = uv[i * 2 + 1] / 65535; return w > 0.408 && u < 0.79 && !(u > 0.733 && w > 0.66) ? 2 : u > 0.69 ? 1 : 0; }, M: number[] = []; for (let i = 0; i < n; i++) M[i] = manh(i);
  const than = (y: number) => { const a = X('hong'), b = X('nguc'), k = (y - a.y) / (b.y - a.y); return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k * 0.4 - 0.02]; };
  for (let i = 0; i < n; i++) {
    const q = i * 3, x = P[q], y = P[q + 1], z = P[q + 2], s = x > 0 ? 'T' : 'P';
    if (M[i] === 1) {
      const a = X('bap' + s), b = X('khuyu' + s), e = X('tay' + s), da = hypot(b.x - a.x, b.y - a.y, b.z - a.z), db = hypot(e.x - b.x, e.y - b.y, e.z - b.z), ta = ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y) + (z - a.z) * (b.z - a.z)) / (da * da), tb = ((x - b.x) * (e.x - b.x) + (y - b.y) * (e.y - b.y) + (z - b.z) * (e.z - b.z)) / (db * db), cang = tb > 0 && ta > 0.72, t = cang ? 1 + tb : ta, cat = CAT[tay];
      const gx = cang ? b : a, dx = cang ? [e.x - b.x, e.y - b.y, e.z - b.z] : [b.x - a.x, b.y - a.y, b.z - a.z], tt = cang ? tb : ta; let r = 1 + (tay === 'thung' ? 0.16 + 1.15 * em((t - 0.6) / 1.3) : tay === 'coc' ? 0.12 + 0.2 * em(t / 0.6) : 0.05 + 0.16 * em((t - 0.8) / 1)); if (t < 0.15) r = 1 + (r - 1) * em(t / 0.15);
      const cx = gx.x + dx[0] * tt, cy = gx.y + dx[1] * tt, cz = gx.z + dx[2] * tt; P[q] = cx + (x - cx) * r; P[q + 1] = cy + (y - cy) * r; P[q + 2] = cz + (z - cz) * r;
      TT[i] = t - cat;
    } else if (M[i] === 2) {
      const a = X('dui' + s), b = X('goi' + s), e = X('chan' + s), t = y > b.y ? (a.y - y) / (a.y - b.y) : 1 + (b.y - y) / (b.y - e.y), k = t < 1 ? t : t - 1, ax = t < 1 ? a.x + (b.x - a.x) * k : b.x + (e.x - b.x) * k, az = t < 1 ? a.z + (b.z - a.z) * k : b.z + (e.z - b.z) * k, cat = ONG[ong];
      const r = 1 + em((t - 0.12) / 0.5) * (ong === 'rong' ? 0.2 + 0.42 * em((t - 0.6) / 1.2) : ong === 'dai' ? 0.08 + 0.08 * em((t - 1) / 0.8) : 0.2); P[q] = ax + (x - ax) * r; P[q + 2] = az + (z - az) * r;
      TT[i] = t - cat;
    } else { const [ax, az] = than(y), r = 1 + 0.05 * em((X('nguc').y - y) / 1.5) + (o.vat ? 0.02 : 0); P[q] = ax + (x - ax) * r; P[q + 2] = az + (z - az) * r; }
  }
  const I: number[] = [], vay = (o.vat ?? 0) > 0; const giua = new Map<string, number>(), dinhCat = (a: number, b: number) => { const k = a < b ? `${a},${b}` : `${b},${a}`; let i = giua.get(k); if (i === undefined) { i = n0 + them.length; them.push([a, b, TT[a] / (TT[a] - TT[b])]); giua.set(k, i); } return i; };
  for (let i = 0; i < I0.length; i += 3) { const T3 = [I0[i], I0[i + 1], I0[i + 2]]; if ((vay && ong === 'dui' && M[T3[0]] === 2) || (o.tran && M[T3[0]] !== 2)) continue; if (T3.every((a) => TT[a] <= 0)) { I.push(...T3); continue; } const D: number[] = []; for (let k = 0; k < 3; k++) { const a = T3[k], b = T3[(k + 1) % 3]; if (TT[a] <= 0) D.push(a); if (TT[a] <= 0 !== TT[b] <= 0) D.push(dinhCat(a, b)); } for (let k = 1; k + 1 < D.length; k++) I.push(D[0], D[k], D[k + 1]); }
  if (them.length) { n = n0 + them.length; const p = new Float32Array(n * 3), u = new Float32Array(n * 2), a4 = new Uint8Array(n * 4), b4 = new Uint8Array(n * 4); p.set(P); u.set(uv0); a4.set(xi0); b4.set(xw0); them.forEach(([a, b, k], j) => { const i = n0 + j, g = k < 0.5 ? a : b; for (let q = 0; q < 3; q++) p[i * 3 + q] = P[a * 3 + q] + (P[b * 3 + q] - P[a * 3 + q]) * k; for (let q = 0; q < 2; q++) u[i * 2 + q] = uv0[a * 2 + q] + (uv0[b * 2 + q] - uv0[a * 2 + q]) * k; for (let q = 0; q < 4; q++) { a4[i * 4 + q] = xi0[g * 4 + q]; b4[i * 4 + q] = xw0[g * 4 + q]; } M[i] = M[a]; }); P = p; uv = u; xi = a4; xw = b4; }
  const giu = new Uint8Array(n); for (const i of I) giu[i] = 1;
  let PP = P, UU = new Float32Array(n * 2), XI = new Uint8Array(xi), XW = new Uint8Array(xw); for (let i = 0; i < n * 2; i++) UU[i] = uv[i] / 65535;
  if (vay) { // thân váy: vòng quanh hông rồi xoè xuống, theo hai chân khi bước
    const R = lod ? 14 : 26, H = lod ? 3 : 7, y0 = X('hong').y + 0.42 * (X('nguc').y - X('hong').y) * 0.5, y1 = y0 + (K.day - y0) * o.vat!, N = (R + 1) * (H + 2), rad: number[][] = [], eo: number[] = [], CAP = 0.045 * K.cao * 0.5, TAYA = new Set(ten.map((t, i) => (/^(don|bap|khuyu|tay)/.test(t) ? i : -1)));
    // Vòng nào cũng phủ vừa ngoài thân ở đúng tầm cao đó, càng xuống càng không thắt lại
    for (let j = 0; j <= R; j++) { const a = (j / R) * PI * 2, sx = sin(a), cz = cos(a), v = new Array(H + 1).fill(0) as number[]; let sat = 0; for (let i = 0; i < n; i++) { if (!giu[i] || M[i] === 1 || TAYA.has(xi[i * 4])) continue; const y = P[i * 3 + 1], h = (y0 - y) / (y0 - y1) * H; if (y < y0 - CAP * 0.4 && h > H + 1) continue; if (y > y0 + CAP * 2.2) continue; const [ax, az] = than(y0), x = P[i * 3] - ax, z = P[i * 3 + 2] - az, l = hypot(x, z); if ((x * sx + z * cz) / l < 0.93) continue; if (abs(y - y0 - CAP) < CAP) sat = max(sat, l); for (let q = 0; q <= H; q++) if (abs(h - q) < 0.75) v[q] = max(v[q], l); } let m = 0.5; for (let q = 0; q <= H; q++) v[q] = m = max(m, v[q]); rad.push(v); eo.push(sat ? min(sat, v[0]) : v[0]); }
    PP = new Float32Array(P.length + N * 3); PP.set(P); const U2 = new Float32Array(UU.length + N * 2); U2.set(UU); UU = U2; const A = new Uint8Array(XI.length + N * 4), B = new Uint8Array(XW.length + N * 4); A.set(XI); B.set(XW); XI = A; XW = B; const xd = (t: string) => ten.indexOf(t), gy = X('goiT').y, dx = abs(X('duiT').x);
    /* hàng đầu là cạp váy ôm sát eo, khỏi hở */ for (let g = 0; g <= H + 1; g++) for (let j = 0; j <= R; j++) { const h = max(0, g - 1), i = n + g * (R + 1) + j, k = h / H, a = (j / R) * PI * 2, y = g ? y0 + (y1 - y0) * k : y0 + CAP, [ax, az] = than(y0), song = 1 + 0.05 * k * sin(a * 7 + 1) + 0.025 * k * sin(a * 11), r = (rad[j][0] * (1.015 + (o.xoe ?? 0.75) * k ** 1.1) * (1 - em(k * 1.5) * 0.25) + rad[j][h] * 1.03 * em(k * 1.5) * 0.25) * song + 0.03, r_ = g ? max(r, rad[j][h] * 1.02 + 0.02) : eo[j] * 1.01 + 0.01, x = ax + sin(a) * r_, z = az + cos(a) * r_ * (1 + 0.1 * k); PP.set([x, y, z], i * 3); UU.set(o.xe ? [0.81 + 0.17 * abs((2 * j) / R - 1), 0.62 + 0.36 * k] : [0.02 + 0.71 * (j / R), 0.55 + 0.43 * k], i * 2);
      const nua = em(x / (dx * 2.4) * 0.5 + 0.5), xuong = em((k - 0.02) / 0.5) * 0.86, goi = em((gy + 0.5 - y) / 1.6) * 0.75, w = [1 - xuong, xuong * nua, xuong * (1 - nua), 0], id = [xd('hong'), xd('duiT'), xd('duiP'), 0]; if (goi > 0) { const lon = nua > 0.5 ? 1 : 2; w[3] = w[lon] * goi; w[lon] -= w[3]; id[3] = xd(nua > 0.5 ? 'goiT' : 'goiP'); } let t = 0; for (let q = 0; q < 4; q++) { XI[i * 4 + q] = id[q]; t += XW[i * 4 + q] = Math.round(w[q] * 255); } XW[i * 4 + (w[0] > 0.4 ? 0 : nua > 0.5 ? 1 : 2)] += 255 - t; }
    const ben = new Set([R / 4 | 0, (R * 3) / 4 | 0]); for (let h = 0; h <= H; h++) for (let j = 0; j < R; j++) { if (o.xe && h > 1 && ben.has(j)) continue; const a = n + h * (R + 1) + j, b = a + 1, e = a + R + 1, f = e + 1; I.push(a, e, b, b, e, f); }
  }
  g = new BufferGeometry(); const t0 = trungAo(d), t = new Uint16Array(PP.length / 3); for (let i = 0; i < t.length; i++) t[i] = i < n0 && TT[i] <= 0 && TT[t0[i]] <= 0 ? t0[i] : i;
  const N = phapTuyen(PP, I, t); if (vay) { const R = lod ? 14 : 26, H = lod ? 3 : 7; for (let h = 0; h <= H + 1; h++) { const a = (n + h * (R + 1)) * 3, b = a + R * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2; } }
  g.setAttribute('position', new BufferAttribute(PP, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('uv', new BufferAttribute(UU, 2)); g.setAttribute('skinIndex', new BufferAttribute(XI, 4)); g.setAttribute('skinWeight', new BufferAttribute(XW, 4, true)); g.setIndex(I); nhaChung.add(g); luu.set(key, g); return g;
}

let nep: HTMLImageElement | null = null; void 0;
export const napVai = () => anhNguoi('vai').then((a) => { nep = a; });
const vai = new Map<string, CanvasTexture>();
/** Tờ vải của một bộ đồ: nếp gấp nhuộm màu, thêm hoa văn, viền, khuy. */
export function texAo(o: Do, co = 512): CanvasTexture {
  const key = JSON.stringify([o, co]); let t = vai.get(key); if (t) return t; const el = document.createElement('canvas'); el.width = el.height = co; const c = el.getContext('2d')!; c.scale(co, co); const vay = (o.vat ?? 0) > 0;
  c.fillStyle = o.ao; c.fillRect(0, 0, 1, 1); c.fillStyle = vay && o.ong === 'dui' ? (o.vatMau ?? o.ao) : o.quan; c.fillRect(0, 0.408, 0.79, 0.6); c.fillStyle = o.ao; c.fillRect(0.733, 0.66, 0.06, 0.34); /* mảnh gầm tay áo */ const AO: [number, number, number, number] = [0, 0, 1, 0.408], cho = (f: () => void, k: [number, number, number, number]) => { c.save(); c.beginPath(); c.rect(...k); c.fill(); c.clip(); f(); c.restore(); };
  const hoa = o.hoa; if (hoa) { const ve = () => { c.fillStyle = c.strokeStyle = hoa; if (o.kieuHoa === 'soc') { c.lineWidth = 0.007; for (let x = 0; x < 1; x += 0.024) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1); c.stroke(); } } else if (o.kieuHoa === 'ke') { c.lineWidth = 0.02; for (let y = 0.02; y < 1; y += 0.05) { c.beginPath(); c.moveTo(0, y); c.lineTo(1, y); c.stroke(); } } else if (o.kieuHoa === 'vay') { c.lineWidth = 0.0035; for (let y = 0, h = 0; y < 1; y += 0.016, h++) for (let x = (h % 2) * 0.011; x < 1; x += 0.022) { c.beginPath(); c.arc(x, y, 0.0115, 0, PI); c.stroke(); } } else { const r = o.kieuHoa === 'rong' ? 0.02 : 0.0085; for (let i = 0; i < (o.kieuHoa === 'rong' ? 60 : 260); i++) { const x = (i * 0.61803) % 1, y = (i * 0.75488 + 0.13) % 1; for (let p = 0; p < 5; p++) { const a = (p / 5) * PI * 2 + i; c.beginPath(); c.arc(x + cos(a) * r, y + sin(a) * r, r * 0.62, 0, PI * 2); c.fill(); } } } }; c.fillStyle = 'rgba(0,0,0,0)'; cho(ve, AO); if (vay && !o.vatMau) cho(ve, [0, 0.408, 0.79, 0.6]); }
  if (o.quanHoa) { c.save(); c.beginPath(); c.rect(0, 0.408, 0.79, 0.592); c.clip(); c.fillStyle = o.quanHoa; for (let i = 0; i < 150; i++) { const x = (i * 0.61803) % 0.79, y = 0.41 + ((i * 0.75488) % 0.59); for (let p = 0; p < 5; p++) { const a = (p / 5) * PI * 2 + i; c.beginPath(); c.arc(x + cos(a) * 0.009, y + sin(a) * 0.009, 0.006, 0, PI * 2); c.fill(); } } c.restore(); }
  const tr = [0.557, 0.03]; // giữa cổ áo trước
  if (o.yem) { c.fillStyle = o.yem; c.fillRect(0.4, 0, 0.3, 0.408); }
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 0.02; c.beginPath(); c.ellipse(tr[0], tr[1], 0.066, 0.052, 0, 0, PI); c.stroke(); c.beginPath(); c.ellipse(0.165, 0.028, 0.07, 0.02, 0, 0, PI); c.stroke(); }
  if (o.cheo) { c.strokeStyle = o.cheo; c.lineWidth = 0.028; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.63, 0.03); c.quadraticCurveTo(0.58, 0.14, 0.46, 0.25); c.stroke(); c.beginPath(); c.moveTo(0.49, 0.03); c.lineTo(0.555, 0.13); c.stroke(); }
  if (o.khuy) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(tr[0], 0.05); c.lineTo(tr[0], 0.408); c.stroke(); c.fillStyle = o.khuy; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(tr[0] + 0.008, 0.1 + i * 0.062, 0.0075, 0, PI * 2); c.fill(); } }
  if (o.khuyCheo) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(tr[0], 0.07); c.quadraticCurveTo(0.6, 0.12, 0.655, 0.15); c.lineTo(0.675, 0.4); c.stroke(); c.fillStyle = o.khuyCheo; for (const [x, y] of [[0.562, 0.082], [0.606, 0.122], [0.652, 0.152], [0.664, 0.225], [0.672, 0.3]]) { c.beginPath(); c.ellipse(x, y, 0.0095, 0.0055, 0.6, 0, PI * 2); c.fill(); } }
  if (o.tui) { const tui = (x: number, y: number, r: number, h: number, nap: boolean) => { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x - r / 2, y, r, h); c.strokeStyle = 'rgba(0,0,0,.34)'; c.lineWidth = 0.0035; c.strokeRect(x - r / 2, y, r, h); if (nap) { c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(x - r / 2, y); c.lineTo(x + r / 2, y); c.lineTo(x + r / 2, y + 0.014); c.lineTo(x, y + 0.026); c.lineTo(x - r / 2, y + 0.014); c.closePath(); c.fill(); c.stroke(); c.fillStyle = o.khuy ?? '#e9e0c8'; c.beginPath(); c.arc(x, y + 0.02, 0.005, 0, PI * 2); c.fill(); } }; if (o.tui === 'mot') tui(tr[0] + 0.062, 0.155, 0.052, 0.058, false); else if (o.tui === 'hai') { tui(tr[0] + 0.062, 0.15, 0.056, 0.064, true); tui(tr[0] - 0.062, 0.15, 0.056, 0.064, true); } else { tui(tr[0] + 0.068, 0.3, 0.066, 0.075, false); tui(tr[0] - 0.068, 0.3, 0.066, 0.075, false); } }
  if (o.co) { const m = o.mauCo ?? o.ao; if (o.co === 'be') { c.fillStyle = m; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.004; c.lineJoin = 'round'; c.beginPath(); c.ellipse(0.165, 0.02, 0.085, 0.034, 0, 0, PI * 2); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = m; c.beginPath(); c.moveTo(tr[0] + s * 0.092, -0.01); c.lineTo(tr[0] + s * 0.092, 0.045); c.lineTo(tr[0] + s * 0.05, 0.128); c.lineTo(tr[0] + s * 0.002, 0.082); c.lineTo(tr[0] + s * 0.03, -0.01); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); c.stroke(); } } else { c.strokeStyle = m; c.lineWidth = 0.034; c.beginPath(); c.ellipse(tr[0], tr[1] - 0.006, 0.066, 0.05, 0, 0, PI); c.stroke(); c.beginPath(); c.ellipse(0.165, 0.018, 0.07, 0.022, 0, 0, PI); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 0.004; c.beginPath(); c.ellipse(tr[0], tr[1] - 0.006, 0.083, 0.067, 0, 0, PI); c.stroke(); } }
  if (o.in) { c.fillStyle = o.in; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 0.023 : 0.055; c.lineTo(tr[0] + cos(a) * r, 0.185 + sin(a) * r); } c.closePath(); c.fill(); }
  if (o.lung) { c.fillStyle = o.lung; c.fillRect(0, 0.3, 0.69, 0.045); }
  if (vay && o.ong === 'dui' && o.vien) { c.fillStyle = o.vien; c.fillRect(0, 0.945, 0.733, 0.04); }
  if (nep) { c.globalCompositeOperation = 'multiply'; if (vay && o.ong === 'dui') { c.drawImage(nep, 0, 0, 512, 209, 0, 0, 1, 0.408); c.drawImage(nep, 404, 209, 108, 303, 0.79, 0.408, 0.21, 0.592); for (let i = 0; i < 26; i++) { const x = (i / 26) * 0.79, g = c.createLinearGradient(x, 0, x + 0.03, 0), k = 0.1 + 0.14 * abs(sin(i * 2.3)); g.addColorStop(0, `rgba(30,20,40,0)`); g.addColorStop(0.5, `rgba(30,20,40,${k})`); g.addColorStop(1, `rgba(30,20,40,0)`); c.fillStyle = g; c.fillRect(x, 0.408, 0.03, 0.592); } } else c.drawImage(nep, 0, 0, 1, 1); }
  t = new CanvasTexture(el); t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; vai.set(key, t); nhaChung.add(t); return t;
}
