// Luật của đoạn rượt đuổi, dùng chung cho bảy trò 9x, 2k. Không vẽ gì ở đây nên chạy thử được hàng nghìn ván để canh độ khó.
import { clamp } from '../../engine/util.ts';

const { abs, max, min, floor } = Math;
/** Xe và người gánh hàng bắt đầu đi khi còn cách chừng này mét. */
const DONG = 34;
/** Khoảng cách giữa hai làn, tính bằng mét. */
export const LAN = 1.5;
/** thap: nhảy qua; ho: nhảy qua; treo: cúi xuống; cao: phải sang làn khác; nhe: giẫm phải thì chậm lại một chút. */
export type Loai = 'thap' | 'ho' | 'treo' | 'cao' | 'nhe';
export type TenVat = 'rao' | 'rom' | 'bao' | 'cui' | 'xe' | 'chuoi' | 'chum' | 'ganh' | 'dap' | 'trau' | 'canh' | 'day' | 'muong' | 'bun' | 'ga' | 'thoc' | 'vach' | 'tru' | 'luy' | 'dat' | 'raocao' | 'lo' | 'sap' | 'thung' | 'bosong' | 'gay' | 'muongto';
/** `nua` là nửa bề dài dọc đường, `cao` là phải nhảy cao chừng nào. */
export const VAT: Record<TenVat, { loai: Loai; nua: number; cao?: number; ten: string }> = {
  rao: { loai: 'thap', nua: 0.1, cao: 0.55, ten: 'hàng rào tre' }, rom: { loai: 'thap', nua: 0.45, cao: 0.45, ten: 'đống rơm' }, bao: { loai: 'thap', nua: 0.3, cao: 0.42, ten: 'bao ngô' }, dat: { loai: 'thap', nua: 0.45, cao: 0.42, ten: 'đống đất' },
  cui: { loai: 'cao', nua: 0.45, ten: 'đống củi' }, xe: { loai: 'cao', nua: 1.5, ten: 'xe bò' }, chuoi: { loai: 'cao', nua: 0.45, ten: 'bụi chuối' }, chum: { loai: 'cao', nua: 0.4, ten: 'chum nước' }, ganh: { loai: 'cao', nua: 0.4, ten: 'gánh hàng rong' }, dap: { loai: 'cao', nua: 0.8, ten: 'xe đạp' }, trau: { loai: 'cao', nua: 0.5, ten: 'con trâu' },
  canh: { loai: 'treo', nua: 0.2, ten: 'cành cây thấp' }, day: { loai: 'treo', nua: 0.12, ten: 'dây phơi' }, muong: { loai: 'ho', nua: 0.75, ten: 'mương nước' },
  bun: { loai: 'nhe', nua: 0.8, ten: 'vũng bùn' }, ga: { loai: 'nhe', nua: 0.7, ten: 'đàn gà' }, thoc: { loai: 'nhe', nua: 1.4, ten: 'thóc đang phơi' },
  raocao: { loai: 'cao', nua: 0.2, ten: 'hàng rào tre' }, lo: { loai: 'treo', nua: 0.25, ten: 'lỗ rào' }, sap: { loai: 'cao', nua: 0.5, ten: 'sạp hàng' }, thung: { loai: 'thap', nua: 0.36, cao: 0.42, ten: 'thúng rau' },
  bosong: { loai: 'cao', nua: 0.35, ten: 'bờ sông' }, gay: { loai: 'ho', nua: 0.62, ten: 'nhịp cầu gãy' }, muongto: { loai: 'ho', nua: 1.35, ten: 'mương nước' },
  vach: { loai: 'cao', nua: 2.1, ten: 'lũy tre' }, tru: { loai: 'cao', nua: 0.45, ten: 'cổng làng' }, luy: { loai: 'cao', nua: 0.6, ten: 'lũy tre' },
};
export type TenDo = 'nho' | 'mia' | 'moi' | 'dep' | 'mo' | 'ky';
/** Một vật trên đường. `lan` là -1, 0, 1, hoặc 9 khi chắn ngang cả đường. */
export interface Vat { s: number; lan: number; k: TenVat; v: number; hang: number; xong: boolean; trung: boolean; so: number }
/** Đồ nhặt: `nho` là món lặt vặt ăn điểm, `mia` nước mía hồi sức, `moi` để ném lừa kẻ đuổi, `dep` là chiếc dép vừa tuột, `mo` là tàu mo cau để ngồi trượt xuống dốc đê, `ky` là kỷ vật của khung ảnh thứ `anh`. */
export interface Do { s: number; lan: number; y: number; k: TenDo; mat: boolean; anh?: number }
/** Chuyện vui dọc đường, chỉ để cười chứ không tính thắng thua. */
export interface Moc { s: number; k: 'dep' | 'nga' | 'them' | 're' | 'cua' | 'cong' | 'chang' | 'nap' | 'cau' | 'doc'; lan: number; xong: boolean }
/** `dai` là mét thứ mấy thì tới đích; cuộc chạy tính giờ thì để `XA` cho tới lúc gần hết giờ. */
export interface Duong { dai: number; vat: Vat[]; do: Do[]; moc: Moc[]; /** Độ cong của đường: [từ mét, cong bao nhiêu]. */ cong: [number, number][]; /** Lên dốc thì số âm, xuống dốc thì số dương, viết như `cong`. */ doc?: [number, number][]; /** Các chặng của chuyến chạy vòng quanh làng: bắt đầu từ mét nào. */ chang?: { s: number; k: string; ten: string }[]; /** Cầu tre: chỉ có một lối ở giữa, từ mét nào tới mét nào. */ cau?: [number, number]; /** Trượt mo cau tới mét nào thì hết dốc. */ moDen?: number }

