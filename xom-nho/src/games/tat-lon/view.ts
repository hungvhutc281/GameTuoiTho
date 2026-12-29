import { BI, TEO, INK, can as drawCan, chicken, dep as drawDep, kid, type Ctx, type LoaiLon } from '../../art/figures.ts';
import type { San3D } from '../san/san-3d.ts';
import type { V3 } from '../../stories/clay.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { deo } from '../../art/nguoi-deo.ts';
import { paintYard } from '../../art/scenery.ts';
import { dog } from '../../art/que.ts';
import type { Stage } from '../../engine/shell.ts';
import { GRAVITY, MIN_POWER, RING_RADIUS, launch, type TatLon } from './logic.ts';

const TAU = Math.PI * 2;
const CAM_BACK = 5;
const CAM_HEIGHT = 4.5;
/** Cỡ lon và dép vẽ ra, so với bạn nhỏ cao 2,2: to hơn ngoài đời một chút cho dễ ngắm. */
const LON = 0.74, DEP = 0.7;
/** Bàn tay phải của Bi theo thước 100 của người: đứng chờ, vung hết ra sau, vẩy tới trước. */
const TAY_CHO = [21, -43], TAY_VUNG = [37, -60], TAY_VAY = [13, -80];

/** Bạn nhỏ trong luật cao 2,2 đơn vị, ngoài sân cao 1,3 mét. */
export const MET = 2.2 / 1.3;
export interface Aim { active: boolean; angle: number; power: number }

/** Vẽ một khung hình của trò tạt lon. Nền nằm ở canvas riêng nên không phải vẽ lại. */
export class View {
  private c!: Ctx;
  private s: Stage;
  private w = 1;
  private h = 1;
  private f = 1;
  private hz = 1;
  private ring = { x: 0, z: 5 };
  private bubble = { text: '', t: 9, life: 0 };
  private order: { z: number; id: number }[] = [0, 1, 2, 3, 4, 5, 6].map((id) => ({ z: 0, id }));
  private clock = 0;
  private keo = 0;
  /** Lon đang chơi: Coca hay bò húc. */
  loai: LoaiLon = Math.random() < 0.5 ? 'coca' : 'bohuc';
  /** Sân 3D đang mở (nếu có). Trong sân, x giữ nguyên, trục sâu là -z. */
  private d: San3D | null = null; private tay3: V3 = [0, 0.6, 0]; private vui = 0;
  /** Bàn tay cầm dép đang ở đâu trên màn hình. */
  readonly tay = { x: 0, y: 0 };

  constructor(s: Stage) { this.s = s; }

  layout() {
    this.w = this.s.w; this.h = this.s.h;
    this.f = Math.min(this.h * 0.64, this.w * 1.35);
    this.hz = this.h * 0.28;
  }

  paint(c: Ctx) {
    paintYard(c, this.w, this.h, this.hz, (z) => {
      const s = this.scale(z);
      return { y: this.hz + CAM_HEIGHT * s, s };
    });
  }

  private scale(z: number) { return this.f / (Math.max(-3.6, z) + CAM_BACK); }
  /** Một điểm trên sân nằm ở đâu trên màn hình. */
  private o(x: number, y: number, z: number): readonly [number, number] { if (this.d) { const q = this.d.man(this.d.P(x, -z, y)); return [q[0], q[1]]; } return [this.px(x, z), this.py(y, z)]; }
  private px(x: number, z: number) { return this.w / 2 + x * this.scale(z); }
  private py(y: number, z: number) { return this.hz + (CAM_HEIGHT - y) * this.scale(z); }

  /** Chiều dài kéo tối đa, tính theo điểm ảnh. */
  get pull() { return Math.min(210, this.h * 0.25); }

  say(text: string, life = 1.6) { this.bubble.text = text; this.bubble.t = 0; this.bubble.life = life; }

