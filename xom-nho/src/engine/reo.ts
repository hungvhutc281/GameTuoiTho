// Cả xóm nhảy reo và tung giấy màu khi thắng. Vẽ vài giây rồi tự dừng cho đỡ tốn pin.
import { BI, FRIENDS, HOA, TEO, kid, type Ctx } from '../art/figures.ts';
import { TAU } from './util.ts';

const MAU = ['#c23a24', '#ffd23f', '#1f8f8a', '#e0567a', '#8fc06a', '#fffdf6'];

/** `be` tắt thì chỉ tung giấy màu, dùng khi đã có người đứng trên bục. */
export function reo(el: HTMLCanvasElement, be = true) {
  const w = el.clientWidth, h = el.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
  if (!w || !h) return;
  el.width = w * k; el.height = h * k;
  const c: Ctx = el.getContext('2d')!, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.setTransform(k, 0, 0, k, 0, 0);
  const giay = Array.from({ length: 46 }, () => ({ x: Math.random() * w, y: -Math.random() * h * 1.6, v: 40 + Math.random() * 55, a: Math.random() * TAU, q: 3 + Math.random() * 5, m: MAU[Math.floor(Math.random() * MAU.length)] }));
  const ve = (t: number) => {
    c.clearRect(0, 0, w, h);
    if (be) [FRIENDS[2], TEO, BI, HOA, FRIENDS[4]].forEach((look, i) => {
      const nhay = calm ? 0 : Math.abs(Math.sin(t * 5.2 + i * 1.1)) * h * 0.13;
      kid(c, w * (0.14 + i * 0.18), h * 0.99 - nhay, h * (i === 2 ? 0.76 : 0.68), look, { view: 'front', stride: 0, running: false, arm: 0.75 + 0.25 * Math.sin(t * 9 + i), mood: 'cuoi' });
    });
    for (const g of giay) {
      const y = g.y + g.v * t;
      if (y < -8 || y > h + 8) continue;
      c.save(); c.translate(g.x + Math.sin(t * 3 + g.a) * 9, y); c.rotate(g.a + t * g.q); c.scale(1, Math.cos(t * g.q + g.a));
      c.fillStyle = g.m; c.fillRect(-4, -2.6, 8, 5.2); c.restore();
    }
  };
  let goc = 0;
  const vong = (now: number) => {
    if (!el.isConnected) return;
    goc ||= now;
    const t = (now - goc) / 1000;
    ve(calm ? 1.2 : t);
    if (!calm && t < 6) requestAnimationFrame(vong);
  };
  requestAnimationFrame(vong);
}
