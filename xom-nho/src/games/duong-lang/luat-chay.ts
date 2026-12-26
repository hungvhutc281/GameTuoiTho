// Luật của đoạn rượt đuổi, dùng chung cho sáu trò 9x, 2k. Không vẽ gì ở đây nên chạy thử được hàng nghìn ván để canh độ khó.
import { clamp } from '../../engine/util.ts';

const { abs, max, min, floor } = Math;
/** Xe và người gánh hàng bắt đầu đi khi còn cách chừng này mét. */
const DONG = 34;
/** Khoảng cách giữa hai làn, tính bằng mét. */
export const LAN = 1.5;
/** thap: nhảy qua; ho: nhảy qua; treo: cúi xuống; cao: phải sang làn khác; nhe: giẫm phải thì chậm lại một chút. */
export type Loai = 'thap' | 'ho' | 'treo' | 'cao' | 'nhe';
export type TenVat = 'rao' | 'rom' | 'bao' | 'cui' | 'xe' | 'chuoi' | 'chum' | 'ganh' | 'dap' | 'trau' | 'canh' | 'day' | 'muong' | 'bun' | 'ga' | 'thoc' | 'vach' | 'tru' | 'luy' | 'dat';
/** `nua` là nửa bề dài dọc đường, `cao` là phải nhảy cao chừng nào. */
export const VAT: Record<TenVat, { loai: Loai; nua: number; cao?: number; ten: string }> = {
  rao: { loai: 'thap', nua: 0.1, cao: 0.55, ten: 'hàng rào tre' }, rom: { loai: 'thap', nua: 0.45, cao: 0.45, ten: 'đống rơm' }, bao: { loai: 'thap', nua: 0.3, cao: 0.42, ten: 'bao ngô' }, dat: { loai: 'thap', nua: 0.45, cao: 0.42, ten: 'đống đất' },
  cui: { loai: 'cao', nua: 0.45, ten: 'đống củi' }, xe: { loai: 'cao', nua: 1.5, ten: 'xe bò' }, chuoi: { loai: 'cao', nua: 0.45, ten: 'bụi chuối' }, chum: { loai: 'cao', nua: 0.4, ten: 'chum nước' }, ganh: { loai: 'cao', nua: 0.4, ten: 'gánh hàng rong' }, dap: { loai: 'cao', nua: 0.8, ten: 'xe đạp' }, trau: { loai: 'cao', nua: 0.5, ten: 'con trâu' },
  canh: { loai: 'treo', nua: 0.2, ten: 'cành cây thấp' }, day: { loai: 'treo', nua: 0.12, ten: 'dây phơi' }, muong: { loai: 'ho', nua: 0.75, ten: 'mương nước' },
  bun: { loai: 'nhe', nua: 0.8, ten: 'vũng bùn' }, ga: { loai: 'nhe', nua: 0.7, ten: 'đàn gà' }, thoc: { loai: 'nhe', nua: 1.4, ten: 'thóc đang phơi' },
  vach: { loai: 'cao', nua: 2.1, ten: 'lũy tre' }, tru: { loai: 'cao', nua: 0.45, ten: 'cổng làng' }, luy: { loai: 'cao', nua: 0.6, ten: 'lũy tre' },
};
export type TenDo = 'nho' | 'mia' | 'moi' | 'dep';
/** Một vật trên đường. `lan` là -1, 0, 1, hoặc 9 khi chắn ngang cả đường. */
export interface Vat { s: number; lan: number; k: TenVat; v: number; hang: number; xong: boolean; trung: boolean; so: number }
/** Đồ nhặt: `nho` là món lặt vặt ăn điểm, `mia` nước mía hồi sức, `moi` để ném lừa kẻ đuổi, `dep` là chiếc dép vừa tuột. */
export interface Do { s: number; lan: number; y: number; k: TenDo; mat: boolean }
/** Chuyện vui dọc đường, chỉ để cười chứ không tính thắng thua. */
export interface Moc { s: number; k: 'dep' | 'nga' | 'them' | 're' | 'cua' | 'cong'; lan: number; xong: boolean }
export interface Duong { dai: number; vat: Vat[]; do: Do[]; moc: Moc[]; /** Độ cong của đường: [từ mét, cong bao nhiêu]. */ cong: [number, number][] }

