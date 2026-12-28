// Cuộc chạy tính giờ: 5, 10 hay 20 phút, đường nối dài mãi, cứ chừng nửa phút lại chạy qua một khung ảnh sang cảnh tuổi thơ khác.
// Mỗi khung chụp cho cả bọn một tấm, cất vào tập ảnh. Mệt thì bấm "Xin dừng". Hai mươi cảnh nằm ở canh-9x.ts, luật chạy ở luat-chay.ts.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, SRGBColorSpace, type Object3D } from 'three';
import { nhacDoan } from '../../am/phoi.ts';
import { phat, sfx, type TenNhac } from '../../audio.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import type { Stage } from '../../engine/shell.ts';
import { clamp, pick } from '../../engine/util.ts';
import { persist, save } from '../../store.ts';
import type { Clay, V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { CANH_9X, khucRieng, khungAnh, type Canh9x, type VaiPhu } from './canh-9x.ts';
import { KHUC, type Vung } from './canh.ts';
import type { Dan, KhungDuong } from './khung-duong.ts';
import { VAT, XA, datDich, noiDuong, taoDuong, type Chay, type De, type Duong } from './luat-chay.ts';
import type { Dang, Nguoi } from './nguoi3d.ts';
import { chuVua, hop } from './ve-tren.ts';
import { uon } from './vat-lieu.ts';

const { PI, sin, cos, min, max, floor, ceil, random, abs, exp } = Math, TAU = PI * 2;
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Mỗi cảnh dài mấy khúc đường, tức là mấy mét. */
const SO_KHUC = 7, DAI = SO_KHUC * KHUC;
/** Trời đổi theo vòng: chiều hè, hoàng hôn, đêm trăng, sau mưa. Mỗi trời đi qua ba khung. */
const VONG = [0, 1, 3, 2] as const, MOI_TROI = 3;
/** Nhạc rượt đổi theo trời, tiếng nền đổi theo từng cảnh. */
const NHAC_TROI: TenNhac[] = ['trau-la', 'cuop-co', 'bao-bo', 'den-ong-sao'];

/** Sáu người đứng dọc đường, thay nhau đóng mọi vai. */
const VAI: Record<VaiPhu['ai'], Dang> = {
  ba: { lon: true, ao: '#6b4a5c', quan: '#2f2a33', nu: true, gia: true, toc: 'bui', cao: 1.62 }, ong: { lon: true, ao: '#b9a98c', quan: '#4b4038', gia: true, toc: 'bac', cao: 1.72, cam: 'roi' },
  co: { lon: true, ao: '#d9728a', quan: '#2f2a33', nu: true, toc: 'bui', cao: 1.68 }, chu: { lon: true, ao: '#4f7f9a', quan: '#3b3f4a', cao: 1.8 },
  be1: { ao: '#3f8fd0', aoIn: '#ffd23f', quan: '#8a5a3a', toc: 'ngan', cao: 1.22 }, be2: { ao: '#f2c14a', aoIn: '#e8553a', quan: '#7a4a8a', nu: true, toc: 'duoi', cao: 1.18 },
};
/** Một người trong xóm vào đuổi tiếp khi người trước hụt hơi. */
export interface TiepSuc { ng: Nguoi; ten: string; ve: (c: Ctx, x: number, y: number, r: number) => void; la: string[]; vao: string; bo: string }
interface Tam { canh: Canh9x; anh: HTMLCanvasElement | null; ky: boolean; t: number }
/** Cảnh nằm ở mét nào. */
interface Doan { canh: Canh9x; s: number; so: number; qua: boolean; chup: boolean; ky: boolean; noi: Set<VaiPhu> }

/** Thứ tự cảnh giữ nguyên khi còn đang chọn mức, chạy xong một ván thì xáo lại. */
let thuTu: { troi: number; ds: Canh9x[] } | null = null;
function xepCanh(troi: number, n: number) {
  const bat = max(0, VONG.indexOf(troi as 0)), kho = new Map<number, Canh9x[]>(), ds: Canh9x[] = []; let cu: Canh9x | null = null;
  while (ds.length < n) { const t = VONG[(bat + floor(ds.length / MOI_TROI)) % 4]; let k = kho.get(t); if (!k?.length) { k = shuffle(CANH_9X.filter((o) => o.troi === t)); if (k[0] === cu) k.push(k.shift()!); kho.set(t, k); } ds.push(cu = k.shift()!); } return ds;
}

export class ChayDai {
  readonly T: number; readonly ky: Dan['ky'] = Object.fromEntries(CANH_9X.map((o, i) => [i, o.ky.ve])); readonly tam: Tam[] = [];
  private s: Stage; private K: KhungDuong; private de!: De; private c!: Chay; private ds: Canh9x[]; private doan: Doan[] = []; private noiToi = 0; private khucCu = -99; private dich = false; private vai = new Map<VaiPhu['ai'], Nguoi>(); private nguoi: (k: string, d: Dang) => Nguoi;
  private khung: { o: Object3D; bien: Mesh; ve: CanvasTexture; s: number }[] = []; private chop = 0; private treo: { t: number; tam: Tam; so: number } | null = null; private troiCu = -1; private met = 0; private metLan = 0;
  private quang: Mesh[] = []; private dom: Points | null = null; private mua: Mesh | null = null; private tau: Object3D | null = null; private dieu: Object3D[] = []; private bong: Object3D | null = null; private tauS = -1; private tauCoi = 0; private bo_: Object3D[] = []; private t = 0;
  /** Người tới sau vào thay người đang đuổi; `doi` do cuoc-chay.ts lo phần diễn. */
  /** Tên cảnh hiện xong thì bạn mới reo, khỏi che chữ. */ private reo = 0; private cauReo = '';
  tiep: TiepSuc[] = []; private tiepSo = 0; private tiepLuc = 0; doi: ((n: TiepSuc) => void) | null = null; noi: ((ng: Nguoi | 'ban', chu: string) => void) | null = null; hieu: ((chu: string, giay: number) => void) | null = null;
  /** Nút Xin dừng nằm ở đâu, mới bấm lúc nào. */
  nutO = { x: 0, y: 0, w: 0, h: 0 }; private bamNut = -9;

  constructor(s: Stage, K: KhungDuong, nguoi: (k: string, d: Dang) => Nguoi) {
    this.s = s; this.K = K; this.nguoi = nguoi; this.T = s.practice ? 42 : (s.phut || 5) * 60; const n = ceil((this.T * 9.6) / DAI) + 3; if (!thuTu || thuTu.troi !== s.canh || thuTu.ds.length < n) thuTu = { troi: s.canh, ds: xepCanh(s.canh, n) }; this.ds = thuTu.ds;
    K.datNguon((i) => this.nguonKhuc(i)); K.sapXay(0, 3, true);
  }
  /** Khúc thứ `i` của cả cuộc chạy. Sau đích thì là làng. */
  private nguonKhuc(i: number): ReturnType<KhungDuong['khucVung']> { const j = max(0, i), o = this.ds[min(this.ds.length - 1, floor(j / SO_KHUC))], k = o.lap[j % SO_KHUC]; return typeof k === 'number' ? khucRieng(o, k) : this.K.khucVung(k.slice(0, -1) as Vung, Number(k.slice(-1))); }

  /** Con đường lúc xuất phát: mới có cảnh đầu, đích còn chưa biết ở đâu. */
  mo(de: De): Duong { this.de = de; const d: Duong = { dai: XA, vat: [], do: [], moc: [], cong: [[0, 0]] }; this.noiThem(d, true); this.noiThem(d); return d; }
  gan(c: Chay) { this.c = c; c.im = 0; this.tiepLuc = this.s.practice ? 1e9 : 38; while (!this.sanSang()); this.datKhung(); }
  /** Dựng dần những thứ hiện ra lúc đang chạy, mỗi lần gọi một thứ: người dọc đường, khung ảnh, đoàn tàu, mưa, đom đóm. Trả về true khi đã đủ. */
  private viec: (() => void)[] | null = null;
  sanSang() {
    const v = (this.viec ??= [...(Object.keys(VAI) as VaiPhu['ai'][]).map((k) => () => { this.layVai(k); }), () => this.dungKhung(), () => this.dungKhung(), () => { this.dungTau().visible = false; }, () => { (this.mua ??= this.dungMua()).visible = false; }, () => { (this.dom ??= this.dungDom()).visible = false; }, () => { this.themQuang(); }, () => this.K.hamNong()]);
    v.shift()?.(); return !v.length;
  }
  private layVai(k: VaiPhu['ai']) { let n = this.vai.get(k); if (!n) { n = this.nguoi(`9x-${k}`, VAI[k]); n.hien(false); this.vai.set(k, n); } return n; }
  private dungTau() { if (!this.tau) { this.tau = this.K.bay(doanTau, 0, 0, 0, 0, false); this.bo_.push(this.tau); } return this.tau; }
  private themQuang() { const m = new Mesh(new PlaneGeometry(2, 2), uon(new MeshBasicMaterial({ map: anhQuang(), transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }))); m.frustumCulled = m.visible = false; m.renderOrder = 3; this.K.scene.add(m); this.quang.push(m); this.bo_.push(m); return m; }
  private noiThem(d: Duong, dau = false) {
    const so = this.doan.length, canh = this.ds[min(this.ds.length - 1, so)], s0 = this.noiToi, lui = dau ? 0 : 5, k = taoDuong({ ...this.de, dai: DAI + lui, vat: this.vatCua(canh) }, random, dau && this.s.practice), qua = this.c ? this.c.s : -1e9;
    if (!(dau && this.s.practice)) { const ung: [number, number][] = []; for (let s = DAI * 0.4; s < DAI * 0.86; s += 2) for (const lan of [-1, 0, 1]) if (!k.vat.some((v) => (v.lan === 9 || v.lan === lan) && abs(v.s + (v.v * 34) / max(1, this.de.v - v.v) - s) < VAT[v.k].nua + 3.4)) ung.push([s, lan]); const [s, lan] = ung.length ? pick(ung) : [DAI * 0.6, 0]; k.do = k.do.filter((o) => abs(o.s - s) > 1.6 || o.lan !== lan); k.do.push({ s, lan, y: 0.62, k: 'ky', mat: false, anh: CANH_9X.indexOf(canh) }); k.do.sort((a, b) => a.s - b.s); }
    const moc = noiDuong(d, k, s0 - lui, qua); this.doan.push({ canh, s: s0, so, qua: false, chup: false, ky: false, noi: new Set() }); this.noiToi = s0 + DAI; if (this.c) { this.c.iv = this.c.id = 0; const i = d.moc.findIndex((m) => !m.xong); this.c.im = i < 0 ? d.moc.length : i; this.K.bayMoc(moc, qua); }
  }
  /** Vật chắn của cảnh, bớt đi những thứ mức này chưa dùng tới. */
  private vatCua(o: Canh9x) { const v = o.vat.filter((k) => this.de.vat.includes(k)); if (v.length < 4) return this.de.vat; if (!v.some((k) => VAT[k].loai === 'nhe')) v.push(o.troi === 2 ? 'bun' : 'ga'); return v; }

  // ---------- Khung ảnh ----------
  private dungKhung() {
    const el = document.createElement('canvas'); el.width = 512; el.height = 112; const ve = new CanvasTexture(el); ve.colorSpace = SRGBColorSpace; const o = this.K.bay(khungAnh), bien = new Mesh(new PlaneGeometry(4.7, 1.03), uon(new MeshBasicMaterial({ map: ve }))); bien.position.set(0, 4.98, 0.34); bien.frustumCulled = false; bien.rotation.x = 0.1; o.add(bien); o.visible = false; this.khung.push({ o, bien, ve, s: -1 }); this.bo_.push(o);
  }
  private datKhung() {
    const s = this.c.s, can = this.doan.filter((d) => d.so > 0 && d.s > s - 9 && d.s < s + 120 && d.s < this.c.duong.dai - 20).slice(0, 2);
    for (const k of this.khung) if (!can.some((d) => d.s === k.s)) { k.o.visible = false; k.s = -1; }
    for (const d of can) { if (this.khung.some((k) => k.s === d.s)) continue; const k = this.khung.find((q) => q.s < 0); if (!k) break; k.s = d.s; k.o.visible = true; k.o.position.z = -d.s; const g = (k.ve.image as HTMLCanvasElement).getContext('2d')!; g.fillStyle = '#fff3d2'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#c23a24'; g.lineWidth = 7; g.strokeRect(9, 9, 494, 94); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; let co = 50; do { g.font = `800 ${co}px "Be Vietnam Pro", sans-serif`; co -= 2; } while (g.measureText(d.canh.ten).width > 456 && co > 20); g.fillText(d.canh.ten, 256, 59); k.ve.needsUpdate = true; }
  }
  /** Đang ở khung thứ mấy, tính từ 1. */
  get so() { let n = 1; for (const d of this.doan) if (d.s <= this.c.s && d.s < this.c.duong.dai - 20) n = d.so + 1; return n; }
  get canh() { return this.doan[this.so - 1].canh; }
  private vaoCanh(d: Doan) {
    d.qua = true; const o = d.canh, { K } = this; if (d.so) { this.chop = 1; phat('khep', { to: 0.95, cao: 7 }); phat('dap', { to: 0.5, cao: 9, tre: 0.07 }); this.hieu?.(o.ten.toUpperCase(), 2.3); this.c.cach += 0.45; }
    if (o.troi !== this.troiCu) { this.troiCu = o.troi; K.doiTroi(o.troi); } nhacDoan({ nhac: NHAC_TROI[o.troi], nen: o.nen, toNen: o.nen === 've' ? 0.2 : 0.34 }); this.reo = d.so ? 1.7 : 0.2; this.cauReo = pick(o.noi);
    this.tauS = o.dong === 'tau' ? d.s : -1; this.tauCoi = 0; if (d.so) this.don9x(d);
  }
  /** Chụp cả bọn đang chạy về phía máy, lưng là cảnh vừa đi qua. */
  private chupAnh(d: Doan) {
    d.chup = true; const { K, c } = this, S = d.canh.S, tam: Tam = { canh: d.canh, anh: null, ky: d.ky, t: c.t }; if (this.s.practice) return; K.catTruoc(c.s); const g = this.khung.map((k) => k.o.visible); for (const k of this.khung) if (k.s > c.s) k.o.visible = false;
    tam.anh = K.anh(c.s, [clamp(c.x * 0.3 - S * 1.5, -2.2, 2.2), 2.05, -c.s - 8.7], [S * 1.2, 1.35, -c.s + 5], 43, 440, 330); this.khung.forEach((k, i) => { k.o.visible = g[i]; }); K.catTruoc(); if (!tam.anh) return;
    this.tam.push(tam); this.treo = { t: 0, tam, so: this.tam.length }; (save.anh9x ??= {})[d.canh.id] ||= 1; phat('lat', { to: 0.5 });
  }

  // ---------- Từng nhịp ----------
  /** Gọi ngay sau `buocChay`. `q` là thời gian trong ván, `dt` là thời gian thật. */
  buoc(q: number, dt: number) {
    const { c, K } = this; this.t += dt; this.chop = max(0, this.chop - dt * 2.6); if (this.treo && (this.treo.t += dt) > 3.4) this.treo = null; this.canhDong(q);
    if (c.xong) return; if (this.reo > 0 && (this.reo -= dt) <= 0) this.noi?.('ban', this.cauReo); K.xayTu(3); const i = floor(c.s / KHUC); if (i !== this.khucCu) { this.khucCu = i; K.sapXay(max(0, i - 3), i + 5, true); this.datKhung(); this.datQuang(i); }
    if (!this.dich && c.s > this.noiToi - 100) this.noiThem(c.duong);
    for (const d of this.doan) { if (d.s > c.s || d.s >= c.duong.dai - 20) continue; if (!d.qua) this.vaoCanh(d); if (!d.chup && !K.khongVe && c.s > d.s + 14.5 && c.vap <= 0 && c.y <= 0) { if (c.s < d.s + 60) this.chupAnh(d); else d.chup = true; } }
    if (!this.dich && c.t >= this.T - 11) { this.dich = true; const dai = ceil((c.s + 86) / KHUC) * KHUC; datDich(c.duong, dai); c.iv = c.id = 0; const k = c.duong.moc.findIndex((m) => !m.xong); c.im = k < 0 ? c.duong.moc.length : k; K.bayDich(); this.datKhung(); this.hieu?.('SẮP VỀ TỚI NHÀ!', 2); this.noi?.('ban', 'Nhà kia rồi, cố lên!'); }
    if (!this.dich && this.tiep.length && c.t > this.tiepLuc && c.cach > 3.2 && c.cach < 12 && c.vap <= 0) { this.tiepLuc = c.t + 34 + random() * 16; this.doi?.(this.tiep[this.tiepSo++ % this.tiep.length]); }
    // Chạy lâu thì thấm mệt: bạn nhắc, nút Xin dừng nhấp nháy
    this.met = max(0, this.met - dt); const moc = [0.3, 0.55, 0.78][this.metLan]; if (moc && c.t > this.T * moc && !this.s.practice) { this.metLan++; this.met = 6; this.noi?.('ban', pick(['Mệt chưa? Mệt thì xin dừng nhé!', 'Tớ thở không ra hơi rồi!', 'Chân tớ mỏi nhừ rồi!'])); phat('ho', { to: 0.35 }); }
  }
  nhatKy(anh: number) { const d = this.doan.find((x) => x.s <= this.c.s && this.c.s < x.s + DAI); if (!d) return; d.ky = true; const o = CANH_9X[anh], t = this.tam.find((x) => x.canh === o && x.t > this.c.t - 60); if (t) t.ky = true; (save.anh9x ??= {})[o.id] = 2; sfx.right(); this.s.float(`${o.ky.ten[0].toUpperCase()}${o.ky.ten.slice(1)}! +40`, this.s.w / 2, this.s.h * 0.36 + (this.s.h < 480 ? 46 : 0), '#ffd23f', 24, 1.5); }

  // ---------- Người dọc đường, đèn, mưa, tàu, diều ----------
  private don9x(d: Doan) { for (const [k, n] of this.vai) if (!d.canh.vai?.some((v) => v.ai === k)) n.hien(false); }
  private canhDong(dt: number) {
    const { c, K } = this, s = c.s, t = this.t, xong = !!c.xong;
    for (const d of this.doan) { if (d.s > s + 72 || d.s + 60 < s) continue; for (const v of d.canh.vai ?? []) { const vs = d.s - v.z, xa = vs - s; if (xa > 66 || vs > c.duong.dai - 14) continue; let n = this.vai.get(v.ai); if (xa < -9) { if (n?.root.visible && n.root.position.z === -vs) n.hien(false); continue; } n ??= this.layVai(v.ai); if (!n.root.visible) { n.hien(true); n.thang(); }
      const mat = v.g ?? Math.atan2(c.x - v.x, -s + vs), gan = xa < 16 && xa > -4; let x = v.x, z = -vs; if (v.lam === 'chay') { const a = t * 1.5 + v.x; x += sin(a) * 1.7; z += cos(a) * 1.7; n.dat(x, 0, z, a + PI / 2 + PI / 2, dt, 12); n.chay(dt, 2.6); z = -vs; } else { n.dat(x, d.canh.id === 'de' ? -0.35 : 0, z, mat, dt, 6); if (v.lam === 'cui') { n.dung(dt, t, gan ? 'chi' : 'chum'); } else n.dung(dt, t + v.x, v.lam === 'ngoi' ? 'ngoi' : v.lam === 'yen' && gan ? 'vay' : v.lam); } n.net(gan ? 'cuoi' : 'vui', 2); if (v.lam !== 'chay') n.root.position.z = -vs;
      if (v.noi && !d.noi.has(v) && xa < 13 && xa > 3 && !xong) { d.noi.add(v); this.noi?.(n, v.noi); } } }
    const o = this.canh, d = this.doan[this.so - 1];
    if (o.roi && random() < dt * o.roi[1] * 2) { const m = pick(o.roi[0]); K.det.them(c.x + (random() - 0.5) * 11, 3.4 + random() * 2.4, -s - 3 - random() * 13, (random() - 0.5) * 1.4, -0.3, random() * 1.2, 0.09 + random() * 0.06, m, 3.4, 1.1); }
    for (const e of d.canh.khoi ?? []) for (let i = floor(s / KHUC); i <= floor(s / KHUC) + 2; i++) if (this.laKhuc(i, d.canh, e[0]) && random() < dt * 5) K.tron.them(e[1] + (random() - 0.5) * 0.2, e[2] + 1.5, -i * KHUC + e[3], 0.25 + random() * 0.3, 0.9 + random() * 0.4, 0, 0.26 + random() * 0.18, K.dem ? '#5a668f' : '#d8d2cc', 2.6, -0.12);
    const co = (k: NonNullable<Canh9x['dong']>) => o.dong === k && !(c.duong.dai < XA && s > c.duong.dai - 30);
    if (co('mua') || this.mua) { const m = (this.mua ??= this.dungMua()); m.visible = co('mua'); if (m.visible) { m.position.set(c.x * 0.6, 7 - ((t * 13) % 7), -s + 5); if (random() < dt * 30) K.tron.them(c.x + (random() - 0.5) * 7, 0.05, -s - random() * 9, (random() - 0.5) * 0.8, 1.3, 0, 0.035, '#e4f6fb', 0.25); } }
    if (co('domdom') || this.dom) { const m = (this.dom ??= this.dungDom()); m.visible = co('domdom'); if (m.visible) { const p = m.geometry.getAttribute('position') as BufferAttribute; for (let i = 0; i < p.count; i++) { const h = i * 2.399, z0 = ((i * 1.7 + 400 - (s % 1e4)) % 44 + 44) % 44; p.setXYZ(i, (i % 2 ? 1 : -1) * (1.4 + (i % 9) * 0.85) + sin(t * 0.8 + h) * 0.7, 0.7 + (i % 5) * 0.42 + sin(t * 1.3 + h * 2) * 0.3, -s - z0 + 3 + cos(t * 0.6 + h) * 0.5); } p.needsUpdate = true; (m.material as PointsMaterial).opacity = 0.75 + sin(t * 3) * 0.2; } }
    if (co('dieu') || this.dieu.length) { if (!this.dieu.length) for (const m of ['#ef5b3c', '#3f8fd0', '#f2c14a', '#e0567a']) { const k = K.bay((q) => dieuGiay(q, m), 0, 0, 0, 0, false); this.dieu.push(k); this.bo_.push(k); } this.dieu.forEach((k, i) => { k.visible = co('dieu'); k.position.set([7.5, -8, 13, -14][i] + sin(t * 0.7 + i * 2) * 1.6, [9.4, 11, 13, 14.5][i] + sin(t * 1.1 + i) * 0.8, -s - [20, 25, 31, 36][i]); k.rotation.set(0.35, sin(t * 0.9 + i) * 0.3, sin(t * 1.4 + i * 3) * 0.22); }); }
    if (co('bong') || this.bong) { if (!this.bong) { this.bong = K.bay((q) => { q.ball('#e8553a', 0, 0, 0, 0.17, 0.17, 0.17, 2); q.soft(() => { for (const g of [0, PI / 2]) q.at(0, 0, 0, g, 1, () => q.ring('#fff3dc', 0.172, 0.012, 0, 0, 0, 0)); }); }); this.bo_.push(this.bong); } const a = t * 1.9; this.bong.visible = co('bong') && s < d.s + 26; this.bong.position.set(7.7 + sin(a) * 2, 0.18 + abs(sin(a * 2.4)) * 0.8, -d.s - 10.5 + cos(a * 0.7) * 3.4); this.bong.rotation.x = t * 9; }
    if (this.tauS >= 0 || this.tau) { const tau = this.dungTau(), di = this.tauS >= 0 ? s - this.tauS - 22 : -1, tz = this.tauS + 128 - (di / max(4, c.v)) * 11; tau.visible = this.tauS >= 0 && di > 0 && tz > s - 55 && tz < this.tauS + DAI; tau.position.set(-7.7, 0.32, -tz); if (tau.visible) { const xa = tz - s; if (xa < 62 && this.tauCoi < 1) { this.tauCoi = 1; phat('ken48', { to: 0.5 }); phat('ken53', { to: 0.42 }); phat('ken53', { to: 0.4, tre: 0.7 }); } if (xa < 26 && xa > -40 && (this.tauCoi += dt) > 1.42) { this.tauCoi = 1; phat('dap', { to: 0.42 * (1 - min(1, abs(xa) / 60)), cao: -7, ben: -0.5 }); phat('dap', { to: 0.3 * (1 - min(1, abs(xa) / 60)), cao: -5, ben: -0.5, tre: 0.14 }); } if (random() < dt * 9) K.tron.them(-7.7, 4.6, -tz, random(), 1.6, 1 + random(), 0.34, '#a9a4a0', 1.6, -0.3); } }
  }
  private laKhuc(i: number, o: Canh9x, k: number) { return i >= 0 && this.ds[min(this.ds.length - 1, floor(i / SO_KHUC))] === o && o.lap[i % SO_KHUC] === k && i * KHUC < this.c.duong.dai - 1; }
  /** Quầng sáng của đèn lồng, ti vi, đèn dầu: vài tấm sáng dùng lại, đặt theo khúc đang hiện. */
  private datQuang(i0: number) {
    let n = 0; for (let i = max(0, i0 - 1); i <= i0 + 3; i++) { const o = this.ds[min(this.ds.length - 1, floor(i / SO_KHUC))], k = o.lap[i % SO_KHUC]; if (!o.den || typeof k !== 'number' || i * KHUC >= this.c.duong.dai - 1) continue; for (const [q, x, y, z, r, mau] of o.den) { if (q !== k) continue; const m = this.quang[n] ?? this.themQuang(); n++; m.visible = true; m.position.set(x, y, -i * KHUC + z); m.scale.setScalar(r); (m.material as MeshBasicMaterial).color.set(mau); (m.material as MeshBasicMaterial).opacity = 0.62; } }
    for (; n < this.quang.length; n++) this.quang[n].visible = false;
  }
  private dungMua() { const p: number[] = [], ix: number[] = []; for (let i = 0; i < 260; i++) { const x = (random() - 0.5) * 13, z = -random() * 17, y = random() * 7, h = 0.42 + random() * 0.3; for (const e of [0, -7]) { const n = p.length / 3; p.push(x, y + e, z, x + 0.018, y + e, z, x + 0.03, y + e - h, z, x + 0.012, y + e - h, z); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); const m = new Mesh(g, new MeshBasicMaterial({ color: '#eefaff', transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false, fog: false })); m.frustumCulled = false; this.K.scene.add(m); this.bo_.push(m); return m; }
  private dungDom() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(54 * 3), 3)); const m = new Points(g, new PointsMaterial({ map: anhQuang(), color: '#e6ff6a', size: 0.34, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); m.frustumCulled = false; this.K.scene.add(m); this.bo_.push(m); return m; }

  // ---------- Vẽ phẳng đè lên ----------
  get daChay() { return khoang(this.c.t); }
  get con() { return max(0, this.T - this.c.t); }
  get dongHo() { const x = ceil(this.con); return `${floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; }
  /** Nút Xin dừng bên phải, chớp trắng lúc qua khung, tấm ảnh vừa chụp. */
  ve(g: Ctx, y: number) {
    const { s, t } = this, W = min(s.w - 24, 380), x1 = (s.w + W) / 2;
    { const b = this.nutO, noi = this.met > 0 ? 0.5 + 0.5 * sin(t * 9) : 0; b.w = 104; b.h = 34; b.x = x1 - b.w; b.y = y; const bam = t - this.bamNut < 0.2; hop(g, b.x, b.y + (bam ? 2 : 0), b.w, b.h, 11, bam || noi > 0.5 ? '#ffd23f' : '#fff3d2', 2.4); g.save(); g.translate(b.x + 17, b.y + b.h / 2 + (bam ? 2 : 0)); g.fillStyle = '#c23a24'; g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / 8; g[i ? 'lineTo' : 'moveTo'](cos(a) * 9.5, sin(a) * 9.5); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(-5, -1.8, 10, 3.6); g.restore(); chuVua(g, 'Xin dừng', b.x + 31, b.y + b.h / 2 + 0.5 + (bam ? 2 : 0), 13.5, INK, 'left'); }
    if (this.treo) { const q = this.treo, r = clamp(min(s.w * 0.34, s.h * (s.h < 480 ? 0.32 : 0.36)), 108, 196), vao = 1 - exp(-q.t * 7), ra = clamp((q.t - 2.7) / 0.6, 0, 1), cao = r * 0.98, x = s.w < s.h ? s.w - r * 0.5 - 16 : r * 0.5 + max(14, (s.w - W) / 2 - r - 24), y0 = y + 48 + cao / 2; g.save(); g.translate(x + (1 - vao) * (s.w < s.h ? r * 1.6 : -r * 1.8), y0 - ra * 60); g.rotate((s.w < s.h ? 0.07 : -0.07) * (1 - ra)); g.scale(1 - ra * 0.9, 1 - ra * 0.9); g.globalAlpha = 1 - ra * 0.8; vePola(g, q.tam, -r / 2, -cao / 2, r, cao); g.restore(); }
    if (this.chop > 0) { g.globalAlpha = this.chop ** 1.6 * 0.92; g.fillStyle = '#fffef8'; g.fillRect(0, 0, s.w, s.h); g.globalAlpha = 1; }
  }
  trungNut(x: number, y: number) { const b = this.nutO; return b.w > 0 && x > b.x - 7 && x < b.x + b.w + 9 && y > b.y - 5 && y < b.y + b.h + 11; }
  /** Dừng sân hỏi lại một câu, kẻo bấm nhầm. */
  xinDung(xong: () => void) {
    this.bamNut = this.t; sfx.tap(); this.s.moBang((el, dong) => {
      el.innerHTML = `<div class="panel xin-dung" role="dialog" aria-label="Xin dừng"><h3>Mệt rồi à?</h3><p class="sub">Cả bọn chạy được <b>${khoang(this.c.t)}</b>, qua <b>${this.tam.length || 1} khung ảnh</b>. Thở một lát rồi chạy tiếp cũng được, xin dừng thì ra nhận lỗi với bác.</p><button class="btn main" data-a>Thở xong, chạy tiếp</button><button class="btn" data-b>Xin dừng, nhận lỗi</button></div>`;
      const bam = (q: string, f: () => void) => { el.querySelector<HTMLButtonElement>(q)!.onclick = () => { sfx.tap(); dong(); f(); }; }; bam('[data-a]', () => { this.c.suc = min(1, this.c.suc + 0.5); }); bam('[data-b]', xong);
    });
  }
  /** Tập ảnh lật ra sau khi hết ván. */
  moTap(tua: string, loi: string) {
    if (!this.tam.length) return; const ds = this.tam, bo = save.anh9x ?? {}, co = CANH_9X.filter((o) => bo[o.id]).length, ky = CANH_9X.filter((o) => bo[o.id] === 2).length; persist(); phat('lat', { to: 0.8 });
    this.s.moBang((el, dong) => {
      el.innerHTML = `<div class="panel tap-anh" role="dialog" aria-label="Tập ảnh tuổi thơ"><p class="rank">${tua}</p><h3>Tập ảnh tuổi thơ</h3><div class="anh" tabindex="0">${ds.map((q, i) => `<figure style="--n:${((i * 37) % 7) - 3}deg"><canvas width="440" height="330"></canvas><figcaption><b>${q.canh.ten}</b><span>${q.canh.loi}</span>${q.ky ? `<i>Có ${q.canh.ky.ten}</i>` : ''}</figcaption></figure>`).join('')}</div><p class="sub">Ván này ${ds.length} tấm. Cả bộ đã có <b>${co}/${CANH_9X.length}</b> cảnh và <b>${ky}/${CANH_9X.length}</b> kỷ vật.</p><p class="loi-dan">${loi}</p><button class="btn main" data-a>Cất tập ảnh</button></div>`;
      el.querySelectorAll('canvas').forEach((k, i) => { const a = ds[i].anh; if (a) k.getContext('2d')!.drawImage(a, 0, 0); }); el.querySelector<HTMLButtonElement>('[data-a]')!.onclick = () => { sfx.tap(); dong(); };
    });
  }
  /** Ghim ba tấm đẹp nhất lên ảnh khoe. */
  chup(g: Ctx, w: number, h: number) { const ds = [...this.tam.filter((q) => q.ky), ...this.tam.filter((q) => !q.ky)].slice(0, 3), W = min(w, h * 1.2), r = W * 0.36; ds.forEach((q, i) => { g.save(); g.translate(w / 2 + (i - (ds.length - 1) / 2) * r * 0.92, h * 0.2 + (i % 2) * r * 0.1 + r * 0.3); g.rotate([-0.09, 0.05, 0.1][i]); vePola(g, q, -r / 2, -r * 0.49, r, r * 0.98); g.restore(); }); }
  ket() { thuTu = null; }
  don() { for (const o of this.bo_) { o.removeFromParent(); o.traverse((m) => { if (m instanceof Mesh || m instanceof Points) m.geometry.dispose(); }); } for (const m of [...this.quang, this.mua, this.dom]) if (m) (m.material as MeshBasicMaterial).dispose(); for (const k of this.khung) { k.ve.dispose(); (k.bien.material as MeshBasicMaterial).dispose(); } this.bo_ = []; this.quang = []; this.khung = []; this.mua = this.dom = this.tau = this.bong = null; this.dieu = []; for (const n of this.vai.values()) n.hien(false); }
}
/** Bao lâu, viết bằng chữ. */
const khoang = (t: number) => { const p = floor(t / 60), g = floor(t % 60); return p ? `${p} phút${g ? ` ${g} giây` : ''}` : `${g} giây`; };

let quang_: CanvasTexture | null = null;
function anhQuang() { if (quang_) return quang_; const el = document.createElement('canvas'); el.width = el.height = 64; const g = el.getContext('2d')!, q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); quang_ = new CanvasTexture(el); quang_.colorSpace = SRGBColorSpace; return quang_; }
/** Tấm ảnh viền trắng, dưới ghi tên cảnh. */
function vePola(g: Ctx, q: Tam, x: number, y: number, w: number, h: number) {
  const l = w * 0.055; g.fillStyle = 'rgba(43,29,21,.32)'; g.fillRect(x + 3, y + 5, w, h); g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(x, y, w, h); g.fill(); g.stroke(); if (q.anh) g.drawImage(q.anh, x + l, y + l, w - l * 2, (w - l * 2) * 0.75); const cy = y + l + (w - l * 2) * 0.75 + (h - l - (w - l * 2) * 0.75) / 2; let co = w * 0.1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; const r = g.measureText(q.canh.ten).width; if (r > w - l * 2) co *= (w - l * 2) / r; g.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; g.fillStyle = INK; g.fillText(q.canh.ten, x + w / 2, cy); if (q.ky) { g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i / 10) * TAU, d = w * (i % 2 ? 0.04 : 0.09); g[i ? 'lineTo' : 'moveTo'](x + w - l * 1.8 + cos(a) * d, y + l * 1.8 + sin(a) * d); } g.closePath(); g.fill(); g.stroke(); }
}
/** Diều giấy đuôi dài, dây thả xuống dưới. */
function dieuGiay(c: Clay, m: string) { c.at(0, 0, 0, 0, 1.5, () => M.kite(c, 0, 0, 0, 0.62)); c.soft(() => { c.rope('#fffdf6', Array.from({ length: 7 }, (_, i): V3 => [sin(i) * 0.1 * i * 0.3, -i * 1.5, i * 1.2]), 0.012); for (let i = 1; i < 8; i++) c.ball(i % 2 ? m : '#ffd23f', sin(i * 1.1) * 0.24, -0.9 - i * 0.3, 0, 0.11, 0.07, 0.03, 0); }); }
/** Đoàn tàu xanh đỏ: đầu máy quay về phía z dương, bốn toa nối sau. */
function doanTau(c: Clay) {
  const banh = (z: number) => { for (const x of [-0.72, 0.72]) for (const q of [-0.9, 0.9]) c.at(x, 0.32, z + q, 0, 1, () => c.cyl('#3b3530', 0.32, 0.32, 0.14, 0, -0.07, 0, 12), 0, PI / 2); };
  c.box('#3f7a5a', 2.2, 1.5, 6.6, 0, 0.45, -3.3); c.box('#c23a24', 2.24, 0.3, 6.64, 0, 0.7, -3.3); c.box('#f2c14a', 2.25, 0.1, 6.65, 0, 1.04, -3.3); c.box('#35694d', 2.1, 1.3, 2, 0, 1.95, -1.5); c.box('#cfe8ea', 1.7, 0.62, 0.06, 0, 2.35, -0.47); for (const s of [-1, 1]) c.box('#cfe8ea', 0.05, 0.6, 1.2, s * 1.05, 2.3, -1.5); c.box('#2f5f46', 2.24, 0.12, 2.2, 0, 3.25, -1.5); c.cyl('#59616a', 0.2, 0.24, 0.6, 0, 1.95, -4, 10); c.ball('#fff6c0', 0, 1.5, 0.04, 0.26, 0.26, 0.1, 2); for (const s of [-1, 1]) c.ball('#ffd98a', s * 0.75, 0.8, 0.04, 0.13, 0.13, 0.06, 1); c.box('#c23a24', 2, 0.36, 0.3, 0, 0.2, 0.05); banh(-1.5); banh(-5);
  for (let k = 0; k < 4; k++) { const z = -7.4 - k * 6.7; c.box(k % 2 ? '#2f6f9a' : '#3f7a5a', 2.2, 2.3, 6.2, 0, 0.5, z - 3.1); c.box('#f3e3bd', 2.24, 0.24, 6.22, 0, 1.3, z - 3.1); c.box('#6b7278', 2.1, 0.22, 6.1, 0, 2.8, z - 3.1); c.box('#7d848a', 1.6, 0.14, 6, 0, 3.02, z - 3.1); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.box('#ffeeb8', 0.05, 0.62, 0.72, s * 1.11, 1.66, z - 0.8 - i * 1.16); if ((i + k) % 2) { c.ball('#e2a878', s * 1.13, 1.92, z - 0.8 - i * 1.16, 0.13, 0.15, 0.13, 1); c.ball(M.TOC, s * 1.1, 2.02, z - 0.8 - i * 1.16, 0.14, 0.12, 0.14, 1); } } banh(z - 1.3); banh(z - 4.9); c.box('#59616a', 0.3, 0.16, 0.6, 0, 0.5, z + 0.3); }
}
