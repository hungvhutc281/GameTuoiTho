// Bảng chọn mức và bảng kết quả, dùng chung cho trò chơi, làm đồ chơi, đố sử và toán.
import type { Ctx } from '../art/figures.ts';
import { hieuThang, hieuThua } from '../am/hieu.ts';
import { DONG_VIEN, KHEN } from '../am/loi.ts';
import { sfx, unlockAudio } from '../audio.ts';
import { DANH_MUC, KHU, KY_VAT, MUC, linkOf, monOf, type Part } from '../content.ts';
import { doc } from '../giong.ts';
import { shareResult } from '../share.ts';
import { record, save, persist, wonAt } from '../store.ts';
import { paintInto } from '../ui.ts';
import { reo } from './reo.ts';

/** Phần thêm của trò dân gian trong bảng chọn: hướng dẫn, chơi thử, mấy người, kiểu chơi nào. */
export interface Bay {
  cach: () => void; thu: () => void;
  /** Mở lại phần tự tay làm đồ, như sửa con diều. */
  xuong?: { nut: string; mo: () => void };
  nguoi?: { dang: number; ds: number[]; loi: string; doi: (n: number) => void };
  canh?: { dang: number; ds: string[]; doi: (n: number) => void };
  phut?: { dang: number; ds: number[]; doi: (n: number) => void };
  soBan?: { dang: number; tu: number; den: number; loi: string; doi: (n: number) => void };
  kieu?: { ds: { ten: string; loi: string; hinh: (c: Ctx, w: number, h: number) => void }[]; dang: number; doi: (k: number) => void };
  /** Ai đang chơi, bấm vào thì sửa tên, tuổi. */
  ten: { chu: string; du: boolean; sua: () => void };
  /** Không chia mức, chỉ có một nút vào chơi. */
  motNut?: boolean;
  /** Vẽ lại sau khi đổi lựa chọn thì không trượt bảng lên nữa. */
  yen?: boolean;
}

export function levelMenu(el: HTMLElement, part: Part, id: string, goal: (level: number) => string, choose: (level: number) => void, tap?: Bay, sao = (l: number) => wonAt(part, id, l)) {
  const title = monOf(part, id)!.ten, k = tap?.kieu, ng = tap?.nguoi, ca = tap?.canh, ph = tap?.phut, sb = tap?.soBan, cuon = tap?.yen ? el.scrollTop : 0;
  /** Bảng có thêm hàng kiểu chơi thì chật: màn hình thấp chỉ hiện phần trước dấu phẩy. */
  const ngan = (s: string) => { const i = k ? s.indexOf(', ') : -1; return i < 0 ? s : `${s.slice(0, i)}<span class="them">${s.slice(i)}</span>`; };
  el.hidden = false;
  el.innerHTML = `
    <div class="panel ${tap?.yen ? 'yen' : ''} ${k ? 'co-kieu' : ''}" role="dialog" aria-label="${title}: chọn mức">
      <h3>${title}</h3>
      ${tap ? `<div class="pair ${tap.xuong ? 'ba' : ''}"><button class="btn" data-cach>Cách chơi</button><button class="btn" data-thu>Chơi thử</button>${tap.xuong ? `<button class="btn" data-xuong>${tap.xuong.nut}</button>` : ''}</div>` : ''}
      ${k ? `<div class="kieu" role="group" aria-label="Kiểu chơi">${k.ds.map((x, i) => `<button data-kieu="${i}" aria-pressed="${i === k.dang}"><canvas aria-hidden="true"></canvas><b>${x.ten}</b></button>`).join('')}</div><p class="kieu-loi">${k.ds[k.dang].loi}</p>` : ''}
      ${ca ? `<div class="may canh" role="group" aria-label="Chơi ở đâu">${ca.ds.map((x, i) => `<button data-canh="${i}" aria-pressed="${i === ca.dang}">${x}</button>`).join('')}</div>` : ''}
      ${ph ? `<div class="may phut" role="group" aria-label="Chơi mấy phút">${ph.ds.map((x) => `<button data-phut="${x}" aria-pressed="${x === ph.dang}">${x} phút</button>`).join('')}</div>` : ''}
      ${sb ? `<div class="so-ban" role="group" aria-label="Cả xóm mấy bạn"><button data-bot aria-label="Bớt một bạn" ${sb.dang <= sb.tu ? 'disabled' : ''}>−</button><b aria-live="polite">${sb.dang} bạn</b><button data-them aria-label="Thêm một bạn" ${sb.dang >= sb.den ? 'disabled' : ''}>+</button></div><p class="may-loi">${sb.loi}</p>` : ''}
      ${ng ? `<div class="may" role="group" aria-label="Mấy người chơi">${ng.ds.map((x) => `<button data-nguoi="${x}" aria-pressed="${x === ng.dang}">${x} người</button>`).join('')}</div>${ng.loi ? `<p class="may-loi">${ng.loi}</p>` : ''}` : ''}
      ${tap ? `<button class="ten-nhom" data-ten><b>${tap.ten.chu}</b>${tap.ten.du ? '<span>Sửa</span>' : ''}</button>` : ''}
      ${tap?.motNut ? '<button class="btn main" data-i="0">Vào chơi</button>'
        : `<div class="cac-muc">${MUC.map((m, i) => `<button class="btn pick muc${i}" data-i="${i}">${m}${sao(i) ? ' <i class="won" aria-label="đã thắng">★</i>' : ''}<small>${ngan(goal(i))}</small></button>`).join('')}</div>`}
    </div>`;
  const bam = (b: HTMLButtonElement | null, f: () => void, dong = true) => { if (b) b.onclick = () => { unlockAudio(); sfx.tap(); if (dong) { el.hidden = true; el.innerHTML = ''; } f(); }; };
  el.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => bam(b, () => choose(Number(b.dataset.i))));
  if (!tap) return;
  bam(el.querySelector('[data-ten]'), tap.ten.sua, false); if (tap.xuong) bam(el.querySelector('[data-xuong]'), tap.xuong.mo);
  bam(el.querySelector('[data-cach]'), tap.cach); bam(el.querySelector('[data-thu]'), tap.thu);
  el.querySelectorAll<HTMLButtonElement>('[data-nguoi]').forEach((b) => bam(b, () => ng!.doi(Number(b.dataset.nguoi)), false));
  el.querySelectorAll<HTMLButtonElement>('[data-canh]').forEach((b) => bam(b, () => ca!.doi(Number(b.dataset.canh)), false));
  el.querySelectorAll<HTMLButtonElement>('[data-phut]').forEach((b) => bam(b, () => ph!.doi(Number(b.dataset.phut)), false));
  bam(el.querySelector('[data-bot]'), () => sb!.doi(sb!.dang - 1), false); bam(el.querySelector('[data-them]'), () => sb!.doi(sb!.dang + 1), false);
  el.querySelectorAll<HTMLButtonElement>('[data-kieu]').forEach((b) => { const i = Number(b.dataset.kieu); bam(b, () => k!.doi(i), false); paintInto(b.querySelector('canvas')!, k!.ds[i].hinh); });
  el.scrollTop = cuon;
}

