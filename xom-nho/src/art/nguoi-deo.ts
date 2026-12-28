// Đứa trẻ có tay chân đặt được đúng chỗ: cầm gậy, đạp đu, đứng cà kheo, vật nhau.
// Mọi tọa độ theo thước 100 của kid(): bàn chân ở y = 0, đỉnh đầu khoảng y = -97.
import { INK, ao, dau, quan, type CamTay, type Ctx, type KidLook, type KidPose } from './figures.ts';
import { TAU } from '../engine/util.ts';
import { THAT, datTay } from './nguoi-that.ts';
import { camVe } from './vat-that.ts';

type P = readonly [number, number];
export interface Deo {
  /** Bàn chân trái, phải (nhìn từ phía người xem). */
  chan?: [P, P];
  /** Bàn tay trái, phải. Bỏ trống thì buông xuôi. */
  tay?: [P, P];
  /** Khuỵu gối, 0 đứng thẳng, 1 ngồi thụp. */
  nhun?: number;
  /** Người ngả sang bên, tính bằng radian. */
  nga?: number;
  /** Mặt ngó sang trái hay phải, -1 đến 1. */
  quay?: number;
  view?: KidPose['view']; mood?: KidPose['mood']; blink?: boolean;
  /** Đầu gối gập ra ngoài (mặc định) hay cùng gập về một phía. */
  goi?: number;
  /** Bàn chân không dép. */
  dat?: boolean;
  /** Tay vẽ sau thân, khi vật cầm nằm phía sau. */
  taySau?: boolean;
  /** Đang nói hay đang hát. */
  noi?: boolean;
  cam?: CamTay;
  camTo?: number;
  /** Hai nắm tay siết lại, khi đang cầm dây, cầm gậy. */
  siet?: boolean;
}

/** Một khúc tay hay chân hai đốt, khuỷu gập về phía `huong`. */
function khuc(c: Ctx, a: P, b: P, dai: number, huong: number, mau: string, day: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, lech = d < dai ? Math.min(Math.sqrt(dai * dai - d * d), (dai - d) * 1.25) : 0; // gần duỗi thẳng thì gập rất ít
  const mx = (a[0] + b[0]) / 2 - (dy / d) * lech * huong, my = (a[1] + b[1]) / 2 + (dx / d) * lech * huong;
  for (const [m, w] of [[INK, day + 3], [mau, day]] as const) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.stroke(); }
}

/** Vẽ một bạn cao `h`, bàn chân ở (x, y). Trả về chỗ hai vai để buộc dây, đeo đồ. */
export function deo(c: Ctx, x: number, y: number, h: number, look: KidLook, o: Deo = {}) {
  for (const i of [0, 1] as const) { const p = o.tay?.[i] ?? [i ? 20 : -20, -37]; datTay(i, p[0], p[1]); }
  if (THAT.v?.deo(c, x, y, h, look, o)) return;
  const s = h / 100, nhun = o.nhun ?? 0, nga = o.nga ?? 0, back = o.view === 'back', chan = o.chan ?? [[-7, -3], [7, -3]];
  const hx = (chan[0][0] + chan[1][0]) / 2, hy = Math.max(chan[0][1], chan[1][1]) + 3 - 32 + nhun * 19; // hông
  const cs = Math.cos(nga), sn = Math.sin(nga), xoay = (px: number, py: number): P => [hx + px * cs - (py + 32) * sn, hy + px * sn + (py + 32) * cs];
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  for (const i of [0, 1] as const) {
    const g = i ? 1 : -1, [fx, fy] = chan[i];
    khuc(c, xoay(g * 6, -32), [fx, fy], 30, o.goi ?? -g, look.skin, 6.5);
    c.fillStyle = o.dat ? look.skin : '#d9a13c'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.ellipse(fx + (o.quay ?? 0) * 2, fy + 1.5, 6.5, 3.4, 0, 0, TAU); c.fill(); c.stroke();
  }
  const tay = () => { for (const i of [0, 1] as const) {
    const g = i ? 1 : -1, v = xoay(g * 11, -57), b = o.tay?.[i] ?? xoay(g * 20, -37);
    khuc(c, v, b, 25, b[1] < v[1] - 6 ? -g : g, look.skin, 5.6);
    c.fillStyle = look.skin; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(b[0], b[1], 3.9, 0, TAU); c.fill(); c.stroke(); camVe(c, o.cam?.[i], b[0], b[1], g, 1.4 * (o.camTo ?? 1));
  } };
  if (o.taySau) tay();
  c.save(); c.translate(hx, hy); c.rotate(nga); c.translate(0, 32); quan(c, look); ao(c, look, back); c.restore();
  c.save(); c.translate(hx, hy); c.rotate(nga * 0.7); c.translate(-nga * 0.3 * 25, 32); dau(c, look, { view: o.view ?? 'front', mood: o.mood ?? 'vui', blink: o.blink }, o.quay ?? 0); c.restore();
  if (!o.taySau) tay();
  c.restore();
}
