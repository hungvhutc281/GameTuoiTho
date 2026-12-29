// Trang "Mang đi khắp làng": chọn cảnh, đi lại bằng cần, bấm nút để thử món vừa làm hay trò vừa chơi, nghe nhạc tuổi thơ hợp với món.
import { can, khongKhi, sfx, unlockAudio, type TenNhac } from '../audio.ts';
import { NHAC } from '../am/bang.ts';
import { roiTro, vaoTro } from '../am/thoai.ts';
import { INK } from '../art/figures.ts';
import { linkOf, monOf, type Part } from '../content.ts';
import { layBai } from '../crafts/giu.ts';
import type { Bai } from '../crafts/do-nghe.ts';
import { veJoy } from '../engine/can.ts';
import { createLoop, mayYeu, netVe } from '../engine/loop.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { Phong } from '../engine/phong.ts';
import type { Stage } from '../engine/shell.ts';
import { Joy } from '../engine/util.ts';
import { KhungDuong } from '../games/duong-lang/khung-duong.ts';
import { chuTo } from '../games/duong-lang/ve-tren.ts';
import { coGiong, doc, thoiDoc } from '../giong.ts';
import { luuAnh } from '../luu-anh.ts';
import { napGiap } from '../art/dieu-ve.ts';
import { napDieu } from '../nguoi/dieu-3d.ts';
import { CAN_DOT, sanNguoi } from '../nguoi/san.ts';
import { taiVat } from '../nguoi/vat-3d.ts';
import { persist, save } from '../store.ts';
import { taiThu } from '../thu/kho-thu.ts';
import { backIcon, hinhNet, nhacIcon, nutTieng } from '../ui.ts';
import { CANH_LANG, type CanhLang } from './canh-dao.ts';
import { Dao, XOM_DAO } from './dao.ts';
import type { Loai } from './do-cam.ts';
import { MON_DAO } from './mon-dao.ts';
import { LIEN_KHUC } from './nhac-lang.ts';
import { TRO_DAO } from './tro-dao.ts';
import './dao.css';

const TEN_NHAC: Partial<Record<TenNhac, string>> = { ...LIEN_KHUC, 'dong-que': 'Đồng quê', 'san-choi': 'Sân chơi', 'hien-nha': 'Hiên nhà', 'den-ong-sao': 'Đèn ông sao', 'dau-lan': 'Múa lân', 'hoi-lang': 'Hội làng', 'dem-trang': 'Đêm trăng', 'ru-em': 'Ru em', 'tha-dieu': 'Thả diều', 'trau-la': 'Trâu ra đồng', 'hung-trang': 'Trống trận' };
const TAY = hinhNet('<path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.2a1.5 1.5 0 0 1 3 0V10m0-.4a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v3.5A6.5 6.5 0 0 1 13.500 21c-2.600 0-4-1.200-5.300-3.200L5.600 13.600a1.500 1.500 0 0 1 2.400-1.700"/>'), MAY_ANH = hinhNet('<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.200" r="3.400"/>');
const PHIM: Record<string, [number, number]> = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
/** Lần trước chọn cảnh nào, bạn nào thì lần sau để sẵn. */
const nho = { canh: 0, minh: 0 };

