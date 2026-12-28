// Vòng tròn thu lại quanh một điểm: chạm đúng lúc vòng khít thì nhịn được (nhịn ngứa, nhịn cười, nín thở). Hụt là lộ.
import { sfx } from '../../audio.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import { TAU, clamp } from '../../engine/util.ts';
import { chuTo } from './ve-tren.ts';

const { sin, PI } = Math;
export class Nhin {
  dang = false; /** Đã nhịn được mấy lần. */ lan = 0; can = 2; private dai = 1.2; private t = 0; private nghi = 0; private chop = 0; private cham_ = false; private chu: string[] = [];
  /** Bắt đầu: phải nhịn `can` lần, mỗi vòng khép trong `dai` giây. `chu` là chữ hiện từng lần. */
  bat(can: number, dai: number, chu: string[]) { this.dang = true; this.lan = 0; this.can = can; this.dai = dai; this.chu = chu; this.t = 0; this.nghi = 0.55; this.cham_ = false; }
  thoi() { this.dang = false; }
  /** Vòng đang khít, chạm bây giờ là đúng. */
  get khit() { return this.dang && this.nghi <= 0 && this.t / this.dai > 0.76; }
  /** Bé vừa chạm. Trả về false là chạm sớm quá, coi như không nhịn được. */
  cham(): boolean { if (!this.dang || this.nghi > 0) return true; if (this.khit) { this.cham_ = true; return true; } return this.t / this.dai < 0.3; }
  buoc(dt: number): 'xong' | 'hong' | 'trung' | null {
    if (!this.dang) return null; this.chop = Math.max(0, this.chop - dt * 3); if (this.nghi > 0) { this.nghi -= dt; return null; } this.t += dt;
    if (this.cham_) { this.cham_ = false; this.lan++; this.t = 0; this.nghi = 0.4 + Math.random() * 0.5; this.chop = 1; sfx.right(); if (this.lan >= this.can) { this.dang = false; return 'xong'; } return 'trung'; }
    if (this.t > this.dai * 1.14) { this.dang = false; return 'hong'; } return null;
  }
  ve(c: Ctx, x: number, y: number, T: number) {
    if (!this.dang) return; const k = clamp(this.t / this.dai, 0, 1.14), r0 = 25, r = r0 + (1 - Math.min(1, k)) * 62; c.save(); c.lineCap = 'round';
    c.fillStyle = this.khit ? 'rgba(255,210,63,.85)' : 'rgba(255,253,246,.72)'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r0, 0, TAU); c.fill(); c.stroke();
    if (this.nghi <= 0) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = this.khit ? '#ffd23f' : '#ff7a5c'; c.lineWidth = 5.5; c.stroke(); }
    if (this.chop > 0) { c.globalAlpha = this.chop; c.strokeStyle = '#b9f07c'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r0 + (1 - this.chop) * 40, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    for (let i = 0; i < this.can; i++) { c.fillStyle = i < this.lan ? '#b9f07c' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x + (i - (this.can - 1) / 2) * 17, y + r0 + 16, 5.5, 0, TAU); c.fill(); c.stroke(); } c.restore();
    if (this.nghi <= 0) chuTo(c, this.chu[this.lan % this.chu.length], x, y - r0 - 26 - Math.abs(sin(T * 7 * PI * 0.3)) * 4, 21, this.khit ? '#ffd23f' : '#fffdf6');
  }
}
