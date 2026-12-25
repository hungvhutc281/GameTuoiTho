// Trang một món đồ chơi: hình thành phẩm, bàn thủ công, thử tài bốn mức, rồi cách làm thật ở nhà.
import { toyIcon } from '../art/icons.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { KHU, KY_VAT, linkOf, monOf } from '../content.ts';
import { BIEN_TAU, MAU_IN, taiMau } from '../crafts/bien-tau.ts';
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
  const toy = TOYS.find((t) => t.id === id)!, m = monOf('lam', id)!, set = KY_VAT.find((k) => k.lam === id);
  root.innerHTML = `
    <main class="page craft">
      ${topbar(m.ten, KHU.lam.link, `Về ${KHU.lam.ten}`)}
      <canvas class="toy" role="img" aria-label="${m.ten} đã làm xong"></canvas>
      <div class="strip" aria-hidden="true" style="--n:${toy.steps.length}">${toy.steps.map((_, i) => `<canvas data-step="${i + 1}"></canvas>`).join('')}</div>
      <a class="btn main big" href="${linkOf('lam', id)}/ban">Vào bàn thủ công</a>
      <p class="under">Bé tự chọn giấy, tô màu theo ý mình, rồi mang ra sân chơi.</p>
      <a class="btn" href="${linkOf('lam', id)}/thu">Thử tài khéo tay ${pips('lam', id)}</a>
      ${id === 'dien-thoai-ong-bo' ? '<div data-phone></div>' : ''}
      <h2>Làm thật ở nhà</h2>
      <p class="need"><b>${m.note}.</b> Cần có: ${toy.need}</p>
      ${MAU_IN[id] ? '<button class="btn" data-mau>Tải mẫu về in và tô</button>' : ''}
      <ol class="steps">${toy.how.map((s) => `<li>${s}</li>`).join('')}</ol>
      <p class="safe"><b>An toàn:</b> ${toy.safe}</p>
      <p class="why"><b>Vì sao được vậy?</b> ${toy.why}</p>
      <h2>Làm cho khác bạn</h2>
      <ul class="bien">${BIEN_TAU[id].map((s) => `<li>${s}</li>`).join('')}</ul>
      <button class="btn" data-made></button>
      ${set ? `<div class="next"><a href="${linkOf('choi', set.choi)}">Chơi ${monOf('choi', set.choi)!.ten.toLowerCase()}</a><a href="${linkOf('chuyen', set.chuyen)}">Nghe chuyện ${monOf('chuyen', set.chuyen)!.ten}</a></div>` : ''}
    </main>`;
  const offs = [paintInto(root.querySelector('.toy')!, toyIcon(id))];
  root.querySelectorAll<HTMLCanvasElement>('[data-step]').forEach((el) => offs.push(paintInto(el, toyIcon(id, Number(el.dataset.step)))));
  const demo = root.querySelector<HTMLElement>('[data-phone]');
  if (demo) phone(demo);

  const mau = root.querySelector<HTMLButtonElement>('[data-mau]'); if (mau) mau.onclick = () => { unlockAudio(); sfx.pickup(); taiMau(id, m.ten); };
  const made = root.querySelector<HTMLButtonElement>('[data-made]')!;
  const label = () => { made.textContent = save.madeForReal[id] ? 'Đã đóng dấu vào hộp thiếc' : 'Tôi làm xong rồi!'; made.disabled = !!save.madeForReal[id]; };
  made.onclick = () => { unlockAudio(); sfx.right(); save.madeForReal[id] = true; persist(); label(); };
  label();
  return () => offs.forEach((f) => f());
}
