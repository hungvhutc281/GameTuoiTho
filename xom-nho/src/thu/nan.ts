// Nặn con vật liền một khối: các khối cơ hoà vào nhau rồi phủ da, mỗi điểm trên da bám theo mấy khớp gần nó nhất.
import { BufferAttribute, BufferGeometry, CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { nhaChung } from '../nguoi/kho.ts';

export type P3 = readonly [number, number, number];
/** Một khối cơ: bầu dục quanh `a`, hoặc ống thuôn từ `a` tới `b`. `x` là khớp nó thuộc về, `m` là nhóm màu. `ng` nghiêng bầu dục quanh trục ngang. */
export interface Khoi { a: P3; b?: P3; r: number | P3; r2?: number; x: number; m?: number; ng?: number }
const { min, max, exp, log, sqrt, abs, sin, cos, floor, ceil, hypot } = Math;

function xa(q: Khoi, x: number, y: number, z: number) {
  const dx = x - q.a[0], dy = y - q.a[1], dz = z - q.a[2];
  if (q.b) { const bx = q.b[0] - q.a[0], by = q.b[1] - q.a[1], bz = q.b[2] - q.a[2], l = bx * bx + by * by + bz * bz, t = min(1, max(0, (dx * bx + dy * by + dz * bz) / l)), r = q.r as number; return hypot(dx - bx * t, dy - by * t, dz - bz * t) - (r + ((q.r2 ?? r) - r) * t); }
  if (typeof q.r === 'number') return hypot(dx, dy, dz) - q.r; let Y = dy, Z = dz; if (q.ng) { const c = cos(q.ng), s = sin(q.ng); Y = dy * c + dz * s; Z = -dy * s + dz * c; }
  const a = dx / q.r[0], b = Y / q.r[1], c = Z / q.r[2], k0 = hypot(a, b, c), k1 = hypot(a / q.r[0], b / q.r[1], c / q.r[2]); return k1 < 1e-6 ? -min(...(q.r as [number, number, number])) : (k0 * (k0 - 1)) / k1;
}
/** Khoảng cách tới da tại một điểm, dương là ngoài da. */
export const toiDa = (ks: Khoi[], mem: number, x: number, y: number, z: number) => { let s = 0; for (const q of ks) s += exp(-max(xa(q, x, y, z), -mem * 30) / mem); return -mem * log(s + 1e-300); };
export interface Da { pos: Float32Array; nor: Float32Array; xi: Uint8Array; xw: Uint8Array; idx: Uint32Array; /** Mỗi điểm: sức kéo của từng nhóm màu. */ m: Float32Array; nm: number }

/** `buoc` là cỡ mắt lưới, `mem` là độ mềm chỗ nối. */
export function nan(ks: Khoi[], buoc: number, mem = 0.022): Da {
  let x0 = 9, y0 = 9, z0 = 9, x1 = -9, y1 = -9, z1 = -9; const bao = ks.map((q) => { const r = typeof q.r === 'number' ? [q.r, q.r, q.r] : q.ng ? [q.r[0], max(q.r[1], q.r[2]), max(q.r[1], q.r[2])] : q.r, r2 = q.r2 ?? (typeof q.r === 'number' ? q.r : 0), b = q.b ?? q.a, o = [min(q.a[0] - r[0], b[0] - r2), min(q.a[1] - r[1], b[1] - r2), min(q.a[2] - r[2], b[2] - r2), max(q.a[0] + r[0], b[0] + r2), max(q.a[1] + r[1], b[1] + r2), max(q.a[2] + r[2], b[2] + r2)]; x0 = min(x0, o[0]); y0 = min(y0, o[1]); z0 = min(z0, o[2]); x1 = max(x1, o[3]); y1 = max(y1, o[4]); z1 = max(z1, o[5]); return o; });
  const le = buoc * 2.5; x0 -= le; y0 -= le; z0 -= le; const nx = ceil((x1 + le - x0) / buoc) + 1, ny = ceil((y1 + le - y0) / buoc) + 1, nz = ceil((z1 + le - z0) / buoc) + 1, F = new Float32Array(nx * ny * nz), xaNhat = mem * 5 + buoc * 1.8;
  ks.forEach((q, j) => { const o = bao[j], i0 = max(0, floor((o[0] - xaNhat - x0) / buoc)), i1 = min(nx - 1, ceil((o[3] + xaNhat - x0) / buoc)), j0 = max(0, floor((o[1] - xaNhat - y0) / buoc)), j1 = min(ny - 1, ceil((o[4] + xaNhat - y0) / buoc)), k0 = max(0, floor((o[2] - xaNhat - z0) / buoc)), k1 = min(nz - 1, ceil((o[5] + xaNhat - z0) / buoc)); for (let c = k0; c <= k1; c++) for (let b = j0; b <= j1; b++) for (let a = i0; a <= i1; a++) { const d = xa(q, x0 + a * buoc, y0 + b * buoc, z0 + c * buoc); if (d < xaNhat) F[a + nx * (b + ny * c)] += exp(-max(d, -mem * 30) / mem); } });
  for (let i = 0; i < F.length; i++) F[i] = F[i] > 0 ? -mem * log(F[i]) : xaNhat;
  const truong = (x: number, y: number, z: number) => { let s = 0; for (let j = 0; j < ks.length; j++) { const o = bao[j]; if (x < o[0] - xaNhat || x > o[3] + xaNhat || y < o[1] - xaNhat || y > o[4] + xaNhat || z < o[2] - xaNhat || z > o[5] + xaNhat) continue; s += exp(-max(xa(ks[j], x, y, z), -mem * 30) / mem); } return s > 0 ? -mem * log(s) : xaNhat; };
  // Lưới bề mặt: mỗi ô có da đi qua cho một điểm, bốn ô quanh một cạnh cắt da cho một mặt
  const id = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], I: number[] = [], CANH = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const, v = new Float32Array(8), at = (a: number, b: number, c: number) => a + nx * (b + ny * c);
  for (let c = 0; c < nz - 1; c++) for (let b = 0; b < ny - 1; b++) for (let a = 0; a < nx - 1; a++) { let am = 0; for (let k = 0; k < 8; k++) { v[k] = F[at(a + (k & 1), b + ((k >> 1) & 1), c + (k >> 2))]; if (v[k] < 0) am++; } if (!am || am === 8) continue; let X = 0, Y = 0, Z = 0, n = 0; for (const [p, q] of CANH) if (v[p] < 0 !== v[q] < 0) { const t = v[p] / (v[p] - v[q]); X += (p & 1) + ((q & 1) - (p & 1)) * t; Y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t; Z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; } id[at(a, b, c)] = pos.length / 3; pos.push(x0 + (a + X / n) * buoc, y0 + (b + Y / n) * buoc, z0 + (c + Z / n) * buoc); }
  const mat = (p: number, q: number, r: number, s: number, dao: boolean) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (dao) I.push(p, r, q, p, s, r); else I.push(p, q, r, p, r, s); };
  for (let c = 1; c < nz - 1; c++) for (let b = 1; b < ny - 1; b++) for (let a = 1; a < nx - 1; a++) { const f = F[at(a, b, c)] < 0; if (f !== F[at(a + 1, b, c)] < 0) mat(id[at(a, b - 1, c - 1)], id[at(a, b, c - 1)], id[at(a, b, c)], id[at(a, b - 1, c)], !f); if (f !== F[at(a, b + 1, c)] < 0) mat(id[at(a - 1, b, c - 1)], id[at(a - 1, b, c)], id[at(a, b, c)], id[at(a, b, c - 1)], !f); if (f !== F[at(a, b, c + 1)] < 0) mat(id[at(a - 1, b - 1, c)], id[at(a, b - 1, c)], id[at(a, b, c)], id[at(a - 1, b, c)], !f); }
  const n = pos.length / 3, P = new Float32Array(pos), N = new Float32Array(n * 3), xi = new Uint8Array(n * 4), xw = new Uint8Array(n * 4), nm = 1 + max(...ks.map((q) => q.m ?? 0)), M = new Float32Array(n * nm), e = buoc * 0.6, W = new Float64Array(1 + max(...ks.map((q) => q.x)));
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], gx = 0, gy = 0, gz = 0; for (let l = 0; l < 2; l++) { gx = truong(x + e, y, z) - truong(x - e, y, z); gy = truong(x, y + e, z) - truong(x, y - e, z); gz = truong(x, y, z + e) - truong(x, y, z - e); const g = hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g; if (!l) { const d = truong(x, y, z), k = max(-buoc, min(buoc, d * ((2 * e) / g))); x -= gx * k; y -= gy * k; z -= gz * k; } }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = gx; N[i * 3 + 1] = gy; N[i * 3 + 2] = gz; W.fill(0); let d0 = 9; const ds = ks.map((q) => { const d = xa(q, x, y, z); if (d < d0) d0 = d; return d; }); let tm = 0; ks.forEach((q, j) => { const d = ds[j] - d0; if (d < 0.16) { W[q.x] = max(W[q.x], exp(-d / (mem * 1.25))); const w = exp(-d / (mem * 0.9)); M[i * nm + (q.m ?? 0)] += w; tm += w; } }); for (let k = 0; k < nm; k++) M[i * nm + k] /= tm;
    const top = [...W].map((w, k) => [w, k]).sort((a, b) => b[0] - a[0]).slice(0, 4), t = top.reduce((a, b) => a + b[0], 0); let con = 255; top.forEach(([w, k], j) => { const q = j ? Math.round((w / t) * 255) : 0; xi[i * 4 + j] = k; xw[i * 4 + j] = q; con -= q; }); xw[i * 4] = max(0, con);
  }
  void sqrt; void abs; return { pos: P, nor: N, xi, xw, idx: Uint32Array.from(I), m: M, nm };
}
/** Ghép da với màu thành lưới vẽ được. `mau(x, y, z, nhóm, hướng y)` trả về đỏ lục lam trong khoảng 0 tới 1. */
export function thanhLuoi(d: Da, mau: (x: number, y: number, z: number, m: (k: number) => number, ny: number, nx: number, nz: number) => readonly [number, number, number], day = 3.2, thang = false): BufferGeometry {
  const g = new BufferGeometry(), n = d.pos.length / 3, C = new Float32Array(n * 3), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = d.pos[i * 3], y = d.pos[i * 3 + 1], z = d.pos[i * 3 + 2]; C.set(mau(x, y, z, (k) => (k < d.nm ? d.m[i * d.nm + k] : 0), d.nor[i * 3 + 1], d.nor[i * 3], d.nor[i * 3 + 2]), i * 3); if (thang) { U[i * 2] = z * day; U[i * 2 + 1] = (y + abs(x) * 0.8) * day; } else { U[i * 2] = (z * 0.8 - y * 0.6 + x * 0.12) * day; U[i * 2 + 1] = (y + abs(x) * 0.9 + z * 0.1) * day * 1.7; } }
  g.setAttribute('position', new BufferAttribute(d.pos, 3)); g.setAttribute('normal', new BufferAttribute(d.nor, 3)); g.setAttribute('color', new BufferAttribute(C, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setAttribute('skinIndex', new BufferAttribute(d.xi, 4)); g.setAttribute('skinWeight', new BufferAttribute(d.xw, 4, true)); g.setIndex(new BufferAttribute(d.idx, 1)); return g;
}

let long: CanvasTexture | null = null;
/** Lông ngắn: hàng nghìn sợi nằm xuôi về đuôi, đậm nhạt khác nhau. */
export function toLong() {
  if (long) return long; const el = document.createElement('canvas'), S = 256; el.width = el.height = S; const c = el.getContext('2d')!; c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, S, S); let h = 3; const r = () => (h = (h * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { const x = r() * S, y = r() * S, l = 5 + r() * 11, g = 190 + r() * 65, b = r() * 5 - 2; c.strokeStyle = `rgba(${g},${g},${g},.5)`; c.lineWidth = 0.6 + r() * 0.9; for (const [dx, dy] of [[0, 0], [S, 0], [0, S], [-S, 0], [0, -S]]) { if (x + dx < -30 || x + dx > S + 30 || y + dy < -10 || y + dy > S + 10) continue; c.beginPath(); c.moveTo(x + dx, y + dy); c.quadraticCurveTo(x + dx - l * 0.5, y + dy + b * 0.3, x + dx - l, y + dy + b); c.stroke(); } }
  long = new CanvasTexture(el); long.wrapS = long.wrapT = RepeatWrapping; long.colorSpace = SRGBColorSpace; long.anisotropy = 4; nhaChung.add(long); return long;
}

const gop: Record<string, CanvasTexture> = {};
/** Lông vũ và vảy: từng lớp lợp lên nhau như ngói, ngọn xuôi về đuôi. */
export function toLop(kieu: 'vu' | 'vay') {
  if (gop[kieu]) return gop[kieu]; const el = document.createElement('canvas'), S = 256; el.width = el.height = S; const c = el.getContext('2d')!, vu = kieu === 'vu', nx = vu ? 8 : 8, ny = vu ? 8 : 8, w = S / nx, h = S / ny; c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, S, S); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, ng = Array.from({ length: nx * ny }, () => 0.9 + r() * 0.1);
  for (let i = -2; i <= nx + 1; i++) for (let j = -1; j <= ny; j++) { const le = ((i % 2) + 2) % 2, x = i * w + w * 0.5, y = (j + le * 0.5 + 0.25) * h, a = vu ? w * 1.35 : w * 0.95, b = h * (vu ? 0.6 : 0.62), k = ng[(((i % nx) + nx) % nx) * ny + (((j % ny) + ny) % ny)], o = c.createLinearGradient(x + a * 0.6, 0, x - a, 0), G = (v: number) => { const t = Math.round(255 * Math.min(1, v * k)); return `rgb(${t},${t},${t})`; }; o.addColorStop(0, G(vu ? 0.84 : 0.78)); o.addColorStop(vu ? 0.75 : 0.8, G(1)); o.addColorStop(1, G(vu ? 0.93 : 0.96)); c.fillStyle = o; c.beginPath(); c.ellipse(x, y, a, b, 0, Math.PI / 2, Math.PI * 1.5); c.lineTo(x + a, y - b); c.lineTo(x + a, y + b); c.closePath(); c.fill(); c.strokeStyle = vu ? 'rgba(90,90,90,.32)' : 'rgba(60,60,60,.5)'; c.lineWidth = vu ? 1.2 : 1.6; c.beginPath(); c.ellipse(x, y, a, b, 0, Math.PI / 2, Math.PI * 1.5); c.stroke(); if (vu) { c.strokeStyle = 'rgba(120,120,120,.35)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - a, y); c.lineTo(x + a * 0.3, y); c.stroke(); } }
  const t = new CanvasTexture(el); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; nhaChung.add(t); return (gop[kieu] = t);
}
