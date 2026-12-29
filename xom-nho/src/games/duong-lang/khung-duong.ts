// Khung vẽ của đường làng: máy quay, trời, nắng, bóng đổ, từng khúc đường nối nhau, chướng ngại, đồ nhặt và bụi bay.
import { nhaChung } from '../../nguoi/kho.ts';
import { BackSide, Box3, CanvasTexture, Color, DirectionalLight, DoubleSide, Fog, Frustum, Group, HemisphereLight, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MirroredRepeatWrapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SphereGeometry, SRGBColorSpace, Texture, Vector3, WebGLRenderer, Euler, Object3D, type Material } from 'three';
import { bam, batBong, datCo, gocPhong, khoiSoat } from '../../engine/do-hoa.ts';
import { mayYeu, nacVe, net3D } from '../../engine/loop.ts';
import { clamp } from '../../engine/util.ts';
import { Clay, dungChung, ink, type V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { TRE } from '../../stories/models.ts';
import { hat } from '../tron-tim-xom/mon.ts';
import { BIEN, KHUC, NHO, QUY, VE, bienRe, cauTre, congLang, dich, khucDan, raoCao, type MonNho, type TenQuy, type Vung } from './canh.ts';
import { MON } from '../tron-tim-xom/mon.ts';
import { LAN, VAT, XA, type Do, type Duong, type Moc, type TenVat, type Vat } from './luat-chay.ts';
import { Cho, Nguoi, type Dang, type GiongCho } from './nguoi3d.ts';
import { gomManh } from '../../thu/gom.ts';
import { coThu } from '../../thu/kho-thu.ts';
import { ThuSong, TuDo, type ViecThu } from '../../thu/song.ts';
import type { TenThu } from '../../thu/thu.ts';
import { cong, luoi, muc, sotSang, toonUon, uon } from './vat-lieu.ts';

const { PI, sin, cos, abs, min, max, floor, random, hypot } = Math, TAU = PI * 2;
/** Các kiểu trời: chiều hè, hoàng hôn, sau cơn mưa, đêm trăng, đêm khuya. */
export const TROI = [
  { ten: 'Chiều hè', tren: '#58b4e6', giua: '#a9dcf0', chan: '#f8ecc4', nui: ['#9fc6bf', '#7fb08c'], nang: '#fff0cf', manh: 2.5, bau: '#e9f6ff', dat: '#dcb488', nen: 1.75, may: '#ffffff', mt: [0.2, 0.34, '#fff6d0'], goc: [7, 13, 6] },
  { ten: 'Hoàng hôn', tren: '#6a6fb5', giua: '#f0a07a', chan: '#ffd9a0', nui: ['#b98a96', '#8f6f7c'], nang: '#ffc98a', manh: 2.6, bau: '#ffe1cf', dat: '#c98f78', nen: 1.6, may: '#ffd9c0', mt: [0.5, 0.1, '#ffef9f'], goc: [9, 9, -3] },
  { ten: 'Sau mưa', tren: '#6fc3d9', giua: '#bfe9e6', chan: '#eef6dc', nui: ['#93c4b4', '#6fa98a'], nang: '#fffbe6', manh: 2.35, bau: '#ecfbff', dat: '#bfb488', nen: 1.85, may: '#ffffff', mt: [0.75, 0.4, '#fffbe0'], goc: [-7, 14, 5] },
  { ten: 'Đêm trăng', tren: '#141f4d', giua: '#2c4684', chan: '#5d7fb0', nui: ['#33507f', '#2a4166'], nang: '#cfe0ff', manh: 1.55, bau: '#b9cfff', dat: '#5a6690', nen: 1.35, may: '#7f97c9', mt: [0.5, 0.42, '#fff8dc'], goc: [-6, 13, 7] },
  /* Đêm tối hơn cho đèn dầu, đèn lồng nổi lên. Chỉ trò Thả diều dùng, các trò 9x chọn trong bốn kiểu trên. */ { ten: 'Đêm khuya', tren: '#0b1233', giua: '#182551', chan: '#33497c', nui: ['#22345f', '#1a294d'], nang: '#b9ccf6', manh: 1.0, bau: '#93a9e2', dat: '#4a5380', nen: 0.98, may: '#5a70a4', mt: [0.5, 0.42, '#fff8dc'], goc: [-6, 13, 7] },
] as const;

/** `trong`: trời để xoay nhìn khắp bốn phía, không vẽ sẵn mặt trời, cầu vồng vì ảnh lặp lại hai lần quanh vòm. */
function anhTroi(so: number, trong = false) {
  const o = TROI[so], el = document.createElement('canvas'), W = el.width = 2048, H = el.height = 768, c = el.getContext('2d')!, r = hat(33 + so), chan = H * 0.62; // chân trời ở 62% chiều cao ảnh
  const g = c.createLinearGradient(0, 0, 0, chan); g.addColorStop(0, o.tren); g.addColorStop(0.6, o.giua); g.addColorStop(1, o.chan); c.fillStyle = g; c.fillRect(0, 0, W, chan + 2); c.fillStyle = o.chan; c.fillRect(0, chan, W, H);
  if (so >= 3) for (let i = 0; i < 170; i++) { c.globalAlpha = 0.35 + r() * 0.65; c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(r() * W, r() * chan * 0.8, 0.8 + r() * 1.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (!trong) { const mx = o.mt[0] * W, my = chan * (1 - o.mt[1] * 1.35), q = c.createRadialGradient(mx, my, 6, mx, my, 260); q.addColorStop(0, o.mt[2]); q.addColorStop(0.16, `${o.mt[2]}b0`); q.addColorStop(1, `${o.mt[2]}00`); c.fillStyle = q; c.fillRect(0, 0, W, chan); c.fillStyle = o.mt[2]; c.beginPath(); c.arc(mx, my, 40, 0, TAU); c.fill(); }
  if (so === 2 && !trong) ['#f07a7a', '#f7b267', '#fbe77a', '#9fe08a', '#7fc4f0', '#b79be8'].forEach((m, i) => { c.globalAlpha = 0.5; c.strokeStyle = m; c.lineWidth = 11; c.beginPath(); c.arc(W * 0.3, chan + 40, 330 - i * 11, PI, TAU); c.stroke(); }); c.globalAlpha = 1;
  for (let i = 0; i < 15; i++) { // mây bông: bụng phẳng, lưng nhiều múi
    const x = r() * W, y = chan * (0.2 + r() * 0.52), s = 9 + r() * 15, n = 5 + floor(r() * 3); c.save(); c.beginPath(); c.rect(x - s * 9, y - s * 6, s * 18, s * 6.2); c.clip();
    for (const [m, dy, al] of [[so === 3 ? '#5a72a8' : so === 4 ? '#3b4d80' : so === 1 ? '#e79a8c' : '#cfe6ee', 0, 0.9], [o.may, -s * 0.34, 1]] as const) { c.fillStyle = m; c.globalAlpha = (so >= 3 ? 0.35 : 1) * al; c.beginPath(); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, q2 = s * (0.55 + sin(u * PI) * 0.75 + r() * 0.1), px = x + (u - 0.5) * n * s * 1.05; c.moveTo(px + q2, y); c.arc(px, y + dy - q2 * 0.35, q2, 0, TAU); } c.fill(); } c.restore(); } c.globalAlpha = 1;
  o.nui.forEach((m, k) => { c.fillStyle = m; c.beginPath(); c.moveTo(0, chan + 4); for (let x = 0; x <= W; x += 8) c.lineTo(x, chan - (k ? 9 : 20) - abs(sin(x * (k ? 0.0123 : 0.0061) + k * 2)) * (k ? 16 : 36) - abs(sin(x * 0.0245 + k)) * (k ? 7 : 11) - abs(sin(x * 0.0736)) * 3); c.lineTo(W, chan + 4); c.fill(); });
  const s = c.createLinearGradient(0, chan - 60, 0, chan + 4); s.addColorStop(0, `${o.chan}00`); s.addColorStop(1, o.chan); c.fillStyle = s; c.fillRect(0, chan - 60, W, 66);
  const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.wrapS = MirroredRepeatWrapping; t.repeat.x = 2; return t;
}

interface Hat { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; dai: number; co: number; g: number; mau: Color; xoay: number }
/** Bụi, giọt nước, bùn bắn (khối tròn) và lông gà, giấy màu, lá (mảnh dẹt). */
class DamHat {
  readonly m: InstancedMesh; private d: Hat[] = []; private i = 0; private q = new Quaternion(); private e = new Euler(); private mt = new Matrix4(); private p = new Vector3(); private s = new Vector3(); private n: number; private det: boolean;
  constructor(n: number, det: boolean) { this.n = n; this.det = det; this.m = new InstancedMesh(det ? new PlaneGeometry(1, 0.62) : new SphereGeometry(1, 7, 5), toonUon({ side: DoubleSide }), n); this.m.frustumCulled = false; this.m.castShadow = false; const mau = new Color('#fff'); this.mt.makeScale(0, 0, 0); for (let i = 0; i < n; i++) { this.d.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 9, dai: 1, co: 1, g: 9, mau: new Color(), xoay: 0 }); this.m.setColorAt(i, mau); this.m.setMatrixAt(i, this.mt); } }
  them(x: number, y: number, z: number, vx: number, vy: number, vz: number, co: number, mau: string, dai = 0.7, g = 9) { const h = this.d[this.i = (this.i + 1) % this.n]; h.x = x; h.y = y; h.z = z; h.vx = vx; h.vy = vy; h.vz = vz; h.co = co; h.t = 0; h.dai = dai; h.g = g; h.xoay = random() * 9; h.mau.set(mau); this.m.setColorAt(this.i, h.mau); if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
  buoc(dt: number) { this.d.forEach((h, i) => { if (h.t >= h.dai) { if (h.co) { h.co = 0; this.mt.makeScale(0, 0, 0); this.m.setMatrixAt(i, this.mt); } return; } h.t += dt; h.vy -= h.g * dt; if (this.det) { h.vx *= 1 - dt * 1.6; h.vz *= 1 - dt * 1.6; h.vy = max(h.vy, -1.5); h.x += sin(h.t * 5 + h.xoay) * dt * 0.5; } h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; if (h.y < 0.03) { h.y = 0.03; h.vy *= -0.25; h.vx *= 0.6; h.vz *= 0.6; } const k = h.co * (this.det ? min(1, (h.dai - h.t) * 4) : (1 - (h.t / h.dai) ** 2) * (0.6 + h.t)); this.e.set(this.det ? h.t * 6 + h.xoay : 0, h.xoay + h.t * 3, this.det ? h.t * 4 : 0); this.mt.compose(this.p.set(h.x, h.y, h.z), this.q.setFromEuler(this.e), this.s.set(k, k, k)); this.m.setMatrixAt(i, this.mt); }); this.m.instanceMatrix.needsUpdate = true; }
  don() { this.m.geometry.dispose(); (this.m.material as MeshBasicMaterial).dispose(); this.m.dispose(); }
}

/** Người phụ dọc đường: gánh hàng rong, đạp xe. */
const GANH: Dang[] = [{ lon: true, ao: '#7a4a5c', quan: '#2f2a33', mu: 'non', nu: true, toc: 'bui', cao: 1.78 }, { lon: true, ao: '#4f6d7a', quan: '#3b3f4a', mu: 'non', cao: 1.85 }];
const quangGanh = (c: Clay) => { c.at(0, 1.42, 0, 0, 1, () => c.rope('#b98f45', [[0, -0.05, -0.95], [0, 0.05, -0.4], [0, 0.07, 0], [0, 0.05, 0.4], [0, -0.05, 0.95]], 0.026)); for (const q of [-1, 1]) c.at(0, 0, q * 0.95, 0, 1, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.8; c.bar('#d9c08a', [0, 1.36, 0], [cos(a) * 0.27, 0.5, sin(a) * 0.27], 0.01, 0.01, 4); } c.cyl(TRE, 0.31, 0.2, 0.2, 0, 0.32, 0, 14); for (let i = 0; i < 7; i++) c.ball(['#e8553a', '#f2a23c', '#7fb552'][(i + (q > 0 ? 1 : 0)) % 3], cos(i * 2.4) * 0.15, 0.56 + (i % 2) * 0.05, sin(i * 2.4) * 0.15, 0.085, 0.085, 0.085, 1); }); };

