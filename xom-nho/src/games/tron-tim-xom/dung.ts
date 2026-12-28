// Dựng hình 3D cho trốn tìm cả xóm: sân chơi, mười lăm đứa trẻ, cô Bống khổng lồ và vệt sáng ánh mắt.
// Mỗi bản đồ gom thành vài mảng lưới, bóng đổ chỉ tính một lần, nên điện thoại yếu vẫn kịp.
import { BufferAttribute, BufferGeometry, CircleGeometry, Color, DirectionalLight, DoubleSide, Fog, GreaterDepth, Group, HemisphereLight, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type MeshToonMaterial, type Object3D } from 'three';
import { mayYeu, nacVe, net3D } from '../../engine/loop.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { clamp } from '../../engine/util.ts';
import { Clay, dungChung, ink, toon, type V3 } from '../../stories/clay.ts';
import { face, patch, type Net } from '../../stories/dien-vien.ts';
import { SON, TOC, VANG } from '../../stories/models.ts';
import { BAN_DO, S } from './ban-do.ts';
import { TAM_QUET, goc, type Be, type Van } from './luat.ts';
import { nhaChung } from '../../nguoi/kho.ts';
import { BanThat, CoThat } from './nguoi-that.ts';
import { MON, dat, hat, luy } from './mon.ts';
import { coThu } from '../../thu/kho-thu.ts';
import { ThuSong, TuDo, type ViecThu } from '../../thu/song.ts';
import type { TenThu } from '../../thu/thu.ts';

const { PI, sin, cos, abs, min, max, sqrt } = Math, TAU = PI * 2, SUON = 44;
const XUONG = new Vector3(0, -1, 0), va = new Vector3(), vb = new Vector3(), qa = new Quaternion();

/** Lớp vẽ: sân trước, bóng nhìn xuyên tường ở giữa, người sau cùng. */
const lop = (o: Object3D, n: number) => o.traverse((m) => { m.renderOrder = n; });
const xuyen = (mau: string) => new MeshBasicMaterial({ color: mau, depthFunc: GreaterDepth, depthWrite: false, fog: false });
function them(g: Group, c: Clay, x?: MeshBasicMaterial) {
  const m = c.mesh(); m.castShadow = m.receiveShadow = false; lop(m, 3); g.add(m);
  if (x) { const b = new Mesh(m.geometry, x); b.renderOrder = 1; g.add(b); }
  return m;
}
function mat3(r: number, y: number, o: { nu: boolean; z?: number }) {
  const vl = toon({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }) as MeshToonMaterial; vl.map = face('vui', o.nu, false, '', 0);
  const m = new Mesh(patch(), vl); m.scale.set(r * 1.012, r * 0.985, r * 0.965); m.position.y = y; m.renderOrder = 4;
  return { m, net(n: Net, st: 0 | 1 | 2 = 0) { const t = face(n, o.nu, false, '', st); if (vl.map !== t) vl.map = t; }, dispose() { m.geometry.dispose(); vl.dispose(); } };
}

