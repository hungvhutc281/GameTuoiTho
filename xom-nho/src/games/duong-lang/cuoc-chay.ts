// Đoạn rượt đuổi: nhìn từ sau lưng, vuốt để đổi làn, nhảy, cúi. Luật nằm ở luat-chay.ts, ở đây lo hình, tiếng và chuyện vui.
import { nhacDoan } from '../../am/phoi.ts';
import { chanChay, phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import type { Stage } from '../../engine/shell.ts';
import { clamp, lerp, pick } from '../../engine/util.ts';
import type { MonNho, TenQuy, Vung } from './canh.ts';
import type { KhungDuong } from './khung-duong.ts';
import { LAN, TAI, VAT, buocChay, congTai, cui, diem, doi, nhay, phanTram, taoChay, taoDuong, type Chay, type De, type Su } from './luat-chay.ts';
import { Cho, Nguoi, type Dang } from './nguoi3d.ts';
import { nutChay, trungNut, veNutTron, type Lenh } from './nut-bam.ts';
import { bangDuoi, bongNoi, chuTo, chuVua, doNguy, gioTat, hop, muiTenTo, vua } from './ve-tren.ts';

const { PI, sin, cos, abs, min, max, random, floor } = Math, TAU = PI * 2;
/** Bốn bạn để chọn, cùng thứ tự với NGUOI trong engine/nguoi.ts: Tôm, Hoa, Tèo, Na. `tai` trỏ vào bảng TAI. */
export const BAN_CHAY: { ten: string; tai: number; loi: string; dang: Dang }[] = [
  { ten: 'Tôm', tai: 2, loi: 'Tôm dai sức: chạy nhanh được lâu hơn các bạn.', dang: { ao: '#1f8f8a', aoIn: '#ffd23f', quan: '#e08a2c', toc: 'dinh', da: '#f0c092' } },
  { ten: 'Hoa', tai: 1, loi: 'Hoa nhẹ người: nhảy cao và ở trên không lâu hơn.', dang: { ao: '#e0567a', aoIn: '#fff3c4', quan: '#3b3f63', nu: true, toc: 'bim', da: '#e9b486' } },
  { ten: 'Tèo', tai: 0, loi: 'Tèo lì đòn: vấp ngã thì bật dậy nhanh hơn.', dang: { ao: '#fffdf6', quan: '#2f57a4', quanHoa: '#fffdf6', balo: true, mu: 'coi', da: '#cf9562' } },
  { ten: 'Na', tai: 3, loi: 'Na nhanh tay: đồ ở làn bên cạnh cũng với tới.', dang: { ao: '#f0a52c', aoIn: '#c23a24', quan: '#4f6d3a', nu: true, toc: 'duoi', da: '#e9b486' } },
];

export interface TroChay {
  /** Chữ to lúc bắt đầu đuổi, và tên kẻ đuổi trên thanh khoảng cách. */
  hieu: string; ten: string; nho: MonNho; moi: TenQuy; vungDich?: Vung;
  duoi: (Cho | Nguoi)[]; veDuoi: (c: Ctx, x: number, y: number, r: number) => void;
  /** Lời người đuổi hay la, lời các bạn chạy cùng. */
  la: string[]; ban: string[]; tenMoi: string; tenNho: string; choang: string;
  bat: { chu: string; loi: string }; ve: { chu: string; loi: string };
  /** Vấp thì rơi mất mấy món đang cầm, màu của món đó. */
  roi?: number; mauRoi?: string;
  /** Tiếng của kẻ đuổi khi không phải là chó: `gan` từ 0 tới 1. */
  tieng?: (gan: number, ben: number) => void;
  /** Kẻ đuổi vừa chạy vừa ném bùn, chỉ để vui mắt. */
  nem?: string;
}
/** Chỗ đứng của những kẻ đuổi quanh bạn nhỏ khi đã tóm được. */
const QUANH = [[-0.78, 0.12], [0.3, 0.98], [-0.62, 1.12], [-1.35, -0.62]] as const;
interface Noi { ai: Nguoi | Cho; chu: string; t: number; dai: number }
interface Ban { ng: Nguoi; i: number; ben: number; lech: number; s: number; x: number; y: number; vy: number; cui: number; pha: '' | 'nga' | 'day'; t: number }

export class CuocChay {
  c: Chay; t = 0; private s: Stage; private K: KhungDuong; private o: TroChay; private me: Nguoi; private ban: Ban[]; private noi: Noi[] = []; private vet: { s: number; x: number; y: number }[] = []; private chan = chanChay(0.23, 0.42); private keu = 0.4; private laLuc = 1.5; private banLuc = 3; private batDau = 0; private hetT = 0; private bao_ = false; private chi: { chu: string; h: 0 | 1 | 2 | 3; t: number } | null = null; private daChi = new Set<string>(); private ngon = new Map<number, { x: number; y: number; t: number; xong: boolean; nut: Lenh | null }>(); /** Lúc nút được bấm lần cuối, để nút sáng lên một chớp. */ private bamLuc: Partial<Record<Lenh, number>> = {}; private phimCu = [0, 0]; private dungPhim = false; private giuNhanh = 0; private depBay: { m: ReturnType<KhungDuong['bay']>; v: number[]; t: number } | null = null; private truot = 0; private choVao: { cho: Cho; t: number } | null = null; private nhan = ''; private nhanT = 0; private vaT = 0; private lanNga = -1; private slow = 1; private them: Cho[] = []; private phia = 1; private nemT = 2; private beNguoi = 1; private lechNguoi = 0.95;
  constructor(s: Stage, K: KhungDuong, o: TroChay, de: De, me: Nguoi, minh: number, ban: { ng: Nguoi; i: number }[], cach: number, themCho: Cho[] = []) {
    this.s = s; this.K = K; this.o = o; this.me = me; this.minh = minh; this.them = themCho; const d = taoDuong(de, random, s.practice); K.datDuong(d, { nho: o.nho, moi: o.moi }, o.vungDich); this.c = taoChay(de, d, TAI[BAN_CHAY[minh].tai], cach);
    nhacDoan({ nhac: 'thi-dau', nen: 'lang', toNen: 0.25 }); this.ban = ban.map((b, k) => ({ ...b, ben: k % 2 ? 1 : -1, lech: [4.6, 3.1, 1.2][k] ?? 2, s: [4.6, 3.1, 1.2][k] ?? 2, x: (k % 2 ? 1 : -1) * 2.35, y: 0, vy: 0, cui: 0, pha: '', t: 0 }));
  }
  private minh: number;
  /** Vẽ lại đúng cảnh đang đứng yên, khi có bảng che phía trên. */
  K_ve() { this.K.ve(this.c.s, 0); }
  noiLoi(ai: Nguoi | Cho, chu: string, dai = 1.5) { this.noi = this.noi.filter((n) => n.ai !== ai).slice(-1); this.noi.push({ ai, chu, t: 0, dai }); }
  private bao = (e: Su) => {
    const { s, c, K, o } = this, z = -c.s, W = s.w / 2, bui = (n: number, m: string, v = 2) => { for (let i = 0; i < n; i++) K.tron.them(c.x + (random() - 0.5) * 0.5, 0.1, z + random() * 0.4, (random() - 0.5) * v * 2, random() * v, random() * v, 0.08 + random() * 0.12, m, 0.5, 5); };
    if (e.t === 'nhay') { phat('ne', { to: 0.5, cao: 2 }); bui(5, '#dcb98a'); } else if (e.t === 'dat') { sfx.slap(0.3); bui(6, '#dcb98a'); } else if (e.t === 'cui') { phat('trot', { to: 0.45 }); bui(8, '#dcb98a', 2.6); } else if (e.t === 'lan') phat('ne', { to: 0.32, cao: 5 });
    else if (e.t === 'va') {
      const k = e.vat.k; this.vaT = 1; s.shake(0.3); K.rung(0.8); navigator.vibrate?.(110); sfx.slap(1); phat('vatnga', { to: 0.7 }); if (k === 'muong') { sfx.splash(); for (let i = 0; i < 34; i++) K.tron.them(c.x + (random() - 0.5) * 0.8, 0.2, z + (random() - 0.5), (random() - 0.5) * 5, 2.5 + random() * 4, (random() - 0.5) * 4, 0.07 + random() * 0.09, i % 3 ? '#8fd6e0' : '#e8fbff', 0.9); } else if (k === 'rom') { phat('ao', { to: 0.8 }); for (let i = 0; i < 26; i++) K.det.them(c.x, 0.6, z, (random() - 0.5) * 6, 1.5 + random() * 4, (random() - 0.5) * 5, 0.1 + random() * 0.09, i % 2 ? '#f3d488' : '#dfae4a', 1.4, 5); } else if (k === 'rao' || k === 'vach' || k === 'luy') phat('tre', { to: 0.9 }); else if (k === 'chum') sfx.smash(); else if (k === 'dap') phat('chuong84', { to: 0.5 });
      if (k === 'canh') for (let i = 0; i < 14; i++) K.det.them(c.x, 1.2, z, (random() - 0.5) * 4, random() * 2, (random() - 0.5) * 3, 0.12, i % 2 ? '#6fa84c' : '#4f8a45', 1.5, 3);
      s.float(pick(k === 'rom' ? ['Lộn cổ vào rơm!', 'Rơm chui đầy cổ!'] : k === 'muong' ? ['TÕM!', 'Ướt hết quần rồi!'] : k === 'canh' || k === 'day' ? ['Cốp! Quên cúi rồi', 'Vướng mặt rồi!'] : [`Va phải ${VAT[k].ten}!`, 'Ối giời ơi!', 'Á, đau!']), W, s.h * 0.44, '#ffb0a0', 25, 1); bui(12, '#dcb98a', 3.4);
      const mat = min(c.nho, o.roi ?? 0); if (mat) { c.nho -= mat; for (let i = 0; i < mat + 2; i++) K.tron.them(c.x, 0.7, z, (random() - 0.5) * 4, 2.5 + random() * 2, -random() * 3, 0.16, o.mauRoi ?? '#c9d85a', 1.5, 9); setTimeout(() => { if (!c.xong) s.float(`Rơi mất ${mat} ${o.tenNho}!`, W, s.h * 0.52, '#ffd23f', 19, 1); }, 420); }
      if (random() < 0.6 && this.ban.length) { const b = pick(this.ban); this.noiLoi(b.ng, pick(['Dậy, dậy mau!', 'Ha ha, coi chừng chứ!', 'Nhanh lên mày ơi!'])); }
    } else if (e.t === 'giam') {
      if (e.vat.k === 'ga') { sfx.cluck(); K.gaBay(e.vat, c.x, z); s.float('Gà bay tán loạn!', W, s.h * 0.4, '#fff', 20, 0.9); } else if (e.vat.k === 'bun') { phat('nuoc', { to: 0.6, cao: -4 }); for (let i = 0; i < 22; i++) K.tron.them(c.x + (random() - 0.5) * 0.6, 0.1, z, (random() - 0.5) * 4, 1.5 + random() * 3, (random() - 0.5) * 3, 0.06 + random() * 0.08, i % 2 ? '#5d3a1e' : '#7a5432', 0.8); s.float('Lún bùn rồi!', W, s.h * 0.42, '#e2b57a', 21, 0.9); } else { phat('boc', { to: 0.6 }); for (let i = 0; i < 16; i++) K.tron.them(c.x, 0.1, z, (random() - 0.5) * 4, 1 + random() * 2, random() * 2, 0.05, '#f2cc5e', 0.7); s.float('Giẫm thóc của bà! −5', W, s.h * 0.42, '#ffb0a0', 19, 0.9); }
    } else if (e.t === 'vuot') { const l = VAT[e.vat.k].loai; if (l !== 'nhe' && c.chuoi && c.chuoi % 5 === 0) { sfx.right(); s.float(`${c.chuoi} lần né liền tay!`, W, s.h * 0.34, '#b9f07c', 22, 1); } else if (l === 'thap' || l === 'ho' || l === 'treo') phat('nhat', { to: 0.3, cao: min(7, c.chuoi) }); }
    else if (e.t === 'nhat') {
      const k = e.do.k; if (k === 'nho') phat('nhat', { to: 0.5, cao: min(9, c.nho % 8) }); else if (k === 'mia') { sfx.right(); s.float('Nước mía! Khỏe re', W, s.h * 0.36, '#b9f07c', 24, 1); } else if (k === 'moi') { sfx.close(); this.truot = 1.1; s.float(o.choang, W, s.h * 0.36, '#ffd23f', 23, 1.3); } else { sfx.pickup(); this.me.mangDep(true, true); s.float('Nhặt được dép rồi!', W, s.h * 0.36, '#b9f07c', 23, 1.1); }
      for (let i = 0; i < 6; i++) K.tron.them(c.x + (random() - 0.5) * 0.5, c.y + 0.7, z - 0.3, (random() - 0.5) * 3, random() * 3, -random() * 2, 0.05, '#fff3a0', 0.4, 2);
    } else if (e.t === 'moc') this.moc(e.moc.k, e.moc.lan, e.moc.s);
    else if (e.t === 'keo') { const b = this.ban[this.lanNga]; if (b) { b.pha = ''; this.noiLoi(b.ng, pick(['Cảm ơn nha!', 'May có mày!'])); } sfx.right(); sfx.cuoi(); s.float('Kéo bạn dậy! +25', W, s.h * 0.36, '#b9f07c', 25, 1.2); }
    else if (e.t === 'tat') { sfx.right(); s.float(`Đi ngõ tắt, ${o.ten} mất dấu!`, W, s.h * 0.34, '#b9f07c', 21, 1.4); }
    else if (e.t === 'truot') { this.truot = 0.8; phat('trot', { to: 0.9 }); sfx.cuoi(); s.float(o.duoi[0] instanceof Cho ? 'Chó trượt bùn!' : 'Trượt bùn kìa!', W, s.h * 0.62, '#ffd23f', 24, 1.1); }
    else if (e.t === 'gan') { this.noiLoi(o.duoi[0], pick(o.la), 1.2); navigator.vibrate?.(50); } else if (e.t === 'hetsuc') s.float('Hết hơi rồi!', W, s.h * 0.5, '#fff', 19, 0.8);
  };
  private moc(k: string, lan: number, sm: number) {
    const { s, K, c } = this, W = s.w / 2;
    if (k === 'dep') { this.me.mangDep(false, true); const m = K.bay((q) => { for (const [col, w, h, d, x, y, z] of [['#f3d27a', 0.13, 0.035, 0.27, 0, 0, 0], ['#d9ae4d', 0.134, 0.012, 0.274, 0, 0, 0]] as const) q.box(col, w * 1.3, h * 1.3, d * 1.3, x, y, z); q.bar('#f3d27a', [-0.08, 0.04, 0.07], [0, 0.13, 0.05], 0.034); q.bar('#f3d27a', [0.08, 0.04, 0.07], [0, 0.13, 0.05], 0.034); }, c.x, 0.2, -c.s); this.depBay = { m, v: [(random() - 0.5) * 3, 6, -9.5], t: 0 }; this.noiLoi(this.me, 'Ối, dép của tui!'); phat('vut', { to: 0.6 }); }
    else if (k === 'nga') { const i = this.ban.findIndex((b) => !b.pha); if (i < 0) return; this.lanNga = i; const b = this.ban[i]; b.pha = 'nga'; b.t = 0; b.s = sm; b.x = lan * LAN; this.noiLoi(b.ng, pick(['Á, vấp rồi! Kéo tao với!', 'Cứu tao với!', 'Đợi tao với!']), 2.2); phat('vatnga', { to: 0.5 }); this.chiDan('banNga', `Chạy qua chỗ ${BAN_CHAY[b.i].ten} để kéo dậy`); }
    else if (k === 'them') { const q = this.them.find((x) => !x.root.visible); if (!q) return; q.hien(true); q.dat(lan < 0 ? -4.6 : 4.6, 0, -c.s - 1, lan < 0 ? PI / 2 : -PI / 2, 1, 99); this.choVao = { cho: q, t: 0 }; this.o.duoi.push(q); phat('cho', { to: 0.9, cao: -2, ben: lan < 0 ? -0.6 : 0.6 }); s.float('Thêm một con nữa kìa!', W, s.h * 0.36, '#ffb0a0', 23, 1.2); }
    else if (k === 're') { sfx.drum(0.6); this.nhan = lan < 0 ? '← NGÕ TẮT    ĐƯỜNG CÁI →' : '← ĐƯỜNG CÁI    NGÕ TẮT →'; this.nhanT = 2.4; } else if (k === 'cua') { sfx.drum(0.7); this.nhan = lan < 0 ? '← CUA GẮT!' : 'CUA GẮT! →'; this.nhanT = 1.7; } else if (k === 'cong') { this.nhan = 'CHUI QUA CỔNG LÀNG!'; this.nhanT = 1.5; }
  }
  private chiDan(k: string, chu: string) { if (this.daChi.has(k)) return; this.daChi.add(k); this.s.prompt(chu, true); this.batDau = this.t; }

  // ---------- Điều khiển ----------
  lam(k: 'trai' | 'phai' | 'nhay' | 'cui') { if (this.bao_) return; const { c } = this; if (this.chi) { const dung = ['trai', 'phai', 'nhay', 'cui'][this.chi.h] === k || (this.chi.h < 2 && (k === 'trai' || k === 'phai')); if (dung) { this.chi = null; sfx.right(); } } if (k === 'trai') doi(c, -1, this.bao); else if (k === 'phai') doi(c, 1, this.bao); else if (k === 'nhay') nhay(c); else cui(c); }
  private bamNut(k: Lenh) { this.bamLuc[k] = this.t; if (k === 'nhanh') this.nhanh(true); else this.lam(k); }
  down(x: number, y: number, n: number) { const nut = trungNut(nutChay(this.s.w, this.s.h), x, y); this.ngon.set(n, { x, y, t: this.t, xong: false, nut }); if (nut) this.bamNut(nut); }
  move(x: number, y: number, n: number) { const g = this.ngon.get(n); if (!g) return; if (g.nut) { const k = trungNut(nutChay(this.s.w, this.s.h), x, y); if (k && k !== g.nut) { if (g.nut === 'nhanh') this.nhanh(false); g.nut = k; this.bamNut(k); } return; } const dx = x - g.x, dy = y - g.y, nguong = g.xong ? 46 : 24; if (max(abs(dx), abs(dy)) < nguong) return; this.lam(abs(dx) > abs(dy) ? (dx < 0 ? 'trai' : 'phai') : dy < 0 ? 'nhay' : 'cui'); g.x = x; g.y = y; g.xong = true; }
  up(x: number, y: number, ok: boolean, n: number) { const g = this.ngon.get(n); this.ngon.delete(n); if (!g) return; if (g.nut) { if (g.nut === 'nhanh') this.nhanh(false); return; } if (ok && !g.xong && this.t - g.t < 0.3) this.lam(x < this.s.w * 0.33 ? 'trai' : x > this.s.w * 0.67 ? 'phai' : 'nhay'); void y; }
  nhanh(on: boolean) { if (on) { if (this.c.suc > 0.05) { this.c.nhanh = true; this.giuNhanh = 0.7; phat('ne', { to: 0.7, cao: -3 }); } } else if (this.giuNhanh > 0) this.giuNhanh = -this.giuNhanh; else this.c.nhanh = false; }
  phim(x: number, y: number) { this.dungPhim = true; if (x && x !== this.phimCu[0]) this.lam(x < 0 ? 'trai' : 'phai'); if (y && y !== this.phimCu[1]) this.lam(y < 0 ? 'nhay' : 'cui'); this.phimCu = [x, y]; }

  // ---------- Từng khung hình ----------
  frame(dt: number, c2: Ctx) {
    const { c, s, K, o } = this; this.t += dt; if (this.giuNhanh < 0 && (this.giuNhanh = min(0, this.giuNhanh + dt)) === 0) c.nhanh = false; else if (this.giuNhanh > 0) this.giuNhanh = max(0, this.giuNhanh - dt);
    if (s.practice && !c.xong) this.day(); const cham = this.chi ? 0.16 : 1; this.slow += (cham - this.slow) * min(1, dt * 9); const q = dt * this.slow; buocChay(c, q, this.bao); K.uonDuong(congTai(c.duong, c.s + 9), q); K.buocDuong(c.s, q, this.t);
    if (c.xong) this.hetT += dt; const ve = c.xong === 've', them = ve ? 4.9 * (1 - Math.exp(-this.hetT * 1.15)) : 0, sv = c.s + them;
    this.dienMinh(q, sv, ve); this.dienDuoi(q, sv, ve); this.dienBan(q, sv, ve);
    // Máy quay sau lưng; chạy nhanh thì góc mở ra, tới đích thì vòng ra trước mặt
    const rong = c.nhanh ? 5.7 : 5, xa = 6.7, gan = clamp((3.6 - c.cach) / 3, 0, 1), m = 1 - Math.exp(-max(0, this.t - 0.1) * 2.2);
    if (ve) { const k = min(1, this.hetT / 2.6), z = -c.duong.dai - 10.4 + k * 0.7; K.nhin([0.7 - k * 0.5, 1.75 - k * 0.2, z], [0, 1.2, z + 5.4], K.gocNhin(4.1, 5.2), dt, this.hetT <= dt * 1.5 ? 0 : 5); } // về tới nơi: cắt sang góc nhìn từ trong sân, cả bọn chạy qua cổng về phía mình
    else if (c.xong) { const k = min(1, this.hetT / 1.5), a = PI * (1 - (1 - k) ** 2) * 0.72, R = 4.1 - sin(min(1, a / PI) * PI) * 0.8; K.nhin([clamp(c.x + this.phia * sin(a) * R, -2.95, 2.95), 2.4 - k * 0.9, -sv + cos(a) * R], [c.x, 0.85, -sv + 0.3], K.gocNhin(3, R), dt, 7); }
    else K.nhin([c.x * 0.62, 3.35 + c.y * 0.28 + gan * 0.45, -c.s + xa + gan * 0.7], [c.x * 0.78, 0.95 + c.y * 0.3, -c.s - 4.6], K.gocNhin(rong, xa + 0.25), dt, 5 + m * 12);
    K.ve(sv, dt, ve); this.dauHieu(c2, dt);
    s.stat(0, max(0, Math.ceil(c.duong.dai - c.s))); s.stat(1, diem(c));
    if (c.xong && !this.bao_) { this.bao_ = true; s.prompt(''); this.noi = []; if (ve) { sfx.close(); sfx.reo(); s.float(o.ve.chu, s.w / 2, s.h * 0.3, '#ffd23f', vua(c2, o.ve.chu, 34, s.w * 0.86), 2); } else { this.phia = c.x > 0.3 ? -1 : 1; K.donCho(c.s); sfx.caught(); K.rung(0.6); s.shake(0.25); navigator.vibrate?.(150); s.float(o.bat.chu, s.w / 2, s.h * 0.3, '#ffb0a0', vua(c2, o.bat.chu, 32, s.w * 0.86), 2); }
      const cao = ve ? `${o.ve.loi}` : `${o.bat.loi}. Còn ${max(1, Math.ceil(c.duong.dai - c.s))} mét nữa là tới nơi`; s.finish(diem(c), `${cao}. Né ${c.vuot} chướng ngại, nhặt ${c.nho} ${o.tenNho}`, 2.7, ve); }
  }
  /** Ván chơi thử: tới gần chướng ngại thì thời gian chậm lại, mũi tên chỉ phải làm gì. Nhảy với cúi thì chỉ muộn hơn, để làm theo ngay là vừa khít. */
  private day() {
    const { c } = this; if (this.chi) { this.chi.t += 1; return; }
    for (const v of c.duong.vat) { const xa = v.s - c.s; if (v.xong || v.trung || xa < 1.3 || xa > (VAT[v.k].loai === 'cao' ? 4.3 : 2.8) || VAT[v.k].loai === 'nhe') continue; const key = `${v.hang}`; if (this.daChi.has(key)) continue; if (v.lan !== 9 && v.lan !== c.lan) continue; const l = VAT[v.k].loai; this.daChi.add(key); if ((l === 'thap' || l === 'ho') && c.y > 0.1) continue;
      const trong_ = [0, -1, 1].map((x) => x).filter((x) => abs(x - c.lan) === 1 && !c.duong.vat.some((q) => q.hang === v.hang && q.lan === x && VAT[q.k].loai === 'cao'))[0]; this.chi = l === 'thap' || l === 'ho' ? { chu: this.dungPhim ? 'Bấm ↑ để nhảy' : 'Bấm nút Nhảy', h: 2, t: 0 } : l === 'treo' ? { chu: this.dungPhim ? 'Bấm ↓ để cúi' : 'Bấm nút Cúi', h: 3, t: 0 } : { chu: this.dungPhim ? 'Bấm mũi tên để né' : (trong_ ?? 1) < c.lan ? 'Bấm mũi tên trái để né' : 'Bấm mũi tên phải để né', h: (trong_ ?? 1) < c.lan ? 0 : 1, t: 0 }; sfx.tick(); break; }
  }
  private dienMinh(dt: number, sv: number, ve: boolean) {
    const { c, me, K } = this, z = -sv; this.vet.push({ s: c.s, x: c.x, y: c.y }); if (this.vet.length > 240) this.vet.shift(); this.vaT = max(0, this.vaT - dt * 1.1);
    if (c.xong === 'bat') { me.dat(c.x, 0, z, lerp(PI, this.phia > 0 ? 2.25 : TAU - 2.25, min(1, this.hetT * 1.6)), dt, 9); me.dung(dt, this.t, 'ngoi'); me.net(this.hetT > 0.9 ? 'cuoi' : 'ngac', 2); return; }
    if (ve) { const k = this.hetT; if (k < 1.3) { me.dat(lerp(c.x, 0, min(1, k)), 0, z, PI, dt); me.chay(dt, max(1.5, 7 * (1 - k / 1.4))); } else { me.dat(0, 0, z, PI, dt, 8); me.dung(dt, this.t, k < 1.9 ? 'tho' : 'reo'); me.net('cuoi', 2); } return; }
    const ng = clamp((c.lan * LAN - c.x) * 0.24, -0.3, 0.3); me.dat(c.x, c.y, z, PI - ng * 1.4, dt, 20); me.net(c.vap > 0 ? 'khoc' : c.cach < 3.4 ? 'lo' : c.nhanh ? 'quyet' : 'cuoi', 2);
    if (c.vap > 0.4) me.vap(dt, this.t); else if (c.y > 0.02) me.nhay(dt, clamp(c.vy / 7, 0, 1)); else if (c.cui > 0) me.cui(dt); else me.chay(dt, c.v, { nghieng: ng, nhanh: +c.nhanh }); this.chan(dt, c.y <= 0 && c.cui <= 0 && c.vap <= 0);
    if (c.y <= 0 && random() < dt * (c.nhanh ? 40 : 16)) K.tron.them(c.x + (random() - 0.5) * 0.3, 0.06, z + 0.3, (random() - 0.5) * 0.8, 0.6 + random(), 1.5 + random(), 0.07 + random() * 0.08, K.dem ? '#8d95b5' : '#e2c296', 0.5, 2);
    if (this.depBay) { const d = this.depBay; d.t += dt; d.v[1] -= 16 * dt; d.m.position.x += d.v[0] * dt; d.m.position.y = max(0.05, d.m.position.y + d.v[1] * dt); d.m.position.z += d.v[2] * dt; d.m.rotation.x += dt * 14; d.m.rotation.z += dt * 9; if (d.t > 0.9) { K.bo(d.m); this.depBay = null; } }
  }
  private dienDuoi(dt: number, sv: number, ve: boolean) {
    const { c, o, K } = this; this.truot = max(0, this.truot - dt); const g = 1.0 + max(0, c.cach) * 0.36, dau = ve ? c.duong.dai - 1.1 : c.xong ? sv - 0.85 : sv - g, chay = !c.xong || (ve && this.hetT < 0.5);
    if (this.choVao && (this.choVao.t += dt) > 0.7) this.choVao = null;
    o.duoi.forEach((d, i) => {
      const s1 = dau - i * 0.75 - (i ? 0.2 : 0), le = [0, 0.85, -0.85, 0.3][i] ?? 0, v = this.vet.find((q) => q.s >= s1) ?? this.vet[this.vet.length - 1]; if (d instanceof Nguoi && !c.xong) { const p = (v?.x ?? 0) > 0.4 ? -1 : (v?.x ?? 0) < -0.4 ? 1 : this.beNguoi; this.beNguoi = p; this.lechNguoi += (p * (i ? -0.95 : 0.95) - this.lechNguoi) * min(1, dt * 3); } let x = clamp((v?.x ?? 0) + (d instanceof Nguoi && !c.xong ? this.lechNguoi * (i % 2 ? -1 : 1) : c.xong ? le * 1.2 : le), -2.4, 2.4), y = v && v.y > 0 ? v.y * 0.9 : 0; const vao = this.choVao?.cho === d ? this.choVao.t / 0.7 : 1; if (vao < 1) x = lerp(d.root.position.x, x, vao * 0.3); if (c.xong === 'bat') y = 0; const z = vao < 1 ? lerp(d.root.position.z, -s1, vao * 0.35) : -s1;
      const qx = QUANH[i % 4][0] * this.phia, qz = QUANH[i % 4][1], hq = Math.atan2(-qx, -qz); // tóm được rồi thì xúm quanh, chừa phía máy quay
      if (d instanceof Cho) {
        const sua = max(0, sin(this.t * 9 + i * 2)) * (this.keu < 0.35 ? 1 : 0.35);
        if (!chay) { d.dat(ve ? 0.72 + i * 0.75 * (i % 2 ? -1.9 : 1) : c.x + qx, 0, ve ? -c.duong.dai + 0.3 + (i % 2) * 0.4 : -sv + qz, ve ? PI : hq, dt); d.ngoi(dt, this.t + i); if (c.xong === 'bat' && random() < dt * 5) K.tron.them(c.x + (random() - 0.5) * 0.5, 1.2, -sv, 0, 1.2, 0, 0.07, '#ff8fa6', 0.9, -0.6); } else if (this.truot > 0) { d.dat(x + sin(this.truot * 7) * 0.4, 0, z, PI + (1.1 - this.truot) * 8, dt, 30); d.truot(dt, this.t); if (random() < dt * 40) K.tron.them(x, 0.1, z, (random() - 0.5) * 4, 1 + random() * 2, -random() * 3, 0.07, '#6b4526', 0.6); } else { d.dat(x, y + (y > 0.05 ? 0.05 : 0), z, PI, dt, 18); d.phi(dt, c.v * (c.cach < 3 ? 1.15 : 1), this.t, sua); }
      } else {
        if (!chay) { d.dat(ve ? 0.75 - i * 1.5 : c.x + qx * 1.15, 0, ve ? -c.duong.dai + 0.3 : -sv + qz, ve ? PI : hq, dt); d.dung(dt, this.t, ve ? 'tho' : 'chong'); d.net(ve ? 'cuoi' : 'gian', 2); } else if (this.truot > 0) { d.dat(x, 0, z, PI, dt); d.vap(dt, this.t); d.net('ngac', 2); } else { d.dat(x, y, z, PI, dt, 18); if (y > 0.05) d.nhay(dt, 0.4); else d.chay(dt, c.v * 0.95, { gio: true }); d.net('gian', 2); }
      }
    });
    if (chay && !c.xong && o.nem && (this.nemT -= dt) <= 0) { this.nemT = 1 + random() * 1.6; const p = pick(o.duoi).root.position; phat('vut', { to: 0.35 }); for (let i = 0; i < 3; i++) K.tron.them(p.x, 1.2, p.z - 0.3, (random() - 0.5) * 2.4 + (c.x - p.x) * 0.3, 4.6 + random(), -(c.v + 5 + random() * 3), i ? 0.07 : 0.17, o.nem, 1.2, 9); }
    if (!chay) return; const gan = clamp(1.15 - c.cach / 13, 0.12, 1); if ((this.keu -= dt) <= 0) { this.keu = 0.5 + random() * (0.5 + c.cach * 0.07); const i = floor(random() * o.duoi.length), d = o.duoi[i]; if (d instanceof Cho && this.truot <= 0) phat('cho', { to: gan, cao: [1, -3, 3, -1][i] ?? 0, ben: clamp((d.root.position.x - c.x) / 4, -0.6, 0.6) }); else if (!(d instanceof Cho)) o.tieng?.(gan, clamp((d.root.position.x - c.x) / 4, -0.6, 0.6)); }
    if ((this.laLuc -= dt) <= 0) { this.laLuc = 3.2 + random() * 3.5; const d = o.duoi[0]; if (c.cach < 7) this.noiLoi(d, pick(o.la), 1.3); }
  }
  private dienBan(dt: number, sv: number, ve: boolean) {
    const { c } = this; if ((this.banLuc -= dt) <= 0 && !c.xong && this.ban.length) { this.banLuc = 4 + random() * 4; this.noiLoi(pick(this.ban).ng, pick(this.o.ban)); if (random() < 0.4) sfx.cuoi(); }
    this.ban.forEach((b, i) => {
      const n = b.ng; if (b.pha === 'nga') { b.t += dt; n.dat(b.x, 0, -b.s, 0.4, dt, 12); n.dung(dt, this.t, 'ngoi'); n.net('khoc', 2); if (sv > b.s + 1.4) { b.pha = 'day'; b.t = 0; } if (!c.xong) return; }
      if (ve && this.hetT > 0.7) { b.x += ([-1.35, 1.35, -0.65][i] - b.x) * min(1, dt * 5); b.s += (sv + [0.2, 0.3, 1.1][i] - b.s) * min(1, dt * 4); n.dat(b.x, 0, -b.s, PI - [-0.25, 0.25, 0][i], dt, 7); n.dung(dt, this.t + i, this.hetT < 1.6 ? 'tho' : (['reo', 'mat', 'vay'] as const)[i]); n.net('cuoi', 2); return; }
      if (c.xong === 'bat') { b.s += dt * max(0, 5 - this.hetT * 5); n.dat(b.x, 0, -b.s, this.hetT > 0.8 ? 0 : PI, dt, 7); if (this.hetT > 0.9) { n.dung(dt, this.t + i, i % 2 ? 'mat' : 'chi'); n.net('cuoi', 2); } else n.chay(dt, 5); return; }
      const dich = sv + b.lech + sin(this.t * 0.45 + i * 2) * 1.3, keo = clamp((dich - b.s) * 1.4, -c.v * 0.6, 4.5); b.s += (c.v + keo) * dt; if (abs(dich - b.s) > 9) b.s = dich; let xd = b.ben * (i === 2 ? 2.2 : 2.35), nh = false, cu = false; for (const v of c.duong.vat) { const xa = v.s - b.s; if (xa > 5) break; if (xa < -2) continue; if (v.k === 'tru' && xa < 4.5) xd = b.ben * 0.45; if (v.lan === 9 || abs(v.lan * LAN - b.x) < 0.5) { const l = VAT[v.k].loai; if ((l === 'thap' || l === 'ho') && xa > 0 && xa < 1.7) nh = true; if (l === 'treo' && xa < 1.6 && xa > -0.8) cu = true; } }
      b.x += clamp(xd - b.x, -dt * 7, dt * 7); if (nh && b.y <= 0) b.vy = 6.6; if (b.vy || b.y > 0) { b.vy -= 22 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; b.vy = 0; } } b.cui = cu ? 0.3 : max(0, b.cui - dt); n.dat(b.x, b.y, -b.s, PI, dt); if (b.y > 0.02) n.nhay(dt, 0.6); else if (b.cui > 0) n.cui(dt); else n.chay(dt, c.v + keo); n.net(i === 2 ? 'lo' : 'cuoi', 2);
    });
  }
  /** Chướng ngại ngay trước mặt thì nên bấm nút nào. Chỉ mách ở ván thử, mức Dễ và ván đầu của mức Trung bình. */
  private nen(): Lenh | null {
    const { c, s } = this; if (this.chi) return (['trai', 'phai', 'nhay', 'cui'] as const)[this.chi.h]; if (!s.practice && s.level > (s.fresh ? 1 : 0)) return null; if (c.vap > 0) return null;
    for (const v of c.duong.vat) { const xa = v.s - c.s; if (v.xong || v.trung || xa < 0.7) continue; if (xa > c.v * 0.95) break; if (v.lan !== 9 && v.lan !== c.lan) continue; const l = VAT[v.k].loai; if (l === 'nhe') continue; if (l === 'cao') { const q = [-1, 1].map((e) => c.lan + e).find((x) => abs(x) <= 1 && !c.duong.vat.some((u) => u.hang === v.hang && u.lan === x && VAT[u.k].loai === 'cao')); return q === undefined ? null : q < c.lan ? 'trai' : 'phai'; } if (xa > c.v * 0.62) return null; return l === 'treo' ? (c.cui > 0 ? null : 'cui') : c.y > 0.1 ? null : 'nhay'; }
    return null;
  }
  private veNut(g: Ctx) {
    const { c, s } = this, n = nutChay(s.w, s.h), nen = this.nen(), giu = new Set([...this.ngon.values()].map((q) => q.nut)), p = this.dungPhim; const ve = (k: Lenh, hinh: 'trai' | 'phai' | 'len' | 'xuong' | 'set', chu?: string, them = {}) => veNutTron(g, n[k], { hinh, chu, bam: giu.has(k) || this.t - (this.bamLuc[k] ?? -9) < 0.14, sang: nen === k, ...them }, this.t);
    ve('trai', 'trai', undefined, { mo: c.lan < 0 }); ve('phai', 'phai', undefined, { mo: c.lan > 0 }); ve('nhay', 'len', 'Nhảy'); ve('cui', 'xuong', 'Cúi'); ve('nhanh', 'set', 'Nhanh', { bam: c.nhanh, vong: c.suc, mauVong: c.suc > 0.35 ? '#4d9a3c' : '#e88a1c', mo: c.suc <= 0.06, sang: !c.nhanh && c.cach < 3 && c.suc > 0.35, phim: p ? 'Shift' : '' });
  }
  private dauHieu(g: Ctx, dt: number) {
    const { s, K, c, o } = this, y0 = s.h < 620 || s.w < 360 ? 62 : 70;
    if (!c.xong) {
      if (c.nhanh) gioTat(g, s.w, s.h, this.t); doNguy(g, s.w, s.h, clamp((3.6 - c.cach) / 3, 0, 1), this.t); const so = { pt: phanTram(c), giay: c.t, gan: c.cach < 3.4, suc: c.suc, nhanh: c.nhanh, toc: '', ten: o.ten, mau: 0, t: this.t }; bangDuoi(g, s.w, y0, so, o.veDuoi, this.minh); const coN = `${c.nho} ${o.tenNho}`; g.font = '700 13px "Be Vietnam Pro", sans-serif'; const wN = g.measureText(coN).width + 22, xN = max(12, (s.w - 380) / 2); hop(g, xN, y0 + 56, wN, 26, 9, 'rgba(255,253,246,.92)', 2.2); chuVua(g, coN, xN + wN / 2, y0 + 69.5, 13); this.veNut(g);
      if (this.t < 1.5) { const k = min(1, this.t * 5), co = vua(g, o.hieu, 46, s.w * 0.9); g.save(); g.translate(s.w / 2 + sin(this.t * 42) * 3 * max(0, 1 - this.t), s.h * 0.3); g.scale(2 - k, 2 - k); g.globalAlpha = min(1, (1.5 - this.t) * 4) * k; chuTo(g, o.hieu, 0, 0, co, '#ff6a4a'); g.restore(); }
      if (this.nhanT > 0) { this.nhanT -= dt; const co = vua(g, this.nhan, 30, s.w * 0.9); g.globalAlpha = min(1, this.nhanT * 4); chuTo(g, this.nhan, s.w / 2, s.h * 0.27, co + sin(this.t * 12) * 1.2, '#ffd23f'); g.globalAlpha = 1; }
      if (this.chi) { muiTenTo(g, s.w / 2, s.h * 0.44, min(90, s.w * 0.2), this.chi.h, this.t); chuTo(g, this.chi.chu, s.w / 2, s.h * 0.44 + min(90, s.w * 0.2) + 26, vua(g, this.chi.chu, 26, s.w * 0.9), '#fff'); }
      else if (s.fresh && !s.practice && c.t > 1.6 && c.t < 6) s.prompt(this.dungPhim ? 'Mũi tên: né, ↑ nhảy, ↓ cúi, giữ Shift chạy nhanh' : 'Nút bên trái để né, nút bên phải để nhảy và cúi'); else if (this.t - this.batDau > 2) s.prompt('');
    }
    for (const n of [...this.noi]) { n.t += dt; if (n.t > n.dai) { this.noi.splice(this.noi.indexOf(n), 1); continue; } const p = n.ai.root.position, [x, y, tr] = K.chieu(p.x, p.y + n.ai.cao + 0.12, p.z); if (!tr) { if (n.ai === o.duoi[0]) bongNoi(g, n.chu, s.w * 0.34, s.h - 30, s.w, min(1, n.t * 6), y0 + 60); continue; } if (y < y0 + 40) continue; bongNoi(g, n.chu, clamp(x, 20, s.w - 20), min(y, s.h - 40), s.w, min(1, n.t * 6), y0 + 60); }
    if (this.vaT > 0 && !c.xong) { const [x, y] = K.chieu(c.x, 1.6, -c.s); for (let i = 0; i < 4; i++) { const a = this.t * 7 + (i / 4) * PI * 2; chuTo(g, '★', x + cos(a) * 26, y + sin(a) * 8, 15 * this.vaT + 3, '#ffd23f'); } }
  }
}
