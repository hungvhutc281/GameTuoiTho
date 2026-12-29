// Con diều trong cảnh 3D: thân diều, sợi dây từ tay người thả lên nút buộc, và bàn tay ghì, giật theo dây. Trò Thả diều và con diều mang đi khắp làng cùng dùng.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial, Vector3, type Camera, type Object3D } from 'three';
import type { MauDieu } from '../art/dieu-ve.ts';
import { Dieu3D, NUT } from '../nguoi/dieu-3d.ts';
import type { Nguoi } from './duong-lang/nguoi3d.ts';
import { anhQuang } from './duong-lang/troi-dem.ts';
import { choDieu, type LuatDieu } from './luat-dieu.ts';

const { PI, sin, cos, min, max, exp } = Math;
/** Bề rộng khung trời của diều, tính bằng mét trong cảnh, lúc diều đã ra xa chừng hai chục mét. */
const KHUNG = 8.4;
/** Đèn trên cánh diều: chỗ và màu. */
const DEN_CANH: [number, number, string][] = [[-0.93, 0.02, '#ff5a3c'], [-0.5, 0.13, '#ffd23f'], [0, 0.36, '#fff1b0'], [0.5, 0.13, '#ffd23f'], [0.93, 0.02, '#ff5a3c'], [-0.2, -0.33, '#6ad0ff'], [0.2, -0.33, '#6ad0ff']];

