// Trang một món đồ chơi: hình thành phẩm, nút làm thử trên máy, rồi cách làm thật ở nhà.
import { toyIcon } from '../art/icons.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { KHU, KY_VAT, linkOf, monOf } from '../content.ts';
import { craft, infoOf } from '../crafts/game.ts';
import { TOYS } from '../crafts/toys.ts';
import { play } from '../engine/shell.ts';
import { persist, save } from '../store.ts';
import { paintInto, pips, topbar } from '../ui.ts';
import { phone } from './phone.ts';

export function playCraft(root: HTMLElement, id: string) {
  const toy = TOYS.find((t) => t.id === id)!;
  return play(root, { ...infoOf(toy), back: linkOf('lam', id) }, craft(toy));
}

export function craftPage(root: HTMLElement, id: string) {
  const toy = TOYS.find((t) => t.id === id)!, m = monOf('lam', id)!, set = KY_VAT.find((k) => k.lam === id)!;
  root.innerHTML = `
    <main class="page craft">
      ${topbar(m.ten, KHU.lam.link, `Về ${KHU.lam.ten}`)}
      <canvas class="toy" role="img" aria-label="${m.ten} đã làm xong"></canvas>
      <div class="strip" aria-hidden="true" style="--n:${toy.steps.length}">${toy.steps.map((_, i) => `<canvas data-step="${i + 1}"></canvas>`).join('')}</div>
      <a class="btn main big" href="${linkOf('lam', id)}/thu">Làm thử trên máy</a>
      <p class="under">${m.note} ${pips('lam', id)}</p>
      ${id === 'dien-thoai-ong-bo' ? '<div data-phone></div>' : ''}
      <h2>Làm thật ở nhà</h2>
      <p class="need"><b>Cần có:</b> ${toy.need}</p>
      <ol class="steps">${toy.how.map((s) => `<li>${s}</li>`).join('')}</ol>
      <p class="safe"><b>An toàn:</b> ${toy.safe}</p>
      <p class="why"><b>Vì sao được vậy?</b> ${toy.why}</p>
      <button class="btn" data-made></button>
      <div class="next"><a href="${linkOf('choi', set.choi)}">Chơi ${monOf('choi', set.choi)!.ten.toLowerCase()}</a><a href="${linkOf('chuyen', set.chuyen)}">Nghe chuyện ${monOf('chuyen', set.chuyen)!.ten}</a></div>
    </main>`;
  const offs = [paintInto(root.querySelector('.toy')!, toyIcon(id))];
  root.querySelectorAll<HTMLCanvasElement>('[data-step]').forEach((el) => offs.push(paintInto(el, toyIcon(id, Number(el.dataset.step)))));
  const demo = root.querySelector<HTMLElement>('[data-phone]');
  if (demo) phone(demo);

  const made = root.querySelector<HTMLButtonElement>('[data-made]')!;
  const label = () => { made.textContent = save.madeForReal[id] ? 'Đã đóng dấu vào hộp thiếc' : 'Tôi làm xong rồi!'; made.disabled = !!save.madeForReal[id]; };
  made.onclick = () => { unlockAudio(); sfx.right(); save.madeForReal[id] = true; persist(); label(); };
  label();
  return () => offs.forEach((f) => f());
}
