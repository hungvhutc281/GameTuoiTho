import { BI, TEO, INK, can as drawCan, chicken, dep as drawDep, kid, type Ctx } from '../../art/figures.ts';
import { paintYard } from '../../art/scenery.ts';
import type { Stage } from '../../engine/shell.ts';
import { CAN_HEIGHT, GRAVITY, MIN_POWER, RING_RADIUS, launch, type TatLon } from './logic.ts';

const TAU = Math.PI * 2;
const CAM_BACK = 5;
const CAM_HEIGHT = 4.5;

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
  private order: { z: number; id: number }[] = [0, 1, 2, 3, 4, 5].map((id) => ({ z: 0, id }));
  private clock = 0;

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
  private px(x: number, z: number) { return this.w / 2 + x * this.scale(z); }
  private py(y: number, z: number) { return this.hz + (CAM_HEIGHT - y) * this.scale(z); }

  /** Chiều dài kéo tối đa, tính theo điểm ảnh. */
  get pull() { return Math.min(210, this.h * 0.25); }

  say(text: string, life = 1.6) { this.bubble.text = text; this.bubble.t = 0; this.bubble.life = life; }

  float(text: string, x: number, y: number, z: number, color = '#fff', size = 24, life = 1.1) {
    this.s.float(text, this.px(x, z), this.py(y, z), color, size, life);
  }

  puff(x: number, z: number, n: number, force: number) {
    this.s.puff(this.px(x, z), this.py(0, z), n, this.scale(z) * (0.08 + force * 0.1));
  }

  draw(c: Ctx, g: TatLon, aim: Aim, dt: number) {
    this.c = c;
    this.clock += dt;

    const tx = g.phase === 'home' ? g.nextX : g.homeX;
    const tz = g.phase === 'home' ? g.nextZ : g.homeZ;
    const k = 1 - Math.exp(-dt * 9);
    this.ring.x += (tx - this.ring.x) * k;
    this.ring.z += (tz - this.ring.z) * k;
    this.chalk();
    if (g.wind) this.leaves(g.wind);
    if (g.phase === 'aim' && aim.active) this.preview(g, aim);

    const o = this.order;
    o[0].z = g.can.z; o[1].z = g.teo.z; o[2].z = g.bi.z - 0.01; o[3].z = g.dep.z; o[4].z = g.blocker.on ? g.blocker.z : -99; o[5].z = g.runner.on ? g.runner.z : -99;
    for (let i = 0; i < o.length; i++) o[i].id = i;
    o.sort((a, b) => b.z - a.z);
    for (const e of o) {
      if (e.id === 0) this.drawCan(g);
      else if (e.id === 1) this.drawTeo(g);
      else if (e.id === 2) this.drawBi(g, aim);
      else if (e.id === 3) this.drawDep(g, aim);
      else if (e.id === 4 && g.blocker.on) this.drawChicken(g.blocker);
      else if (e.id === 5 && g.runner.on) this.drawChicken(g.runner);
    }
    // Sắp xếp làm xáo trộn mảng, trả về thứ tự cũ cho khung sau.
    o.sort((a, b) => a.id - b.id);

    if (g.phase === 'run') this.timer(g);
    this.drawBubble(g, dt);
  }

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
    const b = g.can, s = this.scale(b.z), h = CAN_HEIGHT * s;
    this.shadow(b.x, b.z, 0.46, b.y);
    const lying = !g.canUp && !g.canHeld;
    const rot = lying ? (b.rest ? Math.PI / 2 : b.rot) : b.rot;
    const drop = lying && b.y < 0.2 ? h * 0.14 : 0;
    drawCan(this.c, this.px(b.x, b.z), this.py(b.y, b.z) + drop, h, rot, g.hits > 2);
  }

  private drawTeo(g: TatLon) {
    const t = g.teo, s = this.scale(t.z), moving = t.moving !== 0;
    this.shadow(t.x, t.z, 0.6);
    const panic = t.state === 'react';
    kid(this.c, this.px(t.x, t.z), this.py(0, t.z), 2.1 * s, TEO, {
      view: t.state === 'fetch' && g.can.z > t.z + 0.4 ? 'back' : 'front',
      stride: t.stride * 1.4, running: moving,
      arm: g.phase === 'miss' || g.phase === 'caught' ? 1 : panic ? 0.7 : g.canHeld ? 0.45 : 0,
      mood: panic ? 'lo' : g.phase === 'miss' || g.phase === 'caught' ? 'cuoi' : 'vui',
      blink: this.clock % 3.4 < 0.12,
    });
  }

  private drawBi(g: TatLon, aim: Aim) {
    const b = g.bi, s = this.scale(b.z);
    this.shadow(b.x, b.z, 0.62);
    const throwing = g.phase === 'fly' && g.t < 0.35;
    const cheer = g.phase === 'settle' || g.phase === 'home';
    const X = this.px(b.x, b.z), Y = this.py(0, b.z);
    kid(this.c, X, Y, 2.2 * s, BI, {
      view: b.back || g.phase === 'home' || g.phase === 'caught' ? 'front' : 'back',
      stride: b.stride, running: g.phase === 'run' && b.speed > 0.5,
      arm: throwing ? 1 : cheer ? 0.9 : aim.active ? 0.2 + aim.power * 0.5 : 0,
      mood: g.phase === 'caught' || b.stumble > 0 ? 'lo' : 'cuoi',
      barefoot: !g.hasDep || g.phase === 'aim',
    });
    if (b.back && g.phase === 'run') drawDep(this.c, X + s * 0.42, Y - s * 0.9, s * 0.62, 0.4, 0.9);
    if (b.stumble > 0) {
      this.c.fillStyle = '#ffd23f'; this.c.strokeStyle = INK; this.c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const a = this.clock * 7 + (i * TAU) / 3;
        this.c.beginPath(); this.c.arc(X + Math.cos(a) * s * 0.5, Y - 2.35 * s + Math.sin(a) * s * 0.14, s * 0.08, 0, TAU); this.c.fill(); this.c.stroke();
      }
    }
  }

  private drawDep(g: TatLon, aim: Aim) {
    const d = g.dep, c = this.c;
    if (g.phase === 'aim') {
      const p = aim.active ? aim.power : 0, a = aim.angle + (aim.active ? g.sway : 0);
      const x = -Math.sin(a) * p * 0.9, z = -Math.cos(a) * p * 0.95, s = this.scale(z);
      this.shadow(x, z, 0.5, 0.3);
      if (p > 0) {
        c.strokeStyle = 'rgba(255,243,196,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 9]);
        c.beginPath(); c.moveTo(this.px(0, 0), this.py(0.35, 0)); c.lineTo(this.px(x, z), this.py(0.35, z)); c.stroke(); c.setLineDash([]);
      }
      const nudge = aim.active ? 0 : Math.sin(this.clock * 3) * 3;
      drawDep(c, this.px(x, z), this.py(0.35, z) + nudge, s * 0.95, a, 0.74);
      return;
    }
    if (g.hasDep) return;
    const s = this.scale(d.z);
    this.shadow(d.x, d.z, 0.42, d.y);
    drawDep(c, this.px(d.x, d.z), this.py(d.y + 0.08, d.z), s * 0.95, d.rot, d.y > 0.1 ? 0.8 : 0.5);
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
    const w = 84, x = Math.min(this.w - w - 8, Math.max(8, this.px(g.teo.x, g.teo.z) - w / 2)), y = this.py(2.65, g.teo.z);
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
    const ax = this.px(g.teo.x, g.teo.z), ay = this.py(2.3, g.teo.z);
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
