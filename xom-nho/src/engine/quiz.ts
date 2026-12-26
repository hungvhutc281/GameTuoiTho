// Khung đố dùng chung cho đố sử và học toán: cảnh vẽ ở trên, câu hỏi và bốn đáp án ở dưới.
import type { Ctx } from '../art/figures.ts';
import { DUNG, loiMoi } from '../am/loi.ts';
import { moAmLuong, veNutAm } from '../am-luong.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { KHU, monOf, type Part } from '../content.ts';
import { coGiong, doc, thoiDoc } from '../giong.ts';
import { ease } from '../store.ts';
import { backIcon } from '../ui.ts';
import { levelMenu, showEnding } from './ending.ts';
import { createLoop, netVe } from './loop.ts';

export interface Question {
  ask: string;
  options: string[];
  right: number;
  /** Lời giải ngắn, hiện khi trả lời sai. */
  why: string;
  /** Hình đi kèm, do cảnh của từng chủ đề tự hiểu. */
  pic?: unknown;
}

/** `seconds` bằng 0 là không giới hạn giờ. `slips` là số câu được sai. */
export interface Rule { count: number; seconds: number; slips: number }

export interface Look { t: number; done: number; count: number; mood: 'hoi' | 'dung' | 'sai'; since: number }

/** Tiếng thật và chỗ chạm trong cảnh, mỗi bài tự lo. Hàm nào trả về số thì đó là số giây tới lúc kêu xong. */
export interface TiengRieng {
  /** Vừa mở bài ra. */
  vao?(): unknown;
  /** Sang câu mới, chưa đọc câu hỏi. */
  moi?(): void;
  /** Đọc xong câu hỏi. Còn kêu thì đồng hồ chưa chạy. */
  hoi?(q: Question): number;
  dung?(q: Question): number;
  sai?(q: Question): void;
  /** Bé chạm vào cảnh, toạ độ theo điểm ảnh của canvas. Trả về số thứ tự đáp án nếu chạm trúng một đáp án. */
  cham?(x: number, y: number): number | undefined;
  thoi?(): void;
}

export interface Quiz {
  part: Part; id: string; lead: string;
  rules: [Rule, Rule, Rule, Rule];
  titles: [string, string, string, string, string];
  make(level: number, count: number): Question[];
  /** Vẽ nền một lần, rồi vẽ phần động mỗi khung hình. */
  back(c: Ctx, w: number, h: number): void;
  draw(c: Ctx, w: number, h: number, q: Question, look: Look): void;
  tieng?: TiengRieng;
  /** Đáp án gọi tên một màu thì có thêm chấm màu đó, cho bé chưa biết đọc. */
  mau?(dap: string): string | undefined;
}

export const ruleText = (r: Rule) => `${r.count} câu, ${r.seconds ? `mỗi câu ${r.seconds} giây, ` : 'không tính giờ, '}được sai ${r.slips}`;

