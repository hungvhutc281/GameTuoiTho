// Xưởng làm diều sáo của trò Thả diều: buộc khung tre, phất vải, vẽ hình, gắn sáo, rồi chọn nơi đem đi thả.
// Con diều làm xong được nhớ trên máy, mỗi bạn chơi một con, và chính nó bay lên trong ván.
import { LOI_DIEU } from '../am/loi.ts';
import type { saoDieu } from '../am/sao-dieu.ts';
import { CON_GIAP, DUOI, HOA_VAN, MAU_ONG, MAU_SAN, MAU_VAI, SO_SAO, TEN_VE, TREN, cacBan, chepMau, cong, giapSan, khoaDieu, laGiap, veChieu, veDieuPhang, veHinh, veKhung, type HinhVe, type MauDieu, type TenVe } from '../art/dieu-ve.ts';
import type { Ctx } from '../art/figures.ts';
import { THAT, khiCoNguoi } from '../art/nguoi-that.ts';
import { hinh } from '../art/vat-that.ts';
import { phat, sfx, unlockAudio, type Ten } from '../audio.ts';
import { doc, thoiDoc } from '../giong.ts';
import { persist, save } from '../store.ts';
import { NOI, PHIEN_DIEU, dieuCua } from './canh-dieu.ts';

const { sin, min, max, abs, PI, round } = Math, kep = (x: number, a: number, b: number) => min(b, max(a, x));
const coDieu = (i: number) => !!save.dieu?.[i];

/** Tên từng chặng, chữ ngắn ở thanh trên. */
const CHANG = ['Khung', 'Vải', 'Vẽ', 'Sáo'], XONG = 4, TUA = ['Buộc khung tre', 'Phất vải', 'Vẽ lên diều', 'Gắn sáo', 'Diều xong rồi!'];
/** Bốn lần buộc: khung dựng tới đâu, chỗ sáng cần chạm, tiếng kêu. */
const BUOC: { k: number; cho: [number, number]; chu: string; keu: Ten }[] = [{ k: 0.25, cho: [0, 0.02], chu: 'Dựng sống diều', keu: 'tre' }, { k: 0.58, cho: [0.62, 0.06], chu: 'Uốn hai cánh cong', keu: 'ket' }, { k: 0.84, cho: [-0.45, 0], chu: 'Buộc nan ngang', keu: 'day' }, { k: 1, cho: [0.3, -0.34], chu: 'Gắn đuôi lái', keu: 'day' }];
const NHO = 0.1, TO = 0.46;

