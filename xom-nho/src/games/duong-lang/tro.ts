// Khung chung của các trò 9x, 2k: màn một riêng của từng trò, rồi tới đoạn rượt đuổi dùng chung.
import { nhacDoan } from '../../am/phoi.ts';
import { kid, type Ctx } from '../../art/figures.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../../engine/shell.ts';
import { datThoi } from '../../stories/nguoi-chuyen.ts';
import type { Vung } from './canh.ts';
import type { ChayDai } from './chay-dai.ts';
import { BAN_CHAY, CuocChay, type TroChay } from './cuoc-chay.ts';
import { KhungDuong, TROI } from './khung-duong.ts';
import type { De } from './luat-chay.ts';
import { Cho, Nguoi, type Dang, type GiongCho } from './nguoi3d.ts';

/** Kết quả màn một mang sang đoạn chạy: được thêm bao nhiêu mét, bao nhiêu điểm, mấy món đã có trong tay. */
export interface Xong { cach: number; thuong: number; nho?: number; nhanh?: number; duoi?: (Cho | Nguoi)[]; dan?: Cho[] }
export interface Man1 {
  xong: Xong | null; frame(dt: number, c: Ctx): void; /** Cảnh sau bảng chọn mức. */ nghi(t: number, dt: number): void;
  down?(x: number, y: number, n: number): void; move?(x: number, y: number, n: number): void; up?(x: number, y: number, ok: boolean, n: number): void; phim?(x: number, y: number): void; space?(d: boolean): void; /** Shift là `nhanh`, Ctrl là `cui`, E là `them`. */ phu?(k: 'nhanh' | 'cui' | 'them', d: boolean): void; don?(): void; /** Cảnh màn đầu nối liền với đường chạy: để đó tới khi chạy qua chừng này mét mới dọn. */ donSau?: number; soi?(): Record<string, unknown>;
}
/** Đồ nghề đưa cho màn một: sân khấu, mình là ai, bạn là ai. */
export interface Canh { s: Stage; K: KhungDuong; me: Nguoi; minh: number; ban: { ng: Nguoi; i: number }[]; muc: number; lanDau: boolean; nguoi(k: string, d: Dang): Nguoi; cho(k: string, g: GiongCho): Cho; /** Cuộc chạy tính giờ, chỉ trò nào có `dai` mới có. */ dai: ChayDai | null }
export interface KichBan { de: [De, De, De, De]; thu: De; vung: (muc: number) => Vung[]; /** Trò chạy qua nhiều chặng thì kể rõ từng khúc 24 mét là cảnh nào. */ khuc?: (muc: number) => Vung[]; man1: (c: Canh) => Man1; chay: (c: Canh, x: Xong) => TroChay; /** Trò chạy tính giờ: dựng đường dài thay cho các vùng. `muc` chỉnh đề theo số phút. */ dai?: (c: Canh, de: De) => ChayDai; /** Năm xảy ra chuyện, để người đứng trong cảnh mặc đồ thời đó. */ nam?: number }

interface SanKhau { K: KhungDuong; be: Nguoi[]; khac: Map<string, Nguoi | Cho>; xem: Set<number>; /** Dọn cảnh màn đầu của ván trước. */ don: (() => void) | null; /** Đoạn chạy của ván trước. */ chay?: CuocChay | null; /** Dọn khung ảnh, đèn, mưa của cuộc chạy dài. */ donDai: (() => void) | null }
let san: SanKhau | null = null;
/** Tấm nháp một chấm: lúc chạy bù thì chữ và nút vẽ vào đây, không hiện ra. */
const nhap = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;

