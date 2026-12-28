// Các bạn và cô Bống bằng người thật cho trò trốn tìm: chạy, thu mình nấp, giật mình, cười, úp mặt đếm, che tay ngó, chỉ tay.
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, SkinnedMesh } from 'three';
import { mayYeu, nacVe } from '../../engine/loop.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { hoaBong, noDo, veBan, veCoBong } from '../../nguoi/ban-nho.ts';
import { CHAN, DAU, HONG, LUNG, NguoiThat, TAY, VE_MAT, buocDi, daiBuoc, sanSang, thaTayTu, type Ben } from '../../nguoi/that.ts';
import { datDang } from '../../nguoi/tu-the.ts';
import { goc, type Be, type Van } from './luat.ts';

const { PI, sin, cos, abs, min, max } = Math, HAI: readonly Ben[] = ['T', 'P'], lod = () => (mayYeu() || nacVe() >= 2 ? 2 : 1) as 1 | 2;
/** Người vẽ sau cảnh; phần bị che thì hiện bóng màu để người chơi vẫn biết mình ở đâu. */
function xep(r: Group, x?: MeshBasicMaterial) {
  const ds: Mesh[] = []; r.traverse((m) => { if (m instanceof Mesh) ds.push(m); }); for (const m of ds) { m.castShadow = m.receiveShadow = false; m.renderOrder = 3; if (!x) continue; const b = m instanceof SkinnedMesh ? new SkinnedMesh(m.geometry, x) : new Mesh(m.geometry, x); if (b instanceof SkinnedMesh && m instanceof SkinnedMesh) b.bind(m.skeleton, m.bindMatrix); b.position.copy(m.position); b.quaternion.copy(m.quaternion); b.scale.copy(m.scale); b.frustumCulled = false; b.renderOrder = 1; m.parent!.add(b); }
}
const bongTron = (r: number, dam: number) => { const b = new Mesh(new CircleGeometry(r, 20), new MeshBasicMaterial({ color: '#1c0f08', transparent: true, opacity: dam, depthWrite: false })); b.rotation.x = -PI / 2; b.renderOrder = 2; return b; };
const donBong = (b: Mesh) => { b.geometry.dispose(); (b.material as MeshBasicMaterial).dispose(); };

export class BanThat {
  readonly n: NguoiThat; readonly root = new Group(); readonly bong = bongTron(0.3, 0.28); private p = Math.random(); private pha = Math.random() * 20; private luc = 0; private cu = ''; private dem = 0; private no = 0;
  constructor(i: number, x?: MeshBasicMaterial) { const l = NGUOI[i].look, n = (this.n = new NguoiThat(veBan(l, lod()))); this.root.add(n.root); n.t.x.dau.scale.setScalar(1.2); if (l.bow) noDo(n, i % 2 ? '#d3262f' : '#f2b72c'); xep(n.root, x); }
  static san = (i: number) => sanSang(veBan(NGUOI[i].look, 1));
  ve(b: Be, t: number, dt: number, hien: boolean, sang = false) {
    const n = this.n, r = this.root, v = b.vai; r.visible = this.bong.visible = hien; if (!hien) return; if (v !== this.cu) { this.cu = v; this.luc = 0; } this.luc += dt; this.no += dt;
    const chay = b.toc > 0.3, H = n.H, q = t + this.pha, yaw = v === 'ngoi' ? 0.4 : v === 'thay' ? 0 : b.huong; r.rotation.y += goc(yaw - r.rotation.y) * min(1, dt * 13); r.position.set(b.x, 0, b.z); this.bong.position.set(b.x, 0.045, b.z); r.scale.setScalar(sang ? 1.2 : 1.12);
    if (chay) this.p += (b.toc * dt) / daiBuoc(b.toc, H); if (!chay && ++this.dem % 2 && nacVe() > 0) return; const d = n.dich, g = this.no; this.no = 0;
    if (chay) { buocDi(d, this.p, b.toc, H); n.ghim = 0; n.bam = 1; n.nhanh = 24; thaTayTu(n); d[DAU + 1] += v === 'chay' && b.lo > 0.2 ? sin(t * 2.2) * 0.8 : 0; /* vừa chạy vừa ngoái lại */ n.mat = VE_MAT[b.lo > 0.25 ? 'lo2' : 'cuoi2']; }
    else if (v === 'thay') { // giật mình bật lên, rồi ôm bụng cười
      if (this.luc < 0.75) { datDang(n, 'reo', this.luc * 1.3); n.mat = VE_MAT.ngac; } else { datDang(n, 'cui', q); d[LUNG] = 0.26 + sin(t * 9) * 0.07; d[DAU] = -0.2 + sin(t * 9 + 1) * 0.08; for (const s of HAI) { const x = s === 'T' ? 1 : -1; n.voi[s].p.set(0.035 * x * H, 0.52 * H, 0.17 * H); n.voi[s].khuyu.set(0.9 * x, -0.4, -0.2); } n.mat = VE_MAT.cuoi2; } n.nhanh = 16; }
    else if (v === 'ngoi') { const vay = sin(t * 0.7 + b.i * 1.9) > 0.55; datDang(n, 'ngoi', q, false, vay ? 'vay' : undefined); d[DAU + 1] = sin(q * 0.6) * 0.5; n.mat = VE_MAT[vay ? 'cuoi2' : 'vui2']; n.nhanh = 8; }
    else if (v === 'nap') { // thu mình sau chỗ nấp, lâu lâu nhổm lên ngó, nghe động thì bịt miệng nín thở
      const so = b.lo > 0.25, ngo = !so && sin(q * 0.8) > 0.72; datDang(n, 'chum', q, false, so ? undefined : sin(q * 0.31) > 0.6 ? 'huyt' : undefined); if (so) for (const s of HAI) { const x = s === 'T' ? 1 : -1; n.voi[s].p.set(0.028 * x * H, 0.49 * H, 0.2 * H); n.voi[s].k = 1; d[TAY[s] + 7] = 0.2; d[TAY[s] + 4] = 0.9; } if (ngo) { d[HONG + 1] += 0.24; d[DAU] = -0.15; d[LUNG] = 0.3; } d[DAU + 1] = sin(q * 1.3) * (so ? 0.15 : 0.75); d[LUNG + 1] += sin(q * 1.3) * 0.12; n.mat = VE_MAT[so ? 'lo2' : ngo ? 'ngac' : 'vui2']; n.nhanh = 7; }
    else { datDang(n, 'dung', q); d[DAU + 1] = sin(q * 0.9) * 0.6; n.mat = VE_MAT[b.lo > 0.25 ? 'lo2' : 'vui2']; n.nhanh = 9; }
    n.nhip(min(0.1, g));
  }
  don() { this.n.don(); donBong(this.bong); }
}

