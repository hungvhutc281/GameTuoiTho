import { playQuiz } from '../engine/quiz.ts';
import { SCENES } from './scenes.ts';
import { SCENES_1 } from './canh-1.ts';
import { SCENES_2 } from './canh-2.ts';
import { moKhung } from './cham.ts';
import { DE_1, MAU, type Mau } from './de-moi.ts';
import { DE_2 } from './de-moi-2.ts';
import { tiengCua } from './tieng.ts';
import { TOPICS, makeTopic } from './topics.ts';

const MOI_CANH = { ...SCENES, ...SCENES_1, ...SCENES_2 };

export function mount(root: HTMLElement, id: string) {
  const t = [...TOPICS, ...DE_1, ...DE_2].find((x) => x.id === id)!, s = MOI_CANH[id];
  return playQuiz(root, { part: 'toan', id, lead: t.lead, rules: t.rules, titles: t.titles, make: (l, n) => makeTopic(t, l, n), back: s.back, tieng: tiengCua(id), mau: (o) => MAU[/^(?:Màu|Diều|Bình|Ngựa áo) (.+)$/.exec(o)?.[1] as Mau], draw: (c, w, h, q, k) => { moKhung(q); s.draw(c, w, h, (q.pic ?? {}) as never, k); } });
}
