export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Góc máy quay của sân 3D đang chơi (san-3d.ts), trò khác thì luôn là 0. */
export const MAY = { a: 0 };
/** Đổi hướng trên màn hình ra hướng trên sân: máy quay xoay đi đâu thì đẩy cần lên vẫn là chạy ra xa. */
export const theoMay = (x: number, y: number): [number, number] => { const c = Math.cos(MAY.a), s = Math.sin(MAY.a); return [x * c + y * s, y * c - x * s]; };

/** Cần điều khiển: chạm chỗ nào cũng được, kéo hướng nào thì đi hướng đó. */
/** Vòng tròn của cần trên màn hình. `nguoc` là cần của bạn ngồi đối diện, nằm ở góc phải trên. */
export interface ChoCan { x: number; y: number; r: number; nguoc?: boolean }
/** Ngón tay to hơn mũi chuột nên được chạm lố ra ngoài vòng nhiều hơn. */
const LO = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 34 : 14;
/** Chạm ở (x, y) có phải là nắm cần không. Lệch về phía góc màn hình thì châm chước thêm, vì ở đó chẳng có gì khác để bấm. */
export const trongCan = (o: ChoCan, x: number, y: number) => { const k = o.nguoc ? -1 : 1, dx = (x - o.x) * k, dy = (y - o.y) * k; return Math.hypot(dx < 0 ? dx * 0.6 : dx, dy > 0 ? dy * 0.6 : dy) < o.r + LO; };
/** Ngón ở (x, y) thì núm lệch đi đâu, dài nhất là 1. */
export const nghieng = (o: ChoCan, x: number, y: number): [number, number] => { const dx = (x - o.x) / (o.r * 0.72), dy = (y - o.y) / (o.r * 0.72), d = Math.hypot(dx, dy); if (d < 0.16) return [0, 0]; const k = Math.min(1, d) / d; return [dx * k, dy * k]; };
/** Cần điều khiển của các trò phải dắt nhân vật đi. */
export class Joy {
  on = false;
  /** Núm cần đang lệch đi đâu trên màn hình, độ dài từ 0 đến 1. */
  rx = 0;
  ry = 0;
  /** Hướng đi trên sân, đã tính cả góc máy quay. Gán vào thì hiểu là hướng trên màn hình. */
  get x() { return MAY.a ? theoMay(this.rx, this.ry)[0] : this.rx; }
  get y() { return MAY.a ? theoMay(this.rx, this.ry)[1] : this.ry; }
  set x(v) { this.rx = v; }
  set y(v) { this.ry = v; }
  /** Chỗ của cần trên màn, xem can.ts. Cần đứng yên ở đó: kéo tay đi đâu thì cũng chỉ có núm lệch theo, tính từ tâm vòng. */
  o: ChoCan | null = null;
  private so = 0;
  trong(x: number, y: number) { return !!this.o && trongCan(this.o, x, y); }
  /** Đặt ngón `so` xuống. Trả về false khi chạm ngoài vòng: chỗ ấy là để xoay nhìn quanh hay bấm nút khác, cần không chạy tới. */
  down(x: number, y: number, so = 1) { if (!this.trong(x, y)) return false; this.on = true; this.so = so; this.move(x, y, so); return true; }
  move(x: number, y: number, so = 1) { if (this.on && so === this.so && this.o) [this.rx, this.ry] = nghieng(this.o, x, y); }
  /** Nhấc ngón `so`, để trống là thả hẳn. Trả về đúng là ngón đang giữ cần hay không. */
  up(so = this.so) { if (!this.on || so !== this.so) return false; this.on = false; this.x = this.y = 0; return true; }
  /** Phím mũi tên trên máy tính. */
  phim(x: number, y: number) { if (this.on) return; const d = Math.hypot(x, y) || 1; this.x = x / d; this.y = y / d; }
}
