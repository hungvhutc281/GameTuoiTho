// Sân 3D dùng chung cho các trò dân gian: người thật, đồ thật đứng trên một cái sân thật, quanh sân là làng, máy quay xoay trọn vòng.
// Trò vẫn tính luật trên mặt phẳng như cũ; mỗi khung hình trò gọi `kid`, `gay`, `vat`... để bày lại mọi thứ, thứ nào không gọi nữa thì tự cất đi.
import { CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RepeatWrapping, RingGeometry, SphereGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type Object3D } from 'three';
import { chuVien } from '../../art/hoi.ts';
import type { Ctx, KidLook, KidPose } from '../../art/figures.ts';
import type { Deo } from '../../art/nguoi-deo.ts';
import { nacVe } from '../../engine/loop.ts';
import { MAY } from '../../engine/util.ts';
import { benTay, dangCo, dangDeo, dangKid, datDang, dungMau, khoaLook, LOOK_CO, type Dang, type Mau } from '../../nguoi/anh2d.ts';
import type { CoDang } from '../../art/nguoi-that.ts';
import { datDang as cuChi } from '../../nguoi/tu-the.ts';
import { VE_MAT, thaTayTu } from '../../nguoi/that.ts';
import { Clay, type V3 } from '../../stories/clay.ts';
import { coThu, taiThu } from '../../thu/kho-thu.ts';
import { gomManh } from '../../thu/gom.ts';
import { ThuSong, type ViecThu } from '../../thu/song.ts';
import type { TenThu } from '../../thu/thu.ts';
import { KhungDuong } from '../duong-lang/khung-duong.ts';
import { luoi, toonUon } from '../duong-lang/vat-lieu.ts';
import { dungLang, type KieuLang } from './lang.ts';
import { tamCo, veSan, type Nen } from './mat-san.ts';
import { muiChi } from './do.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { coVat, dungVat, taiVat, type TenVat } from '../../nguoi/vat-3d.ts';

const { PI, sin, cos, abs, min, max, hypot, tan, exp, atan2 } = Math, TAU = PI * 2, kep = (x: number, a: number, b: number) => min(b, max(a, x));
const gocNgan = (a: number) => ((((a + PI) % TAU) + TAU) % TAU) - PI;

/** Cái sân của một trò: bày ra sao, rộng tới đâu. Toạ độ x, y là toạ độ trò đang dùng để tính luật. */
export interface CanhSan {
  /** `mat`: trò nhìn từ trên xuống, y là chiều sâu của sân. `ngang`: trò nhìn ngang, y là độ cao, mọi thứ đứng trên một vạch. */
  kieu: 'mat' | 'ngang';
  nen: Nen; lang?: KieuLang; troi?: number;
  /** Máy quay nhìn chúc xuống mấy độ. */
  nghieng?: number; goc?: number;
  /** Một mét dài bằng mấy điểm. Bạn nhỏ cao chừng 1,3 mét. */
  met(): number;
  /** Khoảng phải luôn nằm trọn trong hình: trái, trên, phải, dưới. Sân nhìn ngang thì `dưới` là mặt đất. */
  khung(): readonly [number, number, number, number];
  /** Sân nhìn ngang sâu ra trước, ra sau mấy mét. */
  sau?: number;
  /** Mặt đất và làng trải rộng tới đâu, khi máy quay chỉ cần nhìn quanh một nhóm nhỏ đang đi lại trong đó. */
  rong?(): readonly [number, number, number, number];
  /** Số này đổi thì máy quay nhảy thẳng tới chỗ mới chứ không lướt theo. */
  cat?(): number;
  /** Máy quay tự xoay theo người đang đi: góc cộng thêm vào góc người chơi xoay. */
  quay?(): number;
  /** Sân tròn thì không cần chừa bốn góc. */
  tron?: boolean;
  /** Máy đứng gần hơn mức thấy trọn sân bao nhiêu (1 là thấy trọn), và đi theo nhân vật nhiều hay ít (0 tới 1). */
  sat?: number; theo?: number;
  /** Người, vật cao tới mấy mét thì vẫn phải thấy. */
  cao?: number;
  /** Chừa mép trên, mép dưới cho bảng điểm, nút bấm: phần của chiều cao màn hình. */
  le?: readonly [number, number];
  /** Vạch vôi, hình vẽ trên mặt sân. */
  vach?(c: Ctx): void;
  /** Bày người và vật. `c` là tấm trong suốt nằm trên cùng, theo toạ độ màn hình. */
  ve(d: San3D, c: Ctx, dt: number): void;
}
export interface Cho { /** Chân cách mặt đất bao nhiêu điểm. */ cao?: number; /** Lùi ra sau (âm) hay ra trước, tính bằng điểm; chỉ cho sân nhìn ngang. */ z?: number; /** Mặt quay về hướng nào (rađian, 0 là về phía người xem). */ yaw?: number; /** Tay chân tính theo chính người ấy (x dương là bên phải của bạn ấy), dùng ở sân nhìn ngang. */ than?: boolean; /** Xoay người ngay theo `yaw`, không quay từ từ. */ gap?: boolean; /** Tên riêng, để hai bạn mặc giống nhau không đổi chỗ cho nhau. */ id?: string; /** Ngả cả người ra trước quanh bàn chân, rađian. */ do_?: number; /** Ngả cả người sang bên phải của bạn ấy, rađian. */ nghieng?: number; /** Sửa thêm vào dáng: chỗ hai bàn tay (thước 100 của tranh), khom, nói... */ dang?: Partial<Dang> }