/** Mỗi khúc cảnh dài chừng này mét, chặng nào cũng dài tròn khúc để cảnh đổi đúng chỗ. */
export const DOAN = 24;
/** Một chặng của chuyến chạy: mấy khúc, chướng ngại nào, cuối chặng có trò gì. */
export interface Chang { k: string; ten: string; n: number; hang: Partial<Record<KieuHang, number>>; vat: TenVat[]; nhip?: number; cuoi?: 'mo' | 'nap' | 'cau' }

/** Người chạy: mỗi bạn có một tài riêng. */
export interface Tai { nhay: number; ben: number; day: number; hut: number }
export const TAI: Tai[] = [{ nhay: 1, ben: 1, day: 0.86, hut: 0 }, { nhay: 1.05, ben: 1.2, day: 0.9, hut: 0 }, { nhay: 1, ben: 1.7, day: 0.98, hut: 0 }, { nhay: 1, ben: 1, day: 1.06, hut: 1 }];

export interface De {
  dai: number; v: number; /** Hai hàng chướng ngại cách nhau mấy giây. */ nhip: number;
  /** Kẻ đuổi cách mấy mét lúc đầu, nhanh bằng mấy lần mình, và mỗi phút nhanh thêm bao nhiêu. */ cach: number; duoi: number; them: number;
  hang: Partial<Record<KieuHang, number>>; vat: TenVat[]; tham?: number; /** Chạy qua nhiều chặng thì `hang` với `vat` lấy theo từng chặng. */ chang?: Chang[]; /** Lúc nấp trong rơm con chó đảo lại mấy lượt. */ dao?: number; /** Cuộc chạy dài: được vùng ra mấy lần. */ mang?: number;
}
export type KieuHang = 'mot' | 'hai' | 'thap' | 'ngang' | 'cui' | 'mem' | 'cong' | 'cua' | 're' | 'doi' | 'chui';

