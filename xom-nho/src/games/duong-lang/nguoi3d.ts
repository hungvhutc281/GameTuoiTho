// Người và chó trên đường làng. Trẻ con và người lớn chung một khung xương: hông, thân, đầu, tay gập sẵn, đùi và cẳng.
import type { VaiNoi } from '../../am/thoai.ts';
import { depThat } from './vat-that-3d.ts';
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, type MeshToonMaterial, type Object3D, Vector3 } from 'three';
import { clamp, lerp } from '../../engine/util.ts';
import { Clay, type V3 } from '../../stories/clay.ts';
import { face, patch, type Net } from '../../stories/dien-vien.ts';
import { SON, TOC, TRE, VANG } from '../../stories/models.ts';
import { luoi, toonUon, uon } from './vat-lieu.ts';
import { mayYeu, nacVe } from '../../engine/loop.ts';
import { doiMu } from '../../nguoi/mu.ts';
import type { TenDang, TenToc } from '../../nguoi/kho.ts';
import { CHAN, DAU, HONG, LUNG, NguoiThat, TAY, VE_MAT, XHONG, buocDi, daiBuoc, sanSang, the, type Ve } from '../../nguoi/that.ts';
import { datDang, thaTay } from '../../nguoi/tu-the.ts';
import { ChoThat } from '../../thu/cho.ts';
import { gomManh } from '../../thu/gom.ts';

const { PI, sin, cos, abs, min, max } = Math, TAU = PI * 2, V9 = new Vector3();
const gocGan = (a: number) => a - TAU * Math.round(a / TAU);

export type Toc = 'ngan' | 'dinh' | 'bim' | 'duoi' | 'bui' | 'bac';
export type Mu = 'coi' | 'non' | 'luoi' | 'khan';
export interface Dang { cao?: number; lon?: boolean; ao: string; aoIn?: string; balo?: boolean; quan: string; quanHoa?: string; dai?: boolean; da?: string; toc?: Toc; mu?: Mu; nu?: boolean; gia?: boolean; cam?: 'choi' | 'roi' | 'gio' | 'long'; dep?: string; dauTran?: boolean; /** Giọng riêng và cao thêm mấy nửa cung, không ghi thì theo tuổi và trai gái. */ giong?: [VaiNoi, number]; /** Người đứng xem ở xa: lưới thưa hơn cho nhẹ máy. */ nhe?: boolean }

/** Bộ dáng và quần áo thật ứng với mỗi vai trong game. */
function thatCua(d: Dang): Ve {
  const dang: TenDang = d.lon ? (d.gia ? (d.nu ? 'ba' : 'ong') : d.nu ? 'nu' : 'nam') : d.nu ? 'begai' : 'betrai', toc: TenToc | undefined = d.nu ? (d.lon ? 'duoi' : d.toc === 'duoi' ? 'duoi' : d.toc === 'bim' ? 'bim' : 'bob') : d.dauTran ? undefined : d.toc === 'dinh' || !d.lon && !d.mu ? 'day' : 'ngan';
  return { dang, toc: dang === 'ong' && toc ? 'day' : toc, cao: d.cao ?? (d.lon ? 1.85 : 1.3), da: d.da, bui: d.lon && d.nu ? 'thap' : undefined, mauToc: d.gia ? '#d9d4ca' : undefined, lod: mayYeu() ? 2 : d.nhe || nacVe() >= 2 ? 1 : 0, boc: uon,
    do: d.lon ? { ao: d.ao, quan: d.quan, tay: d.gia || d.nu || d.cam ? 'dai' : 'coc', ong: 'rong', khuy: '#4a3626', hoa: d.nu && !d.gia ? '#f3d9d0' : undefined } : { ao: d.ao, quan: d.quan, tay: d.balo ? 'khong' : 'coc', ong: d.nu ? 'lung' : 'dui', in: d.nu ? undefined : d.aoIn, hoa: d.nu ? d.aoIn : undefined, vien: d.balo ? '#cfc8b8' : undefined, quanHoa: d.quanHoa } };
}
const DEP = '#f3d27a';
/** Một chiếc dép tổ ong: đế dày, quai chữ H, mấy lỗ tròn. */
export function dep(c: Clay, col = DEP, s = 1) {
  c.at(0, 0, 0, 0, s, () => { c.box(col, 0.13, 0.035, 0.27, 0, 0, 0.02); c.box('#d9ae4d', 0.134, 0.012, 0.274, 0, 0, 0.02); c.soft(() => { for (let i = 0; i < 8; i++) c.box('#b9862f', 0.02, 0.004, 0.018, (i % 2 ? 1 : -1) * 0.03, 0.034, -0.08 + Math.floor(i / 2) * 0.03); }); c.bar(col, [-0.062, 0.03, 0.07], [0, 0.092, 0.05], 0.026, 0.026, 5); c.bar(col, [0.062, 0.03, 0.07], [0, 0.092, 0.05], 0.026, 0.026, 5); });
}