interface NguoiSan { dung?: boolean; m: Mau; x: number; z: number; vx: number; vz: number; yaw: number; khung: number; moi: boolean; d: Dang | null; tuoi: boolean }
interface ConSan { s: ThuSong; goc: Group; x: number; z: number; v: number; nhip: number; yaw: number; khung: number; pha: number }
const V0 = new Vector3(), V1 = new Vector3(), V2 = new Vector3(), UP = new Vector3(0, 1, 0), Q0 = new Quaternion(), M0 = new Matrix4(), C0 = new Color();

const TRONG: Dang = { back: false, mood: 'vui', nham: false, yaw: 0, quay: 0, nga: 0, nhun: 0, tay: [null, null], nam: 0.4, chay: null, reo: false, bam: false, noi: false, theo: false };
/** Một loạt khối giống nhau vẽ một lần: thanh gậy, khúc dây, quả bóng. */
class Loat {
  readonly m: InstancedMesh; private i = 0; private n: number;
  constructor(g: BufferGeometry, n: number, vl: MeshLambertMaterial | MeshBasicMaterial | ReturnType<typeof toonUon>, bong = true) { this.n = n; this.m = new InstancedMesh(g, vl, n); this.m.frustumCulled = false; this.m.castShadow = bong; this.m.receiveShadow = false; this.m.count = 0; this.m.setColorAt(0, C0.set('#fff')); }
  mo() { this.i = 0; }
  them(m: Matrix4, mau: string) { if (this.i >= this.n) return; this.m.setMatrixAt(this.i, m); this.m.setColorAt(this.i++, C0.set(mau)); }
  dong() { this.m.count = this.i; this.m.visible = this.i > 0; if (this.i) { this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; } }
  don() { this.m.geometry.dispose(); (this.m.material as MeshBasicMaterial).dispose(); this.m.dispose(); }
}

export class Nguoi3 {
  private n: NguoiSan; private da = false;
  constructor(n: NguoiSan) { this.n = n; }
  get goc() { return this.n.m.goc; }
  private moi() { if (!this.da) { this.da = true; this.n.m.goc.updateMatrixWorld(true); } }
  /** Lòng bàn tay trái (0), phải (1) đang ở đâu trong sân (sân nhìn ngang thì trái, phải là theo người xem). */
  tay(i: 0 | 1): V3 { this.moi(); const p = this.n.m.n.long(this.n.d ? benTay(this.n.d, i) : i ? 'T' : 'P', V0); return [p.x, p.y, p.z]; }
  /** Một điểm tính theo người (mét, đứng thẳng, z là phía trước mặt) đang ở đâu trong sân. */
  diem(x: number, y: number, z: number): V3 { this.moi(); V0.set(x, y, z).applyMatrix4(this.n.m.goc.matrixWorld); return [V0.x, V0.y, V0.z]; }
}

export class San3D {
  readonly k: KhungDuong; private g: CanhSan | null = null; private w = 1; private h = 1; private so = 0;
  /** Tâm sân theo toạ độ trò, và bao nhiêu điểm một mét. */
  private x0 = 0; private y0 = 0; met = 60; private cu = '';
  private nen: Mesh | null = null; private tham: Mesh; private lang: { nhom: Group; ten: string; R: number; gen: Generator<void> | null } | null = null;
  /** Góc máy đang đứng và góc muốn tới, tính quanh sân; `ngua` là chúc xuống thêm bao nhiêu. */
  goc = 0; private dichGoc = 0; private ngua = 0; private dichNgua = 0; phong = 1;
  private D = 12; private ox = 0; private oy = 0; private tx = 0; private tz = 0; private coKhung = false; private catCu = 0; private cam_ = new Vector3(); private nhinT = new Vector3();
  private bo = new Map<string, NguoiSan[]>(); private thu_ = new Map<string, ConSan[]>(); private do_ = new Map<string, { o: Object3D; khung: number }[]>();
  private thanh: Loat; private cau: Loat; private bong: Loat; private c: Ctx | null = null; private dangLam = 0; private dem = 0; private demCu = 0; private xin = new Set<string>(); private t = 0; private dt = 0; private daNap = false;
  constructor(khung: HTMLElement) {
    const k = (this.k = new KhungDuong(khung)); k.anDuong = true;
    this.thanh = new Loat(new CylinderGeometry(1, 1, 1, 7), 900, toonUon({})); this.cau = new Loat(new SphereGeometry(1, 12, 9), 240, toonUon({}));
    this.bong = new Loat(new CircleGeometry(1, 18).rotateX(-PI / 2), 90, new MeshBasicMaterial({ transparent: true, opacity: 0.26, depthWrite: false }), false); this.bong.m.renderOrder = 2;
    const co = tamCo(), t = new CanvasTexture(co); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(14, 14); t.anisotropy = 4;
    this.tham = new Mesh(new CircleGeometry(84, 40).rotateX(-PI / 2), new MeshLambertMaterial({ map: t })); this.tham.receiveShadow = true; this.tham.position.y = -0.02; k.scene.add(this.tham, this.thanh.m, this.cau.m, this.bong.m);
  }

