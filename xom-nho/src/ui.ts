import { INK, type Ctx } from './art/figures.ts';
import { MUC, type Part } from './content.ts';
import { wonAt } from './store.ts';

export const backIcon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5m6-7-7 7 7 7"/></svg>';

export const soundIcon = (muted: boolean) => `
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>
    ${muted ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}
  </svg>`;

/** Bốn chấm màu: mức nào thắng rồi thì sáng. */
export const pips = (part: Part, id: string) => {
  const won = MUC.filter((_, i) => wonAt(part, id, i));
  return `<span class="pips" role="img" aria-label="${won.length ? `Đã thắng: ${won.join(', ')}` : 'Chưa thắng mức nào'}">${MUC.map((_, i) => `<i class="muc${i} ${wonAt(part, id, i) ? 'on' : ''}"></i>`).join('')}</span>`;
};

export const topbar = (title: string, back = '#/', label = 'Về xóm') => `
  <header class="topbar"><a class="round" href="${back}" aria-label="${label}">${backIcon}</a><h1>${title}</h1></header>`;

/** Gắn hàm vẽ vào canvas, tự vẽ lại khi đổi cỡ. Trả về hàm dọn dẹp. */
export function paintInto(el: HTMLCanvasElement, paint: (c: Ctx, w: number, h: number) => void) {
  const draw = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
    const c = el.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.strokeStyle = INK;
    paint(c, w, h);
  };
  const ro = new ResizeObserver(draw);
  ro.observe(el);
  return () => ro.disconnect();
}