/** Cô Bống cao gần ba mét, bước dài, đầu ngó hai bên. */
export class CoThat {
  readonly n: NguoiThat; readonly root = new Group(); private bong = bongTron(0.75, 0.32); private p = 0; private di = 0; private thay = 0; private chi = 0; private yaw = 0;
  constructor(x: MeshBasicMaterial) { const n = (this.n = new NguoiThat(veCoBong(2.85, mayYeu() ? 1 : 0))); this.root.add(n.root, this.bong); n.t.x.dau.scale.setScalar(1.14); hoaBong(n); xep(n.root, x); this.bong.position.y = 0.04; }
  static san = () => sanSang({ dang: 'nu', toc: 'duoi' });
  ve(V: Van, t: number, dt: number) {
    const n = this.n, B = V.bong, d = n.dich, H = n.H, r = this.root, dem = B.pha === 'dem' || B.pha === 'demlai', quet = B.pha === 'quet', soi = B.pha === 'soi' || (V.kieu !== 0 && V.cuaSoi > 0), chay = B.toc > 0.2;
    if (V.thu.length > this.thay) { this.chi = 1.3; n.doc('Thấy rồi nhé!'); } this.thay = V.thu.length; this.chi -= dt;
    // Đầu chỉ ngoái được một chừng, quá nữa thì cả người xoay theo
    const lech = goc(B.dau - B.huong), qua = chay ? 1.35 : 0.5, muon = quet ? B.dau : abs(lech) > qua ? B.huong + lech - (lech > 0 ? qua : -qua) : B.huong, truoc = this.yaw; this.yaw += goc(muon - this.yaw) * min(1, dt * (quet ? 20 : 10)); r.position.set(B.x, 0, B.z); r.rotation.y = this.yaw; const xoay = abs(goc(this.yaw - truoc)) / max(dt, 0.001), nhin = goc(B.dau - this.yaw);
    n.noi = false; if (chay || (xoay > 1.4 && !dem)) { const v = chay ? B.toc : 0.7; this.di += (1 - this.di) * min(1, dt * 8); this.p += (v * dt) / daiBuoc(v, H); buocDi(d, this.p, v, H); n.ghim = 0; n.bam = 1; n.nhanh = 18; thaTayTu(n); for (const s of HAI) d[CHAN[s] + 3] *= 0.92; }
    else if (dem) { datDang(n, 'mat', t); d[LUNG] = 0.16 + sin(t * 4) * 0.02; d[DAU] = 0.22; for (const s of HAI) { const x = s === 'T' ? 1 : -1; n.voi[s].p.set(0.03 * x * H, 0.862 * H, 0.165 * H); d[TAY[s] + 7] = 0.25; } n.noi = true; n.nhanh = 8; }
    else { datDang(n, 'dung', t); n.nhanh = 8; }
    if (soi && !dem) { d[LUNG] += 0.42; d[HONG + 2] -= 0.08; d[DAU] = 0.05; const v = n.voi.T; v.k = 1; v.p.set(0.055 * H, 0.895 * H, 0.27 * H); v.khuyu.set(0.95, -0.2, 0.1); d[TAY.T + 7] = 0.05; d[TAY.T + 4] = 1.7; } // khum tay che trán mà ngó
    if ((this.chi > 0 || quet) && !dem) { const v = n.voi.T, a = nhin * 0.6; v.k = 1; v.p.set(sin(a) * 0.4 * H + 0.1 * H, 0.76 * H, cos(a) * 0.4 * H); v.khuyu.set(0.7, -0.7, -0.2); n.tro.T = 1; d[TAY.T + 7] = 0.9; d[TAY.T + 4] = 0.9; }
    if (!dem) { d[LUNG + 1] += nhin * 0.32; d[DAU + 1] += nhin * 0.62; d[DAU] += quet ? 0.05 : 0.16; } n.mat = VE_MAT[this.chi > 0 ? 'cuoi2' : quet ? 'quyet' : soi ? 'ngac' : 'vui2']; n.nhip(min(0.1, dt));
  }
  don() { this.n.don(); donBong(this.bong); }
}
