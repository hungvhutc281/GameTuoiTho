// Đi khắp làng: con đường khép vòng qua một cảnh, bé cầm món vừa làm hay vừa chơi, gặp bạn thì khoe rồi rủ đi cùng.
// Bé bước được ra bãi ven đường, xoay máy nhìn quanh đủ một vòng, lại gần đám đông thì dừng xem.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, Vector3, type Object3D } from 'three';
import type { Ctx } from '../art/figures.ts';
import { phat, sfx } from '../audio.ts';
import { nacVe, mayYeu } from '../engine/loop.ts';
import { clamp, pick } from '../engine/util.ts';
import { coGiong, doc } from '../giong.ts';
import { BAN_CHAY } from '../games/duong-lang/cuoc-chay.ts';
import { CANH_9X, khucRieng, type Canh9x } from '../games/duong-lang/canh-9x.ts';
import { KHUC, type Vung } from '../games/duong-lang/canh.ts';
import { chiNguoi } from '../games/nhin-dieu.ts';
import type { KhungDuong, VeKhuc } from '../games/duong-lang/khung-duong.ts';
import { LoiBay } from '../games/duong-lang/loi-bay.ts';
import type { Dang } from '../games/duong-lang/nguoi3d.ts';
import { chuTo } from '../games/duong-lang/ve-tren.ts';
import { anhQuang, anhTrang } from '../games/duong-lang/troi-dem.ts';
import { uon } from '../games/duong-lang/vat-lieu.ts';
import type { Stage } from '../engine/shell.ts';
import { gomManh } from '../thu/gom.ts';
import { coThu } from '../thu/kho-thu.ts';
import { ThuSong, TuDo } from '../thu/song.ts';
import { hat } from '../games/tron-tim-xom/mon.ts';
import { CANH_LANG, type CanhLang, type VatNuoi } from './canh-dao.ts';
import { LuoiDat, XA_DUONG, datXa, giongBai, nenBai, tangCua, type KieuBai } from './dat.ts';
import { Kit, TAM_TAY, muot, nenDat, type Cam, type Loai, type Mon } from './do-cam.ts';
import { SU_KIEN } from './kho-su-kien.ts';
import { HoiLang, chiaNguoi, nanSuKien, type ChoSuKien, type Dien } from './su-kien.ts';

const { PI, sin, cos, abs, max, min, floor, round, hypot, random, exp, atan2 } = Math, TAU = PI * 2;
/** Các bạn trong làng: bốn bạn quen của game 9x và hai em bé. Tèo để đầu trần cho đội được mặt nạ, khăn bịt mắt. */
export const XOM_DAO: { ten: string; dang: Dang }[] = [
  ...BAN_CHAY.map((b) => ({ ten: b.ten, dang: { ...b.dang, mu: undefined, toc: b.dang.toc ?? ('ngan' as const) } })),
  { ten: 'Cu Tí', dang: { ao: '#3f8fd0', aoIn: '#ffd23f', quan: '#8a5a3a', toc: 'ngan', cao: 1.2 } }, { ten: 'Bống', dang: { ao: '#f2c14a', aoIn: '#e8553a', quan: '#7a4a8a', nu: true, toc: 'duoi', cao: 1.17 } },
];
const HOI = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'];
const GOI = ['Ơ, cái gì đẹp thế? Cho tớ xem với!', 'Bạn ơi, khoe tớ xem nào!', 'Cho tớ chơi cùng với nhé!', 'Tiếng gì hay thế nhỉ?', 'Đi đâu mà vui thế?'], THEO = ['Hay quá! Cho tớ đi cùng với!', 'Đi, cả bọn cùng đi cho vui!', 'Tuyệt! Tớ theo bạn khắp làng!', 'Thích quá! Làm lại lần nữa đi!', 'Tớ cũng muốn có một cái!'];
/** Mỗi bạn đi cùng đứng chỗ nào: lệch ngang, lùi sau (âm là lên trước). */
const HANG: [number, number][] = [[1.25, -0.5], [-1.25, -0.35], [1.55, -1.75], [-1.55, -1.65], [0.1, -2.7]];
/** Lúc máy vòng ra trước mặt: cả bọn đứng nửa vòng sau lưng bé. */
const SAU: [number, number][] = [[-1.05, 0.55], [1.05, 0.55], [-1.75, 1.25], [1.75, 1.25], [0.15, 1.45]];
/** Lúc dừng xem: cả bọn dàn hai bên bé, không ai che mất đám đông. */
const DUNG_XEM: [number, number][] = [[0.95, 0.12], [-0.95, 0.12], [1.8, 0.42], [-1.8, 0.42], [0.5, 0.95]], DANG_XEM = ['ngoi', 'chum', 'ngoi', 'ngoi', 'chum'];
/** Nắm tay nhau: bạn thứ mấy đứng cách bé bao xa về bên phải. */
export const LECH_TAY = [1, -1, 2, -2, 3].map((k) => k * TAM_TAY);
/** Góc ngẩng của máy: thấp nhất thì nhìn lên trời, cao nhất thì nhìn từ trên xuống. */
const NGANG = 0.296, THAP = -0.14, CAO = 1.05;
const KIEU_BAI: Record<string, KieuBai> = { 'dong-que': 'lang', 'ruoc-den': 'hoi', 'trang-sao': 'dem', 'canh-dong': 'dong' };
/** Lưới đất của từng khúc đã nặn, đi theo khung đường vì đổi cảnh vẫn dùng lại khúc cũ. */
const luoiCua = new WeakMap<KhungDuong, Map<string, LuoiDat>>();

