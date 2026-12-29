// Cảnh chơi của các món đồ chơi: dựng nốt nửa làng phía trước để máy quay đi trọn một vòng, nhìn hướng nào cũng thấy làng.
// Vật nào nằm chắn giữa máy quay và các bé thì tạm cắt đi, quay sang hướng khác lại hiện ra.
import { Mesh, Plane, ShaderMaterial, Vector3, type Material, type Object3D } from 'three';
import { bui, cay, cuaSo, may, ring, san, tuong, xa } from './canh.ts';
import { ink, material } from './clay.ts';
import type { Kit } from './kit.ts';
import * as M from './models.ts';
import { GO, TRE } from './models.ts';

const { PI, sin, cos, hypot } = Math, CO = '#93b85a', DAT = '#d3a068';
/** Quanh bé thoáng bao xa: nhà, tường gần nhất của mỗi cảnh phải nằm ngoài vòng này. */
const THOANG: Record<string, number> = { san: 0.95, dinh: 2.2, cho: 1.5, dong: 2.1, ho: 2.3, nha: 1.55, nui: 2.4 };

/** Rặng núi, hàng cây, bụi cỏ ở nửa vòng trước mặt. */
function nuaTruoc(k: Kit, mauNui: string, cay_ = 7) {
  k.clay.soft(() => { for (let i = 0; i < 10; i++) { const a = PI / 2 + (i / 9) * PI, r = 14.5 + (i % 3) * 1.4; k.put(sin(a) * r, -cos(a) * r, -a, 1, (c) => c.ball(mauNui, 0, 0, 0, 3, 3 * (0.55 + ((i * 37) % 10) / 17), 1.5, 1), -0.1); } });
  cay(k, cay_, 7.2, 10.5, 2, 1.75, PI * 2 - 1.75);
  k.clay.soft(() => ring(14, 3.1, 7, 1.7, PI * 2 - 1.7, (x, z, i) => k.put(x, z, i, 1, (c) => { c.cone('#7fab4c', 0.09, 0.24, 0, 0, 0, 4); c.cone('#a3c863', 0.07, 0.2, 0.09, 0, 0.04, 4); })));
  for (let i = 0; i < 3; i++) k.move(-5 + i * 5, 11.5, 0, 1.2, (c) => M.cloud(c, 1), (o, t) => { o.position.x += sin(t * 0.1 + i) * 0.0012; }, 4.4 + (i % 2) * 0.7);
}
const nhaLa = (k: Kit, x: number, z: number, w = 1.9, s = 1.25) => k.put(x, z, Math.atan2(-x, -z), s, (c) => M.house(c, w, { la: true, den: k.night }));
const rao = (k: Kit, x0: number, x1: number, z: number) => k.put(0, z, 0, 1, (c) => { for (let x = x0; x <= x1 + 0.01; x += 0.28) c.bar(TRE, [x, 0, 0], [x, 0.62 + sin(x * 9) * 0.05, 0], 0.022); for (const y of [0.2, 0.48]) c.bar('#b98a45', [x0 - 0.05, y, 0.02], [x1 + 0.05, y, 0.02], 0.018); });

