// Đọc kịch bản chuyện từ văn bản thường.
//
//   loai: Truyền thuyết            phần đầu: loai, nguon, luu, rồi các dòng vai
//   nhac: dVVlnVVVkV               mười chữ cho mười trang, xem bảng BAN ở nhac.ts
//   tieng: 0 trong reo; 7 dut      tiếng động lúc mở trang, trang đếm từ 0
//   hat: mã YouTube | tên bài | người hát
//   vai giong = Gióng | be ao:#e8a530
//   == lang sang gan               mở trang mới: tên cảnh, giờ, thời tiết, góc máy ("sa 1" là sa bàn, đoạn 1)
//   @ giong -0.6 0 vui gio; me 0.6 0 lo     diễn viên: x z, nét mặt, dáng
//   + giuong 1.4 -0.8 20 1.1       đồ vật: x z góc cỡ
//   * dan 8 0 -1.6 4               đám đông: loại, số người, x z, bề rộng
//   Lời kể...
//   giong(cuoi)> Lời thoại...
//   ? Câu hỏi | đúng | sai | sai | sai | vì sao
import type { Net, Thu, Vai } from './dien-vien.ts';
import type { Mu, Cam } from './models.ts';

export interface Dien { id: string; x: number; z: number; y: number; quay: number | null; net?: Net; dang: string[]; cuoi?: Thu; mau?: string; s: number }
export interface DoVat { ten: string; x: number; z: number; quay: number; s: number; y: number }
export interface Dam { kieu: string; n: number; x: number; z: number; rong: number; quay: number }
export interface Loi { id: string; net?: Net; loi: string }
export type Hoi = [hoi: string, dung: string, sai: [string, string, string], viSao: string];
export interface Trang { canh: string; sa: number; the: string[]; ai: Dien[]; do: DoVat[]; dam: Dam[]; ke: string; noi: Loi[]; hoi: Hoi[] }
export interface Chuyen { loai: string; luu?: string; nhac?: string; tieng?: Record<number, string>; hat?: [ma: string, ten: string, ai: string]; nguon: [string, string][]; vai: Record<string, Vai>; trang: Trang[] }

const NET: string[] = ['vui', 'cuoi', 'binh', 'buon', 'lo', 'gian', 'ngac', 'quyet', 'ngu', 'khoc'];
const CO = new Set(['be', 'tre', 'gia', 'nu', 'dai', 'giap', 'kho', 'yem', 'dat', 'bac']);
const chia = (s: string) => s.split(';').map((p) => p.trim().split(/\s+/)).filter((p) => p[0]);

export function docVai(s: string): Vai {
  const [ten, thuoc = ''] = s.split('|').map((x) => x.trim()), v: Record<string, unknown> = { ten };
  for (const t of thuoc.split(/\s+/).filter(Boolean)) {
    const i = t.indexOf(':'), k = i < 0 ? t : t.slice(0, i), g = i < 0 ? '' : t.slice(i + 1);
    if (i < 0) { if (CO.has(k)) v[k] = true; else if (k === 'rau') v.rau = '#2a1d19'; else if (k === 'raubac') v.rau = '#efe9dd'; else throw new Error(`Thuộc tính lạ: ${t}`); } else if (k === 'h') v.h = Number(g); else if (['ao', 'quan', 'vien', 'da', 'choang', 'khan', 'mau', 'toc', 'mu', 'cam', 'thu'].includes(k)) v[k] = g; else throw new Error(`Thuộc tính lạ: ${t}`);
  }
  return v as unknown as Vai & { mu?: Mu; cam?: Cam };
}
export function docChuyen(raw: string): Chuyen {
  const o: Chuyen = { loai: '', nguon: [], vai: {}, trang: [] }; let t: Trang | null = null;
  for (const line of raw.split(/\r?\n/)) {
    const l = line.trim(); if (!l || l.startsWith('#')) continue;
    if (l.startsWith('==')) { const [canh, ...the] = l.slice(2).trim().split(/\s+/); t = { canh, sa: -1, the, ai: [], do: [], dam: [], ke: '', noi: [], hoi: [] }; if (canh === 'sa') t.sa = Number(the.shift()); o.trang.push(t); continue; }
    if (!t) {
      const i = l.indexOf(':');
      if (l.startsWith('vai ')) { const j = l.indexOf('='); o.vai[l.slice(4, j).trim()] = docVai(l.slice(j + 1)); } else if (l.startsWith('loai:')) o.loai = l.slice(i + 1).trim(); else if (l.startsWith('luu:')) o.luu = l.slice(i + 1).trim(); else if (l.startsWith('nhac:')) o.nhac = l.slice(i + 1).trim(); else if (l.startsWith('tieng:')) o.tieng = Object.fromEntries(chia(l.slice(i + 1)).map(([so, ...ten]) => [Number(so), ten.join(' ')]));
      else if (l.startsWith('hat:')) o.hat = l.slice(i + 1).split('|').map((x) => x.trim()) as [string, string, string];
       else if (l.startsWith('nguon:')) { const [ten, url] = l.slice(i + 1).split('|').map((x) => x.trim()); o.nguon.push([ten, url]); } else throw new Error(`Dòng đầu lạ: ${l}`);
      continue;
    }
    if (l.startsWith('@')) for (const [id, x, z, ...r] of chia(l.slice(1))) {
      const d: Dien = { id, x: Number(x), z: Number(z), y: 0, quay: null, dang: [], s: 1 };
      for (const k of r) { if (NET.includes(k)) d.net = k as Net; else if (k.startsWith('y:')) d.y = Number(k.slice(2)); else if (k.startsWith('q:')) d.quay = Number(k.slice(2)); else if (k.startsWith('s:')) d.s = Number(k.slice(2)); else if (k.startsWith('mau:')) d.mau = k.slice(4); else if (k.startsWith('cuoi:')) d.cuoi = k.slice(5) as Thu; else d.dang.push(k); }
      t.ai.push(d);
    } else if (l.startsWith('+')) for (const p of chia(l.slice(1))) { const y = p.find((q) => q.startsWith('y:')), [ten, x = '0', z = '0', q = '0', s = '1'] = p.filter((k) => !k.startsWith('y:')); t.do.push({ ten, x: Number(x), z: Number(z), quay: Number(q), s: Number(s), y: y ? Number(y.slice(2)) : 0 }); }
    else if (l.startsWith('*')) for (const [kieu, n, x = '0', z = '-1.5', rong = '4', quay = '0'] of chia(l.slice(1))) t.dam.push({ kieu, n: Number(n), x: Number(x), z: Number(z), rong: Number(rong), quay: Number(quay) });
    else if (l.startsWith('?')) { const p = l.slice(1).split('|').map((x) => x.trim()); t.hoi.push([p[0], p[1], [p[2], p[3], p[4]], p[5]]); }
    else { const m = /^([a-z0-9-]+)(?:\((\w+)\))?>\s*(.+)$/.exec(l); if (m) t.noi.push({ id: m[1], net: m[2] as Net | undefined, loi: m[3] }); else t.ke += (t.ke ? ' ' : '') + l; }
  }
  return o;
}

const FILES = import.meta.glob('./truyen/*.txt', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const kho = new Map<string, Chuyen>();
export async function layChuyen(id: string): Promise<Chuyen> { let c = kho.get(id); if (!c) { c = docChuyen(await FILES[`./truyen/${id}.txt`]()); kho.set(id, c); } return c; }
/** Chuyện đã tải về máy rồi thì trả ngay, không phải chờ. */
export const chuyenDaTai = (id: string) => kho.get(id);
