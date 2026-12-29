// Đi khắp làng: con đường khép vòng qua một cảnh, bé cầm món vừa làm hay vừa chơi, gặp bạn thì khoe rồi rủ đi cùng.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, Vector3, type Object3D } from 'three';
import type { Ctx } from '../art/figures.ts';
import { phat, sfx } from '../audio.ts';
import { nacVe, mayYeu } from '../engine/loop.ts';
import { clamp, pick } from '../engine/util.ts';
import { coGiong, doc } from '../giong.ts';
import { BAN_CHAY } from '../games/duong-lang/cuoc-chay.ts';
import { CANH_9X, khucRieng, type Canh9x } from '../games/duong-lang/canh-9x.ts';
import { KHUC, type Vung } from '../games/duong-lang/canh.ts';
import type { KhungDuong } from '../games/duong-lang/khung-duong.ts';
import { LoiBay } from '../games/duong-lang/loi-bay.ts';
import type { Dang } from '../games/duong-lang/nguoi3d.ts';
import { chuTo } from '../games/duong-lang/ve-tren.ts';
import { uon } from '../games/duong-lang/vat-lieu.ts';
import type { Stage } from '../engine/shell.ts';
import { gomManh } from '../thu/gom.ts';
import { coThu } from '../thu/kho-thu.ts';
import { ThuSong, TuDo } from '../thu/song.ts';
import type { CanhLang, VatNuoi } from './canh-dao.ts';
import { Kit, muot, type Cam, type Loai, type Mon } from './do-cam.ts';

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

