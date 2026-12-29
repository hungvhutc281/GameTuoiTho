import { INK, type Ctx } from './art/figures.ts';
import { khiCoNguoi } from './art/nguoi-that.ts';
import { MUC, type Part } from './content.ts';
import { wonAt } from './store.ts';

export const backIcon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5m6-7-7 7 7 7"/></svg>';

const kinh = (d: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m15.8 15.8 5 5M7.4 10.5h6.2${d}"/></svg>`;
export const phongToIcon = kinh('M10.5 7.4v6.2'), thuNhoIcon = kinh('');
export const xoayIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 9.5C19 7 15.8 5.4 12 5.4c-5 0-9 2.7-9 6.1 0 2.3 1.9 4.3 4.7 5.3"/><path d="M12.5 17.6c4.7-.2 8.5-2.8 8.5-6"/><path d="m9.2 13.6-1.4 3.4-3.6-.7"/></svg>';
export const pauseIcon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.6"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.6"/></svg>';

export const soundIcon = (muted: boolean) => `
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>
    ${muted ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}
  </svg>`;

export const hinhNet = (net: string) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${net}</svg>`;

export const nhacIcon = (on: boolean) => hinhNet(`<path d="M9 17.5V6l9.5-2v11.5"/><circle cx="6.6" cy="17.6" r="2.5" fill="currentColor"/><circle cx="16.1" cy="15.6" r="2.5" fill="currentColor"/>${on ? '' : '<path d="M3.5 3.5l17 17"/>'}`);

/** Nút mở bảng Âm lượng ở góc trang, xem am-luong.ts. */
export const nutTieng = () => '<button class="round nut-tieng" data-am></button>';

/** Bốn chấm màu: mức nào thắng rồi thì sáng. */
export const pips = (part: Part, id: string) => {
  const won = MUC.filter((_, i) => wonAt(part, id, i));
  return `<span class="pips" role="img" aria-label="${won.length ? `Đã thắng: ${won.join(', ')}` : 'Chưa thắng mức nào'}">${MUC.map((_, i) => `<i class="muc${i} ${wonAt(part, id, i) ? 'on' : ''}"></i>`).join('')}</span>`;
};

export const topbar = (title: string, back = '#/', label = 'Về xóm') => `
  <header class="topbar"><a class="round" href="${back}" aria-label="${label}">${backIcon}</a><h1>${title}</h1>${nutTieng()}</header>`;

/** Hình còn nằm dưới mép màn thì xếp hàng, mỗi khung vẽ một ít: trang danh mục mấy chục hình mở ra là vuốt được ngay, không đơ. */
const hang: (() => void)[] = [];
let dangVe = 0;
const veDan = () => { const t = performance.now(); do hang.shift()?.(); while (hang.length && performance.now() - t < 6); dangVe = hang.length ? requestAnimationFrame(veDan) : 0; };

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
  const ro = new ResizeObserver(() => { if (el.getBoundingClientRect().top < innerHeight) draw(); else { hang.push(draw); dangVe ||= requestAnimationFrame(veDan); } });
  ro.observe(el);
  const thoi = khiCoNguoi(draw); // người thật vừa tải xong thì vẽ lại
  return () => { ro.disconnect(); thoi(); };
}
