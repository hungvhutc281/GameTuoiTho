// Đêm quê trong trò Thả diều: đèn dầu, đèn lồng, cửa nhà sáng, hoa đăng trên sông, trăng sao, đom đóm.
// Đèn nào cũng có quầng sáng và một vũng sáng dưới đất; hai ngọn gần bạn nhỏ nhất thì rọi sáng thật lên người, lên cây.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, Points, PointsMaterial, Quaternion, Vector3, type Camera, type Object3D } from 'three';
import type { Clay } from '../stories/clay.ts';
import { GO, SON, TRE } from '../stories/models.ts';
import { mocCho } from './cho-buoc.ts';
import { KHUC, LE, type Den } from './duong-lang/canh.ts';
import { anhQuang, anhTrang } from './duong-lang/troi-dem.ts';
import { uon } from './duong-lang/vat-lieu.ts';

const { PI, sin, cos, min, max, floor, hypot, random, exp } = Math, TAU = PI * 2;
type R = () => number;
const LONG = ['#ff4a36', '#ffc531', '#4fd07a', '#4aa6ff', '#ff6fae'];

/** Đèn bão: bầu dầu, bóng kính, quai xách. (x, y, z) là chỗ treo quai. */
const denBao = (c: Clay, ds: Den[], x: number, y: number, z: number, dat = 0, r = 1.5, mau = '#ff9f3f') => {
  c.at(x, y - 0.4, z, 0, 1, () => { c.cyl('#3f4450', 0.085, 0.1, 0.07, 0, 0, 0, 10); c.cyl('#ffe6a8', 0.06, 0.075, 0.17, 0, 0.07, 0, 10); c.cyl('#3f4450', 0.035, 0.075, 0.06, 0, 0.24, 0, 10); c.soft(() => { for (const q of [-1, 1]) c.rope('#5a5f6b', [[q * 0.085, 0.06, 0], [q * 0.1, 0.22, 0], [q * 0.03, 0.36, 0], [0, 0.4, 0]], 0.009); }); });
  const [a, b, e] = c.diem(x, y - 0.25, z); ds.push({ x: a, y: b, z: e, r, mau, dat });
};
/** Đèn lồng giấy tròn. */
const denLong = (c: Clay, ds: Den[], x: number, y: number, z: number, m: string, dat: number | null) => {
  c.ball(m, x, y, z, 0.17, 0.2, 0.17, 1); c.cyl('#e8c04a', 0.07, 0.07, 0.04, x, y + 0.18, z, 8); c.cyl('#e8c04a', 0.07, 0.07, 0.04, x, y - 0.22, z, 8); c.soft(() => { for (let i = 0; i < 3; i++) c.bar('#e8c04a', [x + (i - 1) * 0.03, y - 0.22, z], [x + (i - 1) * 0.04, y - 0.42, z], 0.008, 0.004, 4); }); const [a, b, e] = c.diem(x, y, z); ds.push({ x: a, y: b, z: e, r: 0.85, mau: m, dat });
};
/** Hoa đăng: chiếc thuyền giấy hình bông sen có ngọn nến, thả trôi trên sông. */
const hoaDang = (c: Clay, ds: Den[], r: R, x: number, y: number, z: number) => c.at(x, y, z, r() * TAU, 1, () => {
  const m = r() < 0.6 ? '#ff9ab8' : '#ffd27a'; c.soft(() => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.tri(i % 2 ? m : '#ffe0e8', [cos(a - 0.36) * 0.1, 0.02, sin(a - 0.36) * 0.1], [cos(a + 0.36) * 0.1, 0.02, sin(a + 0.36) * 0.1], [cos(a) * 0.27, 0.15, sin(a) * 0.27], true); } }); c.cyl('#fff3d0', 0.035, 0.035, 0.12, 0, 0.02, 0, 6); const [a, b, e] = c.diem(0, 0.2, 0); ds.push({ x: a, y: b, z: e, r: 0.62, mau: r() < 0.5 ? '#ff8a5a' : '#ffa040', dat: y - 0.02, nho: 0.5 });
});
/** Cọc tre cắm ven đường, đầu cọc ngả ra treo đèn. */
const cocDen = (c: Clay, ds: Den[], s: number, z: number, m?: string) => { const x = s * (LE + 0.42); c.bar(TRE, [x, 0, z], [x + s * 0.06, 2.35, z], 0.045, 0.036, 8); c.bar(TRE, [x + s * 0.06, 2.3, z], [x - s * 0.5, 2.42, z], 0.024, 0.018, 6); if (m) denLong(c, ds, x - s * 0.46, 2.12, z, m, 0); else denBao(c, ds, x - s * 0.46, 2.4, z); };

