// Bàn thủ công: mỗi món là một chuỗi việc tay khác nhau (chọn giấy, cắt, gập, phết hồ, dán, tô, đục, nặn).
// Không tính giờ, không có thua. Làm xong thì mang món đồ của mình ra chơi trong cảnh 3D.
import { porch } from '../art/banners.ts';
import { INK, type Ctx } from '../art/figures.ts';
import { veNutAm } from '../am-luong.ts';
import { hieuThang } from '../am/hieu.ts';
import { phat, sfx, unlockAudio } from '../audio.ts';
import { linkOf, monOf } from '../content.ts';
import { coGiong, doc, thoiDoc } from '../giong.ts';
import { createLoop, netVe } from '../engine/loop.ts';
import { clamp } from '../engine/util.ts';
import { luuAnh } from '../luu-anh.ts';
import { record } from '../store.ts';
import { backIcon } from '../ui.ts';
import { CO, GIAY, HINH, MAU, TAU, baiMoi, but, cucBot, dongDau, giay, lop, type Bai, type XY } from './do-nghe.ts';
import { giuBai } from './giu.ts';
import { cat as catTu } from './tu.ts';

export interface Manh { ve(c: Ctx, b: Bai): void; tu: XY; den: XY; goc?: number; co?: number }
export type Vung = { p: Path2D; eo?: boolean };
/** Vùng làm việc có thể đổi theo lựa chọn trước đó của bé, như khuôn mặt nạ hay bức tranh. */
type V = Vung | ((b: Bai) => Vung);
export type Cu =
  | { k: 'chon'; o: string; loai: 'giay' | 'mau' | 'hinh'; tu: string[]; ten?: Record<string, string>; ve?: (c: Ctx, id: string) => void }
  | { k: 'cat'; net: XY[][]; tay?: 'keo' | 'day' | 'xe' }
  | { k: 'gap'; lan: [XY, XY][] }
  | { k: 'phet'; vung: V; lop: string; mau: string | ((b: Bai) => string); co?: number; tay?: 'choi' | 'tay' }
  | { k: 'dan'; manh: Manh[] }
  | { k: 'to'; lop: string; vung: V; net?: (c: Ctx, b: Bai) => void; do?: ('sap' | 'nuoc' | 'xo' | 'dan' | 'nhu' | 'tay')[]; mau?: string[] }
  | { k: 'xe'; lop: string; vung: V; giay: string[] }
  | { k: 'duc'; vung: V; it: number }
  | { k: 'quan'; tam: XY; r: number; vong: number }
  | { k: 'go'; lan: number; tai: XY; tieng?: 'dap' | 'go' | 'gio' }
  | { k: 'nan'; mau: string[] };
export interface Buoc {
  loi: string; cu: Cu;
  /** Vẽ món đồ trong lúc làm bước này, `k` đi từ 0 đến 1. */
  ve(c: Ctx, b: Bai, k: number, t: number): void;
}
export interface MonThuCong { id: string; xong: string; dong: string; buoc: Buoc[] }

const DO_TO = { sap: 'Bút sáp', nuoc: 'Màu nước', xo: 'Đổ màu', dan: 'Dán hình', nhu: 'Kim tuyến', tay: 'Tẩy' } as const;
type DoTo = keyof typeof DO_TO;
const thu = document.createElement('canvas').getContext('2d')!;
const trong = (v: Vung, p: XY) => thu.isPointInPath(v.p, p[0], p[1], v.eo ? 'evenodd' : 'nonzero');
const cach = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Các điểm rải đều trong vùng, để biết bé đã phết kín chưa. */
function rai(v: Vung, d = 0.085) { const o: XY[] = []; for (let y = -1.08; y <= 1.08; y += d) for (let x = -1.08; x <= 1.08; x += d) if (trong(v, [x, y])) o.push([x, y]); return o; }
function chia(path: XY[], gap = 0.025) { const o: XY[] = [path[0]]; for (let i = 1; i < path.length; i++) { const n = Math.max(1, Math.ceil(cach(path[i - 1], path[i]) / gap)); for (let k = 1; k <= n; k++) o.push([path[i - 1][0] + ((path[i][0] - path[i - 1][0]) * k) / n, path[i - 1][1] + ((path[i][1] - path[i - 1][1]) * k) / n]); } return o; }

