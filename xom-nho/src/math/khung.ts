// Khung vẽ chung cho các cảnh toán thêm sau. Phần động vẽ trong một ô rộng 100, cao 110, đáy ô sát đáy cảnh, nên máy nào cũng cân.
// Khoảng y dưới 24 để trống vì ở đó có nút quay lại và ô đếm câu.
import type { Ctx, KidPose } from '../art/figures.ts';
import type { Look } from '../engine/quiz.ts';
import type { Scene } from './scenes.ts';

/** `y(q)` đổi độ cao trong ô ra điểm ảnh, `x(q)` tương tự, `u` là một đơn vị. */
export interface Nen { u: number; x(q: number): number; y(q: number): number }
const donVi = (w: number, h: number) => Math.min(w / 100, h / 110);
export const canh = <P,>(nen: (c: Ctx, w: number, h: number, n: Nen) => void, ve: (c: Ctx, p: P, k: Look) => void): Scene => ({
  back(c, w, h) { const u = donVi(w, h); nen(c, w, h, { u, x: (q) => w / 2 + (q - 50) * u, y: (q) => h - (110 - q) * u }); },
  draw(c, w, h, pic, k) { const u = donVi(w, h); c.translate(w / 2 - 50 * u, h - 110 * u); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; ve(c, pic as P, k); },
});

export const pose = (k: Look, p: Partial<KidPose> = {}): KidPose => ({ view: 'front', stride: 0, running: false, arm: 0.2, mood: k.mood === 'dung' ? 'cuoi' : k.mood === 'sai' ? 'lo' : 'vui', blink: k.t % 3.1 < 0.12, ...p });
/** Nhảy mừng khi đúng; `lech` để mỗi đứa nhảy một nhịp. */
export const hop = (k: Look, h: number, lech = 0) => (k.mood === 'dung' ? Math.abs(Math.sin(Math.min(k.since, 1.4) * 7 + lech)) * h * Math.max(0, 1 - k.since / 1.5) : 0);
/** Từ 0 lên 1 kể từ lúc trả lời đúng, sau `tre` giây, trong `dai` giây. */
export const den = (k: Look, dai = 0.6, tre = 0) => (k.mood === 'dung' ? muot((k.since - tre) / dai) : 0);
export const muot = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
export const xong = (k: Look) => k.mood !== 'hoi';