  // ---------- Đổi toạ độ ----------
  /** Toạ độ trò ra toạ độ sân (mét). */
  P(x: number, y: number, cao = 0, z = 0): V3 { const m = this.met; return this.g?.kieu === 'ngang' ? [(x - this.x0) / m, (this.y0 - y + cao) / m, z / m] : [(x - this.x0) / m, cao / m, (y - this.y0) / m]; }
  /** Điểm trong sân nằm ở đâu trên màn hình. */
  man(p: V3): [number, number, boolean] { return this.k.chieu(...p); }
  /** Ở chỗ ấy một mét dài mấy điểm trên màn. */
  tiLe(p: V3) { const c = this.k.cam; V2.set(...p).applyMatrix4(c.matrixWorldInverse); return this.h / 2 / tan((c.fov * PI) / 360) / max(0.5, -V2.z); }
  /** Ngón tay chạm vào chỗ nào của trò. */
  cham(px: number, py: number): readonly [number, number] {
    const m = this.met; if (this.g?.kieu === 'ngang') { const o = this.k.cam.position, s = sin(MAY.a), c = cos(MAY.a); V2.set((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5).unproject(this.k.cam).sub(o); const n = V2.x * s + V2.z * c; if (n > -1e-3) return [this.x0, this.y0]; const t = -(o.x * s + o.z * c) / n, X = o.x + V2.x * t, Z = o.z + V2.z * t; return [this.x0 + (abs(c) > 0.35 ? X : X * c - Z * s) * m, this.y0 - (o.y + V2.y * t) * m]; }
    const p = this.k.toiDat(px, py); if (!p) return [this.x0 - sin(MAY.a) * 40 * m, this.y0 - cos(MAY.a) * 40 * m]; return [this.x0 + p[0] * m, this.y0 + p[2] * m];
  }
  /** Chỗ hiện chữ bay: ngay trên đầu người đang đứng quanh đó. */
  choChu(x: number, y: number): [number, number] { const m = this.met, p = this.g?.kieu === 'ngang' ? this.P(x, y) : this.P(x, y + m * 0.9, m * ((this.g?.cao ?? 0) > 2 ? this.g!.cao! - 0.35 : 1.35)), q = this.man(p); const le = min(120, this.w * 0.29); return [kep(q[0], le, this.w - le), kep(q[1], 90, this.h - 60)]; }

  // ---------- Máy quay ----------
  xoay(da: number, du = 0) { this.dichGoc += da; this.dichNgua = kep(this.dichNgua + du, -0.62, 0.6); }
  get yen() { return abs(this.dichGoc - this.goc) < 0.004; }
  private datMay(dt: number, tam?: readonly [number, number]) {
    const g = this.g!, k = this.k, e = dt ? 1 - exp(-dt * 11) : 1; this.goc += (this.dichGoc - this.goc) * e; this.ngua += (this.dichNgua - this.ngua) * e; const qh = g.quay?.() ?? 0; MAY.a = this.goc + qh;
    const ngang = g.kieu === 'ngang', dung = this.w / this.h < 0.85, ch = kep(((g.nghieng ?? (ngang ? 11 : dung ? 47 : 40)) * PI) / 180 + this.ngua, ngang ? 0.05 : 0.3, 1.36), fov = dung ? 46 : 42, [a, b, c, d] = g.khung(), m = this.met;
    const hx = (c - a) / 2 / m, hz = ngang ? g.sau ?? 0.8 : (d - b) / 2 / m, cao = g.cao ?? (ngang ? (d - b) / m : 1.4), S = sin(MAY.a), C = cos(MAY.a), sp = sin(ch), cp = cos(ch), tY = tan((fov * PI) / 360), tX = tY * (this.w / this.h) * 0.95, [mt, mb] = g.le ?? (dung ? [0.17, 0.2] : [0.17, 0.08]), yG = tY * (mb - mt), yR = tY * (1 - mt - mb);
    for (let i = this.coKhung ? 3 : 14; i--;) { let x1 = 9, x2 = -9, y1 = 9, y2 = -9; for (let q = 0; q < (g.tron ? 16 : 8); q++) { const X = g.tron ? hx * cos((q >> 1) * PI / 4) : q & 1 ? hx : -hx, Y = (g.tron ? q & 1 : q & 2) ? cao : 0, Z = g.tron ? hz * sin((q >> 1) * PI / 4) : q & 4 ? hz : -hz, z = this.D - (X * S * cp + Y * sp + Z * C * cp), px = (X * C - Z * S - this.ox) / max(1, z), py = (-X * S * sp + Y * cp - Z * C * sp - this.oy) / max(1, z); x1 = min(x1, px); x2 = max(x2, px); y1 = min(y1, py); y2 = max(y2, py); } this.D = kep(this.D * max((x2 - x1) / (2 * tX), (y2 - y1) / (2 * yR)), 3, 60); this.ox += ((x1 + x2) / 2) * this.D; this.oy += ((y1 + y2) / 2 - yG) * this.D; }
    // Phóng to thì máy tiến lại gần và nhìn vào chỗ nhân vật
    const z = this.phong, lun = !dung && this.h < 480, sat = g.sat ?? (ngang ? 1 : dung ? 0.78 : lun ? 0.76 : 0.9), gan = min(1, kep(g.theo ?? (ngang ? 0 : dung ? 0.5 : lun ? 0.55 : 0.3), 0, 1) + kep((z - 1) / 0.8, 0, 1)), D = min((this.D * sat) / z, ngang ? (this.lang?.R ?? 20) - 1 : 40), q0 = D / this.D; let X = (C * this.ox - S * sp * this.oy) * q0, Y = cp * this.oy * q0, Z = (-S * this.ox - C * sp * this.oy) * q0;
    const q = tam ? this.P(tam[0], tam[1]) : [0, 0, 0], f = this.coKhung && dt ? 1 - exp(-dt * 5) : 1; this.tx += (q[0] - this.tx) * f; this.tz += (q[2] - this.tz) * f; X += this.tx * gan; Z += this.tz * gan; if (z > 1) Y += 0.5 * kep(z - 1, 0, 1);
    this.cam_.set(X + S * cp * D, max(0.4, Y + sp * D), Z + C * cp * D); this.coKhung = true; k.phong = 1; k.nhin([this.cam_.x, this.cam_.y, this.cam_.z], [X, Y, Z], fov, 0, 0); k.cam.position.copy(this.cam_); k.cam.fov = fov; k.cam.lookAt(X, Y, Z); this.nhinT.set(X, Y, Z); k.cam.updateProjectionMatrix(); k.cam.updateMatrixWorld();
  }

  // ---------- Mỗi khung hình ----------
  /** Trước khi trò tính: đặt sân, đặt máy. */
  mo(g: CanhSan, w: number, h: number, dt: number, tam?: readonly [number, number]) {
    const doi = this.g !== g; this.g = g; this.dt = dt; this.t += dt || 1 / 60; if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.k.co(w, h); this.coKhung = false; }
    const [a, b, c, d] = g.rong?.() ?? g.khung(), m = g.met(); this.met = m; this.x0 = (a + c) / 2; this.y0 = g.kieu === 'ngang' ? d : (b + d) / 2;
    const khoa = [a, b, c, d, m, g.nen, g.lang ?? 0, g.troi ?? 0].map((x) => (typeof x === 'number' ? Math.round(x) : x)).join(); if (doi) { this.dichGoc = g.goc ?? 0; this.goc = this.dichGoc; this.dichNgua = this.ngua = 0; }
    if (khoa !== this.cu || doi) { if (khoa !== this.cu) { this.cu = khoa; this.k.doiTroi(g.troi ?? 0, true); this.coKhung = false; this.datLang(); } this.veNen(); }
    const cat = g.cat?.() ?? 0; if (cat !== this.catCu) { this.catCu = cat; this.coKhung = false; }
    this.k.uonDuong(0, 9, -0.0011); this.datMay(dt, tam); this.so++; this.demCu = this.dem; this.dem = 0; this.dangLam = dt ? 1 : 3; this.thanh.mo(); this.cau.mo(); this.bong.mo();
  }
  /** Bày xong thì cất thứ thừa rồi vẽ. */
  dong(c: Ctx) {
    this.c = c; const g = this.g!; g.ve(this, c, this.dt); this.c = null;
    for (const ds of this.bo.values()) for (const n of ds) n.m.goc.visible = n.khung === this.so; for (const ds of this.thu_.values()) for (const n of ds) n.goc.visible = n.khung === this.so; for (const ds of this.do_.values()) for (const v of ds) v.o.visible = v.khung === this.so;
    this.thanh.dong(); this.cau.dong(); this.bong.dong(); const l = this.lang; if (l?.gen) { const t = performance.now(); do { if (l.gen.next().done) { l.gen = null; break; } } while (performance.now() - t < (this.dt ? 2 : 14)); } else if (!this.daNap && this.dangLam > 0) { this.daNap = true; this.k.napHinh(); }
    this.k.ve(-5, this.dt);
  }