const TRUOC: Record<string, (k: Kit) => void> = {
  san(k) { nuaTruoc(k, '#7fae95'); nhaLa(k, -4.6, 4.9); k.put(4.6, 4.7, 0, 1.25, (c) => M.bamboo(c, 2.7, 10)); rao(k, -2.2, -0.75, 3.7); rao(k, 0.75, 2.2, 3.7); k.put(3.1, 2.6, 0.6, 1, (c) => M.banana(c, 1.7)); k.put(-3.4, 2.4, 0, 1, (c) => { c.cone('#e3b94f', 0.62, 1.3, 0, 0, 0, 14); c.bar(GO, [0, 1.1, 0], [0, 1.6, 0], 0.03); }); nhaLa(k, 1.4, 8.2, 1.7); },
  dinh(k) { nuaTruoc(k, '#7fae95'); for (const x of [-1.9, 1.9]) k.put(x, 4.3, 0, 1, (c) => { c.box('#e9d5a8', 0.42, 2.3, 0.42, 0, 0); c.box('#c0614a', 0.56, 0.12, 0.56, 0, 2.3); c.ball('#e9d5a8', 0, 2.6, 0, 0.2); }); k.put(-4.4, 4.2, 0, 1, (c) => M.palm(c, 3)); k.put(4.5, 4.4, 0, 1, (c) => M.palm(c, 2.7, -0.2)); nhaLa(k, -4.9, 7.4); nhaLa(k, 4.8, 7.6, 1.7); k.put(3.6, 1.9, 0, 1, (c) => M.banana(c, 1.6)); },
  cho(k) { nuaTruoc(k, '#7fae95', 5); for (const [x, z, r, m] of [[-2.9, 2.7, PI - 0.5, '#2f8f8a'], [2.9, 2.8, PI + 0.5, '#d9643a'], [0, 4.6, PI, '#c23a4a']] as const) k.put(x, z, r, 1.1, (c) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.bar(TRE, [sx * 0.85, 0, sz * 0.5], [sx * 0.85, sz > 0 ? 1.25 : 1.6, sz * 0.5], 0.03); c.quad(m, [-1, 1.2, 0.7], [1, 1.2, 0.7], [1, 1.62, -0.6], [-1, 1.62, -0.6], true); c.box(GO, 1.6, 0.06, 0.7, 0, 0.5); for (let i = 0; i < 9; i++) c.ball(['#e8843a', '#6fa044', '#e8b93f', '#c23a24'][i % 4], -0.62 + (i % 5) * 0.31, 0.62, i > 4 ? 0.16 : -0.1, 0.1, 0.09, 0.1, 1); }); nhaLa(k, -5, 6.6); k.put(5, 6.4, 0, 1.2, (c) => M.bamboo(c, 2.6)); },
  dong(k) { nuaTruoc(k, '#7fae95', 5); for (const sx of [-1, 1]) for (const [z, m] of [[2.1, '#a9c95b'], [4.4, '#e0c24e'], [6.7, '#a9c95b']] as const) for (const x of [1.95, 4.4]) k.clay.soft(() => k.put(sx * x, z, 0, 1, (c) => M.rice(c, 2.2, 1.9, m))); k.put(-5, 8.8, 0, 1.4, (c) => M.bamboo(c, 2.6, 9)); nhaLa(k, 3.2, 9.6); k.put(-3.1, 1.1, 0, 1, (c) => M.palm(c, 2.4)); },
  ho(k) { nuaTruoc(k, '#6fa07e'); nhaLa(k, -4.3, 4.8); nhaLa(k, 4.4, 5.2, 1.7); k.put(-3.4, 1.7, 0, 1, (c) => M.palm(c, 2.8, 0.2)); k.put(3.3, 2, 0, 1, (c) => M.banana(c, 1.8)); rao(k, -1.6, 1.6, 4.2); },
  nui(k) { nuaTruoc(k, '#7a9f9a', 3); for (const [x, z, r, h] of [[-5.4, 7, 1.4, 3.4], [5, 7.6, 1.5, 3.8], [0.6, 10, 1.8, 4]]) k.put(x, z, x, 1, (c) => M.karst(c, r, h)); for (const [x, z, h] of [[-3.2, 3, 2.2], [3.4, 3.3, 2.4]]) k.put(x, z, 0, 1, (c) => M.pine(c, h)); k.put(1.6, 5.2, PI, 1.2, (c) => M.house(c, 1.9, { la: true })); },
  // Trong nhà: tường trước có cửa ra vào và cửa sổ, hai bên khép kín
  nha(k) {
    k.put(0, 0, 0, 1, (c) => {
      const V = '#d6b178', X = '#b98f58'; c.at(0, 0, 0.5, PI, 1, () => { for (const s of [-1, 1]) { c.box(V, 2.55, 2.7, 0.1, s * 1.95, 0, -2.4); for (let x = 0.85; x < 3.1; x += 0.4) c.box(X, 0.035, 2.7, 0.02, s * x, 0, -2.34); } c.box(V, 1.4, 0.7, 0.1, 0, 2, -2.4); c.box('#8fc7a6', 1.3, 2, 0.03, 0, 0, -2.45); for (const s of [-1, 1]) c.box(GO, 0.09, 2.06, 0.16, s * 0.68, 0, -2.38); c.box(GO, 1.45, 0.09, 0.16, 0, 2, -2.38); });
      for (const s of [-1, 1]) { c.at(s * 3.75, 0, 1.4, -s * PI / 2, 1, () => { tuong(c, 3.4, 2.7, V, 0, X); }); c.cyl(GO, 0.07, 0.08, 2.7, s * 1.75, 0, 2.8, 10); }
      c.box(GO, 6.7, 0.12, 0.14, 0, 2.6, 2.8); c.at(0, 0, 1, PI, 1, () => cuaSo(c, -2, 1.05, k.night ? '#ffd873' : '#c9ecf0')); c.cyl('#a9714a', 0.24, 0.18, 0.42, -2.6, 0, 2.3, 14); c.box('#8a5a34', 1.5, 0.08, 0.5, 2.3, 0.44, 2.3); for (const x of [1.7, 2.9]) c.box('#8a5a34', 0.07, 0.44, 0.4, x, 0, 2.3);
    });
  },
};
/** Vùng núi dựng sẵn có sườn dốc sau lưng bé, xoay ra sau thì chui vào lòng núi. Ở đây thay bằng thung lũng phẳng, núi đá đứng quanh. */
const THAY: Record<string, (k: Kit) => void> = {
  nui(k) { san(k, (x, z) => (hypot(x * 0.8, z) < 2.7 ? DAT : hypot(x, z) < 6 ? CO : '#8fa05e')); xa(k, '#7a9f9a', 5); may(k, 5, 4.6); for (const [x, z, r, h] of [[-4.8, -5.4, 1.3, 3.2], [4.6, -5.8, 1.4, 3.6], [0.6, -8.4, 1.7, 4]]) k.put(x, z, x, 1, (c) => M.karst(c, r, h)); for (const [x, z, h] of [[-3, -3, 2.2], [3, -2.9, 2.4], [4.4, -3.4, 2.2]]) k.put(x, z, 0, 1, (c) => M.pine(c, h)); k.put(-1.7, -4.4, 0.2, 1.2, (c) => M.house(c, 1.8, { la: true })); bui(k, 14, 2.9); },
};
export const thayCanh = (ten: string) => THAY[ten];
/** Dựng nửa vòng phía trước, trả về khoảng thoáng quanh các bé. */
export function dungQuanh(k: Kit, ten: string) { (TRUOC[ten] ?? TRUOC.san)(k); return THOANG[ten] ?? 1.6; }

