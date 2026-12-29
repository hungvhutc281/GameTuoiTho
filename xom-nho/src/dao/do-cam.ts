// Bộ đồ nghề cho những món bé cầm đi khắp làng: gắn vào tay, buộc dây, cắm que, tung ném, thả xuống đất, phát sáng ban đêm.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, SRGBColorSpace, Vector3, type Material, type Object3D, type Texture } from 'three';
import { INK, type Ctx } from '../art/figures.ts';
import { BIEN } from '../crafts/do-nghe.ts';
import { mayYeu } from '../engine/loop.ts';
import type { KhungDuong } from '../games/duong-lang/khung-duong.ts';
import type { Nguoi } from '../games/duong-lang/nguoi3d.ts';
import type { NhinDieu } from '../games/nhin-dieu.ts';
import { luoi, toonUon, uon } from '../games/duong-lang/vat-lieu.ts';
import { Clay } from '../stories/clay.ts';
import type { TenVat } from '../nguoi/vat-3d.ts';
import type { TenNen, TenNhac } from '../audio.ts';
import type { TenThu } from '../thu/thu.ts';

const { PI, sin, cos, min, max, hypot, random, exp } = Math, TAU = PI * 2;
export const TRE = '#d2a94e';

/** Mặt đất cao bao nhiêu: mặt đường thấp, bãi ven đường nhô lên một chút. */
export const nenDat = (x: number) => 0.05 * max(0, min(1, (Math.abs(x) - 2.75) / 0.4));
/** Người đang cầm món. `chinh` là bé, còn lại là các bạn đi cùng. */
export interface Cam { ng: Nguoi; chinh: boolean; so: number; ten: string; x: number; y: number; z: number; /** Hướng mặt. */ h: number; /** Đang đi nhanh cỡ nào. */ v: number; /** Lòng bàn tay phải, tay trái. */ P: Vector3; T: Vector3; /** Số bước đã đi, tính bằng mét. */ di: number }
/** Hai bạn đứng cạnh nhau mà nắm tay thì cách nhau chừng này. */
export const TAM_TAY = 0.64;
const diemTay = new WeakMap<Cam, [Vector3, Vector3]>();
/** `c` nắm tay bạn `b` đứng cạnh: hai bàn tay cùng với tới một điểm giữa hai người. `s` là đung đưa ra trước bao nhiêu mét, `cao` là tay cao mấy phần người. */
export function namTay(c: Cam, b: Cam, s = 0, cao = 0.47) {
  const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz); if (d < 0.2 || d > 1.05) return; const ngang = (-Math.cos(c.h) * dx + Math.sin(c.h) * dz) / d; if (Math.abs(ngang) < 0.45) return; const i = ngang > 0 ? 0 : 1;
  let o = diemTay.get(c); if (!o) diemTay.set(c, (o = [new Vector3(), new Vector3()])); const H = Math.max(c.ng.cao, b.ng.cao), k = 0.5 + 0.042 / d, /* cánh tay hơi co nên với quá một chút mới chạm */ fx = -dz / d, fz = dx / d, truoc = fx * Math.sin(c.h) + fz * Math.cos(c.h) > 0 ? s : -s;
  c.ng.voiToi[i] = o[i].set(c.x + dx * k + fx * truoc, (c.y + b.y + nenDat(c.x) + nenDat(b.x)) / 2 + H * cao + Math.abs(s) * 0.22, c.z + dz * k + fz * truoc);
}
export const buongTay = (c: Cam) => { c.ng.voiToi[0] = c.ng.voiToi[1] = null; };
export interface Mon {
  /** Chỗ thứ đang bay trên trời: máy ngước theo cho nó luôn nằm trong hình, khuất thì có mũi tên chỉ. */ troi?: Vector3; /** Máy quay bay được lên sát thứ ấy mà nhìn xuống, và thứ ấy đang ở hướng nào tính từ bé. */ nhin?: { N: NhinDieu; huong(): number };
  /** Chỉnh tay, thân sau khi chân đã bước. */ tu?(c: Cam): void;
  /** Dáng đi riêng, thay cho đi bộ thường. */ di?(c: Cam): void;
  tick(c: Cam): void;
  /** Bấm nút. Trả về câu hiện lên. */ kich?(c: Cam): string | void;
  /** Giữ nút đỏ rồi thả ra. */ giu?(nhan: boolean, c: Cam): void;
  /** Nút phụ thứ `i` trong `Loai.phu`: đặt ngón là `nhan`, nhấc ngón hay mất ngón là không. */ phu?(i: number, nhan: boolean, c: Cam): string | void;
  /** Chữ trên các nút phụ lúc này, khi chữ thay đổi theo việc đang làm. */ tenPhu?(): readonly string[]; /** Nút phụ nào đang nên bấm thì sáng lên; không có là -1. */ sangPhu?(): number;
}
export interface Loai {
  /** Chữ trên nút, hình trên nút. */ nut: string; hinh: string;
  /** Những nút tròn nhỏ xếp dọc phía trên nút chính; `hinh` là mã svg. */ phu?: { ten: string; hinh: string }[];
  /** Lúc mới vào cảnh thì mời bé làm gì. */ moi: string;
  /** Các bạn đi cùng cũng cầm một chiếc. */ chung?: boolean;
  /** Cần sẵn mấy bạn mới chơi được. */ ban?: number; /** Trong làng có đúng mấy bạn. */ soBan?: number;
  /** Món tính theo trục đường làng: lúc chơi thì bé và các bạn luôn quay dọc đường. */ truc?: boolean;
  /** Các bạn đi thành hàng ra sao: lệch ngang, lùi sau (âm là lên trước), quay mặt lại hay không. */ hang?: (i: number) => [number, number, boolean?];
  /** Máy vòng ra trước mặt thì các bạn từ số này trở đi lùi ra sau lưng bé như chụp ảnh cả nhóm. Không có `hang` thì ai cũng lùi. */ lui?: number;
  /** Bám đuôi theo đúng lối bé đi, cách nhau bao xa. */ duoi?: number;
  /** Máy quay: đứng lệch sang bên bao nhiêu, xa gấp mấy, cao thêm bao nhiêu. */ goc?: number; xa?: number; cao?: number; /** Máy luôn ở sau lưng, vì món bay phía trước. */ sau?: boolean; /** Món ném, đánh ra phía trước: bấm nút thì bé quay mặt về phía đang nhìn rồi mới ném, để món không bay vào máy. */ nem?: boolean;
  thu?: TenThu[]; vat?: TenVat[]; dieu?: boolean;
  /** Món tự hát thì tắt nhạc nền. */ tuHat?: boolean; /** Món tự lo cho các bạn nhún nhảy. */ tuNhun?: boolean; nen?: TenNen; nhac?: TenNhac;
  tao(d: Kit): (c: Cam) => Mon;
}