/** Rải chướng ngại. Hàng nào cũng chừa ít nhất một cách qua. */
export function taoDuong(d: De, r: () => number, day = false, dau = day ? 14 : 20, cuoi = 16): Duong {
  const vat: Vat[] = [], dos: Do[] = [], moc: Moc[] = [], cong: [number, number][] = [[0, 0]], co = (...k: TenVat[]) => k.filter((x) => d.vat.includes(x)), chon = <T,>(a: T[]) => a[floor(r() * a.length)], lan3 = () => floor(r() * 3) - 1;
  let hang = 0, s = dau, truoc: KieuHang | '' = '', trong_ = 0, coRe = false, coCong = false, doCuoi = 0, cuaCuoi = 0;
  const them = (k: TenVat, lan: number, o = 0, v = 0) => { vat.push({ s: s + o, lan, k, v, hang, xong: false, trung: false, so: floor(r() * 1e6) }); };
  const CAO = co('cui', 'chuoi', 'chum', 'xe', 'sap'), THAP = co('rao', 'rom', 'bao', 'dat', 'thung'), NGANG = co('rao', 'muong'), TREO = co('canh', 'day'), MEM = co('bun', 'ga', 'thoc');
  const dayNho = (lan: number, tu: number, n: number, cao = 0) => { for (let i = 0; i < n; i++) dos.push({ s: tu + i * 1.5, lan, y: 0.55 + (cao ? Math.sin(((i + 0.5) / n) * Math.PI) * cao : 0), k: 'nho', mat: false }); };
  const cao = () => { const c = r(); return c < 0.16 && d.vat.includes('ganh') ? 'ganh' : c < 0.28 && d.vat.includes('dap') ? 'dap' : chon(CAO); };
  const datCao = (lan: number, o = 0) => { const k = cao(); them(k, lan, o, k === 'ganh' ? 1.2 : k === 'dap' ? -2.6 : 0); };
  const tong = Object.values(d.hang).reduce((a, b) => a + b, 0), boc = (): KieuHang => { let x = r() * tong; for (const [k, n] of Object.entries(d.hang)) if ((x -= n) < 0) return k as KieuHang; return 'mot'; };
  const buoc: KieuHang[] = ['mot', 'thap', 'cui', 'hai', 'ngang', 'mem'];
  while (s < d.dai - cuoi) {
    let k = day ? buoc[hang % buoc.length] : boc(); if (!day && k === truoc && r() < 0.7) k = boc(); if ((k === 're' && (coRe || s < d.dai * 0.25 || s > d.dai - 75)) || (k === 'cong' && (coCong || s < d.dai * 0.3)) || (k === 'cua' && s - cuaCuoi < 60)) k = 'hai';
    if (k === 'cui' && !TREO.length) k = 'ngang'; if (k === 'mem' && !MEM.length) k = 'mot'; if ((k === 'ngang' || k === 'doi') && !NGANG.length) k = 'thap'; truoc = k; let buocS = d.v * d.nhip * (0.86 + r() * 0.3);
    if (k === 'mot') { const l = r() < 0.6 ? trong_ : lan3(); datCao(l); trong_ = l ? 0 : r() < 0.5 ? -1 : 1; if (r() < 0.6) dayNho(trong_, s - 2, 4); }
    else if (k === 'hai') { const l = lan3(); if (d.vat.includes('trau') && l && r() < 0.35) { them('trau', 0); them('trau', -l); vat[vat.length - 1].so = -1; } else for (const q of [-1, 0, 1]) if (q !== l) datCao(q, r() * 0.8); trong_ = l; dayNho(l, s - 2.5, 4); }
    else if (k === 'thap') { const l = lan3(), t = chon(THAP); for (const q of [-1, 0, 1]) if (q === l && r() < 0.55) them(chon(CAO.filter((x) => x !== 'xe')) ?? 'cui', q); else them(t, q); trong_ = l ? 0 : r() < 0.5 ? -1 : 1; if (r() < 0.6) dayNho(trong_, s - 3, 5, 1.05); }
    else if (k === 'ngang') { them(chon(NGANG), 9); if (r() < 0.65) dayNho(trong_, s - 3, 5, 1.05); }
    else if (k === 'cui') { them(chon(TREO), 9); if (r() < 0.6) dayNho(trong_, s - 2, 4); }
    else if (k === 'mem') { const l = lan3(), t = chon(MEM); them(t, l); if (r() < 0.45) them(t === 'thoc' ? 'thoc' : chon(MEM), l ? 0 : r() < 0.5 ? -1 : 1, r() * 1.2); buocS *= 0.8; }
    else if (k === 'cong') { coCong = true; moc.push({ s, k: 'cong', lan: 0, xong: false }); for (const q of [-1, 1]) them('tru', q); trong_ = 0; if (r() < 0.5 && THAP.length) them(chon(THAP), 0, 5.5); dayNho(0, s - 4, 6); }
    else if (k === 'cua') { const p = r() < 0.5 ? -1 : 1; cuaCuoi = s; moc.push({ s: s - d.v * 1.5, k: 'cua', lan: p, xong: false }); cong.push([s - d.v * 2, 0], [s - d.v * 0.8, p * 0.0052], [s + d.v * 0.9, p * 0.0052], [s + d.v * 2.2, 0]); them('luy', -p); them('luy', 0); trong_ = p; dayNho(p, s - 2, 4); }
    else if (k === 'chui') { const l = lan3(); for (const q of [-1, 0, 1]) them(q === l ? 'lo' : 'raocao', q); trong_ = l; dayNho(l, s - 5.5, 3); }
    else if (k === 'doi') { them(chon(NGANG), 9); s += d.v * 0.86; hang++; them(TREO.length && r() < 0.5 ? chon(TREO) : chon(NGANG), 9); trong_ = lan3(); }
    else { // ngã rẽ: giữa đường là lũy tre dài, trái là ngõ tắt lắm chướng ngại, phải là đường cái êm hơn mà không lời
      coRe = true; const L = 8; moc.push({ s: s - 11, k: 're', lan: r() < 0.5 ? -1 : 1, xong: false }); const tat = moc[moc.length - 1].lan; for (let i = 0; i < L; i++) { vat.push({ s: s + 2 + i * 4.2, lan: 0, k: 'vach', v: 0, hang, xong: false, trung: false, so: i }); }
      const s0 = s; for (let i = 0; i < 3; i++) { s = s0 + 5 + i * d.v * 1.32; hang++; them(i % 2 ? (TREO.length ? chon(TREO.filter((x) => x === 'canh')) ?? 'rao' : 'rao') : chon(THAP), tat); dayNho(tat, s + 2.4, 3); } s = s0 + 5 + d.v * 1.8; hang++; if (MEM.length) them('bun', -tat); s = s0 + L * 4.2; trong_ = tat;
    }
    if (!day && s - doCuoi > 52 && r() < 0.6) { doCuoi = s; dos.push({ s: s + buocS * 0.5, lan: lan3(), y: 0.6, k: r() < 0.5 ? 'mia' : 'moi', mat: false }); }
    s += buocS; hang++;
  }
  if (!day) for (let i = 1, n = floor(d.dai / 95); i <= n; i++) moc.push({ s: (d.dai * i) / (n + 1) + r() * 14, k: chon(['dep', 'nga', 'them', 'nga'] as const as unknown as Moc['k'][]), lan: lan3(), xong: false });
  if (!d.hang.cua) for (let q = 60; q < d.dai - 40; q += 70) { const p = (r() - 0.5) * 0.0036; cong.push([q, 0], [q + 18, p], [q + 40, p], [q + 58, 0]); }
  for (const m of moc) if (m.k === 'nga') for (let q = 0; q < 14; q++) { if (!vat.some((v) => (v.lan === 9 || v.lan === m.lan) && abs(v.s - m.s) < VAT[v.k].nua + 2.2)) break; m.s += 1; if (q % 5 === 4) m.lan = m.lan === 1 ? -1 : m.lan + 1; } // bạn ngã ở chỗ trống, không đè lên chướng ngại
  const nhat = dos.filter((o) => o.s < d.dai - 6 && !vat.some((v) => v.lan === o.lan && VAT[v.k].loai === 'cao' && abs(v.s - o.s) < VAT[v.k].nua + 0.7));
  // Xe đạp đi ngược, gánh hàng đi xuôi: lùi chỗ xuất phát để lúc gặp thì đúng ngay hàng của nó, không chắn lối của hàng khác
  for (const v of vat) if (v.v) v.s -= (v.v * DONG) / (d.v - v.v);
  vat.sort((a, b) => a.s - b.s); nhat.sort((a, b) => a.s - b.s); moc.sort((a, b) => a.s - b.s); cong.sort((a, b) => a[0] - b[0]); return { dai: d.dai, vat, do: nhat, moc, cong };
}
export const XA = 1e9;
/** Nối thêm một quãng dài `k.dai` mét vào con đường, bắt đầu từ mét `s0`; phần đã chạy qua thì bỏ đi cho nhẹ. Trả về những mốc vừa thêm để bày biển báo, cổng. */
export function noiDuong(d: Duong, k: Duong, s0: number, qua = -1e9): Moc[] {
  const giu = <T extends { s: number }>(a: T[], b: T[], dem = 60) => { const con = a.filter((x) => x.s > qua - dem); a.length = 0; a.push(...con, ...b.map((x) => ({ ...x, s: x.s + s0 }))); }, hang = 1 + d.vat.reduce((a, v) => max(a, v.hang), 0);
  for (const v of k.vat) v.hang += hang; giu(d.vat, k.vat); giu(d.do, k.do); const n = d.moc.filter((x) => x.s > qua - 60).length; giu(d.moc, k.moc);
  let i = 0; while (i < d.cong.length - 1 && d.cong[i + 1][0] < qua - 60) i++; const cong = d.cong.slice(i); d.cong.length = 0; d.cong.push(...cong, ...k.cong.map(([s, c]): [number, number] => [s + s0, c])); return d.moc.slice(n);
}
/** Đặt đích ở mét `dai`, dọn chướng ngại quanh đó. */
export function datDich(d: Duong, dai: number) { d.dai = dai; d.vat = d.vat.filter((v) => v.s < dai - 16); d.do = d.do.filter((o) => o.s < dai - 6); d.moc = d.moc.filter((m) => m.s < dai - 30); d.cong = [...d.cong.filter(([s]) => s < dai - 40), [dai - 30, 0]]; }

