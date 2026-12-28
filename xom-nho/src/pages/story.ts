// Trang đọc chuyện: bìa, mười trang có cảnh 3D và lời thoại, rồi năm câu hỏi không sợ sai. "/do" là đố vui bốn mức.
import { BI, HOA, kid, type Ctx } from '../art/figures.ts';
import { gocDa } from '../art/banners.ts';
import { lantern } from '../art/que.ts';
import { HET_CHUYEN, SAI } from '../am/loi.ts';
import { batGiong, khiLoi, sfx, unlockAudio } from '../audio.ts';
import { CHUYEN, KHU, linkOf, monOf } from '../content.ts';
import { playQuiz, shuffle, type Question } from '../engine/quiz.ts';
import { clamp } from '../engine/util.ts';
import { doc, thoiDoc } from '../giong.ts';
import { giuSang } from '../man-hinh.ts';
import { docLoi, nghiGiua, taiLoi } from '../stories/giong-ke.ts';
import { layChuyen, type Chuyen } from '../stories/kich-ban.ts';
import { RULES, cau, makeStory } from '../stories/quiz.ts';
import { hungTrang, nhacBia, nhacDo, nhacKet, nhacTrang } from '../stories/nhac.ts';
import type { SanKhau } from '../stories/san-khau.ts';
import { persist, record, save } from '../store.ts';
import { backIcon, soundIcon } from '../ui.ts';

const picture = (id: string) => `./img/chuyen/${id}.webp`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Số câu hỏi ở cuối chuyện, và số câu phải đúng ngay lần đầu để được tính thắng mức Dễ. */
const HOI = 5, DAT = 4;

