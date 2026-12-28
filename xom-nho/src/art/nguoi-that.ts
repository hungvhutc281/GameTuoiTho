// Cửa nối giữa tranh vẽ phẳng và người thật. Tệp này rất nhẹ: chưa tải được người thì hình vẽ cũ vẫn hiện, tải xong thì đổi sang.
import type { Ctx, KidLook, KidPose } from './figures.ts';
import type { MauDieu } from './dieu-ve.ts';
import type { Deo } from './nguoi-deo.ts';
import type { ViecThu } from '../thu/song.ts';
import type { TenThu } from '../thu/thu.ts';

/** Vẽ được thì trả về true; false là để nét vẽ cũ lo. */
export interface VeThat { kid(c: Ctx, x: number, y: number, h: number, look: KidLook, pose: KidPose): boolean; deo(c: Ctx, x: number, y: number, h: number, look: KidLook, o: Deo): boolean; /** Ông ngồi kể chuyện, tay cầm quạt mo. */ ong(c: Ctx, x: number, y: number, h: number, t: number): boolean; /** Cô Bống trong trò trốn tìm. */ co(c: Ctx, x: number, y: number, h: number, o: CoDang): boolean; /** Con vật cao `h`, bàn chân ở (x, y), quay sang phải khi `dir` dương. */ thu(c: Ctx, x: number, y: number, h: number, dir: number, o: ThuDang): boolean; /** Con diều sáo đang bay, nửa sải cánh dài `s`. Trả về chỗ buộc dây trên tranh, hoặc null khi chưa vẽ được. */ dieu?(c: Ctx, x: number, y: number, s: number, o: DieuDang): [number, number] | null }
/** Diều đang bay ra sao: nghiêng cánh, quay sang bên, ngửa ra sau (rađian), gió căng từ 0 tới 1. */
export interface DieuDang { nghieng: number; quay?: number; ngua?: number; gio?: number; /** Con diều người chơi tự làm. */ mau: MauDieu; /** Diều nằm yên trên bàn, vải không phập phồng. */ yen?: boolean }
/** Con vật đang làm gì. Không ghi `viec` thì tự đi khi bị dời chỗ, đứng yên thì ngó nghiêng, ăn. */
export interface ThuDang { ten: TenThu; viec?: ViecThu; mau?: string; net?: string; /** Há miệng kêu. */ mieng?: number; gio?: number; nhay?: number; /** Xoay về phía người xem: 0 nhìn ngang, 1.57 nhìn thẳng. */ ngang?: number; /** Bạn nhỏ hay kỵ sĩ ngồi trên lưng. */ cuoi?: KidLook; /** Tranh tĩnh. */ tinh?: boolean; an?: boolean }
export interface CoDang { che?: boolean; nhin?: number; do_?: boolean }
export const THAT: { v: VeThat | null } = { v: null };
/** Bong bóng lời vừa hiện ở đâu, để bạn đứng ngay dưới mấp máy môi. */
export const BONG = { x: 0, y: 0, luc: -1e9 };

/** Hai lòng bàn tay của người vừa vẽ (trái, phải theo người xem), thước 100 tính từ bàn chân. */
export const TAY_CUOI: [[number, number], [number, number]] = [[-20, -38], [20, -38]];
export const datTay = (i: 0 | 1, x: number, y: number) => { TAY_CUOI[i][0] = x; TAY_CUOI[i][1] = y; };
/** Bàn tay của người vừa vẽ bằng kid() hay deo() ở (x, y), cao `h`, đang ở đâu trên tranh: để buộc dây, cắm gậy, cầm cờ đúng vào nắm tay. */
export const tayO = (x: number, y: number, h: number, i: 0 | 1): [number, number] => [x + (TAY_CUOI[i][0] * h) / 100, y + (TAY_CUOI[i][1] * h) / 100];
/** Như `tayO`, cho người vừa vẽ ở gốc toạ độ rồi cả khung được dời tới (x, y) và xoay góc `a`. */
export const tayXoay = (x: number, y: number, h: number, i: 0 | 1, a: number): [number, number] => { const [p, q] = tayO(0, 0, h, i), m = Math.cos(a), n = Math.sin(a); return [x + p * m - q * n, y + p * n + q * m]; };

