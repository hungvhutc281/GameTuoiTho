// Khung chung cho mọi trò: canvas, vòng lặp, điểm, mạng, tạm dừng, bảng kết quả.
import { INK, type Ctx } from '../art/figures.ts';
import { sfx, toggleMute, unlockAudio } from '../audio.ts';
import { KHU, MUC, type Part } from '../content.ts';
import { save } from '../store.ts';
import { backIcon, soundIcon } from '../ui.ts';
import { levelMenu, showEnding, type Choice } from './ending.ts';
import { createLoop } from './loop.ts';
import { TAU } from './util.ts';

export interface Stage {
  readonly w: number;
  readonly h: number;
  /** Người chơi mới, cần hướng dẫn kỹ hơn. */
  readonly fresh: boolean;
  /** Mức đang chơi: 0 dễ, 1 trung bình, 2 hơi khó, 3 siêu khó. */
  readonly level: number;
  readonly goal: number;
  prompt(text: string, strong?: boolean): void;
  stat(i: 0 | 1, v: string | number): void;
  lives(n: number): void;
  float(text: string, x: number, y: number, color?: string, size?: number, life?: number): void;
  puff(x: number, y: number, n: number, size: number, color?: string): void;
  shake(s: number): void;
  /** Hết ván. Không truyền `won` thì tự so `value` với mục tiêu của mức. */
  finish(value: number, sub?: string, delay?: number, won?: boolean): void;
  /** Vẽ sẵn một lớp hình để dùng lại nhiều khung. */
  layer(w: number, h: number, paint: (c: Ctx) => void): HTMLCanvasElement;
}

export interface Game {
  layout?(): void;
  /** Vẽ nền, chỉ gọi khi đổi cỡ màn hình. */
  paint(c: Ctx, w: number, h: number): void;
  frame(dt: number, c: Ctx): void;
  down?(x: number, y: number): void;
  move?(x: number, y: number): void;
  /** `ok` là false khi hệ thống ngắt giữa chừng. */
  up?(x: number, y: number, ok: boolean): void;
  space?(down: boolean): void;
}

export interface Info {
  part?: Part; id: string;
  stats: [string, string?];
  lives?: number;
  /** Dùng ở bảng kết quả và khi khoe: "Tui nhảy dây được 20 nhịp". */
  lead: string; unit: string;
  /** Danh hiệu: khi thua, rồi khi thắng từng mức. */
  titles: [string, string, string, string, string];
  goals: [number, number, number, number];
  goalText(goal: number, level: number): string;
  /** Đạt mục tiêu là thắng ngay. Tắt khi phải chờ hết ván mới biết. */
  auto?: boolean;
  /** Số giây ngắm thành quả trước khi hiện bảng thắng. */
  cheer?: number;
  extra?: Choice[];
  /** Nơi nút quay về dẫn tới, mặc định là trang của thể loại. */
  back?: string;
}

interface Float { text: string; x: number; y: number; t: number; life: number; size: number; color: string }
interface Dust { x: number; y: number; vx: number; vy: number; t: number; life: number; r: number; color: string }