let quangT: CanvasTexture | null = null;
const anhQuang = () => { if (quangT) return quangT; const el = document.createElement('canvas'); el.width = el.height = 64; const g = el.getContext('2d')!, q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (quangT = new CanvasTexture(el)); };
/** Trăng rằm: mặt trăng có vệt xám như chú Cuội ngồi gốc đa, quanh trăng một quầng sáng. */
const anhTrang = () => {
  const el = document.createElement('canvas'); el.width = el.height = 256; const g = el.getContext('2d')!, q = g.createRadialGradient(128, 128, 40, 128, 128, 128); q.addColorStop(0, 'rgba(255,240,190,.75)'); q.addColorStop(0.45, 'rgba(255,232,170,.22)'); q.addColorStop(1, 'rgba(255,232,170,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  const m = g.createRadialGradient(114, 112, 8, 128, 128, 58); m.addColorStop(0, '#fffdf0'); m.addColorStop(0.75, '#ffeeb8'); m.addColorStop(1, '#f6d98a'); g.fillStyle = m; g.beginPath(); g.arc(128, 128, 56, 0, TAU); g.fill(); g.clip(); g.fillStyle = 'rgba(196,160,96,.34)'; for (const [x, y, a, b, r] of [[148, 112, 24, 15, 0.5], [156, 134, 13, 17, 0], [138, 98, 13, 9, -0.4], [110, 146, 20, 11, 0.3], [98, 118, 9, 12, 0], [130, 160, 13, 7, 0], [122, 126, 7, 9, 0.6]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); } return new CanvasTexture(el);
};
/** Khúc thứ mấy của vòng làng: khúc riêng của cảnh 9x hay khúc quen của một vùng. */
const canh9x = (k: string): [Canh9x, number] | null => { const m = /^@([a-z]+)(\d)$/.exec(k), o = m && CANH_9X.find((x) => x.id === m[1]); return o ? [o, Number(m![2])] : null; };

interface Ban { c: Cam; s: number; ben: number; theo: boolean; /** Vừa xem khoe, đang reo rồi mới chạy lại. */ reo: number; chao: number; mon: Mon | null; vui: number }
interface Con { v: VatNuoi; n: ThuSong; td: TuDo; so: number; o: number }

export class Dao {
  readonly K: KhungDuong; readonly kit: Kit; readonly canh: CanhLang; readonly loai: Loai; readonly be: Cam; private mon: Mon; readonly loi: LoiBay; readonly ban: Ban[] = [];
  /** Đang ở mét thứ mấy của vòng làng, số âm cũng được. */ s = 10; readonly dai: number;
  private vx = 0; private vz = 0; private yen = 0; private di = 0; private nhanhDan = 0; private a = 0; private aDich = 0; private ngo = 0; private bamT = 9; private hs: number; private vet: [number, number][] = []; private buoc = 0; private khucCu = 1e9;
  private quang: Mesh[] = []; private domdom: Points | null = null; private trang: Mesh | null = null; private sao: Points[] = []; private bang: Mesh | null = null; private bangT = 4; private lui = 0; /** Máy đang ở trước mặt bé; đông bạn thì lùi thêm cho đủ người. */ private mat = false; private dong = 1; private dieu: Object3D[] = []; private con: Con[] = []; private bo: Object3D[] = []; private bay: { chu: string; mau: string; t: number }[] = []; private t = 0; private du = false; private treBan: { b: Ban; t: number }[] = [];
  /** Báo ra ngoài: bạn đi cùng đổi số, câu của món. */
  khiBan: (n: number) => void = () => {}; khiLoi: (chu: string) => void = () => {}; khiDu: () => void = () => {};
  constructor(K: KhungDuong, canh: CanhLang, loai: Loai, minh: number, ten: string) {
    this.K = K; this.canh = canh; this.loai = loai; this.dai = canh.vong.length * KHUC; this.hs = (loai.goc ?? 0.3) < 0 ? -1 : 1;
    K.doiTroi(canh.troi); if (canh.am) K.anhLua(canh.am); K.datNguon((i) => { const k = canh.vong[((i % canh.vong.length) + canh.vong.length) % canh.vong.length], r = canh9x(k); if (r) return khucRieng(r[0], r[1]); const m = /^([a-z]+)(\d)$/.exec(k)!; return K.khucVung(m[1] as Vung, Number(m[2])); }); this.xep();
    const kit = (this.kit = new Kit(K)), nguoi = (i: number): Cam => ({ ng: K.nguoi(XOM_DAO[i].dang), chinh: false, so: i, ten: XOM_DAO[i].ten, x: 0, y: 0, z: 0, h: PI, v: 0, P: new Vector3(), T: new Vector3(), di: 0 });
    const be = (this.be = nguoi(minh)); be.chinh = true; be.ten = ten; be.so = 0; be.z = -this.s; kit.be = be; K.nhanVat = be.ng; this.loi = new LoiBay(be.ng, () => false);
    const so = max(loai.ban ?? 0, mayYeu() ? 3 : 5), khac = XOM_DAO.map((_, i) => i).filter((i) => i !== minh).slice(0, so);
    khac.forEach((i, k) => { const c = nguoi(i); c.so = k + 1; this.ban.push({ c, s: 26 + (this.dai * k) / so, ben: k % 2 ? 1 : -1, theo: false, reo: 0, chao: k * 0.4, mon: null, vui: 0 }); });
    kit.noi = (ai, chu) => { this.loi.noi(ai.ng, chu, 2.2); }; kit.chu = (s, mau = '#fffdf6') => { this.bay = this.bay.slice(-1); for (const f of this.bay) f.t = max(f.t, 1.16); this.bay.push({ chu: s, mau, t: 0 }); }; kit.hoang = () => this.hoang(); kit.ngo = (g) => { this.ngo = max(this.ngo, g); };
    this.tao = loai.tao(kit); this.mon = this.tao(be); for (let i = 0; i < (loai.ban ?? 0); i++) this.nhap(this.ban[i], true); this.vet = [[be.x, be.z]];
    for (const v of canh.thu) if (coThu(v.ten)) { const n = new ThuSong(v.ten, { cao: v.cao, boc: uon, nhe: mayYeu() || nacVe() > 1 }).coBong(uon); gomManh(n.b); K.scene.add(n.root); this.con.push({ v, n, td: new TuDo(n, { r: v.r, viec: v.viec, di: v.di }), so: 0, o: 1e9 }); }
    if (canh.troi === 3) this.treoTrang(); if (canh.dieu) this.thaDieu(); this.a = this.aDich = loai.goc ?? 0.3; this.dat(0, true);
  }
  private tao: (c: Cam) => Mon;
  get soTheo() { return this.ban.filter((b) => b.theo).length; }
  /** Xếp hàng nặn những khúc sắp thấy, cất khúc đã xa. */
  private xep() { const i = floor(this.s / KHUC); if (i === this.khucCu) return; this.khucCu = i; this.K.sapXay(i - 2, i + 4, true); }
  /** Bạn nhập đoàn. `ngay`: có sẵn từ đầu, đứng luôn vào chỗ. */
  private nhap(b: Ban, ngay = false) { if (b.theo) return; b.theo = true; const { be, kit } = this, i = kit.doan.length; kit.doan.push(b.c); if (this.loai.chung) b.mon = this.tao(b.c); if (ngay) { const [x, z] = this.choDung(i); b.c.x = x; b.c.z = z; b.c.h = be.h; } this.khiBan(this.soTheo); if (!ngay && this.soTheo === this.ban.length && !this.du) { this.du = true; setTimeout(() => { if (this.het) return; sfx.home(); sfx.reo(); kit.nhun = 2.4; kit.chu('Đủ cả xóm rồi!', '#ffd23f'); for (const p of [be, ...kit.doan]) kit.giay(new Vector3(p.x, 1.5, p.z), HOI, 16); this.khiDu(); }, 1500); } }
  private het = false;
  private choDung(i: number): [number, number] {
    const { be, loai } = this; if (loai.duoi) { const xa = loai.duoi * (i + 1); let d = 0, q = this.vet[this.vet.length - 1] ?? [be.x, be.z]; for (let k = this.vet.length - 1; k > 0; k--) { const a = this.vet[k], b = this.vet[k - 1], l = hypot(a[0] - b[0], a[1] - b[1]); if (d + l >= xa) { const f = (xa - d) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d += l; q = b; } return [q[0], q[1] + (xa - d)]; }
    if (this.mat && (!loai.hang || i >= (loai.lui ?? 9))) { const [x, z] = SAU[i % 5]; return [clamp(be.x + x, -2.75, 2.75), be.z + z]; }
    const [x, z] = loai.hang?.(i) ?? HANG[i % 5]; return [clamp(be.x + x, -2.75, 2.75), be.z + z];
  }

  /** Bấm nút trên màn hình. */
  bam() {
    const { kit, be } = this, r = this.mon.kich?.(be); kit.doan.forEach((c, i) => { const b = this.ban.find((x) => x.c === c); if (b?.mon) this.treBan.push({ b, t: 0.14 * (i + 1) }); }); this.bamT = 0;
    this.cauMon(r);
    let co = false; for (const b of this.ban) if (!b.theo && !b.reo && hypot(b.c.x - be.x, b.c.z - be.z) < 6.5) { b.reo = 1.7 + (co ? 0.6 : 0); b.chao = 9; if (!co) { const chu = pick(THEO); setTimeout(() => { if (!this.het) this.loi.noi(b.c.ng, chu, 1.9); }, 900); setTimeout(() => sfx.reo(), 500); } co = true; }
  }
  /** Bé nói hoặc ông bà nói câu món vừa trả về. */
  private cauMon(r: string | void) { if (typeof r !== 'string') return; if (/^(Ông|Bé|Bà): /.test(r)) this.khiLoi(r); else this.loi.noi(this.be.ng, r, 2); if (coGiong(r)) doc(r); this.be.ng.net('cuoi', 2); }
  /** Nút phụ thứ `i`, và lúc giữ, thả nút chính. */
  bamPhu(i: number, nhan: boolean) { if (nhan) this.bamT = 0; this.cauMon(this.mon.phu?.(i, nhan, this.be)); }
  giuNut(nhan: boolean) { this.mon.giu?.(nhan, this.be); }
  private hoang() { for (const q of this.con) if (q.n.root.visible && hypot(q.n.root.position.x - this.be.x, q.n.root.position.z - this.be.z) < 11) { if (q.so <= 0) phat(q.v.ten === 'cho' ? 'cho' : q.v.ten === 'trau' ? 'trau' : q.v.ten === 'meo' ? 'vut' : 'ga', { to: 0.5, tre: 0.15 }); q.so = 1.9; } for (const b of this.ban) if (!b.theo) b.vui = 1; }

  /** Một nhịp. `jx`, `jy` là cần điều khiển, kéo lên là tiến. */
  nhip(dt: number, jx: number, jy: number) {
    const { be, kit, K } = this; this.t += dt; const tien = kit.tien, khoa = kit.khoa > 0, l = min(1, hypot(jx, jy)), muon = l > 0.12 && !khoa; kit.buoc(dt);
    // Bé
    this.nhanhDan = clamp(this.nhanhDan + (l > 0.9 && muon ? dt * 0.9 : -dt * 2), 0, 1); const v0 = muon ? (l * 2.5 + this.nhanhDan * 1.5) * (kit.nhanh > 0 ? 1.45 : 1) : 0, k = 1 - exp(-dt * (muon ? 7 : 9)); let tx = muon ? (jx / l) * v0 : 0, tz = muon ? (jy / l) * v0 : 0; if (tien > 0) { tz = min(tz, -tien); tx *= 0.4; }
    this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; if (tien > 0) this.vz = -tien; const x0 = be.x, z0 = be.z; be.x = clamp(be.x + this.vx * dt, -kit.le, kit.le); if (abs(x0) > kit.le) be.x = x0 + (be.x - x0) * min(1, dt * 3); be.z += this.vz * dt; const dx = be.x - x0, dz = be.z - z0, buoc = hypot(dx, dz); be.v = dt > 0 ? be.v + (buoc / dt - be.v) * min(1, dt * 14) : 0; if (be.v < 0.05) be.v = 0; be.di += buoc; this.di += buoc; this.s = -be.z;
    if (hypot(this.vx, this.vz) > 0.35) { this.yen = 0; const g = tien > 0 ? PI : atan2(this.vx, this.vz); be.h += gan(g - be.h) * min(1, dt * 10); } else { this.yen += dt; if (this.yen > 0.25 || khoa) be.h += gan(PI - be.h) * min(1, dt * 5); }
    if (this.loai.duoi) { const c = this.vet[this.vet.length - 1]; if (!c || hypot(c[0] - be.x, c[1] - be.z) > 0.12) { this.vet.push([be.x, be.z]); if (this.vet.length > 90) this.vet.shift(); } }
    const b0 = floor(this.di / 0.82); if (b0 !== this.buoc) { this.buoc = b0; if (!this.mon.di && be.v > 0.4) phat('buoc', { to: 0.13 + be.v * 0.02 }); }
    this.dat(dt); this.xep(); K.xayTu(3);
    // Thú, đèn, trời đất
    for (const q of this.con) this.nuoi(q, dt); this.canhVat(dt); for (const f of this.bay) f.t += dt; this.bay = this.bay.filter((f) => f.t < 1.4); this.quay(dt, muon);
  }

  /** Đặt mọi người vào chỗ, cử động tay chân, rồi mới đặt món theo bàn tay. */
  private dat(dt: number, dau = false) {
    const { be, kit, t } = this, L = this.dai; if (dau) kit.buoc(0);
    this.dang(be, this.mon, dt, 'yen'); if (kit.nhun > 0) be.ng.net('cuoi');
    this.ban.forEach((b, j) => {
      const c = b.c; b.vui = max(0, b.vui - dt); if (!b.theo) { // đứng ven đường chờ xem
        const z = -(b.s + round((this.s - b.s) / L) * L), xa = hypot(be.x - b.ben * 1.95, be.z - z), hien = xa < 34; if (!b.reo) { c.x = b.ben * 1.95; c.z = z; } c.ng.hien(hien); if (!hien) return; c.v = 0; c.h += gan(atan2(be.x - c.x, be.z - c.z) - c.h) * min(1, dt * 5);
        if (b.reo > 0) { b.reo -= dt; c.y = abs(sin(t * 8 + j)) * 0.14; this.dang(c, null, dt, 'reo'); c.ng.net('cuoi'); if (b.reo <= 0) { b.reo = 0; this.nhap(b); } return; }
        c.y = 0; if (xa < 6.5) { b.chao -= dt; if (b.chao < 0) { b.chao = 9; this.loi.noi(c.ng, GOI[(j + floor(t)) % GOI.length], 2.1); } } this.dang(c, null, dt, xa < 8 ? 'vay' : 'yen'); c.ng.net(xa < 8 ? 'vui' : 'binh' as 'vui'); return;
      }
      c.ng.hien(true); const i = kit.doan.indexOf(c), [tx, tz] = this.choDung(i), dx = tx - c.x, dz = tz - c.z, d = hypot(dx, dz), v = min(d * 4.5, be.v + 0.6 + d * 1.5, 7), e = dt > 0 && d > 0.02 ? min(1, (v * dt) / d) : 0; c.x += dx * e; c.z += dz * e; const that = dt > 0 ? (d * e) / dt : 0; c.v += (that - c.v) * min(1, dt * 10); if (c.v < 0.08) c.v = 0; c.di += d * e;
      const nguoc = !!this.loai.hang?.(i)[2] && be.v < 0.4 && c.v < 0.8, g = nguoc ? be.h + PI : c.v > 0.5 ? atan2(dx, dz) : be.h; c.h += gan(g - c.h) * min(1, dt * 8); if (kit.nhun > 0 && !this.loai.tuNhun) c.y = abs(sin(t * 9 + i * 1.3)) * 0.16; else if (!b.mon) c.y = max(0, c.y - dt * 1.5);
      this.dang(c, b.mon, dt, kit.nhun > 0 && c.v < 0.5 && !b.mon ? 'reo' : 'yen'); c.ng.net(kit.nhun > 0 ? 'cuoi' : 'vui');
    });
    for (const q of this.treBan) q.t -= dt; for (const q of this.treBan) if (q.t <= 0) q.b.mon?.kich?.(q.b.c); this.treBan = this.treBan.filter((q) => q.t > 0);
    const ds: [Cam, Mon | null][] = [[be, this.mon], ...this.ban.filter((b) => b.theo).map((b): [Cam, Mon | null] => [b.c, b.mon])];
    for (const [c, m] of ds) m?.tu?.(c); for (const [c] of ds) { c.ng.root.updateMatrixWorld(); const n = c.ng.that; if (n) { n.long('P', c.P); n.long('T', c.T); } else { kit.cho(c, -0.24, 0.66, 0.24, c.P); kit.cho(c, 0.24, 0.66, 0.24, c.T); } }
    for (const [c, m] of ds) m?.tick(c); kit.xong(dt);
  }
  private dang(c: Cam, m: Mon | null, dt: number, kieu: 'yen' | 'vay' | 'reo') { c.ng.dat(c.x, c.y, c.z, c.h, 1, 1); if (m?.di) m.di(c); else if (c.v > 0.15) c.ng.chay(dt, c.v); else c.ng.dung(dt, this.t + c.so, kieu); }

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
  private troiDem(dt: number) {
    const c = this.K.cam.position, t = this.t, { trang, bang } = this; if (!trang || !bang) return; trang.position.set(c.x - 13, 20.5, c.z - 82); trang.quaternion.copy(this.K.cam.quaternion); this.sao.forEach((s, k) => { s.position.set(c.x, -2, c.z); (s.material as PointsMaterial).opacity = 0.72 + sin(t * (1.7 + k) + k * 2) * 0.26; });
    this.bangT -= dt; if (this.bangT < 0) this.bangT = 6 + random() * 9; const u = 1 - this.bangT / 0.9; bang.visible = u >= 0; if (bang.visible) { bang.position.set(c.x + 22 - u * 34, 38 - u * 13, c.z - 78); bang.quaternion.copy(this.K.cam.quaternion); bang.rotateZ(0.36); (bang.material as MeshBasicMaterial).opacity = sin(min(1, u) * PI) * 0.95; }
  }
  private thaDieu() { const M = ['#e5382c', '#2f6fd0', '#f6c343', '#2f9e6a']; for (let i = 0; i < 4; i++) { const m = this.K.bay((c) => { c.soft(() => { c.tri(M[i], [-0.9, 0, 0], [0, 0.8, 0], [0, -0.2, 0.12], true); c.tri(M[(i + 2) % 4], [0.9, 0, 0], [0, 0.8, 0], [0, -0.2, 0.12], true); c.tri(M[i], [-0.9, 0, 0], [0, -0.2, 0.12], [0, -0.9, 0], true); c.tri(M[(i + 2) % 4], [0.9, 0, 0], [0, -0.2, 0.12], [0, -0.9, 0], true); for (const s of [-1, 0, 1]) c.rope(M[(i + 1 + s + 4) % 4], [[s * 0.12, -0.8, 0], [s * 0.2 + 0.1, -1.6, 0], [s * 0.3 - 0.1, -2.5, 0]], 0.045, 0.02); }); }, 0, 0, 0, 0, false); m.castShadow = false; this.dieu.push(m); this.bo.push(m); } }
  private canhVat(dt: number) {
    const { K, canh, t } = this, c = this.be, s = this.s, i0 = floor(s / KHUC), V = canh.vong.length; let n = 0;
    for (let i = i0 - 2; i <= i0 + 3; i++) {
      const r = canh9x(canh.vong[((i % V) + V) % V]); if (!r) continue; const [o, k] = r;
      if (canh.troi === 3) for (const [q, x, y, z, rr, mau] of o.den ?? []) { if (q !== k) continue; let m = this.quang[n]; if (!m) { m = new Mesh(new PlaneGeometry(2, 2), uon(new MeshBasicMaterial({ map: anhQuang(), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }))); m.frustumCulled = false; m.renderOrder = 3; K.scene.add(m); this.quang.push(m); this.bo.push(m); } n++; m.visible = true; m.position.set(x, y, -i * KHUC + z); m.scale.setScalar(rr); m.quaternion.copy(K.cam.quaternion); (m.material as MeshBasicMaterial).color.set(mau); (m.material as MeshBasicMaterial).opacity = 0.6 + sin(t * 3 + x * 5 + z) * 0.05; }
      for (const e of o.khoi ?? []) if (e[0] === k && abs(i - i0) < 2 && random() < dt * 4) K.tron.them(e[1] + (random() - 0.5) * 0.2, e[2] + 1.5, -i * KHUC + e[3], 0.25 + random() * 0.3, 0.9 + random() * 0.4, 0, 0.26 + random() * 0.18, K.dem ? '#5a668f' : '#d8d2cc', 2.6, -0.12);
    }
    for (; n < this.quang.length; n++) this.quang[n].visible = false;
    if (canh.roi && random() < dt * canh.roi[1] * 2) K.det.them(c.x + (random() - 0.5) * 11, 3.4 + random() * 2.4, c.z - 9 + random() * 13, (random() - 0.5) * 1.4, -0.3, random() * 1.2, 0.09 + random() * 0.06, pick(canh.roi[0]), 3.4, 1.1);
    if (canh.domdom) { if (!this.domdom) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array((mayYeu() ? 26 : 60) * 3), 3)); this.domdom = new Points(g, new PointsMaterial({ map: anhQuang(), color: '#e6ff6a', size: 0.32, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); this.domdom.frustumCulled = false; K.scene.add(this.domdom); this.bo.push(this.domdom); } const p = this.domdom.geometry.getAttribute('position') as BufferAttribute; for (let i = 0; i < p.count; i++) { const h = i * 2.399, z0 = (((i * 1.7 - s) % 44) + 44) % 44; p.setXYZ(i, (i % 2 ? 1 : -1) * (1.2 + (i % 9) * 0.8) + sin(t * 0.8 + h) * 0.7, 0.7 + (i % 5) * 0.42 + sin(t * 1.3 + h * 2) * 0.3, c.z - z0 + 18 + cos(t * 0.6 + h) * 0.5); if (hypot(p.getX(i) - K.cam.position.x, p.getZ(i) - K.cam.position.z) < 3.2) p.setY(i, -9); } p.needsUpdate = true; (this.domdom.material as PointsMaterial).opacity = 0.75 + sin(t * 3) * 0.2; }
    this.troiDem(dt); this.dieu.forEach((m, i) => { m.position.set((i % 2 ? 1 : -1) * (7 + i * 2.6) + sin(t * 0.4 + i * 2) * 1.2, 9 + i * 1.1 + sin(t * 0.7 + i) * 0.5, c.z + (i === 3 ? 26 : -26 - i * 6)); m.rotation.set(0.2, i === 3 ? PI : 0, sin(t * 0.9 + i * 2) * 0.2); });
  }

  /** Máy quay: đi sau lưng, bấm nút thì tạt sang bên cho thấy món, đứng yên một lúc thì vòng ra trước mặt. */
  private quay(dt: number, muon: boolean) {
    const { be, loai, K } = this, s = this.hs, g0 = loai.goc ?? 0.3; this.ngo = max(0, this.ngo - dt); this.bamT += dt; const truoc = !loai.sau && !muon && be.v < 0.6 && (this.ngo > 0 || (this.yen > 5 && this.bamT > 6 && !this.kit.khoa)), ben = !muon && (this.bamT < 2.6 || this.kit.khoa > 0) && be.v < 1.4;
    this.mat = truoc; const dong = truoc && this.soTheo > 1 ? 1.18 : 1;
    this.aDich = truoc ? s * 2.5 : ben ? s * (loai.sau ? 0.3 : max(abs(g0) + 0.35, 0.95)) : g0; this.a += (this.aDich - this.a) * (1 - exp(-dt * (truoc ? 1.7 : muon ? 3.2 : 2.2)));
    const doc = K.cam.aspect < 0.8, D = (doc ? 4.3 : 4.1) * (loai.xa ?? 1) * (1 + (this.lui += (this.kit.lui - this.lui) * min(1, dt * 2.5))) * (this.dong += (dong - this.dong) * min(1, dt * 2)), a = this.a, e = (1 - cos(a)) / 2, D1 = D * (1 - e * 0.16), y = 2.25 + (loai.cao ?? 0) - e * 0.75, px = clamp(be.x * 0.75 + sin(a) * D1, -2.95, 2.95), nhin = 1.0 + (loai.cao ?? 0) * 0.5 + (doc ? 0.12 : 0.3), truocMat = -1.5 * (1 - e) * max(0, cos(a)) ** 1.5 + 0.1 * e;
    K.nhin([px, y, be.z + cos(a) * D1], [be.x * (0.82 + e * 0.1), nhin + be.y * 0.5, be.z + truocMat], K.gocNhin(doc ? 3.2 : 6.2, D + 1), dt, this.t < 0.1 ? 0 : 7);
  }
  private get nguoc() { return cos(this.a) < -0.12; }
  /** Vẽ nháp một khung có đủ thú, bạn bè, đồ đang giấu, để máy dựng sẵn hết trong lúc màn hình còn che; lát nữa thứ nào hiện ra cũng không khựng. */
  veNhap() {
    const an: Object3D[] = [], { be } = this; for (const o of [...this.con.map((q) => q.n.root), ...this.ban.map((b) => b.c.ng.root), ...this.kit.moiVat, ...this.bo]) o.traverse((x) => { if (!x.visible) { an.push(x); x.visible = true; } });
    this.con.forEach((q, i) => { q.n.root.position.set(be.x - 1.5 + i * 0.6, 0, be.z - 3 - i * 0.5); q.o = 1e9; }); this.K.ve(this.s, 0); for (const x of an) x.visible = false;
  }
  ve(dt: number) { this.K.uonDuong(sin(this.s * 0.011) * 0.0016, dt); this.K.ve(this.s, dt, this.nguoc); }

  /** Lớp chữ phía trên cảnh. */
  veTren(c: Ctx, st: Stage, dt: number) {
    this.loi.ve(c, this.K, st, dt, st.h < 480 ? 10 : st.w < 560 ? 152 : 68); const b = this.ban.find((q) => !q.theo && !q.reo && hypot(q.c.x - this.be.x, q.c.z - this.be.z) < 6.5);
    if (b) { const [x, y, ok] = this.K.chieu(b.c.x, b.c.ng.cao + 0.36 + sin(this.t * 5) * 0.05, b.c.z); if (ok && x > 10 && x < st.w - 10) { c.save(); c.translate(x, max(118, y)); c.fillStyle = '#ffd23f'; c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 13); c.lineTo(-12, -5); c.lineTo(-5, -5); c.lineTo(-5, -17); c.lineTo(5, -17); c.lineTo(5, -5); c.lineTo(12, -5); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    for (const [i, f] of this.bay.entries()) { const k = muot(min(1, f.t * 6)), co = min(40, st.w * 0.095, (st.w * 1.25) / max(8, f.chu.length)) * (0.6 + 0.4 * k); c.save(); c.globalAlpha = min(1, (1.4 - f.t) * 3); chuTo(c, f.chu, st.w / 2, st.h * (st.h < 480 ? 0.45 : 0.35) - f.t * 16 - (this.bay.length - 1 - i) * 44, co, f.mau); c.restore(); }
  }
  /** Bản đồ nhỏ: góc của bé và của từng bạn trên vòng làng, tính bằng phần của một vòng. */
  banDo() { const m = (s: number) => (((s / this.dai) % 1) + 1) % 1; return { be: m(this.s), ban: this.ban.map((b) => (b.theo ? -1 : m(b.s))) }; }
  don() { this.het = true; this.kit.don(); for (const b of [this.be, ...this.ban.map((q) => q.c)]) this.K.duoi(b.ng); for (const q of this.con) { q.n.root.removeFromParent(); q.n.don(); } for (const o of this.bo) { o.removeFromParent(); o.traverse((m) => { if (m instanceof Mesh || m instanceof Points) m.geometry.dispose(); }); } this.trang && (this.trang.material as MeshBasicMaterial).map?.dispose(); for (const m of [...this.quang, this.domdom, this.trang, this.bang, ...this.sao]) if (m) (m.material as MeshBasicMaterial).dispose(); this.bo = []; this.quang = []; this.loi.xoa(); }
}
const gan = (a: number) => a - TAU * round(a / TAU);