/** Mấy mét cuối chặng chừa ra cho trò riêng của chặng đó. */
const CHUA = { mo: 62, nap: 30, cau: 34 };
/** Chuyến chạy vòng quanh làng: nối các chặng lại, mỗi chặng một kiểu đường và một trò riêng ở cuối. */
export function taoHanhTrinh(d: De, r: () => number): Duong {
  const kq: Duong & { doc: [number, number][]; chang: NonNullable<Duong['chang']> } = { dai: 0, vat: [], do: [], moc: [], cong: [], doc: [[0, 0]], chang: [] }, ds = d.chang!; let s0 = 0;
  ds.forEach((g, i) => {
    const L = g.n * DOAN, het = s0 + L, H = (i + 1) * 1000, p = taoDuong({ ...d, hang: g.hang, vat: g.vat, nhip: d.nhip * (g.nhip ?? 1), dai: L - (g.cuoi ? CHUA[g.cuoi] : 0) }, r, false, i ? 11 : 20, i === ds.length - 1 ? 16 : g.cuoi ? 3 : 5), day = (lan: number, tu: number, n: number, y = 0.55) => { for (let q = 0; q < n; q++) kq.do.push({ s: tu + q * 1.6, lan, y, k: 'nho', mat: false }); }, ben = r() < 0.5 ? -1 : 1;
    const them = (k: TenVat, s: number, lan: number, h: number) => { kq.vat.push({ s, lan, k, v: 0, hang: H + h, xong: false, trung: false, so: floor(r() * 1e6) }); };
    for (const v of p.vat) kq.vat.push({ ...v, s: v.s + s0, hang: v.hang + H }); for (const o of p.do) kq.do.push({ ...o, s: o.s + s0 }); for (const m of p.moc) kq.moc.push({ ...m, s: m.s + s0 }); for (const [s, x] of p.cong) kq.cong.push([s + s0, x]); kq.cong.push([het - 0.1, 0]);
    kq.chang.push({ s: s0, k: g.k, ten: g.ten }); if (i) kq.moc.push({ s: s0 + 12, k: 'chang', lan: i, xong: false }); if (g.k === 'de') kq.doc.push([s0 - 8, 0], [s0 + 3, -0.0021], [s0 + 14, -0.0021], [s0 + 28, 0]);
    if (g.cuoi === 'mo') { // hai tàu mo cau nằm sẵn đầu dốc, trượt giữa mấy đống rơm rồi bay qua con mương dưới chân đê
      const a = het - 60, e = het - 3; kq.moDen = e; kq.moc.push({ s: a, k: 'doc', lan: 0, xong: false }); kq.do.push({ s: a + 4, lan: ben, y: 0.3, k: 'mo', mat: false }, { s: a + 9, lan: 0, y: 0.3, k: 'mo', mat: false }); day(ben, a + 14, 3); them('rom', a + 23, 0, 900); them('rom', a + 23.4, ben, 900); day(-ben, a + 21, 4); them('rom', a + 38, -ben, 901); them('rom', a + 38.3, 0, 901); day(ben, a + 36, 4); day(0, e - 5.5, 4, 1.5); them('muongto', e - 1.4, 9, 902); kq.doc.push([a + 5, 0], [a + 15, 0.0036], [e - 9, 0.0036], [e + 6, 0]);
    } else if (g.cuoi === 'nap') { kq.moc.push({ s: het - 17, k: 'nap', lan: ben, xong: false }); day(ben, het - 27, 5); }
    else if (g.cuoi === 'cau') { const b = het - DOAN; kq.cau = [b + 4.2, b + 19.8]; kq.moc.push({ s: b - 9, k: 'cau', lan: 0, xong: false }); them('bosong', b + 3.9, -1, 900); them('bosong', b + 3.9, 1, 900); day(0, b - 4, 5); them('gay', b + 10, 0, 901); day(0, b + 8.4, 3, 1.35); if ((d.dao ?? 1) > 1) { them('gay', b + 16, 0, 902); day(0, b + 14.4, 3, 1.35); } }
    // Chuyện vui dọc đường: tuột dép ngoài đồng, bạn vấp ngã, chó chợ nhập bọn
    const nga = (s: number) => { const m: Moc = { s, k: 'nga', lan: floor(r() * 3) - 1, xong: false }; for (let q = 0; q < 24 && kq.vat.some((v) => (v.lan === 9 || v.lan === m.lan) && abs(v.s - m.s) < VAT[v.k].nua + 2.2); q++) { m.s += 1; if (q % 6 === 5) m.lan = m.lan === 1 ? -1 : m.lan + 1; } kq.moc.push(m); };
    if (g.k === 'dong') { if (r() < 0.6) kq.moc.push({ s: s0 + L * 0.35, k: 'dep', lan: floor(r() * 3) - 1, xong: false }); nga(s0 + L * 0.62); } if (g.k === 'nha') nga(s0 + L * 0.45); if (g.k === 'cho') kq.moc.push({ s: s0 + 22, k: 'them', lan: ben, xong: false });
    s0 = het;
  });
  kq.dai = s0; kq.do = kq.do.filter((o) => !kq.vat.some((v) => v.lan === o.lan && VAT[v.k].loai === 'cao' && !v.v && abs(v.s - o.s) < VAT[v.k].nua + 0.6)); kq.vat.sort((a, b) => a.s - b.s); kq.do.sort((a, b) => a.s - b.s); kq.moc.sort((a, b) => a.s - b.s); kq.cong.sort((a, b) => a[0] - b[0]); kq.doc.sort((a, b) => a[0] - b[0]); return kq;
}
export const docTai = (d: Duong, s: number) => (d.doc ? congTai({ ...d, cong: d.doc }, s) : 0);
export const congTai = (d: Duong, s: number) => { const c = d.cong; let i = 0; while (i < c.length - 1 && c[i + 1][0] < s) i++; const a = c[i], b = c[i + 1]; if (!b) return a[1]; const k = clamp((s - a[0]) / max(0.01, b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); };

export type Su = { t: 'nhay' | 'cui' | 'lan' | 'dat' | 'hetsuc' | 'tangtoc' | 'gan' | 'keo' | 'tat' | 'den' | 'bat' | 'truot' | 'nem' | 'trung' | 'hut' | 'chui' | 'mo' | 'bay' | 'nap' | 'thoat' | 'lothay' | 'hutho' | 'rung' | /** Bị tóm mà vùng ra được. */ 'vung' } | { t: 'va' | 'giam' | 'vuot'; vat: Vat } | { t: 'nhat'; do: Do } | { t: 'moc'; moc: Moc };

export interface Chay {
  d: De; duong: Duong; tai: Tai; t: number; s: number; v: number; lan: number; x: number; y: number; vy: number; cui: number; vap: number; ngai: number; cham: number;
  suc: number; nhanh: boolean; cach: number; gan: number; choang: number; mat: 0 | 1; matLuc: number; nho: number; vuot: number; va: number; nang: number; xong: '' | 've' | 'bat' | 'dung'; nhayCho: number; cuiCho: number; truotTai: number[]; canh: number; chuoi: number; diemThuong: number; /** Ném ngược ra sau: còn bao lâu mới ném tiếp được, món đang bay còn mấy giây thì tới, có trúng không. */ nemCho: number; nemBay: number; nemTrung: boolean; nemDuoc: number; iv: number; id: number; im: number; ganNhat: number; /** Bạn vừa ngã phía trước, chạy sát qua thì kéo bạn dậy. */ nga: { s: number; lan: number } | null; /** Đang ngồi mo cau trượt tới mét này, 0 là không. */ mo: number; /** Đang nấp sau đống rơm. */ nap: Nap | null; napLan: number; /** Đã bay qua con mương dưới chân đê. */ daBay: boolean; /** Còn mấy lần bị túm áo mà vùng ra được. */ mang: number;
}
/**
 * Nấp sau đống rơm: con chó đánh hơi quanh đống rơm, nó tới gần thì phải nín thở.
 * `hoi` là hơi còn giữ được, `lo` đầy tới 1 thì nó phát hiện, `sac` là vừa hết hơi phải thở mạnh nên chưa nín lại được.
 */
export interface Nap { s: number; lan: number; t: number; dai: number; hoi: number; lo: number; nin: boolean; sac: number }
/** Đường con chó đi quanh đống rơm: [giây, cách tâm đống rơm về phía lòng đường, cách về phía sau]. Mình ngồi ở [0,1; -1,25]. */
const HIT: [number, number, number][][] = [
  [[0, 2.2, 9], [0.9, 1.7, 3.2], [1.6, 1.35, 1.7], [2.5, 1.6, -0.2], [3.4, 1.2, -1], [4.3, 2.3, 0.8], [5.4, 2.4, 6]],
  [[0, 2.2, 9], [0.9, 1.7, 3.2], [1.6, 1.35, 1.7], [2.5, 1.6, -0.2], [3.4, 1.2, -1], [4.2, 2.3, 0.8], [5.1, 2, 2.6], [5.9, 1, 1.6], [6.7, 1.5, -0.4], [7.6, 1.15, -1.15], [8.4, 2.3, 1.4], [9.3, 2.4, 6]],
];
const hitDai = (dao: number) => HIT[min(HIT.length, max(1, dao)) - 1];
export const choHit = (dao: number, t: number): [number, number] => { const h = hitDai(dao); let i = 0; while (i < h.length - 2 && h[i + 1][0] < t) i++; const a = h[i], b = h[i + 1], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), q = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; };
/** Con chó đang gần mình cỡ nào, 0 là xa, 1 là sát mũi. */
export const ganHit = (dao: number, t: number) => { const [b, z] = choHit(dao, t); return clamp((2 - Math.hypot(b - 0.1, z + 1.25)) / 0.6, 0, 1); };
function buocNap(c: Chay, dt: number, bao: (e: Su) => void) {
  const n = c.nap!, dao = c.d.dao ?? 1, g = ganHit(dao, n.t); n.t += dt; n.sac = max(0, n.sac - dt); const nin = n.nin && n.sac <= 0;
  if (nin) { n.hoi = max(0, n.hoi - dt / (dao > 1 ? 2.5 : c.d.nhip > 1.5 ? 4.2 : 3.2)); if (!n.hoi) { n.sac = 0.9; if (g > 0) n.lo += 0.4; bao({ t: 'hutho' }); } } else n.hoi = min(1, n.hoi + dt * 0.55);
  if (g > 0 && !nin) n.lo += dt * g * (dao > 1 ? 1.5 : 1.05); const thay = n.lo >= 1; if (!thay && n.t < n.dai) return;
  c.nap = null; c.ngai = 1.4; c.v = c.d.v * 0.6; c.choang = 0; c.s += 0.4; c.gan = 0; if (thay) { c.cach = min(max(c.cach, 3.8), 4.4); bao({ t: 'lothay' }); } else { c.cach = min(13, max(c.cach, 5) + 4); c.suc = 1; c.diemThuong += 40; bao({ t: 'thoat' }); }
}
export function taoChay(d: De, duong: Duong, tai: Tai, cach = d.cach): Chay {
  return { d, duong, tai, t: 0, s: 0, v: d.v * 0.7, lan: 0, x: 0, y: 0, vy: 0, cui: 0, vap: 0, ngai: 0, cham: 0, suc: 1, nhanh: false, cach, gan: 0, choang: 0, mat: 0, matLuc: 0, nho: 0, vuot: 0, va: 0, nang: 0, xong: '', nhayCho: 0, cuiCho: 0, truotTai: [], canh: 0, chuoi: 0, diemThuong: 0, nemCho: 0, nemBay: 0, nemTrung: false, nemDuoc: 0, iv: 0, id: 0, im: 0, ganNhat: 99, nga: null, mo: 0, nap: null, napLan: 9, daBay: false, mang: 0 };
}
const G = 23, VY = 7.35;
export const doi = (c: Chay, h: number, bao: (e: Su) => void) => { if (c.xong || c.nap || c.vap > 0.55) return; const l = clamp(c.lan + h, -1, 1), q = c.duong.cau; if (q && c.s > q[0] - 0.6 && c.s < q[1]) { bao({ t: 'rung' }); return; } if (l !== c.lan) { c.lan = l; c.canh = c.t; bao({ t: 'lan' }); } };
export const nhay = (c: Chay) => { c.nhayCho = 0.17; c.cuiCho = 0; };
export const cui = (c: Chay) => { if (c.mo) return; c.cuiCho = 0.2; c.nhayCho = 0; };

