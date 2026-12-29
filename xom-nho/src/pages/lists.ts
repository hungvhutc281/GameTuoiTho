import { BANNER } from '../art/banners.ts';
import { ICON, KEEP, toyIcon } from '../art/icons.ts';
import { napTinh } from '../art/nguoi-that.ts';
import { napVat } from '../art/vat-that.ts';
import { tinBox } from '../art/scenery.ts';
import { CHUYEN, DANH_MUC, DO, KHU, KY_VAT, MUC, NHOM_TOAN, linkOf, monOf, type Mon, type Part } from '../content.ts';
import { tuDo } from '../crafts/tu.ts';
import { hasKeep, save, tally, wonAny } from '../store.ts';
import { backIcon, nutTieng, paintInto, pips, topbar } from '../ui.ts';

/** Các chặng của dòng lịch sử, `den` là năm cuối của chặng. */
const CHANG: [ten: string, den: number][] = [['Thuở dựng nước', 0], ['Nghìn năm giành lại nước', 937], ['Dựng nước Đại Việt', 1400], ['Từ nhà Lê tới nhà Nguyễn', 1857], ['Những ngày đầu chống Pháp', 1900], ['Tìm đường cứu nước', 1929.99], ['Tới mùa thu độc lập', 1945.7], ['Chín năm kháng chiến', 1954.99], ['Bắc Nam một lòng', 1975.99], ['Dựng lại quê hương', 1999.99], ['Đất nước hôm nay', 9999]];

const card = (part: Part, m: Mon) => `<li><a class="mon" href="${linkOf(part, m.id)}"><canvas data-icon="${m.id}" aria-hidden="true"></canvas><b>${m.ten}</b><small>${m.note}</small>${pips(part, m.id)}</a></li>`;

const hang = (m: Mon) => `<li><a class="row" href="${linkOf('chuyen', m.id)}"><img src="./img/chuyen/${m.id}.webp" alt="" width="96" height="66" loading="lazy" decoding="async"><span><b>${m.ten}</b><small>${m.note}</small>${pips('chuyen', m.id)}</span></a></li>`;
/** Chuyện ngày Tết là chuyện dân gian, không có năm nên đứng riêng, không nằm trên dòng lịch sử. */
const chuyenTet = () => `<h2 data-chang>Chuyện ngày Tết</h2><ol class="timeline">${CHUYEN.filter((m) => m.tet).map(hang).join('')}</ol>`;
const moMon = (part: Part, ds: Mon[]) => `<ul class="mons">${ds.map((m) => card(part, m)).join('')}</ul>`;
/** Món được yêu thích nhất đứng riêng trên cùng. */
const DAU = 'dieu-sao', dauMuc = () => { const m = monOf('lam', DAU)!; return `<a class="mon mon-dau" href="${linkOf('lam', DAU)}"><canvas data-icon="${DAU}" aria-hidden="true"></canvas><span><b>${m.ten}</b><small>${m.note}</small>${pips('lam', DAU)}</span></a>`; };
const doTet = () => `<h2>Làm đồ ngày Tết</h2>${moMon('lam', DO.filter((m) => m.tet))}<h2>Đồ chơi quanh năm</h2>${moMon('lam', DO.filter((m) => !m.tet && m.id !== DAU))}`;
const toan = () => NHOM_TOAN.map(([ten, ds]) => `<h2>${ten}</h2>${moMon('toan', ds.map((id) => monOf('toan', id)!))}`).join('');

/** Hàng nút nhảy thẳng tới từng chặng, vì danh sách rất dài. */
const nhayChang = () => `<nav class="nhay" aria-label="Nhảy tới từng thời">${['Chuyện ngày Tết', ...CHANG.map(([ten]) => ten)].map((ten) => `<button type="button" data-nhay>${ten}</button>`).join('')}</nav>`;

function timeline() {
  let from = -9999;
  return CHANG.map(([ten, den]) => {
    const list = CHUYEN.filter((m) => !m.tet && m.nam > from && m.nam <= den); from = den;
    return `<h2 data-chang>${ten}</h2><ol class="timeline">${list.map(hang).join('')}</ol>`;
  }).join('');
}

