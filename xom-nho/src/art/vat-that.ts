// Ảnh thật của đồ chơi, đồ dùng: một tờ public/vat/vat.webp dùng chung cho mọi trò, biểu tượng và phần hướng dẫn.
// Tệp này rất nhẹ và không cần 3D. Chưa tải được ảnh thì các hàm trả về false để nét vẽ cũ lo.
import type { Ctx } from './figures.ts';
import { baoCoNguoi } from './nguoi-that.ts';
import type { TenVat } from '../nguoi/vat-3d.ts';

export type TenHinh = 'coca' | 'bohuc' | 'dep' | 'trong' | 'nieu' | 'dieu' | 'quay0' | 'quay1' | 'quay2' | 'quay3' | 'quay4' | 'cau' | 'bao' | 'cuon' | 'buoi' | 'biking' | 'bi0' | 'bi1' | 'bi2' | 'bi3' | 'bi4' | 'bi5' | 'ngoi' | 'que';
type O = [x: number, y: number, w: number, h: number];
let to: HTMLImageElement | null = null, bang: Record<string, O> = {}, dang: Promise<boolean> | null = null;

/** Tải tờ ảnh rồi báo tranh tĩnh vẽ lại. Gọi mấy lần cũng chỉ tải một lần. */
export const napVat = () => (dang ??= (async () => {
  try {
    const [b, a] = await Promise.all([fetch('./vat/vat.json').then((r) => r.json() as Promise<Record<string, O>>), new Promise<HTMLImageElement>((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => hong(new Error('vat')); i.src = './vat/vat.webp'; })]);
    await a.decode?.().catch(() => {}); bang = b; to = a; baoCoNguoi(); return true;
  } catch (e) { console.warn('Chưa có ảnh đồ vật', e); dang = null; return false; }
})());
export const coHinh = () => !!to;
/** Tỉ lệ rộng trên cao của một món. */
export const tiLe = (t: TenHinh) => { const o = bang[t]; return o ? o[2] / o[3] : 1; };

/** Vẽ một món cao `h`, tâm ở (x, y), xoay `rot`. `dep` là ép dẹt theo chiều dọc màn hình (nhìn nghiêng), `lat` là soi gương. */
export function hinh(c: Ctx, t: TenHinh, x: number, y: number, h: number, rot = 0, dep = 1, lat = false): boolean {
  if (!to) return false; const o = bang[t]; if (!o) return false; const w = (h * o[2]) / o[3];
  c.save(); c.translate(x, y); if (dep !== 1) c.scale(1, dep); if (rot) c.rotate(rot); if (lat) c.scale(-1, 1); c.drawImage(to, o[0], o[1], o[2], o[3], -w / 2, -h / 2, w, h); c.restore(); return true;
}
/** Món cầm tay cho bản vẽ phẳng, khi máy không có người thật: cỡ tính theo thước 100 của nhân vật. */
const CO_TAY: Record<TenVat, [TenHinh, number, number]> = { coca: ['coca', 11, 0], bohuc: ['bohuc', 9, 0], dep: ['dep', 22, 1], quay: ['quay0', 12, 0], ngoi: ['ngoi', 7, 0], nieu: ['nieu', 17, 0], buoi: ['buoi', 9, 0], que: ['que', 0.8, 1.2], cuon: ['cuon', 14, 0.5] };
export function camVe(c: Ctx, t: TenVat | null | undefined, x: number, y: number, ben: number, to = 1.4) { if (t) { const [k, h, a] = CO_TAY[t], cao = (h * to) / 1.4; hinh(c, k, x + ben * 2, y - cao * 0.2, cao, ben * a); } }
/** Phủ một mảng chất liệu lên vùng đang cắt (đã gọi `clip`). */
export function phu(c: Ctx, t: TenHinh, x: number, y: number, w: number, h: number): boolean { if (!to) return false; const o = bang[t]; if (!o) return false; c.drawImage(to, o[0] + 1, o[1] + 1, o[2] - 2, o[3] - 2, x, y, w, h); return true; }

/** Vẽ dây hay gậy sau người mà vẫn thấy các nắm tay ở ngoài: chừa ra quanh mỗi nắm tay một vòng bán kính `r`. */
export function trongTay(c: Ctx, tay: readonly (readonly [number, number])[], r: number, f: () => void) {
  c.save(); for (const [x, y] of tay) { c.beginPath(); c.rect(x - 4000, y - 4000, 8000, 8000); c.arc(x, y, r, 0, Math.PI * 2); c.clip('evenodd'); } f(); c.restore();
}

/** Dây thừng xoắn đi theo đường vừa dựng bằng `duong`. */
export function thung(c: Ctx, day: number, duong: () => void, mau = '#c9a468') {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]);
  for (const [m, d] of [['#6d4a20', day * 1.18], [mau, day], ['rgba(255,240,205,.5)', day * 0.36]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); duong(); c.stroke(); }
  c.lineCap = 'butt'; c.strokeStyle = 'rgba(92,58,20,.5)'; c.lineWidth = day; c.setLineDash([Math.max(0.8, day * 0.12), Math.max(1.4, day * 0.36)]); c.beginPath(); duong(); c.stroke(); c.restore();
}