/** Mỗi lần ném tốn mấy món đang cầm, nghỉ mấy giây mới ném tiếp, trúng thì kẻ đuổi khựng mấy giây. */
export const GIA_NEM = 3, NGHI_NEM = 3.4, KHUNG = 0.36;
export const duocNem = (c: Chay) => !c.xong && !c.nap && !c.mo && c.nho >= GIA_NEM && c.nemCho <= 0 && c.nemBay <= 0 && c.vap <= 0;
/** Vừa chạy vừa ngoái lại ném vào kẻ đuổi. */
export const nemLai = (c: Chay, trung: boolean, bao: (e: Su) => void) => { if (!duocNem(c)) return false; c.nho -= GIA_NEM; c.nemCho = NGHI_NEM; c.nemBay = 0.16 + clamp(c.cach, 0, 12) * 0.014; c.nemTrung = trung; bao({ t: 'nem' }); return true; };

/** Cho ván chạy thêm `dt` giây. */
export function buocChay(c: Chay, dt: number, bao: (e: Su) => void) {
  if (c.xong) return; c.t += dt; const { d, duong } = c; if (c.nap) { buocNap(c, dt, bao); return; }
  // Ngồi mo cau: lao nhanh hơn hẳn, tới chân dốc thì bay qua mương; đụng phải thứ gì thì văng ra
  if (c.mo && (c.vap > 0 || c.s >= c.mo)) c.mo = 0; if (c.mo && !c.daBay && c.mo - c.s < 4.9) { c.daBay = true; c.vy = max(c.vy, 8.4); c.y = max(c.y, 0.001); bao({ t: 'bay' }); }
  // Tốc độ: vấp thì khựng rồi lấy đà lại
  c.vap = max(0, c.vap - dt / c.tai.day); c.ngai = max(0, c.ngai - dt); c.cham = max(0, c.cham - dt); const muonNhanh = c.nhanh && c.suc > 0 && c.vap <= 0;
  if (muonNhanh) { c.suc = max(0, c.suc - (dt * 0.4) / c.tai.ben); if (!c.suc) { c.nhanh = false; bao({ t: 'hetsuc' }); } } else c.suc = min(1, c.suc + dt * 0.045);
  const dich = c.mo ? d.v * 1.42 : d.v * (c.vap > 0 ? 0.3 + (1.15 - min(1.15, c.vap)) * 0.32 : c.cham > 0 ? c.nang : 1) * (muonNhanh ? 1.27 : 1) * (c.mat ? 0.955 : 1); c.v += (dich - c.v) * min(1, dt * (dich < c.v ? 14 : 5)); c.s += c.v * dt;
  c.x += clamp(c.lan * LAN - c.x, -dt * 11.5, dt * 11.5);
  // Nhảy và cúi, bấm sớm một chút vẫn nhận
  c.nhayCho = max(0, c.nhayCho - dt); c.cuiCho = max(0, c.cuiCho - dt); const dat = c.y <= 0;
  if (dat && c.nhayCho > 0 && c.vap <= 0.5) { c.vy = VY * c.tai.nhay; c.y = 0.001; c.cui = 0; c.nhayCho = 0; bao({ t: 'nhay' }); }
  else if (c.cuiCho > 0 && c.vap <= 0.5) { if (dat) { c.cui = 0.66; c.cuiCho = 0; bao({ t: 'cui' }); } else c.vy = min(c.vy, -11); }
  if (c.y > 0) { c.vy -= G * dt; c.y += c.vy * dt; if (c.y <= 0) { c.y = 0; c.vy = 0; bao({ t: 'dat' }); } } c.cui = max(0, c.cui - dt);
  // Đụng chướng ngại
  while (c.iv < duong.vat.length && duong.vat[c.iv].xong) c.iv++;
  for (let i = c.iv; i < duong.vat.length; i++) {
    const v = duong.vat[i]; if (v.xong) continue; if (v.s - c.s < DONG && v.v) v.s += v.v * dt; const u = VAT[v.k], xa = v.s - c.s; if (xa > 9) { if (xa > 40) break; continue; }
    if (xa < -(u.nua + 0.3)) { v.xong = true; if (!v.trung && !(v.k === 'vach' && v.so !== 7)) { const kia = duong.vat.some((q) => q !== v && q.hang === v.hang && (!q.xong || q.trung)); if (v.k === 'vach' && !kia) { const m = duong.moc.find((q) => q.k === 're' && abs(q.s - v.s) < 60); if (m && c.lan === m.lan) { c.cach += 2.2; c.diemThuong += 30; bao({ t: 'tat' }); } } if (!kia) { c.vuot++; c.chuoi++; bao({ t: 'vuot', vat: v }); if (v.k === 'lo') { c.choang = max(c.choang, 0.5 + (v.so % 3) * 0.2); bao({ t: 'chui' }); } } if (v.k === 'bun' && abs(c.x - v.lan * LAN) < 0.8) c.truotTai.push(v.s); } continue; }
    if (v.trung || abs(xa) > u.nua + 0.2 || (v.lan !== 9 && abs(c.x - v.lan * LAN) > (u.loai === 'nhe' ? 0.7 : 0.82))) continue;
    const qua = u.loai === 'thap' ? c.y > (u.cao! * 0.72) / c.tai.nhay ** 3 : u.loai === 'ho' ? c.y > 0.02 || abs(xa) > u.nua * 0.72 : u.loai === 'treo' ? c.cui > 0 && c.y < 0.35 : u.loai === 'nhe' ? c.y > 0.06 : false; if (qua || (c.mo && u.loai === 'nhe')) continue;
    if (u.loai === 'nhe') { v.trung = true; c.cham = v.k === 'bun' ? 0.55 : 0.4; c.nang = v.k === 'bun' ? 0.52 : 0.72; c.chuoi = 0; if (v.k === 'thoc') c.diemThuong -= 5; bao({ t: 'giam', vat: v }); continue; }
    if (c.ngai > 0) { v.trung = true; continue; }
    v.trung = true; c.va++; c.chuoi = 0; c.vap = 1.15; c.ngai = 1.7; c.nhanh = false; c.y = max(0, c.y); for (const q of duong.vat) if (q.hang === v.hang) q.trung = true;
    if (u.loai === 'cao') { const ben = [0, -1, 1].map((l) => ({ l, bi: duong.vat.some((q) => !q.xong && VAT[q.k].loai === 'cao' && (q.lan === l || q.lan === 9) && abs(q.s - c.s) < VAT[q.k].nua + 2.4), xa: abs(l - c.lan) })).filter((q) => !q.bi).sort((a, b) => a.xa - b.xa)[0]; if (ben) c.lan = ben.l; }
    bao({ t: 'va', vat: v });
  }
  // Nhặt đồ
  while (c.id < duong.do.length && (duong.do[c.id].mat || duong.do[c.id].s < c.s - 1)) c.id++;
  for (let i = c.id; i < duong.do.length; i++) { const o = duong.do[i]; if (o.s > c.s + 1.2) break; if (o.mat || abs(o.s - c.s) > 0.75 || abs(o.lan * LAN - c.x) > (c.tai.hut ? 1.75 : 0.85) || abs(o.y - (c.y + 0.55)) > (c.tai.hut ? 1.3 : 0.95)) continue; o.mat = true; if (o.k === 'nho') c.nho++; else if (o.k === 'mia') { c.suc = min(1, c.suc + 0.55); } else if (o.k === 'moi') { c.choang = max(c.choang, 1.15); } else if (o.k === 'mo') { if (!c.mo) { c.mo = duong.moDen ?? c.s + 30; c.cui = 0; c.nhanh = false; bao({ t: 'mo' }); } } else if (o.k === 'ky') c.diemThuong += 40; else c.mat = 0; bao({ t: 'nhat', do: o }); }
  while (c.im < duong.moc.length && duong.moc[c.im].s < c.s + 14) { const m = duong.moc[c.im++]; m.xong = true; if (m.k === 'dep') { if (!c.mat) { c.mat = 1; c.matLuc = c.t; duong.do.push({ s: c.s + d.v * 2.6, lan: m.lan, y: 0.35, k: 'dep', mat: false }); duong.do.sort((a, b) => a.s - b.s); c.id = 0; } else continue; } if (m.k === 'nga') { if (c.nga) continue; c.nga = { s: m.s, lan: m.lan }; } if (m.k === 'chang') { c.suc = min(1, c.suc + 0.3); c.diemThuong += 20; } if (m.k === 'nap') { c.napLan = m.lan; } bao({ t: 'moc', moc: m }); }
  if (c.nga && c.s >= c.nga.s - 0.3) { if (abs(c.x - c.nga.lan * LAN) < 0.95 && c.vap <= 0 && c.s < c.nga.s + 0.8) { c.nga = null; c.diemThuong += 25; c.cach += 0.7; bao({ t: 'keo' }); } else if (c.s > c.nga.s + 0.8) c.nga = null; }
  // Tới đống rơm mà đang ở đúng bên thì chui vào nấp
  const nr = c.napLan !== 9 && duong.moc.find((q) => q.k === 'nap'); if (nr && c.s >= nr.s) { if (c.lan === nr.lan && abs(c.x - nr.lan * LAN) < 0.7 && c.vap <= 0 && c.y <= 0) { c.nap = { s: nr.s, lan: nr.lan, t: 0, dai: hitDai(d.dao ?? 1).at(-1)![0], hoi: 1, lo: 0, nin: false, sac: 0 }; c.napLan = 9; c.nhanh = false; c.cui = 0; bao({ t: 'nap' }); return; } if (c.s > nr.s + 1) c.napLan = 9; }
  // Kẻ đuổi
  c.nemCho = max(0, c.nemCho - dt); if (c.nemBay > 0 && (c.nemBay -= dt) <= 0) { c.nemBay = 0; if (c.nemTrung) { c.choang = max(c.choang, KHUNG); c.nemDuoc++; c.diemThuong += 25; } bao({ t: c.nemTrung ? 'trung' : 'hut' }); }
  c.choang = max(0, c.choang - dt); for (const q of c.truotTai) if (c.s - c.cach >= q) { c.truotTai.splice(c.truotTai.indexOf(q), 1); c.choang = max(c.choang, 0.75); bao({ t: 'truot' }); break; }
  const vd = c.choang > 0 ? d.v * 0.25 : d.v * (d.duoi + (d.them * c.t) / 60) * (c.cach > 13 ? 1 + (c.cach - 13) * 0.035 : c.cach < 2.2 ? 0.965 : 1); c.cach += (c.v - vd) * dt; c.ganNhat = min(c.ganNhat, c.cach);
  if (c.cach < 3.4 && c.gan === 0) { c.gan = 1; bao({ t: 'gan' }); } else if (c.cach > 5 && c.gan) c.gan = 0;
  if (c.cach <= 0.3 && c.mang > 0) { c.mang--; c.cach = d.cach * 0.85; c.choang = 0.8; c.suc = max(c.suc, 0.6); c.ngai = max(c.ngai, 1.7); c.gan = 0; bao({ t: 'vung' }); return; }
  if (c.cach <= 0.3) { c.xong = 'bat'; bao({ t: 'bat' }); return; }
  if (c.s >= duong.dai) { c.xong = 've'; bao({ t: 'den' }); }
}
/** Khoảng cách hiện trên thanh, từ 0 đến 100. */
export const phanTram = (c: Chay) => Math.round(clamp(c.cach / 14, 0, 1) * 100);
export const diem = (c: Chay) => max(0, floor(c.s * 0.5) + c.vuot * 10 + c.nho * 5 + c.diemThuong);
