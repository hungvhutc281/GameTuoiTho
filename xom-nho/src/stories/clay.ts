// "Đất nặn": gom mọi khối của sa bàn vào một lưới tam giác duy nhất, tô màu theo mặt.
// Cả cảnh chỉ tốn vài lệnh vẽ nên điện thoại yếu vẫn chạy mượt.
import { BufferGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3, Euler, TorusGeometry } from 'three';

export type V3 = [number, number, number];
const cache = new Map<string, Float32Array>();
const raw = (key: string, make: () => BufferGeometry) => {
  let a = cache.get(key);
  if (!a) { const g = make(), n = g.index ? g.toNonIndexed() : g; a = n.getAttribute('position').array as Float32Array; cache.set(key, a); }
  return a;
};
const va = new Vector3(), vb = new Vector3(), vc = new Vector3(), e1 = new Vector3(), e2 = new Vector3(), q = new Quaternion(), eu = new Euler(), UP = new Vector3(0, 1, 0), tint = new Color();
export const material = new MeshLambertMaterial({ vertexColors: true });

export class Clay {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private m = new Matrix4();
  private n = 1;

  /** Đặt một nhóm khối ở (x, y, z), xoay quanh trục đứng `ry`, phóng `s`. */
  at(x: number, y: number, z: number, ry: number, s: number, fn: () => void, rx = 0, rz = 0) {
    const keep = this.m.clone();
    this.m.multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(s, s, s)));
    fn();
    this.m = keep;
  }
  private put(src: Float32Array | number[], color: string, local?: Matrix4) {
    const mat = local ? this.m.clone().multiply(local) : this.m;
    for (let i = 0; i < src.length; i += 9) {
      va.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(mat); vb.set(src[i + 3], src[i + 4], src[i + 5]).applyMatrix4(mat); vc.set(src[i + 6], src[i + 7], src[i + 8]).applyMatrix4(mat);
      e1.subVectors(vb, va); e2.subVectors(vc, va).crossVectors(e1, e2);
      if (e2.lengthSq() < 1e-14) continue;
      e2.normalize();
      this.n = (this.n * 16807) % 2147483647; // mỗi mặt lệch màu một chút cho giống đồ nặn tay
      tint.set(color).multiplyScalar(0.965 + (this.n / 2147483647) * 0.07);
      this.pos.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
      for (let k = 0; k < 3; k++) { this.nor.push(e2.x, e2.y, e2.z); this.col.push(tint.r, tint.g, tint.b); }
    }
  }
  private geo(src: Float32Array, color: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) {
    this.put(src, color, new Matrix4().compose(new Vector3(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), new Vector3(sx, sy, sz)));
  }
  /** Các khối dưới đây đặt theo đáy: `y` là mặt dưới của khối. */
  box(color: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { this.geo(raw('box', () => new BoxGeometry(1, 1, 1)), color, x, y + h / 2, z, w, h, d, rx, ry, rz); }
  cyl(color: string, top: number, low: number, h: number, x = 0, y = 0, z = 0, seg = 10) { const r = low || 1; this.geo(raw(`cyl${(top / r).toFixed(3)}-${seg}`, () => new CylinderGeometry(top / r, low ? 1 : 0, 1, seg)), color, x, y + h / 2, z, r, h, r); }
  cone(color: string, r: number, h: number, x = 0, y = 0, z = 0, seg = 8, rx = 0, rz = 0, ry = 0) { this.geo(raw(`cone${seg}`, () => new ConeGeometry(1, 1, seg)), color, x, y + h / 2, z, r, h, r, rx, ry, rz); }
  /** Khối tròn đặt theo tâm. */
  ball(color: string, x: number, y: number, z: number, rx: number, ry = rx, rz = rx, detail = 1) { this.geo(raw(`ball${detail}`, () => new IcosahedronGeometry(1, detail)), color, x, y, z, rx, ry, rz); }
  ring(color: string, r: number, thick: number, x: number, y: number, z: number, rx = Math.PI / 2, ry = 0) { const k = (thick / r).toFixed(3); this.geo(raw(`ring${k}`, () => new TorusGeometry(1, Number(k), 5, 18)), color, x, y, z, r, r, r, rx, ry); }
  /** Thanh nối hai điểm. */
  bar(color: string, a: V3, b: V3, r: number, r2 = r, seg = 6) {
    va.set(...a); vb.set(...b); const d = vb.clone().sub(va), len = d.length(); if (len < 1e-5) return;
    const m = new Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, d.normalize()), new Vector3(r, len, r));
    this.put(raw(`cyl${(r2 / r).toFixed(3)}-${seg}`, () => new CylinderGeometry(r2 / r, 1, 1, seg)), color, m);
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
  mesh(mat = material) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    const mesh = new Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}