/** Viết hoa chữ đầu. */
const hoa = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export interface Ending {
  part: Part; id: string;
  /** 0 đến 3; lớn hơn là chế độ ngoài bốn mức, không tính thắng thua. */
  level: number;
  won: boolean;
  /** Tự xin dừng: không ghi thắng thua. */
  nghi?: { rank: string; title: string };
  value: number; unit: string; lead: string; title: string; goal: string;
  sub?: string;
  /** Lời báo ván sau được nới tay, khi thua mấy ván liền. */
  noi?: string;
  /** Kiểu chơi, để nhớ ngôi sao riêng của từng kiểu. */
  kieu?: number;
}

/** Bảng sau ván chơi thử: không ghi thắng thua, chỉ khen và mời vào chơi. */
export function showPractice(el: HTMLElement, ten: string, won: boolean, lam: { vao: () => void; lai: () => void; cach: () => void; /** Lối sang phần mang trò đi khắp làng. */ lang?: string }) {
  if (won) { sfx.close(); sfx.clap(); } else sfx.home();
  doc(won ? KHEN[3] : DONG_VIEN[1], { tre: won ? 1.7 : 1 });
  el.hidden = false;
  el.innerHTML = `
    <div class="panel ${won ? 'win' : ''}" role="dialog" aria-label="Xong ván chơi thử">
      ${won ? '<canvas class="reo" aria-hidden="true"></canvas>' : ''}
      <h3>${won ? 'Biết chơi rồi!' : 'Sắp được rồi!'}</h3>
      <p class="sub">${won ? `${ten} dễ mà vui ghê. Vào sân chơi thật nhé!` : 'Ai mới tập cũng vậy. Thử thêm ván nữa là quen tay ngay.'}</p>
      <button class="btn main" data-a>${won ? 'Vào chơi' : 'Thử lại'}</button>
      <div class="pair"><button class="btn" data-b>${won ? 'Thử nữa' : 'Vào chơi'}</button><button class="btn" data-c>Cách chơi</button></div>
      ${lam.lang ? `<a class="btn di-lang" href="${lam.lang}">Mang trò này đi khắp làng</a>` : ''}
    </div>`;
  const bam = (s: string, f: () => void) => { el.querySelector<HTMLButtonElement>(s)!.onclick = () => { unlockAudio(); sfx.tap(); f(); }; };
  bam('[data-a]', won ? lam.vao : lam.lai); bam('[data-b]', won ? lam.lai : lam.vao); bam('[data-c]', lam.cach);
  if (won) reo(el.querySelector('.reo')!);
}