/** Thêm đèn vào khúc thứ `so` của nơi `id` (id của nơi ban ngày), ghi lại chỗ từng ngọn vào `ds`. */
export function* veDen(c: Clay, id: string, so: number, r: R, ds: Den[]): Generator<void> {
  for (const [x, y, z, coMai] of mocCho(id, so)) { if (coMai) denBao(c, ds, x, y, z); else { const s = Math.sign(x); c.bar(GO, [x, y + 0.02, z], [x - s * 0.3, y + 0.06, z], 0.022, 0.016, 6); denBao(c, ds, x - s * 0.28, y + 0.05, z); } yield; }
  if (id === 'dong') { for (let i = 0; i < 2; i++) ds.push({ x: (i ? 1 : -1) * (9 + r() * 9), y: 0.75, z: -4 - r() * 16, r: 0.8, mau: '#fff0b0', dat: 0.05, di: 1.6 + r() * 1.6 }); return; } // mấy bác đi soi ếch ngoài ruộng
  if (id === 'de') { cocDen(c, ds, so % 2 ? 1 : -1, -11.8); yield; const t = [[-14, -8], [-12, -15]][so % 3]; if (t) c.at(t[0], -3.2, t[1], 0, 1, () => denBao(c, ds, 0, 1.75, 0.9, 0.05, 1.7)); for (let i = 0; i < 2; i++) ds.push({ x: 11 + r() * 12, y: -2.5, z: -r() * KHUC, r: 0.8, mau: '#fff0b0', dat: -3.12, di: 1.6 + r() }); return; }
  if (id === 'song') { for (let i = 0; i < 9; i++) { hoaDang(c, ds, r, -6.6 - r() * 15, 0.1, -1.2 - i * 2.5 - r()); if (i % 3 === 2) yield; } if (so % 3 === 0) denBao(c, ds, -10, 1.75, -8.4, 0.1, 1.7); cocDen(c, ds, 1, -11.8, so % 2 ? LONG[1] : LONG[0]); return; }
  if (id === 'tre') { cocDen(c, ds, so % 2 ? 1 : -1, -11.8, so % 2 ? LONG[1] : undefined); return; }
  // Hội đình: hai dây đèn lồng đủ màu chạy dọc hai mép đường
  for (const s of [-1, 1]) for (const z0 of [-0.8, -12.8]) { const x = s * (LE + 0.55), p = (u: number): [number, number, number] => [x, 3.05 - sin(u * PI) * 0.42, z0 - u * 11.2]; c.bar(TRE, [x, 0, z0], [x, 3.1, z0], 0.05, 0.042, 8); c.box(SON, 0.1, 0.1, 0.1, x, 3.06, z0); c.soft(() => c.rope('#d9c08a', Array.from({ length: 13 }, (_, i) => p(i / 12)), 0.012)); for (let i = 0; i < 5; i++) { const [a, b, e] = p((i + 0.5) / 5); denLong(c, ds, a, b - 0.24, e, LONG[(i + so + (s > 0 ? 2 : 0)) % 5], i % 2 ? 0 : null); } yield; }
}