const cho = new Set<() => void>(); let dang: Promise<boolean> | null = null;
/** Gọi `f` khi người thật vừa sẵn sàng, để tranh tĩnh tự vẽ lại. Trả về hàm thôi chờ. */
export const khiCoNguoi = (f: () => void) => { cho.add(f); return () => { cho.delete(f); }; };
/* ---- Tập ảnh in sẵn cho bìa và biểu tượng: trang nào chỉ có tranh tĩnh thì không cần tải cả bộ 3D ---- */
export const khoaTinh = (loai: string, l: KidLook | null, o: unknown) => loai + (l ? [l.shirt, l.shorts, l.skin, +!!l.tank, +!!l.star, +!!l.bow, l.hat ?? ''].join() : '') + JSON.stringify(o, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
/** Mỗi ảnh: chỗ trong tờ lớn, cỡ, góc trên bên trái so với bàn chân (thước 100), rồi hai bàn tay nếu là người. */
type O = [x: number, y: number, w: number, h: number, ox: number, oy: number, ...tay: number[]];
const to = new Map<string, { anh: HTMLImageElement; o: O; q: number }>(); let cho_ = 0; const gan: typeof to = new Map(); const doiTo = new Map<string, Promise<void>>();
const tinh = (khoa: string, c: Ctx, x: number, y: number, h: number) => { const t = to.get(khoa) ?? gan.get(khoa.split('{')[0]); if (!t) return cho_ > 0; /* khác tư thế chút ít thì lấy ảnh cùng bạn đó */ const s = h / 100, [a, b, w, k, ox, oy, t0, t1, p0, p1] = t.o; if (p1 !== undefined) { datTay(0, t0, t1); datTay(1, p0, p1); } c.drawImage(t.anh, a, b, w, k, x + ox * s, y + oy * s, (w / t.q) * s, (k / t.q) * s); return true; };
const TINH: VeThat = { kid: (c, x, y, h, l, p) => tinh(khoaTinh('k', l, p), c, x, y, h), deo: (c, x, y, h, l, o) => tinh(khoaTinh('d', l, o), c, x, y, h), ong: (c, x, y, h) => tinh('o', c, x, y, h), co: (c, x, y, h, o) => tinh(khoaTinh('c', null, o), c, x, y, h), thu: (c, x, y, h, d, o) => tinh(khoaTinh('t' + o.ten, null, { d: d < 0 ? -1 : 1, ...o }), c, x, y, h) };
/** Tải một tờ ảnh in sẵn rồi vẽ lại tranh. Trong lúc chờ thì chừa trống chỗ người, khỏi nháy từ hình cũ sang hình mới. */
export const napTinh = (ten: 'bia' | 'bieu-tuong') => { let p = doiTo.get(ten); if (p) return p; cho_++; THAT.v ??= TINH; const thoi = setTimeout(() => { cho_ = 0; baoCoNguoi(); }, 4000);
  p = (async () => { try { const [d, anh] = await Promise.all([fetch(`./nguoi/${ten}.json`).then((r) => r.json() as Promise<{ q: number; o: Record<string, O> }>), new Promise<HTMLImageElement>((ok, hong) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => hong(new Error(ten)); a.src = `./nguoi/${ten}.webp`; })]); for (const [k, o] of Object.entries(d.o)) { const x = { anh, o, q: d.q }; to.set(k, x); gan.set(k.split('{')[0], x); } } catch (e) { console.warn('Chưa có ảnh in sẵn', e); doiTo.delete(ten); } finally { clearTimeout(thoi); cho_ = Math.max(0, cho_ - 1); baoCoNguoi(); } })(); doiTo.set(ten, p); return p; };

export const baoCoNguoi = () => { for (const f of [...cho]) f(); };
/** Tải người thật cho trang vẽ phẳng. Máy không có đồ họa 3D hay mạng hỏng thì thôi, không phiền ai. */
export const napNguoi = () => (dang ??= import('../nguoi/anh2d.ts').then((m) => m.moAnh()).then((v) => { if (v) { THAT.v = v; baoCoNguoi(); } return !!v; }).catch((e) => { console.warn('Chưa có người thật cho tranh phẳng', e); dang = null; return false; }));