  // ---------- Người ----------
  private lay(l: KidLook, x: number, z: number, id = ''): NguoiSan | null {
    const kh = khoaLook(l) + id; let ds = this.bo.get(kh); if (!ds) this.bo.set(kh, (ds = [])); let r: NguoiSan | null = null, xa = 1e9; for (const n of ds) { if (n.khung === this.so) continue; const e = hypot(n.x - x, n.z - z) + (n.khung === this.so - 1 ? 0 : 50); if (e < xa) { xa = e; r = n; } }
    if (!r) { if (this.dangLam <= 0) return null; this.dangLam--; const m = dungMau(l, nacVe() > 1 || this.demCu > 16 ? 2 : 1); if (!m) return null; m.goc.traverse((o) => { const q = o as Mesh; if (q.isMesh) { q.castShadow = true; q.receiveShadow = false; } }); this.k.scene.add(m.goc); r = { m, x, z, vx: 0, vz: 0, yaw: 0, khung: 0, moi: true, d: null, tuoi: false }; ds.push(r); this.daNap = false; }
    if (r.khung !== this.so - 1) { r.moi = r.dung = true; r.x = x; r.z = z; r.vx = r.vz = 0; } r.khung = this.so; return r;
  }
  private nguoi(x: number, y: number, h: number, l: KidLook, d: Dang, o: Cho, tu?: { ten: string; noi?: boolean; tay?: string; net?: string; t?: number }): Nguoi3 | null {
    const p = this.P(x, y, o.cao, o.z), n = this.lay(l, p[0], p[2], o.id); if (!n) return null; const m = n.m, dt = this.dt; if (o.dang) Object.assign(d, o.dang); if (o.yaw !== undefined) { d.yaw = o.yaw; d.back = cos(o.yaw) < 0; d.theo = false; }
    if (dt > 0) { const e = 1 - exp(-dt * 9); n.vx += ((p[0] - n.x) / dt - n.vx) * e; n.vz += ((p[2] - n.z) / dt - n.vz) * e; } n.x = p[0]; n.z = p[2]; const nhanh = hypot(n.vx, n.vz), dich = d.theo && d.chay !== null && nhanh > 0.45 ? atan2(n.vx, n.vz) : d.yaw;
    if (n.moi || o.gap) { n.yaw = dich; n.moi = false; } else n.yaw += gocNgan(dich - n.yaw) * (1 - exp(-dt * 11)); const yaw = (d.yaw = gocNgan(n.yaw)); if (d.theo && d.chay !== null) d.back = false;
    // Sân nhìn từ trên: chỗ hai tay, hai chân tính theo chính người ấy (x dương là bên phải của bạn ấy, luôn ở phía trước mặt) nên quay hướng nào cũng đúng. Sân nhìn ngang thì tính theo tranh.
    if (this.g!.kieu !== 'ngang' || o.than) { d.yaw = PI; d.theo = false; }
    if (!d.nham && d.chay === null && (this.t + m.lech * 0.37) % (3.1 + (m.lech % 5) * 0.4) < 0.12) d.nham = true;
    const s = h / this.met / (100 * m.u); m.goc.scale.setScalar(s); m.goc.position.set(...p); m.goc.rotation.set(0, yaw, 0); this.dem++;
    // Sân đông thì mỗi khung chỉ dời khớp cho nửa số bạn, còn chỗ đứng vẫn đi từng khung
    if (!n.d || this.demCu < 13 || !((this.dem + this.so) & 1) || n.dung) { n.dung = false; if (!tu) datDang(m, d, this.t); else { thaTayTu(m.n); for (const v of m.do_.values()) v.visible = false; cuChi(m.n, tu.ten, tu.t ?? this.t + m.lech, tu.noi, tu.tay); m.n.mat = VE_MAT[tu.net ?? 'vui2']; if (tu.noi) { const e = abs(sin(this.t * 7.3 + m.lech) * 0.6 + sin(this.t * 11.7) * 0.4); m.n.mat = { ...m.n.mat, ha: 0.1 + e * 0.55, cuoi: 0.5 }; } m.n.nhip(0); } }
    m.goc.rotation.set(o.do_ ?? 0, yaw, o.nghieng ?? 0, 'YXZ'); n.d = d;
    M0.makeScale((h / this.met) * 0.2, 1, (h / this.met) * 0.17).setPosition(p[0], (this.g!.kieu === 'ngang' ? 0 : 0) + 0.022, p[2]); this.bong.them(M0, '#1c0f08'); return new Nguoi3(n);
  }
  kid(x: number, y: number, h: number, l: KidLook, p: KidPose, o: Cho = {}) { return this.nguoi(x, y, h, l, dangKid(p), o); }
  deo(x: number, y: number, h: number, l: KidLook, p: Deo, o: Cho = {}) { return this.nguoi(x, y, h, l, dangDeo(p), o); }
  /** Dáng có sẵn trong tu-the.ts: ngoi, chum, cuoi, votay, vay, chong, keo, nhay, da, nem... `tay` là ghép dáng tay của kiểu khác. */
  tu(x: number, y: number, h: number, l: KidLook, ten: string, o: Cho & { noi?: boolean; tay?: string; net?: string; t?: number } = {}) { if (o.id?.startsWith('x') && this.khuat(this.P(x, y, 0, o.z))) return null; return this.nguoi(x, y, h, l, { ...TRONG, yaw: o.yaw ?? 0 }, { ...o, yaw: o.yaw ?? 0 }, { ten, noi: o.noi, tay: o.tay, net: o.net, t: o.t }); }
  /** Chỗ `p` nằm ngay trước ống kính, che mất người chơi: người đứng xem (tên riêng bắt đầu bằng x), cái trống ở đó thì tạm lánh đi. */
  khuat(p: V3) { const c = this.cam_, S = sin(MAY.a), C = cos(MAY.a), dx = p[0] - c.x, dz = p[2] - c.z, xa = -(dx * S + dz * C), ngang = abs(dx * C - dz * S), L = -((this.nhinT.x - c.x) * S + (this.nhinT.z - c.z) * C); return xa < L * 0.86 && (xa < 1 || ngang / xa < 0.2) && c.y + ((this.nhinT.y - c.y) * xa) / max(0.5, L) < 1.7; }
  /** Người đứng xem thành vòng cung cách tâm `R` mét, mặt quay vào tâm. Góc 0 là phía sau sân. */
  xem(so: number, R: number, vui: boolean, o: { tu?: number; den?: number; x?: number; y?: number; lech?: number } = {}) {
    const m = this.met, a0 = o.tu ?? -1, a1 = o.den ?? 1, ngang = this.g!.kieu === 'ngang';
    for (let i = 0; i < so; i++) { const a = so > 1 ? a0 + ((a1 - a0) * i) / (so - 1) : (a0 + a1) / 2, r = R + (i % 2) * 0.28, z = -cos(a) * r * m; this.tu((o.x ?? this.x0) + sin(a) * r * m, ngang ? this.y0 : (o.y ?? this.y0) + z, (1.2 + (i % 3) * 0.05) * m, NGUOI[4 + ((i * 3 + (o.lech ?? 0)) % 10)].look, vui ? 'reo' : i % 3 ? 'votay' : 'vay', { id: `xem${i}`, z: ngang ? z : 0, yaw: -a, noi: vui || i % 3 === 0, net: 'cuoi2' }); }
  }
  co(x: number, y: number, h: number, p: CoDang, o: Cho = {}) { return this.nguoi(x, y, h, LOOK_CO, dangCo(p), o); }