/** Một đứa bé: thân liền đầu, hai chân, hai tay có khớp để chạy, úp mặt, vẫy. */
class Tre {
  readonly root = new Group(); private than = new Group(); private chan: Group[] = []; private tay: Group[] = []; readonly bong: Mesh; private mat: ReturnType<typeof mat3>; private buoc = 0;
  constructor(i: number, x?: MeshBasicMaterial) {
    const v = NGUOI[i], l = v.look, nu = !!v.nu, c = new Clay(), ao = l.shirt, y0 = 0.86, R = 0.205;
    c.cyl(ao, 0.12, 0.165, 0.32, 0, 0.36, 0, 12); c.ball(ao, 0, 0.67, 0, 0.13, 0.05, 0.1, 1); c.cyl(l.skin, 0.05, 0.05, 0.07, 0, 0.68, 0, 8); c.cyl(l.shorts, 0.168, 0.155, 0.1, 0, 0.3, 0, 12);
    if (l.star) c.ball(VANG, 0, 0.55, 0.13, 0.05, 0.05, 0.02, 0);
    if (nu) c.cyl(ao, 0.16, 0.235, 0.12, 0, 0.27, 0, 12);
    c.ball(l.skin, 0, y0, 0, R, R * 0.97, R * 0.95, 2); for (const s of [-1, 1]) c.ball(l.skin, s * R * 0.99, y0 - 0.01, 0, 0.034, 0.05, 0.026, 0);
    c.ball(TOC, 0, y0 + 0.036, -0.04, R * 1.055, R * 1.01, R * 1.02, 2);
    if (nu) { if (i % 4 === 1) for (const s of [-1, 1]) { c.ball(TOC, s * 0.2, y0 + 0.1, -0.06, 0.08, 0.08, 0.08, 1); c.ball(SON, s * 0.15, y0 + 0.13, -0.03, 0.035); } else for (const s of [-1, 1]) { c.rope(TOC, [[s * 0.18, y0 + 0.02, -0.03], [s * 0.26, y0 - 0.1, -0.01], [s * 0.25, y0 - 0.22, 0.02]], 0.045, 0.025); c.ball(i % 2 ? SON : VANG, s * 0.25, y0 - 0.19, 0.01, 0.036, 0.036, 0.036, 0); } }
    else if (i === 14) { c.ball(TOC, 0, y0 + 0.24, -0.02, 0.06, 0.07, 0.06, 1); c.ball(SON, 0, y0 + 0.19, -0.02, 0.04, 0.025, 0.04, 0); }
    else for (let k = 0; k < 4; k++) c.ball(TOC, -0.09 + k * 0.058, y0 + 0.158, 0.115, 0.045, 0.035, 0.045, 0);
    if (i === 8 || i === 10) { c.cone('#ecd9a0', 0.36, 0.23, 0, y0 + 0.1, -0.01, 14); }
    them(this.than, c, x); this.mat = mat3(R, y0, { nu }); this.than.add(this.mat.m);
    for (const s of [-1, 1]) {
      const g = new Group(), a = new Clay(); a.bar(l.shorts, [0, 0, 0], [0, -0.13, 0], 0.075, 0.075, 8); a.bar(l.skin, [0, -0.12, 0], [0, -0.32, 0], 0.052, 0.045, 8); a.ball('#5e4632', 0, -0.335, 0.03, 0.056, 0.032, 0.09, 0);
      g.position.set(s * 0.08, 0.36, 0); them(g, a, x); this.root.add(g); this.chan.push(g);
      const h = new Group(), b = new Clay(); b.bar(l.tank ? l.skin : ao, [0, 0, 0], [0, -0.13, 0], 0.056, 0.056, 8); b.bar(l.skin, [0, -0.12, 0], [0, -0.27, 0], 0.042, 0.038, 8); b.ball(l.skin, 0, -0.29, 0, 0.05, 0.05, 0.05, 0);
      h.position.set(s * 0.15, 0.66, 0); them(h, b, x); this.than.add(h); this.tay.push(h);
    }
    this.root.add(this.than); this.bong = new Mesh(new CircleGeometry(0.27, 16), new MeshBasicMaterial({ color: '#1c0f08', transparent: true, opacity: 0.26, depthWrite: false })); this.bong.rotation.x = -PI / 2; this.bong.renderOrder = 2;
  }
  ve(b: Be, t: number, dt: number, hien: boolean, sang = false) {
    const r = this.root, chay = b.toc > 0.3, nap = b.vai === 'nap', thay = b.vai === 'thay', ngoi = b.vai === 'ngoi'; r.visible = this.bong.visible = hien; if (!hien) return;
    this.buoc += b.toc * dt * 3.6; const k = this.buoc, nhay = thay ? abs(sin(t * 9)) * 0.3 : chay ? abs(sin(k)) * 0.05 : 0;
    r.position.set(b.x, nhay + (ngoi ? -0.27 : 0), b.z); this.bong.position.set(b.x, 0.045, b.z); r.rotation.y += goc((ngoi ? 0.4 : thay ? 0 : b.huong) - r.rotation.y) * min(1, dt * 14); r.scale.setScalar(sang ? 1.12 : 1);
    this.than.position.y = nap ? -0.16 : 0; this.than.rotation.x = nap ? 0.34 : chay ? 0.16 : 0; this.than.rotation.z = thay ? sin(t * 9) * 0.08 : chay ? sin(k) * 0.04 : 0;
    this.chan.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.x = ngoi ? -1.45 : chay ? sin(k + (i ? PI : 0)) * 0.95 : nap ? -0.75 : 0; g.rotation.z = ngoi ? s * 0.14 : 0; });
    this.tay.forEach((g, i) => { const s = i ? 1 : -1; if (thay) g.rotation.set(0, 0, s * (2.6 + sin(t * 12) * 0.25)); else if (nap) g.rotation.set(-2.35, 0, -s * 0.42); else if (chay) g.rotation.set(sin(k + (i ? 0 : PI)) * 1.1, 0, s * 0.18); else if (ngoi) g.rotation.set(-0.5, 0, s * 0.1 + (i && sin(t * 1.1 + b.i) > 0.6 ? 2.2 + sin(t * 9) * 0.3 : 0)); else g.rotation.set(sin(t * 2 + b.i) * 0.08, 0, s * 0.14); });
    this.mat.net(thay ? 'ngac' : b.lo > 0.25 ? 'lo' : ngoi || chay ? 'cuoi' : 'vui', thay ? 2 : sin(t * 1.7 + b.i * 2) > 0.97 ? 1 : 0);
  }
  don() { this.mat.dispose(); this.bong.geometry.dispose(); (this.bong.material as MeshBasicMaterial).dispose(); }
}