/** Mặt trời với quầng nắng. */
const anhNang = (mau: string) => { const el = document.createElement('canvas'); el.width = el.height = 256; const g = el.getContext('2d')!, q = g.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, mau); q.addColorStop(0.3, `${mau}90`); q.addColorStop(1, `${mau}00`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fffbe2'; g.beginPath(); g.arc(128, 128, 31, 0, TAU); g.fill(); return new CanvasTexture(el); };
/** Khúc thứ mấy của vòng làng: khúc riêng của cảnh 9x hay khúc quen của một vùng. */
const canh9x = (k: string): [Canh9x, number] | null => { const m = /^@([a-z]+)(\d)$/.exec(k), o = m && CANH_9X.find((x) => x.id === m[1]); return o ? [o, Number(m![2])] : null; };

export interface Ban { c: Cam; s: number; ben: number; theo: boolean; /** Vừa xem khoe, đang reo rồi mới chạy lại. */ reo: number; chao: number; mon: Mon | null; vui: number; /** Tách khỏi đoàn, tới chỗ riêng này. */ toi?: [number, number] | null; /** Mỏi chân: chỉ đi được nhanh chừng này. */ cham?: number; /** Dáng lúc đứng chờ hay đứng ở chỗ riêng. */ dangCho?: string; /** Câu chào riêng lúc bé tới gần. */ chaoRieng?: string }
interface Con { v: VatNuoi; n: ThuSong; td: TuDo; so: number; o: number }

export class Dao {
  readonly K: KhungDuong; readonly kit: Kit; readonly canh: CanhLang; readonly loai: Loai; readonly be: Cam; private mon: Mon; readonly loi: LoiBay; readonly ban: Ban[] = [];
  /** Đang ở mét thứ mấy của vòng làng, số âm cũng được. */ s = 10; readonly dai: number; /** Các khúc của vòng: tên khúc quen, hoặc dấu # và số thứ tự của bãi sự kiện. */ readonly vong: string[] = []; private goc: number[] = []; readonly hoi: HoiLang; private luoi: Map<string, LuoiDat>;
  /** Bé đang tự xoay máy. */ tuDo = false; /** Ngón tay đang kéo xoay. */ dangXoay = false; /** Giữ phím xoay: -1 là quay trái, 1 là quay phải. */ xoayPhim = 0; private aT = 0; private e = NGANG; private eT = NGANG; private aDi = 0; private phi = 0; private lauXoay = 9; private thangT = 0; private gan_ = 9; private tru = new Vector3(); private truT = 0; private nhipB = 0; private dauBe = new Vector3(); private nang: Mesh | null = null;
  /** Đang dừng xem cùng cả bọn ở sự kiện nào. */ xemGi: { d: Dien; x: number; z: number; dang: string; toi: boolean; t: number; cho: boolean; cx: number; cz: number } | null = null; khiXem: (d: Dien | null) => void = () => {};
  private vx = 0; private vz = 0; private yen = 0; private di = 0; private nhanhDan = 0; private a = 0; private aDich = 0; private ngo = 0; private bamT = 9; private hs: number; private vet: [number, number][] = []; private buoc = 0; private khucCu = 1e9;
  private quang: Mesh[] = []; private domdom: Points | null = null; private trang: Mesh | null = null; private sao: Points[] = []; private bang: Mesh | null = null; private bangT = 4; private lui = 0; /** Máy đang ở trước mặt bé; đông bạn thì lùi thêm cho đủ người. */ private mat = false; private dong = 1; private dieu: Object3D[] = []; private con: Con[] = []; private bo: Object3D[] = []; private bay: { chu: string; mau: string; t: number }[] = []; private t = 0; private du = false; private treBan: { b: Ban; t: number }[] = [];
  /** Trò Đi bộ quanh làng tự quyết lúc nào thì bạn đi cùng. */ khiRu: ((b: Ban) => boolean) | null = null; /** Đi nhanh nhất chừng này. */ vMax = 9; /** Cả bọn dàn hàng ngang nắm tay nhau. */ hangTay = false; /** Đứng quay mặt về máy chụp chung. */ chup = false; /** Đang ngồi quây lại nghỉ chân ở đâu. */ nghi: { x: number; z: number; cho: boolean } | null = null;
  /** Báo ra ngoài: bạn đi cùng đổi số, câu của món. */
  khiBan: (n: number) => void = () => {}; khiLoi: (chu: string) => void = () => {}; khiDu: () => void = () => {};
  constructor(K: KhungDuong, canh: CanhLang, loai: Loai, minh: number, ten: string) {
    this.K = K; this.canh = canh; this.loai = loai; this.hs = (loai.goc ?? 0.3) < 0 ? -1 : 1; let lu = luoiCua.get(K); if (!lu) luoiCua.set(K, (lu = new Map())); this.luoi = lu;
    const ds = SU_KIEN[canh.id] ?? [], bai: number[] = [], nb = Math.ceil(ds.length / 2), n0 = canh.vong.length; for (let i = 0; i < n0; i++) { this.goc.push(this.vong.length); this.vong.push(canh.vong[i]); while (bai.length < round(((i + 1) * nb) / n0)) { bai.push(this.vong.length); this.vong.push(`#${bai.length - 1}`); } } this.dai = this.vong.length * KHUC;
    this.hoi = new HoiLang(K, ds.map((e, i): ChoSuKien => ({ e, khuc: bai[i >> 1], j: (i % 2) as 0 | 1 })), this.dai, KHUC); this.hoi.noi = (ng, chu) => { const ai = ng ?? (this.kit.doan.length ? pick(this.kit.doan) : this.be).ng; this.loi.noi(ai, chu, 2.6); };
    K.doiTroi(canh.troi, true); K.xoay = { a: 0 }; K.bienKhuc = 98; if (canh.am) K.anhLua(canh.am); K.datNguon((i) => this.khuc(i)); this.xep();
    const kit = (this.kit = new Kit(K)), nguoi = (i: number): Cam => ({ ng: K.nguoi(XOM_DAO[i].dang), chinh: false, so: i, ten: XOM_DAO[i].ten, x: 0, y: 0, z: 0, h: PI, v: 0, P: new Vector3(), T: new Vector3(), di: 0 });
    const be = (this.be = nguoi(minh)); be.chinh = true; be.ten = ten; be.so = 0; be.z = -this.s; kit.be = be; K.nhanVat = be.ng; this.loi = new LoiBay(be.ng, () => false);
    const so = loai.soBan ?? max(loai.ban ?? 0, mayYeu() ? 3 : 5), khac = XOM_DAO.map((_, i) => i).filter((i) => i !== minh).slice(0, so);
    khac.forEach((i, k) => { const c = nguoi(i); c.so = k + 1; this.ban.push({ c, s: 26 + (this.dai * k) / so, ben: k % 2 ? 1 : -1, theo: false, reo: 0, chao: k * 0.4, mon: null, vui: 0 }); });
    kit.noi = (ai, chu) => { this.loi.noi(ai.ng, chu, 2.2); }; kit.chu = (s, mau = '#fffdf6') => { this.bay = this.bay.slice(-1); for (const f of this.bay) f.t = max(f.t, 1.16); this.bay.push({ chu: s, mau, t: 0 }); }; kit.hoang = () => this.hoang(); kit.ngo = (g) => { this.ngo = max(this.ngo, g); }; kit.choBuoc = (x, y, z, xa) => this.choBuoc(x, y, z, xa);
    this.tao = loai.tao(kit); this.mon = this.tao(be); for (let i = 0; i < (loai.ban ?? 0); i++) this.nhap(this.ban[i], true); this.vet = [[be.x, be.z]];
    for (const v0 of canh.thu) if (coThu(v0.ten)) { const v = { ...v0, s: this.goc[floor(v0.s / KHUC)] * KHUC + (v0.s % KHUC) }; const n = new ThuSong(v.ten, { cao: v.cao, boc: uon, nhe: mayYeu() || nacVe() > 1 }).coBong(uon); gomManh(n.b); K.scene.add(n.root); this.con.push({ v, n, td: new TuDo(n, { r: v.r, viec: v.viec, di: v.di }), so: 0, o: 1e9 }); }
    if (canh.troi === 3) this.treoTrang(); else this.treoNang(); if (canh.dieu) this.thaDieu(); this.a = this.aDich = loai.goc ?? 0.3; this.dat(0, true);
  }
  private tao: (c: Cam) => Mon;
  get soTheo() { return this.ban.filter((b) => b.theo).length; }
  /** Xếp hàng nặn những khúc sắp thấy, cất khúc đã xa. */
  private xep() { const i = floor(this.s / KHUC); if (i === this.khucCu) return; this.khucCu = i; this.K.sapXay(i - 3, i + 4, true); }
  private oVong(i: number) { const n = this.vong.length; return this.vong[((i % n) + n) % n]; }
  /** Tên và cách nặn khúc thứ `i`: khúc gốc, rồi soi xem chỗ nào bước vào được, rồi trải đồng ruộng xa hai bên. */
  private khuc(i: number): [string, VeKhuc] {
    const { K, canh, luoi } = this, k = this.oVong(i); let ten: string, ve: VeKhuc;
    if (k[0] === '#') { const b = Number(k.slice(1)), ds = SU_KIEN[canh.id], e = [ds[b * 2], ds[b * 2 + 1]], song = chiaNguoi(e); ten = `bai-${canh.id}-${b}`; ve = function* (c) { const r = giongBai(CANH_LANG.indexOf(canh), b); yield* nenBai(c, r, KIEU_BAI[canh.id], b, [!!e[0], !!e[1]]); for (const j of [0, 1] as const) if (e[j]) { nanSuKien(c, e[j], j, r, song[j]); yield; } }; }
    else { const r = canh9x(k); if (r) [ten, ve] = khucRieng(r[0], r[1]); else { const m = /^([a-z]+)(\d)$/.exec(k)!; [ten, ve] = K.khucVung(m[1] as Vung, Number(m[2])); } }
    return [ten, function* (c) { const g = ve(c); if (g) yield* g; yield; const L = new LuoiDat(-13, -KHUC, 26, KHUC); yield* L.soi(c); luoi.set(ten, L); datXa(c, hat(911 + ten.length * 77 + ten.charCodeAt(ten.length - 1) * 13 + ten.charCodeAt(1)), L.mep); }];
  }
  private o(x: number, z: number): [LuoiDat, number] | null { const i = floor(-z / KHUC), L = this.luoi.get(this.khuc(i)[0]); if (!L) return null; const o = L.o(x, z + i * KHUC); return o < 0 ? null : [L, o]; }
  /** Vật cao quá đầu người ở gần (x, z), soi trên lưới rồi tìm đúng điểm gần nhất trên mặt vật. Người, trâu, ruộng ngô thấp hơn nên không tính. */
  private choBuoc(x: number, y: number, z: number, xa: number): Vector3 | null {
    let g: Vector3 | null = null, d = xa; for (let i = floor(-(z + xa) / KHUC); i <= floor(-(z - xa) / KHUC); i++) {
      const p = this.K.matKhuc(i), dz = -i * KHUC; if (!p) continue; for (let k = 0; k < p.length; k += 9) {
        const a = p[k + 1] - y, b = p[k + 4] - y, c = p[k + 7] - y; if ((a > 0 && b > 0 && c > 0) || (a <= 0 && b <= 0 && c <= 0) || abs(p[k] - x) > xa + 3 || abs(p[k + 2] + dz - z) > xa + 3) continue;
        const q: number[] = []; for (const [m, n, u, v] of [[k, k + 3, a, b], [k + 3, k + 6, b, c], [k + 6, k, c, a]]) if (u > 0 !== v > 0) { const f = u / (u - v); q.push(p[m] + (p[n] - p[m]) * f, p[m + 2] + (p[n + 2] - p[m + 2]) * f + dz); } if (q.length < 4) continue; // mặt này cắt ngang tầm tay thành một đoạn thẳng
        const ex = q[2] - q[0], ez = q[3] - q[1], f = clamp(((x - q[0]) * ex + (z - q[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), px = q[0] + ex * f, pz = q[1] + ez * f, l = hypot(px - x, pz - z); if (l >= d) continue;
        const o = this.o(px + ((px - x) / (l || 1)) * 0.05, pz + ((pz - z) / (l || 1)) * 0.05); if (!o || (o[0].tang[o[1]] & 31) !== 31) continue; d = l; g = new Vector3(px, y, pz);
      }
    } return g;
  }
  /** Bước chân tới chỗ này được không: mặt đường thì luôn được, ra ngoài thì tránh tường, cây, ao, người. */
  duoc(x: number, z: number) { if (abs(x) <= 2.5) return true; if (abs(x) > XA_DUONG) return false; const q = this.o(x, z); return !!q && q[0].nen[q[1]] === 1 && !(q[0].tang[q[1]] & 7) && !this.hoi.vuong(x, z); }
  /** Bước từ chỗ này thêm một đoạn, vướng thì trượt dọc theo vật chắn. */
  private truot(x: number, z: number, dx: number, dz: number): [number, number] {
    if (!dx && !dz) return [x, z]; if (this.duoc(x + dx, z + dz)) return [x + dx, z + dz]; if (!this.duoc(x, z)) return abs(x + dx) <= abs(x) + 0.001 ? [x + dx, z + dz] : [x, z + dz]; // lỡ đứng trong chỗ vướng thì chỉ được đi về phía đường
    for (const g of [0.5, -0.5, 1, -1, 1.45, -1.45]) { const k = cos(g), s = sin(g), a = (dx * k - dz * s) * k, b = (dx * s + dz * k) * k; if (this.duoc(x + a, z + b)) return [x + a, z + b]; } return [x, z];
  }
  /** Máy lùi được bao xa tính từ người, trước khi chạm tường hay tán cây. */
  private lui_(px: number, py: number, pz: number, ux: number, uy: number, uz: number, D: number) { let cham = 0; for (let d = 0.7; d < D + 0.3; d += 0.3) { const x = px + ux * d, y = py + uy * d, z = pz + uz * d, q = y < 5.6 && abs(x) < 12.9 ? this.o(x, z) : null; if (q && q[0].tang[q[1]] & (1 << tangCua(y))) { if (++cham > 1) return max(1.35, d - 0.75); } else cham = 0; } return D; }
  /** Bạn nhập đoàn. `ngay`: có sẵn từ đầu, đứng luôn vào chỗ. */
  private nhap(b: Ban, ngay = false) { if (b.theo) return; b.theo = true; const { be, kit } = this, i = kit.doan.length; kit.doan.push(b.c); if (this.loai.chung) b.mon = this.tao(b.c); if (ngay) { const [x, z] = this.choDung(i); b.c.x = x; b.c.z = z; b.c.h = be.h; } this.khiBan(this.soTheo); if (!ngay && this.soTheo === this.ban.length && !this.du) { this.du = true; setTimeout(() => { if (this.het) return; sfx.home(); sfx.reo(); kit.nhun = 2.4; if (!this.khiRu) kit.chu('Đủ cả xóm rồi!', '#ffd23f'); for (const p of [be, ...kit.doan]) kit.giay(new Vector3(p.x, 1.5, p.z), HOI, 16); this.khiDu(); }, 1500); } }
  private het = false;
  private choDung(i: number): [number, number] {
    const { be, loai } = this; if (this.nghi) { const n = this.kit.doan.length + 1, g = atan2(be.x - this.nghi.x, be.z - this.nghi.z) + ((i + 1) / n) * TAU, r = max(0.82, 0.31 * n); for (const f of [1, 0.8]) { const x = this.nghi.x + sin(g) * r * f, z = this.nghi.z + cos(g) * r * f; if (this.duoc(x, z)) return [x, z]; } return [this.nghi.x + sin(g) * 0.7, this.nghi.z + cos(g) * 0.7]; }
    if (this.chup) { const [x, d] = SAU[i % 5], k = cos(this.a), s = sin(this.a); for (const f of [1, 0.7]) { const px = be.x + (x * k - d * s) * f, pz = be.z - (x * s + d * k) * f; if (this.duoc(px, pz)) return [px, pz]; } return [be.x + x * 0.6 * k, be.z - x * 0.6 * s]; }
    if (this.hangTay && !this.xemGi) { const x = LECH_TAY[i % 5], k = cos(this.phi), s = sin(this.phi); return [be.x + x * k, be.z - x * s]; } if (loai.duoi) { const xa = loai.duoi * (i + 1); let d = 0, q = this.vet[this.vet.length - 1] ?? [be.x, be.z]; for (let k = this.vet.length - 1; k > 0; k--) { const a = this.vet[k], b = this.vet[k - 1], l = hypot(a[0] - b[0], a[1] - b[1]); if (d + l >= xa) { const f = (xa - d) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d += l; q = b; } return [q[0], q[1] + (xa - d)]; }
    if (this.mat && (!loai.hang || i >= (loai.lui ?? 9))) { const [x, z] = SAU[i % 5]; return [clamp(be.x + x, -2.75, 2.75), be.z + z]; }
    const h = loai.hang?.(i), xem = !h && (!!this.xemGi || (this.hoi.gan && this.yen > 0.9)); let [x, z] = h ?? (xem ? DUNG_XEM : HANG)[i % 5]; if (loai.hang) return [abs(be.x) > 2.75 ? be.x + x : clamp(be.x + x, -2.75, 2.75), be.z + z];
    const g = xem ? this.goi : this.phi, k = cos(g), s = sin(g), ax = x * k + z * s, az = z * k - x * s; for (const f of [1, 0.72, 0.45]) { x = be.x + ax * f; z = be.z + az * f; if (abs(x) <= 2.75 || this.duoc(x, z)) return [x, z]; const q = clamp(x, -2.5, 2.5); if (abs(be.x) <= 2.75 && f === 1) return [q, z]; } return [be.x + ax * 0.3, be.z + az * 0.3];
  }
  /** Góc nhìn từ bé về phía sự kiện: 0 là nhìn dọc đường về phía trước. */
  private get goi() { const { be, xemGi: q } = this, d = q?.d ?? this.hoi.gan; return d ? atan2(be.x - (q?.cx ?? d.x), be.z - (q?.cz ?? d.z)) : this.phi; }

  /** Bấm nút trên màn hình. */
  bam() {
    const { loai } = this; if (this.nemT > 0) return; if ((loai.truc || loai.hang?.(0)[2]) && this.tuDo && cos(this.a) < 0.5) this.veSauLung(); if (loai.nem && !this.kit.khoa) { const g = this.tuDo ? this.a + PI : PI; if (abs(gan(g - this.be.h)) > 0.5) { this.nemH = g; this.nemT = 0.5; return; } } this.bamThat();
  }
  /** Đang quay mặt về phía sẽ ném: còn mấy giây, quay tới góc nào. */ private nemT = 0; private nemH = PI;
  private bamThat() {
    const { kit, be } = this, r = this.mon.kich?.(be); kit.doan.forEach((c, i) => { const b = this.ban.find((x) => x.c === c); if (b?.mon) this.treBan.push({ b, t: 0.14 * (i + 1) }); }); this.bamT = 0;
    this.cauMon(r);
    let co = false; for (const b of this.ban) if (!b.theo && !b.reo && hypot(b.c.x - be.x, b.c.z - be.z) < 6.5 && (!this.khiRu || this.khiRu(b))) { b.reo = 1.7 + (co ? 0.6 : 0); b.chao = 9; if (!co) { const chu = pick(THEO); setTimeout(() => { if (!this.het) this.loi.noi(b.c.ng, chu, 1.9); }, 900); setTimeout(() => sfx.reo(), 500); } co = true; }
  }
  /** Bạn nhận lời: reo lên một lúc rồi chạy lại nhập đoàn. */
  ru(b: Ban, giay = 1.2) { if (!b.theo && !b.reo) { b.reo = giay; b.chao = 9; sfx.reo(); } }
  /** Bé nói hoặc ông bà nói câu món vừa trả về. */
  private cauMon(r: string | void) { if (typeof r !== 'string') return; if (/^(Ông|Bé|Bà): /.test(r)) this.khiLoi(r); else this.loi.noi(this.be.ng, r, 2); if (coGiong(r)) doc(r); this.be.ng.net('cuoi', 2); }
  /** Nút phụ thứ `i`, và lúc giữ, thả nút chính. */
  get tenPhu() { return this.mon.tenPhu?.(); }
  get sangPhu() { return this.mon.sangPhu?.() ?? -1; }
  bamPhu(i: number, nhan: boolean) { if (nhan) this.bamT = 0; this.cauMon(this.mon.phu?.(i, nhan, this.be)); }
  giuNut(nhan: boolean) { this.mon.giu?.(nhan, this.be); }
  private hoang() { for (const q of this.con) if (q.n.root.visible && hypot(q.n.root.position.x - this.be.x, q.n.root.position.z - this.be.z) < 11) { if (q.so <= 0) phat(q.v.ten === 'cho' ? 'cho' : q.v.ten === 'trau' ? 'trau' : q.v.ten === 'meo' ? 'vut' : 'ga', { to: 0.5, tre: 0.15 }); q.so = 1.9; } for (const b of this.ban) if (!b.theo) b.vui = 1; }

  /** Một nhịp. `jx`, `jy` là cần điều khiển, kéo lên là tiến. */
  nhip(dt: number, jx: number, jy: number) {
    const { be, kit, K, loai } = this; this.t += dt; const tien = kit.tien, khoa = kit.khoa > 0, truc = !!loai.hang || !!loai.truc, l = min(1, hypot(jx, jy)), xg = this.xemGi, muon = l > 0.12 && !khoa && this.nemT <= 0 && !xg && !this.nghi && !this.chup; kit.buoc(dt); if (this.nghi) { if (l < 0.12) this.nghi.cho = false; else if (!this.nghi.cho && l > 0.35) this.nghi = null; } if (xg) { if (l < 0.12) xg.cho = false; else if (!xg.cho && l > 0.35) this.thoiXem(); } this.gocNhinTheo(dt, muon ? jx * l : 0);
    // Bé
    this.nhanhDan = clamp(this.nhanhDan + (l > 0.9 && muon ? dt * 0.9 : -dt * 2), 0, 1); const v0 = muon ? min(this.vMax, l * 2.5 + this.nhanhDan * 1.5) * (kit.nhanh > 0 ? 1.45 : 1) : 0, k = 1 - exp(-dt * (muon ? 7 : 9)); const aD = this.trenDieu ? this.aTren : this.aDi, ca = cos(aD), sa = sin(aD); let tx = muon ? ((jx * ca + jy * sa) / l) * v0 : 0, tz = muon ? ((jy * ca - jx * sa) / l) * v0 : 0; if (tien > 0) { tz = min(tz, -tien); tx *= 0.4; }
    this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; if (tien > 0) this.vz = -tien; const x0 = be.x, z0 = be.z; if (xg) this.toiCho(dt); else if (kit.le < 2.3 || (tien > 0 && abs(x0) <= kit.le + 0.05)) { be.x = clamp(be.x + this.vx * dt, -kit.le, kit.le); if (abs(x0) > kit.le) be.x = x0 + (be.x - x0) * min(1, dt * 3); else if (abs(be.x) > kit.le - 0.001 && this.vx * be.x > 0) this.vx = 0; be.z += this.vz * dt; } else { const [x, z] = this.truot(x0, z0, this.vx * dt, this.vz * dt); be.x = x; be.z = z; if (dt > 0) { this.vx = (x - x0) / dt; this.vz = (z - z0) / dt; } } const dx = be.x - x0, dz = be.z - z0, buoc = hypot(dx, dz); be.v = dt > 0 ? be.v + (buoc / dt - be.v) * min(1, dt * 14) : 0; if (be.v < 0.05) be.v = 0; be.di += buoc; this.di += buoc; this.s = -be.z;
    const h0 = be.h, nhinVe = this.hoi.gan; if (this.nemT > 0) { this.yen = 0; this.nemT -= dt; be.h += gan(this.nemH - be.h) * min(1, dt * 12); if (this.nemT <= 0 || abs(gan(this.nemH - be.h)) < 0.2) { this.nemT = 0; this.bamThat(); } } else if (this.nghi || this.chup) { this.yen += dt; const g = this.nghi ? atan2(this.nghi.x - be.x, this.nghi.z - be.z) : this.a; be.h += gan(g - be.h) * min(1, dt * 7); } else if (xg) this.yen = xg.toi ? this.yen + dt : 0; else if (hypot(this.vx, this.vz) > 0.35) { this.yen = 0; let g = tien > 0 ? PI : atan2(this.vx, this.vz); if (this.hangTay) { const r = gan(g - this.phi - PI); g = this.phi + PI + (abs(r) < PI / 2 ? clamp(r, -0.3, 0.3) : Math.sign(r) * max(abs(r), PI - 0.3)); } be.h += gan(g - be.h) * min(1, dt * 10); } else { this.yen += dt; const g = khoa ? (truc || !this.tuDo ? PI : null) : nhinVe && this.yen > 0.5 && !truc && this.bamT > 2.6 ? atan2(nhinVe.x - be.x, nhinVe.z - be.z) : truc || (!this.tuDo && abs(be.x) < 2.75) ? PI : null; if (g !== null && (this.yen > 0.25 || khoa)) be.h += gan(g - be.h) * min(1, dt * 5); }
    be.h = h0 + clamp(be.h - h0, -dt * 13, dt * 13); /* quay người nhanh mấy cũng còn kịp thấy */ this.luiVe += ((muon ? max(0, cos(be.h - this.a)) : 0) - this.luiVe) * min(1, dt * 2);
    if (be.v > 0.6 && !xg) this.phi += gan((this.tuDo ? this.a : 0) - this.phi) * min(1, dt * 2.2); if (be.ng.that) be.ng.that.nhinToi = nhinVe && !muon ? VE.set(xg?.cx ?? nhinVe.x, 0.95, xg?.cz ?? nhinVe.z) : null;
    if (this.loai.duoi) { const c = this.vet[this.vet.length - 1]; if (!c || hypot(c[0] - be.x, c[1] - be.z) > 0.12) { this.vet.push([be.x, be.z]); if (this.vet.length > 90) this.vet.shift(); } }
    this.nhipB += buoc / (0.52 + 0.12 * be.v); if (floor(this.nhipB) !== this.buoc) { this.buoc = floor(this.nhipB); if (!this.mon.di && be.v > 0.4) this.tiengChan(); }
    this.dat(dt); this.xep(); K.xayTu(mayYeu() ? 6 : 4); this.hoi.buoc(this.t, dt, be.x, be.z, this.dauBe.set(be.x, be.ng.cao * 0.93, be.z), 1);
    // Thú, đèn, trời đất
    for (const q of this.con) this.nuoi(q, dt); this.canhVat(dt); for (const f of this.bay) f.t += dt; this.bay = this.bay.filter((f) => f.t < 1.4); this.quay(dt, muon);
  }

  /** Tiếng chân: chạy càng nhanh càng rõ, sân gạch vang hơn, bãi cỏ êm hơn; các bạn đi cùng thì nghe loáng thoáng. */
  private tiengChan() { const { be } = this, k = this.oVong(floor(this.s / KHUC)), gach = k[0] === '#' ? this.canh.id === 'ruoc-den' : /^(hoi|ngo|@tet|@trungthu)/.test(k), co = abs(be.x) > 3.1 && !gach, to = min(0.62, 0.16 + be.v * 0.115) * (co ? 0.72 : 1); phat(gach ? 'buocgach' : 'buoc', { to: gach ? to * 0.85 : to, cao: (random() - 0.5) * 2 }); if (this.kit.doan.length && random() < 0.6) phat(gach ? 'buocgach' : 'buoc', { to: to * 0.3, cao: 1 + random() * 3, tre: 0.06 + random() * 0.12, ben: random() < 0.5 ? -0.4 : 0.4 }); }
  /** Kéo ngón tay để xoay: `dx`, `dy` tính bằng điểm trên màn hình. */
  keoXoay(dx: number, dy: number, w: number) { const k = clamp(2.5 / w, 0.0034, 0.0076); if (this.trenDieu) { this.vuotA -= dx * k; this.vuotE = clamp(this.vuotE + dy * k * 0.75, -0.6, 0.9); return; } this.batTuDo(); this.aT -= dx * k; this.eT = clamp(this.eT + dy * k * 0.75, THAP, CAO); this.lauXoay = 0; }
  private batTuDo() { if (this.tuDo) return; this.tuDo = true; this.aT = this.a; this.eT = this.e = NGANG; this.thangT = 0; }
  /** Đưa máy về sau lưng, nhìn dọc đường như lúc đầu. */
  veSauLung() { if (this.xemGi) this.thoiXem(); this.nghi = null; this.aT = this.a -= TAU * round(this.a / TAU); this.tuDo = false; this.yen = 0; this.lauXoay = 9; }
  /** Góc máy mỗi khung hình: theo ngón tay, theo phím; đi chéo thì máy lượn theo; đi thẳng dọc đường một lúc thì trả về kiểu thường. */
  private gocNhinTheo(dt: number, ngang: number) {
    const { be, hoi } = this; if (this.dangXoay) this.lauXoay = 0; else this.lauXoay += dt; if (this.xoayPhim) { this.batTuDo(); this.aT += this.xoayPhim * dt * 1.9; this.lauXoay = 0; }
    const d = this.xemGi?.d ?? hoi.gan; this.gan_ = d && !ngang && be.v < 0.5 ? this.gan_ + dt : 0; const truc = !!this.loai.hang || !!this.loai.truc;
    if (d && this.gan_ > (this.xemGi ? 0.2 : 0.9) && this.lauXoay > (this.xemGi ? 2.5 : 4) && (this.xemGi || (this.bamT > 2.6 && !this.kit.khoa && !truc))) { this.batTuDo(); const g = this.goi + (gan(this.a - this.goi) < 0 ? -1 : 1) * (this.xemGi ? 0.44 + 0.2 * sin(this.xemGi.t * 0.24 - 1) /* đứng chếch một bên, lưng bé không che mất cảnh */ : 0.42); this.aT += gan(g - this.aT) * (1 - exp(-dt * 1.5)); this.eT += ((this.xemGi ? 0.36 : 0.27) - this.eT) * (1 - exp(-dt * 1.5)); this.thangT = 0; }
    if (!this.tuDo) { this.aDi += gan(0 - this.aDi) * min(1, dt * 6); return; }
    if (ngang && this.lauXoay > 0.35) this.aT -= ngang * dt * 1.05; if (this.lauXoay > 1.4 && be.v > 1) this.eT += (NGANG - this.eT) * min(1, dt * 0.8);
    const k = 1 - exp(-dt * (this.lauXoay < 0.3 ? 18 : 8)); this.a += (this.aT - this.a) * k; this.e += (this.eT - this.e) * k; this.aDi += gan(this.a - this.aDi) * min(1, dt * 14);
    this.thangT = be.v > 1.2 && abs(be.x) < 2.4 && this.lauXoay > 2 && abs(gan(this.a - (this.loai.goc ?? 0.3))) < 0.42 && abs(ngang) < 0.35 ? this.thangT + dt : 0; if (this.thangT > 1.6) this.veSauLung();
  }
  /** Một chỗ ở hướng nào so với hướng máy đang nhìn: 0 là ngay trước mặt, dương là chếch sang phải. */
  huongToi(x: number, z: number) { const dx = x - this.be.x, dz = z - this.be.z, k = cos(this.a), s = sin(this.a); return atan2(dx * k - dz * s, -(dx * s + dz * k)); }
  /** Quây lại ngồi nghỉ ngay chỗ đang đứng. */
  ngoiXuong() { if (this.nghi || this.xemGi) return; const { be } = this; this.hangTay = false; this.vx = this.vz = 0; const n = this.kit.doan.length + 1, r = max(0.82, 0.31 * n); this.nghi = { x: be.x + sin(be.h) * r, z: be.z + cos(be.h) * r, cho: true }; if (!this.duoc(this.nghi.x, this.nghi.z)) this.nghi = { x: be.x * 0.6, z: be.z - 0.6, cho: true }; }
  /** Rủ cả bọn dừng lại xem: bé tự bước tới chỗ ngồi xem. */
  batDauXem() {
    const d = this.hoi.gan; if (!d || this.xemGi) return null; const [x, z, dang] = d.e.xem ?? [1.7, 3.1, 'dung'], [cx, cz] = d.S.ra(d.e.tam?.[0] ?? 0, d.e.tam?.[2] ?? 0), truc = !!this.loai.hang || !!this.loai.truc, [px, pz] = d.S.ra(x, z); this.batTuDo(); this.lauXoay = 9; this.gan_ = 9; this.vx = this.vz = 0;
    this.xemGi = { d, x: truc ? this.be.x : px, z: truc ? this.be.z : pz, dang: truc ? '' : dang, toi: false, t: 0, cho: true, cx, cz }; d.noiT = min(d.noiT, 1.4); this.khiXem(d); return d;
  }
  thoiXem() { if (!this.xemGi) return; this.xemGi = null; this.khiXem(null); this.yen = 0; }
  private toiCho(dt: number) { const q = this.xemGi!, { be } = this, dx = q.x - be.x, dz = q.z - be.z, d = hypot(dx, dz); q.t += dt; this.vx = this.vz = 0; if (q.d.xa > 16) { this.thoiXem(); return; } if (d > 0.06 && q.t < 7) { const v = min(2.6, 0.7 + d * 2.4) * dt, k = min(1, v / d); be.x += dx * k; be.z += dz * k; if (d > 0.25) be.h += gan(atan2(dx, dz) - be.h) * min(1, dt * 9); else be.h += gan(atan2(q.cx - be.x, q.cz - be.z) - be.h) * min(1, dt * 7); } else { q.toi = true; if (q.dang) be.h += gan(atan2(q.cx - be.x, q.cz - be.z) - be.h) * min(1, dt * 7); } }

  /** Đặt mọi người vào chỗ, cử động tay chân, rồi mới đặt món theo bàn tay. */
  private dat(dt: number, dau = false) {
    const { be, kit, t } = this, L = this.dai; if (dau) kit.buoc(0);
    if (this.xemGi?.toi && this.xemGi.dang && !this.chup) this.ngoiXem(be, this.xemGi.dang, dt); else if (this.nghi) this.ngoiNghi(be, dt); else this.dang(be, this.mon, dt, this.chup ? 'reo' : 'yen'); if (kit.nhun > 0 || this.hangTay) be.ng.net('cuoi');
    this.ban.forEach((b, j) => {
      const c = b.c; b.vui = max(0, b.vui - dt); if (!b.theo) { // đứng ven đường chờ xem
        const z = -(b.s + round((this.s - b.s) / L) * L), xa = hypot(be.x - b.ben * 1.95, be.z - z), hien = xa < 34; if (!b.reo) { c.x = b.ben * 1.95; c.z = z; } c.ng.hien(hien); if (!hien) return; c.v = 0; c.h += gan(atan2(be.x - c.x, be.z - c.z) - c.h) * min(1, dt * 5);
        if (b.reo > 0) { b.reo -= dt; c.y = abs(sin(t * 8 + j)) * 0.14; this.dang(c, null, dt, 'reo'); c.ng.net('cuoi'); if (b.reo <= 0) { b.reo = 0; this.nhap(b); } return; }
        c.y = 0; if (xa < 6.5) { b.chao -= dt; if (b.chao < 0) { b.chao = 9; this.loi.noi(c.ng, b.chaoRieng ?? GOI[(j + floor(t)) % GOI.length], 2.1); } } if (b.dangCho && xa > 5) this.ngoiXem(c, b.dangCho, dt, false); else this.dang(c, null, dt, xa < 8 ? 'vay' : 'yen'); c.ng.net(xa < 8 ? 'vui' : 'binh' as 'vui'); return;
      }
      c.ng.hien(true); const i = kit.doan.indexOf(c), [tx0, tz0] = b.toi ?? this.choDung(i), sat = !b.toi && !this.xemGi && (this.hangTay || !!this.loai.hang) ? 0.22 : 0, tx = tx0 + this.vx * sat, tz = tz0 + this.vz * sat, /* đi thành hàng thì đón trước một nhịp cho khỏi tụt sau */ dx = tx - c.x, dz = tz - c.z, d = hypot(dx, dz), v = min(d * 4.5, b.toi ? 7 : be.v + 0.6 + d * 1.5, b.cham ?? 7), e = dt > 0 && d > 0.02 ? min(1, (v * dt) / d) : 0; const cx0 = c.x, cz0 = c.z; if (d > 3.2 || abs(c.x) < 2.7 && abs(tx) < 2.76) { c.x += dx * e; c.z += dz * e; } else { const [x, z] = this.truot(c.x, c.z, dx * e, dz * e); c.x = x; c.z = z; } const di = hypot(c.x - cx0, c.z - cz0), that = dt > 0 ? di / dt : 0; c.v += (that - c.v) * min(1, dt * 10); if (c.v < 0.08) c.v = 0; c.di += di;
      if ((this.nghi || this.chup || (b.toi && b.dangCho)) && c.v < 0.35) { const g = this.nghi ? atan2(this.nghi.x - c.x, this.nghi.z - c.z) : this.chup ? this.a : atan2(be.x - c.x, be.z - c.z); c.h += gan(g - c.h) * min(1, dt * 8); if (c.ng.that) c.ng.that.nhinToi = null; if (this.nghi) this.ngoiNghi(c, dt); else if (b.toi && b.dangCho) this.ngoiXem(c, b.dangCho, dt, false); else { c.y = i % 2 ? abs(sin(t * 7 + i)) * 0.1 : 0; this.dang(c, null, dt, i % 2 ? 'reo' : 'vay'); } c.ng.net(this.chup ? 'cuoi' : 'vui'); return; }
      const nguoc = !!this.loai.hang?.(i)[2] && be.v < 0.4 && c.v < 0.8, ngam = !this.loai.hang && !this.loai.truc && (this.xemGi?.toi || (this.hoi.gan && this.yen > 0.9)) ? this.xemGi?.d ?? this.hoi.gan : null, g = nguoc ? be.h + PI : c.v > 0.5 ? atan2(dx, dz) : ngam ? atan2((this.xemGi?.cx ?? ngam.x) - c.x, (this.xemGi?.cz ?? ngam.z) - c.z) : be.h; if (c.ng.that) c.ng.that.nhinToi = ngam ? VE : null; c.h += gan(g - c.h) * min(1, dt * 8); if (kit.nhun > 0 && !this.loai.tuNhun) c.y = abs(sin(t * 9 + i * 1.3)) * 0.16; else if (!b.mon) c.y = max(0, c.y - dt * 1.5);
      if (this.xemGi?.toi && this.xemGi.dang && c.v < 0.25) this.ngoiXem(c, DANG_XEM[i % 5], dt); else this.dang(c, b.mon, dt, kit.nhun > 0 && c.v < 0.5 && !b.mon ? 'reo' : 'yen'); c.ng.net(kit.nhun > 0 || this.hangTay ? 'cuoi' : 'vui');
    });
    for (const q of this.treBan) q.t -= dt; for (const q of this.treBan) if (q.t <= 0) q.b.mon?.kich?.(q.b.c); this.treBan = this.treBan.filter((q) => q.t > 0);
    const ds: [Cam, Mon | null][] = [[be, this.mon], ...this.ban.filter((b) => b.theo).map((b): [Cam, Mon | null] => [b.c, b.mon])];
    for (const [c, m] of ds) m?.tu?.(c); for (const [c] of ds) { c.ng.root.updateMatrixWorld(); const n = c.ng.that; if (n) { n.long('P', c.P); n.long('T', c.T); } else { kit.cho(c, -0.24, 0.66, 0.24, c.P); kit.cho(c, 0.24, 0.66, 0.24, c.T); } }
    for (const [c, m] of ds) m?.tick(c); kit.xong(dt);
  }
  /** Ngồi quây tròn, lúc ăn, lúc nói, lúc cười. */
  private ngoiNghi(c: Cam, dt: number) { const g = nenDat(c.x), k = (this.t * 0.09 + c.so * 0.29) % 1; c.y = 0; c.ng.dat(c.x, g, c.z, c.h, 1, 1); c.ng.cuChi(dt, this.t + c.so * 1.3, 'ngoi', k < 0.5 ? 'an' : k < 0.62 ? 'votay' : undefined); c.ng.net(k > 0.5 && k < 0.75 ? 'cuoi' : 'vui'); c.ng.bong.position.y = 0.036 + g; }
  private ngoiXem(c: Cam, dang: string, dt: number, vo = true) { const g = nenDat(c.x); c.y = 0; c.ng.dat(c.x, g, c.z, c.h, 1, 1); c.ng.cuChi(dt, this.t + c.so * 1.3, dang, dang === 'dung' || !vo ? undefined : (this.t * 0.11 + c.so * 0.37) % 1 < 0.16 ? 'votay' : undefined); c.ng.bong.position.y = 0.036 + g; }
  private dang(c: Cam, m: Mon | null, dt: number, kieu: 'yen' | 'vay' | 'reo') { const g = nenDat(c.x); c.ng.dat(c.x, c.y + g, c.z, c.h, 1, 1); c.ng.bong.position.y = 0.036 + g; if (m?.di) m.di(c); else if (c.v > 0.15) c.ng.chay(dt, c.v); else c.ng.dung(dt, this.t + c.so, kieu); }

  private nuoi(q: Con, dt: number) {
    const { v, n } = q, z = -(v.s + round((this.s - v.s) / this.dai) * this.dai), p = n.root.position; if (z !== q.o) { q.o = z; q.so = 0; q.td.ve(v.x, v.y ?? 0, z); } n.root.visible = abs(z - this.be.z) < 36; if (!n.root.visible) return;
    if (q.so > 0) { q.so -= dt; const s = v.x < 0 ? -1 : 1, g = s * 1.9; n.viec = 'chay'; n.v = 3.2; n.root.rotation.y = g; p.x = clamp(p.x + sin(g) * 3 * dt, -7, 7); p.z += cos(g) * 3 * dt; p.y = v.y ?? 0; n.tick(this.t, dt); if (q.so <= 0) q.td.ve(p.x, v.y ?? 0, p.z, g); return; }
    q.td.tick(this.t, dt);
  }
  /** Trăng, sao nhấp nháy, sao băng: đi theo bé nên đi mãi vẫn thấy ở phía trước. */
  private treoTrang() {
    const { K, canh } = this, map = anhTrang(), nen = { transparent: true, depthWrite: false, fog: false } as const; this.trang = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map, ...nen })); this.trang.scale.setScalar(canh.domdom ? 11.5 : 9);
    for (const k of [0, 1]) { const n = (canh.domdom ? 150 : 60) >> (mayYeu() ? 1 : 0), P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = (i + random()) * 2.399 + k, e = 0.2 + random() ** 1.4 * 0.95; P.set([sin(a) * cos(e) * 95, sin(e) * 95, cos(a) * cos(e) * 95], i * 3); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); this.sao.push(new Points(g, new PointsMaterial({ map: anhQuang(), color: k ? '#fff3c4' : '#dcebff', size: k ? 2.1 : 1.5, blending: AdditiveBlending, ...nen }))); }
    this.bang = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: anhQuang(), blending: AdditiveBlending, ...nen })); this.bang.scale.set(9, 0.32, 1); for (const m of [this.trang, this.bang, ...this.sao]) { m.frustumCulled = false; m.renderOrder = -4; K.scene.add(m); this.bo.push(m); }
  }
  /** Ban ngày: mặt trời đứng về phía nắng rọi tới, xoay máy sang mới thấy. */
  private treoNang() { const chieu = this.canh.troi === 1, m = (this.nang = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: anhNang(chieu ? '#ffd98a' : '#fff3c0'), transparent: true, depthWrite: false, fog: false }))); m.scale.setScalar(chieu ? 21 : 17); m.frustumCulled = false; m.renderOrder = -4; this.K.scene.add(m); this.bo.push(m); }
  private troiDem(dt: number) {
    const c = this.K.cam.position, t = this.t, { trang, bang, nang } = this; if (nang) { const o = this.canh.troi === 1 ? [62, 9, -58] : [58, 46, 44]; nang.position.set(c.x + o[0], c.y + o[1], c.z + o[2]); nang.quaternion.copy(this.K.cam.quaternion); } if (!trang || !bang) return; trang.position.set(c.x - 13, 20.5, c.z - 82); trang.quaternion.copy(this.K.cam.quaternion); this.sao.forEach((s, k) => { s.position.set(c.x, -2, c.z); (s.material as PointsMaterial).opacity = 0.72 + sin(t * (1.7 + k) + k * 2) * 0.26; });
    this.bangT -= dt; if (this.bangT < 0) this.bangT = 6 + random() * 9; const u = 1 - this.bangT / 0.9; bang.visible = u >= 0; if (bang.visible) { bang.position.set(c.x + 22 - u * 34, 38 - u * 13, c.z - 78); bang.quaternion.copy(this.K.cam.quaternion); bang.rotateZ(0.36); (bang.material as MeshBasicMaterial).opacity = sin(min(1, u) * PI) * 0.95; }
  }
  private thaDieu() { const M = ['#e5382c', '#2f6fd0', '#f6c343', '#2f9e6a']; for (let i = 0; i < 4; i++) { const m = this.K.bay((c) => { c.soft(() => { c.tri(M[i], [-0.9, 0, 0], [0, 0.8, 0], [0, -0.2, 0.12], true); c.tri(M[(i + 2) % 4], [0.9, 0, 0], [0, 0.8, 0], [0, -0.2, 0.12], true); c.tri(M[i], [-0.9, 0, 0], [0, -0.2, 0.12], [0, -0.9, 0], true); c.tri(M[(i + 2) % 4], [0.9, 0, 0], [0, -0.2, 0.12], [0, -0.9, 0], true); for (const s of [-1, 0, 1]) c.rope(M[(i + 1 + s + 4) % 4], [[s * 0.12, -0.8, 0], [s * 0.2 + 0.1, -1.6, 0], [s * 0.3 - 0.1, -2.5, 0]], 0.045, 0.02); }); }, 0, 0, 0, 0, false); m.castShadow = false; this.dieu.push(m); this.bo.push(m); } }
  private canhVat(dt: number) {
    const { K, canh, t } = this, c = this.be, s = this.s, i0 = floor(s / KHUC); let n = 0;
    const den = (x: number, y: number, z: number, rr: number, mau: string) => { let m = this.quang[n]; if (!m) { m = new Mesh(new PlaneGeometry(2, 2), uon(new MeshBasicMaterial({ map: anhQuang(), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }))); m.frustumCulled = false; m.renderOrder = 3; K.scene.add(m); this.quang.push(m); this.bo.push(m); } n++; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(rr); m.quaternion.copy(K.cam.quaternion); (m.material as MeshBasicMaterial).color.set(mau); (m.material as MeshBasicMaterial).opacity = 0.6 + sin(t * 3 + x * 5 + z) * 0.05; };
    for (let i = i0 - 3; i <= i0 + 3; i++) {
      const r = canh9x(this.oVong(i)); if (!r || !(this.trenDieu ? K.thayKhuc(i) : K.trongTam(-i * KHUC, -(i + 1) * KHUC, 14))) continue; const [o, k] = r;
      if (canh.troi === 3) for (const [q, x, y, z, rr, mau] of o.den ?? []) { if (q === k) den(x, y, -i * KHUC + z, rr, mau); }
      for (const e of o.khoi ?? []) if (e[0] === k && abs(i - i0) < 2 && random() < dt * 4) K.tron.them(e[1] + (random() - 0.5) * 0.2, e[2] + 1.5, -i * KHUC + e[3], 0.25 + random() * 0.3, 0.9 + random() * 0.4, 0, 0.26 + random() * 0.18, K.dem ? '#5a668f' : '#d8d2cc', 2.6, -0.12);
    }
    if (canh.troi === 3) for (const [x, y, z, rr, mau] of this.hoi.den()) den(x, y, z, rr, mau); for (const [x, y, z] of this.hoi.khoi()) if (random() < dt * 4) K.tron.them(x + (random() - 0.5) * 0.2, y, z, 0.25 + random() * 0.3, 0.9 + random() * 0.4, 0, 0.2 + random() * 0.16, K.dem ? '#5a668f' : '#d8d2cc', 2.6, -0.12);
    for (; n < this.quang.length; n++) this.quang[n].visible = false;
    if (canh.roi && random() < dt * canh.roi[1] * 2) K.det.them(c.x + (random() - 0.5) * 11, 3.4 + random() * 2.4, c.z - 9 + random() * 13, (random() - 0.5) * 1.4, -0.3, random() * 1.2, 0.09 + random() * 0.06, pick(canh.roi[0]), 3.4, 1.1);
    if (canh.domdom) { if (!this.domdom) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array((mayYeu() ? 26 : 60) * 3), 3)); this.domdom = new Points(g, new PointsMaterial({ map: anhQuang(), color: '#e6ff6a', size: 0.32, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); this.domdom.frustumCulled = false; K.scene.add(this.domdom); this.bo.push(this.domdom); } const p = this.domdom.geometry.getAttribute('position') as BufferAttribute; for (let i = 0; i < p.count; i++) { const h = i * 2.399, z0 = (((i * 1.7 - s) % 44) + 44) % 44; p.setXYZ(i, (i % 2 ? 1 : -1) * (1.2 + (i % 9) * 0.8) + sin(t * 0.8 + h) * 0.7, 0.7 + (i % 5) * 0.42 + sin(t * 1.3 + h * 2) * 0.3, c.z - z0 + 18 + cos(t * 0.6 + h) * 0.5); if (hypot(p.getX(i) - K.cam.position.x, p.getZ(i) - K.cam.position.z) < 3.2) p.setY(i, -9); } p.needsUpdate = true; (this.domdom.material as PointsMaterial).opacity = 0.75 + sin(t * 3) * 0.2; }
    this.troiDem(dt); this.dieu.forEach((m, i) => { m.position.set((i % 2 ? 1 : -1) * (7 + i * 2.6) + sin(t * 0.4 + i * 2) * 1.2, 9 + i * 1.1 + sin(t * 0.7 + i) * 0.5, c.z + (i === 3 ? 26 : -26 - i * 6)); m.rotation.set(0.2, i === 3 ? PI : 0, sin(t * 0.9 + i * 2) * 0.2); });
  }

  /** Máy quay: đi sau lưng, bấm nút thì tạt sang bên cho thấy món, đứng yên một lúc thì vòng ra trước mặt. */
  private quay(dt: number, muon: boolean) {
    const { be, loai, K } = this, s = this.hs, g0 = loai.goc ?? 0.3; K.xoay!.a = this.a; if (this.nghi) { this.batTuDo(); if (this.lauXoay > 1.5) { this.aT += dt * 0.13; this.eT += (0.4 - this.eT) * min(1, dt * 1.5); } } if (this.tuDo || abs(be.x) > 2.75) { this.ngo = max(0, this.ngo - dt); this.bamT += dt; this.quayTron(dt); return; } this.truT = 0; this.e = NGANG; this.a -= TAU * round((this.a - g0) / TAU); this.ngo = max(0, this.ngo - dt); this.bamT += dt; const truoc = !loai.sau && !muon && be.v < 0.6 && (this.ngo > 0 || (this.yen > 5 && this.bamT > 6 && !this.kit.khoa)), ben = !muon && (this.bamT < 2.6 || this.kit.khoa > 0) && be.v < 1.4;
    this.mat = truoc; const dong = truoc && this.soTheo > 1 ? 1.18 : 1;
    this.aDich = truoc ? s * 2.5 : ben ? s * (loai.sau ? 0.3 : max(abs(g0) + 0.35, 0.95)) : g0; this.a += (this.aDich - this.a) * (1 - exp(-dt * (truoc ? 1.7 : muon ? 3.2 : 2.2)));
    const doc = K.cam.aspect < 0.8, D = (doc ? 4.3 : 4.1 + this.ngamT * 0.9) * (loai.xa ?? 1) * (1 + this.luiVe * 0.16) * (1 + (this.lui += (this.kit.lui - this.lui) * min(1, dt * 2.5))) * (this.dong += (dong - this.dong) * min(1, dt * 2)), a = this.a, e = (1 - cos(a)) / 2, D1 = D * (1 - e * 0.16), y = 2.25 + (loai.cao ?? 0) - e * 0.75, px = clamp(be.x * 0.75 + sin(a) * D1, -2.95, 2.95), nhin = 1.0 + (loai.cao ?? 0) * 0.5 + (doc ? 0.12 : 0.3), truocMat = (-1.5 * (1 - e) * max(0, cos(a)) ** 1.5 + 0.1 * e) * (1 - this.luiVe * 1.35);
    const fov = K.gocNhin(doc ? 3.2 : 6.2, D + 1), P: [number, number, number] = [px, y, be.z + cos(a) * D1]; this.datMay(P, this.theoDieu(P, [be.x * (0.82 + e * 0.1), nhin + be.y * 0.5, be.z + truocMat], fov, dt), fov, dt, this.t < 0.1 ? 0 : 7);
  }
  /** Đang nhìn từ trên con diều: góc bé vuốt thêm quanh diều. */ private vuotA = 0; private vuotE = 0; private kieuN = 0; private cp = new Vector3(); private ct = new Vector3();
  private get trenDieu() { return !!this.mon.nhin?.N.kieu; }
  /** Hướng máy lúc ở trên diều, cùng thước đo với góc máy dưới đất. */
  private get aTren() { const q = this.mon.nhin!; return q.N.a + q.huong() - PI + this.vuotA; }
  /** Đặt máy: thường thì theo bé, có con diều đang bay thì có thể bay lên sát diều mà nhìn xuống. */
  private datMay(p: [number, number, number], t: [number, number, number], fov: number, dt: number, em: number) {
    const { K, be } = this, D = this.mon.troi, q = this.mon.nhin; if (q && (this.xemGi || this.nghi || this.chup)) q.N.xuong(); const k = q?.N.k ?? 0; K.tamNhin = null; if (!q || !D || k <= 0) { K.nhin(p, t, fov, dt, em); return; }
    if (q.N.kieu !== this.kieuN) { this.kieuN = q.N.kieu; if (q.N.kieu) { this.aGiu = q.N.a; this.vuotA = this.vuotE = 0; } } if (k > 0.5) K.tamNhin = [D.x, D.y, D.z];
    const f = q.N.may(dt, this.cp.set(...p), this.ct.set(...t), fov, D, be.ng.root.position, this.aGiu + q.huong() - PI + this.vuotA, this.vuotE, K.cam.aspect < 0.8); K.nhin([this.cp.x, this.cp.y, this.cp.z], [this.ct.x, this.ct.y, this.ct.z], f, dt, max(em, 11 * k));
  }
  /** Góc gốc của lần nhìn từ trên diều gần nhất, giữ lại để lúc bay về máy không giật. */ private aGiu = PI;
  private D_ = 4; /** Chạy về phía máy thì máy lùi ra, chừa chỗ cho món ở trước mặt bé. */ private luiVe = 0;
  /** Máy xoay tròn quanh bé; vướng tường, vướng cây thì tự tiến lại gần. */
  private quayTron(dt: number) {
    const { be, loai, K, xemGi: q } = this, doc = K.cam.aspect < 0.8, { a, e } = this; this.mat = false; if (!this.tuDo) this.a += ((loai.goc ?? 0.3) - this.a) * (1 - exp(-dt * 2.2));
    const k = 1 - exp(-dt * 2.4); this.truT += ((q ? 1 : 0) - this.truT) * k; const f = this.truT, cx = q ? q.cx : this.tru.x, cz = q ? q.cz : this.tru.z; if (q) this.tru.set(cx, 0, cz); const g = nenDat(be.x), px = be.x + (this.tru.x - be.x) * 0.36 * f, pz = be.z + (this.tru.z - be.z) * 0.36 * f, h0 = 1.05 + (loai.cao ?? 0) * 0.8 + g;
    const xa = (doc ? 4.3 : 4.1 + this.ngamT * 0.9) * (loai.xa ?? 1) * (1 + this.luiVe * 0.16) * (1 + (this.lui += (this.kit.lui - this.lui) * min(1, dt * 2.5))) * (1 + (0.16 + (q ? min(3, this.soTheo) * 0.06 : 0)) * f + max(0, e - 0.4) * 0.35), ux = sin(a) * cos(e), uy = sin(e), uz = cos(a) * cos(e), D1 = this.lui_(px, h0, pz, ux, uy, uz, xa); this.D_ += (min(D1, xa) - this.D_) * (1 - exp(-dt * (D1 < this.D_ ? 13 : 2.2))); const D = this.D_;
    const nhin = 1 + (loai.cao ?? 0) * 0.5 + (doc ? 0.12 : 0.3) - (doc ? 0.3 : 0.5) * f /* lúc xem thì nhìn thấp xuống, cảnh nhích lên trên thẻ chữ */ + g + max(0, 0.2 - e) * 6.2, truoc = (1.35 - 0.6 * f) * max(0, 1 - max(0, e - 0.5) * 1.6) * min(1, D / 4) * (1 - this.luiVe * 1.35);
    const fov = K.gocNhin(doc ? 3.2 : 6.2, (doc ? 4.3 : 4.1) * (loai.xa ?? 1) + 1), P: [number, number, number] = [px + ux * D, max(0.42 + g, h0 + uy * D), pz + uz * D]; this.datMay(P, this.theoDieu(P, [px - sin(a) * truoc, nhin + be.y * 0.5, pz - cos(a) * truoc], fov, dt), fov, dt, this.t < 0.1 ? 0 : this.lauXoay < 0.4 ? 16 : 8);
  }
  /** Con diều đang bay thì máy ngước lên cho thấy cả người lẫn diều: chân người ở mép dưới, diều ở phía trên. Xoay đi hướng khác thì thôi. */
  private theoDieu(p: [number, number, number], t: [number, number, number], fov: number, dt: number): [number, number, number] {
    const D = this.mon.troi; if (!D) return t; const { be, K } = this, dx = t[0] - p[0], dz = t[2] - p[2], dB = hypot(dx, dz) || 1, yB = atan2(dx, dz), pB = atan2(t[1] - p[1], dB), ex = D.x - p[0], ez = D.z - p[2], lech = gan(atan2(ex, ez) - yB), f = (fov * PI) / 180, hf = Math.tan(f / 2) * K.cam.aspect;
    const ranh = this.xemGi || this.nghi || this.chup ? 0 : clamp((0.95 - this.e) / 0.3, 0, 1); this.ngamT += (clamp(1.5 - abs(lech) / 0.75, 0, 1) * ranh - this.ngamT) * (1 - exp(-dt * 3)); const w = this.ngamT; if (w < 0.004) return t;
    const chan = atan2(nenDat(be.x) - p[1], hypot(be.x - p[0], be.z - p[2])), len = max(pB, min(chan + f * (K.cam.aspect < 0.8 ? 0.42 : 0.45), atan2(D.y + 0.6 - p[1], hypot(ex, ez)) - f * (K.cam.aspect < 0.8 ? 0.3 : 0.24))), yaw = yB + clamp(lech * 0.5, -hf * 0.24, hf * 0.24) * w, pitch = pB + (len - pB) * w; return [p[0] + sin(yaw) * dB, p[1] + Math.tan(pitch) * dB, p[2] + cos(yaw) * dB];
  }
  private ngamT = 0; private mui: { x: number; y: number } | null = null;
  /** Diều khuất ngoài hình thì hiện mũi tên chỉ hướng; chạm vào là máy quay về phía diều. */
  private chiDieu(c: Ctx, st: Stage) {
    this.mui = null; const D = this.mon.troi, { K } = this; if (!D || this.xemGi || this.chup) return; const n = this.mon.nhin?.N.k ?? 0; if (n > 0.1) { const p = this.be, [px, py, ok] = K.chieu(p.x, p.y + 1.6, p.z); if (n > 0.6 && ok && px > 0 && px < st.w && py > 30 && py < st.h) chiNguoi(c, this.be.ten, px, py, st.w, n, this.t); return; } const [px, py, ok] = K.chieu(D.x, D.y, D.z), { w, h } = st; if (ok && px > 6 && px < w - 6 && py > 0 && py < h) { this.khuatT = 0; return; } if ((this.khuatT += 1) < 20) return;
    const tren = ok && px > 0 && px < w && py <= 0, phai = this.huongToi(D.x, D.z) > 0, x = tren ? clamp(px, 120, w - 120) : phai ? w - 46 : w > h ? 46 : 104, y = tren ? (w > h ? 112 : 170) : h * (w > h ? 0.36 : 0.52), q = phai || tren ? 1 : -1; this.mui = { x, y }; c.save(); c.translate(x, y); c.fillStyle = 'rgba(255,253,246,.94)'; c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; if (tren) c.rotate(-PI / 2); c.beginPath(); c.moveTo(q * 40, 0); c.lineTo(q * 25, -11); c.lineTo(q * 25, 11); c.closePath(); c.fill(); c.stroke(); if (tren) c.rotate(PI / 2);
    c.rotate(sin(this.t * 2) * 0.12); c.lineWidth = 2; c.fillStyle = '#e5432c'; c.beginPath(); c.moveTo(-19, 4); c.quadraticCurveTo(-10, -11, 0, -11); c.quadraticCurveTo(10, -11, 19, 4); c.quadraticCurveTo(9, 0, 0, 6); c.quadraticCurveTo(-9, 0, -19, 4); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5, 9); c.lineTo(-5, 15); c.moveTo(5, 9); c.lineTo(5, 15); c.stroke(); c.restore();
  }
  private khuatT = 0;
  /** Ngón tay chạm trúng mũi tên chỉ diều thì xoay máy về phía diều. */
  chamMui(x: number, y: number) { const m = this.mui, D = this.mon.troi; if (!m || !D || hypot(x - m.x, y - m.y) > 40) return false; this.batTuDo(); this.aT = this.a + gan(atan2(D.x - this.be.x, D.z - this.be.z) + PI + 0.2 - this.a); this.lauXoay = 0; sfx.tap(); return true; }
  private get nguoc() { return cos(this.a) < -0.12; }
  /** Vẽ nháp một khung có đủ thú, bạn bè, đồ đang giấu, để máy dựng sẵn hết trong lúc màn hình còn che; lát nữa thứ nào hiện ra cũng không khựng. */
  veNhap() {
    const an: Object3D[] = [], { be } = this; for (const o of [...this.con.map((q) => q.n.root), ...this.ban.map((b) => b.c.ng.root), ...this.kit.moiVat, ...this.bo]) o.traverse((x) => { if (!x.visible) { an.push(x); x.visible = true; } });
    this.con.forEach((q, i) => { q.n.root.position.set(be.x - 1.5 + i * 0.6, 0, be.z - 3 - i * 0.5); q.o = 1e9; }); this.K.ve(this.s, 0); for (const x of an) x.visible = false;
  }
  ve(dt: number) { const n = this.mon.nhin?.N.k ?? 0; this.K.nhinTren(n, 0.4); this.K.uonDuong(sin(this.s * 0.011) * 0.0016 * cos(this.a) ** 2 * (1 - n), dt, -0.0011 * n); this.K.ve(this.s, dt, this.nguoc); }

  /** Lớp chữ phía trên cảnh. */
  veTren(c: Ctx, st: Stage, dt: number) {
    this.chiDieu(c, st);
    this.loi.lePhai = st.w < 560 && st.h >= 480 ? 70 : 0; this.loi.ve(c, this.K, st, dt, st.h < 480 ? 10 : st.w < 560 ? 152 : 68); const b = this.ban.find((q) => !q.theo && !q.reo && hypot(q.c.x - this.be.x, q.c.z - this.be.z) < 6.5);
    if (b) { const [x, y, ok] = this.K.chieu(b.c.x, b.c.ng.cao + 0.36 + sin(this.t * 5) * 0.05, b.c.z); if (ok && x > 10 && x < st.w - 10) { c.save(); c.translate(x, max(118, y)); c.fillStyle = '#ffd23f'; c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 13); c.lineTo(-12, -5); c.lineTo(-5, -5); c.lineTo(-5, -17); c.lineTo(5, -17); c.lineTo(5, -5); c.lineTo(12, -5); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    for (const [i, f] of this.bay.entries()) { const k = muot(min(1, f.t * 6)), co = min(40, st.w * 0.095, (st.w * 1.25) / max(8, f.chu.length)) * (0.6 + 0.4 * k); c.save(); c.globalAlpha = min(1, (1.4 - f.t) * 3); chuTo(c, f.chu, st.w / 2, st.h * (st.h < 480 ? 0.45 : 0.35) - f.t * 16 - (this.bay.length - 1 - i) * 44, co, f.mau); c.restore(); }
  }
  /** Bản đồ nhỏ: góc của bé và của từng bạn trên vòng làng, tính bằng phần của một vòng. */
  banDo() { const m = (s: number) => (((s / this.dai) % 1) + 1) % 1; return { be: m(this.s), ban: this.ban.map((b) => (b.theo ? -1 : m(b.s))), sk: this.hoi.ds.map((c) => ({ id: c.e.id, k: this.hoi.phan(c) })) }; }
  don() { this.het = true; this.kit.don(); this.hoi.don(); this.K.xoay = null; (this.nang?.material as MeshBasicMaterial | undefined)?.map?.dispose(); (this.nang?.material as MeshBasicMaterial | undefined)?.dispose(); for (const b of [this.be, ...this.ban.map((q) => q.c)]) this.K.duoi(b.ng); for (const q of this.con) { q.n.root.removeFromParent(); q.n.don(); } for (const o of this.bo) { o.removeFromParent(); o.traverse((m) => { if (m instanceof Mesh || m instanceof Points) m.geometry.dispose(); }); } this.trang && (this.trang.material as MeshBasicMaterial).map?.dispose(); for (const m of [...this.quang, this.domdom, this.trang, this.bang, ...this.sao]) if (m) (m.material as MeshBasicMaterial).dispose(); this.bo = []; this.quang = []; this.loi.xoa(); }
}
const gan = (a: number) => a - TAU * round(a / TAU), VE = new Vector3();