export async function banThuCong(root: HTMLElement, id: string) {
  const { MON } = await import('./mon.ts'), mon = MON[id], m = monOf('lam', id)!; if (!root.isConnected) return;
  root.innerHTML = `
    <main class="ban">
      <header class="ban-top"><a class="round" href="${linkOf('lam', id)}" aria-label="Quay lại">${backIcon}</a><div><b>${m.ten}</b><span class="bar" data-bar role="img"></span></div><button class="round" data-am></button></header>
      <div class="mat" data-mat><canvas class="nen"></canvas><canvas class="viec" aria-label="Bàn làm ${m.ten}"></canvas><canvas class="ba" hidden></canvas><button class="xoay-vong" data-vong hidden aria-label="Đi một vòng quanh cảnh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13.500C5 17 8.200 19 12 19s7.500-2.200 7.500-5.200S16.200 9 12 9c-1.300 0-2.500.2-3.600.6" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/><path d="M10.500 5.500L6.700 9.900l5 2.600z" fill="currentColor"/></svg><b>360°</b></button><p class="dan" data-loi aria-live="polite"></p></div>
      <div class="khay" data-khay></div>
    </main>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const mat = $('[data-mat]'), nen = $<HTMLCanvasElement>('.nen'), viec = $<HTMLCanvasElement>('.viec'), khay = $('[data-khay]'), loi = $('[data-loi]'), bar = $('[data-bar]');
  const c = viec.getContext('2d')!; let w = 0, h = 0, q = 1;
  let b: Bai = baiMoi(), n = 0, k = 0, t = 0, tay: XY | null = null, giu = false, nghi = 0, choi: { stop(): void } | null = null, gone = false;
  // Trạng thái riêng của từng việc
  let vung: Vung = { p: new Path2D() }, net: XY[][] = [], lan = 0, idx = 0, diem: XY[] = [], phu = new Set<number>(), goc = 0, xoay = 0, manh: { x: number; y: number; o: boolean }[] = [], cam = -1, truoc: XY | null = null, nhip = 0;
  let doTo: DoTo = 'sap', mau = MAU[0], co = 0.05, hinh = 'sao', to: string = 'bao', luu: HTMLCanvasElement[] = [], chan: Uint8Array | null = null, boi = 0.07;

  veNutAm();
  const u = () => Math.min(w * 0.435, (h - 96) * 0.44), giua = (): XY => [w / 2, 74 + (h - 74) / 2];
  const ve = (x: number, y: number): XY => { const [gx, gy] = giua(); return [(x - gx) / u(), (y - gy) / u()]; };
  const px = (p: XY): XY => { const [gx, gy] = giua(); return [gx + p[0] * u(), gy + p[1] * u()]; };
  const size = () => { w = mat.clientWidth; h = mat.clientHeight; if (!w || !h) return; q = netVe(w, h); for (const el of [nen, viec]) { el.width = Math.round(w * q); el.height = Math.round(h * q); } const g = nen.getContext('2d')!; g.setTransform(q, 0, 0, q, 0, 0); porch(g, w, h, 58); if (!loop.running) khung(0); };

  /* ---- Bước ---- */
  const buoc = () => mon.buoc[n];
  const vaoBuoc = () => {
    k = lan = idx = xoay = 0; giu = false; tay = null; cam = -1; phu = new Set(); luu = []; chan = null; const s = buoc(), cu = s.cu;
    loi.textContent = s.loi; bar.innerHTML = mon.buoc.map((_, i) => `<i class="${i < n ? 'done' : i === n ? 'on' : ''}"></i>`).join(''); bar.setAttribute('aria-label', `Bước ${n + 1} trên ${mon.buoc.length}`);
    if ('vung' in cu) vung = typeof cu.vung === 'function' ? cu.vung(b) : cu.vung;
    if (cu.k === 'cat') net = cu.net.map((x) => chia(x));
    if (cu.k === 'phet') { diem = rai(vung); but(b, cu.lop); }
    if (cu.k === 'xe') { diem = rai(vung, 0.1); but(b, cu.lop); to = cu.giay[0]; }
    if (cu.k === 'dan') manh = cu.manh.map((x) => ({ x: x.tu[0], y: x.tu[1], o: false }));
    if (cu.k === 'chon') b.o[cu.o] ??= cu.tu[0];
    if (cu.k === 'to') { but(b, cu.lop); doTo = cu.do?.[0] ?? 'sap'; mau = (cu.mau ?? MAU)[0]; }
    if (cu.k === 'nan') { mau = cu.mau[0]; boi = 0.12; }
    veKhay(); doc(n && n % 3 === 0 ? ['Đẹp rồi!', s.loi] : s.loi, { tre: 0.15 });
  };
  const xong = () => {
    if (nghi > 0) return; nghi = 0.55; k = 1; giu = false; sfx.home(); sao(); loi.textContent = 'Đẹp rồi!';
    setTimeout(() => { if (gone) return; n++; nghi = 0; if (n < mon.buoc.length) vaoBuoc(); else ketThuc(); }, 560);
  };
  const lui = () => { sfx.tap(); if (n === 0) return; n--; const cu = buoc().cu; if (cu.k === 'phet' || cu.k === 'xe') delete b.lop[cu.lop]; if (cu.k === 'duc') b.lo = []; vaoBuoc(); };

  /* ---- Khay dưới bàn: giấy, màu, hình dán ---- */
  const nutBuoc = (chu: string, tat = false) => `<div class="ban-nut">${n ? `<button class="round" data-lui aria-label="Làm lại bước trước">${backIcon}</button>` : ''}<button class="btn main" data-xong ${tat ? 'disabled' : ''}>${chu}</button></div>`;
  const veKhay = () => {
    const cu = buoc().cu; let html = '';
    const mauSac = (ds: string[]) => `<div class="hang mau">${ds.map((x) => `<button data-mau="${x}" class="${x === mau ? 'on' : ''}" style="--m:${x}" aria-label="Màu ${x}"></button>`).join('')}</div>`;
    if (cu.k === 'chon') html = `<div class="hang o">${cu.tu.map((x) => `<button data-chon="${x}" class="${b.o[cu.o] === x ? 'on' : ''}"><canvas width="112" height="112"></canvas><small>${cu.ten?.[x] ?? GIAY[x]?.ten ?? HINH[x]?.ten ?? ''}</small></button>`).join('')}</div>${nutBuoc('Lấy cái này')}`;
    else if (cu.k === 'to') { const ds = cu.do ?? (['sap', 'nuoc', 'xo', 'dan', 'nhu', 'tay'] as DoTo[]); html = `${ds.length > 1 ? `<div class="hang do">${ds.map((x) => `<button data-do="${x}" class="${x === doTo ? 'on' : ''}">${DO_TO[x]}</button>`).join('')}</div>` : ''}${doTo === 'dan' ? `<div class="hang o nho">${Object.keys(HINH).map((x) => `<button data-hinh="${x}" class="${x === hinh ? 'on' : ''}" aria-label="${HINH[x].ten}"><canvas width="88" height="88"></canvas></button>`).join('')}</div>` : ''}${doTo === 'tay' || doTo === 'nhu' ? '' : mauSac(cu.mau ?? MAU)}<div class="ban-nut">${n ? `<button class="round" data-lui aria-label="Làm lại bước trước">${backIcon}</button>` : ''}<button class="btn" data-boi ${luu.length ? '' : 'disabled'}>Bỏ nét</button><button class="btn main" data-xong>Xong</button></div>`; }
    else if (cu.k === 'xe') html = `<div class="hang o">${cu.giay.map((x) => `<button data-to="${x}" class="${x === to ? 'on' : ''}"><canvas width="112" height="112"></canvas><small>${GIAY[x].ten}</small></button>`).join('')}</div>${nutBuoc('Dán kín rồi', k < 1)}`;
    else if (cu.k === 'duc') html = nutBuoc(b.lo.length < cu.it ? `Đục thêm ${cu.it - b.lo.length} lỗ nữa` : `Xong, ${b.lo.length} lỗ`, b.lo.length < cu.it);
    else if (cu.k === 'nan') html = `${mauSac(cu.mau)}<div class="hang do">${([[0.05, 'Sợi nhỏ'], [0.085, 'Vừa'], [0.13, 'Cục to'], [0.2, 'Rất to']] as const).map(([r, x]) => `<button data-co="${r}" class="${Math.abs(boi - r) < 0.02 ? 'on' : ''}">${x}</button>`).join('')}</div><div class="ban-nut"><button class="btn" data-boi ${b.nan.length ? '' : 'disabled'}>Bỏ bớt</button><button class="btn main" data-xong ${b.nan.length < 3 ? 'disabled' : ''}>Xong</button></div>`;
    else html = n ? `<div class="ban-nut nhe"><button class="round" data-lui aria-label="Làm lại bước trước">${backIcon}</button><span>${mon.buoc[n + 1] ? `Tiếp theo: ${mon.buoc[n + 1].loi}` : 'Sắp xong rồi, ra chơi thôi!'}</span></div>` : `<div class="ban-nut nhe"><span>Cứ làm từ từ, không tính giờ đâu.</span></div>`;
    const cuon = khay.querySelector('.hang.mau, .hang.o')?.scrollLeft ?? 0; khay.innerHTML = html; const moi = khay.querySelector('.hang.mau, .hang.o'); if (moi) moi.scrollLeft = cuon;
    khay.querySelectorAll<HTMLButtonElement>('[data-chon],[data-to],[data-hinh]').forEach((el) => {
      const g = el.querySelector('canvas')!.getContext('2d')!, S = g.canvas.width, x = el.dataset.chon ?? el.dataset.to ?? el.dataset.hinh!; g.translate(S / 2, S / 2); g.scale(S / 2.3, S / 2.3); g.lineJoin = g.lineCap = 'round';
      if (cu.k === 'chon' && cu.ve) cu.ve(g, x); else if (GIAY[x] && !el.dataset.hinh) { g.fillStyle = giay(g, x, 0.7); g.fillRect(-1.2, -1.2, 2.4, 2.4); } else if (HINH[x]) dongDau(g, x, 0, 0, 0.92, 0, el.dataset.hinh ? mau : null); else { g.fillStyle = x; g.fillRect(-1.2, -1.2, 2.4, 2.4); }
      el.onclick = () => { unlockAudio(); sfx.tap(); if (cu.k === 'chon') b.o[cu.o] = x; else if (el.dataset.to) to = x; else hinh = x; veKhay(); };
    });
    khay.querySelectorAll<HTMLButtonElement>('[data-mau]').forEach((el) => { el.onclick = () => { unlockAudio(); sfx.tap(); mau = el.dataset.mau!; veKhay(); }; });
    khay.querySelectorAll<HTMLButtonElement>('[data-do]').forEach((el) => { el.onclick = () => { unlockAudio(); sfx.tap(); doTo = el.dataset.do as DoTo; veKhay(); }; });
    khay.querySelectorAll<HTMLButtonElement>('[data-co]').forEach((el) => { el.onclick = () => { unlockAudio(); sfx.tap(); boi = Number(el.dataset.co); veKhay(); }; });
    const on = (s: string, f: () => void) => { const el = khay.querySelector<HTMLButtonElement>(s); if (el) el.onclick = () => { unlockAudio(); f(); }; };
    on('[data-xong]', xong); on('[data-lui]', lui);
    on('[data-boi]', () => { sfx.scoop(); if (cu.k === 'nan') b.nan.pop(); else if (cu.k === 'to') { const cuLop = luu.pop(); if (cuLop) { const g = but(b, cu.lop); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CO, CO); g.drawImage(cuLop, 0, 0); g.restore(); } } veKhay(); });
  };

  /* ---- Tô màu ---- */
  const nho = (ten: string) => { const el = document.createElement('canvas'); el.width = el.height = CO; el.getContext('2d')!.drawImage(lop(b, ten), 0, 0); luu.push(el); if (luu.length > 12) luu.shift(); if (luu.length === 1) veKhay(); };
  const net2 = (cu: Extract<Cu, { k: 'to' }>, a: XY, z: XY) => {
    const g = but(b, cu.lop), l = Math.max(1, Math.ceil(cach(a, z) / 0.012)); g.save(); g.clip(vung.p, vung.eo ? 'evenodd' : 'nonzero');
    if (doTo === 'tay') { g.globalCompositeOperation = 'destination-out'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(...a); g.lineTo(z[0] + 0.001, z[1]); g.stroke(); }
    else if (doTo === 'nuoc') { g.globalAlpha = 0.34; g.strokeStyle = mau; g.lineWidth = co * 3.4; g.beginPath(); g.moveTo(...a); g.lineTo(z[0] + 0.001, z[1]); g.stroke(); }
    else if (doTo === 'nhu') { for (let i = 0; i < 5; i++) { const x = z[0] + (Math.random() - 0.5) * 0.2, y = z[1] + (Math.random() - 0.5) * 0.2, r = 0.008 + Math.random() * 0.016; g.fillStyle = ['#ffe27a', '#fff6cf', '#f0b52f', '#ffd1e0', '#c9f0ff'][Math.floor(Math.random() * 5)]; g.beginPath(); g.moveTo(x, y - r * 1.6); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.6); g.lineTo(x - r, y); g.fill(); } }
    else { g.strokeStyle = mau; g.globalAlpha = 0.72; g.lineWidth = co * 0.42; for (let i = 0; i < 4; i++) { const o = (i - 1.5) * co * 0.36; g.beginPath(); for (let j = 0; j <= l; j++) { const x = a[0] + ((z[0] - a[0]) * j) / l, y = a[1] + ((z[1] - a[1]) * j) / l; g.lineTo(x + o + (Math.random() - 0.5) * 0.012, y + o * 0.6 + (Math.random() - 0.5) * 0.012); } g.stroke(); } }
    g.restore();
  };
  /** Đổ màu lan tới nét mực thì dừng. */
  const xo = (cu: Extract<Cu, { k: 'to' }>, p: XY) => {
    const S = CO; if (!chan) { const el = document.createElement('canvas'); el.width = el.height = S; const g = el.getContext('2d', { willReadFrequently: true })!; g.setTransform(...((m) => [m.a, m.b, m.c, m.d, m.e, m.f] as const)(but(b, cu.lop).getTransform())); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#0f0'; g.fill(vung.p, vung.eo ? 'evenodd' : 'nonzero'); g.strokeStyle = INK; const giuFill = g.fill.bind(g); g.fill = (() => {}) as typeof giuFill; cu.net?.(g, b); g.fill = giuFill; const d = g.getImageData(0, 0, S, S).data; chan = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) chan[i] = d[i * 4 + 1] > 170 && d[i * 4] < 90 ? 0 : d[i * 4 + 3] > 0 ? 2 : 1; }
    const m = but(b, cu.lop).getTransform(), x0 = Math.round(p[0] * m.a + m.e), y0 = Math.round(p[1] * m.d + m.f); if (x0 < 0 || y0 < 0 || x0 >= S || y0 >= S || chan[y0 * S + x0]) return false;
    const seen = new Uint8Array(S * S), st = [y0 * S + x0]; seen[st[0]] = 1; const kin: number[] = [];
    while (st.length) { const i = st.pop()!; kin.push(i); const x = i % S; for (const j of [x ? i - 1 : -1, x < S - 1 ? i + 1 : -1, i - S, i + S]) if (j >= 0 && j < S * S && !seen[j] && !chan[j]) { seen[j] = 1; st.push(j); } }
    const g = but(b, cu.lop), im = g.getImageData(0, 0, S, S), dd = im.data, v = parseInt(mau.slice(1), 16), R = v >> 16, G = (v >> 8) & 255, B = v & 255, dat = (i: number) => { dd[i * 4] = R; dd[i * 4 + 1] = G; dd[i * 4 + 2] = B; dd[i * 4 + 3] = 255; };
    for (const i of kin) { dat(i); for (const j of [i - 1, i + 1, i - 2, i + 2, i - S, i + S, i - S * 2, i + S * 2]) if (j >= 0 && j < S * S && chan[j] === 2) dat(j); }
    g.putImageData(im, 0, 0); return true;
  };
  const giayVun = (cu: Extract<Cu, { k: 'xe' }>, p: XY) => { const g = but(b, cu.lop), s = 0.15 + Math.random() * 0.07, a0 = Math.random() * TAU, pts = Array.from({ length: 7 }, (_, i) => { const a = a0 + (i / 7) * TAU, r = s * (0.72 + Math.random() * 0.5); return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r] as XY; }); g.save(); g.clip(vung.p, vung.eo ? 'evenodd' : 'nonzero'); g.beginPath(); for (const x of pts) g.lineTo(...x); g.closePath(); g.shadowColor = 'rgba(43,29,21,.35)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.fillStyle = giay(g, to, 0.36); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.012; g.stroke(); g.restore(); };

  /* ---- Tay bé trên bàn ---- */
  const phetToi = (p: XY, R: number) => { diem.forEach((d, i) => { if (!phu.has(i) && cach(d, p) < R) phu.add(i); }); k = clamp(phu.size / diem.length / 0.94, 0, 1); };
  const diTheo = (p: XY) => { // cắt, xé, xâu dây: lưỡi kéo tự bám nét
    const d = net[lan]; if (!d) return; let best = -1, bd = 0.2; for (let i = idx; i <= Math.min(d.length - 1, idx + 14); i++) { const x = cach(d[i], p); if (x < bd) { bd = x; best = i; } }
    if (best > idx) { idx = best; if ((nhip += 1) % 5 === 0 && !phat('cat', { to: 0.7 })) sfx.tick(); } k = (lan + idx / (d.length - 1)) / net.length;
    if (idx >= d.length - 2) { lan++; idx = 0; sfx.pickup(); if (lan >= net.length) xong(); else giu = cach(net[lan][0], p) < 0.16; }
  };
  const xuong = (x: number, y: number) => {
    if (nghi > 0 || choi) return; const cu = buoc().cu, p = ve(x, y); tay = p; giu = true; truoc = p; unlockAudio();
    if (cu.k === 'to') { if (doTo !== 'dan' && doTo !== 'xo') { nho(cu.lop); net2(cu, p, p); if (!phat('chai', { to: 0.8 })) sfx.scoop(); } else if (trong(vung, p)) { nho(cu.lop); if (doTo === 'xo') { if (xo(cu, p)) sfx.splash(); else luu.pop(); } else { const g = but(b, cu.lop); g.save(); g.clip(vung.p, vung.eo ? 'evenodd' : 'nonzero'); dongDau(g, hinh, p[0], p[1], 0.17, (Math.random() - 0.5) * 0.6, mau); g.restore(); if (!phat('dong')) sfx.pickup(); } } }
    else if (cu.k === 'cat') { giu = cach(net[lan][idx], p) < 0.24; if (giu) phat('cat', { to: 0.8 }); }
    else if (cu.k === 'gap') giu = cach(cu.lan[lan][0], p) < 0.4;
    else if (cu.k === 'dan') { let bd = 0.42; cam = -1; manh.forEach((a, i) => { const d = cach([a.x, a.y], p); if (!a.o && d < bd) { bd = d; cam = i; } }); if (cam >= 0) sfx.pickup(); }
    else if (cu.k === 'quan') goc = Math.atan2(p[1] - cu.tam[1], p[0] - cu.tam[0]);
    else if (cu.k === 'go') { lan++; k = lan / cu.lan; nhip = 1; if (cu.tieng === 'dap') { if (!phat('nan')) sfx.slap(0.8); phat('dap', { to: 0.5 }); } else if (cu.tieng === 'gio') sfx.whoosh(); else if (!phat('bua', { to: 0.8 })) sfx.clack(0.8); const [X, Y] = px(cu.tai); bui(X, Y, 6); if (lan >= cu.lan) xong(); }
    else if (cu.k === 'duc') { if (trong(vung, p) && b.lo.every((o) => cach(o, p) > 0.062) && b.lo.length < 90) { b.lo.push(p); if (!phat('duc')) sfx.clack(1); veKhay(); } }
    else if (cu.k === 'xe') { if (trong(vung, p)) { giayVun(cu, p); phetToi(p, 0.17); if (!phat('xe')) sfx.scoop(); if (k >= 1) veKhay(); } }
    else if (cu.k === 'phet') keoToi(p);
  };
  const keoToi = (p: XY) => {
    const cu = buoc().cu, a = truoc ?? p; tay = p; if (nghi > 0) return;
    if (cu.k === 'phet') { const R = cu.co ?? 0.15, g = but(b, cu.lop), m = typeof cu.mau === 'string' ? cu.mau : cu.mau(b); g.save(); g.clip(vung.p, vung.eo ? 'evenodd' : 'nonzero'); g.strokeStyle = m; g.lineWidth = R * 1.8; g.beginPath(); g.moveTo(...a); g.lineTo(p[0] + 0.001, p[1]); g.stroke(); g.restore(); const d = Math.ceil(cach(a, p) / 0.06) || 1; for (let i = 0; i <= d; i++) phetToi([a[0] + ((p[0] - a[0]) * i) / d, a[1] + ((p[1] - a[1]) * i) / d], R); if ((nhip += 1) % 11 === 0 && !phat('ho', { to: 0.55 })) sfx.scoop(); if (k >= 1) { g.save(); g.fillStyle = m; g.fill(vung.p, vung.eo ? 'evenodd' : 'nonzero'); g.restore(); xong(); } }
    else if (cu.k === 'cat') { const d = Math.ceil(cach(a, p) / 0.03) || 1, o = n; for (let i = 1; i <= d && giu && n === o && nghi <= 0; i++) diTheo([a[0] + ((p[0] - a[0]) * i) / d, a[1] + ((p[1] - a[1]) * i) / d]); }
    else if (cu.k === 'gap') { const [f, z] = cu.lan[lan], L = cach(f, z), e = clamp(((p[0] - f[0]) * (z[0] - f[0]) + (p[1] - f[1]) * (z[1] - f[1])) / (L * L), 0, 1); k = (lan + e) / cu.lan.length; if (e > 0.93) { lan++; k = lan / cu.lan.length; giu = false; if (!phat('gap')) sfx.slap(0.3); if (lan >= cu.lan.length) xong(); } }
    else if (cu.k === 'dan' && cam >= 0) { manh[cam].x += p[0] - a[0]; manh[cam].y += p[1] - a[1]; }
    else if (cu.k === 'quan') { let d = Math.atan2(p[1] - cu.tam[1], p[0] - cu.tam[0]) - goc; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; goc += d; const cuXoay = xoay; if (Math.abs(d) < 1.4) xoay += Math.abs(d); if (Math.floor(xoay / 1.6) !== Math.floor(cuXoay / 1.6) && !phat('day', { to: 0.8 })) sfx.creak(); k = clamp(xoay / (cu.vong * TAU), 0, 1); if (k >= 1) xong(); }
    else if (cu.k === 'to' && doTo !== 'dan' && doTo !== 'xo') net2(cu, a, p);
    else if (cu.k === 'xe' && cach(a, p) > 0.13 && trong(vung, p)) { giayVun(cu, p); phetToi(p, 0.17); if (!phat('xe')) sfx.scoop(); if (k >= 1) veKhay(); } else if (cu.k === 'xe') return;
    else if (cu.k === 'nan') { return; }
    truoc = p;
  };
  const len = () => {
    if (!giu) return; const cu = buoc()?.cu; giu = false; if (!cu || nghi > 0) return;
    if (cu.k === 'dan' && cam >= 0) { const a = manh[cam], z = cu.manh[cam].den; if (cach([a.x, a.y], z) < 0.34) { a.x = z[0]; a.y = z[1]; a.o = true; if (!phat('dong', { to: 0.8 })) sfx.clack(0.7); phat('ho', { to: 0.4, tre: 0.05 }); const [X, Y] = px(z); bui(X, Y, 5); } k = manh.filter((x) => x.o).length / manh.length; cam = -1; if (k >= 1) xong(); }
    if (cu.k === 'gap') k = lan / cu.lan.length;
    if (cu.k === 'nan' && truoc && tay) { b.nan.push({ a: truoc, b: cach(truoc, tay) < 0.03 ? truoc : tay, r: boi, mau }); if (b.nan.length > 60) b.nan.shift(); if (!phat('nan', { to: 0.8 })) sfx.slap(0.2); veKhay(); }
    truoc = null;
  };

  /* ---- Bụi sáng khi làm được một bước ---- */
  const hat = Array.from({ length: 40 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, t: 9, m: '' })); let ih = 0;
  const bui = (x: number, y: number, sl: number) => { for (let i = 0; i < sl; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 130; Object.assign(hat[(ih = (ih + 1) % hat.length)], { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, m: ['#ffd23f', '#fffdf6', '#e5684f', '#7cc04f'][i % 4] }); } };
  const sao = () => { const [x, y] = giua(); bui(x, y, 26); };

  /* ---- Vẽ ---- */
  const khung = (dt: number) => {
    t += dt; nhip *= buoc()?.cu.k === 'go' ? Math.exp(-dt * 7) : 1; if (n >= mon.buoc.length) return; const s = buoc(), cu = s.cu, U = u(), [gx, gy] = giua();
    c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); c.save(); c.translate(gx, gy); if (cu.k === 'go') { c.translate(0, nhip * 5); c.scale(1 + nhip * 0.03, 1 - nhip * 0.05); } c.scale(U, U); c.lineJoin = c.lineCap = 'round';
    s.ve(c, b, k, t);
    if (cu.k === 'dan') for (const [i, a] of manh.entries()) { const g = cu.manh[i]; if (!a.o) { c.save(); c.globalAlpha = 0.24 + Math.sin(t * 4) * 0.08; c.translate(...g.den); c.rotate(g.goc ?? 0); g.ve(c, b); c.restore(); } }
    if (cu.k === 'dan') for (const [i, a] of manh.entries()) { const g = cu.manh[i], bay = !a.o && cam !== i ? Math.sin(t * 3 + i) * 0.012 : 0; c.save(); c.translate(a.x, a.y + bay); c.rotate(g.goc ?? 0); const z = cam === i ? 1.06 : 1; c.scale(z, z); if (!a.o) { c.shadowColor = 'rgba(43,29,21,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 5; } g.ve(c, b); c.restore(); }
    if (cu.k === 'nan' && giu && truoc && tay) cucBot(c, { a: truoc, b: cach(truoc, tay) < 0.03 ? truoc : tay, r: boi, mau });
    c.restore(); if (nghi <= 0) goi(cu, U);
    for (const a of hat) { if (a.t > 0.7) continue; a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 240 * dt; c.globalAlpha = 1 - a.t / 0.7; c.fillStyle = a.m; c.beginPath(); c.arc(a.x, a.y, 4, 0, TAU); c.fill(); } c.globalAlpha = 1;
  };
  /** Bàn tay và nét chỉ dẫn. */
  const goi = (cu: Cu, U: number) => {
    c.lineCap = c.lineJoin = 'round';
    if (cu.k === 'cat' && net[lan]) {
      const d = net[lan]; c.setLineDash([9, 8]); c.strokeStyle = '#fffdf6'; c.lineWidth = 6; c.beginPath(); for (let i = idx; i < d.length; i++) c.lineTo(...px(d[i])); c.stroke(); c.strokeStyle = '#c23a24'; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
      const a = px(d[idx]), z = d[Math.min(d.length - 1, idx + 3)], y = d[Math.max(0, idx - 1)]; dungCu(a[0], a[1], cu.tay ?? 'keo', Math.atan2(z[1] - y[1], z[0] - y[0])); if (!giu) { const g = px(d[Math.min(d.length - 1, idx + Math.floor(((t * 0.6) % 1) * Math.min(26, d.length)))]); ban(g[0] + 8, g[1] + 8); }
    } else if (cu.k === 'gap' && cu.lan[lan]) { const [f, z] = cu.lan[lan], a = px(f), g = px(z), e = (t * 0.7) % 1; mui(a, g); if (!giu) ban(a[0] + (g[0] - a[0]) * e, a[1] + (g[1] - a[1]) * e); }
    else if (cu.k === 'dan' && cam < 0) { const i = manh.findIndex((x) => !x.o); if (i >= 0) { const a = px([manh[i].x, manh[i].y]), g = px(cu.manh[i].den), e = (t * 0.6) % 1; ban(a[0] + (g[0] - a[0]) * e, a[1] + (g[1] - a[1]) * e); } }
    else if (cu.k === 'quan') { const [x, y] = px(cu.tam), r = cu.r * U, a = giu ? goc : t * 2.6; c.strokeStyle = 'rgba(255,253,246,.7)'; c.lineWidth = 13; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = '#1f6f66'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); ban(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    else if (cu.k === 'phet') { if (giu && tay) dungCu(...px(tay), cu.tay ?? 'choi', 0); else { const d = diem.find((_, i) => !phu.has(i)); if (d) { const [x, y] = px(d); dungCu(x + Math.sin(t * 4) * 16, y, cu.tay ?? 'choi', 0); } } tienDo(k); }
    else if (cu.k === 'xe') { tienDo(k); if (!giu && k < 1) { const d = diem.find((_, i) => !phu.has(i)); if (d) { const [x, y] = px(d); ban(x, y + Math.abs(Math.sin(t * 4)) * 10); } } }
    else if (cu.k === 'go') { const [x, y] = px(cu.tai); ban(x, y - 12 + Math.abs(Math.sin(t * 5)) * 16); for (let i = 0; i < cu.lan; i++) { c.fillStyle = i < lan ? '#1f6f66' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(w / 2 + (i - (cu.lan - 1) / 2) * 22, h - 16, 7, 0, TAU); c.fill(); c.stroke(); } }
    else if (cu.k === 'duc' && giu && tay) dungCu(...px(tay), 'dinh', 0); else if (cu.k === 'duc' && !b.lo.length) ban(...px([0, 0]));
    else if (cu.k === 'to' && giu && tay && doTo !== 'dan' && doTo !== 'xo') dungCu(...px(tay), doTo === 'tay' ? 'tay' : 'but', 0);
    else if (cu.k === 'nan' && !b.nan.length && !giu) { const e = (t * 0.6) % 1, a = px([-0.25, 0.1]), g = px([0.25, 0.1]); mui(a, g); ban(a[0] + (g[0] - a[0]) * e, a[1]); }
  };
  const tienDo = (v: number) => { const L = Math.min(230, w * 0.6), x = w / 2 - L / 2, y = h - 24; c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(x, y, L, 14, 7); c.fill(); c.stroke(); c.fillStyle = '#1f6f66'; c.beginPath(); c.roundRect(x + 2, y + 2, Math.max(10, (L - 4) * v), 10, 5); c.fill(); };
  const mui = (a: XY, z: XY) => { const g = Math.atan2(z[1] - a[1], z[0] - a[0]); for (const [m, l] of [['#fffdf6', 9], ['#c23a24', 5]] as const) { c.strokeStyle = m; c.lineWidth = l; c.beginPath(); c.moveTo(...a); c.lineTo(...z); c.moveTo(z[0] - Math.cos(g - 0.5) * 17, z[1] - Math.sin(g - 0.5) * 17); c.lineTo(...z); c.lineTo(z[0] - Math.cos(g + 0.5) * 17, z[1] - Math.sin(g + 0.5) * 17); c.stroke(); } };
  const ban = (x: number, y: number) => { c.save(); c.translate(x, y); c.rotate(-0.35); c.fillStyle = '#f0c092'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-5, -2, 10, 28, 5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-7, 17, 26, 20, 8); c.fill(); c.stroke(); c.restore(); };
  const dungCu = (x: number, y: number, k: 'keo' | 'day' | 'xe' | 'choi' | 'tay' | 'dinh' | 'but', dir: number) => {
    c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round';
    if (k === 'keo') { c.rotate(dir); const mo = giu ? 0.12 + Math.abs(Math.sin(t * 16)) * 0.3 : 0.32; for (const o of [-1, 1]) { c.save(); c.rotate(o * mo); c.fillStyle = '#d5dcde'; c.beginPath(); c.moveTo(24, 0); c.lineTo(-20, -5); c.lineTo(-20, 5); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#c23a24'; c.lineWidth = 6; c.beginPath(); c.arc(-31, o * 4, 9, 0, TAU); c.stroke(); c.restore(); } }
    else if (k === 'day') { c.strokeStyle = '#c23a24'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.stroke(); }
    else if (k === 'choi') { c.rotate(0.5); c.fillStyle = '#a9713a'; c.beginPath(); c.roundRect(-5, -78, 10, 52, 5); c.fill(); c.stroke(); c.fillStyle = '#c9d2d4'; c.fillRect(-9, -30, 18, 10); c.strokeRect(-9, -30, 18, 10); c.fillStyle = '#f3dfb2'; c.beginPath(); c.moveTo(-9, -20); c.lineTo(9, -20); c.quadraticCurveTo(14, 0, 0, 8); c.quadraticCurveTo(-14, 0, -9, -20); c.fill(); c.stroke(); }
    else if (k === 'dinh') { c.fillStyle = '#c9d2d4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-5, -12); c.lineTo(-5, -44); c.lineTo(5, -44); c.lineTo(5, -12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a34'; c.beginPath(); c.roundRect(-20, -70, 40, 24, 6); c.fill(); c.stroke(); }
    else if (k === 'but') { c.rotate(0.6); c.fillStyle = mau; c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, -16); c.lineTo(-7, -62); c.lineTo(7, -62); c.lineTo(7, -16); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fffdf6'; c.fillRect(-7, -48, 14, 12); c.strokeRect(-7, -48, 14, 12); }
    else { c.fillStyle = '#f0c092'; c.beginPath(); c.roundRect(-16, -14, 32, 30, 11); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-16 + i * 8, -30 + Math.abs(i - 1.5) * 3, 8, 22, 4); c.fill(); c.stroke(); } }
    c.restore();
  };

  /* ---- Mang ra chơi ---- */
  const ketThuc = async () => {
    giuBai(id, b);
    bar.innerHTML = mon.buoc.map(() => '<i class="done"></i>').join(''); loi.textContent = 'Đang mang ra sân…'; khay.innerHTML = ''; thoiDoc();
    const ba = $<HTMLCanvasElement>('.ba'); ba.hidden = false; viec.hidden = true; loop.stop(); hieuThang('lam', 1); record('lam', id, 0, true);
    let anh = '';
    try { const { choi3d, sanChoi } = await import('./choi.ts'); await sanChoi(id); if (gone) return; const v = choi3d(ba, id, b, (s) => { loi.textContent = s; if (coGiong(s)) doc(s); }); choi = v; const vong = $<HTMLButtonElement>('[data-vong]'); vong.hidden = false; vong.onclick = () => { unlockAudio(); sfx.tap(); v.vong(); }; loi.textContent = mon.xong; doc(mon.xong, { tre: 1.3 }); setTimeout(() => { if (gone) return; anh = v.chup(480, 480); catTu(id, anh); }, 700);
      const nhan = () => { unlockAudio(); const s = v.nhan(); if (s) { loi.textContent = s; if (coGiong(s)) doc(s); } }; let d: XY | null = null; ba.onpointerdown = (e) => { d = [e.clientX, e.clientY]; }; ba.onpointerup = (e) => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 10) nhan(); d = null; };
      khay.innerHTML = `<div class="ban-nut"><button class="btn main big" data-dong>${mon.dong}</button></div><div class="ban-nut"><a class="btn di-lang" href="#/lam/${id}/lang">Mang đi khắp làng</a></div><div class="ban-nut"><button class="btn" data-anh>Lưu ảnh</button><button class="btn" data-lai>Làm lại</button><a class="btn" href="#/hien-nha">Món khác</a></div>`;
      khay.querySelector<HTMLButtonElement>('[data-dong]')!.onclick = nhan;
      khay.querySelector<HTMLButtonElement>('[data-anh]')!.onclick = () => { sfx.tap(); luuAnh(v.chup(1080, 1080, 'image/jpeg'), `${id}-cua-be.jpg`); };
      khay.querySelector<HTMLButtonElement>('[data-lai]')!.onclick = () => { choi?.stop(); choi = null; vong.hidden = true; const moi = ba.cloneNode() as HTMLCanvasElement; ba.replaceWith(moi); moi.hidden = true; viec.hidden = false; b = baiMoi(); n = 0; nghi = 0; vaoBuoc(); loop.start(); };
    } catch (err) { console.warn('Không dựng được cảnh 3D', err); ba.hidden = true; viec.hidden = false; n = mon.buoc.length - 1; k = 1; loop.stop(); khung(0); loi.textContent = 'Xong rồi, đẹp quá!'; khay.innerHTML = `<div class="ban-nut"><a class="btn main" href="#/lam/${id}/lang">Mang đi khắp làng</a><a class="btn" href="#/hien-nha">Món khác</a></div>`; }
  };

  const loop = createLoop(khung, () => { if (netVe(w, h) !== q) size(); });
  let ngon: number | null = null; /* iPhone đặt mã ngón tay có khi là số âm */ const at = (e: PointerEvent): XY => { const r = viec.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  viec.addEventListener('pointerdown', (e) => { if (ngon !== null) return; ngon = e.pointerId; try { viec.setPointerCapture(ngon); } catch { /* con trỏ đã nhả */ } xuong(...at(e)); });
  viec.addEventListener('pointermove', (e) => { if (e.pointerId !== ngon || !giu) return; const ds = e.getCoalescedEvents?.() ?? []; for (const x of ds.length ? ds : [e]) keoToi(ve(...at(x))); });
  const nha = (e: PointerEvent) => { if (e.pointerId !== ngon) return; ngon = null; len(); }; viec.addEventListener('pointerup', nha); viec.addEventListener('pointercancel', nha);
  viec.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  const thay = () => { if (document.hidden) loop.stop(); else if (!choi) loop.start(); }; document.addEventListener('visibilitychange', thay);
  w = mat.clientWidth; h = mat.clientHeight; vaoBuoc(); size(); loop.start(); const ro = new ResizeObserver(() => { if (mat.clientWidth !== w || mat.clientHeight !== h) size(); }); ro.observe(mat);
  return () => { gone = true; loop.stop(); choi?.stop(); for (const el of [...Object.values(b.lop), ...luu]) el.width = el.height = 0; ro.disconnect(); document.removeEventListener('visibilitychange', thay); };
}