/** Cô Bống: con rối nước cao hơn ba mét, lướt trên đài sen, đầu quay được một vòng. */
class CoBong {
  readonly root = new Group(); private than = new Group(); private dau = new Group(); private khop: Group[] = []; private bong: Mesh; private mat: ReturnType<typeof mat3>; private dang = [0, 0, 0]; private long = { a: [new Vector3(), new Vector3()] };
  private mi: Mesh[] = []; private den: MeshBasicMaterial;
  constructor(x: MeshBasicMaterial) {
    const de = new Clay(), c = new Clay(), h = new Clay(), go = '#e9bf8a';
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; de.at(sin(a) * 0.62, 0.05, cos(a) * 0.62, a, 1, () => de.ball(i % 2 ? '#f09ab0' : '#f7c3cf', 0, 0.14, 0.1, 0.17, 0.2, 0.09, 1), 0.5); } de.cyl('#5f9d45', 0.7, 0.82, 0.12, 0, 0, 0, 20); de.cyl(VANG, 0.6, 0.62, 0.1, 0, 0.2, 0, 18);
    them(this.root, de, x);
    // Váy lĩnh, thắt lưng hoa lý, yếm đỏ, áo cánh hồng sen
    c.cyl('#3a2a4d', 0.36, 0.66, 1.15, 0, 0.28, 0, 18); c.cyl(VANG, 0.655, 0.67, 0.07, 0, 0.3, 0, 18); c.cyl('#e8a530', 0.6, 0.62, 0.04, 0, 0.5, 0, 18); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.bar('#54407a', [sin(a) * 0.62, 0.42, cos(a) * 0.62], [sin(a) * 0.38, 1.38, cos(a) * 0.38], 0.022, 0.014, 4); }
    c.cyl('#8fbf4d', 0.37, 0.37, 0.15, 0, 1.36, 0, 16); for (const s of [-1, 1]) c.box('#8fbf4d', 0.13, 0.62, 0.03, s * 0.1, 0.78, 0.55, 0, -0.24, s * 0.12);
    c.cyl('#e0567a', 0.3, 0.37, 0.72, 0, 1.46, 0, 16); c.ball('#e0567a', 0, 2.17, 0, 0.36, 0.13, 0.27, 2); c.ball(SON, 0, 1.86, 0.17, 0.235, 0.33, 0.19, 2); c.ball('#fff3dc', 0, 2.14, 0.17, 0.15, 0.1, 0.14, 1); c.ball(VANG, 0, 1.86, 0.36, 0.06, 0.06, 0.02, 0);
    for (const s of [-1, 1]) c.ball(go, s * 0.43, 2.1, 0, 0.13, 0.13, 0.13, 1); c.cyl(go, 0.11, 0.13, 0.2, 0, 2.2, 0, 10); c.ring('#b07a3f', 0.125, 0.028, 0, 2.3, 0, PI / 2);
    them(this.than, c, x);
    const R = 0.56, y0 = 0.5; h.ball(go, 0, y0, 0, R, R * 0.97, R * 0.95, 3); for (const s of [-1, 1]) { h.ball(go, s * R, y0 - 0.02, 0, 0.08, 0.13, 0.07, 1); h.ball(VANG, s * R * 1.05, y0 - 0.19, 0.02, 0.05); }
    h.ball(TOC, 0, y0 + 0.1, -0.12, R * 1.06, R * 1.02, R * 1.0, 3); h.ball(TOC, 0, y0 + 0.47, 0.22, 0.3, 0.13, 0.27, 1);
    for (const s of [-1, 1]) { h.ball(TOC, s * 0.48, y0 + 0.42, -0.06, 0.24, 0.24, 0.24, 2); h.ring(SON, 0.17, 0.05, s * 0.38, y0 + 0.33, -0.04, 0.5, s * 1.1); for (const q of [-1, 1]) h.ball(SON, s * 0.46 + q * 0.11, y0 + 0.2, 0.12, 0.1, 0.065, 0.05, 1); }
    h.soft(() => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) h.ball('#fffdf6', s * (0.2 + i * 0.075), y0 + 0.5 - i * 0.045, 0.3 - i * 0.06, 0.045, 0.045, 0.03, 0); h.ball(VANG, 0, y0 + 0.53, 0.36, 0.07, 0.07, 0.04, 0); }); // vòng hoa cài tóc
    them(this.dau, h, x); this.mat = mat3(R, y0, { nu: true }); this.dau.add(this.mat.m); this.dau.position.y = 2.32; this.than.add(this.dau);
    this.den = new MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: 0.85, depthWrite: false, fog: false }); for (const s of [-1, 1]) { const m = new Mesh(new CircleGeometry(0.105, 18), this.den); const a = s * 0.46; m.position.set(sin(a) * R * 0.97, y0 + 0.02, cos(a) * R * 0.97 + 0.02); m.rotation.y = a; m.renderOrder = 5; this.dau.add(m); this.mi.push(m); }
    for (const s of [-1, 1]) { const a = new Clay(), b = new Clay(); a.bar('#e0567a', [0, 0, 0], [0, -0.5, 0], 0.135, 0.12, 12); a.ball(go, 0, -0.58, 0, 0.1, 0.1, 0.1, 1); b.bar('#fff3dc', [0, -0.08, 0], [0, -0.2, 0], 0.11, 0.1, 12); b.bar(go, [0, -0.18, 0], [0, -0.46, 0], 0.085, 0.075, 12); b.ball(go, 0, -0.55, 0, 0.13, 0.15, 0.09, 1); for (const k of [-1, 0, 1]) b.bar(go, [k * 0.06, -0.6, 0], [k * 0.085, -0.74, 0.01], 0.035, 0.03, 6); const g = new Group(), k = new Group(); them(g, a, x); them(k, b, x); g.position.set(s * 0.45, 2.1, 0); this.than.add(g, k); this.khop.push(g, k); }
    this.root.add(this.than); this.bong = new Mesh(new CircleGeometry(0.95, 24), new MeshBasicMaterial({ color: '#1c0f08', transparent: true, opacity: 0.28, depthWrite: false })); this.bong.rotation.x = -PI / 2; this.bong.position.y = 0.04; this.bong.renderOrder = 2; this.root.add(this.bong);
  }
  /** Đặt bàn tay bên `i` tới điểm đích, khuỷu tự gập ra ngoài. */
  private dua(i: number, p: V3) {
    const s = i ? 1 : -1, g = this.khop[i * 2], k = this.khop[i * 2 + 1], L1 = 0.58, L2 = 0.6; va.set(...p).sub(g.position); if (va.length() > L1 + L2 - 0.02) va.setLength(L1 + L2 - 0.02); const d = va.length(), h = sqrt(max(0, L1 * L1 - (d * d) / 4));
    vb.set(s * 0.9, -0.35, -0.25); const n = va.clone().normalize(); vb.addScaledVector(n, -vb.dot(n)).normalize(); const e = va.clone().multiplyScalar(0.5).addScaledVector(vb, h); g.quaternion.copy(qa.setFromUnitVectors(XUONG, e.clone().normalize())); k.position.copy(g.position).add(e); k.quaternion.copy(qa.setFromUnitVectors(XUONG, va.clone().sub(e).normalize()));
  }
  ve(V: Van, t: number, dt: number) {
    const B = V.bong, che = B.pha === 'dem' || B.pha === 'demlai', soi = B.pha === 'soi' || (V.kieu !== 0 && V.cuaSoi > 0), di = B.toc > 0.2, em = min(1, dt * 9), D = this.dang; [che, soi, di].forEach((x, i) => { D[i] += (+x - D[i]) * em; });
    this.root.position.set(B.x, 0, B.z); this.root.rotation.y += goc(B.huong - this.root.rotation.y) * min(1, dt * 12);
    this.than.position.y = 0.05 + sin(t * 3) * 0.025; this.than.rotation.x = D[2] * 0.1 + D[1] * 0.24 + D[0] * 0.08; this.than.rotation.z = sin(t * 7) * 0.05 * D[2];
    this.dau.rotation.y = goc(B.dau - this.root.rotation.y); this.dau.rotation.x = D[0] * 0.24 + D[1] * 0.2; this.dau.rotation.z = B.pha === 'quet' ? sin(t * 30) * 0.02 : sin(t * 2.2) * 0.05;
    const quay = this.dau.rotation.y; for (const i of [0, 1]) { const s = i ? 1 : -1, v = this.long.a[i], lac = sin(t * 7 + i * PI) * 0.35 * D[2]; const fx = sin(quay) * 0.52 + cos(quay) * s * 0.2, fz = cos(quay) * 0.52 - sin(quay) * s * 0.2; v.set(D[0] * fx + (1 - D[0]) * s * (0.68 - D[1] * 0.2), D[0] * 2.72 + (1 - D[0]) * (1.12 + D[1] * 0.28), D[0] * fz + (1 - D[0]) * (0.16 + lac + D[1] * 0.62)); this.dua(i, [v.x, v.y, v.z]); }
    const quet = B.pha === 'quet'; this.mi.forEach((m) => { m.visible = !che; }); this.den.color.set(quet ? '#ff5a3c' : '#ffe14a'); this.den.opacity = quet ? 0.95 : 0.5 + sin(t * 5) * 0.12;
    this.mat.net(che ? 'ngu' : quet ? 'quyet' : soi ? 'ngac' : 'vui', che ? (sin(t * 11) > 0 ? 2 : 1) : 0);
  }
  don() { this.mat.dispose(); this.bong.geometry.dispose(); (this.bong.material as MeshBasicMaterial).dispose(); this.den.dispose(); this.mi.forEach((m) => m.geometry.dispose()); }
}

