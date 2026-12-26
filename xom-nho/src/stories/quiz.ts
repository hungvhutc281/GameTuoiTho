// Đố sử. Ba mức đầu chỉ hỏi chuyện vừa đọc; mức Siêu khó xâu chuỗi thêm mốc năm và nhân vật của các chuyện khác.
import type { Question, Rule } from '../engine/quiz.ts';
import { mix, shuffle } from '../engine/quiz.ts';
import type { Chuyen, Hoi } from './kich-ban.ts';
import { AI, MOT_NGUOI, VIEC } from './moc.ts';

export const RULES: [Rule, Rule, Rule, Rule] = [{ count: 5, seconds: 0, slips: 2 }, { count: 8, seconds: 25, slips: 2 }, { count: 10, seconds: 14, slips: 2 }, { count: 10, seconds: 9, slips: 1 }];
/** Số câu của chính chuyện ở mức Siêu khó. */
const RIENG = 4;

export const cau = ([hoi, dung, sai, viSao]: Hoi, pic?: unknown) => mix(hoi, dung, [...sai], viSao, pic);

const MOC = Object.entries(VIEC).map(([id, [viec, nam]]) => ({ id, viec, nam }));
type Item = (typeof MOC)[number];
/** Năm mốc nằm sát nhất, mỗi năm chỉ lấy một, để làm đáp án nhiễu. */
const gan = (x: Item) => { const nam = new Set([x.nam]); return shuffle(shuffle(MOC).sort((a, b) => Math.abs(a.nam - x.nam) - Math.abs(b.nam - x.nam)).filter((d) => !nam.has(d.nam) && nam.add(d.nam)).slice(0, 5)); };
const thu = (x: Item, d: 1 | -1) => [x, ...gan(x).slice(0, 3)].sort((a, b) => (a.nam - b.nam) * d);

const KIEU: ((x: Item) => Question)[] = [
  (x) => mix(`${x.viec}. Đó là năm nào?`, `Năm ${x.nam}`, gan(x).map((d) => `Năm ${d.nam}`), `${x.viec}: năm ${x.nam}.`),
  (x) => mix(`Năm ${x.nam} có chuyện gì?`, x.viec, gan(x).map((d) => d.viec), `Năm ${x.nam}: ${x.viec}.`),
  (x) => { const s = thu(x, 1); return mix('Chuyện nào xảy ra trước nhất?', s[0].viec, s.slice(1).map((d) => d.viec), `${s[0].viec}: năm ${s[0].nam}.`); },
  (x) => { const s = thu(x, -1); return mix('Chuyện nào xảy ra sau cùng?', s[0].viec, s.slice(1).map((d) => d.viec), `${s[0].viec}: năm ${s[0].nam}.`); },
  () => { const [hoi, ten] = AI[Math.floor(Math.random() * AI.length)]; return mix(hoi, ten, shuffle(AI.map((a) => a[1]).filter((t) => !MOT_NGUOI.includes(ten) || !MOT_NGUOI.includes(t))), `Đó là ${ten}.`); },
];

export function makeStory(id: string, c: Chuyen, level: number, count: number): Question[] {
  const rieng = shuffle(c.trang.flatMap((t) => t.hoi)).map((h) => cau(h));
  if (level < 3) return rieng.slice(0, count);
  const out = rieng.slice(0, RIENG), kho = shuffle(MOC.filter((d) => d.id !== id)), seen = new Set(out.map((q) => q.ask));
  for (let i = 0; out.length < count && i < 200; i++) {
    const q = KIEU[i % KIEU.length](kho[i % kho.length]), khoa = q.ask.startsWith('Chuyện nào') ? q.ask + q.options[q.right] : q.ask;
    if (!seen.has(khoa)) { seen.add(khoa); out.push(q); }
  }
  return shuffle(out);
}
