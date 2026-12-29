// Góc nhìn từ con diều: bấm nút thì máy quay bay vút dọc sợi dây lên sát cánh diều rồi nhìn xuống làng, bấm nữa thì đổi góc, vòng cuối lại về mặt đất.
// Trò Thả diều và con diều mang đi khắp làng cùng dùng.
import type { Vector3 } from 'three';
import { INK, type Ctx } from '../art/figures.ts';
import { chuTo } from './duong-lang/ve-tren.ts';

const { PI, sin, cos, tan, min, max, exp, hypot, atan2 } = Math, TAU = PI * 2;
const gan = (a: number) => a - TAU * Math.round(a / TAU);

/** `a` là máy đứng phía nào của con diều (0 là phía người thả, PI là phía bên kia), lùi ra sau và nhô lên trên con diều mấy mét. */
const GOC = [
  { ten: 'Về mặt đất', a: 0, sau: 5, cao: 1.6 },
  { ten: 'Từ con diều nhìn xuống', a: PI - 0.36, sau: 5, cao: 1.7 },
  { ten: 'Nhìn thẳng xuống đất', a: PI - 0.2, sau: 1.8, cao: 5.4 },
  { ten: 'Theo diều ngắm chân trời', a: 0.3, sau: 5.4, cao: 1.6 },
] as const;
/** Nhìn từ trên cao thì người bé tí: vẽ mũi tên nhún và tên trên đầu cho khỏi phải tìm. (px, py) là đỉnh đầu trên màn hình. */
export function chiNguoi(c: Ctx, ten: string, px: number, py: number, w: number, k: number, t: number) {
  const y = py - 3 + sin(t * 5) * 3; c.save(); c.globalAlpha = max(0, min(1, (k - 0.6) * 3)); c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, y); c.lineTo(px - 8, y - 11); c.lineTo(px + 8, y - 11); c.closePath(); c.fill(); c.stroke(); chuTo(c, ten, max(40, min(w - 40, px)), y - 22, 15, '#fffdf6'); c.restore();
}
/** Màn hình ngang hay thấp thì khung chữ che mất nửa trên: góc đầu tiên lên cao hơn, gần hơn cho con diều nằm giữa hình. */
const THAP = { sau: 4.4, cao: 3 } as const, manThap = () => innerWidth > innerHeight * 0.8 || innerHeight < 700;
/** Bay từ mặt đất lên tới con diều mất mấy giây. */
const BAY = 1.35;

export class NhinDieu {
  /** Đang ở góc nào, 0 là đứng dưới đất. */ kieu = 0; /** Máy đã lên tới đâu: 0 ở mặt đất, 1 ở sát con diều. */ k = 0;
  private u = 0; private sau: number = GOC[1].sau; private cao: number = GOC[1].cao; private ngang = -0.6; private moi = true;
  /** Sang góc kế tiếp, trả về tên góc. */
  doi() { this.kieu = (this.kieu + 1) % GOC.length; return GOC[this.kieu].ten; }
  /** Về mặt đất ngay. */
  xuong() { this.kieu = 0; }
  /** Góc này thì máy đứng phía nào của con diều. */
  get a() { return GOC[this.kieu].a; }
  buoc(dt: number) {
    const g = this.kieu === 1 && manThap() ? THAP : GOC[this.kieu], d = this.kieu ? 1 : 0, e = this.u > 0.001 ? 1 - exp(-dt / 0.32) : 1; if (this.kieu) { this.sau += (g.sau - this.sau) * e; this.cao += (g.cao - this.cao) * e; }
    this.moi = this.u <= 0.001; this.u = max(0, min(1, this.u + (d > this.u ? dt : -dt) / BAY)); this.k = this.u * this.u * (3 - 2 * this.u);
  }
  /** Trộn chỗ đứng dưới đất (`cp` nhìn về `ct`, góc mở `fov` độ) với chỗ trên con diều. `a` và `ngua` là góc người chơi đang vuốt. Trả về góc mở mới. */
  may(dt: number, cp: Vector3, ct: Vector3, fov: number, tam: Vector3, nguoi: Vector3, a: number, ngua: number, doc: boolean) {
    const { k } = this; if (k <= 0) return fov; const f = doc ? 64 : 58, x = tam.x + sin(a) * this.sau, z = tam.z + cos(a) * this.sau, y = max(1.3, tam.y + this.cao);
    const toi = atan2(nguoi.y + 0.7 - y, hypot(nguoi.x - x, nguoi.z - z)), dich = this.kieu === 3 ? -0.3 : this.kieu === 2 ? -1.19 : min(-0.18, toi + ((f * PI) / 180) * (manThap() ? 0.24 : 0.12)); if (this.kieu) this.ngang += (dich - this.ngang) * (this.moi ? 1 : 1 - exp(-dt / 0.3));
    const yT = atan2(-sin(a), -cos(a)), pT = max(-1.5, min(0.7, this.ngang - ngua * 0.75)), dx = ct.x - cp.x, dy = ct.y - cp.y, dz = ct.z - cp.z, yD = atan2(dx, dz), pD = atan2(dy, hypot(dx, dz)), yaw = yD + gan(yT - yD) * k, p = pD + (pT - pD) * k;
    cp.set(cp.x + (x - cp.x) * k, cp.y + (y - cp.y) * k, cp.z + (z - cp.z) * k); ct.set(cp.x + sin(yaw) * cos(p) * 9, cp.y + sin(p) * 9, cp.z + cos(yaw) * cos(p) * 9);
    return (360 / PI) * Math.atan(tan((fov * PI) / 360) * (1 - k) + tan((f * PI) / 360) * k);
  }
}