export function playQuiz(root: HTMLElement, z: Quiz, back: string | (() => void) = KHU[z.part].link): () => void {
  root.innerHTML = `
    <div class="quiz">
      <div class="scene"><canvas class="bg"></canvas><canvas class="fg"></canvas>
        <div class="hud">
          <a class="round" href="${typeof back === 'string' ? back : '#'}" aria-label="Quay lại">${backIcon}</a>
          <div class="tally"><b data-n>0</b><span data-of></span></div>
          <div class="lives slips" data-lives role="img"></div>
          <button class="round" data-am="rieng"></button>
        </div>
      </div>
      <div class="clock" data-clock><i></i></div>
      <div class="sheet"><p class="asked" data-ask aria-live="polite"></p><div class="answers" data-answers></div><p class="whyline" data-why aria-live="polite"></p></div>
      <div class="over" data-over hidden></div>
    </div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const box = $('.quiz'), scene = $('.scene'), over = $('[data-over]'), bar = $('[data-clock] i');
  const bg = $<HTMLCanvasElement>('.bg'), fg = $<HTMLCanvasElement>('.fg'), b = bg.getContext('2d', { alpha: false })!, c = fg.getContext('2d')!;
  let w = 0, h = 0, quality = 1;
  /** `nghe`: còn chờ cô đọc cho xong, tối đa mấy giây. */
  let nghe = 0;
  let level = 0, rule = z.rules[0], list: Question[] = [], at = 0, right = 0, wrong = 0, left = 0, wait = 0, menu = false, lastTick = 0;
  const look: Look = { t: 0, done: 0, count: 1, mood: 'hoi', since: 0 };

  if (typeof back !== 'string') $<HTMLAnchorElement>('.hud a').onclick = (e) => { e.preventDefault(); back(); };
  $('[data-am]').onclick = () => { loop.stop(); moAmLuong(seen); }; veNutAm(); // chỉnh âm lượng thì đồng hồ đứng lại

  const resize = () => {
    w = scene.clientWidth; h = scene.clientHeight;
    if (!w || !h) return;
    quality = netVe(w, h);
    for (const el of [bg, fg]) { el.width = Math.round(w * quality); el.height = Math.round(h * quality); }
    b.setTransform(quality, 0, 0, quality, 0, 0); z.back(b, w, h);
    if (!loop.running) render(0);
  };
  const render = (dt: number) => {
    look.t += dt; look.since += dt;
    c.setTransform(quality, 0, 0, quality, 0, 0); c.clearRect(0, 0, w, h);
    if (list[at]) { c.save(); z.draw(c, w, h, list[at], look); c.restore(); }
  };
  const slips = () => {
    const n = rule.slips + 1 - wrong, el = $('[data-lives]');
    el.innerHTML = Array.from({ length: rule.slips + 1 }, (_, i) => `<i class="${i < n ? '' : 'gone'}"></i>`).join('');
    el.setAttribute('aria-label', `Còn được sai ${Math.max(0, n - 1)} câu`);
  };

  const ask = () => {
    const q = list[at];
    z.tieng?.moi?.(); look.mood = 'hoi'; look.since = 0; left = rule.seconds; lastTick = 0;
    $('[data-ask]').textContent = q.ask; $('[data-why]').textContent = '';
    const wrap = $('[data-answers]');
    wrap.className = `answers ${q.options.some((o) => o.length > 13) ? 'long' : ''}`;
    wrap.innerHTML = q.options.map((_, i) => `<button data-a="${i}"></button>`).join('');
    wrap.querySelectorAll<HTMLButtonElement>('button').forEach((el, i) => { el.textContent = q.options[i]; const m = z.mau?.(q.options[i]); if (m) { const o = document.createElement('i'); o.style.background = m; el.prepend(o); } el.onclick = () => { unlockAudio(); answer(i); }; });
  };
  /** Hai mức đầu thì đọc câu hỏi cho bé chưa biết chữ. Đang đọc thì đồng hồ chưa chạy. */
  const docCau = () => {
    nghe = 0; if (menu) return;
    const q = list[at], keu = () => { nghe = z.tieng?.hoi?.(q) ?? 0; };
    if (level < 2 && coGiong(q.ask)) { nghe = 7; doc(q.ask, { tre: 0.15, xong: keu }); } else keu();
  };
  /** `i` là -1 khi hết giờ. */
  const answer = (i: number) => {
    if (look.mood !== 'hoi' || menu) return;
    const q = list[at], ok = i === q.right, els = root.querySelectorAll<HTMLButtonElement>('[data-a]');
    look.mood = ok ? 'dung' : 'sai'; look.since = 0;
    els[q.right]?.classList.add('right'); if (!ok && i >= 0) els[i]?.classList.add('wrong');
    els.forEach((el) => { el.disabled = true; });
    if (ok) { right++; look.done = right; sfx.right(); } else { wrong++; slips(); sfx.wrong(); $('[data-why]').textContent = `${i < 0 ? 'Hết giờ. ' : ''}${q.why}`; }
    $('[data-n]').textContent = String(right);
    nghe = 0; thoiDoc(); z.tieng?.thoi?.(); if (!ok) z.tieng?.sai?.(q);
    const keu = ok ? z.tieng?.dung?.(q) ?? 0 : 0; // con vật trong hình kêu xong cô mới khen
    wait = ok ? Math.max(0.75, Math.min(1.5, keu)) : 2.6;
    if (level > 1) return;
    if (ok) { const tre = Math.max(0.3, Math.min(2.1, keu)); wait = tre + 0.95; doc(DUNG[Math.floor(Math.random() * DUNG.length)], { tre }); } else if (coGiong(q.why)) { nghe = 14; doc(q.why, { tre: 0.6, xong: () => { nghe = 0; } }); }
  };
  const next = () => {
    if (wrong > rule.slips || at + 1 >= list.length) return end();
    at++; ask(); docCau();
  };
  const end = () => {
    loop.stop(); render(0); z.tieng?.thoi?.();
    const won = wrong <= rule.slips;
    showEnding(over, { part: z.part, id: z.id, level, won, value: right, unit: 'câu đúng', lead: z.lead, title: z.titles[won ? level + 1 : 0], goal: ruleText(rule), sub: wrong ? `Sai ${wrong} câu` : 'Không sai câu nào' }, bg, start, choose);
  };

  const loop = createLoop((dt) => {
    if (menu) { render(dt); return; }
    render(dt);
    if (nghe > 0) nghe -= dt;
    if (look.mood !== 'hoi') { if ((wait -= dt) <= 0 && nghe <= 0) next(); return; }
    if (!rule.seconds || nghe > 0) return;
    left -= dt;
    bar.style.transform = `scaleX(${Math.max(0, left / rule.seconds)})`;
    bar.classList.toggle('hot', left < rule.seconds * 0.35);
    if (left < 4 && Math.ceil(left) !== lastTick) { lastTick = Math.ceil(left); sfx.tick(); }
    if (left <= 0) answer(-1);
  }, () => { if (netVe(w, h) !== quality) resize(); });

  function start(l: number) {
    level = l; menu = false;
    const r = z.rules[l], k = l === 3 ? ease(z.part) : 1;
    rule = { ...r, seconds: Math.round(r.seconds * k * 10) / 10 };
    list = z.make(l, r.count); at = right = wrong = 0;
    look.done = 0; look.count = r.count;
    over.hidden = true; over.innerHTML = ''; box.classList.remove('choosing');
    $('[data-n]').textContent = '0'; $('[data-of]').textContent = `/${r.count} câu`; $('[data-clock]').classList.toggle('off', !r.seconds);
    bar.style.transform = 'scaleX(1)'; bar.classList.remove('hot');
    slips(); ask(); thoiDoc(); docCau(); loop.start();
  }
  function choose() {
    start(0); thoiDoc(); z.tieng?.thoi?.(); nghe = 0; menu = true; box.classList.add('choosing');
    levelMenu(over, z.part, z.id, (l) => ruleText({ ...z.rules[l], seconds: Math.round(z.rules[l].seconds * (l === 3 ? ease(z.part) : 1)) }), start);
  }

  const key = (e: KeyboardEvent) => { const i = '1234'.indexOf(e.key); if (e.key && i >= 0 && over.hidden && i < (list[at]?.options.length ?? 0)) answer(i); };
  const seen = () => { if (document.hidden) loop.stop(); else if (over.hidden || menu) loop.start(); };
  addEventListener('keydown', key); document.addEventListener('visibilitychange', seen);
  w = scene.clientWidth; h = scene.clientHeight;
  choose(); resize();
  if (z.part === 'toan') doc(loiMoi('toan', monOf('toan', z.id)!), { tre: 0.3 }); z.tieng?.vao?.();
  fg.addEventListener('pointerdown', (e) => { if (look.mood !== 'hoi' || menu || !over.hidden) return; const i = z.tieng?.cham?.(e.offsetX * quality, e.offsetY * quality); if (i !== undefined) answer(i); });
  box.addEventListener('click', (e) => { if (look.mood !== 'hoi' && look.since > 0.6 && !(e.target as Element).closest('a, .round')) { nghe = 0; wait = 0; thoiDoc(); } }); // hiểu rồi thì chạm để qua câu mới
  const ro = new ResizeObserver(() => { if (scene.clientWidth !== w || scene.clientHeight !== h) resize(); });
  ro.observe(scene);
  return () => { loop.stop(); z.tieng?.thoi?.(); ro.disconnect(); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', seen); };
}

/** Trộn một mảng, trả về mảng mới. */
export function shuffle<T>(a: readonly T[], rnd: () => number = Math.random): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

/** Ghép đáp án đúng với các đáp án nhiễu, bỏ trùng, lấy đủ `n` rồi trộn. */
export function mix(ask: string, right: string, wrong: string[], why: string, pic?: unknown, n = 4): Question {
  const others = [...new Set(wrong)].filter((x) => x !== right).slice(0, n - 1), options = shuffle([right, ...others]);
  return { ask, options, right: options.indexOf(right), why, pic };
}
