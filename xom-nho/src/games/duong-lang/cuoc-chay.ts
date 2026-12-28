// Đoạn rượt đuổi: nhìn từ sau lưng, vuốt để đổi làn, nhảy, cúi. Luật nằm ở luat-chay.ts, ở đây lo hình, tiếng và chuyện vui.
import type { Object3D } from 'three';
import { nhacDoan } from '../../am/phoi.ts';
import { chanChay, phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import type { Nghi, Stage } from '../../engine/shell.ts';
import { clamp, lerp, pick } from '../../engine/util.ts';
import { moCau, type MonNho, type TenQuy, type Vung } from './canh.ts';
import { ROM_S, ROM_X, type KhungDuong } from './khung-duong.ts';
import type { ChayDai, TiepSuc } from './chay-dai.ts';
import { gocNhom, veOngNhom } from './ong-nhom.ts';
import { DO, taoDo, tiengNem, toe, type TenDoNem } from './do-nem.ts';
import { GIA_NEM, LAN, NGHI_NEM, TAI, VAT, buocChay, choHit, congTai, cui, diem, docTai, doi, duocNem, ganHit, nemLai, nhay, phanTram, taoChay, taoDuong, taoHanhTrinh, type Chay, type De, type Su } from './luat-chay.ts';
import { Cho, Nguoi, type Dang } from './nguoi3d.ts';
import { co, nutChay, trungNut, veNutTron, type Hinh, type Lenh } from './nut-bam.ts';
import { catTieng, nhacNho, thanhDo } from './man-chung.ts';
import { bangDuoi, bongNoi, chuTo, chuVua, doNguy, gioTat, hop, muiTenTo, vua } from './ve-tren.ts';
import { dep } from './nguoi3d.ts';
import { luoi } from './vat-lieu.ts';
import { Clay } from '../../stories/clay.ts';
import type { TenNen } from '../../audio.ts';

const { PI, sin, cos, abs, min, max, random, floor, hypot, atan2 } = Math, TAU = PI * 2;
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
  /** Chạy qua nhiều chặng: tới chặng nào thì hiện chữ gì, bạn nói câu nào, tiếng nền ra sao. */
  chang?: Record<string, { chu: string; loi: string[]; nen?: TenNen }>;
  /** Lúc nấp sau đống rơm: câu thì thầm, câu lúc thoát, câu lúc lộ. */
  nap?: { suyt: string[]; thoat: string[]; lo: string[] };
  /** Kẻ đuổi hóa ra chỉ muốn trả chiếc dép: câu của mình, câu của bạn. */
  traDep?: [string, string];
  /** Mình ngoái lại ném món gì, chữ trên nút, mấy câu hiện ra khi trúng. */
  lai: { k: TenDoNem; chu: string; trung: string[] };
  /** Cuộc chạy tính giờ qua nhiều khung ảnh, có nút Xin dừng. `ket` là lời ở bảng kết quả, `dan` là lời dặn trong tập ảnh. */
  dai?: ChayDai; nghi?: { chu: string; loi: string; ket: Nghi; dan: string };
}
/** Chỗ đứng của những kẻ đuổi quanh bạn nhỏ khi đã tóm được. */
const QUANH = [[-0.78, 0.12], [0.3, 0.98], [-0.62, 1.12], [-1.35, -0.62]] as const;
interface Noi { ai: Nguoi | Cho; chu: string; t: number; dai: number }
/** Người vừa thôi đuổi, đứng lại thở. */
interface Bo { ng: Nguoi; t: number }
interface Ban { ng: Nguoi; i: number; ben: number; lech: number; s: number; x: number; y: number; vy: number; cui: number; pha: '' | 'nga' | 'day'; t: number }