  // ---------- Con vật ----------
  /** `h` là chiều cao con vật tính bằng điểm; `dir` dương là quay sang phải, đang đi thì tự quay theo đường đi. */
  thu(x: number, y: number, h: number, dir: number, p: { ten: TenThu; viec?: ViecThu; mau?: string; net?: string; mieng?: number; gio?: number; nhay?: number; an?: boolean }, o: Cho = {}): Group | null {
    if (!coThu(p.ten)) { if (!this.xin.has(p.ten)) { this.xin.add(p.ten); void taiThu([p.ten]); } return null; }
    const kh = p.ten + (p.mau ?? '') + (o.id ?? ''), q = this.P(x, y, o.cao, o.z); let ds = this.thu_.get(kh); if (!ds) this.thu_.set(kh, (ds = [])); let r: ConSan | null = null, xa = 1e9; for (const n of ds) { if (n.khung === this.so) continue; const e = hypot(n.x - q[0], n.z - q[2]); if (e < xa) { xa = e; r = n; } }
    if (!r) { if (this.dangLam <= 0) return null; this.dangLam--; const s = new ThuSong(p.ten, { cao: 1, mau: p.mau, nhe: true }).coBong(), goc = new Group(); gomManh(s.b); goc.add(s.root); this.k.scene.add(goc); r = { s, goc, x: q[0], z: q[2], v: 0, nhip: Math.random(), yaw: 0, khung: 0, pha: Math.random() * 9 }; r.yaw = dir < 0 ? -1.2 : 1.2; ds.push(r); this.daNap = false; }
    const dt = this.dt, dx = q[0] - r.x, dz = q[2] - r.z, d = r.khung === this.so - 1 ? hypot(dx, dz) : 0; if (dt) r.v += (d / dt - r.v) * (1 - exp(-dt * 7)); r.nhip += d / ((h / this.met) * 1.15); const muon = o.yaw ?? (d > 1e-4 && r.v > 0.25 ? atan2(dx, dz) : r.yaw); r.yaw += gocNgan(muon - r.yaw) * (1 - exp(-dt * 8)); r.x = q[0]; r.z = q[2]; r.khung = this.so;
    const a = r.s, viec: ViecThu = p.viec ?? (r.v > 1.6 ? 'chay' : r.v > 0.15 ? 'di' : (p.an ?? true) && !p.mieng && sin((this.t + r.pha) * 0.41) > 0.15 ? 'an' : 'dung'), t = this.t + r.pha; a.net = p.net ?? 'binh'; a.viec = viec; a.v = viec === 'chay' ? 4 : 1; a.gio = p.gio ?? 0; a.nhay = p.nhay ?? 0; a.mieng = p.mieng ? p.mieng * (0.45 + 0.55 * abs(sin(t * 8.3))) : 0; a.luc(t, viec === 'di' || viec === 'chay' ? r.nhip : t);
    r.goc.position.set(...q); r.goc.rotation.y = r.yaw; r.goc.scale.setScalar(h / this.met); return r.goc;
  }