export class Nguoi {
  readonly root = new Group(); readonly than = new Group(); readonly dau = new Group(); readonly tay: Group[] = []; readonly dui: Group[] = []; readonly cang: Group[] = []; readonly bong: Mesh;
  /** Người thật bên trong; không tải được thì vẫn là hình nặn cũ. */
  /** Bàn tay phải, tay trái với tới đúng một điểm trong làng, như lúc nắm tay bạn. Để trống thì tay làm việc khác. */ readonly voiToi: [Vector3 | null, Vector3 | null] = [null, null];
  readonly that: NguoiThat | null = null; private goc3 = new Group(); private kieuTu: 'chay' | 'dung' | 'cu' = 'cu'; private kieuDung = 'yen'; private tayDung: string | undefined; private tDung = 0; private vChay = 0; private gap = [1.2, 1.2]; private bamDat: 0 | 1 = 1; private moc = new Float32Array(24); private chuKi = Math.random(); private truoc = 0; private noiDen = 0; private gioTay = false;
  private mat!: Mesh; private matVl!: MeshToonMaterial; private depM: Object3D[] = []; private nu: boolean; private gia: boolean; private hongY: number; private tl: number; readonly cam = new Group();
  buoc = 0; cao: number; readonly d: Dang;
  constructor(d: Dang) {
    this.d = d;
    const lon = !!d.lon, da = d.da ?? '#e2a878', H = d.cao ?? (lon ? 1.85 : 1.3), k = this.tl = H / (lon ? 1.72 : 1.18), R = lon ? 0.2 : 0.225, hong = this.hongY = lon ? 0.78 : 0.46, vai = lon ? 0.5 : 0.36, nu = this.nu = !!d.nu; this.gia = !!d.gia; this.cao = H;
    this.root.scale.setScalar(k); this.bong = new Mesh(new CircleGeometry(0.34, 18), uon(new MeshBasicMaterial({ color: '#1c0f08', transparent: true, opacity: 0.32, depthWrite: false }))); this.bong.rotation.x = -PI / 2; this.bong.frustumCulled = false; this.bong.renderOrder = 1;
    const ve = thatCua(d); if (sanSang(ve)) { this.that = this.dungThat(ve, lon, hong, vai, lon ? 0.2 : 0.155); return; }
    // Thân: hông, áo, cổ. Nhìn từ sau lưng là chính nên lưng áo có hình in.
    const c = new Clay(), r0 = lon ? 0.17 : 0.15, r1 = lon ? 0.2 : 0.155;
    c.ball(d.quan, 0, 0, 0, r0 * 1.12, 0.12, r0 * 0.98, 2); c.cyl(d.ao, r1, r0 * 1.12, vai, 0, 0.02, 0, 16); c.ball(d.ao, 0, vai + 0.01, 0, r1 * 1.03, 0.075, r1 * 0.86, 2); c.cyl(da, 0.055, 0.06, 0.12, 0, vai + 0.03, 0, 10);
    if (nu && !lon) c.cyl(d.ao, r0 * 1.05, r0 * 1.6, 0.17, 0, -0.1, 0, 16);
    if (d.dai) { c.cyl(d.ao, r0 * 1.1, r0 * 1.35, 0.34, 0, -0.32, 0, 16); }
    if (d.aoIn) { c.soft(() => { c.ball(d.aoIn!, 0, vai * 0.56, -r1 * 0.86, 0.085, 0.085, 0.03, 1); c.ball(d.aoIn!, 0, vai * 0.56, r1 * 0.86, 0.085, 0.085, 0.03, 1); }); }
    if (d.balo) { c.cyl('#fffdf6', r1 * 1.03, r1 * 1.03, 0.03, 0, vai * 0.3, 0, 16); }
    if (d.quanHoa) c.soft(() => { for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; c.ball(d.quanHoa!, sin(a) * r0 * 1.1, (i % 2) * 0.05 - 0.03, cos(a) * r0 * 0.98, 0.022, 0.022, 0.022, 0); } });
    this.than.add(luoi(c, false)); this.than.position.y = hong; this.root.add(this.than);
    // Đầu
    const h = new Clay(), y = R * 0.95; h.ball(da, 0, y, 0, R, R * 0.98, R * 0.95, 3); for (const s of [-1, 1]) h.ball(da, s * R * 0.99, y - 0.015, 0, 0.035, 0.055, 0.028, 1);
    const toc = d.gia ? '#d9d4ca' : TOC; if (d.dauTran) { for (const s of [-1, 1]) h.ball(toc, s * R * 0.7, y - 0.01, -R * 0.42, R * 0.42, R * 0.5, R * 0.6, 1); h.ball(toc, 0, y - 0.03, -R * 0.62, R * 0.72, R * 0.5, R * 0.46, 2); }
    if (!d.dauTran) h.ball(toc, 0, y + R * 0.17, -R * 0.2, R * 1.06, R * 1.0, R * 1.02, 3);
    const kt = d.dauTran ? '' : d.toc ?? (nu ? 'bim' : 'ngan');
    if (kt === 'dinh' && !d.mu) for (let i = 0; i < 5; i++) h.cone(toc, 0.05, 0.16, (i - 2) * 0.055, y + R * 1.02, -0.02 + (i % 2) * 0.03, 5, 0.25, -(i - 2) * 0.22);
    if (kt === 'ngan') { for (let i = 0; i < 4; i++) h.ball(toc, -0.1 + i * 0.066, y + R * 0.78, R * 0.52, 0.055, 0.045, 0.055, 1); if (!d.mu) h.cone(toc, 0.035, 0.12, 0.02, y + R * 1.1, -0.08, 5, -0.5); }
    if (kt === 'bim') for (const s of [-1, 1]) { h.rope(toc, [[s * R * 0.82, y + 0.06, -0.08], [s * R * 1.35, y + 0.03, -0.13], [s * R * 1.5, y - 0.12, -0.12]], 0.06, 0.035); h.ball(SON, s * R * 1.02, y + 0.07, -0.1, 0.05, 0.05, 0.05, 1); h.ball(SON, s * R * 1.5, y - 0.15, -0.12, 0.034, 0.034, 0.034, 0); }
    if (kt === 'duoi') { h.rope(toc, [[0, y + 0.1, -R * 1.1], [0, y + 0.06, -R * 1.65], [0, y - 0.16, -R * 1.7]], 0.075, 0.035); h.ball(VANG, 0, y + 0.1, -R * 1.2, 0.06, 0.06, 0.05, 1); }
    if (kt === 'bui') { h.ball(toc, 0, y + 0.03, -R * 1.18, 0.09, 0.085, 0.07, 1); }
    if (d.mu === 'coi') { h.ball('#6f7d4a', 0, y + R * 0.5, -0.01, R * 1.12, R * 0.78, R * 1.14, 3); h.cyl('#63703f', R * 1.12, R * 1.55, 0.05, 0, y + R * 0.4, 0, 20); h.cyl('#4f5a32', R * 1.14, R * 1.14, 0.035, 0, y + R * 0.52, 0, 20); }
    if (d.mu === 'non') { h.cone('#ecd9a0', R * 2.05, R * 1.35, 0, y + R * 0.34, 0, 20); h.soft(() => { for (const q of [0.35, 0.62, 0.86]) h.ring('#c9ac62', R * 2.05 * q, 0.007, 0, y + R * 0.34 + R * 1.35 * (1 - q) + 0.006, 0); }); }
    if (d.mu === 'luoi') { h.ball('#2f5f9a', 0, y + R * 0.42, -0.02, R * 1.1, R * 0.72, R * 1.1, 2); h.ball('#2f5f9a', 0, y + R * 0.42, -R * 1.1, R * 0.62, 0.025, R * 0.55, 1); } // đội ngược, lưỡi trai ra sau
    if (d.mu === 'khan') { h.ball('#4b3a34', 0, y + R * 0.3, -0.03, R * 1.1, R * 0.84, R * 1.08, 2); }
    this.dau.add(luoi(h, false)); this.matVl = toonUon({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.matVl.map = face('vui', nu, this.gia, d.gia && !nu ? '#e9e2d6' : '', 0);
    this.mat = new Mesh(patch(), this.matVl); this.mat.scale.set(R * 1.014, R * 0.995, R * 0.966); this.mat.position.y = y; this.mat.renderOrder = 2; this.mat.frustumCulled = false; this.dau.add(this.mat); this.dau.position.y = vai + 0.11; this.than.add(this.dau);
    // Tay gập khuỷu sẵn như đang chạy
    const lt = lon ? 0.25 : 0.17, lc = lon ? 0.24 : 0.16; for (const s of [-1, 1]) {
      const a = new Clay(), g = new Group(), kh: V3 = [s * 0.012, -lt, -0.02], bt: V3 = [s * -0.012, -lt - lc * 0.36, lc * 0.92]; a.bar(d.balo ? da : d.ao, [0, 0, 0], [kh[0], -lt * 0.62, -0.012], 0.062, 0.058, 10); a.bar(d.lon && !d.balo ? d.ao : da, [kh[0], -lt * 0.55, -0.01], kh, 0.047, 0.043, 10); a.ball(d.lon ? d.ao : da, kh[0], kh[1], kh[2], 0.044, 0.044, 0.044, 1); a.bar(da, kh, bt, 0.042, 0.037, 10); a.ball(da, bt[0], bt[1], bt[2] + 0.015, 0.052, 0.052, 0.052, 1);
      g.add(luoi(a, false)); g.position.set(s * (r1 + 0.035), vai - 0.015, 0); this.than.add(g); this.tay.push(g); if (s > 0) { this.cam.position.set(bt[0], bt[1], bt[2] + 0.02); g.add(this.cam); }
    }
    if (d.cam) this.cam.add(this.mon(d.cam));
    // Chân: đùi có ống quần, cẳng liền dép
    const ld = hong * 0.5, lb = hong * 0.5 - 0.035; for (const s of [-1, 1]) {
      const g = new Group(), kn = new Group(), a = new Clay(), b = new Clay(), p = new Clay(); a.bar(d.quan, [0, 0.03, 0], [0, -ld * (lon ? 1 : 0.62), 0], lon ? 0.088 : 0.094, lon ? 0.075 : 0.098, 11); if (!lon) a.bar(da, [0, -ld * 0.5, 0], [0, -ld, 0], 0.056, 0.05, 10); a.ball(lon ? d.quan : da, 0, -ld, 0, lon ? 0.074 : 0.052, lon ? 0.074 : 0.052, lon ? 0.074 : 0.052, 1);
      b.bar(lon ? d.quan : da, [0, 0, 0], [0, lon ? -lb * 0.86 : -lb, 0], lon ? 0.072 : 0.05, lon ? 0.07 : 0.04, 10); b.ball(da, 0, -lb - 0.005, 0.04, 0.05, 0.035, 0.088, 1);
      p.at(0, -lb - 0.052, 0.025, 0, 1, () => dep(p, d.dep ?? DEP)); const pm = luoi(p, false); this.depM.push(pm); g.add(luoi(a, false)); kn.add(luoi(b, false), pm); kn.position.y = -ld; g.add(kn); g.position.set(s * (lon ? 0.088 : 0.078), hong - 0.02, 0); this.root.add(g); this.dui.push(g); this.cang.push(kn);
    }
  }
  /** Các nhóm khớp cũ giữ nguyên chỗ để trò nào cũng điều khiển như trước, còn thân người thật bám theo chúng. */
  private dungThat(ve: Ve, lon: boolean, hong: number, vai: number, r1: number) {
    const d = this.d, n = new NguoiThat(ve), lt = lon ? 0.25 : 0.17, lc = lon ? 0.24 : 0.16; this.goc3.scale.setScalar(1 / this.tl); this.goc3.position.y = 0.028; this.goc3.add(n.root); this.root.add(this.than, this.goc3); this.than.position.y = hong; this.dau.position.y = vai + 0.11; this.than.add(this.dau);
    for (const s of [-1, 1]) { const g = new Group(), a = new Group(), b = new Group(); g.position.set(s * (r1 + 0.035), vai - 0.015, 0); this.than.add(g); this.tay.push(g); if (s > 0) { this.cam.position.set(s * -0.012, -lt - lc * 0.36, lc * 0.92 + 0.02); g.add(this.cam); } a.position.set(s * (lon ? 0.088 : 0.078), hong - 0.02, 0); b.position.y = -hong * 0.5; a.add(b); this.root.add(a); this.dui.push(a); this.cang.push(b); }
    if (d.cam) this.cam.add(this.mon(d.cam)); if (d.mu) doiMu(n, d.mu === 'khan' ? 'moqua' : d.mu);
    const m = n.moc(), dai = m.mui[2] - m.chan[2] + 0.075 * n.H * 0.6; for (const s of [-1, 1]) { let o: Group | Mesh; if (d.dep) { const p = new Clay(); dep(p, d.dep, 1); o = luoi(p, false); o.scale.setScalar((dai * 1.08) / 0.27); } else o = depThat(dai * 1.12); o.position.set(s * (m.chan[0] * 0.45 + m.mui[0] * 0.55), -0.03, (m.mui[2] + m.chan[2]) / 2 - 0.012 * n.H); o.rotation.y = s * 0.12; n.deo(s > 0 ? 'chanT' : 'chanP', o); this.depM.push(o); }
    n.nhanh = 26; const goc = this.root.updateMatrixWorld; this.root.updateMatrixWorld = (f) => { if (this.root.visible) this.dongBo(); goc.call(this.root, f); if (this.cam.children.length) { n.long('T', V9); this.tay[1].worldToLocal(V9); this.cam.position.copy(V9); this.cam.updateMatrixWorld(true); } };
    return n;
  }
  /** Món cầm trong tay phải. */
  private mon(k: NonNullable<Dang['cam']>) { const g = new Clay(); if (k === 'choi') { g.bar(TRE, [0, -0.35, 0], [0, 0.75, 0], 0.024, 0.02, 7); g.cyl(SON, 0.05, 0.05, 0.07, 0, 0.72, 0, 8); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; g.bar(i % 2 ? '#e0b860' : '#c4963e', [cos(a) * 0.02, 0.76, sin(a) * 0.02], [cos(a) * 0.15, 1.24 + (i % 3) * 0.04, sin(a) * 0.08], 0.022, 0.012, 4); } } else if (k === 'roi') g.bar('#8f6b2f', [0, -0.1, 0], [0, 0.72, 0.05], 0.014, 0.007, 5); else if (k === 'long') { g.bar('#8f6b2f', [0, -0.14, 0], [0, 0.24, 0.02], 0.018, 0.016, 7); for (let i = 0; i < 9; i++) g.ball(i % 2 ? '#8a4a24' : '#b5652f', Math.sin(i * 2.4) * 0.035, 0.26 + i * 0.05, Math.cos(i * 2.4) * 0.035, 0.09, 0.07, 0.09, 1); } // chổi lông gà
    else if (k === 'gio') { g.cyl(TRE, 0.15, 0.11, 0.14, 0, -0.26, 0, 12); g.ring(TRE, 0.13, 0.012, 0, -0.12, 0, 0); } return luoi(g, false); }
  private nhom8() { return [this.than, this.dau, ...this.tay, ...this.dui, ...this.cang]; }
  /** Nhớ các khớp vừa đặt; lát nữa khớp nào khác đi nghĩa là trò đã tự chỉnh riêng khớp ấy. */
  private ghi(kieu: 'chay' | 'dung' | 'cu', bam: 0 | 1 = 1, gap = 1.2) { if (!this.that) return; this.kieuTu = kieu; this.bamDat = bam; this.gap[0] = this.gap[1] = gap; this.nhom8().forEach((g, i) => { this.moc[i * 3] = g.rotation.x; this.moc[i * 3 + 1] = g.rotation.y; this.moc[i * 3 + 2] = g.rotation.z; }); }
  private dongBo() {
    const n = this.that!, now = performance.now(), dt = min(0.06, max(0, (now - this.truoc) / 1000)), lau = now - this.truoc > 400; this.truoc = now; const G = this.nhom8(), khac = (i: number) => abs(G[i].rotation.x - this.moc[i * 3]) + abs(G[i].rotation.y - this.moc[i * 3 + 1]) + abs(G[i].rotation.z - this.moc[i * 3 + 2]) > 0.02, cu = this.kieuTu === 'cu', d = n.dich;
    if (this.kieuTu === 'dung') { datDang(n, this.kieuDung, this.tDung, false, this.tayDung); n.nhanh = 11; } else { thaTay(n); n.ghim = 0; n.bam = this.bamDat; n.nhanh = 30; if (this.kieuTu === 'chay') buocDi(d, this.chuKi, this.vChay, this.cao); else the({}, d); }
    if (cu || khac(0)) { const r = this.than.rotation, xh = r.x * 0.5 * clamp((abs(r.x) - 0.2) / 0.7, 0, 1); d[XHONG] = xh; d[LUNG] = r.x - xh; d[LUNG + 1] = r.y; d[LUNG + 2] = r.z; } if (cu) d[HONG + 1] = this.than.position.y / this.hongY - 1;
    if (cu || khac(1)) { const r = this.dau.rotation; d[DAU] = r.x; d[DAU + 1] = r.y; d[DAU + 2] = r.z; }
    for (const i of [0, 1] as const) { const s = i ? 'T' : 'P'; if (cu || khac(2 + i) || (this.gioTay && i)) { const r = this.tay[i].rotation, b = TAY[s]; n.voi[s].k = 0; d[b] = r.x; d[b + 1] = r.y; d[b + 2] = r.z; d[b + 3] = r.x < -2 && !this.d.cam ? min(0.45, this.gap[i]) : this.gap[i]; d[b + 4] = 0.2; d[b + 7] = 0.55; }
      if (cu || khac(4 + i) || khac(6 + i)) { const r = this.dui[i].rotation, b = CHAN[s], k = this.cang[i].rotation.x; if (!cu) n.ghim = 0; d[b] = r.x; d[b + 1] = r.y; d[b + 2] = r.z; d[b + 3] = k; d[b + 4] = clamp(-(r.x + k) * 0.5, -0.5, 0.5); } if (i && this.cam.children.length) d[TAY.T + 7] = 0.95; }
    for (const i of [0, 1] as const) { const p = this.voiToi[i]; if (!p) continue; const s = i ? 'T' : 'P', v = n.voi[s]; if (i === 0 || !this.voiToi[0]) this.root.updateWorldMatrix(true, false); v.k = 1; this.root.worldToLocal(v.p.copy(p)); v.khuyu.set(i ? 0.5 : -0.5, -0.85, -0.3); d[TAY[s] + 7] = 0.62; }
    n.noi = now < this.noiDen; n.nhip(lau ? 0 : dt);
  }
  /** `trai`, `phai`: còn đi dép bên nào. */
  mangDep(trai: boolean, phai: boolean) { this.depM[0].visible = trai; this.depM[1].visible = phai; }
  net(n: Net, st: 0 | 1 | 2 = 0) { if (this.that) { this.that.mat = VE_MAT[n] ?? {}; if (st === 2) this.noiDen = performance.now() + 260; return; } const t = face(n, this.nu, this.gia, this.gia && !this.nu ? '#e9e2d6' : '', st); if (this.matVl.map !== t) this.matVl.map = t; }
  dat(x: number, y: number, z: number, huong: number, dt = 1, nhanh = 14) { this.root.position.set(x, y, z); this.root.rotation.y += gocGan(huong - this.root.rotation.y) * min(1, dt * nhanh); this.bong.position.set(x, 0.035, z); const k = clamp(1 - y * 0.35, 0.45, 1) * this.tl; this.bong.scale.setScalar(k); (this.bong.material as MeshBasicMaterial).opacity = 0.24 * k; }
  private em(g: Group, x: number, y: number, z: number, k: number) { g.rotation.x += (x - g.rotation.x) * k; g.rotation.y += (y - g.rotation.y) * k; g.rotation.z += (z - g.rotation.z) * k; }
  /** Chạy hay đi: `v` mét mỗi giây. */
  chay(dt: number, v: number, o: { nghieng?: number; nhanh?: number; gio?: boolean } = {}) {
    const L = this.d.lon ? 1.15 : 0.92, k = this.buoc += (v / L) * dt * PI, e = min(1, dt * 18), m = clamp(v / 6, 0.25, 1.15), lo = this.d.lon ? 0.8 : 1;
    this.root.rotation.z += (-(o.nghieng ?? 0) - this.root.rotation.z) * min(1, dt * 12); this.root.rotation.x = 0;
    this.than.position.y = this.hongY + abs(sin(k)) * 0.065 * m - 0.015; this.em(this.than, 0.13 + 0.17 * m, sin(k) * 0.16 * m, 0, e); this.em(this.dau, -0.1 - 0.1 * m, -sin(k) * 0.12 * m, sin(k) * 0.04, e);
    for (const i of [0, 1]) { const p = k + (i ? PI : 0), q = sin(p), n = max(0, cos(p)); this.em(this.dui[i], (-q * 0.95 - 0.18) * m * lo, 0, 0, min(1, dt * 40)); this.em(this.cang[i], (0.18 + n * 1.65) * m, 0, 0, min(1, dt * 40)); const s = i ? 1 : -1; if (o.gio && i) this.em(this.tay[i], -2.5 + sin(k * 1.4) * 0.28, 0, 0.12, e); else this.em(this.tay[i], q * 1.05 * m + 0.12, 0, s * (0.16 + 0.12 * m), min(1, dt * 34)); }
  if (this.that) { this.vChay = v; this.chuKi += (v * dt) / daiBuoc(v, this.cao); this.gioTay = !!o.gio; this.ghi('chay'); if (o.gio) this.gap[1] = 0.55; } }
  /** Bay trên không, co một chân. */
  nhay(dt: number, len: number) { const e = min(1, dt * 16); this.em(this.than, 0.1, 0, 0, e); this.em(this.dau, -0.12, 0, 0, e); this.em(this.dui[0], -1.25, 0, 0, e); this.em(this.cang[0], 1.25, 0, 0, e); this.em(this.dui[1], 0.55, 0, 0, e); this.em(this.cang[1], 1.0, 0, 0, e); for (const i of [0, 1]) this.em(this.tay[i], -0.6 - len * 0.8, 0, (i ? 1 : -1) * 1.25, e); this.than.position.y = lerp(this.than.position.y, this.hongY + 0.03, e); this.ghi('cu', 0, 0.9); }
  /** Cúi rạp người chui qua: ngồi trượt trên một chân. */
  cui(dt: number) { const e = min(1, dt * 22); this.than.position.y = lerp(this.than.position.y, this.hongY * 0.42, e); this.em(this.than, 0.95, 0, 0, e); this.em(this.dau, -0.62, 0, 0, e); this.em(this.dui[0], -1.75, 0, -0.1, e); this.em(this.cang[0], 1.95, 0, 0, e); this.em(this.dui[1], -0.75, 0, 0.12, e); this.em(this.cang[1], 1.75, 0, 0, e); for (const i of [0, 1]) this.em(this.tay[i], 0.65, 0, (i ? 1 : -1) * 0.75, e); this.ghi('cu', 1, 0.9); }
  /** Vấp: nhào tới, tay quờ quạng. */
  vap(dt: number, t: number) { const e = min(1, dt * 14); this.em(this.than, 0.85, sin(t * 22) * 0.2, sin(t * 17) * 0.18, e); this.em(this.dau, -0.4, 0, sin(t * 19) * 0.2, e); for (const i of [0, 1]) { this.em(this.tay[i], -2 + sin(t * 26 + i * 2) * 0.7, 0, (i ? 1 : -1) * 0.7, e); this.em(this.dui[i], sin(t * 24 + i * PI) * 0.8, 0, 0, e); this.em(this.cang[i], 0.7 + sin(t * 24 + i * PI + 1) * 0.6, 0, 0, e); } this.than.position.y = lerp(this.than.position.y, this.hongY * 0.82, e); this.ghi('cu', 1, 0.55); }
  /** Đứng yên và vài điệu bộ. */
  dung(dt: number, t: number, kieu: 'yen' | 'vay' | 'chum' | 'huyt' | 'mat' | 'lac' | 'reo' | 'chong' | 'chi' | 'ngoi' | 'tho' | 'hai' = 'yen') {
    const e = min(1, dt * 11), tho = sin(t * (kieu === 'tho' ? 9 : 2.4)) * (kieu === 'tho' ? 0.03 : 0.008), chum = kieu === 'chum' || kieu === 'ngoi'; this.root.rotation.z = lerp(this.root.rotation.z, 0, e);
    this.than.position.y = lerp(this.than.position.y, chum ? this.hongY * 0.5 : kieu === 'reo' ? this.hongY + abs(sin(t * 8)) * 0.22 : this.hongY + tho, e); this.em(this.than, chum ? 0.42 : kieu === 'tho' ? 0.6 : kieu === 'mat' ? 0.28 : 0.02, 0, kieu === 'mat' ? sin(t * 8) * 0.1 : 0, e); this.em(this.dau, chum ? -0.2 : kieu === 'tho' ? -0.2 : 0, 0, kieu === 'mat' ? sin(t * 8) * 0.25 : 0, e);
    for (const i of [0, 1]) { const s = i ? 1 : -1; this.em(this.dui[i], chum ? -1.7 : 0, 0, chum ? s * 0.18 : s * 0.03, e); this.em(this.cang[i], chum ? 2.05 : 0.03, 0, 0, e); }
    const T: Record<string, [V3, V3]> = { yen: [[0.35, 0, -0.16], [0.35, 0, 0.16]], vay: [[0.35, 0, -0.16], [-2.7 + 0, 0, 0.3 + sin(t * 11) * 0.4]], chum: [[-0.35, 0, -0.2], [-0.35, 0, 0.2]], ngoi: [[-0.35, 0, -0.2], [-0.35, 0, 0.2]], huyt: [[0.35, 0, -0.16], [-1.72, 0, -0.5]], mat: [[-2.0, 0, 0.42], [-2.0, 0, -0.42]], lac: [[0.3, 0, -0.2], [-2.3 + sin(t * 15) * 0.4, 0, 0.1]], reo: [[-2.8 + sin(t * 9) * 0.2, 0, -0.35], [-2.8 - sin(t * 9) * 0.2, 0, 0.35]], chong: [[0.1, 0.9, -0.95], [0.1, -0.9, 0.95]], chi: [[0.35, 0, -0.16], [-1.35, 0, 0.12]], tho: [[-0.62, 0, -0.1], [-0.62, 0, 0.1]], hai: [[-2.75, 0, -0.1], [-2.75 + sin(t * 10) * 0.12, 0, 0.1]] };
    T[kieu].forEach((p, i) => this.em(this.tay[i], ...p, e));
  this.kieuDung = kieu; this.tayDung = undefined; this.tDung = t; this.ghi('dung'); }
  /** Bất kỳ cử chỉ nào trong tu-the.ts; `tay` là mượn hai tay của cử chỉ khác, như ngồi xếp bằng mà thổi sáo. Không có người thật thì dùng dáng gần giống nhất của hình nặn. */
  cuChi(dt: number, t: number, ten: string, tay?: string) {
    if (!this.that) { this.dung(dt, t, /^(chum|ngoi|quy|ghe|nam)$/.test(ten) ? 'ngoi' : /^(vay|reo|chi|chong|hai|tho|mat|lac|huyt)$/.test(ten) ? (ten as 'vay') : 'yen'); return; }
    this.root.rotation.z = 0; this.kieuDung = ten; this.tayDung = tay; this.tDung = t; this.ghi('dung');
  }
  /** Bơi sải: người nằm sấp, tay quạt vòng, chân đập. `root` đặt thấp hơn mặt nước một chút. */
  boi(dt: number, v: number) {
    const k = this.buoc += dt * (2.2 + v * 2.6), e = min(1, dt * 12); this.than.position.y = lerp(this.than.position.y, this.hongY + 0.02 + sin(k * 2) * 0.02, e); this.em(this.than, 1.22, sin(k) * 0.22, 0, e); this.em(this.dau, -0.95, sin(k) * 0.2, 0, e);
    for (const i of [0, 1]) { const p = k + (i ? PI : 0); this.em(this.tay[i], -1.75 + sin(p) * 1.35, 0, (i ? 1 : -1) * (0.3 + max(0, cos(p)) * 0.55), min(1, dt * 26)); this.em(this.dui[i], 1.05 + sin(k * 3.2 + i * PI) * 0.34, 0, 0, min(1, dt * 26)); this.em(this.cang[i], 0.25 + max(0, sin(k * 3.2 + i * PI)) * 0.3, 0, 0, e); }
  this.ghi('cu', 0, 0.3); }
  /** Đứng nước, hai tay khua. */
  dungNuoc(dt: number, t: number) { const e = min(1, dt * 10); this.than.position.y = lerp(this.than.position.y, this.hongY + sin(t * 2.6) * 0.03, e); this.em(this.than, 0.12, sin(t * 2) * 0.12, 0, e); this.em(this.dau, -0.06, 0, sin(t * 1.4) * 0.06, e); for (const i of [0, 1]) { const s = i ? 1 : -1; this.em(this.tay[i], -0.9 + sin(t * 5 + i) * 0.25, 0, s * (0.95 + sin(t * 5 + i * 2) * 0.35), e); this.em(this.dui[i], -0.2 + sin(t * 4 + i * PI) * 0.3, 0, 0, e); this.em(this.cang[i], 0.3, 0, 0, e); } this.ghi('cu', 0, 0.7); }
  /** Vung tay ném, `k` từ 0 (giơ ra sau) tới 1 (đã buông). Gọi sau `chay` hay `dung` nên chân vẫn bước. */
  nem(k: number) { const v = clamp((k - 0.2) / 0.45, 0, 1), q = v * v * (3 - 2 * v); this.tay[1].rotation.set(lerp(-3.05, -0.35, q), 0, lerp(0.3, -0.3, q)); this.tay[0].rotation.set(lerp(-1.1, 0.55, q), 0, -0.25); this.than.rotation.y = lerp(-0.55, 0.5, q); this.than.rotation.x = lerp(-0.14, 0.4, q) * (k < 1 ? 1 : 0.6); this.gap[1] = lerp(1.95, 0.15, q); this.gap[0] = 0.75; }
  /** Giả làm bù nhìn: người cứng đờ, hai tay dang ngang, cổ hơi ngoẹo. */
  buNhin(dt: number, t: number, run = 0) { const e = min(1, dt * 13), r = sin(t * 38) * run * 0.05; this.root.rotation.z = lerp(this.root.rotation.z, 0, e); this.than.position.y = lerp(this.than.position.y, this.hongY, e); this.em(this.than, 0, 0, r + sin(t * 1.3) * 0.012, e); this.em(this.dau, 0.12, 0.05, 0.2 + r, e); for (const i of [0, 1]) { const s = i ? 1 : -1; this.em(this.tay[i], 0, 0, s * (1.5 + r), e); this.em(this.dui[i], 0, 0, s * 0.02, e); this.em(this.cang[i], 0.02, 0, 0, e); } this.ghi('cu', 0, 0.05); }
  /** Giương súng phốc ngang ngực, hai tay đưa ra trước. Món đang cầm được giữ thẳng theo hướng nhìn. */
  giuong(giat = 0) { this.than.rotation.x = 0.1 - giat * 0.16; this.than.rotation.y = 0.12; this.tay[1].rotation.set(-0.62 - giat * 0.25, 0, -0.32); this.tay[0].rotation.set(-0.78 - giat * 0.1, 0, 0.62); this.cam.rotation.x = 0.62 + giat * 0.12 - this.than.rotation.x; }
  /** Ôm cành mà leo: tay thay nhau với lên, chân đạp theo. */
  leo(dt: number, v: number) { const k = this.buoc += dt * (v > 0.1 ? 2.6 + v * 5 : 0.9), e = min(1, dt * 14), m = 0.12 + 0.88 * min(1, v); this.root.rotation.x = this.root.rotation.z = 0; this.than.position.y = lerp(this.than.position.y, this.hongY * 0.88, e); this.em(this.than, 0.1, sin(k) * 0.14 * m, 0, e); this.em(this.dau, -0.4, -sin(k) * 0.12 * m, 0, e); for (const i of [0, 1]) { const p = k + (i ? PI : 0); this.em(this.tay[i], -2.45 + sin(p) * 0.5 * m, 0, (i ? 1 : -1) * 0.3, e); this.em(this.dui[i], -0.95 - sin(p) * 0.45 * m, 0, (i ? 1 : -1) * 0.4, e); this.em(this.cang[i], 1.4 + sin(p) * 0.35 * m, 0, 0, e); } this.ghi('cu', 0, 0.95); }
  /** Bò sát đất. */
  bo(dt: number, v: number) { const k = this.buoc += dt * (1.4 + v * 5), e = min(1, dt * 14); this.than.position.y = lerp(this.than.position.y, this.hongY * 0.5 + abs(sin(k)) * 0.015, e); this.em(this.than, 1.28, sin(k) * 0.16, 0, e); this.em(this.dau, -1.0, -sin(k) * 0.16, 0, e); for (const i of [0, 1]) { const p = k + (i ? PI : 0); this.em(this.tay[i], -1.25 + sin(p) * 0.55 * min(1, v), 0, (i ? 1 : -1) * 0.28, e); this.em(this.dui[i], -0.5 - sin(p) * 0.45 * min(1, v), 0, (i ? 1 : -1) * 0.14, e); this.em(this.cang[i], 1.75, 0, 0, e); } this.ghi('cu', 0, 0.3); }
  /** Bị ngoạm ống quần: ngả người giằng ra, một chân bị kéo lại sau. */
  giang(dt: number, t: number, k: number) { const e = min(1, dt * 16), s = sin(t * 27) * (0.4 + k * 0.6); this.than.position.y = lerp(this.than.position.y, this.hongY * 0.93, e); this.em(this.than, 0.55 + s * 0.12, s * 0.2, 0, e); this.em(this.dau, -0.3, -s * 0.2, s * 0.15, e); this.em(this.dui[0], 0.75 + s * 0.12, 0, 0, e); this.em(this.cang[0], 0.35, 0, 0, e); this.em(this.dui[1], -0.7, 0, 0, e); this.em(this.cang[1], 0.7, 0, 0, e); for (const i of [0, 1]) this.em(this.tay[i], -1.5 + sin(t * 23 + i * 2.6) * 0.8, 0, (i ? 1 : -1) * 0.75, e); this.ghi('cu', 1, 0.5); }
  /** Vừa chạy vừa ngoái lại sau, `k` là ngoái nhiều hay ít. */
  ngoai(k: number, ben = 1) { this.dau.rotation.y = lerp(this.dau.rotation.y, ben * 1.25, k); this.than.rotation.y = lerp(this.than.rotation.y, ben * 0.85, k); }
  /** Trả mọi khớp về tư thế đứng thẳng, dùng khi bắt đầu ván mới. */
  thang() { for (const g of [this.than, this.dau, ...this.tay, ...this.dui, ...this.cang]) g.rotation.set(0, 0, 0); this.cam.rotation.set(0, 0, 0); this.than.position.y = this.hongY; this.ghi('cu'); this.truoc = 0; }
  hien(on: boolean) { this.root.visible = this.bong.visible = on; }
  don() { if (this.that) { this.that.don(); for (const o of [...this.depM, this.cam]) o.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); } else { this.root.traverse((m) => { if (m instanceof Mesh) m.geometry.dispose(); }); this.matVl.dispose(); } this.bong.geometry.dispose(); (this.bong.material as MeshBasicMaterial).dispose(); }
}

