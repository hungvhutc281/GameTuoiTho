// Kho dáng người thật: lưới, da, nét mặt, tóc lấy từ bộ MakeHuman (dùng tự do, CC0), đóng gói bằng cong-cu/nguoi.
// Mỗi dáng chỉ tải khi cần; tải hỏng thì nơi gọi tự dùng cách vẽ cũ.
import { BufferAttribute, BufferGeometry, SRGBColorSpace, Texture } from 'three';

export const DANG = ['betrai', 'begai', 'nam', 'nu', 'ong', 'ba'] as const;
export type TenDang = (typeof DANG)[number];
export type TenToc = 'ngan' | 'day' | 'bob' | 'duoi' | 'bim' | 'xoa';
/** Mức chi tiết: 0 đứng gần, 1 máy yếu, 2 đám đông đằng xa. */
export type Lod = 0 | 1 | 2;
export type P3 = [number, number, number];
type Mang = Uint16Array | Int16Array | Uint8Array | Int8Array;
interface Hop { m: Record<string, [number, number, string]>; [k: string]: unknown }
export interface Chung extends Hop { xuong: string[]; vung: string[]; net: string[]; lt: number }
export interface HopDang extends Hop { khop: Record<string, P3>; mt: number }
export interface Goi<T extends Hop = Hop> { h: T; l(ten: string): Mang }

const goc = './nguoi/', doi = new Map<string, Promise<unknown>>(), co = new Map<string, unknown>();
async function giaiNen(ten: string): Promise<ArrayBuffer> {
  const r = await fetch(goc + ten + '.bin'); if (!r.ok) throw new Error(`Không tải được ${ten}`);
  const b = await r.arrayBuffer(), u = new Uint8Array(b, 0, 2);
  if (u[0] !== 0x1f || u[1] !== 0x8b) return b; // máy chủ đã tự giải nén
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function mo<T extends Hop>(b: ArrayBuffer): Goi<T> {
  const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as T, d0 = 4 + n;
  return { h, l(ten) { const [d, k, t] = h.m[ten]; return t === 'u2' ? new Uint16Array(b, d0 + d, k) : t === 'i2' ? new Int16Array(b, d0 + d, k) : t === 'u1' ? new Uint8Array(b, d0 + d, k) : new Int8Array(b, d0 + d, k); } };
}
const mot = <T>(k: string, f: () => Promise<T>): Promise<T> => { let p = doi.get(k) as Promise<T> | undefined; if (!p) { p = f().then((x) => { co.set(k, x); return x; }); doi.set(k, p); p.catch(() => doi.delete(k)); } return p; };
export const goi = <T extends Hop = Hop>(ten: string) => mot('g:' + ten, async () => mo<T>(await giaiNen(ten)));
/** Ảnh đã tải, dùng cho cả chất liệu 3D lẫn tranh vẽ. */
export const anhNguoi = (ten: string) => mot('a:' + ten, () => new Promise<HTMLImageElement>((ok, hong) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => hong(new Error(ten)); a.src = `${goc}${ten}.webp`; }));
const texs = new Map<string, Texture>();
/** Chất liệu và ảnh dùng chung, báo nhả khi đóng một cảnh 3D. */
export const nhaChung = new Set<{ dispose(): void }>();
export function tex(ten: string) { let t = texs.get(ten); if (!t) { t = new Texture(co.get('a:' + ten) as HTMLImageElement); t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; texs.set(ten, t); nhaChung.add(t); } return t; }

export const layChung = () => co.get('g:chung') as Goi<Chung>;
export const layDang = (d: TenDang) => co.get('g:' + d) as Goi<HopDang>;
export const layToc = (t: TenToc) => co.get('g:toc-' + t) as Goi;
/** Dáng này và bộ tóc này đã sẵn sàng chưa. */
export const coNguoi = (d: TenDang, t?: TenToc) => co.has('g:chung') && co.has('a:vai') && co.has('g:' + d) && co.has('a:da-' + d) && (!t || (co.has('g:toc-' + t) && co.has('a:toc-' + t)));
export async function taiNguoi(ds: Iterable<[TenDang, TenToc | undefined]>) {
  const v: Promise<unknown>[] = [goi('chung'), anhNguoi('vai')]; for (const [d, t] of ds) { v.push(goi(d), anhNguoi('da-' + d)); if (t) v.push(goi('toc-' + t), anhNguoi('toc-' + t)); }
  await Promise.all(v);
}

