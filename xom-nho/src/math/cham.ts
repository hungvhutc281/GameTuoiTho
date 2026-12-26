// Chạm vào hình trong cảnh toán: con vật kêu thật, nảy lên và mang một con số để bé đếm bằng tay.
// Mỗi khung hình, cảnh khai lại những chỗ chạm được bằng `cho()`; toạ độ theo hệ đang vẽ nên cảnh phóng to nhỏ gì cũng đúng.
import { INK, type Ctx } from '../art/figures.ts';
import type { Question } from '../engine/quiz.ts';

interface Vung { id: string; x: number; y: number; r: number; keu?: () => void; dap?: string; dem: boolean }
let vung: Vung[] = [], so = 0;
const nhan = new Map<string, { luc: number; so: number }>(), gio = () => performance.now() / 1000;
/** Câu đang hỏi và lúc bắt đầu hỏi. */
export const luot: { q: Question | null; luc: number } = { q: null, luc: 0 };

export const moKhung = (q: Question) => { vung = []; luot.q = q; };
export const cauMoi = () => { nhan.clear(); vung = []; so = 0; luot.luc = gio(); };   // bỏ vùng chạm của câu cũ, khung hình sau khai lại
/** Câu này hỏi được bao nhiêu giây rồi. */
export const tuoi = () => gio() - luot.luc;

/** Khai một chỗ chạm được, tâm (x, y), bán kính r. `keu`: tiếng của nó. `dap`: chạm là chọn đáp án có chữ này. `dem`: chạm thì đánh số để đếm. */
export function cho(c: Ctx, id: string, x: number, y: number, r: number, o: { keu?: () => void; dap?: string; dem?: boolean } = {}) {
  const m = c.getTransform(); vung.push({ id, x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, r: r * Math.hypot(m.a, m.b), keu: o.keu, dap: o.dap, dem: !!o.dem });
}
/** Vừa chạm vào thì từ 1 giảm dần về 0. */
export const nhun = (id: string) => { const n = nhan.get(id); return n ? Math.max(0, 1 - (gio() - n.luc) / 0.5) : 0; };
/** Độ nảy lên của thứ vừa bị chạm. */
export const nay = (id: string, cao: number) => { const k = nhun(id); return k ? Math.abs(Math.sin(k * Math.PI * 2)) * cao * k : 0; };

/** Số thứ tự đã đếm, vẽ thành huy hiệu tròn. */
export function huyHieu(c: Ctx, id: string, x: number, y: number, r: number) {
  const n = nhan.get(id); if (!n?.so) return; const s = 1 + nhun(id) * 0.5;
  c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x, y, r * s, 0, Math.PI * 2); c.fill(); c.stroke();
  c.font = `400 ${r * 1.25 * s}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(String(n.so), x, y + r * 0.08);
}

/** Chạm tại điểm (x, y) của canvas. Trả về số thứ tự đáp án nếu chỗ đó là một đáp án. */
export function cham(x: number, y: number): number | undefined {
  let v: Vung | undefined, gan = Infinity; for (const k of vung) { const d = Math.hypot(k.x - x, k.y - y) / k.r; if (d < 1 && d < gan) { gan = d; v = k; } }
  if (!v) return undefined;
  const cu = nhan.get(v.id); nhan.set(v.id, { luc: gio(), so: cu?.so || (v.dem ? ++so : 0) }); v.keu?.();
  const i = v.dap === undefined ? -1 : luot.q!.options.indexOf(v.dap); return i < 0 ? undefined : i;
}
