// Trang một món đồ chơi: hình thành phẩm, bàn thủ công, thử tài bốn mức, rồi cách làm thật ở nhà.
import { toyIcon } from '../art/icons.ts';
import { batGiong, sfx, unlockAudio } from '../audio.ts';
import { KHU, KY_VAT, linkOf, monOf } from '../content.ts';
import { BIEN_TAU, MAU_IN, taiMau } from '../crafts/bien-tau.ts';
import { craft, infoOf } from '../crafts/game.ts';
import { TOYS } from '../crafts/toys.ts';
import { play } from '../engine/shell.ts';
import { doc, thoiDoc } from '../giong.ts';
import '../giong.css';
import { persist, save } from '../store.ts';
import { paintInto, pips, soundIcon, topbar } from '../ui.ts';
import { phone } from './phone.ts';

const loiDoc = (chu: string) => `data-loi="${chu.replace(/"/g, '&quot;')}"`;

export function playCraft(root: HTMLElement, id: string) {
  const toy = TOYS.find((t) => t.id === id)!;
  return play(root, { ...infoOf(toy), back: linkOf('lam', id) }, craft(toy));
}

export function craftPage(root: HTMLElement, id: string) {
  const toy = TOYS.find((t) => t.id === id)!, m = monOf('lam', id)!, set = KY_VAT.find((k) => k.lam === id), dieu = id === 'dieu-sao';
  root.innerHTML = `
    <main class="page craft">
      ${topbar(m.ten, KHU.lam.link, `Về ${KHU.lam.ten}`)}
      <canvas class="toy" role="img" aria-label="${m.ten} đã làm xong"></canvas>
      <div class="strip" aria-hidden="true" style="--n:${toy.steps.length}">${toy.steps.map((_, i) => `<canvas data-step="${i + 1}"></canvas>`).join('')}</div>
      <a class="btn main big" href="${linkOf('lam', id)}/ban">${dieu ? 'Vào xưởng làm diều' : 'Vào bàn thủ công'}</a>
      <p class="under">${dieu ? 'Buộc khung, phất vải, tự vẽ hoặc để máy ghép mẫu ngẫu nhiên, gắn sáo rồi đem đi thả.' : 'Bé tự tay làm từng bước theo ý mình, rồi mang ra chơi.'}</p>
      ${dieu ? `<a class="btn" href="${linkOf('choi', 'tha-dieu')}">Đem đi thả</a>` : ''}
      <a class="btn di-lang" href="${linkOf('lam', id)}/lang">Mang đi khắp làng</a>
      <a class="btn" href="${linkOf('lam', id)}/thu">Thử tài khéo tay ${pips('lam', id)}</a>
      ${id === 'dien-thoai-ong-bo' ? '<div data-phone></div>' : ''}
      <h2>Làm thật ở nhà</h2>
      <button class="btn nghe-doc" data-nghe></button>
      <p class="need" ${loiDoc(`Cần có: ${toy.need}`)}><b>${m.note}.</b> Cần có: ${toy.need}</p>
      ${MAU_IN[id] ? '<button class="btn" data-mau>Tải mẫu về in và tô</button>' : ''}
      <ol class="steps">${toy.how.map((s) => `<li ${loiDoc(s)}>${s}</li>`).join('')}</ol>
      <p class="safe" ${loiDoc(`An toàn: ${toy.safe}`)}><b>An toàn:</b> ${toy.safe}</p>
      <p class="why" ${loiDoc(`Vì sao được vậy? ${toy.why}`)}><b>Vì sao được vậy?</b> ${toy.why}</p>
      <h2>Làm cho khác bạn</h2>
      <ul class="bien">${BIEN_TAU[id].map((s) => `<li ${loiDoc(s)}>${s}</li>`).join('')}</ul>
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
  // Đọc cách làm từng câu một, đang đọc câu nào thì câu đó sáng lên; chạm vào một câu thì đọc từ câu đó
  const ds = [...root.querySelectorAll<HTMLElement>('[data-loi]')], nghe = root.querySelector<HTMLButtonElement>('[data-nghe]')!; let dang = false;
  const veNghe = () => { nghe.innerHTML = `${soundIcon(false)}${dang ? 'Ngừng đọc' : 'Đọc cách làm cho bé nghe'}`; if (!dang) ds.forEach((x) => x.classList.remove('dang-doc')); };
  const docTu = (tu: number) => { batGiong(); dang = true; veNghe(); doc(ds.slice(tu).map((x) => x.dataset.loi!), { khi: (n) => ds.forEach((x, k) => { x.classList.toggle('dang-doc', k === n + tu); if (k === n + tu) x.scrollIntoView({ block: 'center', behavior: 'smooth' }); }), xong: () => { dang = false; veNghe(); } }); };
  nghe.onclick = () => { unlockAudio(); sfx.tap(); if (dang) { thoiDoc(); dang = false; veNghe(); } else docTu(0); };
  ds.forEach((x, k) => { x.onclick = () => { if (dang) docTu(k); }; }); veNghe();
  return () => offs.forEach((f) => f());
}