export async function story(root: HTMLElement, id: string) {
  const m = monOf('chuyen', id)!, at = CHUYEN.findIndex((c) => c.id === id), sau = CHUYEN[(at + 1) % CHUYEN.length], c: Chuyen = await layChuyen(id), last = c.trang.length - 1;
  if (!root.isConnected) return;
  const vai = [...new Set(Object.entries(c.vai).filter(([k]) => c.trang.some((t) => t.ai.some((a) => a.id === k))).map(([, v]) => v.ten))].slice(0, 5);
  root.innerHTML = `
    <main class="tale">
      <div class="diorama" data-stage>
        <img src="${picture(id)}" alt="">
        <canvas role="img" aria-label="Cảnh 3D: ${m.ten}"></canvas>
        <div class="leaf" data-leaf hidden></div>
        <p class="say" data-say hidden><b></b><span></span><i></i></p>
        <div class="hud"><a class="round" href="${KHU.chuyen.link}" aria-label="Về ${KHU.chuyen.ten}">${backIcon}</a><span class="tag">${c.loai}</span><button class="round" data-am="nhac"></button><button class="round" data-voice aria-pressed="false"></button></div>
        <p class="tip" data-tip hidden>Vuốt để xoay cảnh</p>
      </div>
      <div class="sheet" data-sheet></div>
    </main>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const tale = $('.tale'), stage = $('[data-stage]'), say = $('[data-say]'), sheet = $('[data-sheet]'), leaf = $('[data-leaf]'), canvas = $<HTMLCanvasElement>('canvas'), speak = $<HTMLButtonElement>('[data-voice]');
  let sk: SanKhau | null = null, sa: Record<string, Parameters<SanKhau['mo']>[2]> = {}, gone = false, telling = false, line = 0, dungDoc = () => {};
  let mode: 'bia' | 'doc' | 'hoi' | 'xong' = 'bia', page = 0, step = 0, busy = false, who: string | null = null, loiNay = '', shown = -1, nghe = -1;

  /* ---- Cảnh và bong bóng lời thoại ---- */
  const scene = (i: number) => { if (!sk || shown === i) return; shown = i; sk.mo(c, i, c.trang[i].sa >= 0 ? sa[id] : undefined); };
  const bubble = (i: number, k: number) => {
    const l = c.trang[i].noi[k]; who = l?.id ?? null; sk?.noi(who, l?.net, l?.loi); loiNay = l?.loi ?? ''; say.hidden = !l; if (!l) return;
    say.querySelector('b')!.textContent = c.vai[l.id].ten; const chu = say.querySelector('span')!; chu.textContent = l.loi; say.style.width = '';
    const r = document.createRange(); r.selectNodeContents(chu); say.style.width = `${Math.ceil(Math.max(r.getBoundingClientRect().width, say.querySelector('b')!.offsetWidth * 0.6)) + 34}px`; // ôm sát chữ sau khi ngắt dòng cho đều
    say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); place();
  };
  const place = () => {
    if (say.hidden) return;
    const w = stage.clientWidth, bw = say.offsetWidth, bh = say.offsetHeight, p = who && sk ? sk.cho(who) : null, tail = say.querySelector('i')!;
    if (!p) { say.style.transform = `translate(${(w - bw) / 2}px, 66px)`; tail.hidden = true; return; }
    const x = clamp(p[0] - bw / 2, 10, w - bw - 10), y = Math.max(62, p[1] - bh - 16);
    say.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; tail.hidden = false; tail.style.left = `${clamp(p[0] - x, 22, bw - 22).toFixed(1)}px`;
  };
  /** Lật tờ giấy ngang qua cảnh, thay cảnh đúng lúc giấy che kín. */
  const flip = (dir: 1 | -1, change: () => void) => {
    busy = true; hush(); unlockAudio(); sfx.lat(); say.hidden = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); busy = false; return; }
    leaf.hidden = false; leaf.className = `leaf ${dir > 0 ? 'fwd' : 'bwd'} in`;
    setTimeout(() => { if (gone) return; change(); requestAnimationFrame(() => { leaf.className = `leaf ${dir > 0 ? 'fwd' : 'bwd'} out`; setTimeout(() => { leaf.hidden = true; busy = false; }, 230); }); }, 230);
  };

  /* ---- Đọc từng trang ---- */
  const show = () => {
    const moi = nghe !== page; if (moi) { const i = nghe = page; nhacTrang(id, i, c.trang[i], () => !gone && mode === 'doc' && nghe === i); }
    const t = c.trang[page], het = step >= t.noi.length;
    sheet.innerHTML = `
      <div class="told"><p class="ke">${esc(t.ke)}</p>
        ${t.noi.slice(0, Math.max(0, step - 1)).map((l) => `<p class="da"><b>${c.vai[l.id].ten}:</b> ${esc(l.loi)}</p>`).join('')}</div>
      <div class="bar" role="img" aria-label="Trang ${page + 1} trên ${last + 1}">${c.trang.map((_, i) => `<i class="${i < page ? 'done' : i === page ? 'on' : ''}"></i>`).join('')}</div>
      <div class="turn"><button class="round" data-prev aria-label="Lùi lại" ${page || step ? '' : 'disabled'}>${backIcon}</button><button class="btn main" data-next>${!het ? (step ? 'Nói tiếp' : 'Nghe họ nói gì') : page < last ? 'Lật trang' : 'Bé trả lời câu hỏi'}</button></div>`;
    sheet.querySelector<HTMLButtonElement>('[data-prev]')!.onclick = () => go(-1);
    sheet.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => go(1);
    const told = sheet.querySelector('.told')!; told.scrollTop = step > 1 ? told.scrollHeight : 0;
    bubble(page, step - 1); if (page > (save.doc[id] ?? 0)) { save.doc[id] = page; persist(); }
    if (page || step) $('[data-tip]').hidden = true;
    if (telling) tell(moi); else hush();
  };
  const go = (d: 1 | -1) => {
    if (busy || mode !== 'doc') return; const n = c.trang[page].noi.length;
    if (d > 0) { if (step < n) { step++; unlockAudio(); if (!telling) sfx.tap(); show(); } else if (page < last) flip(1, () => { page++; step = 0; scene(page); show(); }); else quiz(); return; }
    if (step > 0) { step--; sfx.tap(); show(); } else if (page > 0) flip(-1, () => { page--; step = c.trang[page].noi.length; scene(page); show(); });
  };
  const read = (from: number) => { mode = 'doc'; tale.className = 'tale'; page = from; step = 0; paintVoice(); if (shown !== from) scene(from); show(); };

  /* ---- Bìa ---- */
  const cover = () => {
    mode = 'bia'; nghe = -1; nhacBia(id); tale.className = 'tale cover'; say.hidden = true; who = null;
    const den = save.doc[id] ?? 0, tiep = den > 0 && den < last;
    sheet.innerHTML = `
      <div class="told"><p class="when">${m.note}</p><h1>${m.ten}</h1><p>Có trong chuyện: ${vai.join(', ')}.</p></div>
      <button class="btn main big" data-nghe>${tiep ? `Nghe kể tiếp, trang ${den + 1}` : 'Nghe kể chuyện'}</button>
      <div class="pair">${tiep ? '<button class="btn" data-dau>Nghe từ đầu</button>' : ''}<button class="btn" data-doc>Tự đọc</button><a class="btn" href="${linkOf('chuyen', id)}/do">Đố vui</a></div>`;
    const mo = (trang: number, nghe: boolean) => { telling = nghe; if (nghe) batGiong(); paintVoice(); flip(1, () => read(trang)); }, bam = (s: string, f: () => void) => { const b = sheet.querySelector<HTMLButtonElement>(s); if (b) b.onclick = f; };
    bam('[data-nghe]', () => mo(tiep ? den : 0, true)); bam('[data-dau]', () => mo(0, true)); bam('[data-doc]', () => mo(tiep ? den : 0, false)); taiLoi(id, c, tiep ? den : 0);
  };

  /* ---- Năm câu hỏi cuối chuyện: sai thì xem lại hình rồi chọn lại ---- */
  const quiz = () => {
    mode = 'hoi'; nghe = -1; nhacDo(id); $('[data-tip]').hidden = true; telling = false; hush(); paintVoice(); bubble(page, -1); tale.className = 'tale asking';
    const all = c.trang.flatMap((t, i) => t.hoi.map((h) => ({ h, i }))), pick = shuffle(all).slice(0, HOI).sort((a, b) => a.i - b.i).map(({ h, i }) => cau(h, i));
    let k = 0, dung = 0;
    const ask = () => {
      const q: Question = pick[k], i = q.pic as number; let lanDau = true;
      sheet.innerHTML = `<div class="stars" role="img" aria-label="Câu ${k + 1} trên ${HOI}">${pick.map((_, j) => `<i class="${j < k ? 'done' : j === k ? 'on' : ''}">★</i>`).join('')}</div><p class="asked">${esc(q.ask)}</p><div class="answers ${q.options.some((o) => o.length > 13) ? 'long' : ''}">${q.options.map((o, j) => `<button data-a="${j}">${esc(o)}</button>`).join('')}</div><p class="whyline" aria-live="polite"></p>`;
      sheet.style.minHeight = ''; sheet.style.minHeight = `${sheet.offsetHeight}px`; // giữ khung đứng yên khi hiện lời giải
      const why = sheet.querySelector<HTMLElement>('.whyline')!, els = [...sheet.querySelectorAll<HTMLButtonElement>('[data-a]')];
      els.forEach((el, j) => { el.onclick = () => {
        unlockAudio();
        if (j !== q.right) { lanDau = false; sfx.wrong(); el.classList.add('wrong'); el.disabled = true; why.textContent = SAI; doc(SAI, { tre: 0.35 }); return; }
        sfx.right(); el.classList.add('right'); els.forEach((x) => { x.disabled = true; x.hidden = x !== el; }); el.parentElement!.classList.add('long'); if (lanDau) dung++; why.className = 'whyline good'; why.textContent = q.why; doc(q.why, { tre: 0.6 });
        const nut = document.createElement('button'); nut.className = 'btn main'; nut.textContent = k + 1 < HOI ? 'Câu tiếp theo' : 'Xem kết quả'; nut.onclick = () => { k++; if (k < HOI) flip(1, () => { scene(pick[k].pic as number); ask(); }); else done(dung); }; why.after(nut); nut.focus({ preventScroll: true });
      }; });
      scene(i); doc(q.ask, { tre: 0.35 });
    };
    flip(1, () => { scene(pick[0].pic as number); ask(); });
  };
  const done = (dung: number) => {
    mode = 'xong'; nhacKet(id); tale.className = 'tale ended'; sheet.style.minHeight = ''; const ok = dung >= DAT, key = `chuyen/${id}`; save.bests[key] = Math.max(save.bests[key] ?? 0, dung); save.doc[id] = 0; record('chuyen', id, 0, ok);
    const khen = HET_CHUYEN[dung === HOI ? 0 : ok ? 1 : 2]; if (ok) { sfx.close(); sfx.clap(); sfx.reo(); } else sfx.home(); scene(last); sk?.noi(null); doc(khen, { tre: ok ? 1.9 : 0.8 });
    sheet.innerHTML = `
      <div class="told end"><div class="stars big" role="img" aria-label="${dung} sao">${Array.from({ length: HOI }, (_, i) => `<i class="${i < dung ? 'done' : ''}">★</i>`).join('')}</div>
        <h1>${khen}</h1><p>${dung}/${HOI} câu đúng ngay lần đầu.${ok ? '' : ' Đọc lại một lần nữa là nhớ thôi.'}</p>
        <p class="src">Lời thoại và cảnh được dựng lại cho bé dễ hình dung.${c.luu ? ` ${esc(c.luu)}` : ''}${c.nguon.length ? ` Đọc thêm: ${c.nguon.map(([ten, url]) => `<a href="${url}" target="_blank" rel="noopener">${ten}</a>`).join(', ')}.` : ''}</p></div>
      <a class="btn main" href="${linkOf('chuyen', sau.id)}">Chuyện sau: ${sau.ten}</a>
      <div class="pair"><button class="btn" data-lai>Đọc lại</button><a class="btn" href="${linkOf('chuyen', id)}/do">Đố khó hơn</a></div>`;
    sheet.querySelector<HTMLButtonElement>('[data-lai]')!.onclick = () => flip(-1, () => read(0));
  };

  /* ---- Nghe kể: đọc hết câu thì tự sang câu sau, tự lật trang, và giữ màn hình sáng ---- */
  const paintVoice = () => { speak.hidden = mode === 'hoi' || mode === 'xong'; speak.innerHTML = soundIcon(!telling); speak.setAttribute('aria-pressed', String(telling)); speak.setAttribute('aria-label', telling ? 'Ngừng kể' : 'Kể cho bé nghe'); void giuSang(telling); };
  const hush = () => { line++; dungDoc(); dungDoc = () => {}; thoiDoc(); };
  const tell = (moi = false) => {
    hush(); if (mode !== 'doc') return;
    const mine = line, t = c.trang[page], con = () => mine === line && !gone, cho = (ms: number, f: () => void) => setTimeout(() => { if (con()) f(); }, ms);
    taiLoi(id, c, page);
    // Vừa sang trang thì để nhạc và tiếng động cất lên trước rồi mới kể; trang hào hùng thì để vang lâu hơn
    cho(!moi ? 60 : hungTrang(id, page) ? (page ? 1700 : 2600) : 750, () => {
      dungDoc = docLoi(id, c, page, step, () => { if (!con()) return; if (step >= t.noi.length && page >= last) { telling = false; paintVoice(); nhacKet(id); } else cho(step < t.noi.length ? nghiGiua(t, step) : hungTrang(id, page) ? 1100 : 750, () => go(1)); });
    });
  };
  speak.onclick = () => { telling = !telling; paintVoice(); if (!telling) return hush(); batGiong(); unlockAudio(); if (mode === 'bia') flip(1, () => read(0)); else tell(); };

  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') { if (mode === 'bia') flip(1, () => read(0)); else go(1); } };
  addEventListener('keydown', key);
  // Chạm nhẹ vào cảnh cũng sang lời tiếp theo; vuốt thì xoay cảnh
  let down: [number, number, number] | null = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY, e.timeStamp]; });
  canvas.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 9 && e.timeStamp - down[2] < 400) go(1); else $('[data-tip]').hidden = true; down = null; });
  paintVoice(); cover();

  // Máy dựng xong cảnh thì thay ảnh bìa; máy không có 3D thì giữ ảnh
  const boNghe = khiLoi((song, giay) => { if (who && loiNay && mode === 'doc') sk?.khop(loiNay, giay, song); });
  void Promise.all([import('../stories/san-khau.ts'), import('../stories/scenes.ts'), Promise.all([import('../stories/nguoi-chuyen.ts'), import('../nguoi/san.ts')]).then(([n, d]) => d.sanNguoi(n.canChuyen(c, c.trang.some((t) => t.sa >= 0)))), Promise.all([import('../stories/thu-chuyen.ts'), import('../thu/kho-thu.ts')]).then(([n, d]) => d.taiThu(n.canThu(c, c.trang.some((t) => t.sa >= 0))))]).then(([v, s]) => {
    if (gone) return; sa = s.SCENES;
    try { sk = v.sanKhau(canvas); sk.onFrame = place; const i = mode === 'bia' ? 0 : page; scene(i); $('img').hidden = true; $('[data-tip]').hidden = mode !== 'bia' && page > 0; if (mode === 'doc') bubble(page, step - 1); }
    catch (err) { sk = null; canvas.hidden = true; console.warn('Máy này không dựng được 3D, dùng ảnh thay.', err); }
  }).catch(() => { /* mất mạng giữa chừng: vẫn còn ảnh và lời kể */ });

  return () => { gone = true; boNghe(); hush(); void giuSang(false); sk?.stop(); removeEventListener('keydown', key); };
}

export async function storyQuiz(root: HTMLElement, id: string) {
  const m = monOf('chuyen', id)!, img = new Image();
  img.src = picture(id);
  const [ok, chuyen] = await Promise.all([img.decode().then(() => true, () => false), layChuyen(id)]);
  if (!root.isConnected) return;
  nhacDo(id);
  const back = (c: Ctx, w: number, h: number) => {
    if (!ok) return gocDa(c, w, h);
    const s = Math.max(w / img.width, h / img.height);
    c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  };
  return playQuiz(root, {
    part: 'chuyen', id, lead: `Tui đố chuyện ${m.ten} được`, rules: RULES,
    titles: ['Đọc lại rồi thử tiếp nhé', 'Tai thính lắm', 'Nhớ chuyện dai', 'Thuộc sử làu làu', 'Trạng Sử của xóm'],
    make: (l, n) => makeStory(id, chuyen, l, n), back,
    draw(c, w, h, _q, k) {
      // Dây lồng đèn: mỗi câu đúng thắp thêm một chiếc
      const n = k.count, y = (i: number) => h * 0.31 + Math.sin(((i + 0.5) / n) * Math.PI) * h * 0.07, r = Math.min(h * 0.045, (w / n) * 0.3);
      c.strokeStyle = 'rgba(43,29,21,.8)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo((w * (i + 0.5)) / n, y(i) - r); c.stroke();
      for (let i = 0; i < n; i++) lantern(c, (w * (i + 0.5)) / n, y(i), r, i < k.done ? '#ffb52e' : '#a99a86', i < k.done);
      const hop = k.mood === 'dung' ? Math.abs(Math.sin(k.since * 9)) * h * 0.06 : 0, kh = h * 0.33;
      const look = { view: 'front' as const, stride: 0, running: false, arm: k.mood === 'dung' ? 1 : 0.2, mood: k.mood === 'sai' ? 'lo' as const : 'cuoi' as const };
      kid(c, w * 0.1, h * 0.985 - hop, kh, BI, look); kid(c, w * 0.9, h * 0.985 - hop * 0.8, kh, HOA, look);
    },
  }, linkOf('chuyen', id));
}
