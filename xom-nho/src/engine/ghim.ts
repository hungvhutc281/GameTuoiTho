// Khi cảnh vẽ phẳng đang phóng to thì nút bấm, cần tròn, thanh đo vẫn phải đứng yên trên màn. Hàm vẽ nút nào cũng đi qua đây.
import type { Ctx } from '../art/figures.ts';

/** Tấm vẽ đang phóng và độ nét của nó. `c` là null khi không phóng. */
const dang: { c: Ctx | null; q: number } = { c: null, q: 1 };
export function datGhim(c: Ctx | null, q = 1) { dang.c = c; dang.q = q; }
/** Vẽ `ve` theo tọa độ màn hình. Tấm vẽ khác (tranh hướng dẫn, ảnh khoe) thì vẽ như thường. */
export function ghim(c: Ctx, ve: () => void) { if (c !== dang.c) { ve(); return; } c.save(); c.setTransform(dang.q, 0, 0, dang.q, 0, 0); ve(); c.restore(); }
