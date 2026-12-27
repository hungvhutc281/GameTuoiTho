import { BANNER, congLang } from '../art/banners.ts';
import { heoDat } from '../art/heo-dat.ts';
import { tinBox } from '../art/scenery.ts';
import { DANH_MUC, KHU, KY_VAT, PARTS } from '../content.ts';
import { nutMan } from '../man-hinh.ts';
import { hasKeep, wonAny } from '../store.ts';
import { nutTieng, paintInto } from '../ui.ts';
import { moUngHo, theUngHo } from '../ung-ho.ts';

export function home(root: HTMLElement) {
  const got = KY_VAT.filter(hasKeep).length;
  root.innerHTML = `
    <main class="page home">
      <header class="gate"><canvas data-gate aria-hidden="true"></canvas><div><h1>Xóm Nhỏ</h1><p>Chơi trò xưa, nghe chuyện nước mình</p></div>${nutMan()}${nutTieng()}</header>
      <nav class="khus" aria-label="Các góc trong xóm">
        ${PARTS.map((p) => {
          const all = DANH_MUC[p], won = all.filter((m) => wonAny(p, m.id)).length, word = p === 'chuyen' ? 'chuyện' : p === 'lam' ? 'món' : p === 'toan' ? 'bài' : 'trò';
          return `<a class="khu" href="${KHU[p].link}"><canvas data-khu="${p}" aria-hidden="true"></canvas><b>${KHU[p].loai}</b><small>${won ? `Đã thắng ${won}/${all.length} ${word}` : `${KHU[p].ten}, ${all.length} ${word}`}</small></a>`;
        }).join('')}
        ${theUngHo()}
      </nav>
      <a class="tinrow" href="#/hop"><canvas data-tin aria-hidden="true"></canvas><span><b>Hộp thiếc của ông</b><small>${got ? `Đã có ${got}/${KY_VAT.length} kỷ vật` : 'Mười kỷ vật đang chờ bạn'}</small></span></a>
    </main>`;
  root.querySelector<HTMLButtonElement>('[data-ung-ho]')!.onclick = moUngHo;
  const offs = [
    paintInto(root.querySelector('[data-gate]')!, congLang),
    paintInto(root.querySelector('[data-tin]')!, (c, w, h) => { c.clearRect(0, 0, w, h); tinBox(c, w / 2, h * 0.86, w * 0.9); }),
    paintInto(root.querySelector('[data-heo]')!, heoDat),
    ...PARTS.map((p) => paintInto(root.querySelector(`[data-khu="${p}"]`)!, BANNER[p])),
  ];
  return () => offs.forEach((f) => f());
}