const DAN_GA: [TenThu, number][] = [['ga', 0.72], ['gamai', 0.58], ['gacon', 0.32], ['gamai', 0.54], ['gacon', 0.3]];
interface GaCon { o: Object3D; x: number; y: number; z: number; vx: number; vy: number; vz: number; bay: boolean; t: number; s?: ThuSong; td?: TuDo }
/** Người bán hàng ngoài chợ. */
const BAN_HANG: Dang[] = [...GANH, { lon: true, ao: '#8f5a3c', quan: '#2f2a33', nu: true, toc: 'bui', cao: 1.72 }];
interface NguoiCho { s: number; x: number; i: number; ng: Nguoi | null; t: number }
interface Hien { o: Object3D; v: Vat; key: string; ng?: Nguoi; ga?: GaCon[]; thu?: ThuSong }
/** Cách thả một con vật sống: cao mấy mét, ở đâu, đi loanh quanh bao xa, hay làm gì. */
export interface Tha { cao: number; x: number; y?: number; z: number; g?: number; mau?: string; r?: number; v?: number; viec?: ViecThu[]; di?: ViecThu; nhe?: boolean; bong?: boolean }

export interface Dan { nho: MonNho; moi: TenQuy; /** Kỷ vật của từng khung ảnh, xem `Do.anh`. */ ky?: Record<number, (c: Clay) => void> }
/** Cách nặn một khúc đường. Khúc nào nặng thì là hàm sinh, nghỉ tay ở mỗi `yield` để khung hình không khựng. */
export type VeKhuc = (c: Clay) => void | Generator<void>;
/** Đường võng nhẹ xuống phía chân trời; lên đê, xuống dốc thì cộng thêm vào đây. */
const VONG = 0.0011;
/** Đống rơm để nấp nằm cách tim đường và cách mốc chừng này mét. */
export const ROM_X = 3.35, ROM_S = 0.2;

