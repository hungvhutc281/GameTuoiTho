// "Đất nặn": gom mọi khối của sa bàn vào một lưới tam giác duy nhất, tô màu theo mặt.
// Cả cảnh chỉ tốn vài lệnh vẽ nên điện thoại yếu vẫn chạy mượt.
import { BackSide, BufferGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, Color, DataTexture, Float32BufferAttribute, Matrix3, Matrix4, Mesh, MeshToonMaterial, NearestFilter, Quaternion, RedFormat, ShaderMaterial, SphereGeometry, Vector3, Euler, TorusGeometry, type MeshToonMaterialParameters } from 'three';

export type V3 = [number, number, number];
const min_ = Math.min;
const va = new Vector3(), vb = new Vector3(), vc = new Vector3(), e1 = new Vector3(), e2 = new Vector3(), q = new Quaternion(), eu = new Euler(), UP = new Vector3(0, 1, 0), tint = new Color(), nm = new Matrix3();
/** Bốn bậc sáng tối như tô màu truyện tranh. */
const steps = new DataTexture(new Uint8Array([150, 205, 246, 255]), 4, 1, RedFormat); steps.minFilter = steps.magFilter = NearestFilter; steps.needsUpdate = true;
export const toon = (o: MeshToonMaterialParameters) => new MeshToonMaterial({ gradientMap: steps, ...o });
export const material = toon({ vertexColors: true });
/** Nét mực: vỏ lộn ngược phồng ra theo pháp tuyến, dày gần như nhau dù xa hay gần. */
export const ink = new ShaderMaterial({
  side: BackSide, uniforms: { fog: { value: new Color('#ffffff') }, near: { value: 30 }, far: { value: 60 }, k: { value: 1 } },
  vertexShader: 'uniform float k; varying float d; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); d = -p.z; vec3 n = normalize(normalMatrix * normal); p.xyz += n * min(.0021 * d, .017) * k; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 fog; uniform float near, far; varying float d; void main(){ gl_FragColor = vec4(mix(vec3(.024, .012, .008), fog, smoothstep(near, far, d)), 1.); \n#include <colorspace_fragment>\n }',
});
/** Chất liệu và ảnh dùng chung cho mọi cảnh. Đóng một cảnh thì báo cho chúng nhả bộ vẽ cũ ra, không thì bộ nhớ phình dần. */
export const dungChung = new Set<{ dispose(): void }>([steps, material, ink]);

interface Raw { pos: Float32Array; nor: Float32Array; out: Float32Array }
const cache = new Map<string, Raw>();
/** Hình gốc cỡ 1: đỉnh, pháp tuyến để đổ sáng, pháp tuyến trung bình để kéo viền mực. */
function raw(key: string, make: () => BufferGeometry): Raw {
  let r = cache.get(key); if (r) return r;
  const g = make(), f = g.index ? g.toNonIndexed() : g, pos = f.attributes.position.array as Float32Array, nor = f.attributes.normal.array as Float32Array, sum = new Map<string, [number, number, number]>(), id = (i: number) => `${Math.round(pos[i] * 1e3)},${Math.round(pos[i + 1] * 1e3)},${Math.round(pos[i + 2] * 1e3)}`;
  for (let i = 0; i < pos.length; i += 9) {
    va.set(pos[i], pos[i + 1], pos[i + 2]); e1.set(pos[i + 3], pos[i + 4], pos[i + 5]).sub(va); e2.set(pos[i + 6], pos[i + 7], pos[i + 8]).sub(va); e1.cross(e2); if (e1.lengthSq() < 1e-14) continue; e1.normalize();
    for (let k = 0; k < 9; k += 3) { const q = id(i + k), v = sum.get(q) ?? [0, 0, 0]; v[0] += e1.x; v[1] += e1.y; v[2] += e1.z; sum.set(q, v); }
  }
  const out = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { const v = sum.get(id(i)) ?? [0, 1, 0], l = Math.hypot(...v) || 1; out[i] = v[0] / l; out[i + 1] = v[1] / l; out[i + 2] = v[2] / l; }
  r = { pos, nor, out }; cache.set(key, r);
  return r;
}