/** Ghi kết quả rồi hiện bảng cuối ván. `play(level)` bắt đầu ván mới, `pick()` mở lại bảng chọn mức. */
export function showEnding(el: HTMLElement, e: Ending, bg: HTMLCanvasElement, play: (level: number) => void, pick: () => void) {
  const { part, id, level, won, nghi } = e, ranked = level < MUC.length, key = `${part}/${id}`;
  const old = save.bests[key] ?? 0;
  if (e.value > old) save.bests[key] = e.value;
  if (won && e.kieu !== undefined) save.kieu[`${key}/${e.kieu}/${level}`] = true;
  if (ranked && !nghi) record(part, id, level, won); else persist();
  if (won) hieuThang(part, level); else if (nghi) { sfx.close(); sfx.clap(); } else hieuThua(part);
  const mon = monOf(part, id)!, set = part === 'toan' || part === 'tho' ? undefined : KY_VAT.find((k) => k[part] === id);
  const next = won && level < 3, ten = save.nguoi[0]?.ten ?? 'Bạn';
  { const ds = nghi ? [KHEN[3]] : won ? (next ? KHEN : KHEN.filter((_, i) => i !== 2)) : DONG_VIEN; doc(ds[Math.floor(Math.random() * ds.length)], { tre: won ? 2.1 : 1.7 }); }
  // Món đi cùng bộ kỷ vật, hoặc món kế tiếp cùng thể loại
  const more = set
    ? (['choi', 'lam', 'chuyen'] as const).filter((p) => p !== part).map((p) => ({ link: linkOf(p, set[p]), ten: monOf(p, set[p])!.ten }))
    : [DANH_MUC[part][(DANH_MUC[part].indexOf(mon) + 1) % DANH_MUC[part].length]].map((m) => ({ link: linkOf(part, m.id), ten: m.ten }));
  if (part === 'lam') more.unshift({ link: linkOf(part, id), ten: 'Cách làm thật ở nhà' });
  el.hidden = false;
  el.innerHTML = `
    <div class="panel ${won ? 'win' : ''}" role="dialog" aria-label="Kết quả">
      ${won && ranked ? '<canvas class="reo" aria-hidden="true"></canvas>' : ''}
      <p class="rank">${nghi ? nghi.rank : ranked ? `${ten} ${won ? 'thắng' : 'chưa qua'} mức ${MUC[level]}` : 'Xong ván'}</p>
      <h2><span>${e.value}</span> ${e.unit}</h2>
      <p class="sub"><b>${nghi?.title ?? e.title}</b><br>${won || nghi || !ranked ? hoa(e.sub) : `${e.sub ? `${hoa(e.sub)}. ` : ''}Cần: ${e.goal}`}${level === 3 && part !== 'choi' && part !== 'tho' ? `<br>Ván Siêu khó sau sẽ ${won ? 'gắt hơn' : 'nới tay'} một chút.` : ''}${e.noi ? `<br>${e.noi}` : ''}</p>
      ${next ? `<button class="btn main" data-next>Lên mức ${MUC[level + 1]}</button><button class="btn" data-again>Chơi lại</button>` : '<button class="btn main" data-again>Chơi lại</button>'}
      <div class="pair"><button class="btn" data-pick>Đổi mức</button><button class="btn" data-share>Khoe</button></div>
      ${part === 'choi' || part === 'lam' ? `<a class="btn di-lang" href="${linkOf(part, id)}/lang">Mang ${part === 'lam' ? 'món này' : 'trò này'} đi khắp làng</a>` : ''}
      ${mon.cau ? `<p class="lore">${mon.cau}</p>` : ''}
      <div class="next">${more.map((m) => `<a href="${m.link}">${m.ten}</a>`).join('')}<a href="${KHU[part].link}">Về ${KHU[part].ten}</a></div>
    </div>`;
  const vui = el.querySelector<HTMLCanvasElement>('.reo'); if (vui) reo(vui);
  const on = (s: string, f: (b: HTMLButtonElement) => void) => { const b = el.querySelector<HTMLButtonElement>(s); if (b) b.onclick = () => f(b); };
  on('[data-next]', () => { sfx.tap(); play(level + 1); });
  on('[data-again]', () => { sfx.tap(); play(level); });
  on('[data-pick]', () => { sfx.tap(); pick(); });
  on('[data-share]', (b) => void shareResult(b, bg, { lead: e.lead, value: e.value, unit: e.unit, rank: ranked ? `${nghi?.title ?? e.title}, mức ${MUC[level]}` : e.title }, linkOf(part, id)));
}