let quangT: CanvasTexture | null = null;
const anhQuang = () => { if (quangT) return quangT; const el = document.createElement('canvas'); el.width = el.height = 64; const c = el.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (quangT = new CanvasTexture(el)); };
const V0 = new Vector3(), LEN = new Vector3(0, 1, 0);
export const muot = (k: number) => { const u = max(0, min(1, k)); return u * u * (3 - 2 * u); };
/** Điểm trên đường ném từ `a` tới `b`, vồng lên `cao`. */
export const vong = (a: Vector3, b: Vector3, u: number, cao: number, ra: Vector3) => { ra.lerpVectors(a, b, u); ra.y += sin(u * PI) * cao; return ra; };
/** Lần lượt từng câu trong danh sách. */
export const lan = (ds: readonly string[]) => { let i = -1; return () => ds[(i = (i + 1) % ds.length)]; };

/** Tấm vải mềm: từng điểm tính lại mỗi khung hình. */
export interface Vai { m: Mesh; cap(f: (u: number, v: number, ra: Vector3) => void): void }

export class Kit {
  readonly K: KhungDuong; t = 0; dt = 0; be!: Cam; /** Các bạn đang đi cùng. */ doan: Cam[] = [];
  /** Bé phải đứng yên thêm mấy giây; bé đang chạy nhanh thêm mấy giây. */ khoa = 0; nhanh = 0; /** Giới hạn hai bên đường. */ le = 2.3; /** Máy lùi thêm bao nhiêu phần, cho món cao rộng như cây đu. */ lui = 0;
  /** Việc bên ngoài lo: hiện câu nói, chữ nổi, thú chạy tán loạn, máy quay ngó món. */
  noi: (ai: Cam, chu: string) => void = () => {}; chu: (s: string, mau?: string) => void = () => {}; hoang: () => void = () => {}; ngo: (giay: number) => void = () => {}; /** Chỗ gần nhất buộc được dây: gốc cây, cột, bụi tre, tường nhà cao quá đầu người. Trả về điểm trên mặt vật ấy ở độ cao `y`. */ choBuoc: (x: number, y: number, z: number, xa: number) => Vector3 | null = () => null;
  private tex: Texture[] = []; private vl: Material[] = []; private ds: Object3D[] = []; private kho = new Map<string, CanvasTexture>(); private kda = new Map<string, Material>(); private den_: PointLight | null = null; private denK = 0;
  readonly yeu = mayYeu();
  constructor(K: KhungDuong) { this.K = K; if (!this.yeu) { this.den_ = new PointLight('#ffb35a', 0, 9, 1.5); K.scene.add(this.den_); } }
  get dem() { return this.K.dem; }

