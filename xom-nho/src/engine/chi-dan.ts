// Bảng "Cách chơi": từng bước có hình động và ngón tay chỉ, rồi luật để rủ bạn chơi thật ngoài sân.
import { sfx, unlockAudio } from '../audio.ts';
import { CACH } from '../games/cach-choi.ts';
import { batGiong, toGiong } from '../audio.ts';
import { doc as docLen, thoiDoc } from '../giong.ts';
import '../giong.css';
import { soundIcon } from '../ui.ts';

const loiDoc = (chu: string) => `data-loi="${chu.replace(/"/g, '&quot;')}"`;

export interface Loi { thu: () => void; choi: () => void; /** Chữ trên nút thứ hai ở bước cuối. */ nut: string; /** Luật theo số người: [mấy người, luật]. */ nhom: [string, string][] }

/** `mo` là lời giới thiệu đọc trước bước đầu tiên, để trống nếu đã đọc rồi. */
export function moChiDan(el: HTMLElement, mo: string, id: string, ten: string, loi: Loi) {
  const g = CACH[id] ?? CACH[id.split('/')[0]];
  let i = 0, t = 0, truoc = 0, the = 0, doc = toGiong() > 0;
  el.hidden = false;
  el.innerHTML = `
    <div class="panel chi" role="dialog" aria-label="Cách chơi ${ten}">
      <h3>${ten}</h3>
      <div class="chi-tab"><button data-tab="0">Cách chơi</button><button data-tab="1">Mấy người</button><button data-tab="2">Chơi thật</button></div>
      <div data-than></div>
    </div>`;
  const than = el.querySelector<HTMLElement>('[data-than]')!, tab = el.querySelectorAll<HTMLButtonElement>('[data-tab]');
  let hinh: HTMLCanvasElement | null = null;

  const noi = () => {
    if (!doc) return;
    if (!the) { docLen(mo ? [mo, g.buoc[i].chu] : g.buoc[i].chu, { tre: mo ? 0.35 : 0.1 }); mo = ''; return; }
    const ds = [...than.querySelectorAll<HTMLElement>('[data-loi]')]; if (ds.length) docLen(ds.map((x) => x.dataset.loi!), { tre: 0.2, khi: (n) => ds.forEach((x, k) => { x.classList.toggle('dang-doc', k === n); if (k === n) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }), xong: () => ds.forEach((x) => x.classList.remove('dang-doc')) });
  };
  /** Nút loa: bật thì đọc chữ đang hiện, tắt thì thôi. */
  const nutLoa = () => {
    const nut = than.querySelector<HTMLButtonElement>('[data-doc]')!;
    const ve = () => { nut.innerHTML = soundIcon(!doc); nut.setAttribute('aria-label', doc ? 'Ngừng đọc' : 'Đọc cho bé nghe'); };
    nut.onclick = () => { doc = !doc; ve(); if (doc) { batGiong(); noi(); } else { thoiDoc(); than.querySelector('.dang-doc')?.classList.remove('dang-doc'); } };
    ve();
  };
  const buoc = () => {
    const cuoi = i === g.buoc.length - 1;
    than.innerHTML = `
      <div class="chi-hinh"><canvas role="img" aria-label="${g.buoc[i].chu}"></canvas><button class="round" data-doc></button></div>
      <p class="chi-chu" aria-live="polite">${g.buoc[i].chu}</p>
      <div class="bar" aria-hidden="true">${g.buoc.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>
      ${cuoi ? `<button class="btn main" data-thu>Chơi thử một ván</button><div class="pair"><button class="btn" data-lui>Xem lại</button><button class="btn" data-choi>${loi.nut}</button></div>`
        : `<button class="btn main" data-toi>Tiếp</button><div class="pair"><button class="btn" data-lui ${i ? '' : 'disabled'}>Quay lại</button><button class="btn" data-choi>Bỏ qua</button></div>`}`;
    hinh = than.querySelector('canvas'); t = 0;
    nutLoa();
    bam('[data-toi]', () => { i++; buoc(); });
    bam('[data-lui]', () => { i = cuoi ? 0 : i - 1; buoc(); });
    bam('[data-choi]', () => { thoiDoc(); loi.choi(); });
    bam('[data-thu]', () => { thoiDoc(); loi.thu(); });
    noi();
  };
  const nhom = () => {
    hinh = null; thoiDoc();
    than.innerHTML = `
      <dl class="chi-that chi-nhom">${loi.nhom.map(([n, l]) => `<dt>${n}</dt><dd>${l}</dd>`).join('')}</dl>
      <button class="btn main" data-choi>${loi.nut}</button>`;
    bam('[data-choi]', () => loi.choi());
  };
  const ngoai = () => {
    hinh = null; thoiDoc();
    than.innerHTML = `
      <div class="chi-that">
        <button class="round nut-doc" data-doc></button>
        <p ${loiDoc(`Cần có: ${g.that.can}`)}><b>Cần có:</b> ${g.that.can}</p><p ${loiDoc(`Mấy bạn: ${g.that.nguoi}`)}><b>Mấy bạn:</b> ${g.that.nguoi}</p>
        <ol>${g.that.luat.map((l) => `<li ${loiDoc(l)}>${l}</li>`).join('')}</ol>
        ${g.that.meo ? `<p ${loiDoc(`${g.that.meoTen ?? 'Búng bi cho trúng'}:`)}><b>${g.that.meoTen ?? 'Búng bi cho trúng'}:</b></p><ul>${g.that.meo.map((l) => `<li ${loiDoc(l)}>${l}</li>`).join('')}</ul>` : ''}
        ${g.dong ? `<p class="chi-dong">${g.dong.map((l) => `<span ${loiDoc(l)}>${l}</span>`).join('<br>')}</p>` : ''}
        ${g.that.nho ? `<p class="chi-nho" ${loiDoc(g.that.nho)}>${g.that.nho}</p>` : ''}
      </div>
      <button class="btn main" data-choi>${loi.nut}</button>`;
    nutLoa(); noi();
    bam('[data-choi]', () => { thoiDoc(); loi.choi(); });
  };
  const bam = (s: string, f: () => void) => { const b = than.querySelector<HTMLButtonElement>(s); if (b) b.onclick = () => { unlockAudio(); sfx.tap(); f(); }; };
  const ve = () => { tab.forEach((b, k) => b.classList.toggle('on', k === the)); [buoc, nhom, ngoai][the](); };
  tab.forEach((b, k) => { b.onclick = () => { unlockAudio(); sfx.tap(); the = k; ve(); }; });

  const vong = (now: number) => {
    if (!than.isConnected) { thoiDoc(); return; }
    t += Math.min(0.05, (now - truoc) / 1000 || 0); truoc = now;
    if (hinh?.clientWidth) {
      const w = hinh.clientWidth, h = hinh.clientHeight, k = Math.min(devicePixelRatio || 1, 2), c = hinh.getContext('2d')!;
      if (hinh.width !== Math.round(w * k)) { hinh.width = Math.round(w * k); hinh.height = Math.round(h * k); }
      c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = c.lineJoin = 'round';
      g.buoc[i].ve(c, w, h, t);
    }
    requestAnimationFrame(vong);
  };
  ve();
  requestAnimationFrame(vong);
}