  /** Chỗ mắt nên nhìn khi phóng to: lúc ngắm thì nhìn cả đường ném, lúc chạy thì theo Bi. */
  tam(g: { phase: string; bi: { x: number; z: number } }): [number, number] { const chay = g.phase !== 'aim'; if (this.s.san) return chay ? [g.bi.x * 0.8, -g.bi.z - 1.6] : [0, -3.1]; return [this.px(chay ? g.bi.x * 0.8 : 0, chay ? g.bi.z : 1), chay ? this.py(0.6, g.bi.z) : this.h * 0.6]; }
  float(text: string, x: number, y: number, z: number, color = '#fff', size = 24, life = 1.1) {
    if (this.s.san) this.s.float(text, x, -z - 0.9 * MET, color, size, life); else this.s.float(text, this.px(x, z), this.py(y, z), color, size, life);
  }

  puff(x: number, z: number, n: number, force: number) {
    if (this.s.san) { this.s.puff(x, -z, n, 5); return; }
    this.s.puff(this.px(x, z), this.py(0, z), n, this.scale(z) * (0.08 + force * 0.1));
  }

  draw(c: Ctx, g: TatLon, aim: Aim, dt: number) {
    this.c = c;
    this.clock += dt;
    this.keo += ((g.phase === 'aim' && aim.active ? aim.power : 0) - this.keo) * (1 - Math.exp(-dt * 16));

    const tx = g.phase === 'home' ? g.nextX : g.homeX;
    const tz = g.phase === 'home' ? g.nextZ : g.homeZ;
    const k = 1 - Math.exp(-dt * 9);
    this.ring.x += (tx - this.ring.x) * k;
    this.ring.z += (tz - this.ring.z) * k;
    this.d = null; if (this.s.ve3(c)) { if (g.wind) this.leaves(g.wind); this.d = this.san; if (g.phase === 'run') this.timer(g); this.drawBubble(g, dt); this.d = null; return; }
    this.chalk();
    if (g.wind) this.leaves(g.wind);
    if (g.phase === 'aim' && aim.active) this.preview(g, aim);

    const o = this.order;
    o[0].z = g.can.z; o[1].z = g.teo.z; o[2].z = g.bi.z - 0.01; o[3].z = g.dep.z; o[4].z = g.blocker.on ? g.blocker.z : -99; o[5].z = g.runner.on ? g.runner.z : -99; o[6].z = g.cho.on ? g.cho.z : -99;
    for (let i = 0; i < o.length; i++) o[i].id = i;
    o.sort((a, b) => b.z - a.z);
    for (const e of o) {
      if (e.id === 0) this.drawCan(g);
      else if (e.id === 1) this.drawTeo(g);
      else if (e.id === 2) this.drawBi(g, aim);
      else if (e.id === 3) this.drawDep(g);
      else if (e.id === 4 && g.blocker.on) this.drawChicken(g.blocker);
      else if (e.id === 5 && g.runner.on) this.drawChicken(g.runner);
      else if (e.id === 6 && g.cho.on) { const d = g.cho, s = this.scale(d.z); this.shadow(d.x, d.z, 0.5); dog(this.c, this.px(d.x, d.z), this.py(0, d.z), 0.95 * s, d.dir, this.clock, '#d99b52', d.xong && d.t < 0.9); }
    }
    // Sắp xếp làm xáo trộn mảng, trả về thứ tự cũ cho khung sau.
    o.sort((a, b) => a.id - b.id);

    if (g.phase === 'run') this.timer(g);
    this.drawBubble(g, dt);
  }