export class KhungDuong {
  readonly canvas = document.createElement('canvas'); readonly scene = new Scene(); readonly cam = new PerspectiveCamera(60, 1, 0.4, 170); private gl: WebGLRenderer; private fog = new Fog('#fff', 30, 78); private sun = new DirectionalLight('#fff', 2); private bau = new HemisphereLight('#fff', '#ccc', 1.7);
  private vom: Mesh; private troi = -1; private khucs = new Map<string, Mesh>(); private dangHien = new Set<Mesh>(); private nguon: (i: number) => [string, VeKhuc] = (i) => this.khucVung('lang', i); private choXay: [string, VeKhuc][] = []; private dangXay: { k: string; c: Clay; g: Generator<void> } | null = null;
  private hinh = new Map<string, Mesh>(); private kho = new Map<string, Object3D[]>(); private hien: Hien[] = []; private doHien = new Map<Do, Object3D>(); private phu: Hien[] = []; /** Người bán hàng hai bên chợ. */ cho_: NguoiCho[] = []; duong: Duong | null = null; private dan: Dan = { nho: 'bi', moi: 'xuong' }; private cuaDich: Mesh | null = null; private khoNguoi: Nguoi[] = [];
  private demNguoi = 0; readonly tron = new DamHat(120, false); readonly det = new DamHat(110, true); private w = 1; private h = 1; private p = new Vector3(); private uonV = new Vector3(); private boNguoi = new Set<Nguoi>(); private boCho = new Set<Cho>(); private quay = { p: new Vector3(0, 4, 8), t: new Vector3(), fov: 60, /** Chỗ định tới ở khung hình trước. */ p0: new Vector3(), t0: new Vector3() }; private t1 = new Vector3(); /** Người chơi đang phóng to mấy lần: 1 là bình thường, nhỏ hơn 1 là lùi ra xa. */ phong = 1; private lac = 0; tam = 0; private congDich = 0; private nhom = new Group();
  constructor(khung: HTMLElement) {
    this.gl = new WebGLRenderer({ canvas: this.canvas, antialias: !mayYeu(), powerPreference: 'high-performance' }); khung.insertBefore(this.canvas, khung.lastElementChild); khoiSoat(this.gl); this.gl.outputColorSpace = SRGBColorSpace; this.gl.shadowMap.enabled = nacVe() < 2; this.gl.shadowMap.type = PCFShadowMap;
    muc.visible = ink.visible = nacVe() < 3; const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.05; Object.assign(s.shadow.camera, { left: -13, right: 13, top: 24, bottom: -14, near: 1, far: 60 }); this.scene.add(s, s.target, this.bau, this.tron.m, this.det.m, this.nhom); this.scene.fog = this.fog;
    this.vom = new Mesh(new SphereGeometry(140, 40, 14, 0, TAU, PI * 0.12, PI * 0.6), new MeshBasicMaterial({ side: BackSide, fog: false, depthWrite: false })); this.vom.renderOrder = -5; this.vom.frustumCulled = false; this.scene.add(this.vom);
  }
  doiTroi(so: number, trong = false) { if (so === this.troi && trong === this.troiTrong) return; this.troi = so; this.troiTrong = trong; const o = TROI[so], v = this.vom.material as MeshBasicMaterial; v.map?.dispose(); v.map = anhTroi(so, trong); v.needsUpdate = true; this.fog.color.set(o.chan); this.scene.background = new Color(o.chan); muc.uniforms.fog.value = new Color(o.chan); ink.uniforms.fog.value = new Color(o.chan); this.sun.color.set(o.nang); this.sun.intensity = o.manh; this.bau.color.set(o.bau); this.bau.groundColor.set(o.dat); this.bau.intensity = o.nen; }
  private troiTrong = false;
  get dem() { return this.troi >= 3; }
  /** Sương bắt đầu từ đâu, dày hẳn ở đâu. */ private suong: [number, number] = [34, 80];
  /** Máy đang ở trên cao nhìn xuống: thấy xa hơn, bóng đổ rộng hơn, bỏ nét mực, và chọn khúc đường theo đúng khung nhìn. */ private tren = false; private khungNhin = new Frustum(); private hop = new Box3(); private mt4 = new Matrix4();
  /** Mỗi khúc trải ra hai bên bao xa. */ bienKhuc = 30;
  /** `xa` là sương lùi ra bao nhiêu phần: cảnh nào không có đất ở xa thì để nhỏ. */
  nhinTren(k: number, xa = 1) { const t = k > 0.02; this.suong = [34 + 42 * k * xa, 80 + 108 * k * xa]; if (t === this.tren) return; this.tren = t; this.cam.far = t ? 330 : 170; const R = t ? 34 : 13; Object.assign(this.sun.shadow.camera, { left: -R, right: R, top: t ? 38 : 24, bottom: t ? -34 : -14, far: t ? 90 : 60 }); this.sun.shadow.camera.updateProjectionMatrix(); }
  /** Đường đi qua những vùng nào. Xây dần từng khúc để máy yếu không khựng. */
  doiVung(f: (i: number) => Vung, dai: number) { this.datNguon((i) => this.khucVung(f(i), i)); const n = Math.ceil(dai / KHUC) + 2; this.sapXay(-2, n, true); let cho = false; for (let i = -2; i <= n; i++) cho ||= f(i).startsWith('cho'); this.choDan = cho && !this.khoNguoi.length ? (mayYeu() ? BAN_HANG : [...BAN_HANG, ...BAN_HANG]).slice() : []; }
  /** Một trong sáu khúc quen của vùng `v`. */
  khucVung(v: Vung, i: number): [string, VeKhuc] { const so = (((i % 6) + 6) % 6) % (BIEN[v] ?? 6); return [`${v}${so}`, (c) => khucDan(c, v, so)]; }
  /** Đường không theo vùng mà do trò tự chỉ: khúc thứ `i` tên gì, nặn ra sao. Cùng tên thì dùng chung một lưới. */
  datNguon(f: (i: number) => [string, VeKhuc]) { this.nguon = f; this.choXay = []; this.dangXay = null; }
  /** Xếp hàng chờ nặn những khúc từ `a` tới `b`. `bo` là vứt luôn các khúc không còn dùng, trừ những tên có trong `giu`. */
  sapXay(a: number, b: number, bo = false, giu?: Set<string>) { const co = new Set<string>(giu); for (let i = a; i <= b; i++) { const [k, ve] = this.nguon(i); if (!co.has(k) && !this.khucs.has(k) && this.dangXay?.k !== k && !this.choXay.some((x) => x[0] === k)) this.choXay.push([k, ve]); co.add(k); } if (bo) for (const [k, m] of this.khucs) if (!co.has(k.replace(/\*+$/, ''))) { this.nhom.remove(m); if (!m.userData.sao) this.bo(m); this.khucs.delete(k); this.dangHien.delete(m); } }
  /** Người gánh hàng, bán hàng dựng sẵn lúc còn đang chờ, vào chợ mới dựng thì khựng. */
  private choDan: Dang[] = [];
  /** Ở xa thì không cần bóng đổ (ngoài tầm nắng rọi bóng) và không cần nét mực (đã chìm vào sương). */
  private gon(o: Object3D, xa: number) {
    const b = xa < 26, m = xa < 40, u = o.userData; if (u.b === b && u.m === m) return; u.b = b; u.m = m;
    o.traverse((x) => { if (!(x instanceof Mesh)) return; if (x.material === muc) { x.visible = m; return; } x.userData.do ??= x.castShadow; x.castShadow = b && x.userData.do; });
  }
  /** Các mặt tam giác của khúc đường thứ `i`, chín số một mặt, `z` tính từ đầu khúc. Chưa nặn xong thì không có. */
  matKhuc(i: number) { return (this.khucs.get(this.nguon(i)[0])?.geometry.attributes.position.array as Float32Array | undefined) ?? null; }
  private xongKhuc(k: string, c: Clay) { const m = luoi(c); m.visible = false; this.khucs.set(k, m); this.nhom.add(m); return m; }
  private xay(k: string, ve: VeKhuc) { const d = this.dangXay?.k === k ? this.dangXay : null; if (d) this.dangXay = null; const c = d?.c ?? new Clay(), g = d?.g ?? ve(c); if (g) while (!g.next().done); return this.xongKhuc(k, c); }
  /** Xây thêm một khúc; trả về true khi đã đủ. */
  xayDan() { if (this.dangXay) { this.xay(this.dangXay.k, () => {}); return !this.choXay.length && !this.choDan.length; } const x = this.choXay.shift(); if (x && !this.khucs.has(x[0])) this.xay(...x); else if (!x) { const d = this.choDan.shift(); if (d) { const n = this.nguoi(d); n.hien(false); this.khoNguoi.push(n); } } return !this.choXay.length && !this.choDan.length; }
  /** Vừa chạy vừa nặn khúc phía trước, mỗi khung hình chỉ xin `ms` phần nghìn giây. */
  xayTu(ms: number) { const t = performance.now(); while (performance.now() - t < ms) { let d = this.dangXay; if (!d) { const x = this.choXay.shift(); if (!x) return; if (this.khucs.has(x[0])) continue; const c = new Clay(), g = x[1](c); if (!g) { this.xongKhuc(x[0], c); return; } d = this.dangXay = { k: x[0], c, g }; } if (d.g.next().done) { this.dangXay = null; this.xongKhuc(d.k, d.c); return; } } }
  private choAm: (() => Hien | Object3D | null)[] = []; private dangAm: (Hien | Object3D)[] = []; private daAm = new Set<string>(); private xinAm = 0;
  /** Dựng sẵn mọi vật sẽ gặp dọc đường, từ lúc còn ở bảng chọn mức: để tới lúc chạy mới dựng thì mỗi con gà, mỗi gánh hàng hiện ra là hình khựng một cái. */
  lamAm(vat: TenVat[], hang: string[], dan: Dan) {
    this.dan = dan; if (hang.includes('re')) vat = [...vat, 'vach', 'canh', 'rao']; if (hang.includes('cua')) vat = [...vat, 'luy']; const them = (key: string, f: () => Hien | Object3D | null) => { if (!this.daAm.has(key)) { this.daAm.add(key); this.choAm.push(f); } };
    for (const k of new Set(vat)) for (const so of [0, 1]) for (const lan of k === 'rao' ? [0, 9] : k === 'muong' || k === 'canh' || k === 'day' ? [9] : [0]) { if (so && !['ganh', 'dap', 'vach', 'luy', 'rao', 'chuoi'].includes(k)) continue; them(`${k}${so}${lan}`, () => (k === 'tru' ? null : this.dung({ s: 0, lan, k, v: 0, hang: 0, xong: false, trung: false, so }))); }
    if (hang.includes('cong')) them('cong', () => { const o = this.muon('cong', congLang); this.nhom.remove(o); return o; }); if (hang.includes('re') || hang.includes('cua')) for (const l of [-1, 1]) them(`bien${l}`, () => { const o = this.muon(`bien${l}`, (c) => bienRe(c, l)); this.nhom.remove(o); return o; });
    for (const q of ['nho', 'moi', 'mia', 'dep'] as const) them(`do-${q}-${q === 'nho' ? dan.nho : q === 'moi' ? dan.moi : ''}`, () => { const o = this.muon(this.khoaDo({ s: 0, lan: 0, y: 0, k: q, mat: false }), q === 'nho' ? NHO[dan.nho] : QUY[q === 'moi' ? dan.moi : q as TenQuy]); this.nhom.remove(o); return o; });
  }
  /** Làm thêm một món trong hàng chờ. Trả về true khi đã xong hết. */
  amDan() { const f = this.choAm.shift(); if (f) { const o = f(); if (o) this.dangAm.push(o); } return !this.choAm.length; }
  /** Vẽ thử những món vừa dựng ở dưới lòng đất đúng một khung, để máy nạp sẵn hình, rồi cất vào kho. */
  private veAm(ve: () => void) {
    const ds = this.dangAm; this.dangAm = []; const an: Object3D[] = []; for (const n of [...this.boNguoi, ...this.boCho]) if (!n.root.visible && !this.daThay.has(n)) { this.daThay.add(n); n.root.visible = true; n.root.position.y = -60; an.push(n.root); if (an.length > 1) break; }
    for (const h of ds) for (const o of h instanceof Object3D ? [h] : [h.o, h.ng?.root, ...(h.ga ?? []).map((g) => g.o)]) if (o) { this.nhom.add(o); o.visible = true; o.position.y = -60; } ve();
    for (const o of an) o.visible = false; for (const h of ds) if (h instanceof Object3D) this.nhom.remove(h); else this.thu(h); if (ds.length) this.xinAm = 0;
  }
  private daThay = new WeakSet<Nguoi | Cho>();
  /** Màn đầu có cảnh riêng thì cất con đường đi. */
  anDuong = false;
  /** Màn đầu là cái sân nằm ngay sau vạch xuất phát: chỉ cất mấy khúc đường phía sau. */
  anSau = false;
  /** Máy quay xoay được khắp bốn phía: khúc nào lọt vào khung nhìn mới bày. Trò chỉ nhìn dọc đường thì để trống. */
  xoay: { /** Góc máy, 0 là nhìn dọc đường về phía trước. */ a: number } | null = null;
  /** Vùng đất từ `z0` tới `z1`, rộng `X` mỗi bên, có chỗ nào lọt vào khung nhìn không. Tính trên mặt đất, chừa thêm một chút cho độ lượn của đường. */
  trongTam(z0: number, z1: number, X: number, x0 = -X) {
    const c = this.quay.p, t = this.quay.t, dx = t.x - c.x, dz = t.z - c.z, l = hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, k = Math.tan(MathUtils.degToRad(this.quay.fov) / 2) * this.cam.aspect * 1.12; let trai = 0, phai = 0, sau = 0;
    for (const x of [x0, X]) for (const z of [z0, z1]) { const a = x - c.x, b = z - c.z, truoc = a * fx + b * fz, ngang = b * fx - a * fz; if (truoc < 0) sau++; if (ngang < -(max(0, truoc) * k + 3)) trai++; if (ngang > max(0, truoc) * k + 3) phai++; } return sau < 4 && trai < 4 && phai < 4;
  }
  /** Khúc đường thứ `i` có lọt vào khung nhìn không. */
  thayKhuc(i: number) { return this.tren ? this.khungNhin.intersectsBox(this.hop.set(this.t1.set(-this.bienKhuc, -4, -(i + 1) * KHUC), this.p.set(this.bienKhuc, 9, -i * KHUC))) : this.trongTam(-i * KHUC, -(i + 1) * KHUC, 27); }
  private datKhuc(s: number, nguoc: boolean) {
    if (this.anDuong) { for (const m of this.dangHien) m.visible = false; this.dangHien.clear(); return; }
    const i0 = floor(s / KHUC), dung = new Set<Mesh>(), dai = this.duong ? this.duong.dai : 1e9; const tron = this.xoay, { tren } = this; if (tren) { const c = this.cam, q = this.quay; c.position.copy(q.p); c.lookAt(q.t); c.fov = q.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.khungNhin.setFromProjectionMatrix(this.mt4.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); } for (let i = i0 - (tron || nguoc ? 3 : 1); i <= i0 + (tron || !nguoc ? 3 : 1); i++) { if (i * KHUC >= dai - 0.5 || (this.anSau && i < 0) || ((tren || tron) && !this.thayKhuc(i))) continue; const [k, ve] = this.nguon(i); const goc = this.khucs.get(k) ?? this.xay(k, ve); let m = goc; for (let n = 1; dung.has(m); n++) m = this.banSao(k, goc, n); m.position.z = -i * KHUC; m.visible = true; m.castShadow = i <= i0 + 1 && i * KHUC + KHUC > s - (tren ? 34 : 12); if (m.children[0]) m.children[0].visible = !tren && i * KHUC - s < 40 && (!tron || (i + 1) * KHUC > s - 40); dung.add(m); } for (const m of this.dangHien) if (!dung.has(m)) m.visible = false; this.dangHien = dung;
  }
  /** Một khúc hiện hai, ba chỗ cùng lúc thì chỗ sau dùng bản sao thứ `n`, chung lưới nên không tốn thêm bộ nhớ. */
  private banSao(k: string, m: Mesh, n: number) { const ten = k + '*'.repeat(n); let o = this.khucs.get(ten); if (!o || o.geometry !== m.geometry) { if (o) this.nhom.remove(o); o = m.clone(); o.userData.sao = true; this.khucs.set(ten, o); this.nhom.add(o); } return o; }
  private hinhCua(key: string, ve: (c: Clay) => void) { let m = this.hinh.get(key); if (!m) { const c = new Clay(); ve(c); m = luoi(c); this.hinh.set(key, m); } return m; }
  private muon(key: string, ve: (c: Clay) => void) { const o = this.kho.get(key)?.pop() ?? this.hinhCua(key, ve).clone(); o.visible = true; this.nhom.add(o); return o; }
  private tra(key: string, o: Object3D) { this.nhom.remove(o); const k = this.kho.get(key); if (k) k.push(o); else this.kho.set(key, [o]); }
  /** Bày một vật bất kỳ vào cảnh, gọi `bo` để dọn. */
  bay(ve: (c: Clay) => void, x = 0, y = 0, z = 0, g = 0, nhan = true) { const c = new Clay(); ve(c); const m = luoi(c, nhan); m.position.set(x, y, z); m.rotation.y = g; this.scene.add(m); return m; }
  bo(o: Object3D) { o.removeFromParent(); o.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); }
  nguoi(d: Dang) { const n = new Nguoi(d); this.scene.add(n.root, n.bong); this.boNguoi.add(n); return n; }
  cho(g: GiongCho) { const n = new Cho(g); this.scene.add(n.root, n.bong); this.boCho.add(n); return n; }
  private nhinThu: Vector3 | null = null; private boThu = new Map<ThuSong, TuDo | null>(); private khoThu = new Map<TenThu, ThuSong[]>(); private gioThu = 0;
  /** Thả một con vật biết đi lại, ăn, ngó nghiêng vào cảnh. Con nào chưa tải xong thì trả về null, chỗ gọi vẽ kiểu cũ. */
  thaThu(ten: TenThu, o: Tha): ThuSong | null {
    if (!coThu(ten)) return null; const n = new ThuSong(ten, { cao: o.cao, mau: o.mau, boc: uon, nhe: o.nhe ?? true }); gomManh(n.b); if (o.bong !== false) n.coBong(uon); n.root.position.set(o.x, o.y ?? 0, o.z); n.root.rotation.y = o.g ?? 0; this.scene.add(n.root); this.boThu.set(n, o.viec ? new TuDo(n, { r: o.r ?? 0, viec: o.viec, v: o.v, di: o.di }) : null); return n;
  }
  /** Dọn hết con vật của màn đầu. */
  donThu() { for (const n of this.boThu.keys()) { n.root.removeFromParent(); n.don(); } this.boThu.clear(); }
  private layThu(ten: TenThu, cao: number) { let n = this.khoThu.get(ten)?.pop(); if (!n) { n = new ThuSong(ten, { cao, boc: uon, nhe: true }).coBong(uon); gomManh(n.b); } n.root.visible = true; this.nhom.add(n.root); return n; }
  private catThu(n: ThuSong) { n.root.visible = false; n.nhin = null; const k = this.khoThu.get(n.ten); if (k) k.push(n); else this.khoThu.set(n.ten, [n]); }
  duoi(n: Nguoi | Cho) { this.scene.remove(n.root, n.bong); n.don(); this.boNguoi.delete(n as Nguoi); this.boCho.delete(n as Cho); }

  // ---------- Đường chạy ----------
  datDuong(d: Duong | null, dan?: Dan, vungDich: Vung = 'lang') {
    for (const h of this.hien) this.thu(h); this.hien = []; for (const [o, m] of this.doHien) this.tra(this.khoaDo(o), m); this.doHien.clear(); for (const h of this.phu) this.tra(h.key, h.o); this.phu = []; for (const n of this.cho_) this.veKho(n); this.cho_ = []; this.duong = d; if (dan) this.dan = dan; if (this.cuaDich) this.cuaDich.visible = false; cong.value.x = 0; cong.value.y = VONG; this.congDich = 0; if (!d) return;
    if (!this.cuaDich) { const c = new Clay(); dich(c, vungDich); this.cuaDich = luoi(c); this.nhom.add(this.cuaDich); } this.cuaDich.position.z = -d.dai; this.cuaDich.visible = true;
    this.bayMoc(d.moc); if (d.dai >= XA) this.cuaDich.visible = false;
    d.chang?.forEach((g, i) => { if (g.k !== 'cho') return; const het = d.chang![i + 1]?.s ?? d.dai, n = Math.round((het - g.s) / KHUC) - 1; for (let q = 0; q < n; q++) for (const [z, ben] of mayYeu() ? [[4, 1]] : [[4, 1], [8.5, -1], [15.8, 1]]) this.cho_.push({ s: g.s + q * KHUC + z, x: ben * 5.55, i: this.cho_.length % 3, ng: null, t: 0 }); });
    if (d.cau) { const b = d.cau[0] - 4.2, gay = d.vat.filter((v) => v.k === 'gay').map((v) => v.s - b), key = `cau${gay.length}`, o = this.muon(key, (c) => cauTre(c, gay)); o.position.set(0, 0, -b); this.phu.push({ o, key, v: { s: b + 12 } as Vat }); }
  }
  /** Bày cổng làng, biển báo ngã rẽ của những mốc này; thứ đã chạy qua từ lâu thì cất. */
  bayMoc(ds: Moc[], s = -1e9) {
    this.phu = this.phu.filter((h) => { if (h.v.s > s - 20) return true; this.tra(h.key, h.o); return false; });
    for (const m of ds) if (m.k === 'cong') { const o = this.muon('cong', congLang); o.position.set(0, 0, -m.s); this.phu.push({ o, key: 'cong', v: { s: m.s } as Vat }); } else if (m.k === 're' || m.k === 'cua') { const key = `bien${m.lan}`, o = this.muon(key, (c) => bienRe(c, m.lan)), s = m.s + (m.k === 're' ? 9 : 6); o.position.set(m.k === 're' ? 0 : -m.lan * 2.95, 0, -s); this.phu.push({ o, key, v: { s } as Vat }); }
      else if (m.k === 'nap') { const o = this.muon('dongrom', (c) => c.at(0, 0, 0, 0, 1, () => MON.rom(c, hat(61), 0))); o.position.set(m.lan * ROM_X, 0, -m.s - ROM_S); this.phu.push({ o, key: 'dongrom', v: { s: m.s + ROM_S } as Vat }); }
  }
  private veKho(n: NguoiCho) { if (!n.ng) return; n.ng.hien(false); this.khoNguoi.push(n.ng); n.ng = null; }
  /** Đích vừa được đặt, xem `datDich` trong luat-chay.ts: bày cổng nhà, cất vật chắn nằm quá gần. */
  bayDich() { const d = this.duong; if (!d || !this.cuaDich) return; this.cuaDich.position.z = -d.dai; this.cuaDich.visible = true; this.hien = this.hien.filter((h) => { if (d.vat.includes(h.v)) return true; this.thu(h); return false; }); const xa = this.phu; this.phu = []; for (const h of xa) if (h.v.s < d.dai - 20) this.phu.push(h); else this.tra(h.key, h.o); for (const [o, m] of this.doHien) if (!d.do.includes(o)) { this.tra(this.khoaDo(o), m); this.doHien.delete(o); } }
  private thu(h: Hien) { if (h.ng) { h.ng.hien(false); this.khoNguoi.push(h.ng); } if (h.thu) this.catThu(h.thu); else if (h.ga) for (const g of h.ga) { if (g.s) this.catThu(g.s); else this.tra('gacon', g.o); } else this.tra(h.key, h.o); }
  private khoaDo(o: Do) { return o.k === 'nho' ? `nho-${this.dan.nho}` : o.k === 'moi' ? `quy-${this.dan.moi}` : o.k === 'ky' ? `ky-${o.anh}` : `quy-${o.k}`; }
  private dung(v: Vat): Hien {
    const x = v.lan === 9 ? 0 : v.lan * LAN, rong = v.lan === 9;
    if (v.k === 'ga' && coThu('ga', 'gamai', 'gacon')) { const ga = DAN_GA.map(([ten, cao], i): GaCon => { const n = this.layThu(ten, cao), gx = x + cos(i * 2.4) * 0.42, gz = -v.s + sin(i * 2.4) * 0.55, td = new TuDo(n, { r: 0.3, viec: ['an', 'an', 'dung'], v: 0.9 }); td.ve(gx, 0, gz); return { o: n.root, x: gx, y: 0, z: gz, vx: 0, vy: 0, vz: 0, bay: false, t: random() * 6, s: n, td }; }); return { o: ga[0].o, v, key: 'gasong', ga }; }
    if (v.k === 'trau' && coThu('trau')) { const n = this.layThu('trau', 1.64); n.viec = 'dung'; n.root.position.set(x + LAN / 2, 0, -v.s); n.root.rotation.y = PI / 2 + ((v.so % 100) / 100 - 0.5) * 0.3; if (v.so === -1) n.root.visible = false; return { o: n.root, v, key: 'trausong', thu: n }; }
    if (v.k === 'ga') { const ga = Array.from({ length: 5 }, (_, i): GaCon => { const o = this.muon('gacon', (c) => { c.ball('#c4693c', 0, 0.27, 0, 0.17, 0.16, 0.24, 1); c.ball('#d98a4a', 0, 0.47, 0.17, 0.1, 0.11, 0.1, 1); c.cone('#f2a21c', 0.035, 0.1, 0, 0.42, 0.28, 5, PI / 2); c.ball('#d9302c', 0, 0.59, 0.17, 0.03, 0.05, 0.06, 0); c.cone('#8a3f22', 0.1, 0.3, 0, 0.3, -0.26, 6, -0.7); for (const q of [-1, 1]) { c.bar('#e8912b', [q * 0.06, 0, 0.02], [q * 0.06, 0.15, 0], 0.016); c.ball('#a94f28', q * 0.15, 0.29, -0.02, 0.05, 0.1, 0.16, 1); c.ball('#2b1511', q * 0.09, 0.5, 0.21, 0.018, 0.022, 0.018, 0); } }); const s = i ? 0.62 + random() * 0.3 : 1; o.scale.setScalar(s); return { o, x: x + cos(i * 2.4) * 0.42, y: 0, z: -v.s + sin(i * 2.4) * 0.55, vx: 0, vy: 0, vz: 0, bay: false, t: random() * 6 }; }); return { o: ga[0].o, v, key: 'gacon', ga }; }
    if (v.k === 'ganh' || v.k === 'dap') { const key = v.k === 'ganh' ? 'quang' : `xedap${v.so % 2}`, o = this.muon(key, v.k === 'ganh' ? quangGanh : (c) => c.at(0, 0, 0, 0, 1.28, () => M.bike(c, false, v.so % 2 ? '#2f7f5f' : '#a8372c'))); const i = v.so % 2, k = this.khoNguoi.findIndex((n) => n.d === GANH[i]), ng = k >= 0 ? this.khoNguoi.splice(k, 1)[0] : this.nguoi(GANH[i]); ng.hien(true); o.position.set(x, 0, -v.s); return { o, v, key, ng }; }
    const bien = v.k === 'vach' ? v.so % 2 : v.k === 'luy' || v.k === 'rao' || v.k === 'chuoi' ? v.so % 2 : 0, cao = v.k === 'raocao' || v.k === 'lo', key = cao ? `${v.k}${v.lan}` : `${v.k}${rong ? 'R' : ''}${bien}`, o = this.muon(key, (c) => (cao ? raoCao(c, hat(530 + v.lan), v.lan, v.k === 'lo') : VE[v.k](c, hat(500 + bien * 77), rong))); o.position.set(x, 0, -v.s); if (v.k === 'chuoi') o.scale.set(0.74, 0.92, 0.74); o.rotation.y = rong || cao || v.k === 'sap' || v.k === 'bosong' || v.k === 'gay' || v.k === 'vach' || v.k === 'xe' || v.k === 'thoc' || v.k === 'luy' ? 0 : ((v.so % 100) / 100 - 0.5) * 0.35; if (v.k === 'trau' && v.so === -1) o.visible = false; return { o, v, key };
  }
  /** Đàn gà vỗ cánh bay tán loạn. */
  gaBay(v: Vat, x: number, z: number) { const h = this.hien.find((q) => q.v === v); if (!h?.ga) return; for (const g of h.ga) { if (g.bay) continue; g.bay = true; const d = g.x - x || 0.1; g.vx = Math.sign(d) * (2 + random() * 3); g.vy = 3.5 + random() * 2.5; g.vz = -(4 + random() * 6); void z; } for (let i = 0; i < 16; i++) this.det.them(v.lan * LAN + (random() - 0.5), 0.5 + random(), -v.s, (random() - 0.5) * 5, 2 + random() * 3, -random() * 6, 0.09 + random() * 0.07, ['#fff3dc', '#d98a4a', '#c4693c'][i % 3], 1.3, 5); }
  buocDuong(s: number, dt: number, t: number) {
    const d = this.duong; if (!d) return; const xa = 74; for (const h of this.phu) if (!this.cat.includes(h.o)) h.o.visible = abs(h.v.s - s) < 88;
    for (const n of this.cho_) { const xa2 = n.s - s; if (xa2 > 36 || xa2 < -4) { this.veKho(n); continue; } if (!n.ng) { const k = this.khoNguoi.findIndex((q) => q.d === BAN_HANG[n.i]); n.ng = k >= 0 ? this.khoNguoi.splice(k, 1)[0] : this.nguoi(BAN_HANG[n.i]); n.ng.hien(true); n.ng.thang(); n.ng.dat(n.x, 0, -n.s, n.x > 0 ? -PI / 2 : PI / 2, 1, 99); n.t = random() * 5; } n.t += dt; const gan = xa2 < 13; n.ng.dat(n.x, 0, -n.s, gan ? Math.atan2(-n.x, -s + n.s) : n.x > 0 ? -PI / 2 : PI / 2, dt, 5); n.ng.dung(dt, n.t, gan ? (['hai', 'lac', 'chi'] as const)[n.i] : n.i === 1 ? 'vay' : 'yen'); n.ng.net(gan ? 'ngac' : 'cuoi', 2); this.gon(n.ng.root, xa2 + 10); }
    for (const v of d.vat) { if (v.s > s + xa) break; if (v.s < s - 7 || v.k === 'tru' || this.hien.some((h) => h.v === v)) continue; if (!this.hien.some((h) => h.v === v)) this.hien.push(this.dung(v)); }
    this.hien = this.hien.filter((h) => { if (h.v.s < s - 9) { this.thu(h); return false; } this.gon(h.o, h.v.s - s); if (h.ng) this.gon(h.ng.root, h.v.s - s); if (h.ga) for (const g of h.ga) this.gon(g.o, h.v.s - s);
      const qua = s - h.v.s - VAT[h.v.k].nua - 0.5; if (h.thu) { h.thu.nhin = (this.nhinThu ??= new Vector3()).set(this.cam.position.x, 1.1, -s); h.thu.mieng = qua > -9 && qua < -5 ? 0.7 : 0; h.thu.tick(t, dt); } if (qua > 0 && !h.ga && h.v.k !== 'bun' && h.v.k !== 'thoc' && h.v.k !== 'muong' && h.v.k !== 'muongto' && h.v.k !== 'gay') h.o.position.y = -min(4, qua * qua * 1.6); if (h.ng && qua > 1.2) h.ng.hien(false); // vật đã qua thì chìm xuống cho khỏi che máy quay
      if (h.ng) { h.o.position.z = -h.v.s; const x = h.v.lan * LAN; if (h.v.k === 'ganh') { h.ng.dat(x, 0, -h.v.s, PI, 1, 99); h.ng.chay(dt, 1.2); if (qua <= 0) h.o.position.y = abs(sin(t * 5)) * 0.04; h.o.rotation.y = 0; } else { h.o.rotation.y = 0; h.ng.dat(x, 0.34, -h.v.s + 0.24, 0, 1, 99); h.ng.dung(1, t); const p = t * 8; h.ng.dui[0].rotation.x = -1.05 + sin(p) * 0.35; h.ng.dui[1].rotation.x = -1.05 - sin(p) * 0.35; h.ng.cang[0].rotation.x = 1.25 + cos(p) * 0.35; h.ng.cang[1].rotation.x = 1.25 - cos(p) * 0.35; for (const q of [0, 1]) h.ng.tay[q].rotation.set(-0.62, 0, 0); } }
      else if (h.ga) for (const g of h.ga) { g.t += dt; if (g.s) { if (!g.bay) { g.td!.tick(t, dt); g.x = g.o.position.x; g.z = g.o.position.z; continue; } g.vy -= 7 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; if (g.y < 0) { g.y = 0; g.vy = g.vy < -2.4 ? 1.7 : 0; g.vx *= 0.8; g.vz *= 0.86; } g.s.viec = g.y > 0.06 ? 'bay' : hypot(g.vx, g.vz) > 0.7 ? 'chay' : 'dung'; g.s.v = 3; g.s.mieng = max(0, sin(g.t * 17)) * 0.9; g.s.tick(t, dt); g.o.rotation.y = Math.atan2(g.vx, g.vz); g.o.position.set(g.x, g.y, g.z); continue; } if (g.bay) { g.vy -= 7 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; if (g.y < 0) { g.y = 0; g.vy = 1.6; g.vx *= 0.7; g.vz *= 0.8; } g.o.rotation.set(sin(g.t * 26) * 0.4, Math.atan2(g.vx, g.vz), sin(g.t * 31) * 0.5); } else { g.o.rotation.set(max(0, sin(g.t * 5)) * 0.55, g.t * 0.4 + g.x * 3, 0); } g.o.position.set(g.x, g.y, g.z); }
      return true; });
    for (const o of d.do) { if (o.s > s + xa) break; if (!this.doHien.has(o) && !o.mat && o.s > s - 3) { const m = this.muon(this.khoaDo(o), o.k === 'nho' ? NHO[this.dan.nho] : o.k === 'ky' ? this.dan.ky?.[o.anh ?? 0] ?? QUY.mia : QUY[o.k === 'moi' ? this.dan.moi : o.k as TenQuy]); this.doHien.set(o, m); } }
    for (const [o, m] of this.doHien) { if (o.mat || o.s < s - 1.6) { this.tra(this.khoaDo(o), m); this.doHien.delete(o); continue; } this.gon(m, o.s - s); const to = o.k === 'nho' ? 1 : 1.55; m.position.set(o.lan * LAN, o.y + sin(t * 3.4 + o.s) * 0.06 + (to > 1 ? 0.1 : 0), -o.s); m.rotation.y = t * 2.6 + o.s; m.scale.setScalar(to * (1 + (to > 1 ? sin(t * 7) * 0.06 : 0))); }
  }
  /** Cất mấy vật chắn quanh chỗ này cho máy quay nhìn rõ. */
  donCho(s: number) { for (const h of this.hien) if (h.v.s - s > -7 && h.v.s - s < 15) { /* máy quay lùi ra trước mặt chừng 6 mét, người gánh hàng đi ngược lại cũng không được chắn */ h.o.visible = false; h.ng?.hien(false); if (h.ga) for (const g of h.ga) g.o.visible = false; } for (const [o, m] of this.doHien) if (abs(o.s - s) < 7) m.visible = false; }
  private cat: Object3D[] = [];
  /** Cất tạm chướng ngại ngay phía trước khi máy quay đứng ở đó nhìn ngược lại; gọi không có `s` thì bày ra như cũ. */
  catTruoc(s?: number) { for (const o of this.cat) o.visible = true; this.cat = []; if (s === undefined) return; const an = (o: Object3D) => { if (o.visible) { o.visible = false; this.cat.push(o); } }; for (const h of this.hien) if (h.v.s > s - 0.4 && h.v.s < s + 8) { an(h.o); if (h.ng) an(h.ng.root); if (h.ga) for (const g of h.ga) an(g.o); } for (const [o, m] of this.doHien) if (o.s > s && o.s < s + 6) an(m); for (const h of this.phu) if (h.v.s > s - 1 && h.v.s < s + 8) an(h.o); }
  /** Độ lượn của đường, đổi từ từ. */
  uonDuong(x: number, dt: number, doc = 0) { this.congDich = x; const k = min(1, dt * 2.2); cong.value.x += (this.congDich - cong.value.x) * k; cong.value.y += (VONG + doc - cong.value.y) * k; }

  // ---------- Máy quay ----------
  /** Nhân vật chính, để phóng to thì máy tiến lại gần nhân vật chứ không lướt qua mất. Trò nào muốn giữ cả hai con trong hình thì đặt `tamNhin`. */
  nhanVat: { root: Object3D } | null = null; tamNhin: V3 | null = null; private huong = new Vector3(); private lechN = new Vector3();
  private keoGan(P: Vector3, T: Vector3, z: number) {
    const N = this.lechN, H = this.huong.copy(T).sub(P), D = H.length(), s = 1 / Math.sqrt(z), r = this.nhanVat?.root.position; H.divideScalar(D); let d = D;
    if (this.tamNhin) N.set(...this.tamNhin); else if (r) N.set(r.x, r.y + 0.75, r.z); else N.copy(T);
    N.sub(P); const sau = N.dot(H); N.addScaledVector(H, -sau); if (sau > 0.8 && sau < D * 1.7 && N.length() < sau * 0.62) { d = sau; N.multiplyScalar(max(0, 1 - 1.12 / z)); } else N.set(0, 0, 0);
    P.addScaledVector(H, d * (1 - s)).add(N); T.add(N);
  }
  /** Đưa máy quay tới chỗ mới; `em` càng lớn càng nhanh, 0 là nhảy thẳng tới. */
  nhin(p: V3, t: V3, fov: number, dt: number, em: number) { const q = this.quay, k = em ? 1 - Math.exp(-dt * em) : 1, z = this.phong, T = this.t1.set(...t), P = this.p.set(...p); if (z !== 1) { this.keoGan(P, T, z); P.y = max(P.y, 0.5); fov = gocPhong(fov, z); } if (em) { bam(q.p, q.p0, P, dt, em); bam(q.t, q.t0, T, dt, em); } else { q.p.copy(P); q.t.copy(T); } q.p0.copy(P); q.t0.copy(T); q.fov += (fov - q.fov) * k; }
  rung(s: number) { this.lac = max(this.lac, s); }
  /** Dịch sẵn mọi chất liệu đang có trong cảnh, kể cả vật còn giấu, để lúc hiện ra không khựng. */
  hamNong() { return this.gl.compileAsync(this.scene, this.cam).then(() => {}, () => {}); }
  /** Đưa sẵn mọi tấm hình trong cảnh lên card, để lúc vật ấy hiện ra lần đầu không khựng. */
  napHinh() { const co = new Set<Texture>(); this.scene.traverse((o) => { const m = (o as Mesh).material as Material | Material[] | undefined; for (const v of Array.isArray(m) ? m : m ? [m] : []) for (const k of ['map', 'normalMap', 'roughnessMap', 'alphaMap', 'emissiveMap'] as const) { const t = (v as unknown as Record<string, unknown>)[k]; if (t instanceof Texture && t.image) co.add(t); } }); for (const t of co) this.gl.initTexture(t); }
  /** Còn mặt ai chưa chụp không. */
  get conMat() { return this.choAnh.length > 0; }
  /** Đang chạy bù cho máy chậm thì chỉ tính, không vẽ. */
  khongVe = false;
  /** Vẽ không kịp: vòng lặp đã tự hạ độ nét, chậm thêm lần nữa thì bỏ bóng đổ. */
  cham() {
    if (net3D(this.w, this.h) !== this.gl.getPixelRatio()) this.co(this.w, this.h);
    muc.visible = ink.visible = nacVe() < 3; batBong(this.gl, this.sun, nacVe() < 2);
  }
  co(w: number, h: number) { this.w = w; this.h = h; datCo(this.gl, w, h); this.cam.aspect = w / h; }
  /** Màn hình dọc thì mở góc nhìn rộng hơn để thấy đủ ba làn. */
  gocNhin(rong: number, xa: number) { return clamp(MathUtils.radToDeg(2 * Math.atan(rong / 2 / xa / (this.w / this.h))), 46, 76); }
  /** `s` là chỗ người chơi đang đứng, để biết bày khúc đường nào. */
  ve(s: number, dt: number, nguoc = false) {
    this.gioThu += dt; for (const [n, td] of this.boThu) if (n.root.visible) { if (td) td.tick(this.gioThu, dt); else n.tick(this.gioThu, dt); }
    this.datKhuc(s, nguoc); this.tron.buoc(dt); this.det.buoc(dt); const q = this.quay, o = TROI[max(0, this.troi)]; this.lac = max(0, this.lac - dt * 1.6); const l = this.lac * 0.35; this.cam.position.copy(q.p).add(this.p.set((random() - 0.5) * l, (random() - 0.5) * l, 0)); this.cam.lookAt(q.t); if (this.cam.fov !== q.fov) { this.cam.fov = q.fov; } this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    const x0 = this.xoay ? Math.round((this.nhanVat?.root.position.x ?? 0) * 2 - sin(this.xoay.a) * 10) / 4 : 0, z = Math.round(-s * 4) / 4 + (this.xoay ? Math.round(-cos(this.xoay.a) * 20) / 4 : nguoc ? 5 : -5); this.sun.target.position.set(x0, 0, z); this.sun.position.set(x0 + o.goc[0], o.goc[1], z + o.goc[2]); this.vom.position.set(this.cam.position.x, this.cam.position.y - 9 - (cong.value.y - VONG) * 5200 - (this.suong[1] - 80) * 0.23, this.cam.position.z); this.vom.rotation.y = 0.9 + cong.value.x * 40;
    this.fog.near = this.suong[0]; this.fog.far = this.suong[1]; muc.uniforms.near.value = this.suong[0] - 8; muc.uniforms.far.value = this.suong[1] - 10; sotSang.value = 1; this.uonV.set(cong.value.x, -cong.value.y, 0).transformDirection(this.cam.matrixWorldInverse).multiplyScalar(Math.hypot(cong.value.x, cong.value.y)); if (this.khongVe) return; if (dt > 0 && this.choAnh.length) { const i = this.choAnh.findIndex((a) => a instanceof Cho || !a.that?.dangChop); /* đang chớp mắt thì chờ mắt mở */ if (i >= 0) { const [ai] = this.choAnh.splice(i, 1); try { this.chupMat(ai); } catch { this.anhMat.set(ai, null); } } } if (dt > 0 && this.choAm.length && ++this.xinAm % 9 === 0) this.amDan(); if (this.dangAm.length || this.boNguoi.size + this.boCho.size !== this.demNguoi) { this.demNguoi = this.boNguoi.size + this.boCho.size; this.veAm(() => this.gl.render(this.scene, this.cam)); } else this.gl.render(this.scene, this.cam); this.tam = this.gl.info.render.triangles;
  }
  /** Ảnh chân dung người hay chó đang nói, để lên thẻ lời thoại. Chưa có thì xếp hàng: mỗi khung hình chụp một tấm rồi giữ lại dùng mãi. */
  chanDung(ai: Nguoi | Cho): HTMLCanvasElement | null { const a = this.anhMat.get(ai); if (a) return a; if (a === undefined && !this.choAnh.includes(ai)) this.choAnh.push(ai); return null; }
  private anhMat = new Map<Nguoi | Cho, HTMLCanvasElement | null>(); private choAnh: (Nguoi | Cho)[] = []; private mayAnh = new PerspectiveCamera(20, 1, 0.05, 20); private nenAnh = new Color('#a9dbe0');
  /** Chụp một góc nhỏ ngay trước khi vẽ cảnh, nên màn hình không nháy. Lớp số 5 chỉ có người đang chụp và hai ngọn đèn. */
  private chupMat(ai: Nguoi | Cho) {
    const r = ai.root; if (!r.parent) return; const hien = r.visible, { gl, scene, sun, mayAnh: m } = this, cho = ai instanceof Cho, that = cho ? null : ai.that, dau: Object3D = that ? that.t.x.dau : ai.dau; r.visible = true; r.updateMatrixWorld(true);
    const D = dau.getWorldPosition(new Vector3()), q = dau.getWorldQuaternion(new Quaternion()), k = that ? that.moc() : null, cao = k ? k.dinh - k.dau : cho ? ai.cao * 0.42 : ai.cao * 0.24, F = new Vector3(0, 0, 1).applyQuaternion(q), U = new Vector3(0, 1, 0).applyQuaternion(q), P = new Vector3().crossVectors(U, F), mu = !cho && !!ai.d.mu;
    const T = D.clone().addScaledVector(U, cao * (cho ? 0.2 : 0.42)); if (cho) T.addScaledVector(F, cao * 0.2); const rong = cao * (cho ? 1.15 : mu ? 2.5 : 1.95), xa = rong / 2 / Math.tan(MathUtils.degToRad(10)); m.position.copy(T).addScaledVector(F, xa).addScaledVector(P, xa * (cho ? 0.55 : 0.3)).addScaledVector(U, xa * (mu ? -0.14 : 0.04)); m.up.copy(U); m.lookAt(T); m.updateMatrixWorld(); m.layers.set(5); m.near = max(0.05, m.position.distanceTo(T) - (mu ? rong * 0.64 : cao * 1.12)); m.updateProjectionMatrix(); /* tay hay đồ vật giơ trước mặt thì cắt đi */
    const tay = cho ? null : ai.cam, hienTay = !!tay?.visible; if (tay) tay.visible = false; r.traverse((o) => o.layers.enable(5)); sun.layers.enable(5); this.bau.layers.enable(5); const nen = scene.background, den = sun.position.clone(), manh = sun.shadow.intensity, { autoUpdate: tu, needsUpdate: can } = gl.shadowMap, pr = gl.getPixelRatio(), o = min(132, this.canvas.width, this.canvas.height), H = this.canvas.height;
    scene.background = this.nenAnh; sun.position.copy(sun.target.position).addScaledVector(F, 6).addScaledVector(P, 4).addScaledVector(new Vector3(0, 1, 0), 7); sun.shadow.intensity = 0; gl.shadowMap.autoUpdate = gl.shadowMap.needsUpdate = false; gl.setScissorTest(true); gl.setViewport(0, 0, o / pr, o / pr); gl.setScissor(0, 0, o / pr, o / pr);
    try { gl.render(scene, m); const el = document.createElement('canvas'); el.width = el.height = o; el.getContext('2d')!.drawImage(this.canvas, 0, H - o, o, o, 0, 0, o, o); this.anhMat.set(ai, el); }
    finally { gl.setScissorTest(false); gl.setViewport(0, 0, this.w, this.h); scene.background = nen; sun.position.copy(den); sun.shadow.intensity = manh; gl.shadowMap.autoUpdate = tu; gl.shadowMap.needsUpdate = can; r.traverse((x) => x.layers.disable(5)); if (tay) tay.visible = hienTay; r.visible = hien; }
  }
  get lenh() { return this.gl.info.render.calls; }
  /** Điểm trong cảnh nằm ở đâu trên màn hình, tính cả độ cong của đường. */
  chieu(x: number, y: number, z: number): [number, number, boolean] { const p = this.p.set(x, y, z).applyMatrix4(this.cam.matrixWorldInverse), truoc = p.z < -0.4, u = max(0, -p.z - 7); p.addScaledVector(this.uonV, u * u).applyMatrix4(this.cam.projectionMatrix); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h, truoc]; }
  /** Chỗ ngón tay chạm nằm ở đâu trên mặt phẳng đứng cách `z`. */
  toi(px: number, py: number, z: number): V3 { const o = this.cam.position, v = new Vector3((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5).unproject(this.cam).sub(o), t = (z - o.z) / v.z; return [o.x + v.x * t, o.y + v.y * t, z]; }
  /** Chỗ ngón tay chạm nằm ở đâu trên mặt đất cao `y`; chỉ lên trời thì không có. */
  toiDat(px: number, py: number, y = 0): V3 | null { const o = this.cam.position, v = new Vector3((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5).unproject(this.cam).sub(o); if (v.y > -0.01) return null; const t = (y - o.y) / v.y; return [o.x + v.x * t, y, o.z + v.z * t]; }
  /** Bấm một tấm ảnh từ góc khác, gọi ngay trước `ve` để màn hình vẫn hiện cảnh cũ. `cao` là góc mở theo chiều đứng của tấm ảnh. */
  anh(s: number, p: V3, t: V3, cao: number, w: number, h: number): HTMLCanvasElement | null {
    if (this.khongVe) return null; const c = this.cam, W = this.canvas.width, H = this.canvas.height, k = min(W / w, H / h), sw = w * k, sh = h * k, el = document.createElement('canvas'); el.width = w; el.height = h;
    this.datKhuc(s, true); c.position.set(...p); c.lookAt(...t); c.fov = MathUtils.radToDeg(2 * Math.atan((Math.tan(MathUtils.degToRad(cao) / 2) * H) / sh)); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.vom.position.set(p[0], p[1] - 9, p[2]); this.gl.render(this.scene, c);
    el.getContext('2d')!.drawImage(this.canvas, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, w, h); return el;
  }
  /** Ánh lửa hắt lên cả cảnh, `k` từ 0 tới 1. */
  anhLua(k: number) { const o = TROI[max(0, this.troi)]; this.bau.color.set(o.bau).lerp(this.lua, k * 0.5); this.bau.groundColor.set(o.dat).lerp(this.lua, k * 0.7); this.sun.intensity = o.manh * (1 - k * 0.12); }
  private lua = new Color('#ff9a4a');
  chup(c: CanvasRenderingContext2D, w: number, h: number) { this.gl.render(this.scene, this.cam); c.drawImage(this.canvas, 0, 0, w, h); }
  stop() { this.anhMat.clear(); this.choAnh = []; this.datDuong(null); this.donThu(); for (const k of this.khoThu.values()) for (const n of k) { n.root.removeFromParent(); n.don(); } for (const n of [...this.boNguoi, ...this.boCho]) this.duoi(n); for (const m of this.khucs.values()) if (!m.userData.sao) this.bo(m); for (const m of this.hinh.values()) this.bo(m); if (this.cuaDich) this.bo(this.cuaDich); this.tron.don(); this.det.don(); this.vom.geometry.dispose(); (this.vom.material as MeshBasicMaterial).map?.dispose(); (this.vom.material as MeshBasicMaterial).dispose(); this.scene.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); this.sun.dispose(); for (const x of dungChung) x.dispose(); for (const x of nhaChung) x.dispose(); this.gl.dispose(); this.gl.forceContextLoss(); this.canvas.remove(); }
}
