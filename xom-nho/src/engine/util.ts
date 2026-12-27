export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Cần điều khiển vô hình: chạm chỗ nào cũng được, kéo hướng nào thì đi hướng đó. */
export class Joy {
  on = false;
  x = 0; // hướng, độ dài từ 0 đến 1
  y = 0;
  private ax = 0;
  private ay = 0;
  private reach: number;
  constructor(reach = 46) { this.reach = reach; }
  down(x: number, y: number) { this.on = true; this.ax = x; this.ay = y; this.x = this.y = 0; }
  move(x: number, y: number) {
    if (!this.on) return;
    let dx = x - this.ax, dy = y - this.ay;
    const d = Math.hypot(dx, dy);
    if (d > this.reach) { // tâm trôi theo ngón tay để đổi hướng nhanh
      this.ax = x - (dx / d) * this.reach; this.ay = y - (dy / d) * this.reach;
      dx = (dx / d) * this.reach; dy = (dy / d) * this.reach;
    }
    this.x = dx / this.reach; this.y = dy / this.reach;
  }
  up() { this.on = false; this.x = this.y = 0; }
  /** Phím mũi tên trên máy tính. */
  phim(x: number, y: number) { if (this.on) return; const d = Math.hypot(x, y) || 1; this.x = x / d; this.y = y / d; }
}
