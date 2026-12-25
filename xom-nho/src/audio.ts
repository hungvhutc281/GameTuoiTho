// Toàn bộ âm thanh được tổng hợp bằng Web Audio, không phải tải file nào.
import { persist, save } from './store.ts';

let ctx: AudioContext | null = null;
let out: GainNode;
let noise: AudioBuffer;

/** Trình duyệt chỉ cho phát tiếng sau khi người dùng chạm màn hình. */
export function unlockAudio() {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return; }
    out = ctx.createGain();
    out.gain.value = save.muted ? 0 : 0.8;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

export function toggleMute() {
  save.muted = !save.muted;
  persist();
  if (ctx) out.gain.setTargetAtTime(save.muted ? 0 : 0.8, ctx.currentTime, 0.01);
  return save.muted;
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0, to = freq) {
  if (!ctx || save.muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function hiss(freq: number, dur: number, vol: number, q = 1, delay = 0, to = freq) {
  if (!ctx || save.muted) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to !== freq) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.02);
}

export const sfx = {
  throw: (p: number) => hiss(500, 0.22, 0.25 + p * 0.2, 1.2, 0, 1700),
  keng(force: number) {
    const v = 0.14 + force * 0.16;
    hiss(3200, 0.05, v * 1.6, 0.8);
    [1180, 1870, 2790, 4130, 5210].forEach((f, i) => tone(f * (0.98 + Math.random() * 0.04), 0.55 - i * 0.08, v / (1 + i * 0.6), 'sine'));
    tone(310, 0.1, v, 'triangle');
  },
  canBounce: (force: number) => {
    tone(1500 + Math.random() * 500, 0.12, 0.05 + force * 0.09);
    tone(2600, 0.07, 0.03 + force * 0.05);
  },
  slap: (force: number) => { hiss(420, 0.09, 0.2 + force * 0.4, 0.7); tone(130, 0.08, 0.2 * force + 0.05, 'triangle', 0, 70); },
  step: () => hiss(260, 0.05, 0.11, 0.8),
  pickup: () => { tone(520, 0.09, 0.14, 'triangle'); tone(780, 0.12, 0.14, 'triangle', 0.07); },
  home: () => [523, 659, 784].forEach((f, i) => tone(f, 0.2, 0.14, 'triangle', i * 0.07)),
  close: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 0.16, 'triangle', i * 0.06)),
  miss: () => { tone(300, 0.3, 0.16, 'triangle', 0, 170); },
  caught: () => { tone(392, 0.18, 0.16, 'square', 0, 330); tone(262, 0.35, 0.13, 'square', 0.18, 180); },
  cluck: () => [0, 0.09, 0.19].forEach((d, i) => tone(760 + i * 170, 0.08, 0.13, 'sawtooth', d, 480)),
  drum(v: number) { tone(118, 0.24, 0.34 * v, 'sine', 0, 58); hiss(900, 0.04, 0.16 * v, 0.7); },
  tick: () => hiss(2400, 0.03, 0.07, 2),
  clap: () => [0, 0.05, 0.11, 0.2].forEach((d) => hiss(1500, 0.05, 0.16, 0.9, d)),
  clack: (f: number) => { tone(1900 + Math.random() * 300, 0.05, 0.05 + f * 0.13, 'triangle'); hiss(2600, 0.02, 0.05 + f * 0.1, 1.5); },
  pebble: () => { tone(900 + Math.random() * 260, 0.045, 0.1, 'triangle'); hiss(1900, 0.025, 0.09, 1.2); },
  scoop: () => hiss(1300, 0.14, 0.16, 0.8, 0, 2400),
  smash: () => { hiss(2100, 0.22, 0.42, 0.5); hiss(700, 0.16, 0.3, 0.7, 0.02); [0.07, 0.13, 0.2].forEach((d) => tone(1500 + Math.random() * 900, 0.06, 0.07, 'triangle', d)); },
  splash: () => hiss(800, 0.4, 0.34, 0.5, 0, 300),
  whoosh: () => hiss(300, 0.3, 0.2, 0.9, 0, 900),
  creak: () => tone(210 + Math.random() * 40, 0.09, 0.07, 'sawtooth', 0, 250),
  snap: () => { hiss(3000, 0.05, 0.4, 0.7); tone(620, 0.35, 0.13, 'triangle', 0, 120); },
  /** Một nốt sáo trúc. */
  flute: (f: number, dur = 0.3, vol = 0.07) => { tone(f, dur, vol, 'sine'); tone(f * 2, dur * 0.8, vol * 0.25, 'sine'); },
  tap: () => tone(660, 0.06, 0.09, 'triangle'),
  right: () => [587, 740, 880].forEach((f, i) => tone(f, 0.22, 0.14, 'triangle', i * 0.08)),
  wrong: () => tone(260, 0.22, 0.13, 'triangle', 0, 200),
  hum: (tension: number) => tone(150 + tension * 330, 0.14, 0.05 + tension * 0.06, 'triangle'),
  over: () => [392, 330, 294, 392, 523].forEach((f, i) => tone(f, 0.32, 0.13, 'triangle', i * 0.13)),
};