export function play(root: HTMLElement, info: Info, make: (s: Stage) => Game): () => void {
  const lives = info.lives ?? 0, part = info.part ?? 'choi', auto = info.auto !== false;
  root.innerHTML = `
    <div class="stage">
      <div class="scene"><canvas class="bg"></canvas><canvas class="fg"></canvas></div>
      <div class="hud">
        <a class="round" href="${info.back ?? KHU[part].link}" aria-label="Quay lại">${backIcon}</a>
        <div class="tally"><b data-s0>0</b><span><span data-goal></span> ${info.stats[0]}</span></div>
        ${info.stats[1] ? `<div class="tally score"><b data-s1>0</b><span>${info.stats[1]}</span></div>` : ''}
        <div class="lives" data-lives role="img"></div>
        <button class="round" data-mute></button>
      </div>
      <p class="prompt" data-prompt aria-live="polite"></p>
      <div class="over" data-over hidden></div>
    </div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
  const stageEl = $('.stage')!, scene = $('.scene')!, over = $('[data-over]')!, promptEl = $('[data-prompt]')!;
  const stats = [$('[data-s0]'), $('[data-s1]')], livesEl = $('[data-lives]')!, goalEl = $('[data-goal]')!, muteEl = $('[data-mute]')!;
  const bg = $<HTMLCanvasElement>('.bg')!, fg = $<HTMLCanvasElement>('.fg')!;
  const b = bg.getContext('2d', { alpha: false })!, c = fg.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0, h = 0, quality = Math.min(devicePixelRatio || 1, 2);
  let pointer = -1, paused = false, shake = 0, menuOpen = false;
  let done: { value: number; sub?: string; won: boolean } | null = null, wait = 0, level = 0;
  const goal = () => info.goals[level] ?? Infinity;
  let promptText = '';
  // Mảng cấp sẵn, dùng lại liên tục để trình duyệt không phải dọn bộ nhớ giữa ván.
  const floats: Float[] = Array.from({ length: 10 }, () => ({ text: '', x: 0, y: 0, t: 9, life: 1, size: 20, color: '#fff' }));
  const dust: Dust[] = Array.from({ length: 48 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, t: 9, life: 1, r: 1, color: '' }));
  let nf = 0, nd = 0;

  const stage: Stage = {
    get w() { return w; },
    get h() { return h; },
    get fresh() { return !(`${part}/${info.id}` in save.bests); },
    get level() { return level; },
    get goal() { return goal(); },
    prompt(text, strong = false) {
      if (text === promptText) return;
      promptText = text;
      if (text) promptEl.textContent = text; // khi ẩn thì giữ chữ cũ cho mờ dần
      promptEl.classList.toggle('strong', strong);
      promptEl.classList.toggle('show', text !== '');
    },
    stat(i, v) {
      const el = stats[i], s = String(v);
      if (el && el.textContent !== s) el.textContent = s;
      if (i === 0 && auto && Number(v) >= goal() && !done) { stage.float('Thắng rồi!', w / 2, h * 0.36, '#ffd23f', 44, 1.4); sfx.right(); stage.finish(goal(), undefined, info.cheer ?? 1.1); }
    },
    lives(n) {
      livesEl.innerHTML = Array.from({ length: lives }, (_, i) => `<i class="${i < n ? '' : 'gone'}"></i>`).join('');
      if (lives) livesEl.setAttribute('aria-label', `Còn ${n} mạng`);
    },
    float(text, x, y, color = '#fff', size = 24, life = 1.1) {
      Object.assign(floats[nf = (nf + 1) % floats.length], { text, x, y, t: 0, life, size, color });
    },
    puff(x, y, n, size, color = '#ecc998') {
      for (let i = 0; i < n; i++) {
        const a = Math.PI + Math.random() * Math.PI, v = size * (2 + Math.random() * 7);
        Object.assign(dust[nd = (nd + 1) % dust.length], { x, y, t: 0, life: 0.35 + Math.random() * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, r: size * (0.3 + Math.random() * 0.6), color });
      }
    },
    shake(s) { if (!calm) shake = Math.max(shake, s); },
    finish(value, sub, delay = 0.9, won = value >= goal()) { if (!done) { done = { value, sub, won }; wait = delay; } },
    layer(lw, lh, paint) {
      const el = document.createElement('canvas');
      el.width = Math.ceil(lw * quality); el.height = Math.ceil(lh * quality);
      const lc = el.getContext('2d')!;
      lc.scale(quality, quality);
      paint(lc);
      return el;
    },
  };

  let game: Game;

  const resize = () => {
    const r = stageEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width; h = r.height;
    for (const el of [bg, fg]) { el.width = Math.round(w * quality); el.height = Math.round(h * quality); }
    game.layout?.();
    b.setTransform(quality, 0, 0, quality, 0, 0);
    game.paint(b, w, h);
    if (!loop.running) render(0);
  };

  const render = (dt: number) => {
    c.setTransform(quality, 0, 0, quality, 0, 0);
    c.clearRect(0, 0, w, h);
    game.frame(dt, c);
    for (const d of dust) {
      if (d.t >= d.life) continue;
      d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 70 * dt;
      c.globalAlpha = Math.max(0, 0.8 * (1 - d.t / d.life));
      c.fillStyle = d.color;
      c.beginPath(); c.arc(d.x, d.y, d.r * (1 + d.t * 1.6), 0, TAU); c.fill();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const f of floats) {
      if (f.t >= f.life) continue;
      f.t += dt;
      const k = f.t / f.life, pop = Math.min(1, f.t / 0.12);
      c.globalAlpha = Math.max(0, k > 0.7 ? (1 - k) / 0.3 : 1);
      c.font = `400 ${f.size * (0.5 + 0.5 * pop)}px Bungee, "Be Vietnam Pro", sans-serif`;
      const half = c.measureText(f.text).width / 2 + 8;
      const x = Math.min(w - half, Math.max(half, f.x)), y = f.y - k * 34;
      c.strokeStyle = INK; c.lineWidth = f.size * 0.26; c.strokeText(f.text, x, y);
      c.fillStyle = f.color; c.fillText(f.text, x, y);
    }
    c.globalAlpha = 1;
  };

  const frame = (dt: number) => {
    if (menuOpen) dt = 0;
    render(dt);
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      const a = shake * 34;
      scene.style.transform = shake ? `translate3d(${(Math.random() - 0.5) * a}px,${(Math.random() - 0.5) * a}px,0) scale(1.03)` : '';
    }
    if (done && !menuOpen && (wait -= dt) <= 0) { const r = done; done = null; showResult(r); }
  };

  const loop = createLoop(frame, () => {
    if (quality > 1) { quality = Math.max(1, quality - 0.5); resize(); }
  });

  function showResult(r: { value: number; sub?: string; won: boolean }) {
    loop.stop();
    scene.style.transform = '';
    stage.prompt('');
    const ranked = level < MUC.length;
    showEnding(over, {
      part, id: info.id, level, won: r.won, value: r.value, sub: r.sub, unit: info.unit, lead: info.lead,
      title: ranked ? info.titles[r.won ? level + 1 : 0] : r.sub ?? '', goal: ranked ? info.goalText(goal(), level) : '',
    }, bg, (l) => { level = l; restart(); }, choose);
  }

  /** Bảng chọn mức, phía sau là sân chơi đứng yên. */
  function choose() {
    level = 0;
    restart();
    menuOpen = true;
    stageEl.classList.add('choosing'); // nút quay về và nút tiếng vẫn bấm được
    levelMenu(over, part, info.id, (l) => info.goalText(info.goals[l], l), (l) => { level = l; restart(); }, info.extra);
  }

  function restart() {
    done = null; pointer = -1; shake = 0; menuOpen = false;
    over.hidden = true; over.innerHTML = '';
    stageEl.classList.remove('choosing');
    goalEl.textContent = auto && level < MUC.length ? `/${goal()}` : '';
    for (const f of floats) f.t = 9;
    stats.forEach((s) => { if (s) s.textContent = '0'; });
    stage.lives(lives);
    stage.prompt('');
    game = make(stage);
    resize();
    loop.start();
  }

  const at = (e: PointerEvent) => { const r = stageEl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const down = (e: PointerEvent) => {
    unlockAudio();
    if (paused) { paused = false; stage.prompt(''); loop.start(); return; }
    if (pointer !== -1 || !over.hidden || (e.target as Element).closest('.round')) return;
    pointer = e.pointerId;
    try { stageEl.setPointerCapture(pointer); } catch { /* con trỏ đã nhả */ }
    game.down?.(...at(e));
  };
  const move = (e: PointerEvent) => { if (e.pointerId === pointer) game.move?.(...at(e)); };
  const up = (e: PointerEvent) => {
    unlockAudio(); // iPhone đời cũ chỉ mở tiếng khi nhấc tay
    if (e.pointerId !== pointer) return;
    pointer = -1;
    game.up?.(...at(e), e.type === 'pointerup');
  };
  const key = (e: KeyboardEvent) => {
    if (e.code !== 'Space' || e.repeat || !over.hidden || (e.target as Element).closest?.('button, a')) return;
    e.preventDefault();
    if (e.type === 'keydown') unlockAudio();
    game.space?.(e.type === 'keydown');
  };
  const block = (e: Event) => e.preventDefault();
  const visibility = () => {
    if (!document.hidden || !loop.running) return;
    loop.stop();
    if (pointer !== -1) { pointer = -1; game.up?.(0, 0, false); }
    game.space?.(false);
    paused = true;
    if (!menuOpen) stage.prompt('Chạm để chơi tiếp', true); else { paused = false; loop.start(); }
  };

  stageEl.addEventListener('pointerdown', down);
  stageEl.addEventListener('pointermove', move);
  stageEl.addEventListener('pointerup', up);
  stageEl.addEventListener('pointercancel', up);
  stageEl.addEventListener('contextmenu', block);
  scene.addEventListener('touchstart', block, { passive: false }); // chặn kính lúp khi giữ lâu trên iPhone
  addEventListener('keydown', key);
  addEventListener('keyup', key);
  document.addEventListener('visibilitychange', visibility);
  const setMute = () => { muteEl.innerHTML = soundIcon(save.muted); muteEl.setAttribute('aria-label', save.muted ? 'Bật tiếng' : 'Tắt tiếng'); };
  muteEl.onclick = () => { unlockAudio(); toggleMute(); setMute(); };
  setMute();

  const box = stageEl.getBoundingClientRect();
  w = box.width; h = box.height;
  choose();
  const ro = new ResizeObserver(() => { const r = stageEl.getBoundingClientRect(); if (r.width !== w || r.height !== h) resize(); });
  ro.observe(stageEl);

  return () => {
    loop.stop();
    ro.disconnect();
    removeEventListener('keydown', key);
    removeEventListener('keyup', key);
    document.removeEventListener('visibilitychange', visibility);
  };
}