  private san: San3D | null = null;
  /** Bày cả sân: vạch, lon, dép, Tèo, Bi, gà, cún. */
  ve3(d: San3D, c: Ctx, g: TatLon, aim: Aim, dt: number) {
    this.san = d; const t = this.clock, P = (x: number, y: number, z: number) => d.P(x, -z, y), H = 1.3 * MET, R = P(this.ring.x, 0, this.ring.z); d.vong(R, RING_RADIUS / MET, '#fffcf0', 0.045, 0.95);
    const lonO = (k: LoaiLon, p: V3, r: number, nam: boolean) => { d.monThat(k, [p[0], p[1] + (nam ? 0.08 : 0), p[2]], nam ? [0, r * 0.3, Math.PI / 2] : [0, t * 0.2, r], 2.7); };
    if (!(g.teo.state === 'carry' && g.canHeld)) { const b = g.can, nam = !g.canUp && !g.canHeld; lonO(this.loai, P(b.x, b.y, b.z), nam && b.rest ? 1 : b.rot, nam && b.rest); d.bongDat(P(b.x, 0, b.z), 0.15); if (g.phase === 'aim' && g.streak < 1 && this.s.fresh) d.chi(P(b.x, g.thap ? 2.1 : 0.9, b.z), 0.2); }
    g.chong.forEach((q, i) => { const nam = !g.thap; lonO(i ? this.loai : this.loai === 'coca' ? 'bohuc' : 'coca', P(q.x, q.y * (nam ? 1 : 0.62), q.z), nam && q.rest ? 1 : nam ? q.rot : Math.sin(t * 3 + i) * 0.02, nam && q.rest); });
    // Tèo canh lon
    const T = g.teo, hoang = T.state === 'react', cuoi = g.phase === 'miss' || g.phase === 'caught', yaw = Math.atan2(g.bi.x - T.x, T.z - g.bi.z + 0.01);
    if (T.state === 'place') d.deo(T.x, -T.z, H, TEO, { nhun: 0.95, tay: [[-9, -30], [9, -30]], mood: 'lo' }, { id: 'teo', yaw });
    else { const om = g.canHeld, n = T.moving !== 0 ? d.kid(T.x, -T.z, H, TEO, { view: 'front', stride: T.stride * 1.4, running: true, arm: 0, mood: hoang ? 'lo' : 'vui', siet: om }, { id: 'teo', dang: om ? { tay: [[-10, -52], [10, -52]] } : {} }) : cuoi ? d.tu(T.x, -T.z, H, TEO, 'reo', { id: 'teo', yaw, noi: true, net: 'cuoi2' }) : d.kid(T.x, -T.z, H, TEO, { view: 'front', stride: 0, running: false, arm: hoang ? 0.7 : 0, mood: hoang ? 'lo' : 'vui', siet: om }, { id: 'teo', yaw, dang: om ? { tay: [[-10, -52], [10, -52]] } : {} }); if (om && n) { const a = n.tay(0), b = n.tay(1); lonO(this.loai, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.12, (a[2] + b[2]) / 2], 0, false); } }
    // Bi ném dép
    const b = g.bi, nem = g.phase === 'aim' || (g.phase === 'fly' && g.t < 0.4), goc = Math.PI - (aim.active || g.phase === 'fly' ? this.huong : 0);
    if (nem) {
      const vay = g.phase === 'fly' ? Math.min(1, g.t / 0.16) : 0, p = vay ? this.luc : this.keo, k = vay * (2 - vay), dao = Math.sin(t * 2.2) * (1 - p), o = (i: 0 | 1) => { const a = TAY_CHO[i] + (TAY_VUNG[i] - TAY_CHO[i]) * p; return a + (TAY_VAY[i] - a) * k; }; if (!vay) { this.luc = p; if (aim.active) this.huong = aim.angle + g.sway; else this.huong *= 0.9; }
      const n = d.deo(b.x, -b.z, H, BI, { nhun: 0.06 + p * 0.34 * (1 - k * 0.6), chan: [[-9 - p * 3, -4], [9 + p * 3, -2]], tay: [[-20 - p * 5, -46 - p * 18], [o(0) + dao * 0.7, o(1) + dao]], siet: true, mood: 'vui' }, { id: 'bi', yaw: goc + p * 0.45 * (1 - k * 1.6), do_: -p * 0.2 + k * 0.32 });
      if (n && !vay) { this.tay3 = n.tay(1); const q = d.man(this.tay3); this.tay.x = q[0]; this.tay.y = q[1]; d.monThat('dep', [this.tay3[0], this.tay3[1] - 0.02, this.tay3[2]], [0.3 - p * 1.1, goc, 0.2], 1.15); }
    } else {
      const chay = g.phase === 'run' && b.speed > 0.5, n = chay ? d.kid(b.x, -b.z, H, BI, { view: 'back', stride: b.stride, running: true, arm: 0, mood: b.stumble > 0 ? 'lo' : 'cuoi', barefoot: true }, { id: 'bi' }) : d.tu(b.x, -b.z, H, BI, g.phase === 'settle' || g.phase === 'home' ? 'reo' : g.phase === 'caught' ? 'hai' : 'dung', { id: 'bi', yaw: b.back || g.phase === 'home' || g.phase === 'caught' ? 0 : Math.PI, net: g.phase === 'caught' ? 'lo' : 'cuoi2' });
      if (n && g.hasDep) d.monThat('dep', n.tay(1), [0.2, Math.PI, 0], 1.15); if (b.stumble > 0) for (let i = 0; i < 3; i++) { const a = t * 7 + (i * TAU) / 3, q = P(b.x, 0, b.z); d.qua([q[0] + Math.cos(a) * 0.3, 1.5 + Math.sin(a * 2) * 0.04, q[2] + Math.sin(a) * 0.3], 0.05, '#ffd23f'); }
    }
    // Chiếc dép đang bay hay nằm trên sân
    if (g.phase !== 'aim' && !g.hasDep) { const q = g.dep, roi = g.phase === 'fly' ? Math.max(0, 1 - g.t / 0.2) : 0, e = P(q.x, q.y + 0.06, q.z); d.monThat('dep', [e[0] + (this.tay3[0] - e[0]) * roi, e[1] + (this.tay3[1] - e[1]) * roi, e[2] + (this.tay3[2] - e[2]) * roi], q.y > 0.1 ? [q.rot, 0.3, q.rot * 0.4] : [0, q.rot, 0], 1.15); d.bongDat(P(q.x, 0, q.z), 0.12); if (g.phase === 'run') d.chi(P(q.x, 0, q.z), 0.35); }
    if (g.phase === 'aim' && aim.active && aim.power >= MIN_POWER) { const v = launch(aim.angle + g.sway, aim.power), L = ((v.vy + Math.sqrt(v.vy * v.vy + 2 * GRAVITY * 0.4)) / GRAVITY) * g.previewShare; for (let i = 1; i <= 11; i++) { const e = (L * i) / 11, y = Math.max(0.06, 0.9 + v.vy * e - (GRAVITY / 2) * e * e); d.qua(P(v.vx * e, y, v.vz * e), 0.055 - i * 0.002, i % 2 ? '#ffd23f' : '#fff3c4'); } }
    for (const [k, q] of [g.blocker, g.runner].entries()) if (q.on) d.thu(q.x, -q.z, 0.52 * MET, q.dir, { ten: k ? 'gamai' : 'ga', viec: q.speed || q.scared > 0 ? 'chay' : 'an', mieng: q.scared > 0 ? 1 : 0 }, { id: `ga${k}`, cao: q.y });
    if (g.cho.on) { const q = g.cho, n = d.thu(q.x, -q.z, 0.62 * MET, q.dir, { ten: 'cho', mau: '#d99b52', mieng: q.xong && q.t < 0.9 ? 1 : 0 }, { id: 'cun' }); void n; }
    this.vui = Math.max(0, this.vui - dt); if (g.phase === 'settle' || g.phase === 'home') this.vui = 1;
    for (let i = 0; i < 8; i++) { const q = i % 2 ? 1 : -1, z = 2 + Math.floor(i / 2) * 2.1; d.tu(q * (4.4 + (i % 3) * 0.3), -z, (1.18 + (i % 3) * 0.06) * MET, NGUOI[4 + ((i * 3 + 1) % 10)].look, this.vui > 0 ? 'reo' : i % 3 ? 'votay' : 'vay', { id: `x${i}`, yaw: -q * 1.4, noi: this.vui > 0 || i % 4 === 0, net: 'cuoi2' }); } void c;
  }
  private huong = 0;

  private shadow(x: number, z: number, r: number, lift = 0) {
    const s = this.scale(z), c = this.c, k = 1 / (1 + lift * 0.5);
    c.fillStyle = `rgba(60,28,14,${0.3 * k})`;
    c.beginPath(); c.ellipse(this.px(x, z), this.py(0, z), r * s * k, r * s * 0.32 * k, 0, 0, TAU); c.fill();
  }

  private chalk() {
    const c = this.c, s = this.scale(this.ring.z);
    c.strokeStyle = 'rgba(255,252,240,.85)'; c.lineWidth = Math.max(2, s * 0.06);
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * TAU, x = this.ring.x + Math.cos(a) * RING_RADIUS, z = this.ring.z + Math.sin(a) * RING_RADIUS;
      c.lineTo(this.px(x, z), this.py(0, z));
    }
    c.closePath(); c.stroke();
    const y = this.py(0, 0.25);
    c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(this.w * 0.04, y + 2); c.quadraticCurveTo(this.w * 0.5, y - 3, this.w * 0.96, y + 1); c.stroke();
  }

  private preview(g: TatLon, aim: Aim) {
    if (aim.power < MIN_POWER) return;
    const c = this.c, v = launch(aim.angle + g.sway, aim.power);
    const T = ((v.vy + Math.sqrt(v.vy * v.vy + 2 * GRAVITY * 0.4)) / GRAVITY) * g.previewShare;
    for (let i = 1; i <= 9; i++) {
      const t = (T * i) / 9, z = v.vz * t, y = Math.max(0, 0.4 + v.vy * t - (GRAVITY / 2) * t * t), x = v.vx * t;
      const r = Math.max(2.4, this.scale(z) * 0.075) * (1 - i * 0.035);
      c.globalAlpha = 1 - i * 0.07;
      c.fillStyle = INK; c.beginPath(); c.arc(this.px(x, z), this.py(y, z), r + 1.6, 0, TAU); c.fill();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(this.px(x, z), this.py(y, z), r, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }

  private drawCan(g: TatLon) {
    if (g.teo.state === 'carry' && g.canHeld) return; // đang nằm trong tay Tèo
    const b = g.can, s = this.scale(b.z), h = LON * s;
    this.shadow(b.x, b.z, 0.34, b.y);
    const lying = !g.canUp && !g.canHeld;
    const rot = lying ? (b.rest ? Math.PI / 2 : b.rot) : b.rot;
    const drop = lying && b.y < 0.2 ? h * 0.08 : 0;
    drawCan(this.c, this.px(b.x, b.z), this.py(b.y, b.z) + drop, h, rot, g.hits % 3 === 2, this.loai);
    g.chong.forEach((q, i) => { const s2 = this.scale(q.z), nam = !g.thap; if (nam) this.shadow(q.x, q.z, 0.34, q.y); drawCan(this.c, this.px(q.x, q.z), this.py(q.y, q.z) + (nam && q.y < 0.2 ? LON * s2 * 0.08 : 0), LON * s2, nam ? (q.rest ? Math.PI / 2 : q.rot) : Math.sin(this.clock * 3 + i) * 0.02, false, i ? this.loai : this.loai === 'coca' ? 'bohuc' : 'coca'); });
  }

  private drawTeo(g: TatLon) {
    const t = g.teo, s = this.scale(t.z), moving = t.moving !== 0;
    this.shadow(t.x, t.z, 0.6);
    const panic = t.state === 'react';
    if (t.state === 'place') { // cúi xuống dựng lon
      deo(this.c, this.px(t.x, t.z), this.py(0, t.z), 2.1 * s, TEO, { view: 'front', nhun: 0.95, nga: 0, tay: [[-9, -30], [9, -30]], mood: 'lo' });
      return;
    }
    kid(this.c, this.px(t.x, t.z), this.py(0, t.z), 2.1 * s, TEO, {
      view: t.state === 'fetch' && g.can.z > t.z + 0.4 ? 'back' : 'front',
      stride: t.stride * 1.4, running: moving,
      arm: g.phase === 'miss' || g.phase === 'caught' ? 1 : panic ? 0.7 : 0,
      bung: g.canHeld ? [this.loai, 3.2] : undefined,
      mood: panic ? 'lo' : g.phase === 'miss' || g.phase === 'caught' ? 'cuoi' : 'vui',
      blink: this.clock % 3.4 < 0.12,
    });
  }

  private drawBi(g: TatLon, aim: Aim) {
    const b = g.bi, s = this.scale(b.z);
    this.shadow(b.x, b.z, 0.62);
    const cheer = g.phase === 'settle' || g.phase === 'home';
    const X = this.px(b.x, b.z), Y = this.py(0, b.z), cao = 2.2 * s, u = cao / 100;
    if (g.phase === 'aim' || (g.phase === 'fly' && g.t < 0.4)) { // dép nằm trong tay suốt lúc ngắm, vẩy tay mới rời
      const vay = g.phase === 'fly' ? Math.min(1, g.t / 0.16) : 0, p = vay ? this.luc : this.keo, k = vay * (2 - vay), dao = Math.sin(this.clock * 2.2) * (1 - p);
      const o = (i: 0 | 1) => { const a = TAY_CHO[i] + (TAY_VUNG[i] - TAY_CHO[i]) * p; return a + (TAY_VAY[i] - a) * k; };
      const T = [o(0) + dao * 0.7, o(1) + dao] as const;
      if (!vay) { this.luc = p; this.tay.x = X + T[0] * u; this.tay.y = Y + T[1] * u; }
      deo(this.c, X, Y, cao, BI, {
        view: 'back', quay: aim.active ? (aim.angle + g.sway) * 1.3 : 0, nga: p * 0.13 * (1 - k * 2), nhun: 0.06 + p * 0.34 * (1 - k * 0.6),
        chan: [[-8 - p * 2, -6], [8 + p * 2, -2]], tay: [[-20 - p * 5, -43 - p * 16], T], cam: vay ? undefined : [null, 'dep'], mood: 'vui',
      });
      return;
    }
    kid(this.c, X, Y, 2.2 * s, BI, {
      view: b.back || g.phase === 'home' || g.phase === 'caught' ? 'front' : 'back',
      stride: b.stride, running: g.phase === 'run' && b.speed > 0.5,
      arm: cheer ? 0.9 : 0,
      mood: g.phase === 'caught' || b.stumble > 0 ? 'lo' : 'cuoi',
      barefoot: true,
      cam: g.hasDep ? ['dep', null] : undefined, // nhặt được thì cầm chạy về, vẫn tay phải
    });
    if (b.stumble > 0) {
      this.c.fillStyle = '#ffd23f'; this.c.strokeStyle = INK; this.c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const a = this.clock * 7 + (i * TAU) / 3;
        this.c.beginPath(); this.c.arc(X + Math.cos(a) * s * 0.5, Y - 2.35 * s + Math.sin(a) * s * 0.14, s * 0.08, 0, TAU); this.c.fill(); this.c.stroke();
      }
    }
  }

  private luc = 0;

  private drawDep(g: TatLon) {
    const d = g.dep, c = this.c;
    if (g.phase === 'aim' || g.hasDep) return; // đang ở trong tay Bi
    const s = this.scale(d.z);
    this.shadow(d.x, d.z, 0.32, d.y);
    const roi = g.phase === 'fly' ? Math.max(0, 1 - g.t / 0.2) : 0, X0 = this.px(d.x, d.z), Y0 = this.py(d.y + 0.08, d.z); // vừa rời tay thì bay ra từ bàn tay
    drawDep(c, X0 + (this.tay.x - X0) * roi, Y0 + (this.tay.y - Y0) * roi, s * DEP, d.rot, d.y > 0.1 ? 0.8 : 0.5);
    if (g.phase === 'run') {
      const y = this.py(0.9, d.z) + Math.sin(this.clock * 7) * 4, X = this.px(d.x, d.z);
      c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(X - 9, y - 13); c.lineTo(X + 9, y - 13); c.lineTo(X, y); c.closePath(); c.fill(); c.stroke();
    }
  }

  private drawChicken(b: { x: number; y: number; z: number; dir: number; scared: number }) {
    const s = this.scale(b.z);
    this.shadow(b.x, b.z, 0.4, b.y);
    chicken(this.c, this.px(b.x, b.z), this.py(b.y, b.z), 0.95 * s, b.dir, this.clock, b.scared > 0);
  }

  private timer(g: TatLon) {
    const c = this.c, k = g.deadline ? g.timeLeft / g.deadline : 0;
    const w = 84, T = this.o(g.teo.x, 2.65, g.teo.z), x = Math.min(this.w - w - 8, Math.max(8, T[0] - w / 2)), y = Math.max(74, T[1]);
    c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, 16, 8); c.fill();
    c.fillStyle = '#6b5344'; c.beginPath(); c.roundRect(x, y, w, 10, 5); c.fill();
    c.fillStyle = k > 0.5 ? '#7cc04f' : k > 0.25 ? '#f3b52f' : '#e5482f';
    c.beginPath(); c.roundRect(x, y, Math.max(10, w * k), 10, 5); c.fill();
  }

  private leaves(wind: number) {
    const c = this.c, dir = Math.sign(wind), v = Math.abs(wind);
    for (let i = 0; i < 9; i++) {
      const t = (this.clock * (0.18 + v * 0.09) + i * 0.37) % 1;
      const x = dir > 0 ? t * (this.w + 60) - 30 : this.w + 30 - t * (this.w + 60);
      const y = this.hz + this.h * (0.06 + ((i * 0.137) % 0.42)) + Math.sin(this.clock * 3 + i) * 10;
      c.fillStyle = i % 2 ? '#8fae3f' : '#c9862f'; c.strokeStyle = 'rgba(43,29,21,.6)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(x, y, 7, 3, Math.sin(this.clock * 4 + i * 2), 0, TAU); c.fill(); c.stroke();
    }
  }

  private drawBubble(g: TatLon, dt: number) {
    const b = this.bubble, c = this.c;
    if (b.t >= b.life) return;
    b.t += dt;
    if (g.phase === 'run') return;
    c.font = '700 15px "Be Vietnam Pro", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(b.text).width + 24, h = 32;
    const [ax, ay0] = this.o(g.teo.x, 2.4, g.teo.z), ay = Math.max(this.d ? 150 : 0, ay0);
    const x = Math.min(this.w - w - 8, Math.max(8, ax - w / 2)), y = ay - h - 10;
    c.globalAlpha = Math.min(1, (b.life - b.t) / 0.2, b.t / 0.08);
    c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill(); c.stroke();
    const tip = Math.min(x + w - 18, Math.max(x + 18, ax));
    c.beginPath(); c.moveTo(tip - 7, y + h - 1.5); c.lineTo(tip, y + h + 9); c.lineTo(tip + 7, y + h - 1.5); c.fill(); c.stroke();
    c.fillRect(tip - 6, y + h - 4, 12, 3);
    c.fillStyle = INK; c.fillText(b.text, x + w / 2, y + h / 2 + 1);
    c.globalAlpha = 1;
  }
}