export function taoTro(kb: KichBan) {
  return (s: Stage): Game => {
    const S = (san ??= ((): SanKhau => { const K = new KhungDuong(s.khung); return { K, be: BAN_CHAY.map((b) => K.nguoi(b.dang)), khac: new Map(), xem: new Set(), don: null, donDai: null }; })()), { K } = S, muc = s.practice ? 0 : Math.min(3, s.level), de = { ...(s.practice ? kb.thu : kb.de[muc]) }, minh = s.kieu;
    if (s.nhuong) { de.cach += s.nhuong * 1.5; de.nhip *= 1 + s.nhuong * 0.08; }
    S.don?.(); S.don = null; S.chay?.don(); S.chay = null; S.donDai?.(); S.donDai = null; nhacDoan(null); K.anDuong = K.anSau = false; K.co(s.w, s.h); K.doiTroi(s.canh); K.datDuong(null); datThoi(kb.nam); K.anhLua(0); const vs = kb.vung(s.practice ? 0 : muc), kh = de.chang && kb.khuc?.(muc), dai = de.dai; if (!kb.dai) K.doiVung((i) => (kh ? kh[Math.max(0, Math.min(kh.length - 1, i))] : i < 0 ? vs[0] : i * 24 > dai - 50 ? vs[vs.length - 1] : vs[Math.min(vs.length - 1, Math.floor((i * 24) / (dai / vs.length)))]), dai);
    for (const n of S.be) { n.hien(false); n.mangDep(true, true); n.root.rotation.set(0, 0, 0); n.thang(); } for (const n of S.khac.values()) n.hien(false);
    K.nhanVat = S.be[minh]; K.tamNhin = null; const C: Canh = { dai: null, s, K, me: S.be[minh], minh, muc, lanDau: !S.xem.has(muc), ban: [0, 1, 2, 3].filter((i) => i !== minh).map((i) => ({ ng: S.be[i], i })),
      nguoi(k, d) { let n = S.khac.get(k) as Nguoi | undefined; if (!n) { n = K.nguoi(d); S.khac.set(k, n); } n.hien(true); return n; }, cho(k, g) { let n = S.khac.get(k) as Cho | undefined; if (!n) { n = K.cho(g); S.khac.set(k, n); } n.hien(true); return n; } };
    C.me.hien(true); for (const b of C.ban) b.ng.hien(true); C.dai = kb.dai?.(C, de) ?? null; const m1 = kb.man1(C); S.donDai = () => C.dai?.don(); S.don = () => { m1.don?.(); K.donThu(); }; { const hien = new Set([...S.khac.values()].filter((n) => n.root.visible)), t = kb.chay(C, { cach: 0, thuong: 0 }); for (const n of S.khac.values()) if (!hien.has(n)) n.hien(false); K.lamAm([...de.vat, ...(de.chang ?? []).flatMap((g) => g.vat)], [...Object.keys(de.hang), ...(de.chang ?? []).flatMap((g) => Object.keys(g.hang))], { nho: t.nho, moi: t.moi }); } let chay: CuocChay | null = null, truoc = 0, duHinh = false;
    const vao = () => { const x = m1.xong!; if (!m1.donSau) { S.don?.(); S.don = null; } K.anDuong = false; de.duoi *= x.nhanh ?? 1; const t = kb.chay(C, x); if (x.duoi) t.duoi = x.duoi; chay = new CuocChay(s, K, t, de, C.me, minh, C.ban, Math.max(3.4, de.cach + x.cach), x.dan); S.chay = chay; chay.c.diemThuong = x.thuong; chay.c.nho = x.nho ?? 0; S.xem.add(muc); };
    const buoc = (dt: number, c: Ctx) => { if (!chay) { m1.frame(dt, c); if (m1.xong) vao(); return; } if (S.don && chay.c.s > (m1.donSau ?? 0)) { S.don(); S.don = null; } chay.frame(dt, c); };
    return {
      nhieuNgon: true,
      layout() { K.co(s.w, s.h); }, phong(z) { K.phong = z; },
      paint(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h), o = TROI[s.canh]; g.addColorStop(0, o.tren); g.addColorStop(0.5, o.chan); g.addColorStop(1, '#c79a66'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
      frame(dt, c) {
        if (!dt) { const now = performance.now(); if (!K.xayDan() || now - truoc < 40) { if (truoc) return; } else K.amDan(); const t = now / 1000, d = truoc ? Math.min(0.1, (now - truoc) / 1000) : 0.04; truoc = now; if (chay) { chay.K_ve(); return; } m1.nghi(t, d); return; }
        if (!duHinh) { while (!K.xayDan()); duHinh = true; } truoc = 0;
        buoc(dt, c);
      },
      bu(dt) { if (!duHinh) return; K.khongVe = true; buoc(dt, nhap); K.khongVe = false; },
      down(x, y, n) { if (chay) chay.down(x, y, n); else m1.down?.(x, y, n); }, move(x, y, n) { if (chay) chay.move(x, y, n); else m1.move?.(x, y, n); }, up(x, y, ok, n) { if (chay) chay.up(x, y, ok, n); else m1.up?.(x, y, ok, n); },
      phim(x, y) { if (chay) chay.phim(x, y); else m1.phim?.(x, y); }, space(d) { if (!chay) m1.space?.(d); else chay.nemPhim(d); }, phu(k, d) { if (!chay) { m1.phu?.(k, d); return; } if (k === 'nhanh') chay.nhanh(d); else if (d && k === 'cui') chay.lam('cui'); },
      chup(c, w, h) { K.chup(c, w, h); if (chay) C.dai?.chup(c, w, h); }, cham() { K.cham(); }, soi() { return { pha: chay ? 'chay' : 'man1', c: chay?.c, m: m1.soi?.() }; },
    };
  };
}

/** Bốn bạn để chọn, bốn kiểu trời: trò nào cũng giống nhau. */
export function thongTin(o: Omit<Info, 'part' | 'stats' | 'auto' | 'goals' | 'kieu' | 'canh' | 'luotGiay' | 'unit' | 'nen'> & { nenNgay?: Info['nen']; stats?: Info['stats'] }): Info {
  return { ...o, part: 'tho', stats: o.stats ?? ['mét nữa', 'điểm'], auto: false, goals: [1, 1, 1, 1], luotGiay: 0, unit: 'điểm', canh: TROI.slice(0, 4).map((t) => t.ten), nen: (k) => (k === 3 ? 'dem' : o.nenNgay ? o.nenNgay(k) : 'lang'),
    nhuongText: () => 'Ván sau người đuổi xuất phát xa hơn, chướng ngại thưa ra một chút',
    kieu: BAN_CHAY.map((b, i) => ({ ten: b.ten, loi: b.loi, hinh: (c: Ctx, w: number, h: number) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9dcf0'); g.addColorStop(0.62, '#f8ecc4'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#cf9f6a'; c.beginPath(); c.moveTo(w * 0.2, h * 0.62); c.lineTo(w * 0.8, h * 0.62); c.lineTo(w * 1.2, h); c.lineTo(-w * 0.2, h); c.fill(); c.fillStyle = '#8fb657'; c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w * 0.2, h * 0.62); c.lineTo(-w * 0.2, h); c.lineTo(0, h); c.fill(); c.beginPath(); c.moveTo(w, h * 0.62); c.lineTo(w * 0.8, h * 0.62); c.lineTo(w * 1.2, h); c.fill(); kid(c, w / 2, h * 1.02, h * 0.94, NGUOI[i].look, { view: 'front', stride: 0.6, running: i === 2, arm: [0.9, 0.7, 0.4, 0.8][i], mood: 'cuoi' }); } })) };
}
/** Mở trò; máy không vẽ được 3D thì mời sang trò khác thay vì để trang trắng. */
export function moTro(root: HTMLElement, info: Info, kb: KichBan, ten: string) {
  try { const off = play(root, info, taoTro(kb)); return () => { off(); san?.donDai?.(); san?.K.stop(); san = null; datThoi(); }; } catch (e) { console.warn(e); san = null; root.innerHTML = `<main class="page"><h1>${ten}</h1><p class="lead">Máy này chưa mở được cảnh 3D. Mình ra sân đình chơi trò khác nhé, vui không kém!</p><a class="btn main" href="#/san-dinh">Ra sân đình</a></main>`; }
}
