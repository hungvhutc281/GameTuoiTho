// Đám đông: tạo dáng một người thật rồi "nung" thành lưới đứng yên tô màu từng đỉnh, nặn chung vào cảnh. Mười người chỉ tốn một lệnh vẽ.
import { DoubleSide, Mesh, type MeshLambertMaterial, type Object3D, SkinnedMesh, Vector3 } from 'three';
import { phapTuyen } from './kho.ts';

export interface Nung { pos: Float32Array; nor: Float32Array; col: Float32Array }
const anh = new WeakMap<object, { d: Uint8ClampedArray; w: number; h: number }>(), T = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), BANG = Float32Array.from({ length: 256 }, (_, i) => T(i / 255));
function diemAnh(im: CanvasImageSource & { width: number; height: number }) { let a = anh.get(im); if (!a) { const w = Math.min(256, im.width), h = Math.max(1, Math.round((im.height * w) / im.width)), el = document.createElement('canvas'); el.width = w; el.height = h; const c = el.getContext('2d', { willReadFrequently: true })!; c.drawImage(im, 0, 0, w, h); a = { d: c.getImageData(0, 0, w, h).data, w, h }; anh.set(im, a); } return a; }
/** `kyMau` là số lần chẻ nhỏ chỗ giáp màu: 2 cho máy thường, 1 cho máy yếu. */
export function nung(n: { root: Object3D }, kyMau = 2): Nung {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], v = new Vector3(); n.root.updateMatrixWorld(true);
  // Chỗ hai màu giáp nhau (nẹp áo, gấu váy, mắt môi) thì chẻ nhỏ rồi mới tô, không để màu loang từ đỉnh này sang đỉnh kia
  const manh = (A: number[], B: number[], C: number[], sau: number, m: { r: number; g: number; b: number }, mau: (u: number, w: number) => number[]) => {
    const g = A.map((x, i) => (x + B[i] + C[i]) / 3), k = [A, B, C, g].map((x) => mau(x[6], x[7])); let lech = 0; for (let q = 0; q < 3; q++) lech = Math.max(lech, Math.sqrt(Math.max(k[0][q], k[1][q], k[2][q], k[3][q])) - Math.sqrt(Math.min(k[0][q], k[1][q], k[2][q], k[3][q])));
    if (lech > 0.2 && sau < kyMau) { const t = (x: number[], y: number[]) => x.map((q, i) => (q + y[i]) / 2), ab = t(A, B), bc = t(B, C), ca = t(C, A); manh(A, ab, ca, sau + 1, m, mau); manh(ab, B, bc, sau + 1, m, mau); manh(ca, bc, C, sau + 1, m, mau); manh(ab, bc, ca, sau + 1, m, mau); return; }
    [A, B, C].forEach((x, i) => { const c = lech > 0.2 ? k[i].map((q, j) => q * 0.55 + k[3][j] * 0.45) : k[i]; pos.push(x[0], x[1], x[2]); nor.push(x[3], x[4], x[5]); col.push(c[0] * m.r, c[1] * m.g, c[2] * m.b); });
  };
  n.root.traverseVisible((m) => {
    if (!(m instanceof Mesh)) return; const g = m.geometry, P0 = g.attributes.position, N = P0.count, P = new Float32Array(N * 3), I = g.index ? g.index.array : Uint32Array.from({ length: N }, (_, i) => i), uv = g.attributes.uv, mc = g.attributes.color, dung = new Uint8Array(N); for (let i = 0; i < I.length; i++) dung[I[i]] = 1;
    for (let i = 0; i < N; i++) { if (!dung[i]) continue; v.fromBufferAttribute(P0, i); if (m instanceof SkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    const NN = phapTuyen(P, I), nhom = Array.isArray(m.material) ? g.groups.map((q: { start: number; count: number; materialIndex?: number }) => [(m.material as MeshLambertMaterial[])[q.materialIndex ?? 0], q.start, q.start + q.count] as const) : [[m.material as MeshLambertMaterial, 0, I.length] as const]; for (const [vl, i0, i1] of nhom) { if (vl.transparent && vl.opacity < 0.7) continue; const im = vl.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined, a = im && diemAnh(im), lat = vl.map ? vl.map.flipY : false, tham = !!vl.alphaTest, hai = tham || vl.side === DoubleSide, dc = vl.vertexColors ? mc : null;
    const mau = (u: number, w: number): [number, number, number, number] => { if (!a) return [1, 1, 1, 1]; u -= Math.floor(u); w -= Math.floor(w); if (lat) w = 1 - w; const x = Math.min(a.w - 1, Math.floor(u * a.w)), y = Math.min(a.h - 1, Math.floor(w * a.h)), i = (y * a.w + x) * 4; return [BANG[a.d[i]], BANG[a.d[i + 1]], BANG[a.d[i + 2]], a.d[i + 3] / 255]; };
    for (let i = i0; i < i1; i += 3) {
      if (tham && uv && mau((uv.getX(I[i]) + uv.getX(I[i + 1]) + uv.getX(I[i + 2])) / 3, (uv.getY(I[i]) + uv.getY(I[i + 1]) + uv.getY(I[i + 2])) / 3)[3] < 0.35) continue;
      for (const q of hai ? [[0, 1, 2], [2, 1, 0]] : [[0, 1, 2]]) { if (uv && a && !dc) { const j = q.map((k) => I[i + k]), d = (t: number) => [P[t * 3], P[t * 3 + 1], P[t * 3 + 2], NN[t * 3], NN[t * 3 + 1], NN[t * 3 + 2], uv.getX(t), uv.getY(t)]; manh(d(j[0]), d(j[1]), d(j[2]), 0, vl.color, mau); continue; }
        for (const k of q) { const j = I[i + k], c = uv ? mau(uv.getX(j), uv.getY(j)) : [1, 1, 1, 1]; pos.push(P[j * 3], P[j * 3 + 1], P[j * 3 + 2]); nor.push(NN[j * 3], NN[j * 3 + 1], NN[j * 3 + 2]); col.push(c[0] * vl.color.r * (dc ? dc.getX(j) : 1), c[1] * vl.color.g * (dc ? dc.getY(j) : 1), c[2] * vl.color.b * (dc ? dc.getZ(j) : 1)); } }
    } }
  });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col) };
}
