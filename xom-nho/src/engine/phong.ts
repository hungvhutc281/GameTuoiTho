// Hai nút phóng to, thu nhỏ dùng chung cho mọi trò: chạm một cái là một nấc, giữ thì phóng liên tục, trên máy tính lăn chuột hoặc bấm phím + và -.
// Cỡ phóng luôn trượt từ từ tới nấc mới nên hình không nhảy.
import { sfx, unlockAudio } from '../audio.ts';
import { phongToIcon, thuNhoIcon } from '../ui.ts';

/** Mỗi trò nhớ một cỡ riêng, chơi lại ván sau vẫn giữ. */
const nhoCo = new Map<string, number>();
const NAC = 1.28;

export class Phong {
  /** Cỡ đang hiện, và chỗ dời của tấm vẽ phẳng tính theo điểm trên màn. */
  z = 1; x = 0; y = 0; private dich = 1; private giu = 0; private lau = 0; private tx = -1; private ty = 0; private a = 1; private b = 2;
  private to: HTMLButtonElement; private nho: HTMLButtonElement;
  readonly el: HTMLElement; private readonly id: string;
  constructor(el: HTMLElement, id: string) {
    this.el = el; this.id = id;
    el.innerHTML = `<button class="round" aria-label="Phóng to">${phongToIcon}</button><button class="round" aria-label="Thu nhỏ">${thuNhoIcon}</button>`;
    [this.to, this.nho] = [...el.querySelectorAll('button')]; this.z = this.dich = nhoCo.get(id) ?? 1;
    for (const [n, h] of [[this.to, 1], [this.nho, -1]] as const) {
      const nha = () => { if (this.giu === h) this.giu = 0; n.classList.remove('an'); };
      n.addEventListener('pointerdown', (e) => { e.preventDefault(); unlockAudio(); sfx.tap(); this.nac(h); this.giu = h; this.lau = 0; n.classList.add('an'); try { n.setPointerCapture(e.pointerId); } catch { /* ngón đã nhấc */ } });
      for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) n.addEventListener(k, nha);
      n.addEventListener('click', (e) => { if (!e.detail) this.nac(h); }); // bấm bằng phím Enter
    }
  }
  /** Khoảng phóng của trò này. Trò không phóng được thì giấu nút. */
  khoang(k: [number, number] | null) { this.el.hidden = !k; if (k) [this.a, this.b] = k; this.dat(this.dich); if (!k) this.z = this.dich = 1; this.tx = -1; }
  dat(z: number) { this.dich = Math.min(this.b, Math.max(this.a, Math.abs(z - 1) < 0.04 ? 1 : z)); nhoCo.set(this.id, this.dich); this.to.disabled = this.dich >= this.b - 0.001; this.nho.disabled = this.dich <= this.a + 0.001; }
  nac(h: number) { this.dat(this.dich * NAC ** h); }
  lan(d: number) { this.dat(this.dich * Math.exp(-Math.max(-120, Math.min(120, d)) * 0.0022)); }
  /** Đang yên một chỗ: đã tới nấc, không ai giữ nút. */
  get yen() { return !this.giu && Math.abs(this.z - this.dich) < 0.002; }
  /** Mỗi khung hình một lần. `tam` là chỗ mắt nên nhìn, chỉ trò vẽ phẳng mới có. */
  nhip(dt: number, w: number, h: number, tam?: readonly [number, number]) {
    if (this.giu && (this.lau += dt) > 0.28) { const z = this.dich * Math.exp(this.giu * dt * 1.5); this.dich = Math.min(this.b, Math.max(this.a, z)); nhoCo.set(this.id, this.dich); this.to.disabled = this.dich >= this.b - 0.001; this.nho.disabled = this.dich <= this.a + 0.001; }
    this.z = Math.abs(this.dich - this.z) < 0.0015 ? this.dich : this.z + (this.dich - this.z) * (1 - Math.exp(-dt * 10));
    if (!tam) return;
    if (this.tx < 0) [this.tx, this.ty] = tam; const k = 1 - Math.exp(-dt * 5); this.tx += (tam[0] - this.tx) * k; this.ty += (tam[1] - this.ty) * k;
    this.x = Math.min(0, Math.max(w - w * this.z, w / 2 - this.tx * this.z)); this.y = Math.min(0, Math.max(h - h * this.z, h * 0.56 - this.ty * this.z));
  }
}
