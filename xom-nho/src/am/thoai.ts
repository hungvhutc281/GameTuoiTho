// Tiếng nói của nhân vật trong trò: bóng nói hiện chữ nào thì nghe đúng câu ấy, có vui, có quát, có thì thầm. Cách thu xem cong-cu/giong/thoai.txt.
// Mỗi trò một gói, trong gói là mục lục rồi tới từng mẩu mp3 nối nhau, nên vào trò chỉ tải một lần và nói là có tiếng ngay.
import { dangDoc, giaiMa, phatNoi } from '../audio.ts';
import { BAN_THOAI, TRO_THOAI } from './ban-thoai.ts';

export type VaiNoi = 'trai' | 'gai' | 'ong' | 'ba' | 'chu' | 'me' | 'bac';
/** Một mẩu trong gói: bắt đầu ở đâu, dài mấy byte, mấy giây, và có phải tiếng gọi, tiếng quát hay không. */
type Mau = [tu: number, dai: number, giay: number, gap: 0 | 1];
interface Goi { bang: Record<string, Partial<Record<VaiNoi, Mau>>>; byte: ArrayBuffer; goc: number; dem: Map<number, Promise<AudioBuffer> | null>; /** Tên gói thêm. */ ten?: string }

/** Gói của trò và gói thêm đang mở, nếu có. */ let goi: Goi[] = [], them = '', tro = '', het = 0, tat: (() => void) | null = null; const vua = new Map<string, number>();
const gio = () => performance.now() / 1000;

async function taiGoi(id: string): Promise<Goi> {
  const r = await fetch(`./am/thoai/${id}.bin?v=${BAN_THOAI}`); if (!r.ok) throw new Error(String(r.status)); const byte = await r.arrayBuffer(), n = new DataView(byte).getUint32(0);
  return { bang: JSON.parse(new TextDecoder().decode(new Uint8Array(byte, 4, n))) as Goi['bang'], byte, goc: 4 + n, dem: new Map() };
}
/** Vào trò nào thì tải gói lời của trò đó. Trò không có lời thì thôi. */
export async function vaoTro(id: string) {
  if (id === tro) return; roiTro(); tro = id; if (!TRO_THOAI.includes(id)) return;
  try { const g = await taiGoi(id); if (tro === id) goi = [g, ...goi]; } catch { if (tro === id) tro = ''; } // mất mạng thì vẫn còn chữ trong bóng nói
}
/** Trò nhiều lời thì chia thêm gói theo cảnh, vào cảnh nào mới tải gói của cảnh ấy, thay cho gói của cảnh trước. */
export async function themGoi(id: string) {
  if (them === id || !TRO_THOAI.includes(id)) return; const cu = them; them = id; const cua = tro;
  try { const g = await taiGoi(id); if (tro !== cua || them !== id) return; goi = [...goi.filter((x) => x.ten !== cu || !cu), Object.assign(g, { ten: id })]; } catch { if (them === id) them = ''; }
}
export function roiTro() { tat?.(); tat = null; goi = []; them = ''; tro = ''; het = 0; vua.clear(); }

const tim = (chu: string, vai: VaiNoi): { g: Goi; m: Mau } | undefined => {
  const g = goi.find((x) => x.bang[chu]) ?? (/ ơi! Về!$/.test(chu) ? goi.find((x) => x.bang[(chu = 'Con ơi! Về!')]) : undefined), b = g?.bang[chu], m = b && (b[vai] ?? Object.values(b)[0]); // tên bạn tự nhập thì mẹ gọi "Con ơi"
  return g && m ? { g, m } : undefined;
};
const lay = (g: Goi, m: Mau) => { let p = g.dem.get(m[0]); if (!p) { p = giaiMa(g.byte.slice(g.goc + m[0], g.goc + m[0] + m[1])); if (p) { p.catch(() => {}); g.dem.set(m[0], p); } } return p; };

/** Nói một câu, trả về câu ấy dài mấy giây, 0 là không có tiếng. Mỗi lúc chỉ một người nói: câu chuyện phiếm thì nhường, tiếng gọi và tiếng quát thì chen vào được. */
export function thoai(chu: string, vai: VaiNoi, k: { ben?: number; cao?: number; to?: number } = {}): number {
  const o = tim(chu, vai); if (!o || dangDoc()) return 0; const { g, m } = o, t = gio();
  if (t < het - 0.12) { if (!m[3]) return 0; tat?.(); }
  const p = lay(g, m); if (!p) return 0; let thoi = false, dung: (() => void) | null = null; het = t + m[2]; tat = () => { thoi = true; dung?.(); };
  void p.then((dem) => { if (!thoi && gio() < t + 0.6) dung = phatNoi(dem, k); }).catch(() => {}); // giải mã lâu quá thì bỏ, nói trễ là sai chuyện
  return m[2];
}
/** Trẻ con trong sân đình reo theo chữ nổi trên sân. Câu nào vừa reo xong thì nghỉ mấy giây cho khỏi nhàm. */
export function reoTheo(chu: string) {
  if (!goi.some((x) => x.bang[chu])) return; const t = gio(); if (t < het + 0.35 || t - (vua.get(chu) ?? -99) < 6) return;
  if (thoai(chu, 'trai', { to: 0.8, cao: Math.random() - 0.5 })) vua.set(chu, t);
}
/** Cả bọn lần lượt nói thì mỗi câu cách nhau bao lâu: đủ cho câu dài nhất nói hết. */
export const nhipThoai = (cau: readonly string[], it: number) => Math.max(it, ...cau.map((c) => (tim(c, 'trai')?.m[2] ?? 0) + 0.15));
