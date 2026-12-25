// Bảng chọn mức và bảng kết quả, dùng chung cho trò chơi, làm đồ chơi, đố sử và toán.
import { sfx, unlockAudio } from '../audio.ts';
import { DANH_MUC, KHU, KY_VAT, MUC, linkOf, monOf, type Part } from '../content.ts';
import { shareResult } from '../share.ts';
import { record, save, persist, wonAt } from '../store.ts';

export interface Choice { label: string; note: string }

export function levelMenu(el: HTMLElement, part: Part, id: string, goal: (level: number) => string, choose: (level: number) => void, extra: Choice[] = []) {
  const title = monOf(part, id)!.ten;
  el.hidden = false;
  el.innerHTML = `
    <div class="panel" role="dialog" aria-label="${title}: chọn mức">
      <h3>${title}</h3>
      ${MUC.map((m, i) => `<button class="btn pick muc${i}" data-i="${i}">${m}${wonAt(part, id, i) ? ' <i class="won" aria-label="đã thắng">★</i>' : ''}<small>${goal(i)}</small></button>`).join('')}
      ${extra.map((x, i) => `<button class="btn pick" data-i="${MUC.length + i}">${x.label}<small>${x.note}</small></button>`).join('')}
    </div>`;
  el.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => {
    b.onclick = () => { unlockAudio(); sfx.tap(); el.hidden = true; el.innerHTML = ''; choose(Number(b.dataset.i)); };
  });
}

export interface Ending {
  part: Part; id: string;
  /** 0 đến 3; lớn hơn là chế độ ngoài bốn mức, không tính thắng thua. */
  level: number;
  won: boolean;
  value: number; unit: string; lead: string; title: string; goal: string;
  sub?: string;
}

/** Ghi kết quả rồi hiện bảng cuối ván. `play(level)` bắt đầu ván mới, `pick()` mở lại bảng chọn mức. */
export function showEnding(el: HTMLElement, e: Ending, bg: HTMLCanvasElement, play: (level: number) => void, pick: () => void) {
  const { part, id, level, won } = e, ranked = level < MUC.length, key = `${part}/${id}`;
  const old = save.bests[key] ?? 0;
  if (e.value > old) save.bests[key] = e.value;
  if (ranked) record(part, id, level, won); else persist();
  if (won) { sfx.close(); sfx.clap(); } else sfx.over();
  const mon = monOf(part, id)!, set = part === 'toan' ? undefined : KY_VAT.find((k) => k[part] === id);
  const next = won && level < 3;
  // Món đi cùng bộ kỷ vật, hoặc món kế tiếp cùng thể loại
  const more = set
    ? (['choi', 'lam', 'chuyen'] as const).filter((p) => p !== part).map((p) => ({ link: linkOf(p, set[p]), ten: monOf(p, set[p])!.ten }))
    : [DANH_MUC[part][(DANH_MUC[part].indexOf(mon) + 1) % DANH_MUC[part].length]].map((m) => ({ link: linkOf(part, m.id), ten: m.ten }));
  if (part === 'lam') more.unshift({ link: linkOf(part, id), ten: 'Cách làm thật ở nhà' });
  el.hidden = false;
  el.innerHTML = `
    <div class="panel ${won ? 'win' : ''}" role="dialog" aria-label="Kết quả">
      <p class="rank">${ranked ? `${won ? 'Thắng' : 'Chưa qua'} mức ${MUC[level]}` : 'Xong ván'}</p>
      <h2><span>${e.value}</span> ${e.unit}</h2>
      <p class="sub"><b>${e.title}</b><br>${won || !ranked ? e.sub ?? '' : `${e.sub ? `${e.sub}. ` : ''}Cần: ${e.goal}`}${level === 3 && part !== 'choi' ? `<br>Ván Siêu khó sau sẽ ${won ? 'gắt hơn' : 'nới tay'} một chút.` : ''}</p>
      ${next ? `<button class="btn main" data-next>Lên mức ${MUC[level + 1]}</button><button class="btn" data-again>Chơi lại</button>` : '<button class="btn main" data-again>Chơi lại</button>'}
      <div class="pair"><button class="btn" data-pick>Đổi mức</button><button class="btn" data-share>Khoe</button></div>
      ${mon.cau ? `<p class="lore">${mon.cau}</p>` : ''}
      <div class="next">${more.map((m) => `<a href="${m.link}">${m.ten}</a>`).join('')}<a href="${KHU[part].link}">Về ${KHU[part].ten}</a></div>
    </div>`;
  const on = (s: string, f: (b: HTMLButtonElement) => void) => { const b = el.querySelector<HTMLButtonElement>(s); if (b) b.onclick = () => f(b); };
  on('[data-next]', () => { sfx.tap(); play(level + 1); });
  on('[data-again]', () => { sfx.tap(); play(level); });
  on('[data-pick]', () => { sfx.tap(); pick(); });
  on('[data-share]', (b) => void shareResult(b, bg, { lead: e.lead, value: e.value, unit: e.unit, rank: ranked ? `${e.title}, mức ${MUC[level]}` : e.title }, linkOf(part, id)));
}