const TROI = [['#8fd0de', '#f4efc4'], ['#f0b98a', '#fbe3b8'], ['#9fd6c4', '#f2efc6'], ['#f3c58e', '#fbe9c6']];
export interface Nhin { x: number; z: number; xa: number; nghieng: number; xoay?: number; y?: number; em?: number }

export class Khung {
  readonly canvas = document.createElement('canvas');
  private gl: WebGLRenderer; private scene = new Scene(); private cam = new PerspectiveCamera(42, 1, 1, 150); private fog = new Fog('#fff', 30, 60);
  private sun = new DirectionalLight('#fff0d4', 2.35); private san: Group | null = null; private so = -1; private tre: (Tre | BanThat)[] = []; private co: CoBong | CoThat; private toi = xuyen('#7fe3dc'); private bongMau = xuyen('#ff8a70');
  private quat: Mesh; private quatP: Float32Array; private quatM: Float32Array; private now: Nhin | null = null; private w = 1; private h = 1; private p = new Vector3();

  constructor(khung: HTMLElement) {
    this.gl = new WebGLRenderer({ canvas: this.canvas, antialias: !mayYeu(), powerPreference: 'high-performance' }); khung.insertBefore(this.canvas, khung.lastElementChild);
    this.gl.shadowMap.enabled = nacVe() < 2; this.gl.shadowMap.type = PCFShadowMap; this.gl.shadowMap.autoUpdate = false; this.gl.outputColorSpace = SRGBColorSpace;
    ink.visible = nacVe() < 3; const s = this.sun; s.position.set(9, 24, 13); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.04; Object.assign(s.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 2, far: 60 }); this.scene.add(s, new HemisphereLight('#eef7ff', '#d8ae80', 1.8)); this.scene.fog = this.fog;
    this.co = CoThat.san() ? new CoThat(this.bongMau) : new CoBong(this.bongMau); this.scene.add(this.co.root);
    this.quatP = new Float32Array((SUON + 2) * 3); this.quatM = new Float32Array((SUON + 2) * 4); const g = new BufferGeometry(), id: number[] = []; for (let i = 1; i <= SUON; i++) id.push(0, i, i + 1); g.setAttribute('position', new BufferAttribute(this.quatP, 3)); g.setAttribute('color', new BufferAttribute(this.quatM, 4)); g.setIndex(id);
    this.quat = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, fog: false })); this.quat.frustumCulled = false; this.quat.renderOrder = 2; this.scene.add(this.quat);
  }
  private dongVat: { s: ThuSong; td: TuDo }[] = []; private gio = 0;
  private tha(ten: TenThu, cao: number, x: number, z: number, g: number, r: number, viec: ViecThu[]) { if (!coThu(ten)) return false; const s = new ThuSong(ten, { cao, nhe: true }).coBong(); s.root.position.set(x, 0, z); s.root.rotation.y = g; this.scene.add(s.root); this.dongVat.push({ s, td: new TuDo(s, { r, viec }) }); return true; }
  /** Dựng bản đồ, giữ lại nếu vẫn là bản đồ cũ. */
  doiMap(so: number) {
    if (so === this.so) return; this.so = so; this.xoaSan();
    const N = 4, o: Clay[] = Array.from({ length: N * N }, () => new Clay()), oCua = (x: number, z: number) => o[clamp(Math.floor(((z + S) / (S * 2)) * N), 0, N - 1) * N + clamp(Math.floor(((x + S) / (S * 2)) * N), 0, N - 1)], g = new Group();
    const dai = 26, b = 0.8; for (let z = -dai; z < dai - 0.01; z += b) for (let x = -dai; x < dai - 0.01; x += b) oCua(x, z).quad(dat(so, x + b / 2, z + b / 2), [x, 0, z], [x, 0, z + b], [x + b, 0, z + b], [x + b, 0, z]);
    for (const q of this.dongVat) { q.s.root.removeFromParent(); q.s.don(); } this.dongVat = [];
    BAN_DO[so].vat.forEach(([k, x, z, q = 0, s = 1], i) => { const c = oCua(x, z), g = (q * PI) / 180; if (k === 'ga' && this.tha('gamai', 0.6 * s, x, z, g, 0.7, ['an', 'an', 'dung'])) { for (let j = 0; j < 3; j++) this.tha('gacon', 0.32 * s, x + [0.5, -0.35, 0.2][j], z + [0.3, 0.45, 0.62][j], j * 2, 0.8, ['an', 'dung', 'an']); return; } const song = k === 'trau' && this.tha('trau', 1.5 * s, x, z, g, 0, ['an', 'dung', 'an']); if (song) { c.at(x, 0, z, g, s, () => MON.trau(c, hat(i * 131 + so * 977 + 7), -1)); return; } c.at(x, 0, z, (q * PI) / 180, s, () => MON[k](c, hat(i * 131 + so * 977 + 7), i)); });
    const v = new Clay(); luy(v, S, so); o.push(v);
    for (const c of o) g.add(c.mesh()); this.san = g; this.scene.add(g); this.gl.shadowMap.needsUpdate = true;
    const [, chan] = TROI[so]; this.scene.background = new Color(chan); this.fog.color.set(chan); ink.uniforms.fog.value = new Color(chan); this.now = null;
  }
  private xoaSan() { if (!this.san) return; this.scene.remove(this.san); this.san.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); this.san = null; }
  /** `ai[i]` là số thứ tự trong xóm của bạn trốn thứ i. */
  doiBan(ai: number[], coBanToi: boolean) {
    for (const t of this.tre) { this.scene.remove(t.root, t.bong); if (t instanceof Tre) t.root.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); t.don(); }
    this.tre = ai.map((a, i) => { const x = coBanToi && i === 0 ? this.toi : undefined, t = BanThat.san(a) ? new BanThat(a, x) : new Tre(a, x); this.scene.add(t.root, t.bong); return t; });
  }
  /** Đang chạy bù cho máy chậm thì chỉ tính, không vẽ. */
  khongVe = false;
  cham() {
    if (net3D(this.w, this.h) !== this.gl.getPixelRatio()) this.co_(this.w, this.h);
    ink.visible = nacVe() < 3; if (nacVe() > 1 && this.gl.shadowMap.enabled) { this.gl.shadowMap.enabled = false; this.scene.traverse((m) => { if (m instanceof Mesh) for (const x of [m.material].flat()) x.needsUpdate = true; }); }
  }
  co_(w: number, h: number) { this.w = w; this.h = h; this.gl.setPixelRatio(net3D(w, h)); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  /** Vẽ một khung hình. `hien(b)` cho biết bạn nào nhìn thấy được. */
  ve(V: Van, n: Nhin, t: number, dt: number, hien: (b: Be) => boolean, mat = true) {
    const a = this.now ?? (this.now = { ...n }), k = n.em ? 1 - Math.exp(-dt * n.em) : 1; a.x += (n.x - a.x) * k; a.z += (n.z - a.z) * k; a.xa += (n.xa - a.xa) * k; a.nghieng += (n.nghieng - a.nghieng) * k; a.y = (a.y ?? 0) + ((n.y ?? 0) - (a.y ?? 0)) * k; const x = n.xoay ?? 0;
    this.cam.position.set(a.x + sin(x) * cos(a.nghieng) * a.xa, a.y + sin(a.nghieng) * a.xa, a.z + cos(x) * cos(a.nghieng) * a.xa); this.cam.lookAt(a.x, a.y, a.z); this.fog.near = a.xa + 13; this.fog.far = a.xa + 38; ink.uniforms.near.value = this.fog.near; ink.uniforms.far.value = this.fog.far; ink.uniforms.k.value = 0.82;
    if (!this.khongVe) { this.gio += dt; for (const q of this.dongVat) q.td.tick(this.gio, dt); }
    this.tre.forEach((q, i) => { const b = V.be[i]; if (b) q.ve(b, t, dt, hien(b), V.kieu === 0 && i === 0); }); this.co.ve(V, t, dt); this.veQuat(V, mat); if (!this.khongVe) this.gl.render(this.scene, this.cam); ink.uniforms.k.value = 1;
  }
  /** Vệt sáng trên mặt đất: đúng chỗ cô Bống nhìn thấy, vướng vật cản thì dừng. */
  private veQuat(V: Van, mat: boolean) {
    const B = V.bong, q = B.pha === 'quet', co = mat && (B.pha === 'di' || B.pha === 'soi' || (q && B.t > 0.2)); this.quat.visible = co; if (!co) return;
    const xa = q ? TAM_QUET : V.m.xa, r = q ? 0.7 : V.m.rong, P = this.quatP, M = this.quatM, [cr, cg, cb] = q ? [1, 0.22, 0.12] : [1, 0.83, 0.1]; P.set([B.x, 0.07, B.z]); M.set([cr, cg, cb, 0.62]);
    for (let i = 0; i <= SUON; i++) { const g = B.dau - r + (i / SUON) * r * 2, d = V.san.tia(B.x, B.z, g, xa), j = (i + 1) * 3; P[j] = B.x + sin(g) * d; P[j + 1] = 0.07; P[j + 2] = B.z + cos(g) * d; M.set([cr, cg, cb, 0.62 - 0.36 * (d / xa)], (i + 1) * 4); }
    this.quat.geometry.attributes.position.needsUpdate = this.quat.geometry.attributes.color.needsUpdate = true;
  }
  /** Điểm trong sân ứng với chỗ nào trên màn hình. */
  chieu(x: number, y: number, z: number): [number, number, boolean] { this.p.set(x, y, z).project(this.cam); return [((this.p.x + 1) / 2) * this.w, ((1 - this.p.y) / 2) * this.h, this.p.z < 1]; }
  get tam() { return this.gl.info.render; }
  chup(c: CanvasRenderingContext2D, w: number, h: number) { this.gl.render(this.scene, this.cam); c.drawImage(this.canvas, 0, 0, w, h); }
  stop() { for (const q of this.dongVat) q.s.don(); this.xoaSan(); this.doiBan([], false); this.scene.remove(this.co.root); if (this.co instanceof CoBong) this.co.root.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); this.co.don(); for (const x of nhaChung) x.dispose(); this.quat.geometry.dispose(); (this.quat.material as MeshBasicMaterial).dispose(); this.toi.dispose(); this.bongMau.dispose(); this.sun.dispose(); for (const x of dungChung) x.dispose(); this.gl.dispose(); this.gl.forceContextLoss(); this.canvas.remove(); }
}

