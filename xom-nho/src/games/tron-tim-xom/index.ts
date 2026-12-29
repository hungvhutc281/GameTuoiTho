// Trốn tìm cả xóm: bốn bản đồ 3D, từ 2 đến 15 bạn. Đi trốn cô Bống, làm cô Bống đi tìm, hoặc nhiều người thật chuyền nhau một máy.
import { chanChay, phat, sfx } from '../../audio.ts';
import { HOA, INK, TEO, kid, type Ctx } from '../../art/figures.ts';
import { haystack } from '../../art/que.ts';
import { seeded } from '../../art/scenery.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../../engine/shell.ts';
import { veJoy } from '../../engine/can.ts';
import { Joy, TAU, clamp } from '../../engine/util.ts';
import { paintInto } from '../../ui.ts';
import { BAN_DO } from './ban-do.ts';
import { Khung, type Nhin } from './dung.ts';
import { DEM_LAI, SO, San, chay, conLai, gio, taoVan, type Be, type Ev, type Kieu, type Van } from './luat.ts';
import { anhMat, coBong2, conMat } from './ve2.ts';

const { hypot, sin, cos, atan2, min, max, floor, PI } = Math;
let khung3d: Khung | null = null;
/** Tấm nháp một chấm: lúc chạy bù thì chữ và nút vẽ vào đây, không hiện ra. */
const nhap = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
const sans: San[] = [];
/** Chuyền máy: ai đi tìm ở ván tới. Bạn bị thấy đầu tiên sẽ đi tìm ván sau. */
let nguoiTim = -1;
const NOT = [392, 440, 523, 440, 587, 523, 440, 392], DOC_LAI = ['Năm…', 'Mười…', 'Mười lăm…', 'Hai mươi!'];