  // ---------- Dựng hình ----------
  them<T extends Object3D>(o: T) { this.K.scene.add(o); this.ds.push(o); return o; }
  /** Mọi thứ món này đã bày ra, cả thứ đang giấu. */ get moiVat(): readonly Object3D[] { return this.ds; }
  bo(o: Object3D) { const i = this.ds.indexOf(o); if (i >= 0) this.ds.splice(i, 1); this.K.bo(o); }
  /** Khối đất nặn. */
  nan(ve: (c: Clay) => void, bong = true) { const c = new Clay(); ve(c); return luoi(c, false, bong); }
  vat(ve: (c: Clay) => void) { return this.them(this.nan(ve)); }
  nhom(s: number, ...con: Object3D[]) { const g = new Group(); if (con.length) g.add(...con); g.scale.setScalar(s); return this.them(g); }
  /** Tranh vẽ trong hệ tọa độ tâm của bàn thủ công, thành da cho mô hình. */
  anh(k: string, ve: (c: Ctx) => void, S = 640) { let t = this.kho.get(k); if (t) return t; const el = document.createElement('canvas'); el.width = el.height = S; const c = el.getContext('2d')!; c.setTransform(S / 2 / BIEN, 0, 0, S / 2 / BIEN, S / 2, S / 2); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; ve(c); t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; this.kho.set(k, t); this.tex.push(t); return t; }
  da(map: CanvasTexture, sang = false) { const k = `${map.uuid}${sang}`; let m = this.kda.get(k); if (!m) { m = sang ? uon(new MeshBasicMaterial({ map, alphaTest: 0.4, side: DoubleSide })) : toonUon({ map, alphaTest: 0.4, side: DoubleSide }); this.kda.set(k, m); this.vl.push(m); } return m; }
  mau(col: string, o: { sang?: boolean; mo?: number } = {}) { const k = `${col}${o.sang}${o.mo}`; let m = this.kda.get(k); if (!m) { const q = { color: col, side: DoubleSide, transparent: o.mo !== undefined, opacity: o.mo ?? 1, depthWrite: o.mo === undefined }; m = o.sang ? uon(new MeshBasicMaterial(q)) : toonUon(q); this.kda.set(k, m); this.vl.push(m); } return m; }
  tam(g: BufferGeometry, m: Material, bong = true) { const q = new Mesh(g, m); q.castShadow = bong; q.frustumCulled = false; return q; }
  /** Sợi dây hoặc que nối hai điểm đang động. */
  soi(mau: string, r: number) { const m = this.nan((c) => c.bar(mau, [0, -0.5, 0], [0, 0.5, 0], 1)); for (const e of [...m.children]) { m.remove(e); (e as Mesh).geometry.dispose(); } this.them(m); return Object.assign((a: Vector3, b: Vector3) => { V0.copy(b).sub(a); const l = max(V0.length(), 1e-4); m.position.copy(a).addScaledVector(V0, 0.5); m.quaternion.setFromUnitVectors(LEN, V0.normalize()); m.scale.set(r, l, r); }, { m }); }
  /** Dây chùng: `n` đoạn nối nhau, `f` cho biết điểm thứ `u` nằm đâu. */
  day(mau: string, r: number, n: number) { const ds = Array.from({ length: n }, () => this.soi(mau, r)), A = new Vector3(), B = new Vector3(); return { dat(f: (u: number, ra: Vector3) => void) { f(0, A); for (let i = 0; i < n; i++) { f((i + 1) / n, B); ds[i](A, B); A.copy(B); } }, hien(on: boolean) { for (const x of ds) x.m.visible = on; } }; }
  /** Quầng sáng luôn quay về phía máy. */
  quang(mau: string, r: number) { const vl = uon(new MeshBasicMaterial({ map: anhQuang(), color: mau, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); this.vl.push(vl); const m = this.them(new Mesh(new PlaneGeometry(2, 2), vl)); m.frustumCulled = false; m.renderOrder = 4; return { m, dat: (p: Vector3, k: number, s = r) => { m.visible = k > 0.01; m.position.copy(p); m.scale.setScalar(s); vl.opacity = k; m.quaternion.copy(this.K.cam.quaternion); } }; }
  /** Những đốm sáng in xuống mặt đất: [ngang, dọc, cỡ]. */
  dom(ds: [number, number, number][], mau: string) { const p: number[] = [], u: number[] = [], ix: number[] = []; for (const [x, z, r] of ds) { const n = p.length / 3; p.push(x - r, 0, z - r, x + r, 0, z - r, x + r, 0, z + r, x - r, 0, z + r); u.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(n, n + 2, n + 1, n, n + 3, n + 2); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); g.setIndex(ix); const vl = uon(new MeshBasicMaterial({ map: anhQuang(), color: mau, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false })); this.vl.push(vl); const m = this.them(new Mesh(g, vl)); m.frustumCulled = false; m.renderOrder = 3; m.position.y = 0.05; return m; }
  /** Vải `nu` nhân `nv` ô. */
  vai(nu: number, nv: number, vl: Material, uv?: (u: number, v: number) => [number, number]): Vai {
    const g = new BufferGeometry(), n = (nu + 1) * (nv + 1), P = new BufferAttribute(new Float32Array(n * 3), 3), U = new Float32Array(n * 2), ix: number[] = []; for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { U.set(uv ? uv(i / nu, j / nv) : [i / nu, 1 - j / nv], k * 2); if (i < nu && j < nv) ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    g.setAttribute('position', P); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(ix); const m = this.them(this.tam(g, vl)), Q = new Vector3(); return { m, cap(f) { for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { f(i / nu, j / nv, Q); P.setXYZ(k, Q.x, Q.y, Q.z); } P.needsUpdate = true; g.computeVertexNormals(); } };
  }
  /** Bóng tròn mờ dưới đất cho vật đang bay. */
  bong(r: number) { const m = this.them(new Mesh(new CircleGeometry(1, 16), this.mau('#1c0f08', { sang: true, mo: 0.26 }))); m.rotation.x = -PI / 2; m.frustumCulled = false; m.renderOrder = 1; return (p: Vector3) => { m.position.set(p.x, 0.036 + nenDat(p.x), p.z); m.scale.setScalar(r / (1 + p.y * 0.5)); }; }

  // ---------- Chỗ đứng ----------
  /** Hướng `x` ngang (dương là phía tay trái), `y` lên, `z` ra trước mặt, đổi sang hướng trong cảnh. */
  huong(c: Cam, x: number, y: number, z: number, ra: Vector3) { const s = sin(c.h), k = cos(c.h); return ra.set(x * k + z * s, y, z * k - x * s); }
  /** Chỗ tính từ chân người. */
  cho(c: Cam, x: number, y: number, z: number, ra: Vector3) { this.huong(c, x, y, z, ra); ra.x += c.x; ra.y += c.y + nenDat(c.x); ra.z += c.z; return ra; }
  dat(o: Object3D, c: Cam, x: number, y: number, z: number, g = 0) { this.cho(c, x, y, z, o.position); o.rotation.y = c.h + g; }
  /** Bạn đứng gần nhất, trong đoàn hay chưa. */
  gan(): Cam | null { return this.doan[0] ?? null; }
  /** Đèn soi quanh bé, chỉ bật ban đêm. */
  den(c: Cam, p: Vector3, mau: string, k = 1) { if (!c.chinh || !this.den_) return; this.den_.color.set(mau); this.den_.position.copy(p); this.denK = k; }
  giay(p: Vector3, mau: readonly string[], n = 26, manh = 1) { if (this.yeu) n >>= 1; for (let i = 0; i < n; i++) { const a = random() * TAU, v = (0.6 + random() * 2.2) * manh; this.K.det.them(p.x, p.y, p.z, cos(a) * v, 1.6 + random() * 2.8 * manh, sin(a) * v, 0.06 + random() * 0.06, mau[i % mau.length], 1.9, 4.2); } }
  bui(p: Vector3, mau: string, n = 8, manh = 1) { if (this.yeu) n >>= 1; for (let i = 0; i < n; i++) { const a = random() * TAU, v = (0.4 + random() * 1.2) * manh; this.K.tron.them(p.x, max(0.05, p.y), p.z, cos(a) * v, 0.6 + random() * 1.4 * manh, sin(a) * v, 0.05 + random() * 0.07, mau, 0.6, 5); } }
  /** Cả bọn nhún lên một cái: bao lâu nữa thì hết. */ nhun = 0; /** Món đẩy bé tiến lên, mét mỗi giây, chỉ có tác dụng trong khung hình ấy. */ tien = 0; /** Việc phải làm khi cất món. */ readonly khiDon: (() => void)[] = [];
  buoc(dt: number) { this.t += dt; this.dt = dt; this.khoa = max(0, this.khoa - dt); this.nhanh = max(0, this.nhanh - dt); this.nhun = max(0, this.nhun - dt); this.denK = 0; this.tien = 0; }
  /** Sau khi mọi món đã đặt xong chỗ. */
  xong(dt: number) { if (this.den_) { if (this.dem && !this.denK) { this.cho(this.be, 0, 1.9, 0, this.den_.position); this.den_.position.lerp(this.K.cam.position, 0.3); this.den_.color.set('#ffdcae'); this.denK = 0.4; } const to = this.dem ? this.denK * 5.5 : 0; this.den_.intensity += (to - this.den_.intensity) * (1 - exp(-dt * 6)); } }
  don() { for (const f of this.khiDon) f(); for (const o of [...this.ds]) this.bo(o); for (const t of this.tex) t.dispose(); for (const m of this.vl) m.dispose(); this.den_?.dispose(); quangT?.dispose(); quangT = null; }
}

/** Đổi hướng `x` ngang, `y` lên, `z` ra trước mặt theo góc quay `h` đã chốt sẵn. */
export const theoGoc = (h: number, x: number, y: number, z: number, ra: Vector3) => ra.set(x * cos(h) + z * sin(h), y, z * cos(h) - x * sin(h));
/** Đang nằm dưới đất mà cầm lại thì món bay vòng về tay, không nhảy vụt một cái; ở xa quá thì hiện dần trong tay. Gọi sau khi đã đặt chỗ cho món. */
export function veTay(d: Kit, vat: Object3D) {
  let u = 1, to = 0; const A = new Vector3(), T = new Vector3();
  return (trongTay: boolean) => { if (!to) to = vat.scale.x; if (!trongTay) { A.copy(vat.position); u = 0; vat.scale.setScalar(to); return; } if (u >= 1) return; T.copy(vat.position); const xa = A.distanceTo(T); u = min(1, u + d.dt / (0.24 + min(xa, 5) * 0.06)); if (xa < 5) vong(A, T, muot(u), 0.25 + xa * 0.12, vat.position); else vat.scale.setScalar(to * max(0.01, muot(u))); };
}
/** Món đẩy, dắt ở xa trước mặt thì vòng theo từ từ khi bé quay người, không quất vèo một cái. `ve` là đang quay về phía máy bao nhiêu phần. */
export function vongTheo(d: Kit, k = 5) {
  let M: Cam | null = null, h = 0;
  return (c: Cam) => { if (!M) { M = Object.create(c) as Cam; h = c.h; } h += (c.h - h - TAU * Math.round((c.h - h) / TAU)) * (1 - exp(-d.dt * k)); M.h = h; return { M, ve: max(0, cos(h - (d.K.xoay?.a ?? 0))) }; };
}

/** Que cầm trong tay phải, món gắn ở ngọn. `dau` là chỗ ngọn que. */
export function que(d: Kit, vat: Object3D, o: { dai: number; ngang?: number; truoc?: number; duoi?: number; mau?: string; r?: number; tay?: number; lun?: number }) {
  const s = d.soi(o.mau ?? TRE, o.r ?? 0.014), A = new Vector3(), H = new Vector3(), dau = new Vector3();
  return {
    dau, s, tu: (c: Cam) => { c.ng.tay[0].rotation.set(o.tay ?? -1.1, 0, -0.12); },
    tick(c: Cam, lac = 0, lacT = 0) { d.huong(c, (o.ngang ?? -0.24) + lac, 1, (o.truoc ?? 0.22) + lacT, H).normalize(); dau.copy(c.P).addScaledVector(H, o.dai); A.copy(c.P).addScaledVector(H, -(o.duoi ?? 0.16)); s(A, dau); vat.position.copy(dau); if (o.lun) vat.position.addScaledVector(H, o.lun); vat.rotation.set(0, c.h, 0); },
  };
}
/** Hai tay bưng trước bụng. */
export const bung = (c: Cam, cao = -0.95) => { c.ng.tay[0].rotation.set(cao, 0, 0.28); c.ng.tay[1].rotation.set(cao, 0, -0.28); };
/** Hai tay giơ cao đỡ vật trên đầu. */
export const doi = (c: Cam) => { c.ng.tay[0].rotation.set(-2.75, 0, -0.42); c.ng.tay[1].rotation.set(-2.75, 0, 0.42); };

/** Món tung ra trước rồi quay tít dưới đất: con quay gỗ, con quay bìa. */
export function quayDat(d: Kit, vat: Object3D, o: { cao: number; keu: () => void; tay?: number; nghieng?: number }) {
  let u = -1, w = 0, goc = 0; const A = new Vector3(), B = new Vector3(), bong = d.bong(0.22), Q = new Vector3(), ve = veTay(d, vat);
  return {
    get w() { return w; }, get dang() { return u >= 0; },
    tu(c: Cam) { c.ng.tay[0].rotation.set(u >= 0 && u < 0.3 ? -0.4 : o.tay ?? -0.9, 0, -0.1); },
    tha(c: Cam) { if (u >= 0 && u < 0.6) return false; u = 0; A.copy(c.P); d.cho(c, -0.35, o.cao, 1.35, B); w = 27; o.keu(); return true; },
    tick(c: Cam) {
      if (u < 0) { vat.position.copy(c.P); vat.position.y += 0.05; vat.rotation.set(0.3, c.h, 0.2); ve(true); bong(Q.set(c.x, 9, c.z)); return; }
      u += d.dt; if (u < 0.36) { vong(A, B, u / 0.36, 0.35, vat.position); } else { w = max(0, w - d.dt * 3.4); vat.position.copy(B); if (Math.random() < d.dt * w * 0.5) d.K.tron.them(B.x, 0.04, B.z, (random() - 0.5) * 1.4, 0.5, (random() - 0.5) * 1.4, 0.03, '#d9b98a', 0.4); }
      goc += w * d.dt; const yeu = max(0, 1 - w / 9), la = (0.05 + yeu * (o.nghieng ?? 0.5)) * min(1, w + 0.4), a = d.t * (1.4 + yeu * 4); vat.rotation.set(sin(a) * la, 0, cos(a) * la); vat.rotateY(-goc); if (u > 0.36) { const r = 0.12 * yeu; vat.position.x += cos(a) * r; vat.position.z += sin(a) * r; }
      ve(false); bong(vat.position); if (u > 0.36 && (w <= 0.05 || hypot(c.x - B.x, c.z - B.z) > 6.5)) { u = -1; w = 0; }
    },
  };
}
/** Cờ, dải lụa bay theo gió: `goc` là chỗ buộc, bay về phía sau người cầm. */
export function coBay(d: Kit, vl: Material, o: { dai: number; cao: number; nheo?: boolean; song?: number }) {
  const v = d.vai(12, 4, vl), H = new Vector3(), N = new Vector3(); let nh = 0;
  return { v, tick(c: Cam, goc: Vector3, manh = 0) { nh += (min(1, c.v / 3 + manh) - nh) * min(1, d.dt * 3); const p = d.t * (5 + nh * 6) + c.so * 1.7, ru = 0.5 * (1 - nh) + 0.06; d.huong(c, -0.75, 0, -0.66, H).normalize(); N.set(-H.z, 0, H.x); v.cap((u, w, ra) => { const day = o.nheo ? (w - 0.5) * (1 - u * 0.96) + 0.5 : w, s = sin(p - u * (o.song ?? 5)) * 0.13 * u * o.dai; ra.copy(goc).addScaledVector(H, u * o.dai * (1 - ru * 0.35)).addScaledVector(N, s); ra.y += -day * o.cao - u * u * o.dai * ru * 0.7 + sin(p * 0.7 - u * 3) * 0.05 * u; }); } };
}
