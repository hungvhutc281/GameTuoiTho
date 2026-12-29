// Cần điều khiển vẽ trên màn hình, dùng chung cho mọi trò phải dắt nhân vật đi.
import { INK, type Ctx } from '../art/figures.ts';
import { ghim } from './ghim.ts';
import { TAU, type ChoCan, type Joy } from './util.ts';

const { PI, max, min, sin } = Math;

/** Lề hai bên. Màn hình quá rộng thì kéo hai cụm vào gần giữa, khỏi phải rê chuột từ mép này sang mép kia. */
export const le = (w: number) => max(w < 350 ? 9 : 14, (w - 1080) / 2);
/** Bán kính nút bấm. */
export const co = (w: number, h: number) => (w < 350 || h < 340 ? 30 : min(w, h) < 600 ? 34 : 42);
/** Chỗ của cần ở góc trái dưới, đứng yên suốt ván. `nang` là nhấc lên bao nhiêu để chừa chỗ cho chữ ở mép dưới. */
export function choCan(w: number, h: number, nang = 0): ChoCan { const r = co(w, h) * 1.62; return { x: le(w) + r + 4, y: h - r - 22 - nang, r }; }

/** Hai bạn chơi chung một máy thì bạn ngồi đối diện có cần ở góc phải trên. */
export function choCan2(w: number, h: number): ChoCan { const r = co(w, h) * 1.62; return { x: w - le(w) - r - 4, y: r + (w > h ? 66 : max(74, h * 0.09)), r, nguoc: true }; }

/** Vẽ cần ở `o`, núm lệch theo `jx`, `jy`. `moi`: chưa ai chạm thì vòng nhấp nháy mời bé kéo. */
export function veCan(c: Ctx, o: ChoCan, jx: number, jy: number, dung: boolean, moi = false, t = 0) { ghim(c, () => ve(c, o, jx, jy, dung, moi, t)); }
function ve(c: Ctx, o: ChoCan, jx: number, jy: number, dung: boolean, moi: boolean, t: number) {
  const { x, y, r } = o; c.save(); c.globalAlpha = dung ? 0.6 : 0.5; c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); if (moi && !dung) { c.globalAlpha = 0.5 + 0.5 * sin(t * 7); c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.stroke(); }
  c.globalAlpha = 0.85; c.fillStyle = '#1f6f63'; for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate((i * PI) / 2); c.beginPath(); c.moveTo(r - 6, 0); c.lineTo(r - 17, -8); c.lineTo(r - 17, 8); c.closePath(); c.fill(); c.restore(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.globalAlpha = 0.95; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x + jx * r * 0.62, y + jy * r * 0.62, r * 0.42, 0, TAU); c.fill(); c.stroke(); c.restore();
}

/** Cho trò dùng `Joy`: cần nằm cố định ở góc, máy nào cũng thấy. `nguoc` là cần của bạn ngồi đối diện. */
export function veJoy(c: Ctx, w: number, h: number, joy: Joy, moi: boolean, t: number, nang = 34, nguoc = false) { joy.o = nguoc ? choCan2(w, h) : choCan(w, h, nang); veCan(c, joy.o, joy.rx, joy.ry, joy.on || !!(joy.rx || joy.ry), moi, t); }