export class Clay {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private edge: number[] = [];
  private edgeN: number[] = [];
  private m = new Matrix4();
  private n = 1;
  /** Tắt viền mực cho cỏ, lá, mây, đồ quá nhỏ. */
  line = true;

  /** Đặt một nhóm khối ở (x, y, z), xoay quanh trục đứng `ry`, phóng `s`. */
  at(x: number, y: number, z: number, ry: number, s: number, fn: () => void, rx = 0, rz = 0) {
    const keep = this.m.clone();
    this.m.multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(s, s, s)));
    fn();
    this.m = keep;
  }
  /** Điểm (x, y, z) của nhóm đang đặt nằm ở đâu trong cả lưới. */
  diem(x: number, y: number, z: number): V3 { va.set(x, y, z).applyMatrix4(this.m); return [va.x, va.y, va.z]; }
  /** Vẽ nhóm khối không viền. */
  soft(fn: () => void) { const l = this.line; this.line = false; fn(); this.line = l; }
  private put(src: number[], color: string) {
    const mat = this.m;
    for (let i = 0; i < src.length; i += 9) {
      va.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(mat); vb.set(src[i + 3], src[i + 4], src[i + 5]).applyMatrix4(mat); vc.set(src[i + 6], src[i + 7], src[i + 8]).applyMatrix4(mat);
      e1.subVectors(vb, va); e2.subVectors(vc, va).crossVectors(e1, e2);
      if (e2.lengthSq() < 1e-14) continue;
      e2.normalize();
      this.n = (this.n * 16807) % 2147483647; // mỗi mặt lệch màu một chút cho giống đồ nặn tay
      tint.set(color).multiplyScalar(0.975 + (this.n / 2147483647) * 0.05);
      this.pos.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
      for (let k = 0; k < 3; k++) { this.nor.push(e2.x, e2.y, e2.z); this.col.push(tint.r, tint.g, tint.b); }
    }
  }
  private solid(r: Raw, color: string, local: Matrix4, size: number) {
    const mat = local.premultiply(this.m), s = this.m.getMaxScaleOnAxis(), line = this.line && size * s > 0.028; nm.getNormalMatrix(mat); tint.set(color);
    for (let i = 0; i < r.pos.length; i += 3) {
      va.set(r.pos[i], r.pos[i + 1], r.pos[i + 2]).applyMatrix4(mat); vb.set(r.nor[i], r.nor[i + 1], r.nor[i + 2]).applyMatrix3(nm).normalize();
      this.pos.push(va.x, va.y, va.z); this.nor.push(vb.x, vb.y, vb.z); this.col.push(tint.r, tint.g, tint.b);
      if (line) { vc.set(r.out[i], r.out[i + 1], r.out[i + 2]).applyMatrix3(nm).normalize(); this.edge.push(va.x, va.y, va.z); this.edgeN.push(vc.x, vc.y, vc.z); }
    }
  }
  private geo(r: Raw, color: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) {
    this.solid(r, color, new Matrix4().compose(new Vector3(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), new Vector3(sx, sy, sz)), Math.max(sx, sy, sz));
  }
  /** Thêm một lưới đã tô màu sẵn từng đỉnh, không viền mực: người trong đám đông. */
  nap(o: { pos: Float32Array; nor: Float32Array; col: Float32Array }) { const m = this.m; nm.getNormalMatrix(m); for (let i = 0; i < o.pos.length; i += 3) { va.set(o.pos[i], o.pos[i + 1], o.pos[i + 2]).applyMatrix4(m); vb.set(o.nor[i], o.nor[i + 1], o.nor[i + 2]).applyMatrix3(nm).normalize(); this.pos.push(va.x, va.y, va.z); this.nor.push(vb.x, vb.y, vb.z); this.col.push(o.col[i], o.col[i + 1], o.col[i + 2]); } }
  /** Các khối dưới đây đặt theo đáy: `y` là mặt dưới của khối. */
  box(color: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { this.geo(raw('box', () => new BoxGeometry(1, 1, 1)), color, x, y + h / 2, z, w, h, d, rx, ry, rz); }
  cyl(color: string, top: number, low: number, h: number, x = 0, y = 0, z = 0, seg = 10) { const r = low || 1; this.geo(raw(`cyl${(top / r).toFixed(3)}-${seg}`, () => new CylinderGeometry(top / r, low ? 1 : 0, 1, seg)), color, x, y + h / 2, z, r, h, r); }
  cone(color: string, r: number, h: number, x = 0, y = 0, z = 0, seg = 8, rx = 0, rz = 0, ry = 0) { this.geo(raw(`cone${seg}`, () => new ConeGeometry(1, 1, seg)), color, x, y + h / 2, z, r, h, r, rx, ry, rz); }
  /** Khối tròn đặt theo tâm. */
  ball(color: string, x: number, y: number, z: number, rx: number, ry = rx, rz = rx, detail = 1) { this.geo(raw(`ball${detail}`, () => new SphereGeometry(1, 7 + detail * 5, 5 + detail * 4)), color, x, y, z, rx, ry, rz); }
  ring(color: string, r: number, thick: number, x: number, y: number, z: number, rx = Math.PI / 2, ry = 0) { const k = (thick / r).toFixed(3); this.geo(raw(`ring${k}`, () => new TorusGeometry(1, Number(k), 5, 18)), color, x, y, z, r, r, r, rx, ry); }
  /** Thanh nối hai điểm. */
  bar(color: string, a: V3, b: V3, r: number, r2 = r, seg = 6) {
    va.set(...a); vb.set(...b); const d = vb.clone().sub(va), len = d.length(); if (len < 1e-5) return;
    const m = new Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, d.normalize()), new Vector3(r, len, r));
    this.solid(raw(`cyl${(r2 / r).toFixed(3)}-${seg}`, () => new CylinderGeometry(r2 / r, 1, 1, seg)), color, m, Math.max(r, r2) * 2.4);
  }
  rope(color: string, pts: V3[], r: number, r2 = r) { for (let i = 1; i < pts.length; i++) { const k0 = (i - 1) / (pts.length - 1), k1 = i / (pts.length - 1); this.bar(color, pts[i - 1], pts[i], r + (r2 - r) * k0, r + (r2 - r) * k1); } }
  tri(color: string, a: V3, b: V3, c: V3, both = false) { this.put([...a, ...b, ...c], color); if (both) this.put([...a, ...c, ...b], color); }
  quad(color: string, a: V3, b: V3, c: V3, d: V3, both = false) { this.tri(color, a, b, c, both); this.tri(color, a, c, d, both); }
  /** Mặt cong nội suy từ hàm f(u, v), u và v đi từ 0 đến 1. */
  sheet(color: string | ((u: number, v: number) => string), nu: number, nv: number, f: (u: number, v: number) => V3, both = false) {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const col = typeof color === 'string' ? color : color((i + 0.5) / nu, (j + 0.5) / nv);
      this.quad(col, f(i / nu, j / nv), f((i + 1) / nu, j / nv), f((i + 1) / nu, (j + 1) / nv), f(i / nu, (j + 1) / nv), both);
    }
  }
  get size() { return this.pos.length / 9; }
  /** Đi qua từng mặt tam giác từ mặt thứ `tu`, nhiều nhất `n` mặt: chín số toạ độ và màu. Trả về mặt kế tiếp, hết thì -1. */
  quet(tu: number, n: number, f: (p: readonly number[], i: number, r: number, g: number, b: number) => void) { const het = min_(this.size, tu + n); for (let k = tu; k < het; k++) f(this.pos, k * 9, this.col[k * 9], this.col[k * 9 + 1], this.col[k * 9 + 2]); return het >= this.size ? -1 : het; }
  mesh(mat = material) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    const mesh = new Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true;
    if (this.edge.length) {
      const e = new BufferGeometry(); e.setAttribute('position', new Float32BufferAttribute(this.edge, 3)); e.setAttribute('normal', new Float32BufferAttribute(this.edgeN, 3));
      mesh.add(new Mesh(e, ink));
    }
    return mesh;
  }
}