/** Nút buộc bằng lạt: ba vòng dây quấn chéo. */
const nutLat = (c: Ctx, x: number, y: number, r: number) => { c.lineCap = 'round'; for (const a of [0.8, -0.8]) for (const d of [-0.45, 0, 0.45]) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#6b4a1c'; c.lineWidth = r * 0.42; c.beginPath(); c.moveTo(-r, d * r); c.lineTo(r, d * r); c.stroke(); c.strokeStyle = '#f0dca6'; c.lineWidth = r * 0.24; c.stroke(); c.restore(); } };

export interface MoXuong { luot: number; ten: string; canh: number; sao: ReturnType<typeof saoDieu>; /** Chọn luôn nơi thả ở bước cuối. */ chonNoi: boolean }

/** Mở xưởng trong khung `el`. `xong` nhận nơi thả đã chọn. */
export function moXuong(el: HTMLElement, o: MoXuong, xong: (canh: number) => void) {
  const co = coDieu(o.luot), ds = () => (save.dieu ??= []);
  let d: MauDieu = co ? chepMau(dieuCua(o.luot)) : { nen: '#d4de68', mui: '#e2402c', hinh: [], so: 5, ong: MAU_ONG[0][0] };
  let chang = co ? XONG : 0, buoc = 0, k = 0, phatRa = 0, canh = o.canh, chon: HinhVe | null = null, loai: 'giap' | 'van' = 'giap', mauVe = '#f7bd2e', keo: { dx: number; dy: number } | null = null, nghe = 0, mau = 0, t = 0, daSao = co;
  let w = 0, h = 0, q = 1, s = 100, cx = 0, cy = 0, chieu: HTMLCanvasElement | null = null;
  /** Con diều vẽ sẵn, chỉ vẽ lại khi đổi mẫu hay đổi cỡ. */
  const san = document.createElement('canvas'); let khoaSan = '';
  el.parentElement?.classList.add('trong-xuong'); // giấu ô điểm và mạng cho khỏi đè lên tiêu đề
  el.hidden = false; el.innerHTML = `<div class="xuong" role="dialog" aria-label="Làm diều sáo">
    <header><h3></h3><ol>${CHANG.map((x) => `<li>${x}</li>`).join('')}</ol></header>
    <canvas class="ban"></canvas><p class="loi-xuong" aria-live="polite"></p><div class="do"></div><footer></footer></div>`;
  const $ = <T extends Element>(x: string) => el.querySelector<T>(x)!, khung = $<HTMLElement>('.xuong'), ban = $<HTMLCanvasElement>('.ban'), hop = $<HTMLElement>('.do'), chan = $<HTMLElement>('footer'), loi = $<HTMLElement>('.loi-xuong'), c = ban.getContext('2d')!;

  const luu = () => { while (ds().length < o.luot) ds().push(null); ds()[o.luot] = chepMau(d); persist(); };
  const nghePhat = (giay = 5) => { nghe = giay; o.sao.tai(d.so); o.sao.vao(); }, imSao = () => { if (nghe > 0) { nghe = 0; o.sao.lang(); } };
  const bam = (g: ParentNode, x: string, f: (b: HTMLButtonElement) => void) => { for (const b of g.querySelectorAll<HTMLButtonElement>(x)) b.onclick = () => { unlockAudio(); f(b); }; };

  /* ---- Bảng đồ nghề từng chặng ---- */
  const hangMau = (tua: string, ten: string, dang: string) => `<div class="hang-mau"><span>${tua}</span><div role="group" aria-label="${tua}">${MAU_VAI.map(([m, chu]) => `<button style="--c:${m}" data-${ten}="${m}" aria-label="${chu}" aria-pressed="${m === dang}"></button>`).join('')}</div></div>`;
  const anMau = (ten: string, v: string) => { for (const b of hop.querySelectorAll(`[data-${ten}]`)) b.setAttribute('aria-pressed', String(b.getAttribute(`data-${ten}`) === v)); };
  const them = (x: TenVe) => { // hình đầu vào giữa thân, hình sau ra cánh, xa dần
    const giua = d.hinh.some((p) => p.x === 0), ca = d.hinh.filter((p) => p.x !== 0).length; if (d.hinh.length >= 9) { loi.textContent = 'Diều kín hình rồi. Xoá bớt một hình rồi vẽ thêm nhé.'; sfx.wrong(); return; }
    const p: HinhVe = !giua ? { h: x, x: 0, y: 0.03, to: 0.34 } : { h: x, x: [-0.36, -0.55, -0.22, -0.46][ca % 4], y: [0.02, 0.01, 0.1, -0.06][ca % 4], to: [0.31, 0.16, 0.15, 0.15][ca % 4] }; if (!laGiap(x)) p.mau = mauVe; d.hinh.push(p); chon = p; phat('but', { to: 0.8 }); veDo();
  };
  const veDo = () => {
    if (chang === 0) hop.innerHTML = `<p class="viec">${BUOC[buoc]?.chu ?? 'Khung chắc rồi!'}</p>`;
    else if (chang === 1) { hop.innerHTML = hangMau('Màu vải', 'nen', d.nen) + hangMau('Màu mũi cánh', 'mui', d.mui); for (const ten of ['nen', 'mui'] as const) bam(hop, `[data-${ten}]`, (b) => { d[ten] = b.dataset[ten]!; anMau(ten, d[ten]); if (ten === 'nen') phatRa = 0.15; phat('gap', { to: 0.7 }); }); }
    else if (chang === 2) {
      const ten = loai === 'giap' ? CON_GIAP : HOA_VAN, cuon = hop.querySelector('.hinh-ve')?.scrollLeft ?? 0, cu = hop.dataset.loai === loai, van = chon ? !laGiap(chon.h) : loai === 'van';
      hop.innerHTML = `<div class="may"><button data-loai="giap" aria-pressed="${loai === 'giap'}">12 con giáp</button><button data-loai="van" aria-pressed="${loai === 'van'}">Hoa văn</button><button data-mau>Mẫu đẹp</button></div>
        <div class="hinh-ve">${ten.map((x) => `<button data-hinh="${x}" aria-label="Vẽ ${TEN_VE[x].toLowerCase()}"><canvas></canvas><small>${TEN_VE[x]}</small></button>`).join('')}</div>
        ${chon ? `<div class="sua-hinh"><button data-nho aria-label="Thu nhỏ hình">Nhỏ</button><button data-to aria-label="Phóng to hình">To</button><button data-xoay>Xoay</button><button data-xoa>Xoá</button></div>` : ''}${van ? hangMau('Màu hình', 've', chon?.mau ?? mauVe) : ''}`;
      hop.dataset.loai = loai; if (cu) hop.querySelector('.hinh-ve')!.scrollLeft = cuon; veThe();
      bam(hop, '[data-loai]', (b) => { sfx.tap(); loai = b.dataset.loai as typeof loai; veDo(); }); bam(hop, '[data-hinh]', (b) => them(b.dataset.hinh as TenVe));
      bam(hop, '[data-mau]', () => { const m = MAU_SAN[mau++ % MAU_SAN.length]; d = { ...chepMau(m.d), so: d.so, ong: d.ong }; chon = null; phat('but', { to: 0.8 }); loi.textContent = m.ten; veDo(); });
      bam(hop, '[data-ve]', (b) => { mauVe = b.dataset.ve!; if (chon && !laGiap(chon.h)) chon.mau = mauVe; anMau('ve', mauVe); phat('but', { to: 0.6 }); });
      const doi = (f: (p: HinhVe) => void) => () => { if (!chon) return; f(chon); giuTrong(chon); sfx.tap(); };
      bam(hop, '[data-to]', doi((p) => { p.to = min(TO, p.to * 1.15); })); bam(hop, '[data-nho]', doi((p) => { p.to = max(NHO, p.to / 1.15); })); bam(hop, '[data-xoay]', doi((p) => { p.xoay = ((p.xoay ?? 0) + PI / 12) % (PI * 2); }));
      bam(hop, '[data-xoa]', () => { d.hinh = d.hinh.filter((p) => p !== chon); chon = null; phat('xe', { to: 0.6 }); veDo(); });
    } else if (chang === 3) {
      hop.innerHTML = `<div class="hang-mau so-sao"><span>Mấy sáo</span><div class="may" role="group" aria-label="Gắn mấy ống sáo">${SO_SAO.map((n) => `<button data-so="${n}" aria-pressed="${n === d.so}">${n}</button>`).join('')}</div></div>
        <div class="hang-mau"><span>Màu sáo</span><div role="group" aria-label="Màu sáo">${MAU_ONG.map(([m, , chu]) => `<button class="ong" style="--c:${m}" data-ong="${m}" aria-label="${chu}" aria-pressed="${m === d.ong}"></button>`).join('')}</div></div>`;
      bam(hop, '[data-so]', (b) => { d.so = Number(b.dataset.so); anMau('so', b.dataset.so!); phat('tre', { to: 0.6 }); nghePhat(); }); bam(hop, '[data-ong]', (b) => { d.ong = b.dataset.ong!; anMau('ong', d.ong); phat('but', { to: 0.6 }); });
    } else hop.innerHTML = o.chonNoi ? `<p class="viec">Chọn nơi thả diều</p><div class="noi-tha" role="group" aria-label="Nơi thả diều">${NOI.map((n, i) => `<button data-noi="${i}" aria-pressed="${i === canh}"><img src="./img/dieu/${n.id}-nho.webp?v=${PHIEN_DIEU}" alt="" width="300" height="190"><b>${n.ten}</b></button>`).join('')}</div>` : '';
    if (chang === XONG) bam(hop, '[data-noi]', (b) => { sfx.tap(); canh = Number(b.dataset.noi); anMau('noi', b.dataset.noi!); });
    veChan(); do_();
  };
  const veThe = () => { for (const b of hop.querySelectorAll<HTMLButtonElement>('[data-hinh]')) { const e = b.querySelector('canvas')!, z = 132; e.width = e.height = z; const g = e.getContext('2d')!; g.translate(z / 2, z / 2); g.scale(z * 0.92, z * 0.92); veHinh(g, b.dataset.hinh as TenVe, mauVe); } };
  const veChan = () => {
    if (chang === XONG) { chan.innerHTML = '<button class="btn main big" data-di>Đem đi thả</button><div class="pair"><button class="btn" data-sua>Sửa diều</button><button class="btn" data-moi>Làm diều mới</button></div>'; bam(chan, '[data-di]', () => { sfx.close(); dong(); xong(canh); }); bam(chan, '[data-sua]', () => { sfx.tap(); sang(1); }); bam(chan, '[data-moi]', () => { sfx.tap(); d = { ...d, hinh: [] }; buoc = 0; k = 0; phatRa = 0; daSao = false; sang(0); }); return; }
    chan.innerHTML = `<div class="pair"><button class="btn" data-lui>${chang ? 'Quay lại' : 'Dùng mẫu sẵn'}</button><button class="btn main" data-toi>${chang === 0 && buoc < BUOC.length ? 'Buộc' : chang === 3 ? 'Xong' : 'Tiếp'}</button></div>`;
    bam(chan, '[data-lui]', () => { sfx.tap(); if (chang) sang(chang - 1); else { d = chepMau(MAU_SAN[(mau++ + o.luot) % MAU_SAN.length].d); buoc = BUOC.length; k = phatRa = 1; daSao = true; luu(); sang(XONG); } });
    bam(chan, '[data-toi]', () => { if (chang === 0 && buoc < BUOC.length) { buocThem(); return; } sfx.home(); if (chang === 3) luu(); sang(chang + 1); });
  };
  const buocThem = () => { const b = BUOC[buoc]; if (!b) return; buoc++; phat(b.keu, { to: 0.8 }); if (buoc === BUOC.length) { setTimeout(() => phat('nhat', { to: 0.7 }), 500); } veDo(); };
  const sang = (n: number) => {
    imSao(); chang = n; chon = null; keo = null; if (n > 0) { buoc = BUOC.length; k = max(k, 0.84); } if (n === 1 && phatRa < 1) phat('gap', { to: 0.8, tre: 0.15 }); if (n >= 2) phatRa = 1; if (n === 3) daSao = true;
    $('h3').textContent = n === XONG && co ? `Diều của ${o.ten}` : TUA[n]; khung.dataset.chang = String(n); [...khung.querySelectorAll('li')].forEach((x, i) => { x.className = i < n ? 'roi' : i === n ? 'dang' : ''; });
    const chu = n === XONG ? (co || !o.chonNoi ? LOI_DIEU[5] : LOI_DIEU[4]) : LOI_DIEU[n]; loi.textContent = chu; thoiDoc(); doc(chu, { tre: 0.25 }); veDo(); if (n >= 3) nghePhat(n === XONG ? 8 : 5);
  };

  /* ---- Bàn làm ---- */
  const giuTrong = (p: HinhVe) => { p.x = -kep(abs(p.x), 0, 0.82); const u = abs(p.x); p.y = kep(p.y, cong(DUOI, u) + 0.02, cong(TREN, u) - 0.02); };
  const veDieu = (g: Ctx, x: number, y: number, r: number, m: MauDieu, dang?: { nghieng: number; quay: number; gio: number }) => { if (!THAT.v?.dieu?.(g, x, y, r, dang ? { ...dang, ngua: -0.02, mau: m } : { nghieng: 0, ngua: 0.13, gio: 0, yen: true, mau: m })) veDieuPhang(g, x, y, r, dang?.nghieng ?? 0, m); };
  const dangVe = (): MauDieu => ({ ...d, so: daSao ? d.so : 0, hinh: keo ? d.hinh.filter((p) => p !== chon) : d.hinh });
  const lamSan = () => { const m = dangVe(), kh = `${khoaDieu(m)}|${m.so}|${m.ong}|${round(s)}|${q}|${THAT.v ? 1 : 0}`; if (kh === khoaSan) return; khoaSan = kh; san.width = round(s * 2.2 * q); san.height = round(s * 1.1 * q); const g = san.getContext('2d')!; g.setTransform(q, 0, 0, q, 0, 0); veDieu(g, s * 1.1, s * 0.62, s, m); };
  function do_() { // đo lại cỡ bàn: mỗi chặng bảng đồ nghề cao thấp khác nhau
    const r = ban.getBoundingClientRect(); if (!r.width || !r.height) return; const Q = min(2.5, devicePixelRatio || 1); if (r.width === w && r.height === h && Q === q) return;
    w = r.width; h = r.height; q = Q; ban.width = round(w * q); ban.height = round(h * q); chieu = document.createElement('canvas'); chieu.width = ban.width; chieu.height = ban.height; const g = chieu.getContext('2d')!; g.scale(q, q); veChieu(g, w, h); s = min(w * 0.455, h * 0.86); cx = w / 2; cy = h * 0.5 + s * 0.06; khoaSan = '';
  }
  const doDac = () => { // đồ nghề bày quanh chiếu
    const r = min(34, h * 0.13), y = h - r * 1.05; if (h < 170) return; if (!hinh(c, 'cuon', w - r * 1.5, y, r * 1.5)) return;
    if (chang === 2) MAU_VAI.slice(1, 5).forEach(([m], i) => { const x = r * (1.2 + i * 1.15), R = r * 0.42; c.fillStyle = 'rgba(60,20,0,.25)'; c.beginPath(); c.ellipse(x + 2, y + R * 0.5, R * 1.1, R * 0.7, 0, 0, 7); c.fill(); c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = '#8a7a60'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = m; c.beginPath(); c.arc(x, y, R * 0.74, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - R * 0.25, y - R * 0.25, R * 0.16, 0, 7); c.fill(); });
    else if (chang < 2) for (let i = 0; i < 4; i++) { c.save(); c.translate(r * 2.2, y - r * 0.35 + i * r * 0.26); c.rotate(-0.05 + i * 0.035); c.fillStyle = ['#c99b52', '#b98540', '#d8b06a', '#a9763a'][i]; c.strokeStyle = '#6b4517'; c.lineWidth = 1; c.beginPath(); c.roundRect(-r * 1.6, -r * 0.07, r * 3.2, r * 0.15, 2); c.fill(); c.stroke(); c.restore(); }
  };
  const vongSang = (x: number, y: number, r: number) => { const p = 0.5 + 0.5 * sin(t * 5); c.strokeStyle = `rgba(255,214,64,${0.9 - p * 0.3})`; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r * (1 + p * 0.22), 0, 7); c.stroke(); c.strokeStyle = 'rgba(194,58,36,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (1 + p * 0.22) + 3.5, 0, 7); c.stroke(); c.fillStyle = `rgba(255,230,120,${0.28 + p * 0.2})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const veBan = () => {
    c.setTransform(q, 0, 0, q, 0, 0); if (chieu) c.drawImage(chieu, 0, 0, w, h); doDac();
    if (chang === XONG) { const n = sin(t * 0.9) * 0.05; c.save(); c.globalAlpha = 0.22; c.fillStyle = '#3a1500'; c.beginPath(); c.ellipse(cx, cy + s * 0.36, s * 0.8, s * 0.07, 0, 0, 7); c.fill(); c.restore(); veDieu(c, cx, cy + sin(t * 1.6) * s * 0.02, s * 0.98, d, { nghieng: n, quay: sin(t * 0.7) * 0.12, gio: 0.5 }); return; }
    if (phatRa < 1) { c.save(); c.translate(cx, cy); veKhung(c, s, k); const r = max(5, s * 0.032); if (buoc > 1 && k > 0.5) nutLat(c, 0, -0.2 * s, r); if (k > 0.8) for (const u of [0.27, 0.54]) for (const b of [-1, 1]) { nutLat(c, b * u * s, 0, r * 0.8); nutLat(c, b * u * s, -cong(TREN, u) * s, r * 0.7); nutLat(c, b * (u - 0.01) * s, -cong(DUOI, u) * s, r * 0.7); } if (k > 0.98) { nutLat(c, 0, 0.162 * s, r); for (const b of [-1, 1]) nutLat(c, b * 0.192 * s, 0.317 * s, r * 0.8); } c.restore(); }
    if (chang === 0) { const b = BUOC[buoc]; if (b) vongSang(cx + b.cho[0] * s, cy - b.cho[1] * s, max(20, s * 0.12)); return; }
    lamSan(); c.save(); if (phatRa < 1) { c.beginPath(); c.rect(cx - s * 1.02 * phatRa, 0, s * 2.04 * phatRa, h); c.clip(); } c.drawImage(san, cx - s * 1.1, cy - s * 0.62, s * 2.2, s * 1.1); c.restore();
    if (chang === 2 && chon) for (const b of cacBan(chon)) { const x = cx + b.x * s, y = cy - chon.y * s, R = chon.to * s; if (keo) { c.save(); c.translate(x, y); if (b.lat) c.scale(-1, 1); c.rotate(chon.xoay ?? 0); c.scale(R, R); veHinh(c, chon.h, chon.mau); c.restore(); } c.save(); c.setLineDash([7, 5]); c.lineDashOffset = -t * 14; c.lineWidth = 2.4; c.strokeStyle = '#fffdf6'; c.beginPath(); c.arc(x, y, R * 0.6, 0, 7); c.stroke(); c.lineDashOffset = -t * 14 + 6; c.strokeStyle = '#c23a24'; c.stroke(); c.restore(); }
  };

  /* ---- Chạm tay ---- */
  const cham = (e: PointerEvent): [number, number] => { const r = ban.getBoundingClientRect(); return [(e.clientX - r.left - cx) / s, (cy - (e.clientY - r.top)) / s]; };
  let ngon: number | null = null;
  ban.onpointerdown = (e) => {
    unlockAudio(); if (ngon !== null && !e.isPrimary) return; e.preventDefault(); const [x, y] = cham(e);
    if (chang === 0) { const b = BUOC[buoc]; if (b) buocThem(); return; } if (chang !== 2) return;
    let trung: { p: HinhVe; ben: number } | null = null, gan = 1e9; for (const p of [...d.hinh].reverse()) for (const b of cacBan(p)) { const a = Math.hypot(x - b.x, y - p.y), R = max(p.to * 0.56, 24 / s); if (a < R && a / R < gan) { gan = a / R; trung = { p, ben: b.lat ? 1 : -1 }; } }
    if (!trung) { if (chon) { chon = null; veDo(); } return; } chon = trung.p; ngon = e.pointerId; keo = { dx: chon.x === 0 ? -x : trung.ben * abs(chon.x) - x, dy: chon.y - y }; try { ban.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } veDo();
  };
  ban.onpointermove = (e) => { if (ngon !== e.pointerId || !keo || !chon) return; const [x, y] = cham(e), X = x + keo.dx; chon.x = abs(X) < 0.075 ? 0 : -abs(X); chon.y = y + keo.dy; giuTrong(chon); };
  ban.onpointerup = ban.onpointercancel = (e) => { if (ngon !== e.pointerId) return; ngon = null; keo = null; sfx.tick(); };
  ban.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

  /* ---- Vòng lặp ---- */
  let truoc = performance.now(), chay = 0, coGiap = !!giapSan(); const ro = new ResizeObserver(do_); ro.observe(ban); const thoiCho = khiCoNguoi(() => { khoaSan = ''; if (!coGiap && giapSan()) { coGiap = true; if (chang === 2) veThe(); } });
  const nhip = (n: number) => {
    if (!khung.isConnected) { dong(); return; } chay = requestAnimationFrame(nhip); const dt = min(0.06, (n - truoc) / 1000); truoc = n; t += dt; if (!w) do_();
    const dich = buoc ? BUOC[buoc - 1].k : 0; k += kep(dich - k, -dt, dt * 0.55); if (chang > 0 && phatRa < 1) { k = 1; phatRa = min(1, phatRa + dt * 1.9); }
    if (nghe > 0) { nghe -= dt; if (nghe <= 0) o.sao.lang(); else o.sao.chinh(0.92, 0.55 + 0.35 * sin(t * 0.8), sin(t * 0.5) * 0.4); } if (w) veBan();
  };
  function dong() { cancelAnimationFrame(chay); el.parentElement?.classList.remove('trong-xuong'); ro.disconnect(); thoiCho(); imSao(); thoiDoc(); san.width = 0; if (chieu) chieu.width = 0; }
  o.sao.tai(d.so); sang(chang); chay = requestAnimationFrame(nhip);
}