export class CuocChay {
  c: Chay; t = 0; private s: Stage; private K: KhungDuong; private o: TroChay; private me: Nguoi; private ban: Ban[]; private noi: Noi[] = []; private vet: { s: number; x: number; y: number }[] = []; private chan = chanChay(0.23, 0.42); private keu = 0.4; private laLuc = 1.5; private banLuc = 3; private batDau = 0; private hetT = 0; private bao_ = false; private chi: { chu: string; h: 0 | 1 | 2 | 3; t: number } | null = null; private daChi = new Set<string>(); private ngon = new Map<number, { x: number; y: number; t: number; xong: boolean; nut: Lenh | null }>(); /** Lúc nút được bấm lần cuối, để nút sáng lên một chớp. */ private bamLuc: Partial<Record<Lenh, number>> = {}; private phimCu = [0, 0]; private dungPhim = false; private giuNhanh = 0; private depBay: { m: Object3D; v: number[]; t: number } | null = null; private truot = 0; private choVao: { cho: Cho | Nguoi; t: number } | null = null; private bo: Bo | null = null; private nhan = ''; private nhanT = 0; private vaT = 0; private lanNga = -1; private slow = 1; private them: Cho[] = []; private phia = 1; private nemT = 2; private beNguoi = 1; private lechNguoi = 0.95; /** Đang ngoái lại ngắm: ngón nào giữ, kéo tay được bao xa, tâm ngắm lệch mấy mét, kẻ đuổi đang lạng qua lạng lại tới đâu. */ private ngam: { t: number; x0: number; keo: number; phim: number; nut: boolean; cat: boolean } | null = null; private lang = 0; private dichX = 0; private vien: Object3D | null = null; private bayT = 0; private bayDai = 1; private bayTu = 0; private dauDon = 0; private vungN = 0; /** Tàu mo cau đang ngồi, và nó bay đi đâu lúc xong. */ private mo_: { m: ReturnType<KhungDuong['bay']>; t: number } | null = null; /** Lúc nấp: đã nấp bao lâu, đang giữ phím nín thở, mình lệch khỏi đường chạy bao nhiêu lúc chui ra. */ private napT = 0; private napPhim = false; private ra: [number, number] = [0, 0]; private rungLuc = -9; private timLuc = 0; private depCho: ReturnType<typeof luoi> | null = null; 
  constructor(s: Stage, K: KhungDuong, o: TroChay, de: De, me: Nguoi, minh: number, ban: { ng: Nguoi; i: number }[], cach: number, themCho: Cho[] = []) {
    this.s = s; this.K = K; this.o = o; this.me = me; this.minh = minh; this.them = themCho; const L = o.dai, d = L?.mo(de) ?? (de.chang ? taoHanhTrinh(de, random) : taoDuong(de, random, s.practice)); K.datDuong(d, { nho: o.nho, moi: o.moi, ky: L?.ky }, o.vungDich); this.c = taoChay(de, d, TAI[BAN_CHAY[minh].tai], cach);
    if (L) { this.c.mang = de.mang ?? 0; L.noi = (ng, chu) => { if (ng !== 'ban') this.noiLoi(ng, chu); else if (this.ban.length) this.noiLoi(pick(this.ban.filter((b) => !b.pha).concat(this.ban[0])).ng, chu); this.banLuc = max(this.banLuc, 3); }; L.hieu = (chu, giay) => { this.nhan = chu; this.nhanT = giay; }; L.doi = (n) => this.tiepSuc(n); L.gan(this.c); } else nhacDoan({ nhac: 'thi-dau', nen: 'lang', toNen: 0.25 }); const mo = o.chang?.[d.chang?.[0].k ?? '']; if (mo) { this.banLuc = 7; this.moDau = pick(mo.loi); } this.ban = ban.map((b, k) => ({ ...b, ben: k % 2 ? 1 : -1, lech: [4.6, 3.1, 1.2][k] ?? 2, s: [4.6, 3.1, 1.2][k] ?? 2, x: (k % 2 ? 1 : -1) * 2.35, y: 0, vy: 0, cui: 0, pha: '', t: 0 }));
  }
  private minh: number; private moDau = '';
  /** Vẽ lại đúng cảnh đang đứng yên, khi có bảng che phía trên. */
  K_ve() { this.K.ve(this.c.s, 0); }
  /** Chữ nổi cao tới đâu: máy nằm ngang mà có thêm hàng nút Xin dừng thì né xuống dưới hàng đó. */
  private yc(f: number) { const { s } = this; return s.h * f + (this.o.dai && s.h < 480 ? 46 : 0); }
  noiLoi(ai: Nguoi | Cho, chu: string, dai = 1.5) { dai = max(dai, catTieng(ai, chu) + 0.1); this.noi = this.noi.filter((n) => n.ai !== ai).slice(-1); this.noi.push({ ai, chu, t: 0, dai }); if (!(ai instanceof Cho)) ai.that?.doc(chu, dai * 0.86); }
  private bao = (e: Su) => {
    const { s, c, K, o } = this, z = -c.s, W = s.w / 2, bui = (n: number, m: string, v = 2) => { for (let i = 0; i < n; i++) K.tron.them(c.x + (random() - 0.5) * 0.5, 0.1, z + random() * 0.4, (random() - 0.5) * v * 2, random() * v, random() * v, 0.08 + random() * 0.12, m, 0.5, 5); };
    if (e.t === 'nhay') { phat('ne', { to: 0.5, cao: 2 }); bui(5, '#dcb98a'); } else if (e.t === 'dat') { sfx.slap(0.3); bui(6, '#dcb98a'); } else if (e.t === 'cui') { phat('trot', { to: 0.45 }); bui(8, '#dcb98a', 2.6); } else if (e.t === 'lan') phat('ne', { to: 0.32, cao: 5 });
    else if (e.t === 'va') {
      const k = e.vat.k; this.vaT = 1; s.shake(0.3); K.rung(0.8); navigator.vibrate?.(110); sfx.slap(1); phat('vatnga', { to: 0.7 }); if (k === 'muong' || k === 'muongto' || k === 'gay') { sfx.splash(); for (let i = 0; i < 34; i++) K.tron.them(c.x + (random() - 0.5) * 0.8, 0.2, z + (random() - 0.5), (random() - 0.5) * 5, 2.5 + random() * 4, (random() - 0.5) * 4, 0.07 + random() * 0.09, i % 3 ? '#8fd6e0' : '#e8fbff', 0.9); } else if (k === 'rom') { phat('ao', { to: 0.8 }); for (let i = 0; i < 26; i++) K.det.them(c.x, 0.6, z, (random() - 0.5) * 6, 1.5 + random() * 4, (random() - 0.5) * 5, 0.1 + random() * 0.09, i % 2 ? '#f3d488' : '#dfae4a', 1.4, 5); } else if (k === 'rao' || k === 'vach' || k === 'luy' || k === 'raocao' || k === 'lo' || k === 'bosong') phat('tre', { to: 0.9 }); else if (k === 'sap' || k === 'thung') { phat('roi', { to: 0.8 }); sfx.clack(1); for (let i = 0; i < 18; i++) K.tron.them(c.x + (random() - 0.5) * 0.7, 0.8, z, (random() - 0.5) * 5, 2 + random() * 4, (random() - 0.5) * 5, 0.1 + random() * 0.06, ['#e8553a', '#6fa84c', '#f2a23c'][i % 3], 1.5, 9); } else if (k === 'chum') sfx.smash(); else if (k === 'dap') phat('chuong84', { to: 0.5 });
      if (k === 'canh') for (let i = 0; i < 14; i++) K.det.them(c.x, 1.2, z, (random() - 0.5) * 4, random() * 2, (random() - 0.5) * 3, 0.12, i % 2 ? '#6fa84c' : '#4f8a45', 1.5, 3);
      s.float(pick(k === 'rom' ? ['Lộn cổ vào rơm!', 'Rơm chui đầy cổ!'] : k === 'muong' || k === 'muongto' ? ['TÕM!', 'Ướt hết quần rồi!'] : k === 'gay' ? ['TÕM! Hụt chân rồi!', 'Suýt rơi xuống sông!'] : k === 'sap' || k === 'thung' ? ['Đổ hết hàng của bà rồi!', 'Rau quả văng tung tóe!'] : k === 'bosong' ? ['Suýt lao xuống sông!'] : k === 'canh' || k === 'day' || k === 'lo' ? ['Cốp! Quên cúi rồi', 'Vướng mặt rồi!'] : [`Va phải ${VAT[k].ten}!`, 'Ối giời ơi!', 'Á, đau!']), W, this.yc(0.44), '#ffb0a0', 25, 1); bui(12, '#dcb98a', 3.4);
      const mat = min(c.nho, o.roi ?? 0); if (mat) { c.nho -= mat; for (let i = 0; i < mat + 2; i++) K.tron.them(c.x, 0.7, z, (random() - 0.5) * 4, 2.5 + random() * 2, -random() * 3, 0.16, o.mauRoi ?? '#c9d85a', 1.5, 9); setTimeout(() => { if (!c.xong) s.float(`Rơi mất ${mat} ${o.tenNho}!`, W, this.yc(0.52), '#ffd23f', 19, 1); }, 420); }
      if (random() < 0.6 && this.ban.length) { const b = pick(this.ban); this.noiLoi(b.ng, pick(['Dậy, dậy mau!', 'Ha ha, cẩn thận chứ!', 'Nhanh lên mày ơi!'])); }
    } else if (e.t === 'giam') {
      if (e.vat.k === 'ga') { sfx.cluck(); K.gaBay(e.vat, c.x, z); s.float('Gà bay tán loạn!', W, this.yc(0.4), '#fff', 20, 0.9); } else if (e.vat.k === 'bun') { phat('nuoc', { to: 0.6, cao: -4 }); for (let i = 0; i < 22; i++) K.tron.them(c.x + (random() - 0.5) * 0.6, 0.1, z, (random() - 0.5) * 4, 1.5 + random() * 3, (random() - 0.5) * 3, 0.06 + random() * 0.08, i % 2 ? '#5d3a1e' : '#7a5432', 0.8); s.float('Lún bùn rồi!', W, this.yc(0.42), '#e2b57a', 21, 0.9); } else { phat('boc', { to: 0.6 }); for (let i = 0; i < 16; i++) K.tron.them(c.x, 0.1, z, (random() - 0.5) * 4, 1 + random() * 2, random() * 2, 0.05, '#f2cc5e', 0.7); s.float('Giẫm thóc của bà! −5', W, this.yc(0.42), '#ffb0a0', 19, 0.9); }
    } else if (e.t === 'vuot') { const l = VAT[e.vat.k].loai; if (l !== 'nhe' && c.chuoi && c.chuoi % 5 === 0) { sfx.right(); s.float(`${c.chuoi} lần né liền tay!`, W, this.yc(0.34), '#b9f07c', 22, 1); } else if (l === 'thap' || l === 'ho' || l === 'treo') phat('nhat', { to: 0.3, cao: min(7, c.chuoi) }); }
    else if (e.t === 'nhat') {
      const k = e.do.k; if (k === 'nho') phat('nhat', { to: 0.5, cao: min(9, c.nho % 8) }); else if (k === 'mia') { sfx.right(); s.float('Nước mía! Khỏe hẳn', W, this.yc(0.36), '#b9f07c', 24, 1); } else if (k === 'ky') o.dai?.nhatKy(e.do.anh ?? 0); else if (k === 'moi') { sfx.close(); this.truot = 1.1; s.float(o.choang, W, this.yc(0.36), '#ffd23f', 23, 1.3); } else if (k === 'mo') sfx.pickup(); else { sfx.pickup(); this.me.mangDep(true, true); s.float('Nhặt được dép rồi!', W, this.yc(0.36), '#b9f07c', 23, 1.1); }
      for (let i = 0; i < 6; i++) K.tron.them(c.x + (random() - 0.5) * 0.5, c.y + 0.7, z - 0.3, (random() - 0.5) * 3, random() * 3, -random() * 2, 0.05, '#fff3a0', 0.4, 2);
    } else if (e.t === 'mo') { this.boMo(); this.mo_ = { m: K.bay((q) => moCau(q), c.x, 0.04, z), t: 0 }; sfx.whoosh?.(); phat('truot', { to: 0.8 }); this.bay_('Ngồi lên mo cau, trượt thôi!', s.h * 0.34, '#ffd23f', 24, 1.4); this.noiLoi(this.me, 'Á á á, nhanh quá!'); }
    else if (e.t === 'bay') { phat('vut', { to: 0.9 }); sfx.reo(); this.bay_('BAY QUA MƯƠNG!', s.h * 0.32, '#b9f07c', 30, 1.3); for (let i = 0; i < 18; i++) K.tron.them(c.x + (random() - 0.5), 0.1, z, (random() - 0.5) * 5, 1 + random() * 3, random() * 2, 0.08, '#dcb98a', 0.6); }
    else if (e.t === 'chui') { phat('tre', { to: 0.5 }); phat('cho', { to: 0.5, cao: 5 }); this.bay_('Chó mắc kẹt ở lỗ rào!', s.h * 0.36, '#ffd23f', 23, 1.2); }
    else if (e.t === 'rung') { if (this.t - this.rungLuc < 1) return; this.rungLuc = this.t; phat('tre', { to: 0.4, cao: 3 }); K.rung(0.12); this.bay_('Cầu hẹp lắm, chạy giữa thôi!', s.h * 0.4, '#fff', 20, 1); }
    else if (e.t === 'nap') { this.napT = 0; this.ngam = null; this.nhanT = 0; this.noi = []; this.boMo(); phat('ao', { to: 0.7 }); s.prompt(''); for (let i = 0; i < 20; i++) K.det.them(c.nap!.lan * ROM_X, 0.6, z, (random() - 0.5) * 4, 1.5 + random() * 3, (random() - 0.5) * 4, 0.09, i % 2 ? '#f3d488' : '#dfae4a', 1.3, 5); nhacDoan({ nhac: 'thi-dau', nen: 'gio', toNen: 0.5, im: true }); }
    else if (e.t === 'hutho') { phat('oa', { to: 0.35, cao: 6 }); this.bay_('Phì! Hết hơi mất rồi!', s.h * 0.4, '#ffb0a0', 23, 0.9); }
    else if (e.t === 'thoat' || e.t === 'lothay') { const n = this.napLan, ok = e.t === 'thoat'; this.ra = [n * (ROM_X - 0.1 - LAN), ROM_S + 1.25 - 0.4]; nhacDoan({ nhac: 'thi-dau', nen: 'lang', toNen: 0.25 }); for (const d of o.duoi) d.hien(true); for (const b of this.ban) { b.ng.hien(true); b.s = c.s + b.lech; b.y = 0; b.pha = ''; }
      if (ok) { sfx.close(); sfx.reo(); this.bay_('Nó mất dấu rồi! +40', s.h * 0.32, '#b9f07c', 28, 1.5); this.noiLoi(this.ban[0]?.ng ?? this.me, pick(o.nap?.thoat ?? ['Nó đi rồi!'])); } else { sfx.caught(); K.rung(0.7); s.shake(0.25); navigator.vibrate?.(130); phat('cho', { to: 1, cao: 2 }); this.bay_('GÂU! NÓ THẤY RỒI!', s.h * 0.32, '#ffb0a0', 30, 1.4); this.noiLoi(this.ban[0]?.ng ?? this.me, pick(o.nap?.lo ?? ['Chạy mau!'])); } }
    else if (e.t === 'moc') this.moc(e.moc.k, e.moc.lan, e.moc.s);
    else if (e.t === 'keo') { const b = this.ban[this.lanNga]; if (b) { b.pha = ''; this.noiLoi(b.ng, pick(['Cảm ơn nhé!', 'May có mày!'])); } sfx.right(); sfx.cuoi(); s.float('Kéo bạn dậy! +25', W, this.yc(0.36), '#b9f07c', 25, 1.2); }
    else if (e.t === 'tat') { sfx.right(); s.float(`Đi ngõ tắt, ${o.ten} mất dấu!`, W, this.yc(0.34), '#b9f07c', 21, 1.4); }
    else if (e.t === 'truot') { this.truot = 0.8; phat('trot', { to: 0.9 }); sfx.cuoi(); s.float(o.duoi[0] instanceof Cho ? 'Chó trượt bùn!' : 'Trượt bùn kìa!', W, this.yc(0.62), '#ffd23f', 24, 1.1); }
    else if (e.t === 'nem') { if (this.vien) K.bo(this.vien); this.vien = taoDo(K, o.lai.k, c.x, 1.1, z); this.bayT = 0; this.bayDai = c.nemBay; this.vungN = 0.3; tiengNem(o.lai.k); }
    else if (e.t === 'trung') { const d = o.duoi[0], p = d.root.position, [px, py, thay] = K.chieu(p.x, d.cao + 0.2, p.z); this.dauDon = 0.7; sfx.slap(0.9); sfx.right(); if (d instanceof Cho) phat('cho', { to: 0.8, cao: 8 }); else o.tieng?.(0.8, 0); toe(K, p.x, 0.8, p.z - 0.2, DO[o.lai.k].mau, 20, 3.4); if (o.lai.k === 'giay') for (let i = 0; i < 26; i++) K.det.them(p.x, 1, p.z, (random() - 0.5) * 5, 2 + random() * 3, (random() - 0.5) * 4, 0.12, ['#ff5a7a', '#ffd23f', '#3fb5e0', '#7fd65a'][i % 4], 1.6, 4); K.rung(0.15); navigator.vibrate?.(30); s.float(`${pick(o.lai.trung)} +25`, thay ? clamp(px, 90, s.w - 90) : W, thay ? min(s.h * 0.6, max(150, py)) : s.h * 0.5, '#ffd23f', 23, 1.2); }
    else if (e.t === 'hut') { phat('dap', { to: 0.3 }); s.float('Hụt rồi!', W, this.yc(0.5), '#fff', 19, 0.8); }
    else if (e.t === 'vung') { phat('ao', { to: 0.9 }); sfx.miss(); K.rung(0.6); s.shake(0.25); navigator.vibrate?.(90); this.truot = 0.5; s.float(c.mang ? `Vùng ra được! Còn ${c.mang} lần` : 'Vùng ra được! Hết lượt rồi', W, this.yc(0.36), '#ffd23f', 24, 1.6); this.noiLoi(o.duoi[0], pick(['Ơ, tuột mất rồi!', 'Trơn như lươn ấy!']), 1.3); for (let i = 0; i < 12; i++) K.det.them(c.x, 1, z, (random() - 0.5) * 4, 1 + random() * 3, random() * 3, 0.1, i % 2 ? '#f3d488' : '#fffdf6', 1.1, 5); }
    else if (e.t === 'gan') { this.noiLoi(o.duoi[0], pick(o.la), 1.2); navigator.vibrate?.(50); } else if (e.t === 'hetsuc') s.float('Hết hơi rồi!', W, this.yc(0.5), '#fff', 19, 0.8);
  };
  /** Người đang đuổi hụt hơi đứng lại, người khác trong xóm chạy ra thay. */
  private tiepSuc(n: TiepSuc) {
    const { o, c, K, s } = this, cu = o.duoi[0]; if (n.ng === cu || this.choVao || this.ngam || c.xong) return; const p = cu.root.position; if (cu instanceof Nguoi) { this.bo?.ng.hien(false); this.bo = { ng: cu, t: 0 }; this.noiLoi(cu, n.bo, 1.5); } else cu.hien(false); for (const d of o.duoi.slice(1)) d.hien(false);
    const b = c.x > 0.3 ? -1 : 1; n.ng.hien(true); n.ng.thang(); n.ng.dat(b * 4.6, 0, p.z - 0.6, b > 0 ? -PI / 2 : PI / 2, 1, 99); o.duoi.length = 0; o.duoi.push(n.ng); o.ten = n.ten; o.la = n.la; o.veDuoi = n.ve; this.choVao = { cho: n.ng, t: 0 }; c.cach = max(c.cach, c.d.cach * 0.9); this.laLuc = 3.4; s.float(n.vao, s.w / 2, this.yc(0.34), '#ffb0a0', 22, 1.6); sfx.drum(0.6); setTimeout(() => { if (!c.xong && s.w) this.noiLoi(n.ng, n.la[0], 1.4); }, 900); void K;
  }
  /** Bắt đầu ngoái lại: thời gian chậm hẳn, máy quay nhảy ra trước mặt nhìn ngược về kẻ đuổi. */
  private ngoai(x: number, nut: boolean) { const { c, s, o } = this; if (this.ngam || this.bao_ || this.chi) return; if (!duocNem(c)) { sfx.tick(); if (c.nho < GIA_NEM && c.vap <= 0) s.float(`Cần ${GIA_NEM} ${o.tenNho} để ${o.lai.chu.toLowerCase()}`, s.w / 2, s.h * 0.4, '#fff', 17, 1); return; } this.ngam = { t: 0, x0: x, keo: 0, phim: 0, nut, cat: false }; phat('ne', { to: 0.3, cao: -5 }); }
  /** Buông tay: ngắm lâu thì tính theo tâm ngắm, chạm nhanh thì ném đại ra sau, hên xui. */
  private buong() { const g = this.ngam; if (!g) return; this.ngam = null; if (g.cat) this.K.catTruoc(); const lv = this.s.practice ? 0 : this.s.level, trung = g.cat ? abs(this.tam() - this.dichX) < [0.52, 0.46, 0.4, 0.34][lv] : random() < [0.5, 0.42, 0.34, 0.28][lv]; this.bayTu = g.cat ? this.tam() : this.dichX + (trung ? 0 : (random() < 0.5 ? -1 : 1) * 0.9); nemLai(this.c, trung, this.bao); }
  /** Tâm ngắm nằm ở mét thứ mấy theo chiều ngang của đường. Máy đang nhìn ngược nên kéo tay sang phải là đi về phía âm. */
  private tam() { const g = this.ngam; return g ? clamp(this.dichGoc() - g.keo * 0.011 - g.phim, -2.6, 2.6) : 0; }
  private dichGoc() { return this.c.x * 0.5; }
  /** Chữ bay giữa màn, câu dài thì tự nhỏ lại cho vừa bề ngang. */
  private bay_(chu: string, y: number, mau: string, co_: number, dai: number) { const { s } = this; s.float(chu, s.w / 2, y, mau, min(co_, (s.w * 0.92) / (chu.length * 0.68)), dai); }
  private boMo() { if (this.mo_) { this.K.bo(this.mo_.m); this.mo_ = null; } }
  private moc(k: string, lan: number, sm: number) {
    const { s, K, c } = this, W = s.w / 2;
    if (k === 'chang') { const g = c.duong.chang![lan], h = this.o.chang?.[g.k]; if (!h) return; sfx.drum(0.8); phat('trong', { to: 0.6 }); this.nhan = h.chu; this.nhanT = 2.5; s.prompt(''); this.batDau = -9; this.bay_(`Chặng ${lan + 1}: ${g.ten} +20`, this.yNhan + 74, '#b9f07c', 21, 1.4); this.banLuc = 5; const b = this.ban.find((x) => x.pha !== 'nga'); if (b) this.noiLoi(b.ng, pick(h.loi), 2); if (h.nen) nhacDoan({ nhac: 'thi-dau', nen: h.nen, toNen: h.nen === 'hoi' ? 0.5 : 0.34 }); return; }
    if (k === 'doc') { sfx.drum(0.8); s.prompt(''); this.nhan = 'DỐC ĐÊ! NHẶT LẤY MO CAU!'; this.nhanT = 2.2; return; } if (k === 'cau') { sfx.drum(0.8); s.prompt(''); this.nhan = 'CẦU TRE! CHẠY VÀO GIỮA!'; this.nhanT = 1.8; return; }
    if (k === 'nap') { this.napLan = lan; sfx.drum(0.8); s.prompt(''); this.nhan = lan < 0 ? '← NẤP SAU ĐỐNG RƠM!' : 'NẤP SAU ĐỐNG RƠM! →'; this.nhanT = 1.9; return; }
    if (k === 'dep') { this.me.mangDep(false, true); const m = taoDo(K, 'dep', c.x, 0.2, -c.s); this.depBay = { m, v: [(random() - 0.5) * 3, 6, -9.5], t: 0 }; this.noiLoi(this.me, 'Ối, dép của tớ!'); phat('vut', { to: 0.6 }); }
    else if (k === 'nga') { const i = this.ban.findIndex((b) => !b.pha); if (i < 0) return; this.lanNga = i; const b = this.ban[i]; b.pha = 'nga'; b.t = 0; b.s = sm; b.x = lan * LAN; this.noiLoi(b.ng, pick(['Á, vấp rồi! Kéo tao với!', 'Cứu tao với!', 'Đợi tao với!']), 2.2); phat('vatnga', { to: 0.5 }); this.chiDan('banNga', `Chạy qua chỗ ${BAN_CHAY[b.i].ten} để kéo dậy`); }
    else if (k === 'them') { const q = this.them.find((x) => !x.root.visible); if (!q) return; q.hien(true); q.dat(lan < 0 ? -4.6 : 4.6, 0, -c.s - 1, lan < 0 ? PI / 2 : -PI / 2, 1, 99); this.choVao = { cho: q, t: 0 }; this.o.duoi.push(q); phat('cho', { to: 0.9, cao: -2, ben: lan < 0 ? -0.6 : 0.6 }); s.float('Thêm một con nữa kìa!', W, this.yc(0.36), '#ffb0a0', 23, 1.2); }
    else if (k === 're') { sfx.drum(0.6); this.nhan = lan < 0 ? '← NGÕ TẮT    ĐƯỜNG CÁI →' : '← ĐƯỜNG CÁI    NGÕ TẮT →'; this.nhanT = 2.4; } else if (k === 'cua') { sfx.drum(0.7); this.nhan = lan < 0 ? '← NGOẶT GẤP!' : 'NGOẶT GẤP! →'; this.nhanT = 1.7; } else if (k === 'cong') { this.nhan = 'CHUI QUA CỔNG LÀNG!'; this.nhanT = 1.5; }
  }
  private chiDan(k: string, chu: string) { if (this.daChi.has(k) || this.nhanT > 0 || this.t < 1.5) return; this.daChi.add(k); this.s.prompt(chu, true); this.batDau = this.t; }

