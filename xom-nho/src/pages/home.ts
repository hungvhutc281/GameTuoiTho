import { BANNER } from '../art/banners.ts';
import { BI, kid } from '../art/figures.ts';
import { heoDat } from '../art/heo-dat.ts';
import { napTinh } from '../art/nguoi-that.ts';
import { napVat } from '../art/vat-that.ts';
import { tinBox } from '../art/scenery.ts';
import { sfx } from '../audio.ts';
import { DANH_MUC, KHU, KY_VAT, PARTS } from '../content.ts';
import { hoiTen, tenChinh } from '../ho-ten.ts';
import { nutMan } from '../man-hinh.ts';
import { hasKeep, wonAny } from '../store.ts';
import { nutTieng, paintInto } from '../ui.ts';
import { moUngHo, theUngHo } from '../ung-ho.ts';

export function home(root: HTMLElement) {
  void napTinh('bia'); void napVat();
  const got = KY_VAT.filter(hasKeep).length;
  root.innerHTML = `
    <main class="page home">
      <header class="gate"><picture><source media="(min-width: 640px)" srcset="./img/cong-lang-rong.webp" width="2493" height="722"><img src="./img/cong-lang.webp" width="1093" height="722" alt="Cổng đình làng, mái ngói đỏ, sân gạch"></picture><div><h1>Xóm Nhỏ</h1><p>Chơi trò xưa, nghe chuyện nước mình</p></div>${nutMan()}${nutTieng()}</header>
      <nav class="khus" aria-label="Các góc trong xóm">
        ${PARTS.map((p) => {
          const all = DANH_MUC[p], won = all.filter((m) => wonAny(p, m.id)).length, word = p === 'chuyen' ? 'chuyện' : p === 'lam' ? 'món' : p === 'toan' ? 'bài' : 'trò';
          return `<a class="khu" href="${KHU[p].link}"><canvas data-khu="${p}" aria-hidden="true"></canvas><b>${KHU[p].loai}</b><small>${won ? `Đã thắng ${won}/${all.length} ${word}` : `${KHU[p].ten}, ${all.length} ${word}`}</small></a>`;
        }).join('')}
        ${theUngHo()}
      </nav>
      <div class="hai-hang"><button class="tinrow" data-chinh aria-haspopup="dialog"><canvas data-minh aria-hidden="true"></canvas><span><b>${tenChinh()}</b><small>Nhân vật chính, chạm để đổi tên</small></span></button>
      <a class="tinrow" href="#/hop"><canvas data-tin aria-hidden="true"></canvas><span><b>Hộp thiếc của ông</b><small>${got ? `Đã có ${got}/${KY_VAT.length} kỷ vật` : 'Mười kỷ vật đang chờ bạn'}</small></span></a></div>
    </main>`;
  root.querySelector<HTMLButtonElement>('[data-ung-ho]')!.onclick = moUngHo;
  const chinh = root.querySelector<HTMLButtonElement>('[data-chinh]')!;
  chinh.onclick = () => { sfx.tap(); void hoiTen(0, 1).then(() => { chinh.querySelector('b')!.textContent = tenChinh(); }); };
  const offs = [
    paintInto(root.querySelector('[data-minh]')!, (c, w, h) => { c.clearRect(0, 0, w, h); kid(c, w / 2, h * 1.5, h * 1.5, BI, { view: 'front', stride: 0, running: false, arm: 0.2, mood: 'cuoi' }); }),
    paintInto(root.querySelector('[data-tin]')!, (c, w, h) => { c.clearRect(0, 0, w, h); tinBox(c, w / 2, h * 0.86, w * 0.9); }),
    paintInto(root.querySelector('[data-heo]')!, heoDat),
    ...PARTS.map((p) => paintInto(root.querySelector(`[data-khu="${p}"]`)!, BANNER[p])),
  ];
  return () => offs.forEach((f) => f());
}
