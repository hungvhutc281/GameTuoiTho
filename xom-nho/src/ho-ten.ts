// Tên và tuổi của người chơi. Vào app lần đầu thì hỏi nhân vật chính; trò nào chọn từ hai người thì hỏi tiếp các bạn cùng chơi.
// Tên, tuổi nhân vật chính được gửi tới sổ khách, xem so-khach.ts. Tên các bạn chơi cùng chỉ nằm trên máy này.
import { HOI_TEN } from './am/loi.ts';
import { kid } from './art/figures.ts';
import { sfx, unlockAudio } from './audio.ts';
import { NGUOI } from './engine/nguoi.ts';
import { doc } from './giong.ts';
import { ghiKhach } from './so-khach.ts';
import { persist, save, type HoTen } from './store.ts';
import { paintInto } from './ui.ts';

/** Tên dài hơn thì tràn ô điểm trên điện thoại nhỏ. */
const DAI = 12;
/** Quá bốn người thì cho bỏ trống, ai bỏ trống mang tên có sẵn trong xóm. */
const PHAI_DU = 4;
/** Mấy người đầu đã hỏi tên trong lần mở này. Lần mở sau hỏi lại, điền sẵn tên cũ, vì có khi đã đổi bạn chơi. */
let daHoi = 1;

/** Chỉ giữ chữ, số, dấu cách và gạch nối: tên được ghép thẳng vào HTML ở nhiều bảng. Chữ đầu mỗi tiếng viết hoa. */
export const sachTen = (s: string) => [...s.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, DAI).join('').trim().replace(/(^|[ -])(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase());
/** Khách nhập tên từ hồi tên chỉ lưu trên máy thì hỏi lại một lần, tên cũ điền sẵn, để họ đọc dòng ghi mới rồi mới gửi. */
export const coTen = () => !!save.nguoi[0] && !!save.daBao;
export const chuaDuTen = (n: number) => n > daHoi;
const tenTuoi = (p: HoTen) => `${p.ten}, ${p.tuoi} tuổi`;
/** "Minh, 7 tuổi" của nhân vật chính. */
export const tenChinh = () => (save.nguoi[0] ? tenTuoi(save.nguoi[0]) : 'Nhập tên của bạn');
/** Dòng ghi ai đang chơi trong bảng chọn mức. */
export function tenNhom(n: number) {
  if (n < 2) return tenChinh();
  if (chuaDuTen(n)) return `Nhập tên ${n} bạn`;
  const ds = Array.from({ length: n }, (_, i) => { const p = save.nguoi[i]; return p && n < 3 ? tenTuoi(p) : p?.ten ?? NGUOI[i].ten; });
  return ds.length > PHAI_DU ? `${ds.slice(0, 3).join(', ')} và ${n - 3} bạn nữa` : ds.join(n < 3 ? ' và ' : ', ');
}

/** Hỏi thêm những bạn chưa có tên để đủ `n` người. Trả về false khi bấm Thôi. */
export const hoiNhom = (n: number) => (chuaDuTen(n) ? hoiTen(daHoi, n) : Promise.resolve(true));

/** Bảng nhập tên, tuổi cho người thứ `tu` tới trước `den` (đếm từ 0). `vao` là màn đầu tiên của app: phủ kín màn hình, nhập xong mới vào được. */
export function hoiTen(tu: number, den: number, vao = false): Promise<boolean> {
  const so = Array.from({ length: den - tu }, (_, k) => tu + k), nhe = den > PHAI_DU, mot = so.length === 1;
  const d = document.createElement('dialog'); d.className = `hoi-ten ${vao ? 'vao' : ''}`; d.setAttribute('aria-labelledby', 'hoi-ten-tua');
  const goi = (i: number) => (i ? `Người thứ ${i + 1}` : 'Nhân vật chính');
  d.innerHTML = `<form class="panel" novalidate>
    ${vao ? '<img class="logo" src="./img/logo.webp" alt="" width="560" height="560">' : ''}
    <h3 id="hoi-ten-tua">${vao ? 'Bạn tên gì?' : tu ? (mot ? 'Bạn chơi cùng tên gì?' : 'Các bạn chơi cùng tên gì?') : mot ? 'Đổi tên' : 'Sửa tên'}</h3>
    ${vao ? '<p class="sub">Bạn sẽ là nhân vật chính trong mọi trò chơi.</p>' : nhe ? '<p class="sub">Bạn nào để trống thì mang tên có sẵn trong xóm.</p>' : ''}
    ${so.map((i) => { const p = save.nguoi[i]; return `<fieldset data-i="${i}" style="--m:${NGUOI[i].mau}">${mot && !tu ? `<legend class="sr">${goi(i)}</legend>` : `<legend>${goi(i)}</legend>`}<canvas aria-hidden="true"></canvas>
      <label class="o-ten"><span>Tên</span><input name="ten" type="text" maxlength="${DAI}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${p?.ten ?? ''}" ${mot && !tu ? '' : `placeholder="${nhe && i ? NGUOI[i].may : 'Tên'}"`}></label>
      <label class="o-tuoi"><span>Tuổi</span><input name="tuoi" type="text" inputmode="numeric" maxlength="2" autocomplete="off" enterkeyhint="${i === den - 1 ? 'done' : 'next'}" value="${p?.tuoi ?? ''}" ${mot && !tu ? '' : 'placeholder="Tuổi"'}></label></fieldset>`; }).join('')}
    <p class="loi-nhap" role="alert"></p>
    <button class="btn main ${vao ? 'big' : ''}" type="submit">${vao ? 'Bắt đầu chơi' : 'Xong'}</button>
    ${vao ? '' : '<button class="btn" type="button" data-thoi>Thôi</button>'}
    <p class="ghi">${tu ? 'Tên và tuổi chỉ lưu trên máy này.' : `Tên, tuổi${mot ? '' : ' của nhân vật chính'} và món đã mở được gửi cho người làm Xóm Nhỏ để biết ai ghé chơi. Dùng tên gọi ở nhà cũng được.`}</p></form>`;
  document.body.append(d);
  const hang = [...d.querySelectorAll('fieldset')], loi = d.querySelector('.loi-nhap')!, oTen = (f: Element) => f.querySelector<HTMLInputElement>('[name=ten]')!, oTuoi = (f: Element) => f.querySelector<HTMLInputElement>('[name=tuoi]')!;
  const offs = hang.map((f) => paintInto(f.querySelector('canvas')!, (c, w, h) => { c.clearRect(0, 0, w, h); kid(c, w / 2, h * 1.62, h * 1.6, NGUOI[+f.dataset.i!].look, { view: 'front', stride: 0, running: false, arm: 0.2, mood: 'cuoi' }); }));
  const bao = (o: HTMLInputElement, chu: string) => { sfx.wrong(); loi.textContent = chu; o.setAttribute('aria-invalid', 'true'); o.focus(); };

  const nhan = () => {
    loi.textContent = ''; for (const o of d.querySelectorAll('[aria-invalid]')) o.removeAttribute('aria-invalid');
    const moi: (HoTen | null)[] = [], cu = save.nguoi.slice(0, Math.max(den, daHoi)).filter((_, i) => i < tu || i >= den);
    for (const f of hang) {
      const i = +f.dataset.i!, ten = sachTen(oTen(f).value), tuoi = Number(oTuoi(f).value), ai = mot ? '' : ` cho ${goi(i).toLowerCase()}`;
      if (nhe && i && !ten && !oTuoi(f).value.trim()) { moi.push(null); continue; }
      if (!ten) return bao(oTen(f), `Nhập tên${ai} trước nhé.`);
      if ([...cu, ...moi].some((p) => p?.ten.toLowerCase() === ten.toLowerCase())) return bao(oTen(f), `Đã có bạn tên ${ten} rồi, thêm một chữ cho khỏi lẫn nhé.`);
      if (!Number.isInteger(tuoi) || tuoi < 1) return bao(oTuoi(f), `Nhập tuổi${mot ? '' : ` của ${ten}`} bằng số nhé.`);
      moi.push({ ten, tuoi });
    }
    while (save.nguoi.length < tu) save.nguoi.push(null);
    save.nguoi.splice(tu, moi.length, ...moi); if (!tu) save.daBao = true; persist(); if (!tu) ghiKhach(); daHoi = Math.max(daHoi, den);
    return true;
  };

  return new Promise((tra) => {
    let xong = false;
    const dong = () => d.close();
    d.querySelector('form')!.onsubmit = (e) => { e.preventDefault(); unlockAudio(); if (nhan() === true) { xong = true; sfx.tap(); dong(); } };
    d.querySelector<HTMLButtonElement>('[data-thoi]')?.addEventListener('click', () => { sfx.tap(); dong(); });
    for (const f of hang) oTuoi(f).oninput = () => { const o = oTuoi(f), s = o.value.replace(/\D/g, ''); if (s !== o.value) o.value = s; };
    // Phím Enter ở ô nào thì sang ô kế, ô cuối mới gửi
    const o = hang.flatMap((f) => [oTen(f), oTuoi(f)]);
    d.onkeydown = (e) => { e.stopPropagation(); const i = o.indexOf(e.target as HTMLInputElement); if (e.key === 'Enter' && !e.isComposing && i >= 0 && i < o.length - 1) { e.preventDefault(); o[i + 1].focus(); } };
    d.onkeyup = (e) => e.stopPropagation();
    if (!vao) addEventListener('hashchange', dong);
    d.onclose = () => {
      if (vao && !xong) { d.showModal(); return; } // phím Esc hay nút quay lại của máy
      removeEventListener('hashchange', dong); offs.forEach((f) => f()); d.remove(); tra(xong);
    };
    d.showModal();
    if (tu) doc(HOI_TEN, { tre: 0.1 });
  });
}
