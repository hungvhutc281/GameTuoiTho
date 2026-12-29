// Người thật cho các trang vẽ phẳng: dựng người 3D, đặt đúng tư thế trò cần rồi chụp ngay vào tranh.
// Máy khỏe thì mỗi khung chụp mới nên thở, chớp mắt, đi đứng liền mạch; máy yếu thì cất ảnh từng tư thế để dùng lại.
import { DirectionalLight, DoubleSide, Euler, Group, HemisphereLight, Mesh, MeshLambertMaterial, MeshPhongMaterial, OrthographicCamera, Quaternion, Scene, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { bam, hoaBong, noDo, veBan, veCoBong } from './ban-nho.ts';
import type { CamTay, Ctx, KidLook, KidPose } from '../art/figures.ts';
import { BONG, TAY_CUOI, baoCoNguoi, datTay, type CoDang, type DieuDang, type ThuDang, type VeThat } from '../art/nguoi-that.ts';
import { coThu, taiThu } from '../thu/kho-thu.ts';
import { ThuSong, type ViecThu } from '../thu/song.ts';
import type { Deo } from '../art/nguoi-deo.ts';
import { LOAI, type TenThu } from '../thu/thu.ts';
import { khongCard, nacVe } from '../engine/loop.ts';
import { doiMu } from './mu.ts';
import { khoaDieu } from '../art/dieu-ve.ts';
import { Dieu3D, NUT } from './dieu-3d.ts';
import { coVat, dungVat, taiVat, type TenVat } from './vat-3d.ts';
import { sanNguoi, type Can } from './san.ts';
import { datDang as cuChi } from './tu-the.ts';
import { DAU, HONG, LUNG, NguoiThat, TAY, VE_MAT, XHONG, buocDi, sanSang, thaTayTu, the, type Ben, type Ve } from './that.ts';

const { PI, sin, cos, abs, min, max, hypot, floor, round, sqrt, ceil, sign } = Math, TAU = PI * 2, kep = (x: number, a = 0, b = 1) => min(b, max(a, x));
type P = readonly [number, number];
/** Đỉnh đầu ở vạch 97 trên thước 100 của tranh; máy ảnh nhìn chúc xuống một chút. */
const DINH = 97, CHUC = 0.13, CS = cos(CHUC), SN = sin(CHUC);

/** Mọi thứ cần để đặt dáng, gom chung cho kid() và deo(). */
export interface Dang { back: boolean; mood: KidPose['mood']; nham: boolean; /** Hướng xoay người. */ yaw: number; quay: number; nga: number; nhun: number; chan?: readonly [P, P]; tay: readonly [P | null, P | null]; nam: number; chay: number | null; reo: boolean; bam: boolean; noi: boolean; /** Đang đi, đang chạy thì nhanh mấy mét một giây, để sải chân cho vừa. */ toc?: number; /** Được tự xoay theo hướng đang di chuyển. */ theo: boolean; cam?: CamTay; camTo?: number; bung?: KidPose['bung']; siet?: boolean }
/** Tay bên trái, bên phải theo người xem là tay nào của nhân vật. Đang chạy thì người tự xoay hướng nên theo dáng gốc, để món đồ ở nguyên một tay. */
export const benTay = (d: Dang, i: 0 | 1): Ben => ((i === 1) === (d.theo ? !d.back : cos(d.yaw) >= 0) ? 'T' : 'P');

export const khoaLook = (l: KidLook) => `${l.shirt}${l.shorts}${l.skin}${+!!l.tank}${+!!l.star}${+!!l.bow}${l.hat ?? ''}`;

/** Cô Bống trong trò trốn tìm cũng đứng chung một khung với các bạn. */
const LOOK_CO: KidLook = { shirt: '#e0567a', shorts: '#3a2a4d', skin: '#f0c9a4', hat: 'cobong' }, veCua = (l: KidLook, lod: 0 | 1 | 2): Ve => (l.hat === 'cobong' ? veCoBong(1.62, lod) : veBan(l, lod));
export interface Mau { n: NguoiThat; goc: Group; u: number; dung: number; lech: number; /** Đồ đã đưa vào tay, khóa là bên tay và tên món. */ do_: Map<string, Group> }
const mau = new Map<string, Mau>(); let hinh: WebGLRenderer | null = null, canh: Scene, may: OrthographicCamera, W = 0, H = 0, hong = false;
/** Dựng một người theo dáng vẽ của trò, chưa đặt vào cảnh nào: tranh phẳng chụp ảnh họ, còn sân 3D thì thả thẳng họ vào sân. */
export function dungMau(l: KidLook, lod: 0 | 1 | 2): Mau | null {
  const ve = veCua(l, lod); if (!sanSang(ve)) return null;
  const n = new NguoiThat(ve), goc = new Group(); goc.add(n.root); n.tho = 0; const to = l.hat === 'khan' ? 1.06 : l.hat === 'cobong' ? 1.1 : 1.17; n.t.x.dau.scale.setScalar(to); // đầu to hơn chút: ở cỡ nhỏ mới thấy được nét mặt
  if (l.hat === 'non') doiMu(n, 'non'); else if (l.hat === 'khan') doiMu(n, 'khan', '#20263f'); else if (l.hat === 'bitmat') doiMu(n, 'bitmat', '#d9402f');
  if (l.hat === 'cobong') hoaBong(n); if (l.bow && ve.dang === 'begai') noDo(n);
  return { n, goc, u: (n.H * (1 + n.so_1 * (to - 1)) * CS) / DINH, dung: 0, lech: bam(khoaLook(l) + lod) % 97, do_: new Map() };
}
function layMau(l: KidLook, lod: 0 | 1 | 2): Mau | null {
  const k = khoaLook(l) + lod; let m = mau.get(k) ?? null; if (m) return m; m = dungMau(l, lod); if (!m) return null;
  m.goc.traverse((o) => { o.castShadow = o.receiveShadow = false; }); m.goc.visible = false; canh.add(m.goc); mau.set(k, m);
  if (mau.size > 26) { const [cu, x] = [...mau].filter(([q]) => q !== k).sort((a, b) => a[1].dung - b[1].dung)[0]; canh.remove(x.goc); x.n.don(); mau.delete(cu); } // bộ ít dùng nhất nhường chỗ
  return m;
}

/* ---- Đồ cầm trên tay ---- */
/** Cách nắm từng món, tính cho tay trái của nhân vật (tay phải tự soi gương): phóng to mấy lần cho dễ thấy, tâm của món ở đâu, dời khỏi lòng bàn tay mấy mét, xoay. `dung`: luôn xoay theo mắt người xem (lon đứng thẳng thấy nhãn) chứ không ngả theo cẳng tay. */
const NAM: Record<TenVat, { to: number; tam: [number, number, number]; p: [number, number, number]; r: [number, number, number]; dung?: boolean; nam: number }> = {
  dep: { to: 1.4, tam: [0, 0.012, -0.075], p: [-0.012, -0.01, 0], r: [1.5, 0, 0.12], nam: 0.7 }, coca: { to: 1.35, tam: [0, 0.055, 0], p: [-0.034, -0.02, 0.012], r: [0.12, 0, 0.1], dung: true, nam: 0.5 }, bohuc: { to: 1.45, tam: [0, 0.044, 0], p: [-0.034, -0.02, 0.012], r: [0.12, 0, 0.1], dung: true, nam: 0.5 },
  quay: { to: 1.75, tam: [0, 0.07, 0], p: [-0.02, -0.055, 0.02], r: [0.1, 0, 0.2], dung: true, nam: 0.6 }, ngoi: { to: 1.6, tam: [0, 0.004, 0], p: [-0.012, -0.05, 0.03], r: [1.15, 0, 0.3], dung: true, nam: 0.55 }, nieu: { to: 1, tam: [0, 0.07, 0], p: [-0.1, -0.05, 0], r: [0.1, 0, 0], dung: true, nam: 0.4 }, buoi: { to: 1.5, tam: [0, 0, 0], p: [-0.045, -0.03, 0.012], r: [0.2, 0, 0.3], nam: 0.42 }, que: { to: 1.5, tam: [0, 0.03, 0], p: [-0.004, -0.02, 0.01], r: [0.3, 0, -0.75], dung: true, nam: 1 }, cuon: { to: 1.4, tam: [0, 0, 0], p: [-0.014, -0.012, 0.012], r: [0.2, 0, 1.25], dung: true, nam: 0.85 },
};
const CHO_VAT = new Set<TenVat>(), EU = new Euler(), QT = new Quaternion();
const choVat = (t: TenVat) => { if (!CHO_VAT.has(t)) { CHO_VAT.add(t); void taiVat([t]).then(baoCoNguoi); } };
/** Dựng một món, gốc ở giữa thân. Đèn chụp người khá gắt, vỏ lon dễ trắng xoá nên hạ màu xuống. */
function monDo(t: TenVat) { const q = NAM[t].tam, v = dungVat(t, { tho: khongCard(), mau: ['#c23a24', '#ffd23f'], day: true }); v.position.set(-q[0], -q[1], -q[2]); v.traverse((o) => { o.castShadow = false; const x = o instanceof Mesh && o.material; for (const y of Array.isArray(x) ? x : [x]) if (y instanceof MeshPhongMaterial) { y.color.multiplyScalar(0.8); y.specular.multiplyScalar(0.35); } else if (t === 'dep' && y instanceof MeshLambertMaterial) y.emissive.set('#5e4012'); /* đế dép quay lưng ra đèn vẫn phải thấy rõ */ }); return v; }
function vaoTay(m: Mau, s: Ben, t: TenVat) {
  const k = s + t; let h = m.do_.get(k); if (h) return h; if (!coVat(t)) { choVat(t); return null; }
  const q = NAM[t], g = s === 'T' ? 1 : -1, tl = m.n.t.root.scale.x, xuong = m.n.t.x['tay' + s]; h = new Group(); h.add(monDo(t)); h.scale.setScalar(q.to / tl);
  h.position.set(-0.16 * g + (q.p[0] * g) / tl, -m.n.t.k.tay[1] * 0.36 + q.p[1] / tl, 0.05 + q.p[2] / tl); h.quaternion.setFromEuler(EU.set(q.r[0], q.r[1] * g, q.r[2] * g)); xuong.add(h); m.do_.set(k, h); return h;
}
/** Món bưng bằng hai tay, đặt trước bụng. */
function bungVat(m: Mau, t: TenVat) { const k = 'G' + t; let h = m.do_.get(k); if (h) return h; if (!coVat(t)) { choVat(t); return null; } h = new Group(); h.add(monDo(t)); m.goc.add(h); m.do_.set(k, h); return h; }
/** Dáng đã đặt xong mới biết cẳng tay ngả đâu: xoay các món cần đứng thẳng về phía người xem. */
function thangLai(m: Mau) { for (const [k, h] of m.do_) { const q = h.visible && k[0] !== 'G' && NAM[k.slice(1) as TenVat]; if (q && q.dung) { const p = h.parent!; p.updateWorldMatrix(true, false); p.getWorldQuaternion(QT).invert(); h.quaternion.setFromEuler(EU.set(q.r[0], q.r[1], q.r[2] * (k[0] === 'T' ? -1 : 1) * (cos(m.goc.rotation.y) < 0 ? -1 : 1))).premultiply(QT); } } }

/* ---- Đặt dáng ---- */
/** Đưa một điểm trên tranh vào không gian của người: `z` mét về phía mặt đang nhìn. */
function vao(m: Mau, yaw: number, x: number, y: number, z: number): [number, number, number] { const X = x * m.u, Z = z * cos(yaw), Y = (-y * m.u + Z * SN) / CS, c = cos(yaw), s = sin(yaw); return [X * c - Z * s, Y, X * s + Z * c]; }
export function datDang(m: Mau, d: Dang, t: number) {
  // Tay với không tới món đồ thì rướn cả người theo, như người thật
  if (d.chay === null) { let ru = 0; for (const i of [0, 1] as const) { const p = d.tay[i]; if (!p) continue; const vx = (i ? 11 : -11) + d.nga * 40, vy = -76 + d.nhun * 28, xa = hypot(p[0] - vx, p[1] - vy) - 38; if (xa > 0) ru += (sign(p[0] - vx) * min(xa, 22)) / 62; } if (ru) d.nga += ru * 0.62; }
  const n = m.n, a = n.dich, H0 = n.H, yaw = d.yaw, truoc = cos(yaw) >= 0, q = t + m.lech, L = n.L * n.root.scale.x; m.goc.rotation.y = yaw; thaTayTu(n); const ben = (i: 0 | 1): Ben => ((i === 1) === truoc ? 'T' : 'P');
  if (d.chay !== null) { buocDi(a, d.chay / TAU, d.toc ?? (d.mood === 'thuong' ? 1.2 : 3.6), H0); n.ghim = 0; n.bam = 1; }
  else {
    // Đứng: dồn chân này sang chân kia, thở, ngó nghiêng rất nhẹ
    the({}, a); n.ghim = 1; n.bam = 0; const ch = d.chan ?? [[-6.4, -3], [6.4, -3]], duoi = max(ch[0][1], ch[1][1]), hx = (ch[0][0] + ch[1][0]) / 2, tam = vao(m, yaw, hx, 0, 0), len = (-(duoi + 3) * m.u) / CS; let ha = d.nhun * 0.6 + 0.012;
    for (const i of [0, 1] as const) { const s = ben(i), p = vao(m, yaw, ch[i][0], 0, 0), lech = d.chan ? 0 : (s === 'T' ? 0.035 : -0.03) * H0; n.cho[s].set(p[0] / L, (-(ch[i][1] + 3) * m.u) / CS / L, (p[2] + lech) / L); const dx = abs(ch[i][0] - hx) * m.u / L - 0.13, dy = (duoi - ch[i][1]) * m.u / L; if (dx > 0 && dy < 0.25) ha = max(ha, 1 - sqrt(max(0.1, 1 - dx * dx)) + 0.01); }
    const la = d.chan || d.nhun > 0.1 ? 0 : sin(q * 0.8) * 0.03; a[HONG] = tam[0] / L + la; a[HONG + 1] = len / L - ha; a[HONG + 2] = tam[2] / L - d.nhun * 0.22; a[XHONG] = d.nhun * 0.3; a[LUNG] = 0.02 + d.nhun * 0.38 + sin(q * 1.9) * 0.012; a[DAU] = -d.nhun * 0.45; a[LUNG + 2] = -la * 1.5; a[DAU + 1] = sin(q * 0.55) * 0.12 * (d.quay ? 0.3 : 1);
    if (d.reo) { const y = abs(sin(q * 5)) ** 1.3; a[HONG + 1] += y * 0.05; a[LUNG + 2] += sin(q * 5) * 0.05; a[DAU + 2] += sin(q * 5) * 0.08; }
  }
  // Ngả người theo chiều trên tranh, dù đang quay hướng nào
  if (d.nga) { const z = -d.nga * cos(yaw), x = d.nga * sin(yaw); a[XHONG] += x * 0.4; a[XHONG + 2] += z * 0.4; a[LUNG] += x * 0.6; a[LUNG + 2] += z * 0.6; a[DAU + 2] -= z * 0.35; }
  a[DAU + 1] += kep(d.quay, -1, 1) * 0.4 * (truoc ? 1 : -1);
  for (const i of [0, 1] as const) { const p0 = d.tay[i]; if (!p0) continue; const s = d.theo && (d.cam || d.siet) ? benTay(d, i) : ben(i), g = s === 'T' ? 1 : -1, p: P = s === ben(i) ? p0 : [-p0[0], p0[1]], v = n.voi[s], dai = kep(1 - (abs(p[0] - (i ? 11 : -11)) - 4) / 34, 0.12, 1), cao = kep((-p[1] - 66) / 30); v.p.set(...vao(m, yaw, p[0], p[1], H0 * tronZ(dai, cao))); v.k = 1; if (cao > 0.2) v.khuyu.set(0.95 * g, -0.4, -0.1); else v.khuyu.set(0.7 * g, -0.75, -0.35); a[TAY[s] + 7] = d.nam; a[TAY[s] + 4] = cao > 0.3 ? 1.1 : 0.4; }
  for (const h of m.do_.values()) h.visible = false; if (d.cam) for (const i of [0, 1] as const) { const t = d.cam[i], s = benTay(d, i), h = t && vaoTay(m, s, t); if (h) { h.visible = true; h.scale.setScalar((NAM[t].to * (d.camTo ?? 1)) / n.t.root.scale.x); a[TAY[s] + 7] = NAM[t].nam; } }
  if (d.siet) for (const S of ['T', 'P'] as const) a[TAY[S] + 7] = 1;
  if (d.bung) { const [t, to] = d.bung, h = bungVat(m, t), co = 0.055 + 0.028 * to; if (h) { h.visible = true; h.scale.setScalar(to); h.position.set(0, 0.55 * H0, 0.115 * H0 + 0.034 * to); h.rotation.set(0.1, 0, 0); } for (const S of ['T', 'P'] as const) { const g = S === 'T' ? 1 : -1, v = n.voi[S]; v.k = 1; v.p.set(co * g, 0.535 * H0, 0.12 * H0 + 0.034 * to); v.khuyu.set(0.85 * g, -0.6, -0.35); a[TAY[S] + 7] = 0.35; a[TAY[S] + 4] = 0.2; } }
  if (d.bam) for (const S of ['T', 'P'] as const) { const g = S === 'T' ? 1 : -1, v = n.voi[S]; v.k = 1; v.p.set(0.085 * g * H0, 0.75 * H0, 0.31 * H0); v.khuyu.set(0.7 * g, -0.7, -0.2); a[TAY[S] + 7] = 0.4; a[TAY[S] + 4] = 0; }
  n.mat = d.nham ? { ...VE_MAT[MAT[d.mood]], nham: 1 } : VE_MAT[MAT[d.mood]]; if (d.noi) { const e = abs(sin(q * 7.3) * 0.6 + sin(q * 11.7) * 0.4); n.mat = { ...n.mat, ha: 0.1 + e * 0.62, tron: 0.5 * max(0, sin(q * 3.1)), cuoi: 0.5 }; a[DAU] += sin(q * 5.1) * 0.05; } n.liec.x = sin(q * 0.55 + 0.4) * 0.12; n.nhip(0); if (d.cam) thangLai(m);
}
const tronZ = (dai: number, cao: number) => 0.045 + 0.17 * dai * (1 - cao * 0.55), MAT: Record<KidPose['mood'], string> = { vui: 'vui2', cuoi: 'cuoi2', lo: 'lo2', thuong: 'binh' };

/* ---- Chụp ---- */
interface Khung { x0: number; y0: number; x1: number; y1: number }
const VUA: Khung = { x0: -46, y0: -121, x1: 46, y1: 11 }, RONG: Khung = { x0: -84, y0: -124, x1: 84, y1: 14 }, NON: Khung = { x0: -46, y0: -128, x1: 46, y1: 11 };
function chup(m: Pick<Mau, 'goc' | 'u'>, k: Khung, q: number) {
  const w = ceil((k.x1 - k.x0) * q), h = ceil((k.y1 - k.y0) * q); if (w > W || h > H) { W = max(W, w); H = max(H, h); hinh!.setSize(W, H, false); }
  may.left = k.x0 * m.u; may.right = may.left + (w / q) * m.u; may.top = -k.y0 * m.u; may.bottom = may.top - (h / q) * m.u; may.updateProjectionMatrix(); hinh!.setViewport(0, 0, w, h); hinh!.setScissor(0, 0, w + 4, h + 4); /* xóa dư ra mấy điểm, không thì viền còn vệt của lần chụp trước */ m.goc.visible = true; hinh!.render(canh, may); m.goc.visible = false; return [w, h] as const;
}

/* ---- Cất ảnh và chia thời gian ---- */
interface Anh { el: HTMLCanvasElement; w: number; h: number; q: number; k: Khung; dung: number; tay?: [P, P] }
const V1 = new Vector3();
/** Vừa chụp xong: ghi lại hai lòng bàn tay đang ở đâu trên tranh. */
function nhoTay(m: Mau, d: Dang) { for (const i of [0, 1] as const) { const p = m.n.long(benTay(d, i), V1); datTay(i, p.x / m.u, (p.z * SN - p.y * CS) / m.u); } }
const kho = new Map<string, Anh>(), gan = new Map<string, Anh>(), TRAN = 9e6; let tong = 0, khungNay = -1, ton = 0, tb = 1.2, dem = 0, demTruoc = 0, luot = 0;
const luc = () => (document.timeline?.currentTime as number | null) ?? floor(performance.now() / 16);
function cat(key: string, w: number, h: number, q: number, k: Khung): Anh {
  let el: HTMLCanvasElement | null = null; if (tong + w * h > TRAN) for (const [x, v] of [...kho].sort((a, b) => a[1].dung - b[1].dung)) { if (luot - v.dung < 40) break; kho.delete(x); tong -= v.w * v.h; if (!el && ![...gan.values()].includes(v)) el = v.el; if (tong + w * h < TRAN * 0.85) break; }
  el ??= document.createElement('canvas'); el.width = w; el.height = h; el.getContext('2d')!.drawImage(hinh!.domElement, 0, H - h, w, h, 0, 0, w, h); const a = { el, w, h, q, k, dung: luot }; kho.set(key, a); tong += w * h; return a;
}
const lt = (x: number, b: number) => round(x / b) * b, chu = (p: readonly P[] | readonly (P | null)[] | undefined, b: number) => p?.map((x) => (x ? `${round(x[0] / b)}_${round(x[1] / b)}` : '-')).join();

/* ---- Nhớ từng bạn đang ở đâu, để chạy hướng nào thì quay người hướng đó ---- */
interface Vet { x: number; y: number; vx: number; vy: number; yaw: number; luot: number; t: number }
const vet = new Map<string, Vet[]>(), gocNgan = (a: number) => ((((a + PI) % TAU) + TAU) % TAU) - PI;
function theoVet(k: string, x: number, y: number, h: number, d: Dang) {
  let ds = vet.get(k); if (!ds) vet.set(k, (ds = [])); const t = performance.now() / 1000; let v: Vet | undefined, xa = h * 0.6; for (const q of ds) { const e = hypot(q.x - x, q.y - y); if (q.luot !== luot && luot - q.luot < 4 && e < xa) { xa = e; v = q; } }
  if (!v) { if (ds.length > 11) ds.splice(0, 4); ds.push({ x, y, vx: 0, vy: 0, yaw: d.yaw, luot, t }); return; }
  const dt = kep(t - v.t, 0.004, 0.12), e = 1 - Math.exp(-dt * 9); v.vx += ((x - v.x) / dt - v.vx) * e; v.vy += ((y - v.y) / dt - v.vy) * e; v.x = x; v.y = y; v.t = t; v.luot = luot;
  const nhanh = hypot(v.vx, v.vy * 1.5) / h, dich = d.theo && d.chay !== null && nhanh > 0.35 ? Math.atan2(v.vx, v.vy * 1.5) : d.yaw; v.yaw += gocNgan(dich - v.yaw) * (1 - Math.exp(-dt * 11)); d.yaw = gocNgan(v.yaw);
}

function ve(c: Ctx, x: number, y: number, h: number, l: KidLook, d: Dang): boolean {
  if (!hinh || hong || !(h > 2)) return false; const z = c.getTransform(), tl = (hypot(z.a, z.b) * h) / 100, s = h / 100; if (!(tl > 0.02)) return true;
  const nay = luc(); if (nay !== khungNay) { khungNay = nay; ton = 0; demTruoc = dem; dem = 0; luot++; } dem++;
  const yeu = khongCard(), nac = nacVe(), k = abs(d.nga) > 0.3 || d.chan?.some((p) => abs(p[0]) > 34) || d.tay.some((p, i) => p && (abs(p[0]) > 40 || (d.cam?.[i] && (abs(p[0]) > 24 || p[1] < -92)))) ? RONG : l.hat === 'non' ? NON : VUA, tr = min(1000 / (k.x1 - k.x0), 760 / (k.y1 - k.y0));
  const bongT = performance.now() - BONG.luc < 140 && abs(BONG.x - x) < h * 0.7 && BONG.y < y - h * 0.45 && BONG.y > y - h * 2.1; if (bongT) d.noi = true; if (d.theo) theoVet(khoaLook(l), x, y, h, d); const lod = yeu || nac > 1 ? 2 : tl > 2.6 ? 0 : 1, m = layMau(l, lod as 0 | 1 | 2); if (!m) return false; m.dung = luot; const t = performance.now() / 1000;
  const song = !yeu && !nac && ton + tb < 8 && (demTruoc < 3 || demTruoc * tb < 8);
  if (song) { // chụp mới rồi in thẳng vào tranh
    const t0 = performance.now(), q = min(tr, tl * (tl < 1.6 ? 1.5 : 1)); if (!d.nham && d.chay === null && (t + m.lech * 0.37) % (3.1 + (m.lech % 5) * 0.4) < 0.12) d.nham = true;
    datDang(m, d, t); const [w, hh] = chup(m, k, q); nhoTay(m, d); c.drawImage(hinh.domElement, 0, H - hh, w, hh, x + k.x0 * s, y + k.y0 * s, (w / q) * s, (hh / q) * s); const e = performance.now() - t0; ton += e; tb += (min(e, 12) - tb) * 0.06; return true;
  }
  d.yaw = lt(d.yaw, yeu ? PI / 4 : PI / 8); const nhip = yeu ? 4 : 8, pha = d.chay !== null ? `c${((floor((d.chay / TAU) * (yeu ? 8 : 12)) % 12) + 12) % 12}` : `d${floor(((t + m.lech) / 7.85) * nhip) % nhip}`, q = min(tr, 2 ** (ceil(Math.log2(max(0.25, tl * (yeu ? 0.8 : 1))) * 2) / 2)), goc = `${khoaLook(l)}|${d.theo ? round(d.yaw / (PI / 4)) : +d.back}|${+(d.chay !== null)}${d.cam ? d.cam.join('_') + (d.camTo ?? '') : ''}${d.bung ?? ''}${d.siet ? 's' : ''}|${lt(d.nga, 0.4).toFixed(1)}|${lt(d.nhun, 0.4).toFixed(1)}|${chu(d.chan, 16)}|${chu(d.tay, 16)}`;
  const key = `${goc}|${lod}|${q.toFixed(2)}|${pha}|${d.mood}|${+d.nham}|${lt(d.yaw, yeu ? PI / 4 : PI / 8).toFixed(2)}|${lt(d.quay, 0.34).toFixed(1)}|${lt(d.nga, 0.07).toFixed(2)}|${lt(d.nhun, 0.12).toFixed(2)}|${chu(d.chan, 2.5)}|${chu(d.tay, 2.5)}|${+d.reo}${+d.bam}${d.noi ? floor(t * 7) % 5 : ''}`;
  let a = kho.get(key); if (!a && ton > (yeu ? 9 : 5)) { a = gan.get(goc); }
  if (!a) { const t0 = performance.now(); if (d.chay !== null) d.chay = ((floor((d.chay / TAU) * (yeu ? 8 : 12)) + 0.5) / (yeu ? 8 : 12)) * TAU; datDang(m, d, (floor(((t + m.lech) / 7.85) * nhip) / nhip) * 7.85 - m.lech); const [w, hh] = chup(m, k, q); a = cat(key, w, hh, q, k); nhoTay(m, d); a.tay = [[...TAY_CUOI[0]], [...TAY_CUOI[1]]]; ton += performance.now() - t0; }
  if (a.tay) for (const i of [0, 1] as const) datTay(i, a.tay[i][0], a.tay[i][1]);
  a.dung = luot; gan.set(goc, a); c.drawImage(a.el, x + a.k.x0 * s, y + a.k.y0 * s, (a.w / a.q) * s, (a.h / a.q) * s); return true;
}

/* ---- Con vật ---- */
interface MauThu { s: ThuSong; goc: Group; u: number; dung: number }
interface VetThu { x: number; y: number; v: number; nhip: number; pha: number; luot: number; t: number }
const mauThuVat = new Map<string, MauThu>(), vetThu = new Map<string, VetThu[]>(), CHO_THU = new Set<string>(), CO_AN = new Set<TenThu>(['trau', 'ngua', 'de', 'ga', 'gamai', 'gacon', 'vit', 'se', 'lon']), LUNG_THU: Partial<Record<TenThu, number>> = { trau: 0.95 / 1.12, ngua: 1.055 / 1.5, voi: 1.56 / 1.95 };
/** Tải các con vật cho tranh phẳng; xong thì báo tranh tĩnh vẽ lại. */
export const sanThu2d = (ds: Iterable<TenThu>) => taiThu(ds).then(baoCoNguoi);
function layThu(ten: TenThu, mau: string | undefined, nhe: boolean): MauThu { const k = ten + (mau ?? '') + +nhe; let m = mauThuVat.get(k); if (m) return m; const s = new ThuSong(ten, { cao: 1, mau, nhe }), goc = new Group(); goc.add(s.root); goc.traverse((o) => { o.castShadow = o.receiveShadow = false; }); goc.visible = false; canh.add(goc); m = { s, goc, u: CS / 100, dung: 0 }; mauThuVat.set(k, m); if (mauThuVat.size > 22) { const [cu, x] = [...mauThuVat].filter(([q]) => q !== k).sort((a, b) => a[1].dung - b[1].dung)[0]; canh.remove(x.goc); x.s.don(); mauThuVat.delete(cu); } return m; }
function veThu(c: Ctx, x: number, y: number, h: number, dir: number, o: ThuDang): boolean {
  if (!hinh || hong || !(h > 2)) return false; if (!coThu(o.ten)) { if (!CHO_THU.has(o.ten)) { CHO_THU.add(o.ten); void sanThu2d([o.ten]); } return false; }
  const z = c.getTransform(), tl = (hypot(z.a, z.b) * h) / 100, s = h / 100; if (!(tl > 0.02)) return true; const nay = luc(); if (nay !== khungNay) { khungNay = nay; ton = 0; demTruoc = dem; dem = 0; luot++; } dem++;
  const yeu = khongCard(), nac = nacVe(), t = performance.now() / 1000, l = LOAI[o.ten], kv = o.ten + (o.mau ?? ''); let ds = vetThu.get(kv); if (!ds) vetThu.set(kv, (ds = [])); let v: VetThu | undefined, xa = h * 0.7; for (const q of ds) { const e = hypot(q.x - x, q.y - y); if (q.luot !== luot && luot - q.luot < 6 && e < xa) { xa = e; v = q; } }
  if (!v) { if (ds.length > 24) ds.splice(0, 8); v = { x, y, v: 0, nhip: Math.random(), pha: o.tinh ? 0.37 : (bam(kv) % 90) / 7 + ds.length * 3.7, luot, t }; ds.push(v); } else { const dt = kep(t - v.t, 0.004, 0.12), d = hypot(x - v.x, (y - v.y) * 0.6) / h; v.v += (d / dt - v.v) * (1 - Math.exp(-dt * 7)); v.nhip += d / ((l.g.dui[1][1] - ((l.g as { nen?: number }).nen ?? 0)) / l.cao * 1.4); v.x = x; v.y = y; v.t = t; v.luot = luot; }
  const q0 = o.tinh ? 1.3 : t + v.pha, viec: ViecThu = o.viec ?? (v.v > 1.5 ? 'chay' : v.v > 0.12 ? 'di' : !o.tinh && (o.an ?? (CO_AN.has(o.ten) && !o.cuoi)) && !o.mieng && sin(q0 * 0.41) > 0.15 ? 'an' : 'dung'), chayTho = viec === 'di' || viec === 'chay', bay = viec === 'bay' || viec === 'luon', dai = l.dai / l.cao, nua = bay ? max(118, dai * 60) : min(230, dai * 62 + 26), k: Khung = { x0: -nua, y0: bay ? -170 : o.cuoi ? -178 : -132, x1: nua, y1: bay ? 60 : 16 }, tr = min(1000 / (k.x1 - k.x0), 900 / (k.y1 - k.y0));
  const nhip = o.viec && chayTho && v.v < 0.05 ? q0 * (viec === 'chay' ? 2.1 : 0.95) : v.nhip, song = !yeu && !nac && ton + tb < 8 && (demTruoc < 3 || demTruoc * tb < 8), nhe = yeu || nac > 1 || tl < 1.3, m = layThu(o.ten, o.mau, nhe), yaw = (dir < 0 ? -1 : 1) * (PI / 2 - (o.ngang ?? 0.32)); m.dung = luot;
  const dat = (q: number, nh: number) => { const a = m.s; a.net = o.net ?? 'binh'; a.viec = viec; a.v = viec === 'chay' ? 4 : 1; a.gio = o.gio ?? 0; a.nhay = o.nhay ?? 0; a.mieng = o.mieng ? o.mieng * (0.45 + 0.55 * abs(sin(q * 8.3))) : 0; a.luc(q, nh); m.goc.rotation.y = yaw; if (o.cuoi) { const r = layMau(o.cuoi, nhe ? 2 : 1); if (r) { const n = r.n, k2 = (o.ten === 'ngua' ? 0.72 : o.ten === 'voi' ? 0.6 : 0.78) / n.H; cuChi(n, 'cuoi', q, false); n.mat = VE_MAT.vui2; n.nhip(0); r.goc.scale.setScalar(k2); r.goc.position.set(0, (LUNG_THU[o.ten] ?? 0.8) - 0.5 * n.H * k2 + 0.1, -0.02).applyAxisAngle(TRUC, yaw); r.goc.rotation.y = yaw; r.goc.visible = true; return () => { r.goc.visible = false; r.goc.scale.setScalar(1); r.goc.position.set(0, 0, 0); }; } } return () => {}; };
  if (song) { const t0 = performance.now(), q = min(tr, tl * (tl < 1.6 ? 1.5 : 1)), tra = dat(q0, nhip), [w, hh] = chup(m, k, q); tra(); c.drawImage(hinh.domElement, 0, H - hh, w, hh, x + k.x0 * s, y + k.y0 * s, (w / q) * s, (hh / q) * s); const e = performance.now() - t0; ton += e; tb += (min(e, 12) - tb) * 0.06; return true; }
  const so = yeu ? 6 : 10, ky = chayTho ? 1 : bay ? 1 / 1.7 : viec === 'an' ? 1 / 0.62 : viec === 'boi' ? 1.05 : 7.85, i = chayTho ? ((floor(nhip * so) % so) + so) % so : ((floor((q0 / ky) * so) % so) + so) % so, q = min(tr, 2 ** (ceil(Math.log2(max(0.25, tl * (yeu ? 0.8 : 1))) * 2) / 2)), goc = `t${kv}|${viec}|${dir < 0}|${o.ngang ?? ''}|${o.cuoi ? khoaLook(o.cuoi) : ''}`, key = `${goc}|${+nhe}|${q.toFixed(2)}|${i}|${o.net ?? ''}|${o.mieng ? 1 + (floor(t * 7) % 3) : 0}|${lt(o.gio ?? 0, 0.2)}|${lt(o.nhay ?? 0, 0.12)}`;
  let a = kho.get(key); if (!a && ton > (yeu ? 9 : 5)) { a = gan.get(goc); } if (!a) { const t0 = performance.now(), tra = dat(chayTho ? 2 : (i / so) * ky, i / so), [w, hh] = chup(m, k, q); tra(); a = cat(key, w, hh, q, k); ton += performance.now() - t0; }
  a.dung = luot; gan.set(goc, a); c.drawImage(a.el, x + a.k.x0 * s, y + a.k.y0 * s, (a.w / a.q) * s, (a.h / a.q) * s); return true;
}
const TRUC = new Vector3(0, 1, 0);

/* ---- Con diều đang bay ---- */
const KHUNG_DIEU: Khung = { x0: -112, y0: -92, x1: 112, y1: 84 }, SO_DIEU = 8; let dieu: { d: Dieu3D; m: { goc: Group; u: number }; khoa: string } | null = null;
/** Máy khỏe thì dựng lại từng khung cho vải phập phồng, máy yếu thì dùng lại vài tấm đã cất rồi xoay theo độ nghiêng. */
function veDieu(c: Ctx, x: number, y: number, s: number, o: DieuDang): [number, number] | null {
  if (!hinh || hong || !(s > 2)) return null;
  const z = c.getTransform(), tl = (hypot(z.a, z.b) * s) / 100, k = KHUNG_DIEU, yeu = khongCard(), nhe = yeu || nacVe() > 0, t = o.yen ? 0.4 : performance.now() / 1000, gio = kep(o.gio ?? 0.5), e = s / 100, khoa = `${khoaDieu(o.mau)}${o.mau.so}${o.mau.ong}`, nay = luc(); if (nay !== khungNay) { khungNay = nay; ton = 0; demTruoc = dem; dem = 0; luot++; }
  if (dieu?.khoa !== khoa) { if (dieu) { canh.remove(dieu.m.goc); dieu.d.don(); } const d = new Dieu3D(yeu, o.mau), goc = new Group(); goc.add(d.root); goc.visible = false; canh.add(goc); dieu = { d, m: { goc, u: 0.01 }, khoa }; }
  const { d, m } = dieu, tr = min(1100 / (k.x1 - k.x0), 900 / (k.y1 - k.y0)), xoay = (n: number, q: number, a: number) => d.root.rotation.set(a, q, -n, 'ZYX'), dat = (tt: number, g: number, n: number, q: number, a: number) => { d.dat(tt, g); xoay(n, q, a); }, nut = (n: number): [number, number] => { V1.set(...NUT).applyEuler(d.root.rotation); const p = V1.x * 100, r = (V1.z * SN - V1.y * CS) * 100, C = cos(n), S = sin(n); return [x + (p * C - r * S) * e, y + (p * S + r * C) * e]; };
  if (!nhe || o.yen) { const q = min(tr, tl * (tl < 2 ? 1.6 : 1.15)); dat(t, gio, o.nghieng, o.quay ?? 0, o.ngua ?? 0); const [w, h] = chup(m, k, q); c.drawImage(hinh.domElement, 2, H - h + 2, w - 4, h - 4, x + (k.x0 + 2 / q) * e, y + (k.y0 + 2 / q) * e, ((w - 4) / q) * e, ((h - 4) / q) * e); return nut(0); } // chừa mép: nét của lần chụp trước còn nằm sát bên
  const i = floor(t * SO_DIEU) % SO_DIEU, g = gio > 0.5 ? 0.85 : 0.3, q = min(tr, 2 ** (ceil(Math.log2(max(0.3, tl * (yeu ? 0.8 : 1))) * 2) / 2)), key = `dieu|${khoa}|${i}|${g}|${q.toFixed(2)}`; let a = kho.get(key); xoay(0, 0, -0.12);
  if (!a) { dat((i / SO_DIEU) * TAU * 0.48, g, 0, 0, -0.12); const [w, h] = chup(m, k, q); a = cat(key, w, h, q, k); } a.dung = luot;
  c.save(); c.translate(x, y); c.rotate(o.nghieng); c.scale(cos(o.quay ?? 0), 1); c.drawImage(a.el, k.x0 * e, k.y0 * e, (a.w / a.q) * e, (a.h / a.q) * e); c.restore(); return nut(o.nghieng);
}

const CO = { dang: 'nu', toc: 'duoi' } as const; let taiCo: Promise<void> | null = null;
/** Đổi tư thế trò ghi (kiểu tranh phẳng) ra dáng của người thật. Sân 3D cũng dùng chung mấy hàm này. */
export function dangKid(p: KidPose): Dang {
    const back = p.view === 'back', up = p.arm, r = p.huong ?? 0, yaw = back ? PI - r * 1.25 : r * 1.25, tay = (g: number, k: number): P => [g * (17 + (1 - k) * 3.4), -38 - k * 48], vay = up > 0.7 && !p.running ? sin(performance.now() / 130) * 1.6 : 0;
    const P: P | null = !p.bam && up > (p.running ? 0.45 : 0.12) ? [tay(1, up)[0] + vay, tay(1, up)[1]] : null, reo = !p.running && p.mood === 'cuoi' && up >= 0.95;
    return { back, mood: p.mood, nham: !!p.blink, yaw, quay: 0, nga: 0, nhun: 0, tay: [reo ? [-19 - vay, -84] : null, P], nam: up > 0.7 ? 0.25 : 0.4, chay: p.running ? p.stride : null, reo, bam: !!p.bam, noi: !!p.noi, theo: p.huong === undefined, cam: p.cam, camTo: p.camTo, bung: p.bung, siet: p.siet };
}
export function dangCo(o: CoDang): Dang { const n = o.nhin ?? 0; return { back: false, mood: o.do_ ? 'thuong' : o.che ? 'cuoi' : 'vui', nham: !!o.che, yaw: n * 0.55, quay: n, nga: 0, nhun: o.che ? 0.12 : 0, tay: o.che ? [[-5, -84], [5, -84]] : o.do_ ? [null, [31, -70]] : [null, null], nam: o.che ? 0.12 : 0.4, chay: null, reo: false, bam: false, noi: !!o.che, theo: false }; }
export function dangDeo(o: Deo): Dang {
  const back = o.view === 'back', quay = o.quay ?? 0, T = o.tay, sat = T && hypot(T[0][0] - T[1][0], T[0][1] - T[1][1]) < 18;
  return { back, mood: o.mood ?? 'vui', nham: !!o.blink, yaw: back ? PI - quay * 0.7 : quay * 0.8, quay, nga: o.nga ?? 0, nhun: kep(o.nhun ?? 0, 0, 1.1), chan: o.chan, tay: T ?? [null, null], nam: sat ? 1 : 0.6, chay: null, reo: false, bam: false, noi: !!o.noi, theo: false, cam: o.cam, camTo: o.camTo, siet: o.siet };
}
export { LOOK_CO };
const V: VeThat = {
  thu: veThu, dieu: veDieu,
  kid: (c, x, y, h, look, p) => ve(c, x, y, h, look, dangKid(p)),
  ong(c, x, y, h, t) {
    if (!hinh || hong) return false; const m = layOng(); if (!m) return false; const z = c.getTransform(), tl = (hypot(z.a, z.b) * h) / 80, q = max(0.5, min(5, tl * 1.4)), n = m.n; cuChi(n, 'ngoi', t, true, 'dung'); const v = n.voi.T; v.k = 1; v.p.set(0.2 * n.H, 0.42 * n.H, 0.2 * n.H); v.khuyu.set(0.8, -0.6, -0.2); n.dich[TAY.T + 7] = 1; n.dich[TAY.T + 4] = 0.8; n.mat = { cuoi: 0.8, ha: 0.12 + 0.3 * abs(sin(t * 6)) }; n.nhip(0);
    m.goc.visible = true; m.goc.updateMatrixWorld(true); n.long('T', m.quat.position); m.quat.rotation.set(-0.15, 0.25, -0.35 - sin(t * 2.4) * 0.25); const k: Khung = { x0: -48, y0: -86, x1: 48, y1: 14 }, w = ceil(96 * q), hh = ceil(100 * q); if (w > W || hh > H) { W = max(W, w); H = max(H, hh); hinh.setSize(W, H, false); }
    may.left = k.x0 * m.u; may.right = may.left + (w / q) * m.u; may.top = -k.y0 * m.u; may.bottom = may.top - (hh / q) * m.u; may.updateProjectionMatrix(); hinh.setViewport(0, 0, w, hh); hinh.setScissor(0, 0, w + 4, hh + 4); hinh.render(canh, may); m.goc.visible = false; const s = h / 80; c.drawImage(hinh.domElement, 0, H - hh, w, hh, x + k.x0 * s, y + k.y0 * s, (w / q) * s, (hh / q) * s); return true;
  },
  co(c, x, y, h, o) {
    if (!sanSang(CO)) { taiCo ??= sanNguoi([[CO.dang, CO.toc]], 20000).then(baoCoNguoi); return false; }
    return ve(c, x, y, h, LOOK_CO, dangCo(o));
  },
  deo: (c, x, y, h, look, o) => ve(c, x, y, h, look, dangDeo(o)),
};
/** Ông ngồi xếp bằng kể chuyện, phe phẩy quạt mo. */
let ongKe: { n: NguoiThat; goc: Group; quat: Group; u: number } | null = null;
function layOng() {
  if (ongKe) return ongKe; const ve: Ve = { dang: 'ong', toc: 'day', cao: 1.62, mauToc: '#e6e2d8', rau: '#efebe2', lod: 1, do: { ao: '#8a5a3c', quan: '#4b3a34', tay: 'dai', ong: 'rong', khuy: '#d9b47a' } }; if (!sanSang(ve)) return null;
  const n = new NguoiThat(ve), goc = new Group(), quat = new Group(), q = new SphereGeometry(1, 16, 10), can = n.chat({ color: '#a98046' }), la = n.chat({ color: '#d8b980', side: DoubleSide }); n.nho(q); { const o = new Mesh(q, la); o.scale.set(0.12, 0.16, 0.008); o.position.y = 0.2; const p = new Mesh(q, can); p.scale.set(0.012, 0.09, 0.012); quat.add(o, p); }
  goc.add(n.root, quat); goc.visible = false; canh.add(goc); return (ongKe = { n, goc, quat, u: (n.H * 0.5 * CS) / 72 });
}
/** Những bộ dáng dùng trong tranh phẳng. */
const CAN: Can[] = [['betrai', 'ngan'], ['betrai', 'day'], ['begai', 'bim'], ['begai', 'bob'], ['begai', 'duoi'], ['ong', 'day']];
export async function moAnh(): Promise<VeThat | null> {
  if (hinh) return V; await sanNguoi(CAN, 20000); if (!sanSang({ dang: 'betrai', toc: 'ngan' })) return null;
  hinh = new WebGLRenderer({ antialias: !khongCard(), alpha: true }); hinh.debug.checkShaderErrors = false; hinh.setPixelRatio(1); W = 420; H = 560; hinh.setSize(W, H, false); hinh.setClearColor(0, 0); hinh.setScissorTest(true); hinh.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); hong = true; }); hinh.domElement.addEventListener('webglcontextrestored', () => { hong = false; });
  canh = new Scene(); canh.add(new HemisphereLight('#fff8ee', '#e2c4a2', 2.5)); const d = new DirectionalLight('#fff1d8', 2.3); d.position.set(-0.7, 1.1, 1.2); canh.add(d); may = new OrthographicCamera(); may.near = 0.1; may.far = 20; may.position.set(0, SN * 8, CS * 8); may.lookAt(0, 0, 0); return V;
}
