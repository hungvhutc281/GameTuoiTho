// Bàn làm của món Diều sáo Việt Nam: mở xưởng diều dùng chung với trò Thả diều (games/xuong-dieu.ts) thành một trang riêng.
import { saoDieu } from '../am/sao-dieu.ts';
import { napNguoi } from '../art/nguoi-that.ts';
import { veDieuPhang, type MauDieu } from '../art/dieu-ve.ts';
import { linkOf } from '../content.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { vaoThang } from '../engine/shell.ts';
import { moXuong } from '../games/xuong-dieu.ts';
import { backIcon, nutTieng } from '../ui.ts';
import { cat } from './tu.ts';

/** Chụp con diều vừa làm, cất lên kệ "Tủ đồ của bé". */
const catTu = (d: MauDieu) => { const e = document.createElement('canvas'), z = 440; e.width = e.height = z; const c = e.getContext('2d')!; c.fillStyle = '#bfe3f0'; c.fillRect(0, 0, z, z); veDieuPhang(c, z / 2, z * 0.52, z * 0.46, 0, d); cat('dieu-sao', e.toDataURL('image/webp', 0.85)); };

export function banDieu(root: HTMLElement) {
  void napNguoi(); // có người thật thì diều cũng hiện thành khối 3D
  root.innerHTML = `<main class="stage choosing"><div class="hud"><a class="round" href="${linkOf('lam', 'dieu-sao')}" aria-label="Quay lại">${backIcon}</a>${nutTieng()}</div><div class="over" data-xuong></div></main>`;
  const sao = saoDieu(() => {});
  moXuong(root.querySelector<HTMLElement>('[data-xuong]')!, { luot: 0, ten: NGUOI[0].ten, canh: 0, chonNoi: true, sao, khiLuu: catTu, loiKhac: { ten: 'Đi khắp làng', di: () => { location.hash = `${linkOf('lam', 'dieu-sao')}/lang`; } } },
    (canh) => { vaoThang('tha-dieu', canh); location.hash = linkOf('choi', 'tha-dieu'); });
  return () => sao.tat();
}