  // ---------- Điều khiển ----------
  lam(k: 'trai' | 'phai' | 'nhay' | 'cui') { if (this.bao_ || this.c.nap) return; const { c } = this; if (this.chi) { const dung = ['trai', 'phai', 'nhay', 'cui'][this.chi.h] === k || (this.chi.h < 2 && (k === 'trai' || k === 'phai')); if (dung) { this.chi = null; sfx.right(); } } if (k === 'trai') doi(c, -1, this.bao); else if (k === 'phai') doi(c, 1, this.bao); else if (k === 'nhay') nhay(c); else cui(c); }
  private bamNut(k: Lenh, x = 0) { this.bamLuc[k] = this.t; if (k === 'nhanh') this.nhanh(true); else if (k === 'nem') this.ngoai(x, true); else this.lam(k); }
  /** Phím cách: giữ để ngoái lại ngắm, buông ra là ném. */
  nemPhim(d: boolean) { this.dungPhim = true; if (this.c.nap || !d) this.napPhim = d; if (this.c.nap) return; if (d) this.ngoai(0, false); else if (this.ngam && !this.ngam.nut) this.buong(); }
  down(x: number, y: number, n: number) { if (this.c.nap) { this.ngon.set(n, { x, y, t: this.t, xong: true, nut: null }); return; } const L = this.o.dai; if (L && !this.c.xong && !this.s.practice && L.trungNut(x, y)) { L.xinDung(() => { this.c.xong = 'dung'; }); return; } const nut = trungNut(nutChay(this.s.w, this.s.h), x, y); this.ngon.set(n, { x, y, t: this.t, xong: false, nut }); if (nut) this.bamNut(nut, x); }
  move(x: number, y: number, n: number) { const g = this.ngon.get(n); if (this.c.nap) { if (g) { g.x = x; g.y = y; } return; } if (!g) { this.ngon.set(n, { x, y, t: this.t, xong: true, nut: null }); return; } /* ngón giữ từ màn trước sang: tính như đang vuốt */ if (g.nut === 'nem') { if (this.ngam?.nut) this.ngam.keo = x - this.ngam.x0; return; } if (g.nut) { const k = trungNut(nutChay(this.s.w, this.s.h), x, y); if (k && k !== 'nem' && k !== g.nut) { if (g.nut === 'nhanh') this.nhanh(false); g.nut = k; this.bamNut(k); } return; } const dx = x - g.x, dy = y - g.y, nguong = g.xong ? 46 : 24; if (max(abs(dx), abs(dy)) < nguong) return; this.lam(abs(dx) > abs(dy) ? (dx < 0 ? 'trai' : 'phai') : dy < 0 ? 'nhay' : 'cui'); g.x = x; g.y = y; g.xong = true; }
  up(x: number, y: number, ok: boolean, n: number) { const g = this.ngon.get(n); this.ngon.delete(n); if (!g) return; if (g.nut) { if (g.nut === 'nhanh') this.nhanh(false); else if (g.nut === 'nem' && this.ngam?.nut) this.buong(); return; } if (ok && !g.xong && this.t - g.t < 0.3) this.lam(x < this.s.w * 0.33 ? 'trai' : x > this.s.w * 0.67 ? 'phai' : 'nhay'); void y; }
  nhanh(on: boolean) { if (on) { if (this.c.suc > 0.05) { this.c.nhanh = true; this.giuNhanh = 0.7; phat('ne', { to: 0.7, cao: -3 }); } } else if (this.giuNhanh > 0) this.giuNhanh = -this.giuNhanh; else this.c.nhanh = false; }
  phim(x: number, y: number) { this.dungPhim = true; if (this.c.nap) { this.napPhim = !!(x || y); this.phimCu = [x, y]; return; } if (this.ngam && !this.ngam.nut) { this.phimCu = [x, 0]; return; } if (x && x !== this.phimCu[0]) this.lam(x < 0 ? 'trai' : 'phai'); if (y && y !== this.phimCu[1]) this.lam(y < 0 ? 'nhay' : 'cui'); this.phimCu = [x, y]; }

