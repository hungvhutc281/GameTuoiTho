export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Cần điều khiển: chạm chỗ nào cũng được, kéo hướng nào thì đi hướng đó. */
export class Joy {
  on = false;
  x = 0; // hướng, độ dài từ 0 đến 1
  y = 0;
  private ax = 0;
  private ay = 0;
  private reach: number;
  constructor(reach = 46) { this.reach = reach; }
  /** Chỗ cần đang vẽ sẵn trên màn, xem can.ts. Chạm trong đó thì tính từ tâm: bấm vào mũi tên nào là đi hướng đó ngay, không phải kéo. */
  o: { x: number; y: number; r: number } | null = null;
  get tam() { return [this.ax, this.ay] as const; }
  down(x: number, y: number) {
    const { o } = this; this.on = true; this.x = this.y = 0;
    if (o && Math.hypot(x - o.x, y - o.y) < o.r + 16) { this.ax = o.x; this.ay = o.y; this.move(x, y); } else { this.ax = x; this.ay = y; }
  }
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