/** Sợi dây là một dải mảnh luôn quay mặt về máy, to chừng một hai chấm trên màn hình dù ở gần hay xa. */
class DayDieu {
  readonly m: Mesh; private n: number; private P: Float32Array; private C: Float32Array; private g = new BufferGeometry(); private a = new Vector3(); private b = new Vector3(); private c = new Vector3(); private d: Vector3[]; private vl = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, fog: false, transparent: true, depthWrite: false });
  constructor(n: number) {
    this.n = n; const v = (n + 1) * 2; this.P = new Float32Array(v * 3); this.C = new Float32Array(v * 4); this.d = Array.from({ length: n + 1 }, () => new Vector3()); const ix: number[] = []; for (let i = 0; i < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    this.g.setAttribute('position', new BufferAttribute(this.P, 3).setUsage(DynamicDrawUsage)); this.g.setAttribute('color', new BufferAttribute(this.C, 4).setUsage(DynamicDrawUsage)); this.g.setIndex(ix); this.m = new Mesh(this.g, this.vl); this.m.frustumCulled = false; this.m.renderOrder = 5;
  }
  /** `f` cho điểm thứ `u` (0 ở tay, 1 ở diều). `mau` là màu dây, mỗi phần từ 0 tới 1. */
  dat(cam: Vector3, mau: readonly [number, number, number], to: number, f: (u: number, ra: Vector3) => void) {
    const { n, d, P, C, a, b, c } = this; for (let i = 0; i <= n; i++) f(i / n, d[i]);
    for (let i = 0; i <= n; i++) { const p = d[i]; a.copy(d[min(n, i + 1)]).sub(d[max(0, i - 1)]); b.copy(p).sub(cam); const xa = b.length(); c.crossVectors(a, b).normalize().multiplyScalar(xa * to * (1.15 - 0.35 * (i / n))); for (const s of [0, 1]) { const k = i * 2 + s, q = s ? 1 : -1; P[k * 3] = p.x + c.x * q; P[k * 3 + 1] = p.y + c.y * q; P[k * 3 + 2] = p.z + c.z * q; C[k * 4] = mau[0]; C[k * 4 + 1] = mau[1]; C[k * 4 + 2] = mau[2]; C[k * 4 + 3] = 0.94; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
  don() { this.g.dispose(); this.vl.dispose(); }
}

export class DieuBay {
  /** Tâm con diều. */ readonly tam = new Vector3(); /** Nút buộc dây dưới bụng diều. */ readonly nut = new Vector3();
  /** Phía gió thổi tới: 0 là về phía máy quay lúc đầu, PI là ra trước mặt. */ gio = PI;
  private g = new Group(); private D: Dieu3D; private day: DayDieu; private dayTay: DayDieu; private cha: Object3D; private t = 0; private quay = 0; private lat = 0; private cui = 0; private dau = true; private A = new Vector3(); private roi: { v: Vector3; t: number; tam: Vector3 } | null = null; private keoT = 0; private keoX = 0;
  /** Màn hình nằm ngang thì kéo diều lại gần cho dễ nhìn: dưới 1 là gần hơn. */ thu = 1; /** Nhả ít dây đã thấy diều lên cao, và dốc của dây, xem choDieu. */ nhanh = 1; doc = 0.45; /** Diều cách người bao xa trong cảnh. */ xa = 9;
  /** Diều nhấp nhả bao nhiêu mét: ở xa thì nhún rộng hơn cho mắt còn thấy. */ private get nho() { return (0.35 + 0.65 * this.thu) * (0.8 + this.xa / 34); }
  /** Diều sang ngang theo người mấy phần: bãi hẹp thì để dưới 1 cho diều khỏi ra khỏi hình. */ bam = 0.6;
  /** Trời tối thì dây sáng lên cho dễ thấy. */ toi = false;
  private co: number;
  constructor(cha: Object3D, mau: MauDieu, yeu: boolean, co = 1.75) {
    this.cha = cha; this.co = co; this.D = new Dieu3D(yeu, mau); this.g.rotation.order = 'YXZ'; this.g.scale.setScalar(co); this.g.add(this.D.root); this.D.root.traverse((o) => { if (o instanceof Mesh) (o.material as MeshBasicMaterial).fog = false; }); /* bay xa mấy cũng không chìm vào sương */ this.day = new DayDieu(yeu ? 26 : 44); this.dayTay = new DayDieu(1); cha.add(this.g, this.day.m, this.dayTay.m);
  }
  /** Cỡ con diều: máy lên sát diều thì vẽ nhỏ lại cho vừa màn hình. */ set tiLe(k: number) { this.g.scale.setScalar(this.co * k); }
  private dem: Sprite[] = [];
  /** Đêm tối thì buộc mấy ngọn đèn nhỏ lên cánh diều, bay cao mấy vẫn thấy. */
  thapDen() { for (const [x, y, m] of DEN_CANH) { const s = new Sprite(new SpriteMaterial({ map: anhQuang(), color: m, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); s.position.set(x, y, 0.05); s.renderOrder = 6; this.dem.push(s); this.g.add(s); } }
  private nhayDen() { this.dem.forEach((s, i) => { const k = 0.6 + 0.4 * sin(this.t * 3.4 + i * 1.9); s.scale.setScalar((0.2 + 0.16 * min(1.6, this.xa / 40)) * (0.85 + 0.3 * k)); s.material.opacity = 0.55 + 0.45 * k; }); }
  hien(on: boolean) { this.g.visible = this.day.m.visible = this.dayTay.m.visible = on; }
  /** Điểm trên khung trời của diều: `x` là lệch ngang, `y` là cao thấp so với con diều, cùng thước đo với luật bay. */
  diem(L: LuatDieu, goc: Vector3, x: number, y: number, ra: Vector3) {
    const q = choDieu(L, this.nhanh, this.doc), xa = q.xa * this.thu, len = 1.1 + (q.len - 1.1) * this.thu, u = KHUNG * min(1.5, 0.46 + (q.dai * this.thu) / 40), s = sin(this.gio), c = cos(this.gio); return ra.set(goc.x * this.bam + s * xa - c * x * u, len + y * u, goc.z + c * xa + s * x * u);
  }
  /** Bàn tay theo dây: tay phải cầm dây giơ cao, tay trái giữ cuộn; gọi sau khi chân đã bước. `theo` là góc từ mặt người tới con diều. */
  tay(ng: Nguoi, L: LuatDieu, dt: number, chay: number, theo: number) {
    const s = L.song, giat = s.u < 0.9 ? sin(min(1, s.u / 0.9) * PI) * s.k : 0, k = 1 - exp(-dt / 0.05); this.keoT += (max(L.ky, giat * 0.9) - this.keoT) * k; this.keoX += (L.kx + giat * s.x * 0.8 - this.keoX) * k;
    const e = this.keoT, x = this.keoX, cang = L.cang / 100, lui = chay > 0.1 && Math.abs(theo) > 1.4; // đang chạy ra xa con diều thì tay với ngược về sau
    ng.tay[0].rotation.set((lui ? -2.75 : -1.95) + sin(this.t * 2.1) * 0.05 + e * 1.15 + L.chung * 0.25, 0, -0.1 - x * 0.55); ng.tay[1].rotation.set((lui ? -1.35 : -1.05) + e * 0.35 + sin(this.t * 1.7) * 0.03, 0, -0.22 - x * 0.2);
    if (chay < 0.1) { ng.than.rotation.x = 0.02 - 0.16 * cang * (1 - L.chung) - e * 0.22; ng.than.rotation.z = -x * 0.16; ng.dau.rotation.x = -0.3 + e * 0.12; } else if (lui) ng.ngoai(0.55, theo > 0 ? 1 : -1);
  }
  /** `goc` là chỗ chân người đứng, `P` là bàn tay cầm dây, `T` là cuộn dây ở tay kia, `cam` là máy quay. */
  buoc(dt: number, L: LuatDieu, goc: Vector3, P: Vector3, T: Vector3, cam: Camera) {
    this.nhayDen(); const t = (this.t += dt), { A, tam } = this, yen = L.yen ? 0.25 : 1; if (this.roi) return this.troi(dt, L, P, T, cam);
    this.xa = choDieu(L, this.nhanh, this.doc).dai * this.thu; this.diem(L, goc, L.x, 0, A); A.y += L.ny * 1.5 * this.nho + sin(t * 1.7) * 0.09 * yen; const c = cos(this.gio), s = sin(this.gio), nx = L.nx * 1.5 * this.nho + sin(t * 0.9) * 0.1 * yen; A.x -= c * nx; A.z += s * nx; A.y = max(A.y, 1.1);
    if (this.dau) { tam.copy(A); this.dau = false; } else tam.lerp(A, 1 - exp(-dt / 0.07));
    const chao = L.chung > 0.55 ? (L.chung - 0.55) * 1.4 : 0, e = 1 - exp(-dt / 0.1); this.lat += (-(L.vx * 0.62 + L.nx * 0.36) + sin(t * 1.4) * 0.05 * yen + sin(t * 3.1) * 0.34 * chao - this.lat) * e; this.quay += (L.vx * 0.35 + L.nx * 0.2 + sin(t * 2.3) * 0.3 * chao - this.quay) * e; this.cui += (-0.16 + L.ny * 0.42 + 0.34 * L.chung + sin(t * 2.7) * 0.1 * chao - this.cui) * e;
    this.g.position.copy(tam); this.g.rotation.set(this.cui, this.gio + PI + this.quay, this.lat); this.D.dat(t, min(1, 0.25 + L.luong * 0.6) * (1 - 0.5 * L.chung)); this.g.updateMatrixWorld(); this.nut.set(...NUT).applyMatrix4(this.D.root.matrixWorld); this.veDay(L, P, T, cam);
  }
  private veDay(L: LuatDieu, P: Vector3, T: Vector3, cam: Camera) {
    const { nut, t } = this, h = L.chung, dy = nut.y - P.y, xa = Math.hypot(nut.x - P.x, nut.z - P.z), c = cos(this.gio), s = sin(this.gio), so = L.song, gan = min(1, max(0, (L.cang - 62) / 16)), day = 0.035 * xa * (1 - L.cang * 0.006), vong = h ** 1.2 * (0.27 * xa + 0.5), nho = this.toi ? 0.88 : 0.2;
    const mau = [nho + (0.88 - nho) * gan, nho * (this.toi ? 0.95 : 0.78) * (1 - gan) + 0.2 * gan, nho * (this.toi ? 0.82 : 0.62) * (1 - gan) + 0.14 * gan] as const, rung = gan * 0.035, luon = 0.05 + h * 0.4;
    this.day.dat(cam.position, mau, 0.00125, (u, r) => {
      const b = sin(u * PI), so_ = so.u < 1.25 ? Math.exp(-(((u - so.u) / 0.11) ** 2)) * so.k * 0.75 * b ** 0.5 : 0, ng = b * (luon * sin(u * 6.4 - t * 1.5) + rung * sin(u * 34 - t * 36)) + so_ * so.x;
      r.lerpVectors(P, nut, u); r.y = P.y + dy * u ** (1 + 1.9 * h) - b * day - sin(min(1, u * 1.45) * PI) * vong + so_ * so.y + b * rung * sin(u * 29 - t * 31); r.x -= c * ng; r.z += s * ng; if (r.y < 0.05) r.y = 0.05 + (u > 0.02 ? 0.02 * sin(u * 40) ** 2 : 0);
    });
    this.dayTay.dat(cam.position, mau, 0.0012, (u, r) => r.lerpVectors(T, P, u));
  }
  /** Dây đứt: diều lộn vòng bay theo gió, đoạn dây còn lại rơi mềm xuống đất, chỉ còn một khúc buông từ tay người thả. */
  dut() { this.roi = { v: new Vector3(sin(this.gio) * 4.5, 1.4, cos(this.gio) * 4.5), t: 0, tam: this.nut.clone() }; }
  private troi(dt: number, _L: LuatDieu, P: Vector3, T: Vector3, cam: Camera) {
    const r = this.roi!; r.t += dt; r.v.y -= dt * 1.5; r.v.y = max(r.v.y, -2.2); this.tam.addScaledVector(r.v, dt); this.tam.x += cos(r.t * 2.4) * dt * 1.8; if (this.tam.y < 0.6) this.tam.y = 0.6; else this.g.rotation.z += cos(r.t * 3.4) * 1.9 * dt; this.g.rotation.x += dt * 0.25; this.g.position.copy(this.tam); this.D.dat(this.t, 0.25);
    const s = sin(this.gio), c = cos(this.gio), troi = min(1.6, r.t * 1.5), nga = min(1, r.t / 0.7); const mau = this.toi ? ([0.88, 0.84, 0.72] as const) : ([0.2, 0.16, 0.13] as const); this.day.dat(cam.position, mau, 0.00125, (k, q) => { const u = k ** 1.9, luon = nga * min(1, u * 7) * (0.3 * sin(u * 17 + 0.6) + 0.13 * sin(u * 43)); q.lerpVectors(P, r.tam, u); q.x += s * troi * u - c * luon; q.z += c * troi * u + s * luon; q.y = max(0.05, q.y - 5 * (r.t * min(1, u * 9)) ** 2); }); this.dayTay.dat(cam.position, mau, 0.0012, (u, q) => q.lerpVectors(T, P, u));
  }
  don() { for (const s of this.dem) s.material.dispose(); this.cha.remove(this.g, this.day.m, this.dayTay.m); this.D.don(); this.day.don(); this.dayTay.don(); }
}
