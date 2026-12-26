// Trêu chó quanh làng: đi dạo với đám bạn, rón rén lại gần con chó đang ngủ, chọc cho nó dậy rồi chạy về nhà.
import { phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick, rand } from '../../engine/util.ts';
import { type De } from './luat-chay.ts';
import { CHO_XOM, Cho, Nguoi } from './nguoi3d.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { le, trong, veNutTron } from './nut-bam.ts';
import { bongNoi, chuTo, chuVua, hop, matCho, vua } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs } = Math;
/** Chỗ con chó nằm: trước cổng nhà ông Sáu. */
const CX = -2.25, CZ = 16.4, G = PI - 0.42;
const DU = ['rao', 'rom', 'bun', 'ga', 'cui', 'chuoi', 'xe', 'muong'] as const;
const DE: [De, De, De, De] = [
  { dai: 250, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 4, thap: 3, mem: 3, ngang: 1.4 }, vat: [...DU] },
  { dai: 340, v: 7.1, nhip: 1.3, cach: 6.2, duoi: 1.03, them: 0.03, hang: { mot: 3, hai: 2, thap: 3, ngang: 2, cui: 2, mem: 2 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh'] },
  { dai: 430, v: 7.8, nhip: 1.16, cach: 5.8, duoi: 1.035, them: 0.036, hang: { mot: 2, hai: 3, thap: 3, ngang: 2, cui: 2, mem: 2, re: 2, cong: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau', 'thoc'] },
  { dai: 560, v: 8.7, nhip: 1, cach: 5.6, duoi: 1.036, them: 0.066, hang: { hai: 3, thap: 3, ngang: 2, cui: 2, mem: 1, cua: 2, doi: 2, re: 1, cong: 1 }, vat: [...DU, 'canh', 'day', 'chum', 'ganh', 'dap', 'trau', 'thoc'] },
];
/** Ba cách chọc: càng dữ thì càng nhiều điểm mà chó càng hăng. */
const CHOC = [{ ten: 'Huýt sáo', diem: 20, cach: 1.6, nhanh: 1, loi: 'Huýt… huýt…' }, { ten: 'Giả mèo', diem: 45, cach: 0.6, nhanh: 1.008, loi: 'Meo… méo o o!' }, { ten: 'Gõ lon', diem: 80, cach: -0.4, nhanh: 1.016, loi: 'KENG! KENG! KENG!' }];
/** Chó ở từng mức: ngủ bao lâu, giật tai báo trước mấy giây, hé mắt mấy giây. */
const NGU = [{ ngu: [2, 3.4], bao: 0.85, mo: 1.1, dc: 1.5 }, { ngu: [1.5, 2.8], bao: 0.6, mo: 1.25, dc: 2 }, { ngu: [1.1, 2.3], bao: 0.46, mo: 1.4, dc: 2.5 }, { ngu: [0.9, 2], bao: 0.38, mo: 1.5, dc: 3 }];
const THOAI: string[][] = [
  ['Chiều mát ghê, đi đâu chơi giờ?', 'Ra sân đình đá cầu đi!', 'Suỵt… con Vàng nhà ông Sáu ngủ kìa!', 'Để tao chọc cho nó dậy, coi nha!', 'Thôi đi, nó rượt chết đó!'],
  ['Nghe đồn con Mực đầu ngõ dữ lắm!', 'Dữ mà ngủ ngáy khò khò kìa.', 'Đứa nào dám lại gần nó?', 'Tao dám! Tụi bây chuẩn bị chạy nha.'],
  ['Hôm nay chó cả xóm họp chợ hay sao á?', 'Con Vàng, con Mực, con Đốm… đủ mặt!', 'Chọc một con là dậy ba con đó.', 'Vậy mới vui! Đi khẽ thôi.'],
  ['Từ đây về nhà xa lắm nghen.', 'Chạy hết làng, qua đồng, men bờ sông…', 'Rớt dép là khỏi lụm luôn!', 'Sợ thì về trước đi. Tao chọc đây!'],
];

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, n = NGU[muc], ds = [C.cho('vang', { ...CHO_XOM[0], s: 0.94 }), ...(muc > 0 ? [C.cho('muc', CHO_XOM[1])] : []), ...(muc > 1 ? [C.cho('dom', CHO_XOM[2]), C.cho('nau', CHO_XOM[3])] : [])], chinh = muc === 1 || muc === 3 ? ds[1] : ds[0], phu = ds.filter((d) => d !== chinh), dan: Cho[] = [];
  const rom = K.bay((c) => { c.ball('#dfae4a', 0, 0.2, 0, 1.05, 0.95, 0.9, 2); c.ball('#e8bd5c', 0.3, 0.75, 0.1, 0.6, 0.5, 0.55, 2); c.soft(() => { for (let i = 0; i < 40; i++) { const a = i * 2.4, k = 0.75 + (i % 5) * 0.07; c.bar(i % 2 ? '#f3d488' : '#c08c30', [cos(a) * k, 0.2 + (i % 7) * 0.11, sin(a) * k * 0.86], [cos(a) * (k + 0.3), 0.08 + (i % 7) * 0.1, sin(a) * (k + 0.28) * 0.86], 0.018, 0.007, 4); } }); }, 2.5, 0, 6.4);
  let pha: 'dao' | 'ren' | 'choc' | 'sua' = 'dao', t = 0, T = 0, p = 0, giu = false, phimGiu = false, cho_: 'ngu' | 'bao' | 'mo' = 'ngu', cT = rand(1.6, 2.6), nghi = 0, nghe = 0, chon = 0, loi = 0, bi = false, buoc = 0, zz = 0, xong: Xong | null = null, noi: { ai: Nguoi | Cho; chu: string; t: number; dai: number }[] = [], dem = 0, loiBan = 2.5, daHo = false;
  const loiThoai = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Đi khẽ nha…', 'Lần này lại gần hơn nữa coi!', 'Suỵt, nó ngủ lại rồi kìa!'])], dongDai = 1.75, tongDao = loiThoai.length * dongDai + 0.5, dien = [me, ban[0].ng, ban[1].ng, ban[2].ng];
  const noiLoi = (ai: Nguoi | Cho, chu: string, dai = 1.6) => { noi = noi.filter((x) => x.ai !== ai).slice(-1); noi.push({ ai, chu, t: 0, dai }); };
  const viTri = (): [number, number] => [lerp(0.5, -1.35, p * p * (3 - 2 * p)), lerp(3.2, CZ - 1.75, p)];
  const gan = () => (p < 0.4 ? 0 : p < 0.7 ? 1 : p < 0.94 ? 2 : 3);
  const nut = (i: number) => { const w = min(118, (s.w - 40) / 3), x = s.w / 2 + (i - 1) * (w + 8) - w / 2; return { x, y: s.h - 92, w, h: 62 }; };
  /** Nút giữ để rón rén, nằm trên ba nút chọc, bên tay phải. */
  const nutDi = () => { const r = s.w < 350 || s.h < 480 ? 38 : 46; return { x: s.w - le(s.w) - r, y: nut(0).y - r - 16, r }; };
  const choc = (i: number) => { if (pha !== 'ren') return; chon = i; pha = 'choc'; t = 0; giu = false; noiLoi(me, CHOC[i].loi, 1.1); if (!i) { [79, 84, 79].forEach((m, k) => sfx.flute(440 * 2 ** ((m - 69) / 12), 0.2 + k * 0.05, 0.12)); phat('sao81', { tre: 0.35 }); } else if (i === 1) { phat('bupbe', { to: 0.25, cao: 5, dai: 0.5 }); phat('sao76', { cao: 3, tre: 0.1 }); phat('sao69', { cao: -2, tre: 0.45 }); } else [0, 0.22, 0.44].forEach((d) => phat('lon', { tre: d, to: 0.9 })); };
  const tinh = (lo: boolean) => { bi = lo; pha = 'sua'; t = 0; giu = false; phat('cho', { to: 1 }); phat('cho', { to: 0.9, tre: 0.42, cao: -1 }); sfx.drum(1); navigator.vibrate?.(90); if (lo) noiLoi(me, 'Chết, nó thấy rồi!', 1.2); };
  const datCho = (dt: number, th: number) => { chinh.dat(CX, 0, CZ, G, 1, 99); chinh.nam(dt, th, nghe, cho_ === 'bao' && pha === 'ren' ? 1 : 0); phu.forEach((d, i) => { if (muc < 2) return; d.dat(CX + [1.7, 0.1, 2.5][i], 0, CZ + [1.5, 2.1, 2.7][i], G + [0.5, -0.3, 0.8][i], 1, 99); d.nam(dt, th + i * 2, nghe * 0.4); }); };
  s.stat(0, s.practice ? 130 : DE[muc].dai); if (muc < 2) phu.forEach((d) => d.hien(false)); if (muc === 1) dan.push(ds[0]);
  const caBon = (dt: number, th: number, z: number, di: number) => dien.forEach((d, i) => { const x = [-0.45, 0.55, -1.45, 1.5][i], zz_ = z + [0.3, 0, -0.5, -0.8][i]; d.dat(x, 0, zz_, 0, dt, 99); if (di) d.chay(dt, di); else d.dung(dt, th + i); });
  const may = (dt: number, em: number) => { const [x, z] = viTri(), k = clamp(p, 0, 1); K.nhin([x - lerp(0.75, 0.95, k), lerp(2.1, 1.5, k), z - lerp(4.4, 2.9, k)], [lerp(x, CX, 0.55 + k * 0.2) + 0.25, lerp(0.9, 0.62, k), lerp(z, CZ, 0.6 + k * 0.2)], K.gocNhin(lerp(4.2, 3, k), lerp(4.4, 3.2, k)), dt, em); };
  const veLen = (c: Ctx, dt: number) => {
    const y0 = s.h < 620 || s.w < 360 ? 62 : 70; if (pha === 'ren' || pha === 'choc') {
      const W = min(s.w - 24, 340), x = (s.w - W) / 2; hop(c, x, y0, W, 40, 12, 'rgba(255,253,246,.95)'); chuVua(c, 'Độ gan', x + 14, y0 + 20, 13, '#2b1d15', 'left'); const bx = x + 72, bw = W - 130; c.fillStyle = '#e4d6b8'; c.strokeStyle = '#2b1d15'; c.lineWidth = 2.2; c.beginPath(); c.roundRect(bx, y0 + 13, bw, 14, 7); c.fill(); c.stroke(); c.fillStyle = '#e8a530'; c.beginPath(); c.roundRect(bx, y0 + 13, max(8, bw * p), 14, 7); c.fill(); c.stroke(); for (const [q, i] of [[0.4, 1], [0.7, 2], [0.94, 3]] as const) chuTo(c, '★', bx + bw * q, y0 + 20, gan() >= i ? 19 : 14, gan() >= i ? '#ffd23f' : '#b9ab8c'); chuTo(c, `x${1 + gan() * 0.5}`, x + W - 30, y0 + 21, 16, '#ffd23f');
      const [hx, hy] = K.chieu(CX, chinh.cao * (0.8 + nghe * 0.2) + 0.25, CZ - 0.5); if (cho_ === 'ngu') { zz += dt; for (let i = 0; i < 3; i++) { const k = (zz * 0.5 + i / 3) % 1; c.globalAlpha = sin(k * PI); chuTo(c, 'z', hx + 8 + k * 26 + sin(k * 9) * 4, hy - k * 44, 11 + k * 13, '#fffdf6'); } c.globalAlpha = 1; } else chuTo(c, cho_ === 'bao' ? '?' : '!', hx, hy - 14 - abs(sin(T * 10)) * 5, cho_ === 'bao' ? 34 : 44, cho_ === 'bao' ? '#ffd23f' : '#ff6a4a');
      if (nghi > 0.02) { const r = 19; c.strokeStyle = '#2b1d15'; c.lineWidth = 9; c.beginPath(); c.arc(hx, hy - 16, r + 8, 0, PI * 2); c.stroke(); c.strokeStyle = '#ff6a4a'; c.lineWidth = 5.5; c.beginPath(); c.arc(hx, hy - 16, r + 8, -PI / 2, -PI / 2 + PI * 2 * min(1, nghi)); c.stroke(); }
      if (pha === 'ren' && p < 1) { const im = cho_ !== 'ngu'; veNutTron(c, nutDi(), { hinh: 'chan', chu: im ? (giu || phimGiu ? 'Buông!' : 'Đứng im') : 'Giữ để đi', bam: giu || phimGiu, mau: im ? '#ff8a70' : undefined, sang: !im && !giu && !phimGiu && p < 0.5, mo: im && !giu && !phimGiu }, T); }
      if (pha === 'ren') CHOC.forEach((o, i) => { const b = nut(i), nhay = p > 0.9 ? sin(T * 8 + i) * 2 : 0; hop(c, b.x, b.y + nhay, b.w, b.h, 14, phimGiuChon === i ? '#ffd23f' : '#fffdf6', 3); chuTo(c, o.ten, b.x + b.w / 2, b.y + 22 + nhay, vua(c, o.ten, 16, b.w - 14), '#ffd23f'); chuVua(c, `+${Math.round(o.diem * (1 + gan() * 0.5))} điểm`, b.x + b.w / 2, b.y + 45 + nhay, 12.5); });
    }
    if (pha === 'sua' && t < 1.5) { const k = min(1, t * 6); c.save(); c.translate(s.w / 2 + sin(t * 50) * 4, s.h * 0.27); c.scale(2 - k, 2 - k); chuTo(c, 'GÂU! GÂU!', 0, 0, vua(c, 'GÂU! GÂU!', 50, s.w * 0.86), '#ff6a4a'); c.restore(); }
    for (const x of [...noi]) { x.t += dt; if (x.t > x.dai) { noi.splice(noi.indexOf(x), 1); continue; } const q = x.ai.root.position, [px, py, tr] = K.chieu(q.x, q.y + x.ai.cao + 0.1, q.z); if (tr) bongNoi(c, x.chu, clamp(px, 24, s.w - 24), max(py, y0 + 90), s.w, min(1, x.t * 6), y0 + (pha === 'dao' ? 4 : 50)); }
  };
  let phimGiuChon = -1;
  return {
    get xong() { return xong; },
    nghi(th, dt) { nghe = 0; datCho(dt, th); const x = [0.35, 1.5, 2.45, 2.2]; dien.forEach((d, i) => { d.dat(x[i] - 0.2, 0, [11.9, 11.2, 12.4, 10.2][i], [-0.5, -0.4, -0.75, -0.3][i], 1, 99); d.dung(dt, th + i * 1.3, (['huyt', 'mat', 'chi', 'chum'] as const)[i]); }); const a = sin(th * 0.16) * 0.3; K.nhin([0.4 + sin(a) * 6.2, 1.9, CZ - cos(a) * 9.4], [-0.35, 0.72, CZ - 2.6], K.gocNhin(4.7, 7.4), dt, 0); K.ve(-CZ + 6, dt, true); },
    frame(dt, c) {
      t += dt; T += dt;
      if (pha === 'dao') {
        const z = -9 + t * (10.4 / tongDao), i = Math.floor((t - 0.25) / dongDai); if (i >= loi && i < loiThoai.length && t > 0.25) { loi = i + 1; noiLoi(dien[[1, 2, 3, 0, 1][i % 5]], loiThoai[i], dongDai - 0.1); phat('phach', { to: 0.25 }); }
        caBon(dt, T, z, 1.5); me.net('vui'); datCho(dt, T); if ((buoc += dt) > 0.42) { buoc = 0; phat('buoc', { to: 0.16 }); } K.nhin([1.3 + sin(T * 0.3) * 0.5, 1.35, z + 4.9], [0.05, 0.95, z - 0.4], K.gocNhin(3.7, 5), dt, dt < t ? 6 : 0); K.ve(-z, dt); s.prompt(C.lanDau && t > 1 ? 'Chạm để bỏ qua' : ''); if (t > tongDao) { pha = 'ren'; t = 0; }
      } else if (pha === 'ren') {
        const di = (giu || phimGiu) && p < 1; if (di) p = min(1, p + (dt * (s.practice ? 0.2 : 0.135)) * (cho_ === 'mo' ? 0.6 : 1)); cT -= dt; dem = cho_ === 'mo' ? dem + dt : 0;
        if (cT <= 0) { if (cho_ === 'ngu') { cho_ = 'bao'; cT = n.bao; phat('phach', { to: 0.35, cao: 4 }); } else if (cho_ === 'bao') { cho_ = 'mo'; cT = n.mo * rand(0.8, 1.2); } else { cho_ = 'ngu'; cT = rand(n.ngu[0], n.ngu[1]); } }
        nghe += ((cho_ === 'mo' ? 0.75 : cho_ === 'bao' ? 0.34 : 0) - nghe) * min(1, dt * 12); if (cho_ === 'mo' && di && dem > 0.22) { nghi += dt * n.dc; if (Math.random() < dt * 6) phat('tick', { to: 0.5 }); } else nghi = max(0, nghi - dt * 0.2);
        const [x, z] = viTri(); me.dat(x, 0, z, -0.16, dt); if (di) { me.chay(dt, 1.5); me.than.rotation.x = 0.42; if ((buoc += dt) > 0.4) { buoc = 0; phat('buoc', { to: 0.09 }); } } else me.dung(dt, T, cho_ === 'mo' ? 'yen' : 'chum'); me.net(cho_ === 'mo' ? 'lo' : 'vui');
        ban.forEach((b, i) => { b.ng.dat([1.5, 2.35, 1.9][i], 0, [5.3, 4.9, 4.1][i], -0.3, dt); b.ng.dung(dt, T + i, i === 1 ? 'mat' : 'chum'); b.ng.net(cho_ === 'mo' ? 'lo' : 'cuoi'); }); if ((loiBan -= dt) < 0) { loiBan = rand(3, 5); noiLoi(ban[Math.floor(Math.random() * 3)].ng, cho_ === 'mo' ? 'Đứng im!' : pick(['Khẽ thôi…', 'Gần nữa đi!', 'Coi chừng cái tai nó!', 'Ê, nó cựa quậy kìa', 'Gan quá trời!']), 1.3); }
        datCho(dt, T); may(dt, 6); K.ve(-z, dt, true); s.prompt(cho_ !== 'ngu' && s.fresh ? 'Tai vểnh lên rồi, buông tay ra!' : p >= 1 ? 'Sát bên rồi, chọn một cách chọc đi!' : p < 0.08 || s.fresh ? (phimGiuChon >= 0 ? 'Giữ ↑ để rón rén, Space để chọc' : 'Giữ nút bàn chân để rón rén lại gần') : '', cho_ !== 'ngu'); if (nghi >= 1) tinh(true);
      } else if (pha === 'choc') {
        const [x, z] = viTri(); me.dat(x, 0, z, -0.3, dt); me.dung(dt, T, chon === 2 ? 'lac' : 'huyt'); me.net('cuoi'); nghe = min(1, nghe + dt * 1.3); datCho(dt, T); ban.forEach((b, i) => b.ng.dung(dt, T + i, 'mat')); may(dt, 6); K.ve(-z, dt, true); s.prompt(''); if (t > 0.95) tinh(false);
      } else {
        // Chó bật dậy, cả bọn quay đầu chạy, máy quay vòng ra sau lưng
        const [x0, z0] = viTri(), k = max(0, t - 0.55), z = z0 - (k < 0.5 ? 9 * k * k : 2.25 + (k - 0.5) * 9.6), x = lerp(x0, 0, clamp(k * 0.9, 0, 1)), qua = t < 0.5; me.dat(x, qua ? abs(sin(t * 6.3)) * 0.35 : 0, z, qua ? -0.2 : PI, dt, 13); if (qua) me.dung(dt, T, 'hai'); else me.chay(dt, min(8, k * 14)); me.net('ngac', 2);
        ban.forEach((b, i) => { const zb = [5.3, 4.9, 4.1][i] - max(0, t - 0.4 - i * 0.05) * 6.2, den = [-4.6, -3.1, -1.2][i], zc = max(zb, den); b.ng.dat(lerp([1.5, 2.35, 1.9][i], (i % 2 ? 1 : -1) * 2.35, clamp((t - 0.5) * 0.8, 0, 1)), 0, zc, t < 0.4 ? -0.3 : PI, dt); if (t < 0.4) b.ng.dung(dt, T, 'hai'); else b.ng.chay(dt, 6); b.ng.net('ngac', 2); });
        [chinh, ...(muc >= 2 ? phu : [])].forEach((d, i) => { const kd = max(0, t - 0.85 - i * 0.16), z1 = CZ + (i ? 1.8 : 0) - (kd < 0.4 ? 10 * kd * kd : 1.6 + (kd - 0.4) * 9.4); if (kd > 0) { d.dat(lerp(CX, x, clamp(kd, 0, 1)) + i * 0.6, 0, max(z1, z + 2.6 + i * 0.7), PI, dt); d.phi(dt, 8, T, 1); } else { d.dat(d.root.position.x, 0, d.root.position.z, G, dt); d.sua(dt, T, max(0, sin(t * 15))); } });
        const g = clamp((t - 0.42) / 1.15, 0, 1), a = PI + PI * (g * g * (3 - 2 * g)), R = lerp(3.4, 6.7, g); K.nhin([x + sin(a) * R * 0.92 - (1 - g) * 0.95, lerp(1.6, 3.35, g), z + cos(a) * R], [lerp(CX, x * 0.8, clamp(t * 1.3, 0, 1)), lerp(0.7, 0.95, g), lerp(CZ, z - 4.6 * g, clamp(t * 1.3 - 0.2, 0, 1))], K.gocNhin(lerp(3, 5, g), lerp(3.2, 6.95, g)), dt, 9); K.rung(t < 0.3 ? 0.4 : 0); K.ve(-z, dt, t < 1);
        s.prompt(''); if (t > 1 && !daHo) { daHo = true; noiLoi(pick(ban).ng, 'Chạy mau! Chó đuổi kìa!', 1.2); phat('oa', { to: 0.8 }); }
        if (z <= 0.05) { const o = CHOC[chon]; const them = [...(muc === 1 ? dan : [])]; for (const d of them) d.hien(false); xong = bi ? { cach: -0.8, thuong: Math.round(15 * gan()), duoi: [chinh, ...(muc >= 2 ? phu.slice(0, muc === 2 ? 2 : 3) : [])], dan: them } : { cach: o.cach, nhanh: o.nhanh, thuong: Math.round(o.diem * (1 + gan() * 0.5)), duoi: [chinh, ...(muc >= 2 ? phu.slice(0, muc === 2 ? 2 : 3) : [])], dan: them }; }
      }
      veLen(c, dt);
    },
    down(x, y) { if (pha === 'dao') { t = max(t, tongDao); return; } if (pha !== 'ren') return; if (trong(nutDi(), x, y, 6)) { giu = true; return; } for (let i = 0; i < 3; i++) { const b = nut(i); if (x > b.x && x < b.x + b.w && y > b.y - 6 && y < b.y + b.h + 10) { choc(i); return; } } giu = true; },
    up() { giu = false; },
    phim(x, y) { if (pha === 'dao') { t = max(t, tongDao); return; } phimGiu = y < 0; if (phimGiuChon < 0) phimGiuChon = 0; if (x) phimGiuChon = clamp(phimGiuChon + x, 0, 2); },
    space(d) { if (!d) return; if (pha === 'dao') t = max(t, tongDao); else choc(max(0, phimGiuChon)); },
    don() { K.bo(rom); s.prompt(''); }, soi: () => ({ pha, p, cho: cho_, nghi }),
  };
}

const CON = (muc: number) => ['chó', 'con Mực', 'đàn chó', 'đàn chó'][muc];
const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 130, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'cui', 'muong', 'canh', 'bun', 'ga'] },
  vung: (m) => (m === 0 ? ['lang'] : m === 1 ? ['lang', 'ngo', 'lang'] : m === 2 ? ['lang', 'dong', 'lang'] : ['lang', 'dong', 'song', 'lang']),
  man1,
  chay: (C) => ({
    hieu: 'ỐI! CHÓ ĐUỔI KÌA!', ten: CON(C.muc), nho: 'bi', moi: 'xuong', duoi: [], veDuoi: (c, x, y, r) => matCho(c, x, y, r, C.muc === 1 || C.muc === 3 ? '#4a3a34' : '#d9964a'), tenNho: 'viên bi', tenMoi: 'khúc xương', choang: 'Chó mải gặm xương!',
    la: ['GÂU! GÂU!', 'Grừ… gâu!', 'Gâu gâu gâu!'], ban: ['Chạy mau! Chó đuổi kìa!', 'Đợi tao với!', 'Tại mày đó, chọc nó chi!', 'Đừng quay lại nhìn!', 'Gần tới nhà rồi!', 'Dép tao đâu rồi?', 'Ha ha, chạy đi!', 'Mẹ ơi cứu con!'],
    bat: { chu: pick(['Chó tóm được rồi!', 'Bị liếm ướt cả mặt!', 'Hết đường chạy!']), loi: pick(['Nó liếm cho một mặt toàn nước miếng rồi ngồi vẫy đuôi', 'Nó ngoạm ống quần kéo lại đòi chơi tiếp', 'Nó nằm đè lên dép, chờ bạn xin lỗi']) },
    ve: { chu: 'Về tới nhà rồi!', loi: pick(['Chó ngồi ngoài cổng vẫy đuôi, hóa ra nó chỉ giữ nhà thôi. Mai mang cục xương sang xin lỗi nó nha', 'Cả bọn ôm bụng cười, thở không ra hơi', 'Đứa nào cũng rớt mất một chiếc dép, mà vui ghê']) },
  }),
};
export const info = thongTin({
  id: 'treu-cho', lead: 'Trêu chó quanh làng, tui được', titles: ['Chó tóm được ống quần', 'Chạy nhanh hơn chó con', 'Vua chạy đầu ngõ', 'Thoát cả đàn chó', 'Huyền thoại xuyên làng'],
  goalText: (_, l) => ['Chó nhà hàng xóm, chạy 250 mét', 'Chó dữ đầu ngõ, chạy 340 mét', 'Đại hội chó đuổi, chạy 430 mét', 'Chạy xuyên làng, 560 mét'][l], luatMot: 'Chọc chó dậy rồi chạy về tới sân nhà trước khi bị tóm là thắng. Điểm tính theo quãng đường, bi nhặt được, chướng ngại đã né và độ gan lúc chọc.',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Trêu chó quanh làng');
export { kb };
