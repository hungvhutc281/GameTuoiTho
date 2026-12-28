// Người trong chuyện: đọc vai diễn rồi chọn dáng, tóc, quần áo, mũ nón; đứng ngồi, nói năng, nhìn nhau như người thật.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mayYeu, nacVe } from '../engine/loop.ts';
import type { TenDang, TenToc } from '../nguoi/kho.ts';
import type { Do } from '../nguoi/ao.ts';
import { KIN, doiMu } from '../nguoi/mu.ts';
import { nung, type Nung } from '../nguoi/nung.ts';
import type { Can } from '../nguoi/san.ts';
import { CHAN, DAU, HONG, LUNG, NguoiThat, TAY, VE_MAT, buocDi, sanSang, thaTayTu, type Ve } from '../nguoi/that.ts';
import { CU_CHI, datDang } from '../nguoi/tu-the.ts';
import { Clay } from './clay.ts';
import type { DienVien, Net, Vai } from './dien-vien.ts';
import type { Chuyen } from './kich-ban.ts';
import * as M from './models.ts';
import type { Cam, Mu, Who } from './models.ts';

const { PI, sin, cos, abs, max } = Math;
const HAI_TAY = new Set<Cam>(['dua', 'banh', 'trong', 'thu', 'sach', 'bat', 'buoi', 'dieu', 'cheo']), CAO_TAY = new Set<Cam>(['giao', 'co', 'gay', 'lau', 'cuoc', 'tre', 'guom', 'den']);
const NGOI = ['nam', 'ngoi', 'quy', 'ghe', 'cuoi', 'chay'];

