// Trang kể chuyện: sa bàn 3D ở trên, lời kể ba đoạn ở dưới, rồi đố vui bốn mức.
import { BI, HOA, kid, type Ctx } from '../art/figures.ts';
import { gocDa } from '../art/banners.ts';
import { lantern } from '../art/que.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { KHU, linkOf, monOf } from '../content.ts';
import { playQuiz } from '../engine/quiz.ts';
import { TALES } from '../stories/data.ts';
import { RULES, makeStory } from '../stories/quiz.ts';
import type { View } from '../stories/view.ts';
import { backIcon, soundIcon } from '../ui.ts';

const picture = (id: string) => `./img/chuyen/${id}.webp`;
const next = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-7 7 7-7 7"/></svg>';

/** Giọng đọc tiếng Việt có sẵn trên máy, nếu có. */
const voice = () => ('speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => /^vi/i.test(v.lang)) : undefined);

export function story(root: HTMLElement, id: string) {
  const m = monOf('chuyen', id)!, t = TALES[id], last = t.ke.length - 1;
  root.innerHTML = `
    <main class="tale">
      <div class="diorama">
        <img src="${picture(id)}" alt="">
        <canvas role="img" aria-label="Sa bàn 3D: ${m.ten}" hidden></canvas>
        <div class="hud"><a class="round" href="${KHU.chuyen.link}" aria-label="Về ${KHU.chuyen.ten}">${backIcon}</a><span class="tag">${t.loai}</span><button class="round" data-voice aria-pressed="false" hidden></button></div>
        <p class="tip" data-tip hidden>Vuốt để xoay, chụm để phóng</p>
      </div>
      <div class="sheet">
        <div class="told"><p class="when">${m.note}</p><h1>${m.ten}</h1><p data-text aria-live="polite"></p>
          ${t.nguon ? `<p class="src" data-src>Đọc thêm: ${t.nguon.map(([ten, url]) => `<a href="${url}" target="_blank" rel="noopener">${ten}</a>`).join(', ')}</p>` : ''}</div>
        <div class="turn"><button class="round" data-prev aria-label="Đoạn trước">${backIcon}</button><span class="dots" role="img"></span><button class="round" data-next aria-label="Đoạn sau">${next}</button><a class="btn main" href="${linkOf('chuyen', id)}/do">Đố vui</a></div>
      </div>
    </main>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const text = $('[data-text]'), src = root.querySelector<HTMLElement>('[data-src]'), prev = $<HTMLButtonElement>('[data-prev]'), fwd = $<HTMLButtonElement>('[data-next]'), dots = $('.dots'), told = $('.told');
  let beat = 0, view: View | null = null, gone = false, telling = false;

  const show = (b: number) => {
    beat = b; text.textContent = t.ke[b]; told.scrollTop = 0; if (src) src.hidden = b !== last;
    prev.disabled = b === 0; fwd.disabled = b === last;
    dots.innerHTML = t.ke.map((_, i) => `<i class="${i === b ? 'on' : ''}"></i>`).join(''); dots.setAttribute('aria-label', `Đoạn ${b + 1} trên ${t.ke.length}`);
    view?.go(b);
    if (telling) tell();
  };
  const step = (d: number) => { const b = beat + d; if (b < 0 || b > last) return; unlockAudio(); sfx.tap(); show(b); };
  prev.onclick = () => step(-1); fwd.onclick = () => step(1);
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
  addEventListener('keydown', key);

  // Nghe kể bằng giọng đọc của máy, hết đoạn thì tự sang đoạn sau
  const speak = $<HTMLButtonElement>('[data-voice]');
  const paintVoice = () => { speak.innerHTML = soundIcon(!telling); speak.setAttribute('aria-pressed', String(telling)); speak.setAttribute('aria-label', telling ? 'Ngừng đọc' : 'Đọc cho nghe'); };
  let line = 0;
  const hush = () => { line++; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  const tell = () => {
    hush(); const mine = line, u = new SpeechSynthesisUtterance(t.ke[beat]), v = voice();
    if (v) u.voice = v; u.lang = 'vi-VN'; u.rate = 0.94;
    u.onend = () => { if (mine !== line || gone) return; if (beat < last) show(beat + 1); else { telling = false; paintVoice(); } };
    u.onerror = () => { if (mine === line) { telling = false; paintVoice(); } };
    speechSynthesis.speak(u);
  };
  speak.onclick = () => { telling = !telling; paintVoice(); if (telling) tell(); else hush(); };
  const findVoice = () => { speak.hidden = !voice(); };
  if ('speechSynthesis' in window) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
  paintVoice(); show(0);

  // Máy dựng xong sa bàn thì thay ảnh; máy không có 3D thì giữ ảnh
  void Promise.all([import('../stories/view.ts'), import('../stories/scenes.ts')]).then(([v, s]) => {
    if (gone) return;
    const el = $<HTMLCanvasElement>('canvas'), tip = $('[data-tip]');
    el.hidden = false;
    try {
      view = v.createView(el, s.SCENES[id]); view.go(beat); $('img').hidden = true; tip.hidden = false;
      el.addEventListener('pointerdown', () => { tip.hidden = true; }, { once: true });
    } catch (err) { console.warn('Máy này không dựng được 3D, dùng ảnh thay.', err); el.hidden = true; }
  }).catch(() => { /* mất mạng giữa chừng: vẫn còn ảnh và lời kể */ });

  return () => {
    gone = true; hush(); view?.stop(); removeEventListener('keydown', key);
    if ('speechSynthesis' in window) speechSynthesis.removeEventListener?.('voiceschanged', findVoice);
  };
}

export async function storyQuiz(root: HTMLElement, id: string) {
  const m = monOf('chuyen', id)!, img = new Image();
  img.src = picture(id);
  const ok = await img.decode().then(() => true, () => false);
  if (!root.isConnected) return;
  const back = (c: Ctx, w: number, h: number) => {
    if (!ok) return gocDa(c, w, h);
    const s = Math.max(w / img.width, h / img.height);
    c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  };
  return playQuiz(root, {
    part: 'chuyen', id, lead: `Tui đố chuyện ${m.ten} được`, rules: RULES,
    titles: ['Nghe kể lại rồi thử tiếp nhé', 'Tai thính lắm', 'Nhớ chuyện dai', 'Thuộc sử làu làu', 'Trạng Sử của xóm'],
    make: (l, n) => makeStory(id, l, n), back,
    draw(c, w, h, _q, k) {
      // Dây lồng đèn: mỗi câu đúng thắp thêm một chiếc
      const n = k.count, y = (i: number) => h * 0.31 + Math.sin(((i + 0.5) / n) * Math.PI) * h * 0.07, r = Math.min(h * 0.045, (w / n) * 0.3);
      c.strokeStyle = 'rgba(43,29,21,.8)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo((w * (i + 0.5)) / n, y(i) - r); c.stroke();
      for (let i = 0; i < n; i++) lantern(c, (w * (i + 0.5)) / n, y(i), r, i < k.done ? '#ffb52e' : '#a99a86', i < k.done);
      const hop = k.mood === 'dung' ? Math.abs(Math.sin(k.since * 9)) * h * 0.06 : 0, kh = h * 0.33;
      const look = { view: 'front' as const, stride: 0, running: false, arm: k.mood === 'dung' ? 1 : 0.2, mood: k.mood === 'sai' ? 'lo' as const : 'cuoi' as const };
      kid(c, w * 0.1, h * 0.985 - hop, kh, BI, look); kid(c, w * 0.9, h * 0.985 - hop * 0.8, kh, HOA, look);
    },
  }, linkOf('chuyen', id));
}
