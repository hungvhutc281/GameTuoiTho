// Tranh chụp sẵn từ cảnh 3D, vẽ phủ kín ô như một bức tranh thường. Chưa tải xong thì hiện màu nền, xong thì tự vẽ lại.
import type { Ctx } from './figures.ts';

/** Trình duyệt giữ ảnh một ngày. Thay ảnh trong public/img/9x thì tăng số này để ai cũng thấy ảnh mới ngay. */
const PHIEN = 2;
const kho = new Map<string, HTMLImageElement>();
export const layAnh = (ten: string) => { let a = kho.get(ten); if (!a) { a = new Image(); a.decoding = 'async'; a.src = `./img/9x/${ten}.webp?v=${PHIEN}`; kho.set(ten, a); } return a; };
/** `cy` là phần muốn giữ khi phải cắt bớt trên dưới: 0 là mép trên, 1 là mép dưới. `k` phóng to thêm. */
export function dayAnh(c: Ctx, a: HTMLImageElement, w: number, h: number, cx = 0.5, cy = 0.5, k = 1) { const s = Math.max(w / a.naturalWidth, h / a.naturalHeight) * k, W = a.naturalWidth * s, H = a.naturalHeight * s; c.imageSmoothingQuality = 'high'; c.drawImage(a, (w - W) * cx, (h - H) * cy, W, H); }
export const anh = (ten: string, cy = 0.5) => (c: Ctx, w: number, h: number) => {
  const a = layAnh(ten), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9dcf0'); g.addColorStop(0.5, '#f8ecc4'); g.addColorStop(1, '#cf9f6a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (a.complete && a.naturalWidth) dayAnh(c, a, w, h, 0.5, cy); else a.addEventListener('load', () => { if (c.canvas.isConnected) dayAnh(c, a, w, h, 0.5, cy); }, { once: true });
};