/** Chuyện xảy ra năm nào: người thời ấy mặc đồ thời ấy. */
let thoi = 0; export const datThoi = (n = 0) => { thoi = n; };
const pha2 = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString(), so = (s: string) => { let h = 7; for (const x of s) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
/** Quần áo từ thời Nguyễn tới nay: áo dài, áo the, áo bà ba, sơ mi, quân phục. Trả về null thì mặc kiểu xưa. */
function doMoi(v: Vai, nam: boolean, ao: string, quan: string): Do | null {
  if (thoi < 1800 || v.xua || v.giap || v.kho || v.yem || (v.mu && ['vua', 'quan', 'luc', 'hoa', 'long', 'sung', 'giap'].includes(v.mu))) return null; const nay = thoi >= 1955, toi = pha2(ao, '#1d1208', 0.34), khuy = pha2(ao, '#fff4dc', 0.62), que = v.dai && !nam && v.gia && !v.vien;
  if (v.dai && !que) { const vien = v.vien ?? toi; return { ao, quan: v.quan ?? (nam ? '#f1ece0' : v.gia ? '#2b2522' : '#f7f2e6'), tay: 'dai', ong: 'rong', vat: 0.74, xoe: 0.2, xe: true, co: 'dung', mauCo: nam ? toi : vien, khuyCheo: vien }; }
  if (v.be) { if (thoi < 1975) return { ao, quan, tay: 'dai', ong: 'dai', vien: v.vien ?? toi, khuy: v.vien ?? khuy }; if (v.khan) return { ao, quan, tay: 'coc', ong: 'dai', co: 'be', khuy: '#d9d2c2' }; const k = so(v.ten) % 4; return k === 0 ? { ao, quan, tay: 'coc', ong: 'dai', vien: v.vien ?? toi, hoa: pha2(ao, '#fff8ea', 0.75), kieuHoa: v.nu ? 'hoa' : 'ke' } : k === 1 ? { ao, quan, tay: 'coc', ong: 'dai', vien: '#fff4dc', in: pha2(ao, '#fff3b8', 0.85) } : { ao, quan, tay: 'coc', ong: 'dai', co: 'be', khuy, tui: v.nu ? undefined : 'mot' }; }
  if (v.mu === 'coi' || v.mu === 'beo') return { ao, quan, tay: 'dai', ong: 'dai', co: 'be', khuy, tui: 'hai', lung: '#4a2f1c' };
  if (!que && v.mu !== 'non' && v.mu !== 'rom' && !(v.gia && !nam) && !v.khan && (nay || (nam && v.toc === 'ngan' && v.mu !== 'khan'))) return { ao, quan, tay: so(v.ten) % 3 && !v.gia ? 'dai' : 'coc', ong: 'dai', co: 'be', khuy, tui: nam ? (so(v.ten) % 2 ? 'mot' : 'hai') : undefined };
  return { ao, quan: v.quan ?? '#2b2522', tay: 'dai', ong: 'rong', vien: toi, khuy, tui: 'duoi' };
}
function doCua(v: Vai, dang: string[], nam: boolean): Do {
  const ngoi = dang.some((d) => NGOI.includes(d)), ao = v.ao ?? '#8a5a3c', quan = v.quan ?? '#4b3a34', vien = v.vien ?? (v.dai ? M.VANG : '#5e3a26');
  if (v.kho && nam) return { tran: true, ao: quan, quan, ong: 'dui' }; const moi = doMoi(v, nam, ao, quan); if (moi) return moi;
  if (v.giap) return { ao, quan, tay: 'dai', ong: ngoi ? 'dai' : 'dai', vat: 0.4, xoe: 0.5, hoa: vien, kieuHoa: 'vay', lung: vien, vien };
  if (v.dai) return ngoi ? { ao, quan, tay: 'thung', ong: 'rong', vat: 0.36, xoe: 0.5, vatMau: ao, vien, cheo: v.khan ? undefined : vien, lung: vien } : { ao, quan, tay: 'thung', ong: 'dui', vat: 0.94, vien, cheo: v.khan ? undefined : vien, lung: vien };
  if (v.yem) return { ao: M.SON, quan, tay: 'khong', ong: 'dai', vat: ngoi ? undefined : 0.9, vatMau: quan, vien: '#f4e3cf', lung: vien };
  return { ao, quan, tay: 'dai', ong: v.be ? 'dai' : 'rong', vien, cheo: v.khan || v.be ? undefined : vien, lung: v.be ? undefined : vien, khuy: v.be ? vien : undefined };
}
/** Các cô: thời nay xoã tóc, thời Nguyễn mặc áo dài thì vấn khăn, không thì tết tóc. */
const toc2 = (v: Vai): Vai => { if (!v.nu || v.be || v.gia || v.mu || thoi < 1800 || (v.toc && v.toc !== 'bui') || v.giap || v.xua) return v; return thoi >= 1955 ? { ...v, toc: 'xoa' } : v.dai && !v.tre ? { ...v, mu: 'van', mau: v.mau ?? pha2(v.ao ?? '#8a5a3c', '#1d1208', 0.4) } : { ...v, toc: v.dai ? 'xoa' : 'bim' }; };
export function veCua(v0: Vai, dang: string[] = []): Ve {
  const v = toc2(v0);
  const d: TenDang = v.be ? (v.nu ? 'begai' : 'betrai') : v.gia ? (v.nu ? 'ba' : 'ong') : v.nu ? 'nu' : 'nam', nu = !!v.nu, k = v.toc ?? (nu ? (v.be ? 'bob' : 'bui') : v.be ? 'chom' : 'ngan'), kin = !!v.mu && (KIN.has(v.mu) || v.mu === 'khan');
  let toc: TenToc | undefined = k === 'troc' ? undefined : k === 'xoa' ? 'xoa' : k === 'bim' ? 'bim' : k === 'bui' || k === 'cu' ? 'duoi' : k === 'bob' ? 'bob' : v.be || kin ? 'ngan' : 'day'; if (nu && (toc === 'ngan' || toc === 'day')) toc = 'duoi'; if (d === 'ong' && toc === 'ngan') toc = 'day'; if (kin && toc === 'day') toc = d === 'ong' ? 'day' : 'ngan';
  const bui = v.mu === 'bui' || k === 'bui' ? (nu ? 'thap' : 'cao') : k === 'cu' ? 'cao' : undefined;
  return { dang: d, cao: (v.h ?? 1) * (v.be ? 0.74 : v.tre ? 0.89 : nu ? 0.95 : 1), da: v.da, toc, bui: bui && !(kin && bui === 'cao') ? (bui as 'thap' | 'cao') : toc === 'duoi' && !v.be ? 'thap' : undefined, mauToc: v.bac || (v.gia && !v.toc) ? '#dcd7cd' : v.gia ? '#8d877e' : undefined, rau: v.rau, giay: v.dat || v.kho || v.yem ? undefined : '#4a3226', do: doCua(v, dang, d === 'nam' || d === 'ong') };
}
/** Mũ, giáp vai, khăn quàng, áo choàng. Trả về áo choàng để cho bay nhẹ. */
function phuKien(n: NguoiThat, v: { mu?: Mu; mau?: string; giap?: boolean; vien?: string; khan?: string; choang?: string }) {
  if (v.mu && v.mu !== 'bui') doiMu(n, v.mu, v.mau); const c = n.moc(), H = n.H, them = (g: BufferGeometry, mau: string) => { const o = new Mesh(g, n.chat({ color: mau, side: DoubleSide })); n.nho(g); o.castShadow = true; o.frustumCulled = false; return o; };
  if (v.giap) for (const s of [-1, 1]) { const o = them(new SphereGeometry(1, 12, 7, 0, PI * 2, 0, PI * 0.55), v.vien ?? M.VANG); o.scale.set(H * 0.062, H * 0.05, H * 0.062); o.position.set(s * (c.vaiX + H * 0.012), c.vai + H * 0.012, 0); o.rotation.z = -s * 0.5; n.deo(s > 0 ? 'bapT' : 'bapP', o); }
  if (v.khan) { const o = them(new TorusGeometry(1, 0.34, 8, 20), v.khan); o.scale.set(H * 0.046, H * 0.05, H * 0.05); o.rotation.x = PI / 2 - 0.25; o.position.set(0, c.co - H * 0.012, c.dauZ - H * 0.002); n.deo('co', o); for (const s of [-1, 1]) { const t = them(new SphereGeometry(1, 8, 8), v.khan); t.scale.set(H * 0.02, H * 0.075, H * 0.008); t.rotation.z = s * 0.2; t.position.set(s * H * 0.022, c.vai - H * 0.06, c.dauZ + H * 0.075); n.deo('nguc', t); } }
  if (v.choang) { const nu = 10, nv = 8, P: number[] = [], I: number[] = [], h = c.vai + H * 0.018, d = h - c.goi * 0.62; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j / nv, a = (i / nu - 0.5) * (2.5 - k * 0.35), r = c.vaiX * (1.02 + k * 0.62) + sin(i * 2.3) * 0.008 * k * H * 2; P.push(sin(a) * r, h - k * d - abs(sin(a)) ** 3 * H * 0.018 * (1 - k), -cos(a) * r * (0.62 + k * 0.2) + c.dauZ * 0.5); if (i < nu && j < nv) { const q = j * (nu + 1) + i; I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const o = them(g, v.choang), nh = new Group(); nh.add(o); o.position.y = -h; nh.position.y = h; n.deo('nguc', nh); return nh; }
  return null;
}
/** Món đang cầm: nặn quanh lòng bàn tay, đặt vào nhóm bám theo tay. */
function monCam(cam: Cam, y: number, mau?: string) { const c = new Clay(); M.hold(c, cam, 0, y, 0, mau); const m = c.mesh(); m.position.y = -y; if (CAO_TAY.has(cam)) m.scale.set(cam === 'co' ? 0.9 : 0.62, 1, cam === 'co' ? 0.9 : 0.62); m.traverse((x) => { if (x instanceof Mesh) x.frustumCulled = false; }); return m; }

/** Trên sân khấu nhân vật nhỏ, nét vui phải rõ hơn một chút mới thấy. */
const MAT_CHUYEN: Partial<Record<Net, typeof VE_MAT[string]>> = { vui: VE_MAT.vui2, cuoi: VE_MAT.cuoi2 };
const TAM = new Vector3(), TAM2 = new Vector3();
export function nguoiChuyen(id: string, v0: Vai, net: Net, dang: string[]): DienVien | null {
  const v = toc2(v0);
  const ve = veCua(v, dang); if (!sanSang(ve)) return null; ve.lod = nacVe() >= 2 || mayYeu() ? 1 : 0;
  const n = new NguoiThat(ve), H = n.H, root = new Group(), choang = phuKien(n, v), nam = dang.includes('nam'), chay = dang.includes('chay'), chan = dang.find((d) => NGOI.includes(d)), tay0 = dang.find((d) => CU_CHI[d] && !NGOI.includes(d) && d !== 'dung'), camTen = v.cam ? (HAI_TAY.has(v.cam) ? 'bung' : CAO_TAY.has(v.cam) ? 'cam-cao' : 'cam1') : undefined, tay = tay0 ?? camTen, ten = chan ?? tay ?? 'dung', pha = Math.random() * 9;
  root.add(n.root); const cam = new Group(), ban = new Group(), nhomDau = new Group(); root.add(cam, ban); if (v.cam) cam.add(monCam(v.cam, 0.62 * H, v.mau));
  { const m = n.so_(), g = new Group(); g.position.set(0, m.y - m.r, m.z); n.deo('dau', g); g.add(nhomDau); const s = 1 / n.root.scale.x; void s; nhomDau.position.y = -0.185 * (m.r / 0.2); nhomDau.scale.setScalar(m.r / 0.2); }
  if (nam) { n.root.parent!.remove(n.root); const g = new Group(); g.rotation.set(-0.95, 0, PI / 2); g.position.set(0.45 * H, 0.1 * H, 0); g.add(n.root); root.add(g); }
  let theoLoi = false, nhin: Vector3 | null = null, gat = 3 + Math.random() * 5, liecT = 0; const diem = new Vector3();
  const o: DienVien = {
    root, id, ten: v.ten, net, noi: false, be: nam ? 0.6 : 0.33, cao: H * 1.02, dau: new Vector3(), nhomDau, tay: { g: ban, p: [0, 0, 0] },
    nhin(p) { nhin = p; }, doc(chu, giay, song) { theoLoi = true; n.doc(chu, giay, song); }, don() { n.don(); },
    tick(t, dt) {
      if (theoLoi && !o.noi) { theoLoi = false; n.im(); } const noi = theoLoi ? n.dangNoi : o.noi, q = t + pha; if (chay) { buocDi(n.dich, q * 1.35, 3.1, H * 1.6); n.ghim = 0; n.bam = 1; thaTayTu(n); } else datDang(n, ten, q, noi && !nam, tay);
      n.mat = MAT_CHUYEN[o.net] ?? VE_MAT[o.net] ?? {}; n.noi = noi && !theoLoi; n.nhanh = 8;
      // Người nghe thỉnh thoảng gật đầu; ai cũng có lúc liếc đi chỗ khác rồi nhìn lại
      gat -= dt; if (gat < 0) gat = 2.5 + Math.random() * 6; if (!noi && !nam && nhin && gat < 0.7) n.dich[DAU] += sin((gat / 0.7) * PI * 2) * 0.16; if (o.net === 'cuoi' && !chay) n.dich[LUNG] += sin(q * 15) * 0.012 * max(0, sin(q * 1.3)); if (o.net === 'buon' || o.net === 'khoc') { n.dich[DAU] += 0.22; n.dich[LUNG] += 0.07; } if (o.net === 'gian' && o.noi) n.dich[LUNG] += 0.05;
      liecT += dt; n.nhinToi = nam || chay || tay0 === 'viet' || tay0 === 'mat' || o.net === 'ngu' ? null : nhin && sin(q * 0.7) > -0.86 ? diem.copy(nhin) : null;
      n.nhip(dt); if (choang) choang.rotation.x = 0.03 + sin(q * 1.6) * 0.025 + (chay ? 0.4 + sin(q * 9) * 0.08 : 0); root.updateMatrixWorld(true);
      n.long('T', TAM); if (v.cam && HAI_TAY.has(v.cam)) { n.long('P', TAM2); TAM.add(TAM2).multiplyScalar(0.5); } root.worldToLocal(TAM); cam.position.copy(TAM); cam.rotation.y = n.nay[LUNG + 1]; n.long('T', TAM); ban.position.copy(root.worldToLocal(TAM));
      n.t.x.dau.getWorldPosition(o.dau); o.dau.y += (nam ? 0.2 : (n.so_1 + (v.mu ? 0.07 : 0.03))) * H * root.scale.y;
    },
  };
  o.tick(0, 0); return o;
}

// ---------- Đám đông ----------
const luu = new Map<string, Nung>(); let dem = 0;
function veWho(w: Who, i: number): Ve { const h = w.h ?? 1, be = h < 0.86, nu = w.mu === 'bui' || w.mu === 'hoa' || w.mu === 'van' || (!w.mu && !!w.dai) || (be && !w.mu && i % 3 === 1), v: Vai = { ten: '', be, nu, dai: w.dai && !be, gia: !be && !w.cam && i % 5 === 3 && w.mu !== 'giap' && w.mu !== 'coi', ao: w.ao, quan: w.quan, da: w.da, vien: w.mu === 'vua' ? M.VANG : undefined, dat: thoi < 1955, giap: w.mu === 'giap', mu: w.mu, h: be ? h / 0.74 : h * 0.98 }, ve = veCua(v, w.ngoi ? ['ghe'] : []); ve.lod = 2; ve.do.khuy = undefined; if (ve.toc === 'xoa' || ve.toc === 'bim') ve.toc = 'duoi'; if (ve.rau) ve.rau = undefined; return ve; }
/** Đám đông dùng những bộ dáng nào. */
const CAN_DAM: Can[] = [['nam', 'day'], ['nam', 'ngan'], ['nu', 'duoi'], ['ong', 'day'], ['ba', 'duoi'], ['betrai', 'ngan'], ['begai', 'bob']];
export function nungWho(c: Clay, w: Who): boolean {
  const i = w.i ?? dem++ % 6, key = JSON.stringify([w, i % 3, veWho(w, i).do, veWho(w, i).dang]); let r = luu.get(key);
  if (!r) { const ve = veWho(w, i); if (!sanSang(ve)) return false; const n = new NguoiThat(ve), H = n.H, [tl, tr] = w.tay ?? [0.12, 0.12]; phuKien(n, { mu: w.mu, mau: w.mauMu, giap: w.mu === 'giap', vien: '#8a6a3a', choang: w.choang }); datDang(n, w.ngoi ? 'ghe' : 'dung', i * 1.7);
    if (w.ngoi) { n.dich[CHAN.T + 1] = 0.35; n.dich[CHAN.P + 1] = -0.35; } else { n.cho.T.z += (i % 3) * 0.07; n.cho.P.x -= (i % 2) * 0.05; n.dich[HONG] = (i % 3 - 1) * 0.05; }
    for (const [s, a] of [['P', tl], ['T', tr]] as const) { const g = s === 'T' ? 1 : -1, z = n.voi[s]; if (a < 0.22) { z.k = 0; continue; } z.k = 1; z.p.set(g * (0.1 + 0.05 * sin(a * PI)) * H, (0.81 - cos(a * PI) * 0.31 + (w.ngoi ? -0.44 * 0.5 : 0)) * H, (sin(a * PI) * 0.3 + 0.03) * H); z.khuyu.set(0.8 * g, -0.6, -0.2); n.dich[TAY[s] + 7] = s === 'T' && w.cam ? 0.95 : a > 0.8 ? 0.5 : 0.35; }
    n.dich[DAU + 1] = (i % 3 - 1) * 0.3; n.dich[LUNG + 1] = (i % 3 - 1) * 0.1; n.mat = i % 2 ? { cuoi: 0.6 } : { cuoi: 0.2 }; const ngoai = new Group(); ngoai.add(n.root); n.nhip(0); ngoai.updateMatrixWorld(true);
    const hong = n.t.x.hong.getWorldPosition(new Vector3()).y; n.long('T', TAM); if (w.ngoi) { ngoai.position.y = 0.11 - hong; ngoai.updateMatrixWorld(true); TAM.y += ngoai.position.y; } r = nung(n, mayYeu() ? 1 : 2); if (w.cam) { const m = monCam(w.cam, TAM.y, w.mauMu), a = m.geometry.attributes, p = Float32Array.from(a.position.array); for (let k = 0; k < p.length; k += 3) { p[k] = p[k] * m.scale.x + TAM.x; p[k + 2] = p[k + 2] * m.scale.z + TAM.z; } const nop = (x: Float32Array, y: ArrayLike<number>) => { const z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); return z; }; r = { pos: nop(r.pos, p), nor: nop(r.nor, a.normal.array), col: nop(r.col, a.color.array) }; m.geometry.dispose(); }
    n.don(); luu.set(key, r); if (luu.size > 160) luu.delete(luu.keys().next().value!); }
  c.nap(r); return true;
}
/** Chuyện này cần tải những dáng người nào: các vai, cộng đám đông nếu có. */
export function canChuyen(c: Chuyen, sa: boolean): Can[] {
  datThoi(c.nam); const k = new Map<string, Can>(), them = (x: Can) => k.set(x.join(), x); for (const v of Object.values(c.vai)) if (!v.thu) { const e = veCua(v); them([e.dang, e.toc]); if (e.toc === 'duoi' && !e.dang.match(/begai|nu|ba/)) them(['nu', 'duoi']); } if (sa || c.trang.some((t) => t.dam.length)) CAN_DAM.forEach(them); return [...k.values()];
}