/** Bộ chất liệu biết tự cắt phần chắn giữa máy quay và các bé; mặt đất thì vẫn giữ nguyên. */
export class GatChe {
  private sau = new Plane(new Vector3(), 0); private dat = new Plane(new Vector3(0, -1, 0), 0.07); private vat: Object3D[] = []; private n = new Vector3(); private p = new Vector3();
  readonly net: ShaderMaterial; private da: Material;
  constructor() {
    this.da = material.clone(); this.da.clippingPlanes = [this.sau, this.dat]; this.da.clipIntersection = true;
    const { fog, near, far, k } = ink.uniforms; this.net = new ShaderMaterial({ side: ink.side, clipping: true, clippingPlanes: [this.sau, this.dat], clipIntersection: true, uniforms: { fog, near, far, k },
      vertexShader: ink.vertexShader.replace('void main(){', '\n#include <clipping_planes_pars_vertex>\nvoid main(){').replace(/\}\s*$/, 'vec4 mvPosition = p;\n#include <clipping_planes_vertex>\n}'),
      fragmentShader: ink.fragmentShader.replace('void main(){', '\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\n') });
  }
  /** Khoác chất liệu này cho cảnh nền. Con vật, khói bụi thì chỉ ẩn hiện theo chỗ đứng. */
  khoac(ds: Object3D[]) { for (const o of ds) { let dat = false; o.traverse((m) => { if (!(m instanceof Mesh)) return; if (m.material === material) { m.material = this.da; dat = true; } else if (m.material === ink) { m.material = this.net; dat = true; } }); if (!dat && hypot(o.position.x, o.position.z) > 0.5) this.vat.push(o); } }
  /** Gọi mỗi khung hình, sau khi đặt máy quay. */
  tick(cam: Vector3, at: Vector3, r: number) {
    this.n.set(cam.x - at.x, 0, cam.z - at.z).normalize(); this.sau.normal.copy(this.n).negate(); this.sau.constant = r + this.n.dot(at); this.net.visible = ink.visible;
    for (const o of this.vat) o.visible = this.p.copy(o.position).sub(at).dot(this.n) < r + 0.4;
  }
  don() { this.da.dispose(); this.net.dispose(); this.vat = []; }
}