/** Đỉnh nằm trùng chỗ nhau (hai bên đường nối ảnh) dùng chung một pháp tuyến. */
function trung(p: Mang) { const m = new Map<string, number>(), o = new Uint16Array(p.length / 3); for (let i = 0; i < o.length; i++) { const k = `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`, c = m.get(k); if (c === undefined) m.set(k, (o[i] = i)); else o[i] = c; } return o; }
export function phapTuyen(p: Float32Array, I: ArrayLike<number>, t?: Uint16Array) {
  const n = new Float32Array(p.length); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (let q of [a, b, c]) { if (t) q = t[q / 3] * 3; n[q] += x; n[q + 1] += y; n[q + 2] += z; } }
  for (let i = 0; i < n.length; i += 3) { if (t) { const g = t[i / 3] * 3; if (g !== i) { n[i] = n[g]; n[i + 1] = n[g + 1]; n[i + 2] = n[g + 2]; continue; } } const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
const so = (a: Mang, k: number) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * k; return o; };
const luu = new Map<string, unknown>(); const nho = <T>(k: string, f: () => T): T => { let v = luu.get(k) as T | undefined; if (v === undefined) luu.set(k, (v = f())); return v; };

/** Số đo gốc của một dáng: đơn vị đề-xi-mét, mặt nhìn về +z. */
export const diem = (d: TenDang) => nho('p:' + d, () => so(layDang(d).l('p'), 1 / layChung().h.lt));
export const diemAo = (d: TenDang) => nho('a:' + d, () => so(layDang(d).l('a'), 1 / layChung().h.lt));
const trungDa = () => nho('trung', () => trung(layDang('nu' as TenDang) ? layDang('nu').l('p') : layDang([...DANG].find((x) => layDang(x))!).l('p')));
export const trungAo = (d: TenDang) => nho('trungA', () => trung(layDang(d).l('a')));
/** Hướng da tính trên lưới đầy đủ; điểm nào chỉ có ở lưới nhẹ thì lấy từ lưới nhẹ, không thì da ở đó đen thui. */
const daNor = (d: TenDang) => nho('n:' + d, () => { const c = layChung(), t = trungDa(), o = ([0, 1, 2] as const).map((l) => phapTuyen(diem(d), c.h.vung.flatMap((v) => (v === 'mi' ? [] : [...c.l(`I${l}${v}`)])), t)), n = o[0]; for (let i = 0; i < n.length; i += 3) for (const k of [1, 2]) if (n[i] || n[i + 1] || n[i + 2]) break; else { n[i] = o[k][i]; n[i + 1] = o[k][i + 1]; n[i + 2] = o[k][i + 2]; } return n; });

/** Da của một dáng, chỉ gồm các vùng hở ra ngoài áo. `lod` 1 là lưới nhẹ cho máy yếu và người ở xa. */
export function luoiDa(d: TenDang, vung: readonly string[], lod: Lod): BufferGeometry {
  return nho(`da:${d}:${vung}:${lod}`, () => {
    const c = layChung(), g = new BufferGeometry(), I: number[] = []; for (const v of vung) for (const i of c.l(`I${lod}${v}`)) I.push(i);
    g.setAttribute('position', new BufferAttribute(diem(d), 3)); g.setAttribute('normal', new BufferAttribute(daNor(d), 3)); g.setAttribute('uv', new BufferAttribute(c.l('uv') as Uint16Array, 2, true));
    g.setAttribute('skinIndex', new BufferAttribute(c.l('xi') as Uint8Array, 4)); g.setAttribute('skinWeight', new BufferAttribute(c.l('xw') as Uint8Array, 4, true)); g.setIndex(I); g.computeBoundingSphere(); nhaChung.add(g); return g;
  });
}
/** Tóc của một dáng, buộc hẳn vào đầu. `phan` D là đuôi tóc của kiểu cột đuôi gà. */
export function luoiToc(t: TenToc, d: TenDang, lod: Lod, phan: 'I' | 'D' = 'I'): BufferGeometry {
  return nho(`toc:${t}:${d}:${lod}:${phan}`, () => { const o = layToc(t), co_ = Object.keys(o.h.m).filter((k) => (DANG as readonly string[]).includes(k)) as TenDang[], dd = o.h.m[d] ? d : (co_.find((k) => layDang(k)) ?? co_[0]), a = so(o.l(dd), 1 / layChung().h.lt), k = layDang(d).h.khop, g = new BufferGeometry(); let P = a;
    if (dd !== d) { const q = layDang(dd)?.h.khop ?? k, s = (k.dinh[1] - k.dau[1]) / (q.dinh[1] - q.dau[1]); P = new Float32Array(a.length); for (let i = 0; i < a.length; i++) P[i] = (a[i] - q.dau[i % 3]) * s + k.dau[i % 3]; }
    const I = o.l(`${phan}${Math.min(1, lod)}`); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(phapTuyen(P, I, trung(o.l(dd))), 3)); g.setAttribute('uv', new BufferAttribute(o.l('uv') as Uint16Array, 2, true)); g.setIndex(new BufferAttribute(I as Uint16Array, 1)); nhaChung.add(g); return g; });
}
