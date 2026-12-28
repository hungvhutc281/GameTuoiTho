// Chơi nhiều người trên một máy: các vai, bảng chuyền máy và bục xếp hạng.
import { hieuThang } from '../am/hieu.ts';
import { KHEN, LUOT, LUOT_CHUNG } from '../am/loi.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { BI, FRIENDS, HOA, INK, TEO, kid, type KidLook } from '../art/figures.ts';
import { KHU, linkOf, monOf, type Part } from '../content.ts';
import { coGiong, doc } from '../giong.ts';
import { shareResult } from '../share.ts';
import { save } from '../store.ts';
import { paintInto } from '../ui.ts';
import { reo } from './reo.ts';

interface Vai { ten: string; look: KidLook; mau: string; nu?: boolean }
/** `ten` là tên người thật đang chơi, tự nhập; `may` là tên có sẵn trong xóm, dành cho bạn do máy đóng. */
export interface NguoiChoi { readonly ten: string; readonly may: string; look: KidLook; mau: string; nu?: boolean }
/** Mười lăm bạn trong xóm. Màu áo, màu bi và màu ô điểm giống nhau cho dễ nhận. Trò thường chỉ dùng bốn bạn đầu. */
const XOM: Vai[] = [
  { ten: 'Tôm', look: BI, mau: '#1f8f8a' }, { ten: 'Hoa', look: HOA, mau: '#e0567a', nu: true },
  { ten: 'Tèo', look: TEO, mau: '#2f57a4' }, { ten: 'Na', look: FRIENDS[2], mau: '#c98612', nu: true },
  ...([['Tí', '#5d9a3c', '#6b4a32', '#e3ae7e'], ['Mít', '#7a5bb5', '#e9e2d0', '#d9a273', true], ['Sóc', '#b5532a', '#2f4a63', '#c98a58'], ['Bưởi', '#3f9fc4', '#d9698a', '#f0c092', true], ['Ngô', '#d9b22c', '#5a4632', '#dba574'], ['Mận', '#8a2f56', '#3b3f63', '#e9b486', true],
    ['Nghé', '#4b5a6b', '#c9803a', '#c98a58'], ['Cốm', '#8fbf4d', '#fdf6e0', '#f0c092', true], ['Cún', '#c4452f', '#33506b', '#e3ae7e'], ['Sen', '#f09ab0', '#4d7a4a', '#e9b486', true], ['Bờm', '#2c3352', '#d9b061', '#d9a273']] as [string, string, string, string, boolean?][])
    .map(([ten, shirt, shorts, skin, nu]): Vai => ({ ten, mau: shirt, nu, look: { shirt, shorts, skin, bow: nu } })),
];
/** Ván này có mấy người thật. Từ người đó trở đi là máy đóng nên giữ tên trong xóm. */
let that = 1;
export const coMat = (n: number) => { that = n; };
export const NGUOI: NguoiChoi[] = XOM.map((p, i) => ({
  look: p.look, mau: p.mau, nu: p.nu,
  get may() { return save.nguoi.slice(0, that).some((q) => q?.ten.toLowerCase() === p.ten.toLowerCase()) ? `${p.ten} Nhí` : p.ten; }, // trùng tên người thật thì đổi, kẻo bảng điểm có hai bạn cùng tên
  get ten() { return (i < that && save.nguoi[i]?.ten) || this.may; },
}));

const bam = (el: HTMLElement, s: string, f: (b: HTMLButtonElement) => void) => { const b = el.querySelector<HTMLButtonElement>(s); if (b) b.onclick = () => { unlockAudio(); f(b); }; };

const min4 = (x: number) => Math.min(4, x);
/** Thứ hạng, bằng điểm thì đồng hạng. */
export const hang = (diem: number[]) => diem.map((d) => 1 + diem.filter((x) => x > d).length);

/** Trước mỗi lượt: đưa máy cho ai, và người trước được bao nhiêu. */
export function moiLuot(el: HTMLElement, o: { mon: string; n: number; luot: number; diem: number[]; don: string; luat: string }, choi: () => void, doi: () => void, xuong?: { nut: string; mo: () => void }) {
  const v = NGUOI[o.luot], tuoi = save.nguoi[o.luot]?.tuoi, cau = LUOT(v.ten, !o.luot);
  el.hidden = false;
  el.innerHTML = `
    <div class="panel luot-moi" role="dialog" aria-label="Đến lượt ${v.ten}" style="--m:${v.mau}">
      <p class="rank">${o.mon}, lượt ${o.luot + 1} trên ${o.n}${tuoi ? `<br>${v.ten}, ${tuoi} tuổi` : ''}</p>
      <canvas class="vai" aria-hidden="true"></canvas>
      <h3>${o.luot ? `Đưa máy cho ${v.ten}` : `${v.ten} chơi trước`}</h3>
      ${o.luot ? `<ul class="so">${o.diem.map((d, i) => `<li style="--m:${NGUOI[i].mau}"><b>${NGUOI[i].ten}</b><span>${d} ${o.don}</span></li>`).join('')}</ul>` : `<p class="sub">${o.luat}</p>`}
      <button class="btn main" data-a>${v.ten} sẵn sàng</button>
      ${xuong ? `<button class="btn" data-c>${xuong.nut}</button>` : ''}${o.luot ? '' : '<button class="btn" data-b>Đổi số người</button>'}
    </div>`;
  paintInto(el.querySelector('.vai')!, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    NGUOI.slice(0, o.n).forEach((p, i) => { const ta = i === o.luot, x = w * ((i + 0.5) / o.n); c.globalAlpha = ta ? 1 : 0.45; if (ta) { c.fillStyle = p.mau; c.beginPath(); c.ellipse(x, h * 0.95, h * 0.33, h * 0.045, 0, 0, Math.PI * 2); c.fill(); } kid(c, x, h * 0.95, h * (ta ? 0.86 : 0.62), p.look, { view: 'front', stride: 0, running: false, arm: ta ? 0.9 : 0.1, mood: ta ? 'cuoi' : 'vui' }); });
    c.globalAlpha = 1;
  });
  doc(coGiong(cau) ? cau : LUOT_CHUNG[o.luot ? 1 : 0], { tre: 0.25 });
  bam(el, '[data-a]', () => { sfx.close(); choi(); }); bam(el, '[data-b]', () => { sfx.tap(); doi(); }); if (xuong) bam(el, '[data-c]', () => { sfx.tap(); xuong.mo(); });
}

