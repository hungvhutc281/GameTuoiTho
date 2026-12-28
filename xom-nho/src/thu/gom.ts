// Gom mấy chục mảnh nhỏ của một con vật (mắt, mí, răng, ria, mỏ, lông đuôi) thành một hai tấm lưới, để mỗi con chỉ tốn vài lượt vẽ thay vì sáu bảy chục.
// Từng mảnh vẫn nằm nguyên trong bộ khớp và cử động như cũ; nó chỉ thôi tự vẽ, còn tấm lưới chung lấy nó làm một khớp xương.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Matrix4, Mesh, MeshLambertMaterial, Skeleton, SkinnedMesh, type Bone, type Object3D, type Texture } from 'three';
import type { BonChan } from './bon-chan.ts';

interface Manh { m: Mesh; h: BufferGeometry; v: MeshLambertMaterial; tu: number; so: number }
export function gomManh(b: BonChan) {
  const nhom = new Map<Texture | null, Manh[]>(), hop = (v: unknown): v is MeshLambertMaterial => v instanceof MeshLambertMaterial && !v.transparent;
  const duyet = (o: Object3D) => { if ((b.canh as Object3D[]).includes(o)) return; /* cánh lúc gập thì ẩn hẳn, để riêng */ for (const c of o.children) duyet(c); if (!(o instanceof Mesh) || o instanceof SkinnedMesh || o.children.length) return;
    const vs = [o.material].flat(); if (!vs.every(hop)) return; const h = o.geometry as BufferGeometry, n = h.index?.count ?? h.attributes.position.count;
    const ds: [number, number, number][] = vs.length > 1 ? h.groups.map((g) => [g.start, Math.min(g.count, n - g.start), g.materialIndex ?? 0]) : [[0, n, 0]]; for (const [tu, so, i] of ds) { const v = vs[i] as MeshLambertMaterial, k = v.map; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k)!.push({ m: o, h, v, tu, so }); } o.visible = false; };
  duyet(b.root);
  for (const [map, ds] of nhom) {
    const xuong = [...new Set(ds.map((d) => d.m))], n = ds.reduce((a, d) => a + d.so, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = map ? new Float32Array(n * 2) : null, I = new Uint8Array(n * 4), W = new Uint8Array(n * 4), mau = new Color(); let q = 0;
    for (const d of ds) { const { position: p, normal: nr, uv, color: cl } = d.h.attributes, ix = d.h.index, x = xuong.indexOf(d.m), e = d.v.emissive;
      for (let i = 0; i < d.so; i++, q++) { const j = ix ? ix.getX(d.tu + i) : d.tu + i; P.set([p.getX(j), p.getY(j), p.getZ(j)], q * 3); if (nr) N.set([nr.getX(j), nr.getY(j), nr.getZ(j)], q * 3); if (U && uv) U.set([uv.getX(j), uv.getY(j)], q * 2); mau.copy(d.v.color); if (d.v.vertexColors && cl) { mau.r *= cl.getX(j); mau.g *= cl.getY(j); mau.b *= cl.getZ(j); } C.set([mau.r + e.r * 0.7, mau.g + e.g * 0.7, mau.b + e.b * 0.7], q * 3); I[q * 4] = x; W[q * 4] = 255; } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('color', new BufferAttribute(C, 3)); if (U) g.setAttribute('uv', new BufferAttribute(U, 2)); g.setAttribute('skinIndex', new BufferAttribute(I, 4)); g.setAttribute('skinWeight', new BufferAttribute(W, 4, true));
    const s = new SkinnedMesh(g, b.chat({ map, vertexColors: true, side: DoubleSide })), k = new Skeleton(xuong as unknown as Bone[], xuong.map(() => new Matrix4())); s.bind(k, new Matrix4()); b.vao(s); b.root.add(s); b.nho(g, k);
  }
  return b;
}
