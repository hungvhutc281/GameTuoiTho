// Xoay máy quay của sân 3D: nút tròn cạnh nút phóng to (chạm là xoay một góc, giữ là quay vòng, rê là xoay theo tay),
// ngón tay rê ở nửa trên màn hình, ngón thứ hai, chuột phải, hoặc phím Q và E.
import { sfx, unlockAudio } from '../audio.ts';
import { xoayIcon } from '../ui.ts';

/** Rê một điểm trên màn thì xoay bấy nhiêu rađian. */
const NHAY = 0.0085;

export class XoayTay {
  private re = new Map<number, [number, number]>(); private giu = false; private lau = 0; private xa = 0; private phim = 0; readonly nut: HTMLButtonElement;
  /** `xoay` nhận góc xoay quanh sân và góc ngửa máy. */
  private readonly xoay: (a: number, b: number) => void;
  constructor(el: HTMLElement, xoay: (a: number, b: number) => void) {
    this.xoay = xoay; const n = (this.nut = document.createElement('button')); n.className = 'round'; n.hidden = true; n.setAttribute('aria-label', 'Xoay máy quay'); n.innerHTML = xoayIcon; el.append(n); let cu = [0, 0];
    n.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); unlockAudio(); sfx.tap(); this.giu = true; this.lau = this.xa = 0; cu = [e.clientX, e.clientY]; n.classList.add('an'); try { n.setPointerCapture(e.pointerId); } catch { /* ngón đã nhấc */ } });
    n.addEventListener('pointermove', (e) => { if (!this.giu) return; const dx = e.clientX - cu[0], dy = e.clientY - cu[1]; cu = [e.clientX, e.clientY]; this.xa += Math.hypot(dx, dy); if (this.xa > 6) xoay(-dx * NHAY * 1.4, dy * NHAY * 0.6); });
    const nha = (e: Event) => { if (!this.giu) return; this.giu = false; n.classList.remove('an'); if (e.type === 'pointerup' && this.xa <= 6 && this.lau < 0.3) xoay(Math.PI / 4, 0); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) n.addEventListener(k, nha);
    n.addEventListener('click', (e) => { if (!e.detail) xoay(Math.PI / 4, 0); });
  }
  hien(on: boolean) { this.nut.hidden = !on; if (!on) this.buong(); }
  /** Ngón này dành để xoay. */
  xuong(ma: number, x: number, y: number) { this.re.set(ma, [x, y]); }
  di(ma: number, x: number, y: number) { const c = this.re.get(ma); if (!c) return false; this.xoay(-(x - c[0]) * NHAY, (y - c[1]) * NHAY * 0.6); c[0] = x; c[1] = y; return true; }
  len(ma: number) { return this.re.delete(ma); }
  datPhim(v: number) { this.phim = v; }
  buong() { this.re.clear(); this.giu = false; this.phim = 0; this.nut.classList.remove('an'); }
  nhip(dt: number) { if (this.giu) this.lau += dt; const v = this.phim || (this.giu && this.xa <= 6 && this.lau > 0.3 ? 1 : 0); if (v) this.xoay(v * dt * 1.7, 0); }
}