/** Kệ trưng bày những món bé đã tự làm trên máy này. */
const ke = () => { const ds = tuDo(); return ds.length ? `<h2>Tủ đồ của bé</h2><ul class="ke-do">${ds.map((d) => `<li><a href="${linkOf('lam', d.id)}/ban"><img src="${d.anh}" alt="${monOf('lam', d.id)?.ten ?? ''} bé làm" width="110" height="110"></a></li>`).join('')}</ul>` : ''; };

export function list(root: HTMLElement, part: Part) {
  void napTinh('bia'); void napVat(); if (part === 'choi' || part === 'toan') void napTinh('bieu-tuong');
  const k = KHU[part];
  root.innerHTML = `
    <main class="page">
      <header class="banner"><canvas data-banner aria-hidden="true"></canvas><a class="round" href="#/" aria-label="Về xóm">${backIcon}</a><div><h1>${k.loai}</h1><p>${k.ten}</p></div>${nutTieng()}</header>
      ${part === 'chuyen' ? nhayChang() + chuyenTet() + timeline() : part === 'lam' ? dauMuc() + ke() + doTet() : part === 'toan' ? toan() : moMon(part, DANH_MUC[part])}
    </main>`;
  const offs = [paintInto(root.querySelector('[data-banner]')!, BANNER[part])];
  root.querySelectorAll<HTMLCanvasElement>('[data-icon]').forEach((el) => offs.push(paintInto(el, part === 'lam' ? toyIcon(el.dataset.icon!) : ICON[el.dataset.icon!])));
  const chang = root.querySelectorAll<HTMLElement>('[data-chang]');
  root.querySelectorAll<HTMLElement>('[data-nhay]').forEach((nut, i) => nut.addEventListener('click', () => chang[i]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })));
  return () => offs.forEach((f) => f());
}

export function box(root: HTMLElement) {
  const got = KY_VAT.filter(hasKeep).length, real = DO.filter((d) => save.madeForReal[d.id]);
  const rows = MUC.map((m, i) => ({ m, i, ...tally(i) }));
  root.innerHTML = `
    <main class="page">
      ${topbar('Hộp thiếc của ông')}
      <canvas class="tin" aria-hidden="true"></canvas>
      <p class="lead">Mỗi kỷ vật cần thắng một trò chơi, một món đồ chơi và một chuyện, mức nào cũng được. ${got ? `Bạn đang có ${got}/${KY_VAT.length}.` : ''}</p>
      <ul class="keeps">
        ${KY_VAT.map((k, i) => `<li class="${hasKeep(k) ? 'got' : ''}"><canvas data-keep="${i}" aria-hidden="true"></canvas><b>${k.ten}</b>
          ${(['choi', 'lam', 'chuyen'] as const).map((p) => `<a href="${linkOf(p, k[p])}" class="${wonAny(p, k[p]) ? 'ok' : ''}">${monOf(p, k[p])!.ten}${wonAny(p, k[p]) ? '<span class="sr">, đã thắng</span>' : ''}</a>`).join('')}</li>`).join('')}
      </ul>
      <h2>Sổ ghi điểm</h2>
      <table class="book"><thead><tr><th>Mức</th><th>Đã chơi</th><th>Thắng</th><th>Tỷ lệ</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><th><span class="muc${r.i}">${r.m}</span></th><td>${r.tries}</td><td>${r.wins}</td><td>${r.tries ? `${Math.round((r.wins / r.tries) * 100)}%` : '…'}</td></tr>`).join('')}</tbody></table>
      <p class="note">Mức Siêu khó được canh để khoảng 100 ván mới thắng 15 ván. Thắng được là giỏi thật đó!</p>
      ${real.length ? `<p class="stamp">Đã làm thật: ${real.map((d) => d.ten.toLowerCase()).join(', ')}!</p>` : ''}
    </main>`;
  const offs = [paintInto(root.querySelector('.tin')!, (c, w, h) => { c.clearRect(0, 0, w, h); const s = Math.min(w * 0.6, h * 0.92); tinBox(c, w / 2, h - s * 0.13 - 4, s, true); })];
  root.querySelectorAll<HTMLCanvasElement>('[data-keep]').forEach((el) => offs.push(paintInto(el, KEEP[Number(el.dataset.keep)])));
  return () => offs.forEach((f) => f());
}
