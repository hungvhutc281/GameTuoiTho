import { playQuiz } from '../engine/quiz.ts';
import { SCENES } from './scenes.ts';
import { TOPICS, makeTopic } from './topics.ts';

export function mount(root: HTMLElement, id: string) {
  const t = TOPICS.find((x) => x.id === id)!, s = SCENES[id];
  return playQuiz(root, { part: 'toan', id, lead: t.lead, rules: t.rules, titles: t.titles, make: (l, n) => makeTopic(t, l, n), back: s.back, draw: (c, w, h, q, k) => s.draw(c, w, h, (q.pic ?? {}) as never, k) });
}