/** Phần thêm của trò có luật xếp hạng riêng: lời đề, chữ ở từng dòng, lời dặn ván sau. */
export interface ThemXep { tua?: string; chu?: string[]; loi?: string }

/** Cuối cuộc thi: bục nhất nhì ba, bảng điểm, khoe. */
export function bangXep(el: HTMLElement, o: { part: Part; id: string; diem: number[]; don: string; muc: string } & ThemXep, bg: HTMLCanvasElement, lai: () => void, doi: () => void) {
  const h = hang(o.diem), thu = o.diem.map((_, i) => i).sort((a, b) => o.diem[b] - o.diem[a]), nhat = thu.filter((i) => h[i] === 1), mon = monOf(o.part, o.id)!;
  const hoa = nhat.length === o.diem.length && !o.tua, dongNguoi = o.diem.length > 4, buc = dongNguoi ? thu.slice(0, 3) : thu, ten = nhat.map((i) => NGUOI[i].ten).join(' và ');
  hieuThang(o.part, 1); doc(KHEN[1], { tre: 2.1 });
  el.hidden = false;
  el.innerHTML = `
    <div class="panel win xep" role="dialog" aria-label="Xếp hạng">
      <p class="rank">${mon.ten}, ${o.diem.length} người${o.muc ? `, ${o.muc}` : ''}</p>
      <h3>${o.tua ?? (hoa ? 'Hòa cả làng!' : nhat.length > 1 ? `${ten} đồng hạng nhất!` : `${ten} thắng!`)}</h3>
      <div class="khung-buc"><canvas class="buc" aria-hidden="true"></canvas><canvas class="giay" aria-hidden="true"></canvas></div>
      ${o.loi ? `<p class="sub">${o.loi}</p>` : ''}
      <ol class="so ${dongNguoi ? 'dong' : ''}">${thu.map((i) => `<li style="--m:${NGUOI[i].mau}"><i>${h[i]}</i><b>${NGUOI[i].ten}</b><span>${o.chu?.[i] ?? `${o.diem[i]} ${o.don}`}</span></li>`).join('')}</ol>
      <button class="btn main" data-a>Đấu lại</button>
      <div class="pair"><button class="btn" data-b>Chọn lại</button><button class="btn" data-c>Khoe</button></div>
      ${o.part === 'choi' ? `<a class="btn di-lang" href="#/choi/${o.id}/lang">Mang trò này đi khắp làng</a>` : ''}
      <div class="next"><a href="${KHU[o.part].link}">Về ${KHU[o.part].ten}</a></div>
    </div>`;
  reo(el.querySelector('.giay')!, false);
  paintInto(el.querySelector('.buc')!, (c, w, H) => {
    c.clearRect(0, 0, w, H);
    const n = buc.length, cot = w / Math.max(3, n), cho = n === 2 ? [0, 1] : n === 3 ? [1, 0, 2] : [1, 0, 2, 3]; // nhất đứng giữa
    buc.forEach((i, k) => {
      const x = (cho[k] + 0.5) * cot + (w - cot * n) / 2, cao = H * [0, 0.36, 0.25, 0.16, 0.08][min4(h[i])], y = H - 2 - cao;
      c.fillStyle = ['', '#ffd23f', '#dfe5e4', '#e2a06a', '#f3dfb4'][min4(h[i])]; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.roundRect(x - cot * 0.44, y, cot * 0.88, cao, [7, 7, 0, 0]); c.fill(); c.stroke();
      if (cao > 14) { c.fillStyle = INK; c.font = `400 ${Math.min(cao * 0.66, 24)}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(h[i]), x, y + cao / 2 + 1); }
      kid(c, x, y + 2, H * 0.58, NGUOI[i].look, { view: 'front', stride: 0, running: false, arm: h[i] === 1 ? 1 : 0.2, mood: h[i] === 1 ? 'cuoi' : 'vui' });
    });
  });
  bam(el, '[data-a]', () => { sfx.tap(); lai(); }); bam(el, '[data-b]', () => { sfx.tap(); doi(); });
  bam(el, '[data-c]', (b) => void shareResult(b, bg, { lead: `${mon.ten} ${o.diem.length} người, ${hoa ? 'cả nhóm hòa' : `${ten} nhất với`}`, value: Math.max(...o.diem), unit: o.don, rank: thu.slice(0, 5).map((i) => `${NGUOI[i].ten} ${o.diem[i]}`).join(', ') }, linkOf(o.part, o.id)));
}
