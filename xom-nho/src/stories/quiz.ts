// Đố sử: ba câu của chính chuyện đang nghe, phần còn lại tự sinh từ mốc năm và nhân vật của các chuyện khác.
import type { Question, Rule } from '../engine/quiz.ts';
import { mix, shuffle } from '../engine/quiz.ts';
import { TALES } from './data.ts';

export const RULES: [Rule, Rule, Rule, Rule] = [{ count: 4, seconds: 0, slips: 1 }, { count: 6, seconds: 22, slips: 2 }, { count: 8, seconds: 15, slips: 2 }, { count: 10, seconds: 9, slips: 1 }];

const DATED = Object.entries(TALES).flatMap(([id, t]) => (t.viec ? [{ id, viec: t.viec[0], nam: t.viec[1] }] : []));
const WHO = Object.values(TALES).flatMap((t) => (t.ai ? [t.ai] : []));
type Item = (typeof DATED)[number];
/** Mức khó: các mốc nhiễu nằm sát mốc đúng. */
const close = (x: Item, l: number) => { const o = DATED.filter((d) => d.nam !== x.nam); return l < 2 ? shuffle(o) : shuffle(o.sort((a, b) => Math.abs(a.nam - x.nam) - Math.abs(b.nam - x.nam)).slice(0, l === 2 ? 8 : 5)); };

const makers: ((x: Item, l: number) => Question)[] = [
  (x, l) => mix(`${x.viec}. Đó là năm nào?`, `Năm ${x.nam}`, close(x, l).map((d) => `Năm ${d.nam}`), `${x.viec}: năm ${x.nam}.`),
  (x, l) => mix(`Năm ${x.nam} có chuyện gì?`, x.viec, close(x, l).map((d) => d.viec), `Năm ${x.nam}: ${x.viec}.`),
  (x, l) => { const s = [x, ...close(x, l).slice(0, 3)].sort((a, b) => a.nam - b.nam); return mix('Chuyện nào xảy ra trước nhất?', s[0].viec, s.slice(1).map((d) => d.viec), `${s[0].viec}: năm ${s[0].nam}.`); },
  (x, l) => { const s = [x, ...close(x, l).slice(0, 3)].sort((a, b) => b.nam - a.nam); return mix('Chuyện nào xảy ra sau cùng?', s[0].viec, s.slice(1).map((d) => d.viec), `${s[0].viec}: năm ${s[0].nam}.`); },
];

export function makeStory(id: string, level: number, count: number): Question[] {
  const t = TALES[id], own = shuffle(t.do).map(([q, r, w, why]) => mix(q, r, [...w], why)), out = [...own];
  const me = DATED.find((d) => d.id === id), order = Object.keys(TALES), at = order.indexOf(id);
  // Mức thấp chỉ hỏi quanh chuyện vừa nghe, mức cao hỏi cả dòng lịch sử
  const pool = shuffle(DATED.filter((d) => d !== me && (level > 1 || Math.abs(order.indexOf(d.id) - at) < 7))), seen = new Set(out.map((q) => q.ask));
  if (me) { const q = makers[level === 0 ? 0 : 1](me, level); out.push(q); seen.add(q.ask); }
  for (let i = 0; out.length < count && i < 200; i++) {
    const q = i % 4 === 3 || !pool.length ? who() : makers[i % 4](pool[i % pool.length], level), key = q.ask.startsWith('Chuyện nào') ? q.ask + q.options[q.right] : q.ask;
    if (!seen.has(key)) { seen.add(key); out.push(q); }
  }
  const pick = out.slice(0, count);
  return level === 0 ? pick : shuffle(pick);
}
function who(): Question {
  const [ask, ten] = WHO[Math.floor(Math.random() * WHO.length)];
  return mix(ask, ten, shuffle(WHO.map((w) => w[1])), `Đó là ${ten}.`);
}
