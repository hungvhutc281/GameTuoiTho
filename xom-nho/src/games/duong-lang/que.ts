// Cái que tre dài để thò qua kẽ rào mà vụt, chọc, gảy. Chó ngoạm được que thì hai bên giằng co, thua thì que gãy đôi.
import type { Object3D } from 'three';
import { phat, sfx } from '../../audio.ts';
import { clamp, lerp } from '../../engine/util.ts';
import type { Clay } from '../../stories/clay.ts';
import type { KhungDuong } from './khung-duong.ts';
import type { Nguoi } from './nguoi3d.ts';

const { sin, max, min, PI } = Math;
/** Que dài từ tay ra tới đầu chừng này mét. */
export const DAI_QUE = 1.32;
export function veQue(c: Clay) {
  const p = (t: number) => [sin(t * 2.6) * 0.022, sin(t * 3.4) * 0.03, -0.24 + t * (DAI_QUE + 0.24)] as [number, number, number], n = 7; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; c.bar(i % 2 ? '#c9a24f' : '#d6b25e', p(a), p(b), lerp(0.027, 0.013, a), lerp(0.027, 0.013, b), 8); if (i) c.ball('#9a7432', ...p(a), lerp(0.031, 0.017, a), lerp(0.031, 0.017, a), 0.012, 0); }
  c.bar('#8f3a2a', p(0.02), p(0.15), 0.031, 0.03, 8);
}
export type ViecQue = 'yen' | 'vung' | 'khua' | 'keo';

export class Que {
  viec: ViecQue = 'yen'; t = 0; /** Giữ nút được bao lâu rồi. */ giu = -1; /** Vị trí giằng co: 1 là mình thắng, -1 là chó thắng. */ keo = 0; private cham = false; private nhun = 0; private manh: Object3D[] = []; private K: KhungDuong; private roi: { o: Object3D; v: [number, number, number]; w: number }[] = [];
  constructor(K: KhungDuong) { this.K = K; }
  get ban() { return this.viec === 'vung' || this.viec === 'keo'; }
  nhan() { if (this.viec === 'keo') { this.giat(); return; } if (!this.ban) this.giu = 0; }
  /** Nhấc tay: giữ ngắn thì là vụt một cái. */
  tha() { const g = this.giu; this.giu = -1; if (this.viec === 'keo') return; if (this.viec === 'khua') { this.viec = 'yen'; return; } if (g >= 0) this.vut(); }
  vut() { if (this.ban) return; this.viec = 'vung'; this.t = 0; this.cham = false; phat('vut', { to: 0.8, cao: 3 }); sfx.whoosh(); }
  batKeo() { this.viec = 'keo'; this.t = 0; this.keo = 0; this.giu = -1; this.nhun = 0; }
  giat() { this.keo += 0.17; this.nhun = 1; phat('vut', { to: 0.4, cao: 2 }); }
  thoi() { this.viec = 'yen'; this.giu = -1; }
  /** `trung` được gọi đúng lúc đầu que đập xuống. `suc` là con chó kéo khỏe cỡ nào. Trả về kết quả giằng co khi vừa ngã ngũ. */
  buoc(dt: number, trung: () => void, suc: number): 'thang' | 'thua' | null {
    this.nhun = max(0, this.nhun - dt * 5); if (this.giu >= 0) { this.giu += dt; if (this.giu > 0.2 && this.viec === 'yen') this.viec = 'khua'; } if (this.viec === 'khua') this.t += dt; for (const r of this.roi) { r.v[1] -= 9 * dt; r.o.position.x += r.v[0] * dt; r.o.position.y = max(0.03, r.o.position.y + r.v[1] * dt); r.o.position.z += r.v[2] * dt; if (r.o.position.y > 0.031) { r.o.rotation.x += r.w * dt; r.o.rotation.y += r.w * 0.7 * dt; } else { r.v[0] = r.v[2] = 0; r.o.rotation.x *= 0.8; r.o.rotation.z *= 0.8; } }
    if (this.viec === 'vung') { this.t += dt; if (!this.cham && this.t > 0.17) { this.cham = true; trung(); } if (this.t > 0.42 && this.viec === 'vung') { this.viec = 'yen'; this.t = 0; } }
    if (this.viec === 'keo') { this.t += dt; this.keo -= dt * suc * (1 + sin(this.t * 6) * 0.35); if (this.keo >= 1) { this.viec = 'yen'; return 'thang'; } if (this.keo <= -1) { this.viec = 'yen'; return 'thua'; } }
    return null;
  }
  /** Dáng người đang dùng que. Trả về false nếu lúc này không cần dáng riêng. */
  dang(me: Nguoi, dt: number, T: number): boolean {
    if (this.viec === 'vung') { const k = clamp(this.t / 0.34, 0, 1); me.nem(0.1 + k * 0.62); me.cam.rotation.set(lerp(-0.75, 0.42, min(1, max(0, (k - 0.25) / 0.35))), 0, 0); return true; }
    if (this.viec === 'khua') { me.giuong(0); me.cam.rotation.x += sin(T * 19) * 0.06 - 0.1; me.cam.rotation.y = sin(T * 23) * 0.2; me.than.rotation.x = 0.24 + sin(T * 11) * 0.05; return true; }
    if (this.viec === 'keo') { me.giang(dt, T, 0.5); me.giuong(0); me.than.rotation.x = -0.24 - this.nhun * 0.2 + sin(T * 24) * 0.03; me.than.rotation.y = sin(T * 13) * 0.08; me.cam.rotation.x = 0.74 - me.than.rotation.x + sin(T * 27) * 0.04; me.cam.rotation.y = 0; return true; }
    me.cam.rotation.set(-0.95 + sin(T * 2) * 0.03, 0, 0); return false;
  }
  /** Que gãy: hai khúc rơi xuống đất. */
  gay(x: number, y: number, z: number, h: number) {
    sfx.snap(); phat('ket', { to: 1, cao: 6 }); phat('tre', { to: 1, cao: 2 }); if (!this.manh.length) this.manh = [0, 1].map((i) => this.K.bay((c) => { c.bar('#d6b25e', [0, 0, -0.3], [0.02, 0.02, 0.32], 0.024 - i * 0.006, 0.02 - i * 0.005, 8); for (let j = 0; j < 4; j++) c.bar('#f0dca4', [0.02, 0.02, 0.3], [0.02 + sin(j * 2) * 0.03, 0.02 + sin(j * 3 + 1) * 0.03, 0.4 + j * 0.02], 0.008, 0.002, 4); }));
    this.roi = this.manh.map((o, i) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, h + i * PI, 0); return { o, v: [sin(h) * (i ? 1.6 : -1) + 0.6, 2.4, sin(h + PI / 2) * (i ? 1.6 : -1)], w: 9 + i * 5 }; });
  }
  don() { for (const o of this.manh) this.K.bo(o); this.manh = []; this.roi = []; }
}
