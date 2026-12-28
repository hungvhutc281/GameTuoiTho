// Luật chơi và vật lý của trò tạt lon. Không đụng tới màn hình hay âm thanh.
// Trục: x sang phải, y lên cao, z đi xa khỏi vạch ném (vạch ở z = 0).

export const GRAVITY = 14;
export const CAN_RADIUS = 0.36;
export const CAN_HEIGHT = 1;
export const DEP_RADIUS = 0.28;
export const RING_RADIUS = 1.25;
export const RUN_SPEED = 6.5;
export const HOME_X = -0.8; // chỗ Bi đứng sau vạch: tay phải cầm dép vừa đúng giữa sân
export const MAX_ANGLE = 0.85;
export const MIN_POWER = 0.12;
const STEP = 1 / 120;
const BACK_WALL = 12.2;
const SIDE = 3.2;

export type Phase = 'aim' | 'fly' | 'settle' | 'run' | 'home' | 'miss' | 'caught' | 'over';

export interface Body {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  rot: number; spin: number; rest: boolean;
}

export interface Chicken { on: boolean; x: number; z: number; dir: 1 | -1; speed: number; scared: number; y: number }

export type TeoState = 'watch' | 'react' | 'fetch' | 'carry' | 'place' | 'done';

export type GameEvent =
  | { type: 'throw'; power: number }
  | { type: 'bounce'; what: 'dep' | 'can'; force: number }
  | { type: 'hit'; force: number; points: number; double: boolean }
  | { type: 'ring'; points: number }
  | { type: 'run' }
  | { type: 'pickup' }
  | { type: 'home'; close: boolean; points: number }
  | { type: 'miss'; near: boolean }
  | { type: 'caught' }
  | { type: 'thap'; points: number }
  | { type: 'cho'; viec: 'tha' | 'nha' }
  | { type: 'chicken'; reason: 'dep' | 'bump' }
  | { type: 'over' };

const body = (): Body => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, spin: 0, rest: true });
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Vận tốc ban đầu của chiếc dép. Phần vẽ đường ngắm dùng chung hàm này. */
export function launch(angle: number, power: number) {
  const a = clamp(angle, -MAX_ANGLE, MAX_ANGLE);
  const p = clamp(power, 0, 1);
  const speed = lerp(4, 13, p);
  return { vx: Math.sin(a) * speed, vy: lerp(3, 5.4, p), vz: Math.cos(a) * speed };
}

export class TatLon {
  phase: Phase = 'aim';
  t = 0;
  clock = 0;
  lives = 3;
  score = 0;
  hits = 0;
  /** Mức khó vào ván như thể đã trúng sẵn chừng này lon. */
  skip = 0;
  streak = 0;
  bestStreak = 0;

  homeX = 0;
  homeZ = 5;
  can = body();
  canUp = true;
  canHeld = false;
  dep = body();
  hasDep = true;

  bi = { x: HOME_X, z: 0, out: 0, length: 0, speed: 0, back: false, stumble: 0, stride: 0 };
  teo = { x: 1.7, z: 5.6, state: 'watch' as TeoState, t: 0, speed: 0, react: 0, stride: 0, moving: 0 };
  /** Thời gian Tèo cần để dựng xong lon trong lượt chạy này. */
  deadline = 0;
  runner: Chicken = { on: false, x: 0, z: 0, dir: 1, speed: 0, scared: 0, y: 0 };
  blocker: Chicken = { on: false, x: 0, z: 0, dir: 1, speed: 0, scared: 0, y: 0 };
  wind = 0;
  /** Tháp ba lon: hai lon chồng thêm lên trên lon chính. */
  thap = false;
  chong: Body[] = [];
  /** Chó con chạy ra tha dép; (toiX, toiZ) là chỗ nó nhả dép. */
  cho = { on: false, x: 0, z: 0, dir: 1, t: 0, ngam: false, xong: false, toiX: 0, toiZ: 0 };