export function diLang(root: HTMLElement, part: Part, id: string): () => void {
  const m = monOf(part, id)!, lam = part === 'lam', ve = linkOf(part, id), ten = NGUOI[0].ten;
  root.innerHTML = `
    <div class="stage dao choosing" data-dao="${id}">
      <div class="scene"><canvas class="fg" aria-label="${m.ten} giữa làng"></canvas></div>
      <div class="hud"><a class="round" href="${ve}" aria-label="Quay về ${m.ten}">${backIcon}</a><div class="tally"><span>Bạn</span><b data-ban>0/5</b></div><div class="phong" data-phong></div><i class="cach"></i><button class="round" data-nhac aria-label="Đổi bài nhạc">${nhacIcon(true)}</button><button class="round" data-anh aria-label="Chụp ảnh">${MAY_ANH}</button>${nutTieng()}</div>
      <p class="prompt" aria-live="polite"></p>
      <button class="ban-do" data-canh-khac aria-label="Đổi cảnh khác"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 9C74 8 92 25 91 50S73 91 50 91 9 74 9 50 27 9 50 9z" class="vong"/><g data-diem></g></svg><small>Đổi cảnh</small></button>
      <div class="nut-phu" data-phu></div>
      <button class="nut-mon" data-bam>${TAY}<b></b></button>
      <div class="over" data-over></div>
    </div>`;
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!, el = $<HTMLElement>('.stage'), scene = $<HTMLElement>('.scene'), fg = $<HTMLCanvasElement>('.fg'), over = $<HTMLElement>('[data-over]'), nhac = $<HTMLElement>('.prompt'), nut = $<HTMLButtonElement>('[data-bam]'), c = fg.getContext('2d')!;
  let gone = false, K: KhungDuong | null = null, dao: Dao | null = null, loai: Loai | null = null, mau = false, w = 1, h = 1, q = 1, henNhac = 0, baiSo = 0, lanVao = 0, t = 0, daDi = false, daBam = false, dayNhac = 0;
  const joy = new Joy(), phong = new Phong($('[data-phong]'), 'dao'), st = { get w() { return w; }, get h() { return h; }, khung: scene, get dayNhac() { return nhac.classList.contains('show') ? dayNhac : 0; } } as unknown as Stage; phong.khoang([0.62, 2.1]);
  const nhan = (chu: string, giay = 3.4, manh = false) => { clearTimeout(henNhac); if (chu) { nhac.textContent = chu; dayNhac = nhac.offsetTop + nhac.offsetHeight; henNhac = window.setTimeout(() => nhac.classList.remove('show'), giay * 1000); } nhac.classList.toggle('show', !!chu); nhac.classList.toggle('strong', manh); };

  /* ---- Tải sẵn trong lúc bé còn đang chọn cảnh ---- */
  const goc: Promise<{ l: Loai; b: Bai | null }> = (async () => { if (!lam) return { l: TRO_DAO[id], b: null }; const { b, cua } = await layBai(id), x = MON_DAO[id]; mau = cua === 'mau'; const { tao, ...con } = x; return { l: { ...con, tao: (d) => tao(d, b) }, b }; })();
  const L0 = lam ? MON_DAO[id] : TRO_DAO[id], tai = Promise.all([goc, sanNguoi(CAN_DOT), taiThu([...CANH_LANG.flatMap((x) => x.thu.map((v) => v.ten)), ...(L0.thu ?? [])]).catch(() => {}), taiVat(L0.vat ?? []), L0.dieu ? Promise.all([napDieu(), napGiap()]) : null, vaoTro(id), can('chung', 'san', 'not', 'nghe', 'thu')]);
  nut.querySelector('b')!.textContent = L0.nut;

  /* ---- Nhạc: bài riêng của món trước, rồi tới các bài hợp cảnh ---- */
  const riengCua = (): TenNhac => L0.nhac ?? (id in NHAC ? (id as TenNhac) : id === 'bach-dang' ? 'hung-trang' : 'dong-que');
  const dsBai = (o: CanhLang): (TenNhac | null)[] => { const r = riengCua(), ds: (TenNhac | null)[] = [L0.tuHat ? null : r, ...(L0.tuHat ? [r] : []), ...o.nhac.filter((x) => x !== r)]; return ds; };
  /** Bài riêng chơi chừng năm mươi giây thì sang liên khúc của cảnh rồi quay lại; bé đã tự đổi bài thì giữ nguyên bài bé chọn. */ let tuDoi = !L0.tuHat, nhacT = 0;
  const xenBai = (dt: number) => { if (!tuDoi || (nhacT += dt) < 6) return; const b = dsBai(CANH_LANG[nho.canh])[baiSo] ?? 'dong-que', l = NHAC[b as keyof typeof NHAC] ?? 50; if (nhacT < l * Math.max(1, Math.round(50 / l))) return; baiSo = baiSo ? 0 : 1; batNhac(); };
  const batNhac = (bao = false) => { nhacT = 0; const o = CANH_LANG[nho.canh], ds = dsBai(o), b = ds[baiSo % ds.length]; khongKhi(b, L0.nen ?? o.nen, 0.5, b ? 0.3 : 0.42); if (bao) nhan(b === null ? 'Đang nghe: tiếng sáo diều' : b === riengCua() ? `Đang nghe: điệu ${m.ten.toLowerCase()}` : `Đang nghe: ${TEN_NHAC[b] ?? 'nhạc làng'}`, 2.4); };

  /* ---- Bảng chọn cảnh ---- */
  const moBang = () => {
    buong(); loop.stop(); el.classList.add('choosing'); over.hidden = false; thoiDoc();
    over.innerHTML = `<div class="panel chon-canh" role="dialog" aria-label="Chọn cảnh">
      <h3>Mang đi khắp làng</h3><p class="mon-gi">${lam ? 'Cầm' : 'Chơi'} <b>${m.ten.toLowerCase()}</b> ở đâu nào?</p>
      <div class="canh-luoi">${CANH_LANG.map((o, i) => `<button data-i="${i}" aria-pressed="${i === nho.canh}" style="--a:${o.mau[0]};--b:${o.mau[1]};--c:${o.mau[2]}"><img src="./img/dao/${o.id}.webp?v=1" alt="" width="320" height="200" loading="eager"><b>${o.ten}</b><small>${o.loi}</small></button>`).join('')}</div>
      <div class="ai-di" role="group" aria-label="Ai đi">${XOM_DAO.slice(0, 4).map((x, i) => `<button data-ai="${i}" aria-pressed="${i === nho.minh}" style="--m:${x.dang.ao}">${x.dang.nu ? 'Bạn gái' : 'Bạn trai'} <i></i></button>`).join('')}</div>
      ${dao ? '<button class="btn" data-thoi>Chơi tiếp</button>' : ''}</div>`;
    over.querySelectorAll<HTMLImageElement>('img').forEach((a) => { a.onerror = () => a.remove(); });
    over.querySelectorAll<HTMLButtonElement>('[data-ai]').forEach((b) => { b.onclick = () => { unlockAudio(); sfx.tap(); nho.minh = Number(b.dataset.ai); over.querySelectorAll('[data-ai]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }; });
    over.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => { b.onclick = () => { unlockAudio(); sfx.home(); nho.canh = Number(b.dataset.i); void vao(); }; });
    const thoi = over.querySelector<HTMLButtonElement>('[data-thoi]'); if (thoi) thoi.onclick = () => { unlockAudio(); sfx.tap(); dongBang(); };
  };
  const dongBang = () => { over.hidden = true; over.innerHTML = ''; el.classList.remove('choosing'); size(); loop.start(); };

  /* ---- Vào một cảnh ---- */
  const nghi = () => new Promise<void>((r) => { let xong = false; const f = () => { if (!xong) { xong = true; r(); } }; requestAnimationFrame(f); setTimeout(f, 60); });
  const vao = async () => {
    const lan = ++lanVao, o = CANH_LANG[nho.canh], con = () => !gone && lan === lanVao; over.innerHTML = `<div class="panel yen dang-toi" role="status"><h3>${o.ten}</h3><p>Đang đi tới, bé chờ một chút nhé…</p><div class="thanh"><i></i></div></div>`; const thanh = (k: number) => { const x = over.querySelector<HTMLElement>('.thanh i'); if (x) x.style.width = `${Math.round(k * 100)}%`; };
    baiSo = 0; tuDoi = !L0.tuHat; batNhac(); thanh(0.12);
    try {
      const [{ l }] = await tai; if (!con()) return; loai = l; thanh(0.4); await nghi(); if (!con()) return;
      dao?.don(); dao = null; K ??= new KhungDuong(scene); K.nhanVat = null; size(); dao = new Dao(K, o, l, nho.minh, ten); let i = 0;
      while (!K.xayDan()) { thanh(0.45 + 0.5 * (1 - 0.8 ** ++i)); await nghi(); if (!con()) return; }
      const D = dao; D.khiBan = (n) => { $('[data-ban]').textContent = `${n}/${D.ban.length}`; }; D.khiBan(D.soTheo); D.khiLoi = (chu) => nhan(chu, 3.2, true); D.khiDu = () => nhan('Đủ cả xóm đi cùng rồi! Bấm nút cho cả bọn cùng chơi nhé.', 4.5, true);
      veDiem(); size(); D.nhip(1 / 60, 0, 0); await Promise.race([K.hamNong(), new Promise((r) => setTimeout(r, 4000))]); if (!con()) return; K.napHinh(); for (const x of [D.be, ...D.ban.map((q) => q.c)]) K.chanDung(x.ng); D.veNhap();
      for (let j = 0; j < 14 && (j < 2 || K.conMat); j++) { D.nhip(1 / 60, 0, 0); D.ve(1 / 60); thanh(0.95 + j * 0.004); await nghi(); if (!con()) return; } t = 0; daDi = daBam = false; dongBang(); nhan(l.moi, 5); if (mau && lam) setTimeout(() => { if (con() && dangChoi() && !nhac.classList.contains('show')) nhan('Đây là món mẫu. Bé tự làm thì món của bé sẽ ở đây.', 4); }, 9000); if (coGiong(l.moi)) doc(l.moi, { tre: 0.4 });
    } catch (e) { console.error(e); if (con()) { over.innerHTML = `<div class="panel yen"><h3>Chưa tới được</h3><p>Máy chưa dựng được cảnh làng. Bé thử lại nhé.</p><button class="btn main" data-lai>Thử lại</button><a class="btn" href="${ve}">Quay về</a></div>`; over.querySelector<HTMLButtonElement>('[data-lai]')!.onclick = () => location.reload(); } }
  };

  /* ---- Bản đồ nhỏ ---- */
  const vong = $<SVGPathElement>('.vong'), dai = vong.getTotalLength(), diem = $<SVGGElement>('[data-diem]'); let cham: SVGCircleElement[] = [];
  const veDiem = () => { diem.innerHTML = `${dao!.ban.map((b) => `<circle r="6" fill="${b.c.ng.d.ao}" class="ban"/>`).join('')}<circle r="9.500" class="be"/>`; cham = [...diem.querySelectorAll('circle')]; };
  const banDo = () => { const d = dao!.banDo(), dat = (x: SVGCircleElement, k: number) => { x.style.display = k < 0 ? 'none' : ''; if (k >= 0) { const p = vong.getPointAtLength(k * dai); x.setAttribute('cx', p.x.toFixed(1)); x.setAttribute('cy', p.y.toFixed(1)); } }; d.ban.forEach((k, i) => dat(cham[i], k)); dat(cham[d.ban.length], d.be); };

  /* ---- Vòng lặp ---- */
  const size = () => { const r = el.getBoundingClientRect(); if (!r.width) return; w = r.width; h = r.height; q = netVe(w, h); fg.width = Math.round(w * q); fg.height = Math.round(h * q); K?.co(w, h); };
  let nhipDo = 0;
  const loop = createLoop((dt, thieu) => {
    if (!dao || !K) return; t += dt; xenBai(dt); phong.nhip(dt, w, h); K.phong = phong.z; const l = Math.hypot(joy.x, joy.y); if (l > 0.2) daDi = true;
    for (let con = thieu; con > 0.001; con -= 0.05) dao.nhip(Math.min(0.05, con), joy.x, joy.y); dao.nhip(dt, joy.x, joy.y); dao.ve(dt);
    c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); veJoy(c, w, h, joy, !daDi, t, 6); dao.veTren(c, st, dt); if (++nhipDo % 6 === 0) banDo(); nut.classList.toggle('moi', !daBam && t > 1.5);
  }, () => { K?.cham(); size(); });

  /* ---- Tay bấm ---- */
  /** Đang giữ nút nào thì ghi lại, để mất ngón, mở bảng hay ẩn trang là thả hết. */ const nhaNut = new Set<() => void>();
  const ngon = new Map<number, 1>(); let soCham = 0, lucCham = 0; const coCham = 'ontouchstart' in window, dangChoi = () => over.hidden && !!dao;
  function buong() { ngon.clear(); joy.up(); for (const f of nhaNut) f(); }
  const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const down = (e: PointerEvent) => {
    unlockAudio(); if (!dangChoi() || (e.target as Element).closest('button, a')) return; if (!loop.running) loop.start();
    if (ngon.size && (e.pointerType === 'mouse' || !coCham ? e.isPrimary : !soCham && e.timeStamp - lucCham > 50)) buong(); lucCham = e.timeStamp; if (ngon.size) return; ngon.set(e.pointerId, 1); try { el.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } joy.down(...at(e));
  };
  const move = (e: PointerEvent) => { if (ngon.has(e.pointerId)) joy.move(...at(e)); }, up = (e: PointerEvent) => { unlockAudio(); if (ngon.delete(e.pointerId)) joy.up(); };
  const dem = (e: TouchEvent) => { soCham = e.touches.length; if (!soCham && ngon.size) setTimeout(() => { if (!soCham) buong(); }, 80); }, chan = (e: Event) => e.preventDefault();
  const bam = () => { if (!dangChoi()) return; if (!loop.running) loop.start(); daBam = true; dao!.bam(); };
  const giu = new Set<string>(), key = (e: KeyboardEvent) => {
    const huong = PHIM[e.code], co = e.key === '+' || e.key === '=' ? 1 : e.key === '-' || e.key === '_' ? -1 : 0; if (co && dangChoi()) { if (e.type === 'keydown') phong.nac(e.repeat ? co * 0.25 : co); return; }
    if (huong) { if (e.type === 'keyup') giu.delete(e.code); else if (dangChoi()) { giu.add(e.code); e.preventDefault(); unlockAudio(); } const v = [...giu].reduce((s, k) => [s[0] + PHIM[k][0], s[1] + PHIM[k][1]], [0, 0]); joy.phim(Math.sign(v[0]), Math.sign(v[1])); return; }
    if (e.code !== 'Space' || !dangChoi()) return; if ((e.target as Element).closest?.('a')) return; e.preventDefault(); if (e.type === 'keydown' && !e.repeat) { unlockAudio(); bam(); }
  };
  const an = () => { if (document.hidden) { loop.stop(); buong(); giu.clear(); joy.phim(0, 0); } else if (dangChoi()) loop.start(); };
  /** Nút giữ được: nhấn thì gọi `xuong`, nhấc ngón, trượt mất ngón hay bị ngắt đều gọi `len` đúng một lần. */
  const nutGiu = (n: HTMLButtonElement, xuong: () => void, len: () => void) => {
    let id: number | null = null; const nha = () => { if (id === null) return; id = null; nhaNut.delete(nha); n.classList.remove('an'); len(); };
    n.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); unlockAudio(); if (!dangChoi()) return; nha(); id = e.pointerId; nhaNut.add(nha); n.classList.add('an'); try { n.setPointerCapture(e.pointerId); } catch { /* ngón đã nhấc */ } xuong(); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) n.addEventListener(k, (e) => { if (e.pointerId === id) nha(); });
  };
  nutGiu(nut, () => { bam(); dao!.giuNut(true); }, () => dao?.giuNut(false));
  $<HTMLElement>('[data-phu]').innerHTML = (L0.phu ?? []).map((p) => `<button>${p.hinh}<b>${p.ten}</b></button>`).join(''); root.querySelectorAll<HTMLButtonElement>('[data-phu] button').forEach((n, i) => { nutGiu(n, () => { if (!loop.running) loop.start(); dao!.bamPhu(i, true); }, () => dao?.bamPhu(i, false)); n.onclick = (e) => { if (!e.detail && e.isTrusted && dangChoi()) { dao!.bamPhu(i, true); dao!.bamPhu(i, false); } }; }); nut.onclick = (e) => { if (!e.detail && e.isTrusted && document.activeElement === nut) bam(); };
  $<HTMLButtonElement>('[data-nhac]').onclick = () => { unlockAudio(); sfx.tap(); if (!dangChoi()) return; baiSo++; tuDoi = false; batNhac(true); };
  $<HTMLButtonElement>('[data-canh-khac]').onclick = () => { unlockAudio(); sfx.tap(); if (dangChoi()) moBang(); };
  $<HTMLButtonElement>('[data-anh]').onclick = () => {
    if (!dangChoi()) return; sfx.pickup(); const W = Math.min(1600, Math.round(fg.width)), H = Math.round((W * h) / w), a = document.createElement('canvas'); a.width = W; a.height = H; const g = a.getContext('2d')!; K!.chup(g, W, H); const co = Math.max(20, W * 0.045); g.fillStyle = 'rgba(255,253,246,.94)'; g.strokeStyle = INK; g.lineWidth = co * 0.12; chuTo(g, `${ten} đi khắp làng`, W / 2, H - co * 2.5, co, '#ffd23f'); chuTo(g, `${m.ten}, ${CANH_LANG[nho.canh].ten.toLowerCase()}`, W / 2, H - co * 1.2, co * 0.72, '#fffdf6'); luuAnh(a.toDataURL('image/jpeg', 0.9), `xom-nho-${id}-${CANH_LANG[nho.canh].id}.jpg`, { tu: false });
  };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', chan); scene.addEventListener('touchstart', chan, { passive: false });
  el.addEventListener('wheel', (e) => { if (!dangChoi()) return; e.preventDefault(); phong.lan(e.deltaMode ? e.deltaY * 30 : e.deltaY); }, { passive: false });
  for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) document.addEventListener(k, dem, { passive: true, capture: true }); addEventListener('keydown', key); addEventListener('keyup', key); document.addEventListener('visibilitychange', an);
  const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (r.width !== w || r.height !== h) size(); }); ro.observe(el); size(); batNhac(); moBang();
  if (!save.xem[`dao/${id}`]) { save.xem[`dao/${id}`] = true; persist(); } if (import.meta.env.DEV) Object.assign(window, { __dao: () => ({ dao, K, loai, vao, nho, phong, joy, yeu: mayYeu() }) });
  return () => {
    gone = true; loop.stop(); clearTimeout(henNhac); thoiDoc(); roiTro(); ro.disconnect(); for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) document.removeEventListener(k, dem, { capture: true }); removeEventListener('keydown', key); removeEventListener('keyup', key); document.removeEventListener('visibilitychange', an); dao?.don(); K?.stop();
  };
}