export function create(s: Stage): Game {
  const kieu = (s.practice && s.kieu === 2 ? 1 : s.kieu) as Kieu, muc = min(3, s.level), n = s.soBan, map = s.canh, san = (sans[map] ??= new San(map)), K = (khung3d ??= new Khung(s.khung)), joy = new Joy();
  K.doiMap(map);
  if (kieu === 2 && (nguoiTim < 0 || nguoiTim >= n)) nguoiTim = floor(Math.random() * n);
  /** Bạn trốn thứ i là ai trong xóm. */
  const tim = kieu === 2 ? nguoiTim : -1, ai = Array.from({ length: n }, (_, i) => i).filter((i) => (kieu === 2 ? i !== tim : i < n - 1)).map((i) => (kieu === 1 ? i + 1 : i)), ten = (b: Be) => NGUOI[ai[b.i]].ten, mau = (b: Be) => NGUOI[ai[b.i]].mau;
  const chon: number[] = [];
  let V: Van = taoVan(san, kieu, muc, n, kieu === 2 ? ai.map(() => 0) : undefined, s.nhuong), buoc: 'moi' | 'chon' | 'choi' = kieu === 2 ? 'moi' : 'choi', dangChon = -1;
  if (s.practice) { V.T = kieu === 0 ? 20 : 60; V.m.dem = 15; V.mui = 0; }
  let clock = 0, over = false, kx = 0, ky = 0, tim2 = 0, truocVe = 0, nhacTim = 0, soDoc = -1, daNap = false, daChay = 0;
  const chan = chanChay(0.25, 0.36); let buocB = 0;
  /** Bước chân nặng của cô Bống: càng gần càng to, nghe được cô ở bên nào. */
  const buocBong = (dt: number, di: boolean, xa: number, ben: number) => { if (di && (buocB += dt) > 0.46) { buocB = 0; phat('dap', { to: clamp(1.05 - xa / 11, 0.05, 0.8), cao: -5, ben: clamp(ben, -0.8, 0.8) }); } };
  const cuoi = new Map<Be, number>();
  K.doiBan(ai, kieu === 0); K.co_(s.w, s.h);

  let phong = 1, goc = 0, dichGoc = 0, ngua = 0, dichNgua = 0; // góc máy quay quanh người chơi
  const ti = () => s.w / s.h, tam = (rong: number) => max(13, rong / (0.7677 * ti()));
  const nhin = (): Nhin => {
    if (buoc === 'chon') return { x: 0, z: 0.4, xa: 36.5 / (0.7677 * ti()), nghieng: 1.36, em: 5 };
    const p = kieu === 0 ? V.be[0] : V.bong, dem = V.bong.pha === 'dem';
    if (dem && kieu !== 0) return { x: V.bong.x, z: V.bong.z + 1, xa: tam(muc < 2 ? 13 : 10) / phong, nghieng: 0.9 + ngua, xoay: goc, em: 2.4 };
    return { x: clamp(p.x, -12.5, 12.5), z: clamp(p.z, -11.6, 11.2) + 0.3, xa: tam(kieu === 0 ? 9 : 10.6) / phong, nghieng: clamp(0.9 - (phong - 1) * 0.16 + ngua, 0.42, 1.4), xoay: goc, y: kieu === 0 ? 0.4 : 1, em: 6 };
  };

  // ---------- Chuyền máy: từng người chọn chỗ trốn ----------
  const moi = () => {
    const k = chon.length, xong = k === ai.length, v = NGUOI[xong ? tim : ai[k]];
    s.moBang((el, dong) => {
      el.innerHTML = `
        <div class="panel luot-moi" role="dialog" aria-label="${v.ten}" style="--m:${v.mau}">
          <p class="rank">${xong ? 'Trốn xong hết rồi' : `Trốn tìm, ${n} người, bạn trốn ${k + 1} trên ${ai.length}`}</p>
          <canvas class="vai" aria-hidden="true"></canvas>
          <h3>${xong ? `${v.ten} đi tìm!` : `${k ? 'Đưa máy cho' : 'Mời'} ${v.ten}`}</h3>
          <p class="sub">${xong ? `Đưa máy cho ${v.ten}. ${v.ten} làm cô Bống, có ${V.T} giây để tìm ${ai.length} bạn.` : k ? 'Mấy bạn khác quay mặt đi, đừng nhìn trộm nhé.' : `Bốc thăm xong rồi: ${NGUOI[tim].ten} đi tìm. ${NGUOI[tim].ten} và mấy bạn khác quay mặt đi nhé.`}</p>
          <button class="btn main" data-a>${v.ten} sẵn sàng</button>
        </div>`;
      paintInto(el.querySelector('.vai')!, (c, w, h) => { c.clearRect(0, 0, w, h); if (xong) { coBong2(c, w * 0.64, h * 0.98, h * 0.98, { che: true }); kid(c, w * 0.34, h * 0.95, h * 0.72, v.look, { view: 'front', stride: 0, running: false, arm: 0.9, mood: 'cuoi' }); } else kid(c, w / 2, h * 0.95, h * 0.88, v.look, { view: 'front', stride: 0, running: false, arm: 0.9, mood: 'cuoi' }); });
      el.querySelector<HTMLButtonElement>('[data-a]')!.onclick = () => { sfx.tap(); if (xong) { V = taoVan(san, 2, muc, n, chon); V.m.dem = 3; V.m.nhip = 0.9; buoc = 'choi'; } else { buoc = 'chon'; dangChon = -1; } dong(); };
    });
  };
  /** Chấm trắng của một chỗ nấp trên màn hình, chỗ sát rào thì nhích vào cho chạm được. */
  const cham1 = (k: { x: number; z: number }): [number, number] => { const [x, y] = K.chieu(k.x, 0.5, k.z); return [clamp(x, 14, s.w - 14), y]; };
  const nutChon = () => ({ x: s.w * 0.14, y: s.h - 92, w: s.w * 0.72, h: 56 });
  const chamChon = (x: number, y: number) => {
    const b = nutChon();
    if (dangChon >= 0 && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { chon.push(dangChon); dangChon = -1; sfx.right(); buoc = 'moi'; return; }
    let d0 = 36; for (const c of san.cho) { const [px, py] = cham1(c), d = hypot(px - x, py - y); if (d < d0) { d0 = d; dangChon = c.i; } }
    if (d0 >= 36) return; const c = san.cho[dangChon]; if (chon.filter((k) => k === c.i).length >= c.suc) { sfx.wrong(); s.float('Chỗ này chật rồi, chọn chỗ khác nhé!', s.w / 2, s.h * 0.2, '#ffb0a0', 19, 1.3); dangChon = -1; } else sfx.tap();
  };

  // ---------- Chuyện xảy ra trong ván ----------
  const noi = (chu: string, b: { x: number; z: number }, cao: number, mau_: string, co = 23, lau = 1.2) => { const [x, y] = K.chieu(b.x, cao, b.z); s.float(chu, clamp(x, 60, s.w - 60), clamp(y, 120, s.h - 90), mau_, co, lau); };
  const bao = (e: Ev) => {
    if (e.t === 'dem') { sfx.flute(NOT[e.so % NOT.length], 0.26, 0.08); if (e.so > V.m.dem - 3) sfx.drum(0.7); tim2 = 1; }
    else if (e.t === 'timnao') { sfx.drum(1); sfx.whoosh(); s.float(kieu === 0 ? 'Cô Bống đi tìm!' : 'Đi tìm nào!', s.w / 2, s.h * 0.19, '#ffd23f', 32, 1.3); }
    else if (e.t === 'thay') {
      const toi = kieu === 0 && e.be.i === 0; navigator.vibrate?.(toi ? 120 : 30); s.shake(toi ? 0.3 : 0.1);
      if (kieu === 0) { if (toi) sfx.caught(); else sfx.miss(); noi(toi ? 'Cô Bống thấy bạn rồi!' : `Thấy ${ten(e.be)} rồi!`, e.be, 1.7, toi ? '#ffb0a0' : '#fff', toi ? 27 : 20); }
      else { sfx.close(); noi(e.cho ? `${ten(e.be)} trốn ở ${e.cho.ten}!` : `Thấy ${ten(e.be)} rồi!`, e.be, 1.8, '#ffd23f', 22, 1.5); }
    } else if (e.t === 'trong') { if (kieu !== 0) { sfx.tick(); noi('Không có ai', e.cho, 1.6, '#fff', 18, 0.8); } }
    else if (e.t === 'demlai') { soDoc = -1; s.float('Cô Bống úp mặt đếm lại!', s.w / 2, s.h * 0.27, '#b9f07c', 25, 1.4); }
    else if (e.t === 'quet') { phat('ket', { to: 0.9, cao: -5 }); sfx.drum(1); navigator.vibrate?.(60); s.float('ĐỨNG IM!', s.w / 2, max(140, s.h * 0.2), '#ff7a5c', 48, 1.5); s.shake(0.16); }
    else if (e.t === 'cuoi') { cuoi.set(e.be, 1.8); sfx.cuoi(); }
    else if (e.t === 'chay') { if (kieu === 1 && hypot(e.be.x - V.bong.x, e.be.z - V.bong.z) < 7) { sfx.whoosh(); noi('Chạy kìa!', e.be, 1.6, '#ffb0a0', 20, 0.8); } }
    else if (e.t === 'nap') { if (kieu === 0 && e.be.i === 0) { if (!phat('ao')) sfx.scoop(); if (!daNap) noi(`Nấp vào ${san.cho[e.be.o].ten}!`, e.be, 1.7, '#b9f07c', 21, 1.1); daNap = true; } }
    else ketThuc();
  };

  const ketThuc = () => {
    over = true; const con = conLai(V), dau = V.thu.length ? V.be[V.thu[0]] : null;
    if (kieu === 0) {
      const toi = V.be[0], thang = toi.vai !== 'thay', cuoiCung = thang && con === 1 && V.be.length > 1;
      if (thang) { sfx.close(); sfx.clap(); sfx.reo(); s.float(cuoiCung ? 'Còn mỗi mình bạn!' : 'Hết giờ, trốn giỏi quá!', s.w / 2, s.h * 0.34, '#ffd23f', 28, 1.6); }
      s.finish(max(1, floor(V.t)), thang ? (cuoiCung ? 'người trốn cuối cùng, cả xóm chịu thua' : `cô Bống tìm mãi không ra${dau ? `. ${ten(dau)} bị thấy đầu tiên` : ''}`) : V.thu[0] === 0 ? 'bị thấy đầu tiên, theo luật thì ván sau bạn đi tìm' : `đứng thứ ${con + 1} trong ${V.be.length} bạn trốn`, 1.7, thang);
    } else if (kieu === 1) s.finish(V.thu.length, con ? `còn ${con} bạn trốn kỹ quá${con < 3 ? `: ${V.be.filter((b) => b.vai === 'nap' || b.vai === 'chay').map((b) => `${ten(b)}${b.o >= 0 ? ` ở ${san.cho[b.o].ten}` : ''}`).join(', ')}` : ''}` : `tìm đủ cả xóm, còn dư ${max(0, floor(V.T - V.t))} giây`, 1.7, !con);
    else {
      const diem = Array<number>(n).fill(0), chu = Array<string>(n).fill(''), giu = V.be.filter((b) => !V.thu.includes(b.i)).map(ten); nguoiTim = dau ? ai[dau.i] : (tim + 1) % n;
      V.be.forEach((b) => { const lo = V.thu.indexOf(b.i); diem[ai[b.i]] = lo < 0 ? V.T + 50 : b.luc; chu[ai[b.i]] = lo < 0 ? 'trốn tới cùng' : `bị thấy ở giây ${max(1, floor(b.luc))}`; }); diem[tim] = con ? V.T * 0.8 * (V.thu.length / V.be.length) : 999; chu[tim] = `đi tìm, thấy ${V.thu.length} trên ${V.be.length}`;
      s.tongKet(diem, undefined, 1.8, { chu, tua: con ? (giu.length < 3 ? `${giu.join(' và ')} trốn giỏi nhất!` : `${giu.length} bạn trốn tới cùng!`) : `${NGUOI[tim].ten} tìm ra hết!`, loi: `Ván sau ${NGUOI[nguoiTim].ten} đi tìm${dau ? ', vì bị thấy đầu tiên' : ''}.` });
    }
  };

  /** Người đi tìm chỉ thấy bạn nào không bị vật gì che. */
  const hien = (b: Be) => {
    if (buoc !== 'choi') return false; if (kieu === 0 || b.vai === 'thay' || b.vai === 've' || b.vai === 'ngoi') return true;
    if (V.bong.pha === 'dem') return kieu === 1; const d = hypot(b.x - V.bong.x, b.z - V.bong.z); return d < (b.vai === 'nap' ? 4 : 9) && san.thong(V.bong.x, V.bong.z, b.x, b.z);
  };

  // ---------- Vẽ dấu hiệu lên trên cảnh 3D ----------
  const hangDau = (c: Ctx) => {
    const m = V.be.length, w = min(s.w - 24, m * 30), o = w / m, r = min(12, o * 0.42), y = s.h < 620 || s.w < 360 ? 76 : 84; c.textAlign = 'center'; c.textBaseline = 'middle';
    V.be.forEach((b, i) => {
      const x = s.w / 2 - w / 2 + (i + 0.5) * o, lo = V.thu.includes(b.i), toi = kieu === 0 && !i; c.globalAlpha = lo ? 0.75 : 1; c.fillStyle = lo ? '#8b8378' : mau(b); c.strokeStyle = toi ? '#ffd23f' : INK; c.lineWidth = toi ? 3.4 : 2.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      if (lo) { c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; const k = r * 0.42; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); } else { c.fillStyle = '#fff'; c.font = `700 ${r * 1.05}px "Be Vietnam Pro", sans-serif`; c.fillText(ten(b)[0], x, y + 0.5); }
    }); c.globalAlpha = 1;
  };
  const vongDat = (c: Ctx, x: number, z: number, r: number, mau_: string, day: number, k = 1, dut = false) => { c.strokeStyle = mau_; c.lineWidth = day; if (dut) c.setLineDash([7, 7]); c.beginPath(); for (let i = 0; i <= 28 * k; i++) { const a = -PI / 2 + (i / 28) * TAU, [px, py] = K.chieu(x + cos(a) * r, 0.05, z + sin(a) * r); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); c.setLineDash([]); };
  /** Mũi tên ở mép màn hình chỉ về một chỗ nằm ngoài khung nhìn. */
  const mep = (c: Ctx, x: number, z: number, ve: (px: number, py: number, a: number) => void) => { const [px, py] = K.chieu(x, 1, z), tren = 112, le = 34; if (px > 8 && px < s.w - 8 && py > 96 && py < s.h - 8) return false; const cx = s.w / 2, cy = s.h / 2, a = atan2(py - cy, px - cx), k = min((cx - le) / Math.abs(cos(a) || 1e-6), (sin(a) < 0 ? cy - tren : cy - le) / Math.abs(sin(a) || 1e-6)); ve(cx + cos(a) * k, cy + sin(a) * k, a); void c; return true; };
  const tamGiac = (c: Ctx, x: number, y: number, a: number, r: number, m: string) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = m; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * 0.4, -r * 0.62); c.lineTo(-r * 0.4, r * 0.62); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const chuTo = (c: Ctx, t: string, x: number, y: number, co: number, m = '#ffd23f') => { c.font = `400 ${co}px Bungee, "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = co * 0.24; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = m; c.fillText(t, x, y); };

  const dauHieu = (c: Ctx, dt: number) => {
    const B = V.bong, toi = V.be[0], d = kieu === 0 ? hypot(B.x - toi.x, B.z - toi.z) : 99;
    // Chỗ nấp quanh đây, chỗ nào vừa bị soi thì có dấu
    const g = kieu === 0 ? toi : B;
    if (B.pha !== 'dem' || kieu === 0) for (const k of san.cho) {
      const xa = hypot(k.x - g.x, k.z - g.z); if (xa > 7.5) continue; const roi = V.t - k.soi < 25;
      if (kieu === 0) { if (toi.o === k.i) continue; if (roi) { const [x, y] = K.chieu(k.x, k.che ? 2.1 : 1.1, k.z); c.globalAlpha = 0.95; c.fillStyle = '#5d9a3c'; c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4.4, y + 0.4); c.lineTo(x - 1.2, y + 3.8); c.lineTo(x + 4.8, y - 3.6); c.stroke(); c.globalAlpha = 1; } if (xa < 4.6) vongDat(c, k.x, k.z, k.r, `rgba(255,253,246,${0.85 * clamp((4.6 - xa) / 1.6, 0, 1)})`, 2.6, 1, true); }
      else if (V.dangSoi === k.i) { vongDat(c, k.x, k.z, k.r + 0.12, 'rgba(255,253,246,.7)', 5); vongDat(c, k.x, k.z, k.r + 0.12, '#ffd23f', 6, V.cuaSoi / 0.42); }
      else if (roi) { const [x, y] = K.chieu(k.x, 0.3, k.z); c.globalAlpha = 0.8; c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); c.globalAlpha = 1; }
    }
    for (const [b, t] of cuoi) { // tiếng cười khúc khích lộ chỗ
      if ((t - dt) <= 0 || !(b.vai === 'nap' || b.vai === 'chay')) { cuoi.delete(b); continue; } cuoi.set(b, t - dt); c.globalAlpha = min(1, t * 2); if (!mep(c, b.x, b.z, (x, y, a) => { tamGiac(c, x + cos(a) * 20, y + sin(a) * 20, a, 12, '#ffd23f'); chuTo(c, 'Hí hí', x - cos(a) * 14, y - sin(a) * 10, 16); })) { const [x, y] = K.chieu(b.x, 1.9, b.z); chuTo(c, 'Hí hí!', x, y - sin(clock * 9) * 3, 20); } c.globalAlpha = 1;
    }
    if (kieu === 0 && !over) {
      const [x, y] = K.chieu(toi.x, 1.42, toi.z);
      if (toi.lo > 0.02) conMat(c, x, y - 14, 17, toi.lo); else if (daChay < 2.6) { chuTo(c, s.ten, x, y - 22 + sin(clock * 6) * 3, 17, '#fff'); tamGiac(c, x, y - 6 + sin(clock * 6) * 3, PI / 2, 9, '#ffd23f'); }
      mep(c, B.x, B.z, (ex, ey, a) => { const nguy = d < 9; tamGiac(c, ex + cos(a) * 26, ey + sin(a) * 26, a, 13, nguy ? '#ff7a5c' : '#ffd23f'); c.fillStyle = nguy ? '#ff7a5c' : '#fff3c4'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(ex, ey, 20, 0, TAU); c.fill(); c.stroke(); c.save(); c.beginPath(); c.arc(ex, ey, 18.6, 0, TAU); c.clip(); coBong2(c, ex, ey + 62, 78, { che: B.pha === 'dem' || B.pha === 'demlai' }); c.restore(); });
      if (B.pha === 'di' || B.pha === 'soi') { const k = clamp((5.4 - d) / 3.6, 0, 1); if (k > 0) { const q = c.createRadialGradient(s.w / 2, s.h / 2, min(s.w, s.h) * 0.36, s.w / 2, s.h / 2, max(s.w, s.h) * 0.62); q.addColorStop(0, 'rgba(194,58,36,0)'); q.addColorStop(1, `rgba(194,58,36,${0.5 * k * (0.75 + 0.25 * sin(clock * 8))})`); c.fillStyle = q; c.fillRect(0, 0, s.w, s.h); if ((nhacTim -= dt) <= 0) { nhacTim = 0.95 - k * 0.5; sfx.drum(0.24 + k * 0.2); } } }
    }
    if (B.pha === 'dem') {
      if (kieu !== 0) { c.fillStyle = `rgba(30,14,22,${(kieu === 2 ? 0.2 : [0.4, 0.62, 0.8, 0.9][muc]) * clamp(clock * 2.5, 0, 1)})`; c.fillRect(0, 0, s.w, s.h); }
      const so = kieu === 2 ? max(1, V.m.dem + 1 - V.so) : max(1, V.so); chuTo(c, String(so), s.w / 2, s.h * 0.2, 58 + tim2 * 20);
    }
    if (B.pha === 'demlai') { const k = min(3, floor((B.t / DEM_LAI) * 4)); if (k !== soDoc) { soDoc = k; tim2 = 1; sfx.flute(NOT[k + 2], 0.5, 0.1); } chuTo(c, DOC_LAI[k], s.w / 2, s.h * 0.2, 30 + tim2 * 8, '#b9f07c'); }
    if (B.pha === 'quet') { c.strokeStyle = `rgba(255,90,60,${0.55 + 0.3 * sin(clock * 22)})`; c.lineWidth = 12; c.strokeRect(0, 0, s.w, s.h); }
    hangDau(c);
    if (!over) veJoy(c, s.w, s.h, joy, daChay < 0.6, clock, 66); // nhấc cao hơn lời nhắc ở mép dưới
  };

  const veChon = (c: Ctx) => {
    const v = NGUOI[ai[chon.length]]; for (const k of san.cho) { const [x, y] = cham1(k), on = k.i === dangChon, r = on ? 17 + sin(clock * 7) * 2 : 9; c.fillStyle = on ? v.mau : 'rgba(255,253,246,.92)'; c.strokeStyle = on ? '#ffd23f' : INK; c.lineWidth = on ? 4.5 : 2.4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); if (on) { c.fillStyle = '#fff'; c.font = '700 15px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v.ten[0], x, y + 1); } }
    chuTo(c, `${v.ten} chọn chỗ trốn`, s.w / 2, 98, 22); const b = nutChon(), co = dangChon >= 0; c.globalAlpha = co ? 1 : 0.55; c.fillStyle = co ? '#c23a24' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 16); c.fill(); c.stroke(); c.fillStyle = co ? '#fff' : INK; c.font = '700 17px "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(co ? `Trốn ở ${san.cho[dangChon].ten}` : 'Chạm vào một chấm trắng', b.x + b.w / 2, b.y + b.h / 2 + 1); c.globalAlpha = 1;
  };

  const nhac = () => {
    if (over) return ''; const B = V.bong, toi = V.be[0];
    if (kieu === 0) {
      if (B.pha === 'quet') return toi.o >= 0 ? 'Trong chỗ nấp thì an toàn' : 'Buông tay, đứng im!';
      if (B.pha === 'demlai') return 'Đổi chỗ được rồi, chạy nhanh!';
      if (B.pha === 'dem') return toi.o >= 0 ? (s.fresh ? 'Nấp im ở đây, hoặc tìm chỗ xa hơn' : '') : daChay < 1.2 ? 'Kéo cần tròn để chạy đi trốn' : s.fresh ? 'Chui vào vòng trắng để nấp' : '';
      if (toi.o < 0) return s.fresh || V.t < 6 ? 'Đang hở! Tìm chỗ nấp ngay' : ''; return s.fresh && V.t < 9 ? 'Đừng để ánh mắt vàng chiếu trúng' : '';
    }
    if (B.pha === 'dem') return kieu === 1 ? 'Úp mặt vào gốc cây, không được hé mắt nhé!' : 'Chuẩn bị…'; return s.fresh && V.t < 7 ? 'Kéo cần tròn để đi, tới sát chỗ nấp để soi' : '';
  };

  const buocChoi = (dt: number, c: Ctx) => {
    clock += dt; tim2 = max(0, tim2 - dt * 4); truocVe = 0; const em = 1 - Math.exp(-dt * 11); goc += (dichGoc - goc) * em; ngua += (dichNgua - ngua) * em;
    if (buoc === 'moi') { K.ve(V, nhin(), clock, dt, hien, false); moi(); return; }
    if (buoc === 'chon') { K.ve(V, nhin(), clock, dt, hien, false); veChon(c); s.prompt(''); s.stat(0, V.T); s.stat(1, ai.length); return; }
    const jx = kx || ky ? kx / (hypot(kx, ky) || 1) : joy.x, jz = kx || ky ? ky / (hypot(kx, ky) || 1) : joy.y, S = sin(goc), C = cos(goc), x = jx * C + jz * S, z = jz * C - jx * S; if (x || z) // máy xoay hướng nào thì kéo lên vẫn là chạy ra xa
      daChay += dt;
    if (!over) { const p = V.be[0], B = V.bong, px = p.x, pz = p.z, bx = B.x, bz = B.z; chay(V, dt, { x, z }, bao); if (kieu === 0) chan(dt, hypot(p.x - px, p.z - pz) > dt * 0.6); buocBong(dt, hypot(B.x - bx, B.z - bz) > dt * 0.4, kieu === 0 ? hypot(B.x - p.x, B.z - p.z) : 5, kieu === 0 ? ((B.x - p.x) * C - (B.z - p.z) * S) / 8 : 0); } else for (const b of V.be) if (b.vai === 'thay') b.toc = 0;
    K.ve(V, nhin(), clock, dt, hien); dauHieu(c, dt); s.prompt(nhac(), V.bong.pha === 'quet'); s.stat(0, max(0, Math.ceil(V.T - V.t))); s.stat(1, conLai(V));
  };

  return {
    chamMan: true, nhieuNgon: true, layout() { K.co_(s.w, s.h); }, phong(z) { phong = z; }, xoay(a, b) { if (buoc === 'chon') return; dichGoc += a; dichNgua = clamp(dichNgua + b, -0.45, 0.45); },
    soi: () => ({ goc, x: V.be[0].x, z: V.be[0].z, bong: V.bong.pha }),
    paint(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0b98a'); g.addColorStop(1, '#98bd5c'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    frame(dt, c) {
      if (!dt) { // sau bảng chọn: bay lượn quanh sân cho bé ngắm, chỉ vẽ chừng 24 hình mỗi giây
        const now = performance.now(); if (now - truocVe < 40 && truocVe) return; const tt = now / 1000; truocVe = now;
        if (V.bong.t || buoc === 'chon') { K.ve(V, { ...nhin(), em: 0 }, clock, 0.001, hien); return; }
        K.ve(V, { x: 0, z: 0, xa: max(24, 15 / (0.7677 * ti())), nghieng: 0.62, xoay: tt * 0.09, y: 0 }, tt, 0.04, () => kieu !== 2, false); return;
      }
      buocChoi(dt, c);
    },
    bu(dt) { if (buoc !== 'choi') return; K.khongVe = true; buocChoi(dt, nhap); K.khongVe = false; },
    down(x, y, n) { if (buoc === 'chon') { chamChon(x, y); return; } if (!joy.down(x, y, n)) return false; },
    move(x, y, n) { joy.move(x, y, n); },
    up(_x, _y, _ok, n) { joy.up(n); },
    phim(x, y) { kx = x; ky = y; joy.phim(x, y); },
    chup(c, w, h) { K.chup(c, w, h); },
    cham() { K.cham(); },
  };
}

const dongQue = (c: Ctx, w: number, h: number) => { c.fillStyle = '#9fd6c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#98bd5c'; c.fillRect(0, h * 0.4, w, h); };
export const info: Info = {
  id: 'tron-tim-xom', stats: ['giây', 'còn trốn'], auto: false, lead: 'Trốn cô Bống, tớ trốn được', unit: 'giây',
  goals: [1, 1, 1, 1], goalText: () => '', titles: ['Lộ mất rồi', 'Trốn khéo ghê', 'Im như cục đất', 'Có mà tìm đằng trời', 'Tàng hình cả xóm'],
  nguoi: [1], canh: BAN_DO.map((b) => b.ten), nen: (k) => (['dong', 'lang', 've', 'hoi'] as const)[k],
  soBan: { tu: 2, den: 15, dau: 8, loi: (n, k) => (k === 0 ? `Cô Bống đi tìm, bạn${n > 2 ? ` và ${n - 2} bạn nữa` : ''} đi trốn.` : k === 1 ? `Bạn làm cô Bống, ${n - 1} bạn đi trốn.` : `${n} người thật chung một máy: ${n - 1} người trốn, 1 người tìm.`) },
  loiNhom: [
    ['Đi trốn hoặc Đi tìm', 'Một mình bạn chơi. Chọn cả xóm từ 2 đến 15 bạn, máy đóng vai các bạn còn lại.'],
    ['Chuyền máy, 2 đến 15 người', 'Chơi với người thật trên một máy. Từng người cầm máy chọn chỗ trốn, mấy bạn khác quay mặt đi. Trốn xong thì đưa máy cho người đi tìm.'],
    ['Ai thắng?', 'Người đi tìm thấy hết mọi người thì thắng. Còn sót ai thì bạn đó trốn giỏi nhất.'],
    ['Ván sau ai tìm?', 'Bạn bị thấy đầu tiên sẽ đi tìm ở ván sau.'],
  ],
  nhuongText: (_, k) => (k ? 'Ván sau bạn có thêm giờ để tìm' : 'Ván sau cô Bống đi chậm và nhìn gần hơn một chút'),
  kieu: [
    { ten: 'Đi trốn', loi: 'Cô Bống đếm thì chạy đi nấp. Hết giờ chưa bị thấy, hoặc là người trốn cuối cùng thì thắng.', dich: (l) => `Trốn ${SO[l].giay} giây, ${['cô Bống đi chậm', 'cô Bống tinh mắt', 'cô Bống nhìn xa', 'cô Bống rất tinh'][l]}`,
      hinh: (c, w, h) => { dongQue(c, w, h); anhMat(c, w * 0.74, h * 0.92, w * 0.52, PI * 0.96, 0.32); coBong2(c, w * 0.78, h * 1.02, h * 0.98); haystack(c, w * 0.26, h * 0.98, h * 0.78, seeded(6)); kid(c, w * 0.12, h * 1.02, h * 0.58, TEO, { view: 'front', stride: 0, running: false, arm: 0.2, mood: 'lo' }); } },
    { ten: 'Đi tìm', loi: 'Bạn làm cô Bống. Đếm xong thì đi soi từng chỗ nấp, nghe tiếng cười mà tìm cho hết.', lead: 'Làm cô Bống, tớ tìm ra', unit: 'bạn', titles: ['Còn bạn chưa ra kìa', 'Mắt tinh ghê', 'Không ai trốn nổi', 'Thám tử xóm nhỏ', 'Mắt thần cả xóm'], dich: (l, n) => `Tìm ${n - 1} bạn trong ${gio(SO[l], n - 1)} giây`,
      hinh: (c, w, h) => { dongQue(c, w, h); coBong2(c, w * 0.26, h * 1.02, h, { nhin: 1 }); haystack(c, w * 0.7, h * 0.98, h * 0.72, seeded(9)); kid(c, w * 0.9, h * 1.02, h * 0.56, HOA, { view: 'front', stride: 0, running: false, arm: 0.8, mood: 'cuoi' }); } },
    { ten: 'Chuyền máy', loi: 'Người thật chơi với nhau trên một máy. Từng người chọn chỗ trốn, rồi một người đi tìm.', chuyen: true, dich: (l) => ['Nhiều giờ để tìm', 'Giờ vừa đủ', 'Phải tìm thật nhanh', 'Chỉ dành cho mắt thần'][l],
      hinh: (c, w, h) => { dongQue(c, w, h); [0, 1, 2].forEach((i) => kid(c, w * (0.2 + i * 0.3), h * 0.98, h * 0.7, NGUOI[[3, 0, 5][i]].look, { view: 'front', stride: 0, running: false, arm: i === 1 ? 0.7 : 0.2, mood: 'cuoi' })); c.fillStyle = INK; c.beginPath(); c.roundRect(w * 0.58, h * 0.34, h * 0.24, h * 0.38, 4); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(w * 0.58 + 3, h * 0.34 + 4, h * 0.24 - 6, h * 0.38 - 10); } },
  ],
};

export function mount(root: HTMLElement) {
  try {
    const off = play(root, info, create);
    return () => { off(); khung3d?.stop(); khung3d = null; };
  } catch (e) { // máy không mở được cảnh 3D thì mời sang trò trốn tìm bản phẳng
    console.warn(e); khung3d = null; root.innerHTML = '<main class="page"><h1>Trốn tìm cả xóm</h1><p class="lead">Máy này chưa mở được cảnh 3D. Mình chơi trò Trốn tìm ở sân nhà nhé, vui không kém!</p><a class="btn main" href="#/choi/tron-tim">Chơi Trốn tìm</a></main>';
  }
}