  private events: GameEvent[] = [];
  /** Chỗ sẽ đặt lon ở lượt sau. */
  nextX = 0;
  nextZ = 5;
  private rng: () => number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
    this.placeCan();
  }

  /** Lấy các sự kiện vừa xảy ra rồi xóa hàng đợi. */
  drain(fn: (e: GameEvent) => void) {
    for (let i = 0; i < this.events.length; i++) fn(this.events[i]);
    this.events.length = 0;
  }

  /** Tay run nhẹ khi đã chơi lâu, để phải canh lúc thả. */
  get sway() {
    const amp = clamp((this.rank - 4) * 0.008, 0, 0.12);
    return Math.sin(this.clock * 4.2) * amp;
  }

  private get rank() { return this.hits + this.skip; }
  /** Phần đường bay được vẽ trước cho người chơi. */
  get previewShare() {
    return clamp(0.72 - this.rank * 0.018, 0.34, 0.72);
  }

  get timeLeft() {
    return this.phase === 'run' ? Math.max(0, this.deadline - this.t) : 0;
  }

  throwDep(angle: number, power: number) {
    if (this.phase !== 'aim' || power < MIN_POWER) return false;
    const v = launch(angle + this.sway, power);
    const d = this.dep;
    d.x = 0; d.y = 0.4; d.z = 0;
    d.vx = v.vx; d.vy = v.vy; d.vz = v.vz;
    d.spin = 9 + power * 9;
    d.rest = false;
    this.hasDep = false;
    this.go('fly');
    this.events.push({ type: 'throw', power });
    return true;
  }

  update(dt: number, hold: boolean) {
    const n = Math.max(1, Math.ceil(dt / STEP));
    const h = dt / n;
    for (let i = 0; i < n; i++) this.step(h, hold);
  }

  private go(phase: Phase) {
    this.phase = phase;
    this.t = 0;
  }

  private step(h: number, hold: boolean) {
    this.t += h;
    this.clock += h;
    this.stepChicken(this.blocker, h, true);
    this.stepChicken(this.runner, h, false);
    for (const b of this.chong) this.moveBody(b, h, 0.42, 5, 'can');
    if (this.cho.on) this.stepCho(h);

    switch (this.phase) {
      case 'fly': this.stepFly(h); break;
      case 'settle':
        this.moveBody(this.dep, h, 0.25, 9, 'dep');
        this.moveBody(this.can, h, 0.42, 5, 'can');
        if (this.t > 0.7 && ((this.dep.rest && this.can.rest) || this.t > 2)) this.startRun();
        break;
      case 'run': this.stepRun(h, hold); break;
      case 'home':
        this.stepTeo(h);
        if (!this.hasDep) this.moveBody(this.dep, h, 0.25, 9, 'dep'); // dép vừa trúng gà
        if (this.teo.state === 'done' && this.t > 0.6) this.nextRound();
        break;
      case 'miss':
        this.moveBody(this.dep, h, 0.25, 9, 'dep');
        if (this.t > 1.1) this.afterLoss();
        break;
      case 'caught':
        if (this.t > 1.4) this.afterLoss();
        break;
      default: break;
    }
  }

  private stepFly(h: number) {
    const d = this.dep, c = this.can;
    if (d.y > 0.02) d.vx += this.wind * h;
    this.moveBody(d, h, 0.25, 9, 'dep');

    const b = this.blocker;
    if (b.on && b.scared <= 0 && d.y < 0.75 && Math.hypot(d.x - b.x, d.z - b.z) < 0.55) {
      b.scared = 1.2;
      d.vx *= -0.2; d.vz *= -0.2; d.vy = 1.5;
      this.streak = 0;
      this.events.push({ type: 'chicken', reason: 'dep' });
      this.go('home'); // trúng gà thì ném lại, không mất mạng
      this.teo.state = 'done';
      this.nextX = this.homeX; this.nextZ = this.homeZ;
      return;
    }

    const dx = c.x - d.x, dz = c.z - d.z;
    const dist = Math.hypot(dx, dz);
    if (this.canUp && dist < CAN_RADIUS + DEP_RADIUS && d.y < CAN_HEIGHT + (this.thap ? 1.5 : 0.08)) {
      this.hitCan(dx / (dist || 1), dz / (dist || 1));
      return;
    }
    if (d.rest || d.z > c.z + 4 || Math.abs(d.x) >= SIDE + 1) {
      const near = dist < 1.3 || Math.abs(d.x - c.x) < 0.95;
      this.lives--;
      this.streak = 0;
      this.go('miss');
      this.events.push({ type: 'miss', near });
    }
  }

  private hitCan(nx: number, nz: number) {
    const d = this.dep, c = this.can;
    const speed = Math.hypot(d.vx, d.vz);
    const top = d.y > 0.55 ? 1 : 0;
    c.vx = d.vx * 0.62 + nx * (1.2 + speed * 0.1);
    c.vz = Math.max(1.2, d.vz * 0.55 + nz * 0.8);
    c.vy = 2.2 + speed * 0.26 + top;
    c.spin = (c.vx >= 0 ? 1 : -1) * (7 + speed);
    c.rest = false;
    this.canUp = false;
    d.vx = d.vx * 0.22 - nx * 0.8; d.vz *= 0.2; d.vy = 2.2;

    this.hits++;
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const points = 10 * this.multiplier;
    this.score += points;
    if (this.thap) { // cả tháp đổ tung tóe
      this.thap = false; this.score += 20; this.events.push({ type: 'thap', points: 20 });
      this.chong.forEach((b, i) => { b.vx = c.vx * 0.6 + (i ? -1 : 1) * (1.2 + this.rng() * 1.6); b.vz = c.vz * (0.5 + this.rng() * 0.5); b.vy = 2.6 + this.rng() * 1.6; b.spin = (i ? -1 : 1) * (6 + this.rng() * 6); b.rest = false; });
    }
    this.events.push({ type: 'hit', force: clamp(speed / 13, 0, 1), points, double: this.multiplier > 1 });
    this.go('settle');
  }

  private get multiplier() { return this.streak >= 3 ? 2 : 1; }

  private startRun() {
    const { bi, teo, can, dep } = this;
    for (const b of [can, dep]) { b.vx = b.vy = b.vz = b.spin = 0; b.y = 0; b.rest = true; }
    if (Math.hypot(can.x - this.homeX, can.z - this.homeZ) > RING_RADIUS) {
      const points = 5 * this.multiplier;
      this.score += points;
      this.events.push({ type: 'ring', points });
    }

    bi.length = Math.hypot(dep.x - HOME_X, dep.z);
    bi.out = 0; bi.speed = 0; bi.back = false; bi.stumble = 0;

    const withChicken = this.rank >= 3 && this.rng() < clamp(0.4 + this.rank * 0.02, 0, 0.8);
    if (withChicken) this.sendRunner();

    const cho = this.cho; cho.on = !withChicken && this.rank >= 2 && dep.z > 2 && this.rng() < 0.45; // chó con rình sẵn bên sân
    if (cho.on) {
      const g = dep.x > 0 ? -1 : 1; cho.x = dep.x + g * 3.6; cho.z = dep.z + 0.1; cho.dir = -g; cho.t = 0; cho.ngam = cho.xong = false;
      cho.toiX = clamp(dep.x - g * (1.1 + this.rng() * 0.7), -2.5, 2.5); cho.toiZ = clamp(dep.z + 0.5 + this.rng() * 0.8, 2, 9);
      bi.length = Math.hypot(cho.toiX - HOME_X, cho.toiZ) + 0.5;
    }
    // Lon văng càng xa thì càng nhiều thời gian, nhưng luôn đủ để chạy kịp.
    const ideal = (2 * bi.length) / RUN_SPEED + 0.55;
    const margin = Math.max(1.0, 1.4 - this.rank * 0.016);
    const lo = ideal * margin + (withChicken ? 0.65 : cho.on ? 0.55 : 0);
    if (cho.on) bi.length = Math.hypot(dep.x - HOME_X, dep.z);
    const path = Math.hypot(can.x - teo.x, can.z - teo.z) + Math.hypot(can.x - this.homeX, can.z - this.homeZ);
    const fixed = 0.45; // thời gian đặt lon xuống
    this.deadline = clamp(fixed + 0.25 + path / 4, lo, lo * 1.2);
    teo.speed = clamp(path / Math.max(0.3, this.deadline - fixed - 0.25), 3, 12);
    teo.react = Math.max(0, this.deadline - fixed - path / teo.speed);
    teo.state = 'react';
    teo.t = 0;
    this.go('run');
    this.events.push({ type: 'run' });
  }

  private sendRunner() {
    const r = this.runner, { bi } = this;
    const share = lerp(0.35, 0.75, this.rng());
    const cx = lerp(HOME_X, this.dep.x, share);
    r.z = this.dep.z * share;
    r.speed = 1.9 + this.rng() * 0.7;
    const back = this.rng() < 0.45;
    const reach = back ? bi.length * (2 - share) : bi.length * share;
    const when = 0.5 + reach / RUN_SPEED;
    r.dir = this.rng() < 0.5 ? 1 : -1;
    r.x = cx - r.dir * r.speed * when;
    r.on = true; r.scared = 0; r.y = 0;
  }

  /** Chó con: chạy tới ngoạm dép, tha đi một quãng rồi nhả ra đứng sủa; Bi tới giành trước thì nó bỏ chạy. */
  private stepCho(h: number) {
    const { cho, dep, bi } = this; cho.t += h;
    const toi = (x: number, z: number, v: number) => { const dx = x - cho.x, dz = z - cho.z, d = Math.hypot(dx, dz); if (Math.abs(dx) > 0.05) cho.dir = Math.sign(dx); if (d <= v * h) { cho.x = x; cho.z = z; return true; } cho.x += (dx / d) * v * h; cho.z += (dz / d) * v * h; return false; };
    if (cho.xong) { if (cho.t > 0.9) { cho.x += cho.dir * 5 * h; if (Math.abs(cho.x) > 8) cho.on = false; } return; }
    if (this.hasDep || this.phase !== 'run') { cho.ngam = false; cho.xong = true; cho.t = 0.5; return; }
    if (!cho.ngam) { if (toi(dep.x - cho.dir * 0.5, dep.z - 0.12, 6)) { cho.ngam = true; this.events.push({ type: 'cho', viec: 'tha' }); } return; }
    if (toi(cho.toiX, cho.toiZ, 2.7)) { cho.ngam = false; cho.xong = true; cho.t = 0; dep.y = 0; this.events.push({ type: 'cho', viec: 'nha' }); }
    dep.x = cho.x + cho.dir * (cho.ngam ? 0.45 : 0.65); dep.z = cho.z + 0.12; dep.y = cho.ngam ? 0.42 : 0; bi.length = Math.hypot(dep.x - HOME_X, dep.z);
  }

  private stepRun(h: number, hold: boolean) {
    const { bi, dep } = this;
    this.stepTeo(h);

    if (bi.stumble > 0) {
      bi.stumble -= h;
      bi.speed = 0;
    } else {
      bi.speed = hold ? Math.min(RUN_SPEED, bi.speed + 34 * h) : Math.max(0, bi.speed - 50 * h);
    }
    bi.out += bi.speed * h * (bi.back ? -1 : 1);
    bi.stride += bi.speed * h * 2.4;
    if (!bi.back && bi.out >= bi.length) {
      bi.out = bi.length;
      bi.back = true;
      this.hasDep = true;
      this.events.push({ type: 'pickup' });
    }
    const k = bi.length ? clamp(bi.out / bi.length, 0, 1) : 0;
    bi.x = lerp(HOME_X, dep.x, k);
    bi.z = dep.z * k;

    const r = this.runner;
    if (r.on && r.scared <= 0 && bi.stumble <= 0 && bi.speed > 1
      && Math.abs(r.x - bi.x) < 0.5 && Math.abs(r.z - bi.z) < 0.35) {
      r.scared = 1.2;
      bi.stumble = 0.7;
      this.events.push({ type: 'chicken', reason: 'bump' });
    }

    if (bi.back && bi.out <= 0) {
      const close = this.timeLeft < 0.45;
      const points = close ? 5 * this.multiplier : 0;
      this.score += points;
      this.pickNextSpot();
      this.teo.speed = 10;
      this.teo.react = 0;
      this.go('home');
      this.events.push({ type: 'home', close, points });
      return;
    }
    if (this.teo.state === 'done') {
      this.lives--;
      this.streak = 0;
      this.go('caught');
      this.events.push({ type: 'caught' });
    }
  }

  private stepTeo(h: number) {
    const { teo, can } = this;
    teo.t += h;
    teo.moving = 0;
    const tx = this.phase === 'home' ? this.nextX : this.homeX;
    const tz = this.phase === 'home' ? this.nextZ : this.homeZ;
    switch (teo.state) {
      case 'react':
        if (teo.t >= teo.react) this.teoGo('fetch');
        break;
      case 'fetch':
        if (this.walk(can.x, can.z + 0.05, h)) {
          this.canHeld = true; this.chong.length = 0; // ôm cả chồng lon đi
          this.teoGo('carry');
        }
        break;
      case 'carry':
        if (this.walk(tx, tz + 0.05, h)) this.teoGo('place');
        can.x = teo.x; can.z = teo.z - 0.05; can.y = 0.8; can.rot = 0;
        break;
      case 'place':
        can.x = tx; can.z = tz;
        can.y = Math.max(0, 0.8 * (1 - teo.t / 0.3));
        if (teo.t >= (this.phase === 'home' ? 0.2 : 0.45)) {
          can.y = 0;
          this.canHeld = false;
          this.canUp = true;
          this.homeX = tx; this.homeZ = tz;
          this.teoGo('done');
        }
        break;
      case 'done': this.walk(this.homeX + 1.7, this.homeZ + 0.6, h); break;
      default: break;
    }
  }

  private teoGo(s: TeoState) { this.teo.state = s; this.teo.t = 0; }

  private walk(x: number, z: number, h: number) {
    const { teo } = this;
    const dx = x - teo.x, dz = z - teo.z;
    const d = Math.hypot(dx, dz);
    const step = Math.max(3, teo.speed) * h;
    if (d <= step) { teo.x = x; teo.z = z; return true; }
    teo.x += (dx / d) * step;
    teo.z += (dz / d) * step;
    teo.stride += step * 2.4;
    teo.moving = dx < -0.05 ? -1 : 1;
    return false;
  }

  private stepChicken(c: Chicken, h: number, patrol: boolean) {
    if (!c.on) return;
    if (c.scared > 0) {
      c.scared -= h;
      c.x += c.dir * 4.5 * h;
      c.y = Math.abs(Math.sin(c.scared * 9)) * 0.5;
      if (c.scared <= 0 && !patrol) c.on = false;
      return;
    }
    c.y = 0;
    c.x += c.dir * c.speed * h;
    if (patrol) {
      if (c.x > 1.7) c.dir = -1;
      if (c.x < -1.7) c.dir = 1;
    } else if (Math.abs(c.x) > 9) c.on = false;
  }

  private moveBody(b: Body, h: number, bounce: number, friction: number, what: 'dep' | 'can') {
    if (b.rest) return;
    b.vy -= GRAVITY * h;
    b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
    b.rot += b.spin * h;
    if (b.y <= 0) {
      b.y = 0;
      if (b.vy < -1.3) {
        this.events.push({ type: 'bounce', what, force: clamp(-b.vy / 8, 0, 1) });
        b.vy *= -bounce;
        b.vx *= 0.72; b.vz *= 0.72; b.spin *= 0.6;
      } else {
        b.vy = 0;
        const s = Math.hypot(b.vx, b.vz);
        const n = Math.max(0, s - friction * h);
        const k = s ? n / s : 0;
        b.vx *= k; b.vz *= k; b.spin *= k;
        if (n === 0) { b.rest = true; b.spin = 0; }
      }
    }
    if (b.z > BACK_WALL) { b.z = BACK_WALL; b.vz *= -0.3; }
    if (this.phase !== 'fly' && Math.abs(b.x) > SIDE) { b.x = Math.sign(b.x) * SIDE; b.vx *= -0.3; }
  }

  private pickNextSpot() {
    const spread = Math.min(1.5, this.rank * 0.3);
    this.nextX = (this.rng() * 2 - 1) * spread;
    this.nextZ = 5 + Math.min(3.6, Math.floor(this.rank / 5) * 0.8) + this.rng() * 0.5;
  }

  private nextRound() {
    this.wind = this.rank >= 15 ? (this.rng() < 0.5 ? -1 : 1) * lerp(1.4, 3, this.rng()) : 0;
    this.readyToThrow();
  }

  private afterLoss() {
    if (this.lives <= 0) {
      this.go('over');
      this.events.push({ type: 'over' });
      return;
    }
    if (this.dep.z > 0) this.placeCan();
    this.readyToThrow();
  }

  private placeCan() {
    const { can, teo } = this;
    can.x = this.homeX; can.y = 0; can.z = this.homeZ; can.rot = 0; can.rest = true;
    this.canUp = true;
    this.canHeld = false;
    teo.x = this.homeX + 1.7; teo.z = this.homeZ + 0.6;
  }

  private readyToThrow() {
    const { bi, dep, teo, blocker } = this;
    Object.assign(dep, body());
    this.hasDep = true;
    bi.x = HOME_X; bi.z = 0; bi.out = 0; bi.back = false; bi.stumble = 0; bi.speed = 0;
    teo.state = 'watch'; teo.x = this.homeX + 1.7; teo.z = this.homeZ + 0.6; teo.moving = 0;
    this.runner.on = false; this.cho.on = false;
    this.thap = this.hits % 4 === 3; this.chong = this.thap ? [0, 1].map((i) => ({ ...body(), x: this.homeX, z: this.homeZ, y: 0.7 * (i + 1) })) : [];
    blocker.on = this.rank >= 10 && this.rng() < 0.6;
    if (blocker.on) {
      blocker.z = this.homeZ * 0.62;
      blocker.x = this.rng() * 3 - 1.5;
      blocker.speed = 1.1 + this.rng() * 0.6;
      blocker.scared = 0;
    }
    this.go('aim');
  }
}