  // ---------- Đồ vật ----------
  private kho<T extends Object3D>(kh: string, tao: () => T): T { let ds = this.do_.get(kh); if (!ds) this.do_.set(kh, (ds = [])); let v = ds.find((q) => q.khung !== this.so); if (!v) { v = { o: tao(), khung: 0 }; this.k.scene.add(v.o); ds.push(v); } v.khung = this.so; return v.o as T; }
  /** Món đồ nặn sẵn: lần đầu gọi `ve` để nặn, sau đó chỉ đổi chỗ. `g` là ba góc xoay (x, y, z). */
  vat(ten: string, ve: (c: Clay) => void, p: V3, g: number | readonly [number, number, number] = 0, s: number | readonly [number, number, number] = 1): Object3D { const o = this.kho('v' + ten, () => { const c = new Clay(); ve(c); return luoi(c); }); o.position.set(...p); o.rotation.order = 'YXZ'; if (typeof g === 'number') o.rotation.set(0, g, 0); else o.rotation.set(...g); if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s); return o; }
  /** Đồ vật tự dựng (lon, dép, quả quay đã tải sẵn): `tao` chỉ gọi một lần. */
  mon(ten: string, tao: () => Object3D, p: V3, g: readonly [number, number, number] = [0, 0, 0], s = 1): Object3D { const o = this.kho('m' + ten, () => { const v = tao(), n = new Group(); n.add(v); return n; }); o.position.set(...p); o.rotation.order = 'YXZ'; o.rotation.set(...g); o.scale.setScalar(s); return o; }
  /** Đồ chụp từ vật thật: lon, dép, quả quay, miếng ngói, niêu, bưởi. Chưa tải xong thì trả về null. */
  monThat(ten: TenVat, p: V3, g: readonly [number, number, number] = [0, 0, 0], s = 1) { if (!coVat(ten)) { if (!this.xin.has(ten)) { this.xin.add(ten); void taiVat([ten]); } return null; } return this.mon(ten, () => dungVat(ten, { mau: ['#c23a24', '#ffd23f'], day: true }), p, g, s); }
  /** Tô kín một ô chữ nhật trên mặt sân, tính theo toạ độ trò. */
  o(x: number, y: number, w: number, h: number, mau: string, mo = 0.6) { this.vet(this.P(x + w / 2, y), this.P(x + w / 2, y + h), w / this.met, mau, mo); }
  /** Thanh tròn nối hai điểm (mét): gậy, sào, cọc. */
  gay(a: V3, b: V3, r: number, mau: string) { V0.set(...a); V1.set(...b).sub(V0); const l = V1.length(); if (l < 1e-4) return; V0.addScaledVector(V1, 0.5); M0.compose(V0, Q0.setFromUnitVectors(UP, V1.divideScalar(l)), V2.set(r, l, r)); this.thanh.them(M0, mau); }
  /** Dây mềm đi qua các điểm. */
  day(ps: readonly V3[], r: number, mau: string) { for (let i = 1; i < ps.length; i++) { this.gay(ps[i - 1], ps[i], r, mau); if (i < ps.length - 1 && r > 0.012) this.qua(ps[i], r, mau); } }
  /** Cung tròn nằm trên mặt đất quanh `p`, dài `k` phần vòng (0 tới 1), như đồng hồ sức. */
  cung(p: V3, r: number, k: number, mau: string, day = 0.02) { const n = Math.round(30 * kep(k, 0, 1)); for (let i = 0; i < n; i++) { const a = (i / 30) * TAU, b = ((i + 1) / 30) * TAU; this.gay([p[0] + sin(a) * r, 0.03, p[2] - cos(a) * r], [p[0] + sin(b) * r, 0.03, p[2] - cos(b) * r], day, mau); } }
  /** Dây võng giữa hai điểm, `vong` là chỗ giữa hạ xuống mấy mét. */
  dayVong(a: V3, b: V3, vong: number, r: number, mau: string, n = 12) { this.day(Array.from({ length: n + 1 }, (_, i): V3 => { const k = i / n; return [a[0] + (b[0] - a[0]) * k, max(0.02, a[1] + (b[1] - a[1]) * k - sin(k * PI) * vong), a[2] + (b[2] - a[2]) * k]; }), r, mau); }
  qua(p: V3, r: number | readonly [number, number, number], mau: string) { M0.makeScale(...((typeof r === 'number' ? [r, r, r] : r) as V3)).setPosition(...p); this.cau.them(M0, mau); }
  /** Bóng mờ dưới chân một vật. */
  bongDat(p: V3, r: number) { M0.makeScale(r, 1, r).setPosition(p[0], 0.024, p[2]); this.bong.them(M0, '#1c0f08'); }
  /** Vòng sáng trên mặt đất, bán kính `r` mét; `day` là bề dày của vòng, bằng `r` thì là hình tròn đặc. */
  vong(p: V3, r: number, mau: string, day = 0.07, mo = 0.95, y = 0.03) { const t = Math.round(kep(1 - day / r, 0, 0.98) * 50) / 50, o = this.kho(`o${t}`, () => { const m = new Mesh(new RingGeometry(t, 1, 44).rotateX(-PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide })); m.renderOrder = 3; return m; }); o.position.set(p[0], (this.g!.kieu === 'ngang' ? p[1] : 0) + y, p[2]); o.scale.set(r, 1, r); const v = o.material as MeshBasicMaterial; v.color.set(mau); v.opacity = mo; }
  /** Vệt thẳng trên mặt đất từ `a` tới `b`; `dut` là vẽ từng đoạn đứt. */
  vet(a: V3, b: V3, rong: number, mau: string, mo = 0.9, dut = 0) { const L = hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.01) return; const n = dut ? max(1, Math.round(L / (dut * 2))) : 1; for (let i = 0; i < n; i++) { const o = this.kho('vet', () => { const m = new Mesh(new PlaneGeometry(1, 1).rotateX(-PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide })); m.renderOrder = 3; return m; }), k = dut ? (i + 0.25) / n : 0.5; o.position.set(a[0] + (b[0] - a[0]) * k, 0.032, a[2] + (b[2] - a[2]) * k); o.rotation.y = atan2(b[0] - a[0], b[2] - a[2]); o.scale.set(rong, 1, dut ? L / n / 2 : L); const v = o.material as MeshBasicMaterial; v.color.set(mau); v.opacity = mo; } }
  /** Mũi tên chỉ hướng `g` nằm trên mặt đất. */
  mui(p: V3, g: number, dai: number, mau: string, mo = 0.95) { const b: V3 = [p[0] + sin(g) * dai, 0, p[2] + cos(g) * dai]; this.vet(p, [p[0] + sin(g) * dai * 0.62, 0, p[2] + cos(g) * dai * 0.62], dai * 0.14, mau, mo); const o = this.kho('mui', () => { const m = new Mesh(new CircleGeometry(1, 3).rotateX(-PI / 2).rotateY(-PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide })); m.renderOrder = 3; return m; }); o.position.set((p[0] + sin(g) * dai * 0.7 + b[0]) / 2 - sin(g) * dai * 0.06, 0.033, (p[2] + cos(g) * dai * 0.7 + b[2]) / 2 - cos(g) * dai * 0.06); o.rotation.y = g; o.scale.setScalar(dai * 0.24); const v = o.material as MeshBasicMaterial; v.color.set(mau); v.opacity = mo; }
  /** Mũi vàng nhún nhảy chỉ vào một chỗ; `cao` là mấy mét so với đất. */
  chi(p: V3, cao = 1) { this.vat('chi', muiChi, [p[0], p[1] + cao + abs(sin(this.t * 4)) * 0.18, p[2]], this.t * 2); }
  /** Bụi bay lên ở chỗ (x, y) của trò. */
  bui(x: number, y: number, n: number, mau = '#d9b98c', cao = 0) { const p = this.P(x, y, cao); if (this.g?.kieu === 'ngang') p[1] = max(0, p[1]); for (let i = 0; i < min(n, 14); i++) { const a = Math.random() * TAU, v = 0.4 + Math.random() * 1.1; this.k.tron.them(p[0], p[1] + 0.06, p[2], cos(a) * v, 0.5 + Math.random() * 1.1, sin(a) * v, 0.04 + Math.random() * 0.06, mau, 0.45 + Math.random() * 0.3, 3); } }
  /** Giấy màu, lá tung lên. */
  hoa(p: V3, n: number, mau: readonly string[] = ['#ffd23f', '#e8573f', '#4f9a7a', '#fffdf6']) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 0.5 + Math.random() * 1.6; this.k.det.them(p[0], p[1], p[2], cos(a) * v, 2 + Math.random() * 2, sin(a) * v, 0.06 + Math.random() * 0.05, mau[i % mau.length], 1.4 + Math.random(), 5); } }

  // ---------- Chữ ----------
  /** Chữ viền nằm trên đầu một điểm trong sân. */
  chu(s: string, p: V3, co = 18, mau = '#fffdf6') { const q = this.man(p); if (!q[2] || !this.c || q[0] < -24 || q[0] > this.w + 24) return; chuVien(this.c, s, kep(q[0], 30, this.w - 30), q[1], co, mau); }

  // ---------- Nền và làng ----------
  veNen() {
    const g = this.g!, k = this.k, [a, b, c, d] = g.rong?.() ?? g.khung(), m = this.met, le = g.kieu === 'ngang' ? 2.4 : 1.7, X = (c - a) / 2 / m + le, Z = (g.kieu === 'ngang' ? max(g.sau ?? 0.8, 1.6) : (d - b) / 2 / m) + le, px = min(130, 1900 / max(X, Z) / 2);
    const el = document.createElement('canvas'); el.width = Math.ceil(X * 2 * px); el.height = Math.ceil(Z * 2 * px); const x = el.getContext('2d')!; veSan(x, el.width, el.height, px, g.nen, le); if (g.vach) { x.save(); x.translate(el.width / 2, el.height / 2); const s = px / m; x.scale(s, s); x.translate(-this.x0, g.kieu === 'ngang' ? 0 : -this.y0); g.vach(x as unknown as Ctx); x.restore(); }
    const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; if (this.nen) { k.bo(this.nen); const v = this.nen.material as MeshLambertMaterial; v.map?.dispose(); v.dispose(); }
    this.nen = new Mesh(new PlaneGeometry(X * 2, Z * 2).rotateX(-PI / 2), new MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })); this.nen.receiveShadow = true; this.nen.renderOrder = 1; this.nen.position.y = 0.004; k.scene.add(this.nen); this.daNap = false;
  }
  private datLang() {
    const g = this.g!, [a, b, c, d] = g.rong?.() ?? g.khung(), m = this.met, hx = (c - a) / 2 / m, hz = g.kieu === 'ngang' ? g.sau ?? 0.8 : (d - b) / 2 / m, R0 = hypot(hx, hz) + 2.6; let R = R0; if (g.kieu === 'ngang') { const tY = tan((23 * PI) / 180), tX = tY * (this.w / this.h) * 0.95; R = max(R0, hx / tX + hz, ((d - b) / m) / 2 / tY / 0.72) + 2.5; } R = Math.ceil(min(R, 32)); const ten = `${g.lang ?? 'dinh'}`;
    if (this.lang && this.lang.ten === ten && abs(this.lang.R - R) < 0.6) return; if (this.lang) { this.k.scene.remove(this.lang.nhom); this.lang.nhom.traverse((o) => { if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose(); }); this.k.donThu(); }
    const nhom = new Group(); this.k.scene.add(nhom); this.lang = { nhom, ten, R, gen: dungLang(this.k, nhom, (g.lang ?? 'dinh') as KieuLang, R, hx, hz) };
  }
  get langXong() { return !!this.lang && !this.lang.gen; }

  chup(c: CanvasRenderingContext2D, w: number, h: number) { this.k.chup(c, w, h); }
  cham3() { this.k.cham(); }
  stop() { MAY.a = 0; for (const ds of this.bo.values()) for (const n of ds) n.m.n.don(); for (const ds of this.thu_.values()) for (const n of ds) n.s.don(); for (const l of [this.thanh, this.cau, this.bong]) l.don(); this.k.stop(); }
}