  // ---------- Từng khung hình ----------
  frame(dt: number, c2: Ctx) {
    const { c, s, K, o } = this; this.t += dt; if (this.giuNhanh < 0 && (this.giuNhanh = min(0, this.giuNhanh + dt)) === 0) c.nhanh = false; else if (this.giuNhanh > 0) this.giuNhanh = max(0, this.giuNhanh - dt);
    if (s.practice && !c.xong) this.day(); const nn = this.ngam; if (nn) { nn.t += dt; if (!nn.nut) nn.phim += this.phimCu[0] * dt * 2.6; if (c.xong || c.vap > 0) { this.ngam = null; if (nn.cat) K.catTruoc(); } else if (nn.t > 0.17) { nn.cat = true; if (!this.nhomLai) K.catTruoc(c.s); if (nn.t > this.ngamDai) this.buong(); } } const lui = !!this.ngam?.cat, cham = this.chi ? 0.16 : lui ? 0.2 : 1; this.slow += (cham - this.slow) * min(1, dt * (lui ? 22 : 9)); this.vungN = max(0, this.vungN - dt); this.dauDon = max(0, this.dauDon - dt); const q = dt * this.slow; buocChay(c, q, this.bao); o.dai?.buoc(q, dt); K.uonDuong(congTai(c.duong, c.s + 9), q, docTai(c.duong, c.s + 9)); if (this.moDau && this.t > 1.5) { const b = this.ban[0]; if (b) this.noiLoi(b.ng, this.moDau, 2.6); this.moDau = ''; } if (c.nap) { this.napT += dt; c.nap.nin = this.ngon.size > 0 || this.napPhim; } K.buocDuong(c.s, q, this.t);
    if (s.fresh && !c.xong && c.t > 7 && duocNem(c) && c.vap <= 0) this.chiDan('nem', this.dungPhim ? `Giữ Space để ngoái lại ngắm, buông ra là ${o.lai.chu.toLowerCase()}` : `Giữ nút ${o.lai.chu}, kéo ngang để ngắm, buông tay là ${o.lai.chu.toLowerCase()} ra sau`);
    if (c.xong) this.hetT += dt; const ve = c.xong === 've', nghi = c.xong === 'dung', them = ve ? 4.9 * (1 - Math.exp(-this.hetT * 1.15)) : nghi ? 3 * (1 - Math.exp(-this.hetT * 1.9)) : 0, sv = c.s + them;
    this.dienMinh(q, sv, ve); this.dienDuoi(q, sv, ve); this.dienBan(q, sv, ve);
    // Máy quay sau lưng; chạy nhanh thì góc mở ra, tới đích thì vòng ra trước mặt
    const rong = c.nhanh ? 5.7 : 5, xa = 6.7, gan = clamp((3.6 - c.cach) / 3, 0, 1), m = 1 - Math.exp(-max(0, this.t - 0.1) * 2.2);
    const nhomLai = lui && this.nhomLai; this.me.root.visible = !nhomLai;
    if (c.nap) { const l = c.nap.lan, z = -c.nap.s - ROM_S, k = min(1, this.napT / 1.2); K.nhin([l * (ROM_X - 2.5 + k * 0.3), 1.75 - k * 0.25, z - 5], [l * (ROM_X - 0.55), 0.78, z - 0.4], K.gocNhin(3.5, 4.6), dt, this.napT < dt * 1.5 ? 0 : 5); }
    else if (nhomLai) { const xa = 1.25 + max(0, c.cach) * 0.36, lx = sin(this.t * 2.1) * 0.02, ly = sin(this.t * 3.3) * 0.016; K.nhin([c.x, 1.42, -c.s - 0.25], [this.tam() + lx, 0.66 + ly, -c.s + xa - 0.25], gocNhom(s.w, s.h, 2.5, xa), dt, 0); }
    else if (ve) { const k = min(1, this.hetT / 2.6), z = -c.duong.dai - 10.4 + k * 0.7; K.nhin([0.7 - k * 0.5, 1.75 - k * 0.2, z], [0, 1.2, z + 5.4], K.gocNhin(4.1, 5.2), dt, this.hetT <= dt * 1.5 ? 0 : 5); if (o.traDep && this.hetT > 1.5) K.nhin([0.55, 1.3, -sv - 3.5], [0.4, 0.66, -sv], K.gocNhin(2.9, 3.5), dt, 3.2); } // về tới nơi: cắt sang góc nhìn từ trong sân, cả bọn chạy qua cổng về phía mình
    else if (c.xong) { const k = min(1, this.hetT / 1.5), a = PI * (1 - (1 - k) ** 2) * 0.72, R = 4.1 - sin(min(1, a / PI) * PI) * 0.8; K.nhin([clamp(c.x + this.phia * sin(a) * R, -2.95, 2.95), 2.4 - k * 0.9, -sv + cos(a) * R], [c.x, 0.85, -sv + 0.3], K.gocNhin(3, R), dt, 7); }
    else if (lui) { const b = c.x > 0.3 ? -1 : 1, g = 1 + max(0, c.cach) * 0.36; K.nhin([c.x + b * 1.5, 2.75, -c.s - 2.9], [c.x + b * 0.42, s.h < 480 ? 1.25 : 0.5, -c.s + g * 0.75], K.gocNhin(3.7, 5), dt, this.luiCu ? 9 : 0); } // nhìn ngược: mình chạy về phía máy, kẻ đuổi ở ngay sau lưng
    else if (c.mo) K.nhin([c.x * 0.7, 2.35 + c.y * 0.4, -c.s + 5.4], [c.x * 0.8, 0.9 + c.y * 0.5, -c.s - 5], K.gocNhin(6, 5.8), dt, this.luiCu ? 0 : 6);
    else K.nhin([c.x * 0.62, 3.35 + c.y * 0.28 + gan * 0.45, -c.s + xa + gan * 0.7], [c.x * 0.78, 0.95 + c.y * 0.3, -c.s - 4.6], K.gocNhin(rong, xa + 0.25), dt, this.luiCu ? 0 : 5 + m * 12);
    if (this.tapLuc && this.hetT > this.tapLuc[0]) { const [, a, b] = this.tapLuc; this.tapLuc = null; o.dai!.moTap(a, b); }
    if (this.bo) { const b = this.bo; b.t += dt; b.ng.dung(q, this.t, 'tho'); b.ng.net('lo', 2); if (b.t > 2.6 || b.ng.root.position.z > -c.s + 8) { b.ng.hien(false); this.bo = null; } }
    if (!c.nap) for (const b of this.ban) b.ng.root.visible = (!lui || abs(b.s - c.s - 2.2) > 3.2) && !((c.xong === 'bat' || c.xong === 'dung') && hypot(K.cam.position.x - b.x, K.cam.position.z + b.s) < 1.9);
    this.luiCu = lui || !!c.nap; K.ve(sv, dt, ve || lui || !!c.nap); this.bayVien(dt); this.dauHieu(c2, dt);
    s.stat(0, o.dai ? o.dai.dongHo : max(0, Math.ceil(c.duong.dai - c.s))); s.stat(1, diem(c));
    if (c.xong && !this.bao_) { this.bao_ = true; s.prompt(''); this.noi = []; if (ve) { sfx.close(); sfx.reo(); s.float(o.ve.chu, s.w / 2, s.h * 0.3, '#ffd23f', vua(c2, o.ve.chu, 34, s.w * 0.86), 2); } else if (nghi) { this.phia = c.x > 0.3 ? -1 : 1; K.donCho(c.s); phat('ho', { to: 0.5 }); this.noiLoi(this.me, 'Bác ơi, cháu xin dừng ạ!', 1.8); s.float(o.nghi!.chu, s.w / 2, s.h * 0.3, '#ffd23f', vua(c2, o.nghi!.chu, 32, s.w * 0.86), 2); } else { this.phia = c.x > 0.3 ? -1 : 1; K.donCho(c.s); sfx.caught(); K.rung(0.6); s.shake(0.25); navigator.vibrate?.(150); s.float(o.bat.chu, s.w / 2, s.h * 0.3, '#ffb0a0', vua(c2, o.bat.chu, 32, s.w * 0.86), 2); }
      if (o.dai) { const L = o.dai, L1 = `Chạy ${L.daChay}, qua ${max(1, L.tam.length)} khung ảnh`, tua = ve ? 'Chạy trọn cả buổi' : nghi ? 'Xin dừng, nhận lỗi rồi' : 'Bị tóm rồi'; L.ket(); s.finish(diem(c), `${ve ? o.ve.loi : nghi ? o.nghi!.loi : o.bat.loi}. ${L1}. Né ${c.vuot} chướng ngại, nhặt ${c.nho} ${o.tenNho}`, 3.4, ve, nghi ? o.nghi!.ket : undefined); if (!s.practice) this.tapLuc = [2.9, tua, o.nghi!.dan]; return; }
      const cao = ve ? `${o.ve.loi}` : `${o.bat.loi}. Còn ${max(1, Math.ceil(c.duong.dai - c.s))} mét nữa là tới nơi`; s.finish(diem(c), `${cao}. Né ${c.vuot} chướng ngại, nhặt ${c.nho} ${o.tenNho}`, ve && o.traDep ? 5.2 : 2.7, ve); }
  }
  private luiCu = false; private napLan = 1;
  /** Chỗ đặt chữ báo chặng: máy nằm ngang thì né thanh khoảng cách. */
  private get yNhan() { const { h, w } = this.s; return max(h * 0.27, (h < 620 || w < 360 ? 62 : 70) + 112); }
  /** Bắn súng phốc thì ngoái lại ghé mắt vào ống nhòm, ném tay thì nhìn cả người. */
  private get nhomLai() { return this.o.lai.k === 'sung'; }
  private get ngamDai() { return this.nhomLai ? 2.3 : 1.75; } /** Mấy giây sau khi hết ván thì lật tập ảnh ra. */ private tapLuc: [number, string, string] | null = null;
  /** Món vừa ném bay từ tay mình tới kẻ đuổi. */
  private bayVien(dt: number) { const v = this.vien; if (!v) return; this.bayT += dt; const { c } = this, k = min(1, this.bayT / this.bayDai), g = 1 + max(0, c.cach) * 0.36; v.position.set(lerp(c.x, this.bayTu, k), lerp(1.15, 0.6, k) + sin(k * PI) * (this.o.lai.k === 'sung' ? 0.15 : 0.7), -c.s + g * k); v.rotation.set(this.t * 13, this.t * 9, 0); if (k >= 1) { this.K.bo(v); this.vien = null; } }
  /** Ván chơi thử: tới gần chướng ngại thì thời gian chậm lại, mũi tên chỉ phải làm gì. Nhảy với cúi thì chỉ muộn hơn, để làm theo ngay là vừa khít. */
  private day() {
    const { c } = this; if (this.chi) { this.chi.t += 1; return; }
    for (const v of c.duong.vat) { const xa = v.s - c.s; if (v.xong || v.trung || xa < 1.3 || xa > (VAT[v.k].loai === 'cao' ? 4.3 : 2.8) || VAT[v.k].loai === 'nhe') continue; const key = `${v.hang}`; if (this.daChi.has(key)) continue; if (v.lan !== 9 && v.lan !== c.lan) continue; const l = VAT[v.k].loai; this.daChi.add(key); if ((l === 'thap' || l === 'ho') && c.y > 0.1) continue;
      const trong_ = [0, -1, 1].map((x) => x).filter((x) => abs(x - c.lan) === 1 && !c.duong.vat.some((q) => q.hang === v.hang && q.lan === x && VAT[q.k].loai === 'cao'))[0]; this.chi = l === 'thap' || l === 'ho' ? { chu: this.dungPhim ? 'Bấm ↑ để nhảy' : 'Bấm nút Nhảy', h: 2, t: 0 } : l === 'treo' ? { chu: this.dungPhim ? 'Bấm ↓ để cúi' : 'Bấm nút Cúi', h: 3, t: 0 } : { chu: this.dungPhim ? 'Bấm mũi tên để né' : (trong_ ?? 1) < c.lan ? 'Bấm mũi tên trái để né' : 'Bấm mũi tên phải để né', h: (trong_ ?? 1) < c.lan ? 0 : 1, t: 0 }; sfx.tick(); break; }
  }
  private dienMinh(dt: number, sv: number, ve: boolean) {
    const { c, me, K } = this, z = -sv; this.vet.push({ s: c.s, x: c.x, y: c.y }); if (this.vet.length > 240) this.vet.shift(); this.vaT = max(0, this.vaT - dt * 1.1);
    if (c.xong === 'dung') { const k = this.hetT; if (k < 0.9) { me.dat(c.x, 0, z, PI, dt); me.chay(dt, max(1.2, 6 * (1 - k))); } else { me.dat(c.x, 0, z, this.phia > 0 ? 2.25 : TAU - 2.25, dt, 6); me.dung(dt, this.t, k < 2.4 ? 'tho' : 'hai'); } me.net(k < 1.4 ? 'lo' : 'cuoi', 2); return; }
    if (c.xong === 'bat') { me.dat(c.x, 0, z, lerp(PI, this.phia > 0 ? 2.25 : TAU - 2.25, min(1, this.hetT * 1.6)), dt, 9); me.dung(dt, this.t, 'ngoi'); me.net(this.hetT > 0.9 ? 'cuoi' : 'ngac', 2); return; }
    if (ve) { const k = this.hetT; if (k < 1.3) { me.dat(lerp(c.x, 0, min(1, k)), 0, z, PI, dt); me.chay(dt, max(1.5, 7 * (1 - k / 1.4))); } else { const tra = !!this.o.traDep; me.dat(0, 0, z, tra && k > 1.9 ? PI - 0.75 : PI, dt, 8); me.dung(dt, this.t, k < 1.9 ? 'tho' : tra ? (k < 3.4 ? 'chi' : 'chum') : 'reo'); me.net(tra && k > 1.7 && k < 2.8 ? 'ngac' : 'cuoi', 2); } return; }
    if (this.mo_) { const m = this.mo_; if (c.mo) { m.m.position.set(c.x, c.y + 0.05, z + 0.05); m.m.rotation.set(clamp(c.vy * 0.03, -0.25, 0.25), clamp((c.x - c.lan * LAN) * 0.35, -0.4, 0.4), sin(this.t * 17) * 0.03); } else { m.t += dt; m.m.position.x += dt * 2.6; m.m.position.y = max(0.04, 0.6 * sin(min(PI, m.t * 4))); m.m.rotation.y += dt * 7; if (m.t > 1.4) this.boMo(); } }
    if (c.nap) { const l = c.nap.lan, k = min(1, this.napT * 3.2); me.dat(lerp(c.x, l * (ROM_X - 0.1), k), 0, lerp(-c.nap.s, -c.nap.s - ROM_S - 1.25, k), PI + l * 0.5, dt, 9); me.dung(dt, this.t, 'ngoi'); const nin = c.nap.nin && c.nap.sac <= 0; if (nin) for (const i of [0, 1]) me.tay[i].rotation.set(-1.75, 0, i ? -0.62 : 0.62); me.net(nin ? 'quyet' : 'lo', 2); return; }
    if (c.mo) { me.dat(c.x, c.y + 0.02, z, PI, dt, 20); me.dung(dt, this.t, 'ngoi'); me.than.position.y *= 0.72; for (const i of [0, 1]) { me.tay[i].rotation.set(c.y > 0.05 ? -2.7 : -1.15, 0, (i ? 1 : -1) * (c.y > 0.05 ? 0.5 : 0.12)); me.dui[i].rotation.set(-1.5, 0, (i ? 1 : -1) * 0.16); me.cang[i].rotation.set(0.5, 0, 0); } me.net(c.y > 0.05 ? 'ngac' : 'cuoi', 2); if (c.y <= 0) for (let i = 0; i < 2; i++) if (random() < dt * 45) K.tron.them(c.x + (random() - 0.5) * 0.7, 0.08, z + 0.5, (random() - 0.5) * 2, 0.8 + random() * 1.4, 2 + random() * 2, 0.08 + random() * 0.09, '#dcb98a', 0.5, 3); return; }
    const kr = 1 - min(1, dt * 5); this.ra = [this.ra[0] * kr, this.ra[1] * kr]; const ng = clamp((c.lan * LAN - c.x) * 0.24, -0.3, 0.3); me.dat(c.x + this.ra[0], c.y, z - this.ra[1], PI - ng * 1.4, dt, 20); me.net(c.vap > 0 ? 'khoc' : c.cach < 3.4 ? 'lo' : c.nhanh ? 'quyet' : 'cuoi', 2);
    if (c.vap > 0.4) me.vap(dt, this.t); else if (c.y > 0.02) me.nhay(dt, clamp(c.vy / 7, 0, 1)); else if (c.cui > 0) me.cui(dt); else me.chay(dt, c.v, { nghieng: ng, nhanh: +c.nhanh }); this.chan(dt, c.y <= 0 && c.cui <= 0 && c.vap <= 0);
    if (this.ngam?.cat) { me.ngoai(1); if (this.o.lai.k === 'sung') me.tay[1].rotation.set(1.35, 0, 0.5); else me.tay[1].rotation.set(-2.9, 0, 0.5); me.net('quyet', 2); } else if (this.vungN > 0) { const k = 1 - this.vungN / 0.3; me.ngoai(1 - k * 0.6); me.tay[1].rotation.set(lerp(-2.9, 1.2, k), 0, 0.5); }
    if (c.y <= 0 && random() < dt * (c.nhanh ? 40 : 16)) K.tron.them(c.x + (random() - 0.5) * 0.3, 0.06, z + 0.3, (random() - 0.5) * 0.8, 0.6 + random(), 1.5 + random(), 0.07 + random() * 0.08, K.dem ? '#8d95b5' : '#e2c296', 0.5, 2);
    if (this.depBay) { const d = this.depBay; d.t += dt; d.v[1] -= 16 * dt; d.m.position.x += d.v[0] * dt; d.m.position.y = max(0.05, d.m.position.y + d.v[1] * dt); d.m.position.z += d.v[2] * dt; d.m.rotation.x += dt * 14; d.m.rotation.z += dt * 9; if (d.t > 0.9) { K.bo(d.m); this.depBay = null; } }
  }
  private dienDuoi(dt: number, sv: number, ve: boolean) {
    const { c, o, K } = this; this.truot = max(0, this.truot - dt); { const lv = this.s.practice ? 0 : this.s.level, f = this.t * [2.6, 3.2, 3.9, 4.6][lv]; this.lang = this.ngam?.cat ? sin(f) * [0.55, 0.72, 0.85, 0.95][lv] + sin(f * 0.43 + 1) * 0.3 : this.lang * (1 - min(1, dt * 8)); } const g = 1.0 + max(0, c.cach) * 0.36, dau = ve ? c.duong.dai - 1.1 : c.xong ? sv - 0.85 : sv - g, chay = !c.xong || (ve && this.hetT < 0.5);
    if (this.choVao && (this.choVao.t += dt) > 0.7) this.choVao = null;
    if (c.nap) { // con đầu đàn đi vòng quanh đống rơm đánh hơi, mấy con kia chạy thẳng qua
      const n = c.nap, l = n.lan, dao = c.d.dao ?? 1, X = l * ROM_X, Z = -n.s - ROM_S, [b, zz] = choHit(dao, n.t), [b2, z2] = choHit(dao, n.t + 0.09), gan = ganHit(dao, n.t); o.duoi.forEach((d, i) => { if (!(d instanceof Cho)) return; if (i) { const a = -9 - i * 1.3 + this.napT * 8.5; d.hien(a < 26); d.dat(i % 2 ? 0.7 : -0.7, 0, -n.s - a, PI, dt, 20); d.phi(dt, 8, this.t, 0.5); return; } const v = Math.hypot(b2 - b, z2 - zz) / 0.09, huong = v > 0.3 ? Math.atan2(-l * (b2 - b), z2 - zz) : Math.atan2(l * (b - 0.1), -1.25 - zz); d.hien(true); d.dat(X - l * b, 0, Z + zz, huong, dt, this.napT < dt * 1.5 ? 99 : 9); if (v > 3.4) d.phi(dt, v, this.t, 0.2); else d.di(dt, v, this.t, 1, gan * 0.4); });
      if ((this.keu -= dt) <= 0) { this.keu = gan ? 0.26 : 0.5; phat('ne', { to: 0.12 + gan * 0.3, cao: 9 + random() * 3, ben: clamp(-l * b * 0.2, -0.5, 0.5) }); } if ((this.timLuc -= dt) <= 0) { this.timLuc = lerp(0.95, 0.42, max(gan, n.lo)); sfx.drum(0.16 + max(gan, n.lo) * 0.3); } return;
    }
    o.duoi.forEach((d, i) => {
      const cau = c.duong.cau, hep = !!cau && dau > cau[0] - 2 && dau - i < cau[1] + 1, s1 = dau - i * (hep ? 1.15 : 0.75) - (i ? 0.2 : 0), le = hep ? 0 : [0, 0.85, -0.85, 0.3][i] ?? 0, v = this.vet.find((q) => q.s >= s1) ?? this.vet[this.vet.length - 1]; if (d instanceof Nguoi && !c.xong) { const p = (v?.x ?? 0) > 0.4 ? -1 : (v?.x ?? 0) < -0.4 ? 1 : this.beNguoi; this.beNguoi = p; this.lechNguoi += (p * (i ? -0.95 : 0.95) - this.lechNguoi) * min(1, dt * 3); } let x = clamp((v?.x ?? 0) + (d instanceof Nguoi && !c.xong ? this.lechNguoi * (i % 2 ? -1 : 1) : c.xong ? le * 1.2 : le), -2.4, 2.4), y = v && v.y > 0 ? v.y * 0.9 : 0; const vao = this.choVao?.cho === d ? this.choVao.t / 0.7 : 1; if (vao < 1) x = lerp(d.root.position.x, x, vao * 0.3); if (!i) { x = clamp(x + this.lang, -2.5, 2.5); this.dichX = x; } if (c.xong === 'bat') y = 0; const z = vao < 1 ? lerp(d.root.position.z, -s1, vao * 0.35) : -s1;
      const qx = QUANH[i % 4][0] * this.phia, qz = QUANH[i % 4][1], hq = Math.atan2(-qx, -qz); // tóm được rồi thì xúm quanh, chừa phía máy quay
      if (d instanceof Cho) {
        const sua = max(0, sin(this.t * 9 + i * 2)) * (this.keu < 0.35 ? 1 : 0.35);
        if (ve && !i && o.traDep) { this.traDep(d, dt, sv); return; } if (!chay) { d.dat(ve ? 0.72 + i * 0.75 * (i % 2 ? -1.9 : 1) : c.x + qx, 0, ve ? -c.duong.dai + 0.3 + (i % 2) * 0.4 : -sv + qz, ve ? PI : hq, dt); d.ngoi(dt, this.t + i); if (c.xong === 'bat' && random() < dt * 5) K.tron.them(c.x + (random() - 0.5) * 0.5, 1.2, -sv, 0, 1.2, 0, 0.07, '#ff8fa6', 0.9, -0.6); } else if (this.dauDon > 0 && !i) { d.dat(x, sin(clamp(this.dauDon / 0.7, 0, 1) * PI) * 0.25, z, PI, dt, 30); d.lac(dt, this.t); } else if (this.truot > 0) { d.dat(x + sin(this.truot * 7) * 0.4, 0, z, PI + (1.1 - this.truot) * 8, dt, 30); d.truot(dt, this.t); if (random() < dt * 40) K.tron.them(x, 0.1, z, (random() - 0.5) * 4, 1 + random() * 2, -random() * 3, 0.07, '#6b4526', 0.6); } else { d.dat(x, y + (y > 0.05 ? 0.05 : 0), z, PI, dt, 18); d.phi(dt, c.v * (c.cach < 3 ? 1.15 : 1), this.t, sua); }
      } else {
        if (!chay) { d.dat(ve ? 0.75 - i * 1.5 : c.x + qx * 1.15, 0, ve ? -c.duong.dai + 0.3 : -sv + qz, ve ? PI : hq, dt); d.dung(dt, this.t, ve || (c.xong === 'dung' && this.hetT < 2.2) ? 'tho' : 'chong'); d.net(ve || c.xong === 'dung' ? 'cuoi' : 'gian', 2); } else if (this.truot > 0 || (this.dauDon > 0 && !i)) { d.dat(x, 0, z, PI, dt); d.vap(dt, this.t); d.net('ngac', 2); } else { d.dat(x, y, z, PI, dt, 18); if (y > 0.05) d.nhay(dt, 0.4); else d.chay(dt, c.v * 0.95, { gio: true }); d.net('gian', 2); }
      }
    });
    if (chay && !c.xong && o.nem && (this.nemT -= dt) <= 0) { this.nemT = 1 + random() * 1.6; const p = pick(o.duoi).root.position; phat('vut', { to: 0.35 }); for (let i = 0; i < 3; i++) K.tron.them(p.x, 1.2, p.z - 0.3, (random() - 0.5) * 2.4 + (c.x - p.x) * 0.3, 4.6 + random(), -(c.v + 5 + random() * 3), i ? 0.07 : 0.17, o.nem, 1.2, 9); }
    if (!chay) return; const gan = clamp(1.15 - c.cach / 13, 0.12, 1); if ((this.keu -= dt) <= 0) { this.keu = 0.5 + random() * (0.5 + c.cach * 0.07); const i = floor(random() * o.duoi.length), d = o.duoi[i]; if (d instanceof Cho && this.truot <= 0) phat('cho', { to: gan, cao: [1, -3, 3, -1][i] ?? 0, ben: clamp((d.root.position.x - c.x) / 4, -0.6, 0.6) }); else if (!(d instanceof Cho) && !this.bo) o.tieng?.(gan, clamp((d.root.position.x - c.x) / 4, -0.6, 0.6)); }
    if ((this.laLuc -= dt) <= 0) { this.laLuc = 3.2 + random() * 3.5; const d = o.duoi[0]; if (c.cach < 7) this.noiLoi(d, pick(o.la), 1.3); }
  }
  /** Hóa ra con chó đuổi theo chỉ để trả chiếc dép: nó ngậm dép ngồi trước mặt, một lúc thì nhả ra. */
  private traDep(d: Cho, dt: number, sv: number) {
    const { o, K } = this, T = this.hetT, gio = (k: number) => T >= k && T - dt < k, k = clamp((T - 0.5) / 1.3, 0, 1), q0 = k * k * (3 - 2 * k), dai = this.c.duong.dai; // chạy lại tận chỗ mình rồi ngồi xuống
    d.dat(lerp(0.5, 0.86, q0), 0, lerp(-dai + 1, -sv - 0.3, q0), k < 1 ? PI : PI + 0.75, dt, 7); if (k < 1) d.phi(dt, 6 * (1 - k * 0.6), this.t, 0); else d.ngoi(dt, this.t); if (!this.depCho && T < 3.2) { const q = new Clay(); q.at(0, 0, 0, PI / 2, 1.35, () => dep(q)); this.depCho = luoi(q, false); d.mom.add(this.depCho); this.me.mangDep(false, true); }
    if (gio(1.9)) this.noiLoi(this.me, o.traDep![0], 2); if (gio(3.2) && this.depCho) { d.mom.remove(this.depCho); this.depCho.position.set(d.root.position.x - 0.36, 0.05, d.root.position.z - 0.5); K.scene.add(this.depCho); this.depRoi = this.depCho; phat('cho', { to: 0.5, cao: 6 }); sfx.cuoi(); } if (gio(3.7) && this.ban[0]) this.noiLoi(this.ban[0].ng, o.traDep![1], 2);
  }
  private depRoi: ReturnType<typeof luoi> | null = null;
  /** Rời ván thì dọn mấy món tạm: chiếc dép vừa trả, tàu mo cau. */
  don() { this.boMo(); if (this.depRoi) this.K.bo(this.depRoi); else if (this.depCho) this.K.bo(this.depCho); this.depRoi = this.depCho = null; }
  private dienBan(dt: number, sv: number, ve: boolean) {
    const { c } = this; if (c.nap) { this.ban.forEach((b, i) => { b.ng.hien(!i); if (i) return; const l = c.nap!.lan; b.ng.dat(l * (ROM_X + 0.72), 0, -c.nap!.s - ROM_S - 1.1, PI + l * 0.2, dt, this.napT < dt * 1.5 ? 99 : 9); b.ng.dung(dt, this.t + 1, 'ngoi'); b.ng.net('lo', 2); if (this.napT - dt < 0.35 && this.napT >= 0.35) this.noiLoi(b.ng, pick(this.o.nap?.suyt ?? ['Suỵt!']), 1.3); }); return; }
    if ((this.banLuc -= dt) <= 0 && !c.xong && this.ban.length) { this.banLuc = 4 + random() * 4; this.noiLoi(pick(this.ban).ng, pick(this.o.ban)); if (random() < 0.4) sfx.cuoi(); }
    this.ban.forEach((b, i) => {
      const n = b.ng; if (b.pha === 'nga') { b.t += dt; n.dat(b.x, 0, -b.s, 0.4, dt, 12); n.dung(dt, this.t, 'ngoi'); n.net('khoc', 2); if (sv > b.s + 1.4) { b.pha = 'day'; b.t = 0; } if (!c.xong) return; }
      if (ve && this.hetT > 0.7) { b.x += ([-1.35, 1.35, -0.65][i] - b.x) * min(1, dt * 5); b.s += (sv + [0.2, 0.3, 1.1][i] - b.s) * min(1, dt * 4); n.dat(b.x, 0, -b.s, PI - [-0.25, 0.25, 0][i], dt, 7); n.dung(dt, this.t + i, this.hetT < 1.6 ? 'tho' : (['reo', 'mat', 'vay'] as const)[i]); n.net('cuoi', 2); return; }
      if (c.xong === 'dung') { /* tụm lại quanh mình, đứng phía xa máy quay */ const p = this.phia, tx = c.x - p * [1.15, 2.05, 1.5][i], ts = sv + [0.35, 0.1, -0.95][i], xa = hypot(tx - b.x, ts - b.s), di = min(1, (dt * 4.6) / max(0.01, xa)); b.x += (tx - b.x) * di; b.s += (ts - b.s) * di; const toi = xa < 0.25; n.dat(b.x, 0, -b.s, toi ? (p > 0 ? 2.3 : TAU - 2.3) : atan2(tx - b.x, b.s - ts), dt, 7); if (toi) n.dung(dt, this.t + i, this.hetT < 2.6 ? 'tho' : (['ngoi', 'mat', 'ngoi'] as const)[i]); else n.chay(dt, 4); n.net('cuoi', 2); return; }
      if (c.xong === 'bat') { b.s += dt * max(0, 5 - this.hetT * 5); n.dat(b.x, 0, -b.s, this.hetT > 0.8 ? 0 : PI, dt, 7); if (this.hetT > 0.9) { n.dung(dt, this.t + i, i % 2 ? 'mat' : 'chi'); n.net('cuoi', 2); } else n.chay(dt, 5); return; }
      const quaCau = !!c.duong.cau && sv > c.duong.cau[0] - 7 && sv < c.duong.cau[1] + 1, dich = sv + (quaCau ? [5.2, 3.9, 2.6][i] : b.lech + sin(this.t * 0.45 + i * 2) * 1.3), keo = clamp((dich - b.s) * 1.4, -c.v * 0.6, 4.5); b.s += (c.v + keo) * dt; if (abs(dich - b.s) > 9) b.s = dich; const cau = c.duong.cau; let xd = cau && b.s > cau[0] - 6 && b.s < cau[1] + 0.8 ? b.ben * 0.1 : b.ben * (i === 2 ? 2.2 : 2.35), nh = false, cu = false; for (const v of c.duong.vat) { const xa = v.s - b.s; if (xa > 5) break; if (xa < -2) continue; if (v.k === 'tru' && xa < 4.5) xd = b.ben * 0.45; if (v.k === 'lo' && xa > -0.7) { xd = v.lan * LAN; if (xa < 1.6) cu = true; } if (v.lan === 9 || abs(v.lan * LAN - b.x) < 0.5) { const l = VAT[v.k].loai; if ((l === 'thap' || l === 'ho') && xa > 0 && xa < 1.7) nh = true; if (l === 'treo' && xa < 1.6 && xa > -0.8) cu = true; } }
      b.x += clamp(xd - b.x, -dt * 7, dt * 7); if (nh && b.y <= 0) b.vy = 6.6; if (b.vy || b.y > 0) { b.vy -= 22 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; b.vy = 0; } } b.cui = cu ? 0.3 : max(0, b.cui - dt); n.dat(b.x, b.y, -b.s, PI, dt); if (b.y > 0.02) n.nhay(dt, 0.6); else if (b.cui > 0) n.cui(dt); else n.chay(dt, c.v + keo); n.net(i === 2 ? 'lo' : 'cuoi', 2);
    });
  }
  /** Chướng ngại ngay trước mặt thì nên bấm nút nào. Chỉ mách ở ván thử, mức Dễ và ván đầu của mức Trung bình. */
  private nen(): Lenh | null {
    const { c, s } = this; if (this.ngam?.cat) return null; if (this.chi) return (['trai', 'phai', 'nhay', 'cui'] as const)[this.chi.h]; if (!s.practice && s.level > (s.fresh ? 1 : 0)) return null; if (c.vap > 0) return null;
    { const nr = c.napLan !== 9 && c.duong.moc.find((m) => m.k === 'nap'); if (nr && nr.s - c.s < 11 && c.lan !== c.napLan) return c.napLan < c.lan ? 'trai' : 'phai'; }
    for (const v of c.duong.vat) { const xa = v.s - c.s; if (v.xong || v.trung || xa < 0.7) continue; if (xa > c.v * 0.95) break; if (v.lan !== 9 && v.lan !== c.lan) continue; const l = VAT[v.k].loai; if (l === 'nhe') continue; if (l === 'cao') { const q = [-1, 1, -2, 2].map((e) => c.lan + e).find((x) => abs(x) <= 1 && !c.duong.vat.some((u) => u.hang === v.hang && u.lan === x && VAT[u.k].loai === 'cao')); return q === undefined ? null : q < c.lan ? 'trai' : 'phai'; } if (xa > c.v * 0.62) return null; return l === 'treo' ? (c.cui > 0 ? null : 'cui') : c.y > 0.1 ? null : 'nhay'; }
    return null;
  }
  private veNut(g: Ctx) {
    const { c, s } = this, n = nutChay(s.w, s.h), nen = this.nen(), giu = new Set([...this.ngon.values()].map((q) => q.nut)), p = this.dungPhim; const ve = (k: Lenh, hinh: Hinh, chu?: string, them = {}) => veNutTron(g, n[k], { hinh, chu, bam: giu.has(k) || this.t - (this.bamLuc[k] ?? -9) < 0.14, sang: nen === k, ...them }, this.t);
    ve('trai', 'trai', undefined, { mo: c.lan < 0 }); ve('phai', 'phai', undefined, { mo: c.lan > 0 }); ve('nhay', 'len', 'Nhảy'); ve('cui', 'xuong', 'Cúi'); ve('nhanh', 'set', 'Nhanh', { bam: c.nhanh, vong: c.suc, mauVong: c.suc > 0.35 ? '#4d9a3c' : '#e88a1c', mo: c.suc <= 0.06, sang: !c.nhanh && c.cach < 3 && c.suc > 0.35, phim: p ? 'Shift' : '' }); { const co_ = duocNem(c), du = c.nho >= GIA_NEM; ve('nem', DO[this.o.lai.k].hinh, this.o.lai.chu, { mo: !co_ && !this.ngam, vong: du ? 1 - c.nemCho / NGHI_NEM : c.nho / GIA_NEM, mauVong: du ? '#e8a530' : '#b9ab8c', mauHinh: DO[this.o.lai.k].mau, bam: !!this.ngam, sang: co_ && c.cach < 4.2 && s.level < 2 && !this.ngam, phim: p ? 'Space' : '' }); }
  }
  /** Bản đồ chuyến chạy: mỗi chấm là một chặng, đầu bạn nhỏ chạy dần từ trái sang mái nhà bên phải. */
  private veBanDo(g: Ctx, x: number, y: number, W: number) {
    const { c } = this, ds = c.duong.chang; if (!ds || W < 120) return; let i = 0; while (i < ds.length - 1 && ds[i + 1].s <= c.s) i++; hop(g, x, y, W, 26, 9, 'rgba(255,253,246,.92)', 2.2); const x0 = x + 13, x1 = x + W - 24, ym = y + 13, cho = (s: number) => x0 + ((x1 - x0) * s) / c.duong.dai, xm = cho(min(c.s, c.duong.dai));
    g.lineCap = 'round'; for (const [m, d, b] of [['#2b1d15', 7, x1], ['#e4d6b8', 3.6, x1], ['#7fb552', 3.6, xm]] as const) { g.strokeStyle = m; g.lineWidth = d; g.beginPath(); g.moveTo(x0, ym); g.lineTo(b, ym); g.stroke(); }
    ds.forEach((q, k) => { if (!k) return; g.fillStyle = k <= i ? '#7fb552' : '#fff3dc'; g.strokeStyle = '#2b1d15'; g.lineWidth = 2; g.beginPath(); g.arc(cho(q.s), ym, 4.6, 0, TAU); g.fill(); g.stroke(); }); g.fillStyle = '#c23a24'; g.strokeStyle = '#2b1d15'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1 + 1, ym); g.lineTo(x1 + 9, ym - 8); g.lineTo(x1 + 17, ym); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff3dc'; g.beginPath(); g.rect(x1 + 3.5, ym, 11, 7); g.fill(); g.stroke();
    g.fillStyle = '#ffd23f'; g.lineWidth = 2.4; g.beginPath(); g.arc(xm, ym, 6.4 + sin(this.t * 6) * 0.7, 0, TAU); g.fill(); g.stroke();
  }
  /** Lúc nấp: thanh bị nghi, hơi còn lại, nút to để giữ mà nín thở. */
  private veNap(g: Ctx, y0: number) {
    const { s, c } = this, n = c.nap!, gan = ganHit(c.d.dao ?? 1, n.t), nin = n.nin && n.sac <= 0, R = co(s.w, s.h) * 1.55, cho = n.sac > 0 ? 'Hết hơi rồi!' : nin ? (gan ? 'Suỵt… nó đang ngửi' : 'Giữ hơi cho lúc nó tới') : gan ? 'NÍN THỞ MAU!' : this.napT < 1.6 ? 'Nấp im! Nó đánh hơi đấy' : 'Nó ra xa rồi, thở nhẹ thôi'; doNguy(g, s.w, s.h, max(gan * 0.55, n.lo), this.t);
    thanhDo(g, s, 'Nó sắp thấy', n.lo, n.lo > 0.6 ? '#d9382a' : '#e88a1c', `${Math.round(min(1, n.lo) * 100)}%`, { y: y0, t: this.t, nguy: n.lo > 0.6 }); const y = s.h < 480 ? y0 + 66 : s.h * 0.27; chuTo(g, cho, s.w / 2, y, vua(g, cho, gan && !nin ? 34 : 25, s.w * 0.88) + (gan && !nin ? sin(this.t * 16) * 1.5 : 0), gan && !nin ? '#ff6a4a' : nin ? '#b9f07c' : '#fffdf6');
    veNutTron(g, { x: s.w / 2, y: s.h - R - (s.h < 480 ? 12 : 34), r: R }, { hinh: 'nap', chu: nin ? 'Đang nín' : 'Nín thở', bam: nin, sang: gan > 0 && !nin && n.sac <= 0, vong: n.hoi, mauVong: n.hoi > 0.35 ? '#4d9a3c' : '#e8553a', phim: this.dungPhim ? 'Space' : '' }, this.t);
  }
  private dauHieu(g: Ctx, dt: number) {
    const { s, K, c, o } = this, y0 = s.h < 620 || s.w < 360 ? 62 : 70, nhom = !!this.ngam?.cat && this.nhomLai;
    if (nhom) { const n = this.ngam!, dung = abs(this.tam() - this.dichX) < [0.52, 0.46, 0.4, 0.34][s.practice ? 0 : s.level]; veOngNhom(g, s.w, s.h, { k: (n.t - 0.1) / 0.16, t: this.t, dung, ten: `${o.ten[0].toUpperCase()}${o.ten.slice(1)}`, xa: max(0.5, c.cach), chu: dung ? 'BUÔNG TAY!' : 'Kéo cho trúng vạch', gio: clamp(1 - n.t / this.ngamDai, 0, 1) }); s.prompt(''); }
    if (c.nap) this.veNap(g, y0);
    else if (!c.xong) {
      if (c.nhanh) gioTat(g, s.w, s.h, this.t); doNguy(g, s.w, s.h, clamp((3.6 - c.cach) / 3, 0, 1), this.t); const so = { pt: phanTram(c), giay: c.t, gan: c.cach < 3.4, suc: c.suc, nhanh: c.nhanh, toc: '', ten: o.ten, mau: 0, t: this.t, phai: o.dai && `Khung ${o.dai.so}` }; const gon = nhom && s.h < 480; /* màn nằm ngang thì ống nhòm choán hết, cất bớt bảng */ if (!gon) bangDuoi(g, s.w, y0, so, o.veDuoi, this.minh); if (!gon) { const coN = `${c.nho} ${o.tenNho}`; g.font = '700 13px "Be Vietnam Pro", sans-serif'; const wN = g.measureText(coN).width + 22, xN = max(12, (s.w - 380) / 2); hop(g, xN, y0 + 56, wN, 26, 9, 'rgba(255,253,246,.92)', 2.2); chuVua(g, coN, xN + wN / 2, y0 + 69.5, 13); this.veBanDo(g, xN + wN + 7, y0 + 56, min(380, s.w - 24) - wN - 7 - (s.w < 560 ? 68 : 0)); /* chừa chỗ cho thẻ tên người chơi */ if (o.dai) { if (!s.practice) { const chu = `Vùng ra: ${c.mang}`, w2 = g.measureText(chu).width + 20; hop(g, xN + wN + 6, y0 + 56, w2, 26, 9, c.mang ? 'rgba(255,253,246,.92)' : '#ffd9cf', 2.2); chuVua(g, chu, xN + wN + 6 + w2 / 2, y0 + 69.5, 13, c.mang ? undefined : '#b3261a'); } o.dai.ve(g, y0 + 54); } } this.veNut(g);
      if (this.ngam?.cat && !nhom) { // tâm ngắm nằm ngang chỗ kẻ đuổi, sát nhau thì đổi sang vàng
        const z = -c.s + 1 + max(0, c.cach) * 0.36, tx = this.tam(), dung = abs(tx - this.dichX) < [0.52, 0.46, 0.4, 0.34][s.practice ? 0 : s.level], m = dung ? '#ffd23f' : '#fffdf6', [px, py] = K.chieu(tx, 0.7, z), R = (dung ? 27 : 31) + sin(this.t * 12) * 2; for (const [q, d] of [['#2b1d15', 8], [m, 4]] as const) { g.strokeStyle = q; g.lineWidth = d; g.beginPath(); g.arc(px, py, R, 0, TAU); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(px + a * (R - 9), py + b * (R - 9)); g.lineTo(px + a * (R + 11), py + b * (R + 11)); } g.stroke(); }
        const q = 1 - this.ngam.t / 1.75, bx = clamp(px, 80, s.w - 80), by = py + R + 40; chuTo(g, dung ? 'BUÔNG TAY!' : 'Kéo để ngắm', bx, by - 14, dung ? 23 : 18, m); hop(g, bx - 55, by + 2, 110, 10, 5, '#e4d6b8', 2); hop(g, bx - 55, by + 2, max(8, 110 * q), 10, 5, '#e8a530', 2); s.prompt(''); }
      if (this.t < 1.5) { const k = min(1, this.t * 5), co = vua(g, o.hieu, 46, s.w * 0.9); g.save(); g.translate(s.w / 2 + sin(this.t * 42) * 3 * max(0, 1 - this.t), max(s.h * 0.3, y0 + 116)); g.scale(2 - k, 2 - k); g.globalAlpha = min(1, (1.5 - this.t) * 4) * k; chuTo(g, o.hieu, 0, 0, co, '#ff6a4a'); g.restore(); }
      if (this.nhanT > 0) { this.nhanT -= dt; const co = vua(g, this.nhan, 30, s.w * 0.9); g.globalAlpha = min(1, this.nhanT * 4); chuTo(g, this.nhan, s.w / 2, this.yNhan, co + sin(this.t * 12) * 1.2, '#ffd23f'); g.globalAlpha = 1; }
      if (this.chi) { muiTenTo(g, s.w / 2, s.h * 0.44, min(90, s.w * 0.2), this.chi.h, this.t); chuTo(g, this.chi.chu, s.w / 2, s.h * 0.44 + min(90, s.w * 0.2) + 26, vua(g, this.chi.chu, 26, s.w * 0.9), '#fff'); }
      else if (this.ngam?.cat) s.prompt(''); else if (s.fresh && !s.practice && c.t > 1.6 && c.t < 6) nhacNho(g, s, this.dungPhim ? `Mũi tên: né, ↑ nhảy, ↓ cúi, Shift chạy nhanh, Space ${o.lai.chu.toLowerCase()} ra sau` : 'Nút bên trái để né, nút bên phải để nhảy và cúi'); else if (this.t - this.batDau > 2.6) s.prompt('');
    }
    const tranh: { x: number; y: number; w: number; h: number }[] = []; for (const n of [...this.noi]) { n.t += dt; if (n.t > n.dai) { this.noi.splice(this.noi.indexOf(n), 1); continue; } if (this.ngam?.cat) continue; const p = n.ai.root.position, [x, y, tr] = K.chieu(p.x, p.y + n.ai.cao + 0.12, p.z); if (!tr) { if (n.ai === o.duoi[0]) bongNoi(g, n.chu, s.w * 0.34, s.h - 30, s.w, min(1, n.t * 6), y0 + 60, tranh); continue; } if (y < y0 + 40) continue; bongNoi(g, n.chu, clamp(x, 20, s.w - 20), min(y, s.h - 40), s.w, min(1, n.t * 6), y0 + 60, tranh); }
    if (this.vaT > 0 && !c.xong) { const [x, y] = K.chieu(c.x, 1.6, -c.s); for (let i = 0; i < 4; i++) { const a = this.t * 7 + (i / 4) * PI * 2; chuTo(g, '★', x + cos(a) * 26, y + sin(a) * 8, 15 * this.vaT + 3, '#ffd23f'); } }
  }
}