/** Người chạy: mỗi bạn có một tài riêng. */
export interface Tai { nhay: number; ben: number; day: number; hut: number }
export const TAI: Tai[] = [{ nhay: 1, ben: 1, day: 0.86, hut: 0 }, { nhay: 1.05, ben: 1.2, day: 0.9, hut: 0 }, { nhay: 1, ben: 1.7, day: 0.98, hut: 0 }, { nhay: 1, ben: 1, day: 1.06, hut: 1 }];

export interface De {
  dai: number; v: number; /** Hai hàng chướng ngại cách nhau mấy giây. */ nhip: number;
  /** Kẻ đuổi cách mấy mét lúc đầu, nhanh bằng mấy lần mình, và mỗi phút nhanh thêm bao nhiêu. */ cach: number; duoi: number; them: number;
  hang: Partial<Record<KieuHang, number>>; vat: TenVat[]; tham?: number;
}
export type KieuHang = 'mot' | 'hai' | 'thap' | 'ngang' | 'cui' | 'mem' | 'cong' | 'cua' | 're' | 'doi';

/** Rải chướng ngại. Hàng nào cũng chừa ít nhất một cách qua. */
export function taoDuong(d: De, r: () => number, day = false): Duong {
  const vat: Vat[] = [], dos: Do[] = [], moc: Moc[] = [], cong: [number, number][] = [[0, 0]], co = (...k: TenVat[]) => k.filter((x) => d.vat.includes(x)), chon = <T,>(a: T[]) => a[floor(r() * a.length)], lan3 = () => floor(r() * 3) - 1;
  let hang = 0, s = day ? 14 : 20, truoc: KieuHang | '' = '', trong_ = 0, coRe = false, coCong = false, doCuoi = 0, cuaCuoi = 0;
  const them = (k: TenVat, lan: number, o = 0, v = 0) => { vat.push({ s: s + o, lan, k, v, hang, xong: false, trung: false, so: floor(r() * 1e6) }); };
  const CAO = co('cui', 'chuoi', 'chum', 'xe'), THAP = co('rao', 'rom', 'bao', 'dat'), NGANG = co('rao', 'muong'), TREO = co('canh', 'day'), MEM = co('bun', 'ga', 'thoc');
  const dayNho = (lan: number, tu: number, n: number, cao = 0) => { for (let i = 0; i < n; i++) dos.push({ s: tu + i * 1.5, lan, y: 0.55 + (cao ? Math.sin(((i + 0.5) / n) * Math.PI) * cao : 0), k: 'nho', mat: false }); };
  const cao = () => { const c = r(); return c < 0.16 && d.vat.includes('ganh') ? 'ganh' : c < 0.28 && d.vat.includes('dap') ? 'dap' : chon(CAO); };
  const datCao = (lan: number, o = 0) => { const k = cao(); them(k, lan, o, k === 'ganh' ? 1.2 : k === 'dap' ? -2.6 : 0); };
  const tong = Object.values(d.hang).reduce((a, b) => a + b, 0), boc = (): KieuHang => { let x = r() * tong; for (const [k, n] of Object.entries(d.hang)) if ((x -= n) < 0) return k as KieuHang; return 'mot'; };
  const buoc: KieuHang[] = ['mot', 'thap', 'cui', 'hai', 'ngang', 'mem'];
  while (s < d.dai - 16) {
    let k = day ? buoc[hang % buoc.length] : boc(); if (!day && k === truoc && r() < 0.7) k = boc(); if ((k === 're' && (coRe || s < d.dai * 0.25 || s > d.dai - 75)) || (k === 'cong' && (coCong || s < d.dai * 0.3)) || (k === 'cua' && s - cuaCuoi < 60)) k = 'hai';
    if (k === 'cui' && !TREO.length) k = 'ngang'; truoc = k; let buocS = d.v * d.nhip * (0.86 + r() * 0.3);
    if (k === 'mot') { const l = r() < 0.6 ? trong_ : lan3(); datCao(l); trong_ = l ? 0 : r() < 0.5 ? -1 : 1; if (r() < 0.6) dayNho(trong_, s - 2, 4); }
    else if (k === 'hai') { const l = lan3(); if (d.vat.includes('trau') && l && r() < 0.35) { them('trau', 0); them('trau', -l); vat[vat.length - 1].so = -1; } else for (const q of [-1, 0, 1]) if (q !== l) datCao(q, r() * 0.8); trong_ = l; dayNho(l, s - 2.5, 4); }
    else if (k === 'thap') { const l = lan3(), t = chon(THAP); for (const q of [-1, 0, 1]) if (q === l && r() < 0.55) them(chon(CAO.filter((x) => x !== 'xe')) ?? 'cui', q); else them(t, q); trong_ = l ? 0 : r() < 0.5 ? -1 : 1; if (r() < 0.6) dayNho(trong_, s - 3, 5, 1.05); }
    else if (k === 'ngang') { them(chon(NGANG), 9); if (r() < 0.65) dayNho(trong_, s - 3, 5, 1.05); }
    else if (k === 'cui') { them(chon(TREO), 9); if (r() < 0.6) dayNho(trong_, s - 2, 4); }
    else if (k === 'mem') { const l = lan3(), t = chon(MEM); them(t, l); if (r() < 0.45) them(t === 'thoc' ? 'thoc' : chon(MEM), l ? 0 : r() < 0.5 ? -1 : 1, r() * 1.2); buocS *= 0.8; }
    else if (k === 'cong') { coCong = true; moc.push({ s, k: 'cong', lan: 0, xong: false }); for (const q of [-1, 1]) them('tru', q); trong_ = 0; if (r() < 0.5 && THAP.length) them(chon(THAP), 0, 5.5); dayNho(0, s - 4, 6); }
    else if (k === 'cua') { const p = r() < 0.5 ? -1 : 1; cuaCuoi = s; moc.push({ s: s - d.v * 1.5, k: 'cua', lan: p, xong: false }); cong.push([s - d.v * 2, 0], [s - d.v * 0.8, p * 0.0052], [s + d.v * 0.9, p * 0.0052], [s + d.v * 2.2, 0]); them('luy', -p); them('luy', 0); trong_ = p; dayNho(p, s - 2, 4); }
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
export const congTai = (d: Duong, s: number) => { const c = d.cong; let i = 0; while (i < c.length - 1 && c[i + 1][0] < s) i++; const a = c[i], b = c[i + 1]; if (!b) return a[1]; const k = clamp((s - a[0]) / max(0.01, b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); };

export type Su = { t: 'nhay' | 'cui' | 'lan' | 'dat' | 'hetsuc' | 'tangtoc' | 'gan' | 'keo' | 'tat' | 'den' | 'bat' | 'truot' | 'nem' | 'trung' | 'hut' } | { t: 'va' | 'giam' | 'vuot'; vat: Vat } | { t: 'nhat'; do: Do } | { t: 'moc'; moc: Moc };

export interface Chay {
  d: De; duong: Duong; tai: Tai; t: number; s: number; v: number; lan: number; x: number; y: number; vy: number; cui: number; vap: number; ngai: number; cham: number;
  suc: number; nhanh: boolean; cach: number; gan: number; choang: number; mat: 0 | 1; matLuc: number; nho: number; vuot: number; va: number; nang: number; xong: '' | 've' | 'bat'; nhayCho: number; cuiCho: number; truotTai: number[]; canh: number; chuoi: number; diemThuong: number; /** Ném ngược ra sau: còn bao lâu mới ném tiếp được, món đang bay còn mấy giây thì tới, có trúng không. */ nemCho: number; nemBay: number; nemTrung: boolean; nemDuoc: number; iv: number; id: number; im: number; ganNhat: number; /** Bạn vừa ngã phía trước, chạy sát qua thì kéo bạn dậy. */ nga: { s: number; lan: number } | null;
}
export function taoChay(d: De, duong: Duong, tai: Tai, cach = d.cach): Chay {
  return { d, duong, tai, t: 0, s: 0, v: d.v * 0.7, lan: 0, x: 0, y: 0, vy: 0, cui: 0, vap: 0, ngai: 0, cham: 0, suc: 1, nhanh: false, cach, gan: 0, choang: 0, mat: 0, matLuc: 0, nho: 0, vuot: 0, va: 0, nang: 0, xong: '', nhayCho: 0, cuiCho: 0, truotTai: [], canh: 0, chuoi: 0, diemThuong: 0, nemCho: 0, nemBay: 0, nemTrung: false, nemDuoc: 0, iv: 0, id: 0, im: 0, ganNhat: 99, nga: null };
}
const G = 23, VY = 7.35;
export const doi = (c: Chay, h: number, bao: (e: Su) => void) => { if (c.xong || c.vap > 0.55) return; const l = clamp(c.lan + h, -1, 1); if (l !== c.lan) { c.lan = l; c.canh = c.t; bao({ t: 'lan' }); } };
export const nhay = (c: Chay) => { c.nhayCho = 0.17; c.cuiCho = 0; };
export const cui = (c: Chay) => { c.cuiCho = 0.2; c.nhayCho = 0; };

/** Mỗi lần ném tốn mấy món đang cầm, nghỉ mấy giây mới ném tiếp, trúng thì kẻ đuổi khựng mấy giây. */
export const GIA_NEM = 3, NGHI_NEM = 3.4, KHUNG = 0.36;
export const duocNem = (c: Chay) => !c.xong && c.nho >= GIA_NEM && c.nemCho <= 0 && c.nemBay <= 0 && c.vap <= 0;
/** Vừa chạy vừa ngoái lại ném vào kẻ đuổi. */
export const nemLai = (c: Chay, trung: boolean, bao: (e: Su) => void) => { if (!duocNem(c)) return false; c.nho -= GIA_NEM; c.nemCho = NGHI_NEM; c.nemBay = 0.16 + clamp(c.cach, 0, 12) * 0.014; c.nemTrung = trung; bao({ t: 'nem' }); return true; };

/** Cho ván chạy thêm `dt` giây. */
export function buocChay(c: Chay, dt: number, bao: (e: Su) => void) {
  if (c.xong) return; c.t += dt; const { d, duong } = c;
  // Tốc độ: vấp thì khựng rồi lấy đà lại
  c.vap = max(0, c.vap - dt / c.tai.day); c.ngai = max(0, c.ngai - dt); c.cham = max(0, c.cham - dt); const muonNhanh = c.nhanh && c.suc > 0 && c.vap <= 0;
  if (muonNhanh) { c.suc = max(0, c.suc - (dt * 0.4) / c.tai.ben); if (!c.suc) { c.nhanh = false; bao({ t: 'hetsuc' }); } } else c.suc = min(1, c.suc + dt * 0.045);
  const dich = d.v * (c.vap > 0 ? 0.3 + (1.15 - min(1.15, c.vap)) * 0.32 : c.cham > 0 ? c.nang : 1) * (muonNhanh ? 1.27 : 1) * (c.mat ? 0.955 : 1); c.v += (dich - c.v) * min(1, dt * (dich < c.v ? 14 : 5)); c.s += c.v * dt;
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
    if (xa < -(u.nua + 0.3)) { v.xong = true; if (!v.trung && !(v.k === 'vach' && v.so !== 7)) { const kia = duong.vat.some((q) => q !== v && q.hang === v.hang && (!q.xong || q.trung)); if (v.k === 'vach' && !kia) { const m = duong.moc.find((q) => q.k === 're'); if (m && c.lan === m.lan) { c.cach += 2.2; c.diemThuong += 30; bao({ t: 'tat' }); } } if (!kia) { c.vuot++; c.chuoi++; bao({ t: 'vuot', vat: v }); } if (v.k === 'bun' && abs(c.x - v.lan * LAN) < 0.8) c.truotTai.push(v.s); } continue; }
    if (v.trung || abs(xa) > u.nua + 0.2 || (v.lan !== 9 && abs(c.x - v.lan * LAN) > (u.loai === 'nhe' ? 0.7 : 0.82))) continue;
    const qua = u.loai === 'thap' ? c.y > (u.cao! * 0.72) / c.tai.nhay ** 3 : u.loai === 'ho' ? c.y > 0.02 || abs(xa) > u.nua * 0.72 : u.loai === 'treo' ? c.cui > 0 && c.y < 0.35 : u.loai === 'nhe' ? c.y > 0.06 : false; if (qua) continue;
    if (u.loai === 'nhe') { v.trung = true; c.cham = v.k === 'bun' ? 0.55 : 0.4; c.nang = v.k === 'bun' ? 0.52 : 0.72; c.chuoi = 0; if (v.k === 'thoc') c.diemThuong -= 5; bao({ t: 'giam', vat: v }); continue; }
    if (c.ngai > 0) { v.trung = true; continue; }
    v.trung = true; c.va++; c.chuoi = 0; c.vap = 1.15; c.ngai = 1.7; c.nhanh = false; c.y = max(0, c.y); for (const q of duong.vat) if (q.hang === v.hang) q.trung = true;
    if (u.loai === 'cao') { const ben = [0, -1, 1].map((l) => ({ l, bi: duong.vat.some((q) => !q.xong && VAT[q.k].loai === 'cao' && (q.lan === l || q.lan === 9) && abs(q.s - c.s) < VAT[q.k].nua + 2.4), xa: abs(l - c.lan) })).filter((q) => !q.bi).sort((a, b) => a.xa - b.xa)[0]; if (ben) c.lan = ben.l; }
    bao({ t: 'va', vat: v });
  }
  // Nhặt đồ
  while (c.id < duong.do.length && (duong.do[c.id].mat || duong.do[c.id].s < c.s - 1)) c.id++;
  for (let i = c.id; i < duong.do.length; i++) { const o = duong.do[i]; if (o.s > c.s + 1.2) break; if (o.mat || abs(o.s - c.s) > 0.75 || abs(o.lan * LAN - c.x) > (c.tai.hut ? 1.75 : 0.85) || abs(o.y - (c.y + 0.55)) > (c.tai.hut ? 1.3 : 0.95)) continue; o.mat = true; if (o.k === 'nho') c.nho++; else if (o.k === 'mia') { c.suc = min(1, c.suc + 0.55); } else if (o.k === 'moi') { c.choang = max(c.choang, 1.15); } else c.mat = 0; bao({ t: 'nhat', do: o }); }
  while (c.im < duong.moc.length && duong.moc[c.im].s < c.s + 14) { const m = duong.moc[c.im++]; m.xong = true; if (m.k === 'dep') { if (!c.mat) { c.mat = 1; c.matLuc = c.t; duong.do.push({ s: c.s + d.v * 2.6, lan: m.lan, y: 0.35, k: 'dep', mat: false }); duong.do.sort((a, b) => a.s - b.s); c.id = 0; } else continue; } if (m.k === 'nga') { if (c.nga) continue; c.nga = { s: m.s, lan: m.lan }; } bao({ t: 'moc', moc: m }); }
  if (c.nga && c.s >= c.nga.s - 0.3) { if (abs(c.x - c.nga.lan * LAN) < 0.95 && c.vap <= 0 && c.s < c.nga.s + 0.8) { c.nga = null; c.diemThuong += 25; c.cach += 0.7; bao({ t: 'keo' }); } else if (c.s > c.nga.s + 0.8) c.nga = null; }
  // Kẻ đuổi
  c.nemCho = max(0, c.nemCho - dt); if (c.nemBay > 0 && (c.nemBay -= dt) <= 0) { c.nemBay = 0; if (c.nemTrung) { c.choang = max(c.choang, KHUNG); c.nemDuoc++; c.diemThuong += 25; } bao({ t: c.nemTrung ? 'trung' : 'hut' }); }
  c.choang = max(0, c.choang - dt); for (const q of c.truotTai) if (c.s - c.cach >= q) { c.truotTai.splice(c.truotTai.indexOf(q), 1); c.choang = max(c.choang, 0.75); bao({ t: 'truot' }); break; }
  const vd = c.choang > 0 ? d.v * 0.25 : d.v * (d.duoi + (d.them * c.t) / 60) * (c.cach > 13 ? 1 + (c.cach - 13) * 0.035 : c.cach < 2.2 ? 0.965 : 1); c.cach += (c.v - vd) * dt; c.ganNhat = min(c.ganNhat, c.cach);
  if (c.cach < 3.4 && c.gan === 0) { c.gan = 1; bao({ t: 'gan' }); } else if (c.cach > 5 && c.gan) c.gan = 0;
  if (c.cach <= 0.3) { c.xong = 'bat'; bao({ t: 'bat' }); return; }
  if (c.s >= duong.dai) { c.xong = 've'; bao({ t: 'den' }); }
}
/** Khoảng cách hiện trên thanh, từ 0 đến 100. */
export const phanTram = (c: Chay) => Math.round(clamp(c.cach / 14, 0, 1) * 100);
export const diem = (c: Chay) => max(0, floor(c.s * 0.5) + c.vuot * 10 + c.nho * 5 + c.diemThuong);