export interface GiongCho { mau: string; bung?: string; dom?: string; s?: number; vong?: string }
/** Chó ta: tai vểnh, đuôi cong, mõm trắng. Chân hai đốt để phi nước đại cho ra dáng. */
export class Cho {
  readonly root = new Group(); readonly than: Group; readonly dau: Group; private ham: Group; private duoi: Group; private tai: Group[]; private dui: Group[]; private cang: Group[]; private that: ChoThat; readonly bong: Mesh; buoc = Math.random() * 6; readonly cao: number; /** Chỗ ngậm đồ ở miệng. */ readonly mom = new Group();
  constructor(o: GiongCho) {
    const s = o.s ?? 1, t = (this.that = gomManh(new ChoThat(o, uon)) as ChoThat); this.cao = 0.95 * s; this.root.scale.setScalar(s); this.than = t.than; this.dau = t.dau; this.ham = t.ham; this.duoi = t.duoi; this.tai = t.tai; this.dui = t.dui; this.cang = t.cang; this.root.add(t.root); this.mom.position.set(0, -0.055, 0.2); this.dau.add(this.mom);
    this.bong = new Mesh(new CircleGeometry(0.4, 18), uon(new MeshBasicMaterial({ color: '#1c0f08', transparent: true, opacity: 0.32, depthWrite: false }))); this.bong.rotation.x = -PI / 2; this.bong.frustumCulled = false; this.bong.renderOrder = 1; this.bong.scale.set(0.7 * s, 1.35 * s, 1);
  }
  dat(x: number, y: number, z: number, huong: number, dt = 1, nhanh = 12) { this.root.position.set(x, y, z); this.root.rotation.y += gocGan(huong - this.root.rotation.y) * min(1, dt * nhanh); this.bong.position.set(x, 0.036, z); this.bong.rotation.z = this.root.rotation.y; }
  private em(g: Group, x: number, k: number, z = 0) { g.rotation.x += (x - g.rotation.x) * k; g.rotation.z += (z - g.rotation.z) * k; }
  /** `gian`: cau mày; `ha`: há miệng từ 0 tới 1; `nham`: mí mắt từ 0 mở tới 1 nhắm. */
  mat(gian: number, ha: number, nham = 0, t = 0) { this.ham.rotation.x = max(0, ha) * 0.66; const chop = sin(t * 1.9) > 0.985 ? 1 : 0; this.that.matNham(max(nham, chop), gian); this.that.theo(ha, t); }
  /** Phi nước đại, hai chân trước rồi hai chân sau. */
  phi(dt: number, v: number, t: number, sua = 0) {
    const k = this.buoc += dt * clamp(v * 1.55, 6, 17), e = min(1, dt * 40), m = clamp(v / 7, 0.4, 1.1); this.than.position.y = 0.52 + max(0, sin(k * 1 + 0.4)) * 0.13 * m; this.than.rotation.x = sin(k + 1.1) * 0.17 * m; this.than.rotation.z = lerp(this.than.rotation.z, 0, 0.2);
    for (let i = 0; i < 4; i++) { const sau = i > 1, p = k + (sau ? PI * 0.92 : 0) + (i % 2) * 0.42; this.em(this.dui[i], sin(p) * 1.12 * m, e); this.em(this.cang[i], (sau ? -0.5 : 0.35) * m + max(0, cos(p)) * (sau ? 1.15 : 1.25) * m, e); }
    this.dau.rotation.x = -this.than.rotation.x * 0.8 - 0.08 - sua * 0.22; this.dau.rotation.z = sin(k * 0.5) * 0.05; this.duoi.rotation.x = -0.35 + sin(k) * 0.3; this.duoi.rotation.z = sin(k * 0.7) * 0.25; this.tai.forEach((g, i) => { g.rotation.x = -0.22 - sin(k) * 0.24; g.rotation.z = (i ? -1 : 1) * 0.3; }); this.mat(1, 0.25 + sua * 0.9, 0, t);
  }
  private chan(i: number, a: number, b: number, e: number, z = 0) { this.em(this.dui[i], a, e, z); this.em(this.cang[i], b, e); }
  private dauO(x: number, y: number, z: number, e: number) { this.dau.position.y = lerp(this.dau.position.y, y, e); this.dau.rotation.x = lerp(this.dau.rotation.x, x, e); this.dau.rotation.z = lerp(this.dau.rotation.z, z, e); }
  private thanO(y: number, x: number, z: number, e: number) { this.than.position.y = lerp(this.than.position.y, y, e); this.than.rotation.x = lerp(this.than.rotation.x, x, e); this.than.rotation.z = lerp(this.than.rotation.z, z, e); }
  private taiO(x: number, z: number) { this.tai.forEach((g, i) => { g.rotation.x = x; g.rotation.z = (i ? -1 : 1) * z; }); }
  /** Đi thong thả hay chạy lúp xúp. `hit` gần 1 thì cúi mõm sát đất đánh hơi, `gian` là đang ghìm giận. */
  di(dt: number, v: number, t: number, hit = 0, gian = 0) {
    const k = this.buoc += dt * (2.4 + v * 4.4) * (v > 0.05 ? 1 : 0.2), e = min(1, dt * 20), m = clamp(v / 1.5, 0, 1); this.thanO(0.52 + abs(sin(k)) * 0.02 * m, hit * 0.07 + gian * 0.05, sin(k) * 0.02 * m, e);
    for (let i = 0; i < 4; i++) { const p = k + (i === 0 || i === 3 ? 0 : PI), sau = i > 1; this.chan(i, sin(p) * 0.52 * m, (sau ? -0.12 : 0.06) + max(0, cos(p)) * 0.75 * m, e); }
    this.dauO(hit * 0.8 + sin(t * 10) * 0.07 * hit - gian * 0.05, lerp(0.36, 0.08, max(hit, gian * 0.35)), sin(t * 1.3) * 0.08 * (1 - gian), min(1, dt * 7)); this.duoi.rotation.x = lerp(this.duoi.rotation.x, gian ? 0.05 : -0.45, e); this.duoi.rotation.z = sin(t * (gian ? 22 : 6)) * (gian ? 0.1 : 0.34); this.taiO(gian ? -0.2 : -0.04, gian ? 0.42 : 0.24); this.mat(gian, gian ? 0.16 + sin(t * 30) * 0.05 : hit ? 0.04 : 0.22, 0, t);
  }
  /** Hạ thấp người gầm gừ, mông chổng lên, sắp lao tới. */
  gu(dt: number, t: number) { const e = min(1, dt * 13), r = sin(t * 34) * 0.012; this.thanO(0.44 + r, 0.2, r, e); this.chan(0, -0.75, 0.55, e, -0.08); this.chan(1, -0.75, 0.55, e, 0.08); this.chan(2, 0.12, -0.15, e); this.chan(3, 0.12, -0.15, e); this.dauO(-0.22, 0.2, 0, e); this.duoi.rotation.x = 0.12; this.duoi.rotation.z = sin(t * 26) * 0.08; this.taiO(-0.3, 0.5); this.mat(1, 0.24 + sin(t * 31) * 0.06, 0, t); }
  /** Hết dây xích: chồm lên bằng hai chân sau, hai chân trước cào không khí. */
  chom(dt: number, t: number, ha: number) { const e = min(1, dt * 12); this.thanO(0.68 + sin(t * 11) * 0.03, -0.74 + sin(t * 9) * 0.07, sin(t * 7) * 0.06, e); for (const i of [0, 1]) this.chan(i, -0.55 + sin(t * 17 + i * PI) * 0.65, 0.8 + cos(t * 17 + i * PI) * 0.4, min(1, dt * 30)); for (const i of [2, 3]) this.chan(i, 0.7, -0.35, e); this.dauO(0.34 - ha * 0.42, 0.36, sin(t * 8) * 0.1, e); this.duoi.rotation.x = -0.05; this.duoi.rotation.z = sin(t * 19) * 0.3; this.taiO(-0.25, 0.3); this.mat(1, 0.15 + ha, 0, t); }
  /** Lãnh một phát: rụt đầu, lắc người phành phạch cho văng đất. */
  lac(dt: number, t: number) { const e = min(1, dt * 18), s = sin(t * 40); this.thanO(0.48, 0.02, s * 0.2, min(1, dt * 34)); for (let i = 0; i < 4; i++) this.chan(i, (i > 1 ? 0.22 : -0.22), 0.12, e, (i % 2 ? 1 : -1) * 0.16); this.dauO(0.1, 0.33, sin(t * 40 + 1) * 0.42, min(1, dt * 34)); this.duoi.rotation.x = -0.7; this.duoi.rotation.z = -s * 0.5; this.tai.forEach((g, i) => { g.rotation.x = 0; g.rotation.z = (i ? -1 : 1) * (0.6 + s * 0.5); }); this.mat(-0.4, 0.1, 1, t); }
  /** Nằm ôm món đồ mà gặm. */
  gam(dt: number, t: number) { const e = min(1, dt * 9); this.thanO(0.23, 0, 0, e); for (const i of [0, 1]) this.chan(i, -1.5, 0.05, e, (i ? 1 : -1) * 0.05); for (const i of [2, 3]) this.chan(i, -1.35, 2.3, e, (i % 2 ? 1 : -1) * 0.34); this.dauO(0.42 + sin(t * 12) * 0.12, 0.14, sin(t * 4.3) * 0.3, min(1, dt * 16)); this.duoi.rotation.x = -1; this.duoi.rotation.z = sin(t * 13) * 0.55; this.taiO(0, 0.35 + sin(t * 12) * 0.08); this.mat(-0.1, 0.28 + sin(t * 24) * 0.24, 0.35, t); }
  /** Ngồi đưa chân sau lên gãi tai. */
  gai(dt: number, t: number) { this.ngoi(dt, t); const e = min(1, dt * 30); this.chan(3, -1.75 + sin(t * 30) * 0.3, 1.1, e, 0.35); this.dau.rotation.z = -0.42 + sin(t * 30) * 0.06; this.dau.rotation.x = 0.4; this.mat(-0.2, 0.1, 1, t); }
  /** Bốn chân trụ, kéo giật về sau: đang ngoạm một thứ. */
  keo(dt: number, t: number) { const e = min(1, dt * 16), s = sin(t * 21); this.thanO(0.43 + s * 0.02, 0.1 + s * 0.05, s * 0.05, e); for (const i of [0, 1]) this.chan(i, -0.7, 0.35, e, (i ? 1 : -1) * 0.12); for (const i of [2, 3]) this.chan(i, -0.35, 0.5, e, (i % 2 ? 1 : -1) * 0.12); this.dauO(-0.12, 0.28, s * 0.34, min(1, dt * 26)); this.duoi.rotation.x = 0; this.duoi.rotation.z = sin(t * 24) * 0.4; this.taiO(-0.2, 0.45); this.mat(0.9, 0.2, 0, t); }
  /** Quay đầu nhìn theo, tính từ hướng thân. */
  liec(g: number, dt: number) { this.that.liecMat(clamp(g - this.dau.rotation.y, -0.35, 0.35), 0); this.dau.rotation.y += (clamp(g, -1.1, 1.1) - this.dau.rotation.y) * min(1, dt * 8); }
  /** Trả đầu và thân về chỗ cũ trước khi sang màn khác. */
  thang() { this.dau.rotation.set(0, 0, 0); this.dau.position.y = 0.36; this.than.rotation.set(0, 0, 0); this.than.position.y = 0.52; }
  /** Nằm ngủ trước cổng. `nghe` từ 0 tới 1: càng lớn càng sắp tỉnh. */
  nam(dt: number, t: number, nghe: number, giat = 0) {
    const e = min(1, dt * 6), tho = sin(t * 1.8) * 0.012; this.than.position.y = lerp(this.than.position.y, 0.2 + tho, e); this.than.rotation.x = lerp(this.than.rotation.x, 0, e); this.than.rotation.z = lerp(this.than.rotation.z, 0, e); for (let i = 0; i < 4; i++) { const sau = i > 1; this.em(this.dui[i], sau ? -1.35 : -1.5, e, (i % 2 ? 1 : -1) * (sau ? 0.34 : 0.1)); this.em(this.cang[i], sau ? 2.3 : 0.08, e); }
    this.dau.rotation.x = lerp(this.dau.rotation.x, lerp(0.42, -0.06, clamp(nghe * 1.25 - 0.35, 0, 1)), e); this.dau.position.y = lerp(this.dau.position.y, lerp(0.05, 0.3, clamp(nghe * 1.25 - 0.35, 0, 1)), e); this.dau.rotation.z = sin(t * 1.1) * 0.015; this.duoi.rotation.x = lerp(this.duoi.rotation.x, -1.2, e); this.duoi.rotation.z = nghe > 0.6 ? sin(t * 14) * 0.12 : sin(t * 1.3) * 0.12;
    this.tai.forEach((g, i) => { const q = i ? -1 : 1; g.rotation.x = 0; g.rotation.z = q * (0.75 - nghe * 0.55) + (i === 0 ? sin(t * 30) * giat * 0.35 : 0); }); const he = clamp((nghe - 0.3) * 1.6, 0, 1); this.mat(clamp((nghe - 0.55) * 2.2, 0, 1), nghe > 0.72 ? 0.12 + sin(t * 26) * 0.05 : 0, 1 - he, t);
  }
  /** Đứng dậy sủa, hai chân trước chống. */
  sua(dt: number, t: number, ha: number) { const e = min(1, dt * 14); this.dau.position.y = lerp(this.dau.position.y, 0.36, e); this.than.position.y = lerp(this.than.position.y, 0.5 + ha * 0.05, e); this.than.rotation.x = lerp(this.than.rotation.x, -0.08 - ha * 0.12, e); for (let i = 0; i < 4; i++) { this.em(this.dui[i], i > 1 ? 0.18 : -0.22, e); this.em(this.cang[i], i > 1 ? -0.2 : 0.12, e); } this.dau.rotation.x = -0.1 - ha * 0.4; this.duoi.rotation.x = -0.1; this.duoi.rotation.z = sin(t * 20) * 0.16; this.tai.forEach((g, i) => { g.rotation.x = -0.12; g.rotation.z = (i ? -1 : 1) * 0.16; }); this.mat(1, 0.12 + ha * 1.05, 0, t); }
  /** Ngồi vẫy đuôi, thè lưỡi. Hết giận rồi. */
  ngoi(dt: number, t: number) { const e = min(1, dt * 9); this.dau.position.y = lerp(this.dau.position.y, 0.36, e); this.than.position.y = lerp(this.than.position.y, 0.44, e); this.than.rotation.x = lerp(this.than.rotation.x, -0.62, e); for (let i = 0; i < 4; i++) { this.em(this.dui[i], i > 1 ? -1.0 : 0.62, e); this.em(this.cang[i], i > 1 ? 1.5 : 0, e); } this.dau.rotation.x = 0.5 + sin(t * 3) * 0.05; this.dau.rotation.z = sin(t * 1.6) * 0.22; this.duoi.rotation.x = -0.9; this.duoi.rotation.z = sin(t * 17) * 0.75; this.tai.forEach((g, i) => { g.rotation.x = -0.05; g.rotation.z = (i ? -1 : 1) * 0.5; }); this.mat(-0.3, 0.55 + sin(t * 12) * 0.1, 0, t); }
  /** Trượt bùn: bốn chân xoạc ra, xoay tròn. */
  truot(dt: number, t: number) { const e = min(1, dt * 18); this.than.position.y = lerp(this.than.position.y, 0.24, e); this.than.rotation.x = 0.06; this.than.rotation.z = sin(t * 9) * 0.12; for (let i = 0; i < 4; i++) { this.em(this.dui[i], (i > 1 ? 0.9 : -0.9), e, (i % 2 ? 1 : -1) * 0.75); this.em(this.cang[i], 0.2, e); } this.dau.rotation.x = -0.25; this.mat(-0.6, 0.8, 0, t); }
  hien(on: boolean) { this.root.visible = this.bong.visible = on; }
  don() { this.that.don(); this.bong.geometry.dispose(); (this.bong.material as MeshBasicMaterial).dispose(); }
}
export const CHO_XOM = [{ mau: '#d9964a', vong: SON }, { mau: '#3a2c28', bung: '#c98f56', s: 1.06, vong: VANG }, { mau: '#fbf1dc', bung: '#fffdf6', dom: '#8a5232', s: 0.96 }, { mau: '#b5652f', s: 1.02 }] as const;