/** Mọi thứ phát sáng của cảnh đêm. Dựng một lần, ban ngày thì cất đi. */
export class DenDem {
  private cha: Object3D; private quang: InstancedMesh; private vung: InstancedMesh; private den: { l: PointLight; d: Den | null; z: number }[] = []; private n: number; private trang: Mesh; private sao: Points[] = []; private bang: Mesh; private dom: Points; private bangT = 5; private t = 0; private on = true;
  private m4 = new Matrix4(); private v = new Vector3(); private s = new Vector3(); private mau = new Color(); private q0 = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -PI / 2);
  constructor(cha: Object3D, yeu: boolean) {
    this.cha = cha; this.n = yeu ? 90 : 190; const chung = { transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending } as const, map = anhQuang();
    this.quang = new InstancedMesh(new PlaneGeometry(2, 2), uon(new MeshBasicMaterial({ map, ...chung })), this.n * 2); this.vung = new InstancedMesh(new CircleGeometry(1, 20), uon(new MeshBasicMaterial({ map, ...chung })), this.n); for (const m of [this.quang, this.vung]) { m.frustumCulled = false; m.setColorAt(0, this.mau); m.count = 0; } this.vung.renderOrder = 2; this.quang.renderOrder = 4;
    for (let i = 0; i < (yeu ? 1 : 2); i++) this.den.push({ l: new PointLight('#ffa850', 0, 10, 1.3), d: null, z: 0 });
    const nen = { transparent: true, depthWrite: false, fog: false } as const; this.trang = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: anhTrang(), ...nen })); this.trang.scale.setScalar(10); this.bang = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map, ...chung })); this.bang.scale.set(9, 0.32, 1);
    for (const k of [0, 1]) { const n = yeu ? 60 : 130, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = (i + random()) * 2.399 + k, e = 0.12 + random() ** 1.3 * 1.05; P.set([sin(a) * cos(e) * 118, sin(e) * 118, cos(a) * cos(e) * 118], i * 3); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); this.sao.push(new Points(g, new PointsMaterial({ map, color: k ? '#fff3c4' : '#dcebff', size: k ? 2.5 : 1.8, ...chung }))); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array((yeu ? 24 : 54) * 3), 3)); this.dom = new Points(g, new PointsMaterial({ map, color: '#e6ff6a', size: 0.3, ...chung }));
    for (const m of [this.trang, this.bang, ...this.sao]) m.renderOrder = -4; for (const m of [this.trang, this.bang, this.dom, ...this.sao]) m.frustumCulled = false; cha.add(...this.vat);
  }
  private get vat(): Object3D[] { return [this.quang, this.vung, this.trang, this.bang, this.dom, ...this.sao, ...this.den.map((q) => q.l)]; }
  /** `domdom`: nơi này có đom đóm không. */
  hien(on: boolean, domdom: boolean) { this.on = on; for (const m of this.vat) m.visible = on; this.dom.visible = on && domdom; }
  /** `tren` là máy đang ở trên cao mấy phần. `lay(i)` cho các ngọn đèn của khúc thứ `i`, khúc nào đang khuất thì trả về null. */
  ve(dt: number, cam: Camera, nguoi: Vector3, tren: number, lay: (i: number) => readonly Den[] | null) {
    if (!this.on) return; const t = (this.t += dt), i0 = floor(-nguoi.z / KHUC), { m4, v, s, mau, quang, vung } = this, qc = cam.quaternion; let n = 0, nv = 0; const gan: [number, Den, number][] = [];
    for (const k of [0, 1, -1, 2, -2, 3, -3]) { const i = i0 + k, ds = lay(i); if (!ds) continue; for (const d of ds) {
      if (n >= this.n) break; const zz = d.z - i * KHUC, x = d.x + (d.di ? sin(t * 0.23 + d.z) * d.di : 0), z = zz + (d.di ? cos(t * 0.17 + d.x) * d.di : 0), nhay = 0.88 + sin(t * 7.3 + d.x * 5 + d.z) * 0.05 + sin(t * 17 + d.z * 3) * 0.04; v.set(x, d.y, z); const xa = v.distanceTo(cam.position), to = d.r * (0.9 + tren * min(1.1, xa / 55)), mo = 1 / (1 + (1 - tren) * (max(0, xa - 9) / 15) ** 1.3); // đứng dưới đất thì đèn đằng xa chồng lên nhau, phải mờ dần cho khỏi chói
      v.addScaledVector(this.p.subVectors(cam.position, v).normalize(), to * (0.12 + 0.6 * tren)); /* nhích về phía mắt cho quầng khỏi bị mặt đất cắt mất nửa */ m4.compose(v, qc, s.setScalar(to)); quang.setMatrixAt(n * 2, m4); quang.setColorAt(n * 2, mau.set(d.mau).multiplyScalar(0.36 * nhay * mo * (1 - 0.3 * tren) * (xa < 2.6 ? xa / 2.6 : 1))); m4.compose(v, qc, s.setScalar(to * 0.2)); quang.setMatrixAt(n * 2 + 1, m4); quang.setColorAt(n * 2 + 1, mau.set('#fff0c0').lerp(this.mau2.set(d.mau), d.nho ? 0.6 : 0.25).multiplyScalar(0.85 * nhay * (0.35 + 0.65 * mo))); n++;
      if (d.dat !== null) { const R = (d.nho ?? 1) * (1.7 + min(1.6, max(0, d.y - d.dat) * 0.75)); m4.compose(v.set(x, d.dat + 0.09, z), this.q0, s.set(R, R, 1)); vung.setMatrixAt(nv, m4); vung.setColorAt(nv, mau.set(d.mau).multiplyScalar(0.27 * nhay * (0.3 + 0.7 * mo) * (1 - 0.4 * tren))); nv++; }
      if (!d.di && !d.nho) gan.push([hypot(x - nguoi.x, z - nguoi.z), d, zz]);
    } }
    quang.count = n * 2; vung.count = nv; for (const m of [quang, vung]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    gan.sort((a, b) => a[0] - b[0]); this.den.forEach((q, i) => { const g = gan[i], moi = g && (q.d !== g[1] || q.z !== g[2]) && !this.den.some((o) => o !== q && o.d === g[1] && o.z === g[2]), k = 1 - exp(-dt * 7); if (moi) { q.l.intensity -= q.l.intensity * k; if (q.l.intensity < 0.25 || !q.d) { q.d = g[1]; q.z = g[2]; q.l.color.set(g[1].mau).lerp(this.mau2.set('#ffb060'), 0.4); q.l.position.set(g[1].x, g[1].y, g[2]); } } else { const co = q.d ? hypot(q.d.x - nguoi.x, q.z - nguoi.z) : 99; q.l.intensity += (q.d && co < 15 ? 7.5 * (0.9 + sin(t * 9) * 0.06) - q.l.intensity : -q.l.intensity) * k; } });
    const c = cam.position; this.trang.position.set(c.x - 16, c.y + 27, c.z - 96); this.trang.quaternion.copy(qc); this.sao.forEach((o, k) => { o.position.set(c.x, c.y - 4, c.z); (o.material as PointsMaterial).opacity = 0.72 + sin(t * (1.7 + k) + k * 2) * 0.26; });
    this.bangT -= dt; if (this.bangT < 0) this.bangT = 6 + random() * 9; const u = 1 - this.bangT / 0.9; this.bang.visible = u >= 0; if (u >= 0) { this.bang.position.set(c.x + 22 - u * 34, c.y + 38 - u * 13, c.z - 90); this.bang.quaternion.copy(qc); this.bang.rotateZ(0.36); (this.bang.material as MeshBasicMaterial).opacity = sin(min(1, u) * PI) * 0.95; }
    if (this.dom.visible) { const p = this.dom.geometry.getAttribute('position') as BufferAttribute; for (let i = 0; i < p.count; i++) { const h = i * 2.399, z0 = (((i * 1.7 + nguoi.z) % 44) + 44) % 44; p.setXYZ(i, (i % 2 ? 1 : -1) * (1.6 + (i % 9) * 0.9) + sin(t * 0.8 + h) * 0.7, 0.7 + (i % 5) * 0.42 + sin(t * 1.3 + h * 2) * 0.3, nguoi.z - z0 + 18 + cos(t * 0.6 + h) * 0.5); if (hypot(p.getX(i) - c.x, p.getY(i) - c.y, p.getZ(i) - c.z) < 3.2) p.setY(i, -9); } p.needsUpdate = true; (this.dom.material as PointsMaterial).opacity = 0.75 + sin(t * 3) * 0.2; }
  }
  private mau2 = new Color(); private p = new Vector3();
  don() { for (const m of this.vat) { this.cha.remove(m); if (m instanceof PointLight) { m.dispose(); continue; } const x = m as Mesh<BufferGeometry, MeshBasicMaterial>; x.geometry.dispose(); if (m === this.trang) x.material.map?.dispose(); x.material.dispose(); if (m instanceof InstancedMesh) m.dispose(); } }
}
