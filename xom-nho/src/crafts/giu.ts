// Giữ lại món bé vừa làm để mang đi khắp làng. Vừa làm xong thì có đủ mọi lớp vẽ; mở lại sau thì lấy trong máy; chưa làm lần nào thì lấy một món mẫu.
import { CO, HINH, TAU, baiMoi, dongDau, giay, lop, type Bai } from './do-nghe.ts';
import { DANG_HE, MON } from './mon.ts';
import { MAM } from './tet.ts';
import { save } from '../store.ts';

const KHOA = 'xom-nho-mon', SO = 5, NHO = 320;
interface Goi { id: string; o: Bai['o']; lo: Bai['lo']; nan: Bai['nan']; lop: Record<string, string> }
let vua: { id: string; b: Bai } | null = null;
const doc = (): Goi[] => { try { const d = JSON.parse(localStorage.getItem(KHOA) ?? '[]') as Goi[]; return Array.isArray(d) ? d : []; } catch { return []; } };
const chep = (b: Bai): Bai => { const m: Bai = { o: { ...b.o }, lo: b.lo.map((p) => [...p] as [number, number]), nan: b.nan.map((n) => ({ ...n })), lop: {} }; for (const k in b.lop) if (b.lop[k].width) { const el = document.createElement('canvas'); el.width = el.height = CO; el.getContext('2d')!.drawImage(b.lop[k], 0, 0); m.lop[k] = el; } return m; };

/** Cất món vừa làm: một bản đầy đủ trong bộ nhớ, một bản thu nhỏ trong máy để hôm sau vẫn còn. */
export function giuBai(id: string, b: Bai) {
  vua = { id, b: chep(b) }; const g: Goi = { id, o: b.o, lo: b.lo, nan: b.nan, lop: {} };
  try { for (const k in b.lop) { const el = document.createElement('canvas'); el.width = el.height = NHO; el.getContext('2d')!.drawImage(b.lop[k], 0, 0, NHO, NHO); g.lop[k] = el.toDataURL('image/webp', 0.8); el.width = 0; } } catch { return; }
  let ds = [g, ...doc().filter((x) => x.id !== id)].slice(0, SO);
  while (ds.length) try { localStorage.setItem(KHOA, JSON.stringify(ds)); return; } catch { ds = ds.slice(0, -1); } // máy hết chỗ thì bỏ bớt món cũ
}

/** Món mẫu: mỗi bước chọn thì lấy một lựa chọn, dán giấy, tô vài nét, để bé chưa làm vẫn có món đẹp cầm đi thử. */
const SAC = ['#e5382c', '#ffd23f', '#39b54a', '#2fa8e0', '#ff8fc0', '#9a6be0', '#ff9a3c'], CHO: [number, number, number][] = [[-0.42, -0.36, 0.13], [0.4, -0.32, 0.12], [0.02, 0.38, 0.14], [-0.4, 0.3, 0.1], [0.42, 0.34, 0.11]];
function mau(id: string): Bai {
  const b = baiMoi(); for (const [i, s] of (MON[id]?.buoc ?? []).entries()) if (s.cu.k === 'chon') b.o[s.cu.o] = s.cu.tu[(i * 2) % s.cu.tu.length];
  for (const [i, { cu }] of (MON[id]?.buoc ?? []).entries()) {
    if (cu.k !== 'to' && cu.k !== 'xe') continue; const c = lop(b, cu.lop).getContext('2d')!; const v = typeof cu.vung === 'function' ? cu.vung(b) : cu.vung; c.save(); c.clip(v.p, v.eo ? 'evenodd' : 'nonzero');
    if (cu.k === 'xe') { c.fillStyle = giay(c, cu.giay[(i + 1) % cu.giay.length]); c.fillRect(-1.2, -1.2, 2.4, 2.4); }
    else if (cu.lop === 'kinh' || id === 'con-quay-bia') for (let k = 0; k < 10; k++) { const a = -TAU / 4 + (k / 10) * TAU; c.fillStyle = SAC[k % (id === 'con-quay-bia' ? 7 : 2)]; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1.4, Math.sin(a) * 1.4); c.lineTo(Math.cos(a + TAU / 10) * 1.4, Math.sin(a + TAU / 10) * 1.4); c.fill(); }
    else if (id === 'tranh-dong-ho' || id === 'mat-na') { c.globalAlpha = 0.42; for (const [k, [x, y]] of CHO.entries()) { const g = c.createRadialGradient(x, y, 0, x, y, 0.42); g.addColorStop(0, SAC[k]); g.addColorStop(1, `${SAC[k]}00`); c.fillStyle = g; c.fillRect(-1.2, -1.2, 2.4, 2.4); } }
    else { const H = Object.keys(HINH), it = id === 'canh-dao' || id === 'mam-ngu-qua' || id === 'trau-la' ? 0 : CHO.length; for (let k = 0; k < it; k++) dongDau(c, H[(k * 3 + i) % H.length], ...CHO[k], k * 0.5 - 0.8, SAC[(k + i) % 7]); }
    c.restore();
  }
  if (id === 'to-he') b.nan = DANG_HE.ga.net.map((n) => ({ ...n })); if (id === 'mam-ngu-qua') b.nan = MAM[b.o.mien ?? 'bac'].net.map((n) => ({ ...n }));
  if (id === 'den-lon') for (let i = 0; i < 12; i++) b.lo.push([(((i * 5) % 7) - 3) * 0.16, (((i * 3) % 5) - 2) * 0.2]); return b;
}

export async function layBai(id: string): Promise<{ b: Bai; cua: 'be' | 'mau' }> {
  if (id === 'dieu-sao') return { b: baiMoi(), cua: save.dieu?.[0] ? 'be' : 'mau' }; // con diều nằm trong save.dieu, xem games/xuong-dieu.ts
  if (vua?.id === id) return { b: chep(vua.b), cua: 'be' };
  const g = doc().find((x) => x.id === id); if (!g) return { b: mau(id), cua: 'mau' };
  const b = baiMoi(); b.o = g.o ?? {}; b.lo = g.lo ?? []; b.nan = g.nan ?? [];
  try { await Promise.all(Object.entries(g.lop ?? {}).map(async ([k, s]) => { const a = new Image(); a.src = s; await a.decode(); const c = lop(b, k).getContext('2d')!; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(a, 0, 0, CO, CO); c.restore(); })); } catch { return { b: mau(id), cua: 'mau' }; }
  return { b, cua: 'be' };
}
