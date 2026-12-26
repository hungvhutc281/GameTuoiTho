// Pháo giấy ngày hội: bấm đúng nhịp trống cho ba cái pháo giấy bung màu, diễn xong thì dọn giấy trước khi bác trưởng ban tới.
import { phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick } from '../../engine/util.ts';
import type { V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { SON, TRE, VANG } from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';
import type { De } from './luat-chay.ts';
import { LoiNoi, hetToang, nenDat, thanhDo, ytren } from './man-chung.ts';
import type { Nguoi } from './nguoi3d.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { co } from './nut-bam.ts';
import { chuTo, matNguoiLon } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs, random, floor, hypot } = Math, TAU = PI * 2;
const DU = ['rao', 'bao', 'muong', 'xe', 'bun', 'ga', 'cui'] as const;
const DE: [De, De, De, De] = [
  { dai: 210, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 4, thap: 3, ngang: 2, mem: 2 }, vat: [...DU, 'ganh'] },
  { dai: 290, v: 7.1, nhip: 1.3, cach: 6.1, duoi: 1.03, them: 0.03, hang: { mot: 3, hai: 2, thap: 3, ngang: 2, cui: 2, mem: 2 }, vat: [...DU, 'day', 'ganh', 'chum', 'dap'] },
  { dai: 370, v: 7.8, nhip: 1.14, cach: 5.7, duoi: 1.035, them: 0.066, hang: { mot: 2, hai: 3, thap: 3, ngang: 2, cui: 3, mem: 2, cong: 2 }, vat: [...DU, 'day', 'canh', 'ganh', 'chum', 'dap', 'trau'] },
  { dai: 470, v: 8.6, nhip: 0.98, cach: 5.5, duoi: 1.036, them: 0.09, hang: { hai: 4, thap: 3, ngang: 2, cui: 3, mem: 1, cua: 2, doi: 2, cong: 1 }, vat: [...DU, 'day', 'canh', 'ganh', 'chum', 'dap', 'trau', 'thoc'] },
];
/** nhip: số phách mỗi phút; giay: màn diễn dài bao lâu; toi: vòng sáng khép lại trong mấy giây; no: nốt chen giữa hai phách; doi: hai pháo cùng lúc; dung: sai lệch được phép. */
const MUC = [{ nhip: 88, giay: 22, toi: 1.45, no: 0, doi: 0, dung: 0.2, nghi: 0.24 }, { nhip: 98, giay: 24, toi: 1.25, no: 0.2, doi: 0.08, dung: 0.175, nghi: 0.16 }, { nhip: 108, giay: 26, toi: 1.1, no: 0.36, doi: 0.16, dung: 0.155, nghi: 0.1 }, { nhip: 118, giay: 28, toi: 0.95, no: 0.52, doi: 0.22, dung: 0.135, nghi: 0.06 }];
const MAU = ['#ff5a7a', '#ffd23f', '#3fb5e0', '#7fd65a', '#ff9d3f', '#b07af0'], MAU3 = ['#e0567a', '#f2b12c', '#2f9fc4'];
const THOAI = [['Hội làng mình đông vui ghê!', 'Pháo giấy tự gập đó, không có thuốc đâu.', 'Nghe trống mà bấm cho đúng nhịp nha!'], ['Hôm nay trống đánh nhanh hơn đó!', 'Trật nhịp là cả sân cười cho coi.'], ['Có lúc phải nổ hai cái một lượt nha!', 'Cả làng đang nhìn mình đó, run quá!'], ['Màn cuối của đêm hội, cố lên!', 'Nổ xong nhớ dọn, bác trưởng ban khó lắm.']];
const PX = [-1.75, 0, 1.75];

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, u = MUC[s.practice ? 0 : muc], giay = s.practice ? 12 : u.giay, r = hat(717); K.anDuong = true; const SAN = 0.55;
  const dat = K.bay((c) => {
    nenDat(c, -42, 42, -46, 18, 4, (x, z) => (abs(x) < 10 && z > -10 && z < 10 ? null : ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)]), -0.012); nenDat(c, -10, 10, -10, 12, 1, (x, z) => ((floor(x) + floor(z)) % 2 ? '#c9704c' : ['#c1694a', '#d07a54'][floor(r() * 2)]), 0);
    c.at(0, 0, -8.6, 0, 1, () => MON.dinh(c, r, 0)); c.box('#a9713d', 7, SAN, 3.6, 0, 0, 0.1); c.soft(() => { for (let i = 0; i < 13; i++) c.box(i % 2 ? '#b98350' : '#c08e58', 0.52, 0.012, 3.6, -3.24 + i * 0.54, SAN, 0.1); }); c.box(SON, 7.06, 0.34, 0.05, 0, 0.12, 1.92); c.soft(() => { for (let i = 0; i < 14; i++) c.tri(VANG, [-3.4 + i * 0.52, 0.46, 1.96], [-3.04 + i * 0.52, 0.46, 1.96], [-3.22 + i * 0.52, 0.2, 1.96], true); });
    for (const q of [-1, 1]) { c.bar(TRE, [q * 3.7, 0, 1.6], [q * 3.7, 4, 1.6], 0.07); c.bar(TRE, [q * 6.4, 0, 3.4], [q * 6.4, 4.4, 3.4], 0.06); c.at(q * 5.2, 0, -3.6, q > 0 ? 0 : PI, 1, () => MON.co(c, r, 0)); c.at(q * 8, 0, -1.4, 0, 1, () => MON.sap(c, r, q > 0 ? 1 : 3)); c.at(q * 9.2, 0, -7, 0, 1.1, () => M.tree(c, 4.4, '#4f8a45', q + 2)); }
    c.soft(() => { for (const [x0, y0, z0, x1, y1, z1] of [[-3.7, 3.9, 1.6, 3.7, 3.9, 1.6], [-6.4, 4.3, 3.4, -3.7, 3.9, 1.6], [6.4, 4.3, 3.4, 3.7, 3.9, 1.6]] as const) { const p = (q: number): V3 => [lerp(x0, x1, q), lerp(y0, y1, q) - sin(q * PI) * 0.42, lerp(z0, z1, q)], n = floor(abs(x1 - x0) / 0.42); c.rope('#efe6d2', Array.from({ length: 9 }, (_, i) => p(i / 8)), 0.014); for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.5) / n); c.tri(MAU[i % 6], [x - 0.15, y, z], [x + 0.15, y, z], [x, y - 0.36, z], true); } } });
    for (const x of [-2.4, 2.4]) { c.ball('#e2402f', x, 3.15, 1.6, 0.27, 0.23, 0.27, 2); c.cyl(VANG, 0.12, 0.12, 0.06, x, 3.34, 1.6, 10); c.cyl(VANG, 0.12, 0.12, 0.06, x, 2.88, 1.6, 10); c.bar(VANG, [x, 2.88, 1.6], [x, 2.6, 1.6], 0.03, 0.012); }
    // Bà con đứng xem, nhìn từ sau lưng
    [[-3.3, 4.9], [-2.4, 5.5], [-1.35, 5.0], [1.3, 5.2], [2.35, 4.9], [3.4, 5.5], [-4.6, 4.2], [4.7, 4.3]].forEach(([x, z], i) => c.at(x, 0, z, PI + (r() - 0.5) * 0.5, 1.5, () => M.person(c, { ...M.DAN[i % M.DAN.length] })));
    // Mấy em nhỏ chen lên trước, thấp hơn mặt sân khấu nên không che ai
    [[-0.62, 4.7], [0.1, 4.35], [0.72, 4.85]].forEach(([x, z], i) => c.at(x, 0, z, PI + (r() - 0.5) * 0.7, 0.92, () => M.person(c, { ...M.DAN[(i * 2 + 1) % M.DAN.length] })));
  });
  const trong_ = K.bay((c) => c.at(0, 0, 0, 0, 0.74, () => MON.trong(c, r, 0)), 3.05, SAN, 0.4, -0.5), phao = PX.map((x, i) => K.bay((c) => { c.sheet((q) => (floor(q * 10) % 2 ? MAU3[i] : '#fffdf6'), 10, 3, (q, v) => { const a = q * TAU, R = lerp(0.045, 0.24, v); return [sin(a) * R, v * 0.52, cos(a) * R]; }, true); c.ring(MAU3[i], 0.24, 0.02, 0, 0.52, 0); c.cyl('#c79a48', 0.03, 0.04, 0.12, 0, -0.1, 0, 8); }, x, SAN + 1.02, 0.95)), giat = [0, 0, 0];
  const bac = C.nguoi('bac', { lon: true, ao: '#f4efe2', aoIn: SON, quan: '#3b3f4a', gia: true, cao: 1.78, da: '#dba678' }), loi = new LoiNoi(), dien = [ban[0].ng, me, ban[1].ng], trongNg = ban[2].ng; bac.hien(false);
  // `chuan`: ngón tay thường chạm trễ hơn mắt nhìn chừng này giây
  // Soạn bài: mỗi phách một nốt, có chỗ nghỉ, chỗ chen, chỗ hai pháo cùng nổ
  const P = 60 / u.nhip, not_: { t: number; l: number; kq: 0 | 1 | 2 | 3 }[] = []; { let l = 1; const n = floor(giay / P); for (let i = 4; i < n - 1; i++) { const manh = i % 4 === 0; if (!manh && random() < u.nghi) continue; const moi = random() < 0.32 ? l : (l + 1 + floor(random() * 2)) % 3; l = moi; not_.push({ t: i * P, l, kq: 0 }); if (random() < u.doi && i % 2 === 0) not_.push({ t: i * P, l: (l + 1 + floor(random() * 2)) % 3, kq: 0 }); else if (random() < u.no) { l = (l + 1 + floor(random() * 2)) % 3; not_.push({ t: (i + 0.5) * P, l, kq: 0 }); } } }
  const chuan = 0.04; let pha: 'vao' | 'dien' | 'ket' | 'vo' = 'vao', t = 0, T = 0, chuoi = 0, dai = 0, dung = 0, khop = 0, vui = 0.45, xong: Xong | null = null, lc = 0, phach = -1, danh = 0, dem = 0, phimX = 0, phimY = 0;
  const cau = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Nghe trống nha, một… hai…', 'Lần này nổ cho giòn!', 'Cả sân đang chờ mình đó!'])], dl = 1.9, tong = cau.length * dl + 0.3; s.stat(0, s.practice ? 120 : DE[muc].dai); s.stat(1, 0);
  const mieng = (l: number): [number, number] => { const [x, y] = K.chieu(PX[l], SAN + 1.55, 0.95); return [x, y]; };
  /** Ba nút nổ pháo, mỗi nút dưới chân một bạn, cùng màu với pháo của bạn đó. */
  const nutNo = (l: number) => { const r = min(co(s.w, s.h) * 1.35, (s.w - 40) / 6), b = max(r * 2 + 10, min(r * 3.2, (mieng(2)[0] - mieng(0)[0]) / 2)); return { x: s.w / 2 + (l - 1) * b, y: s.h - r - 24, r }; };
  const bung = (l: number, n: number, cao = 1) => { giat[l] = 1; for (let i = 0; i < n; i++) K.det.them(PX[l] + (random() - 0.5) * 0.2, SAN + 1.6, 0.95, (random() - 0.5) * 3.4, (3.4 + random() * 4) * cao, (random() - 0.35) * 2.6, 0.13 + random() * 0.08, MAU[floor(random() * 6)], 2.4, 5.4); };
  const bam = (l: number) => {
    if (pha !== 'dien') return; const n = not_.filter((q) => !q.kq && q.l === l && abs(q.t - t + chuan) < u.dung + 0.05).sort((a, b) => abs(a.t - t) - abs(b.t - t))[0], [x, y] = mieng(l); if (!n) { giat[l] = 0.4; phat('gap', { to: 0.35 }); chuoi = 0; return; }
    const lech = abs(n.t - t + chuan); if (lech < u.dung * 0.45) { n.kq = 1; khop++; dung++; chuoi++; bung(l, 24, 1.15); phat('dap', { to: 0.95, cao: 5 }); phat('xe', { to: 0.35, cao: 3 }); s.float('BỐP!', x, y - 34, MAU[l], 28, 0.7); vui = min(1, vui + 0.05); dem += 7; } else { n.kq = 2; dung++; chuoi++; bung(l, 14); phat('dap', { to: 0.7, cao: 3 }); s.float('Bốp', x, y - 30, '#fffdf6', 21, 0.6); vui = min(1, vui + 0.028); dem += 4; }
    dai = max(dai, chuoi); if (chuoi % 10 === 0) { sfx.clap(); loi.noi(trongNg, pick(['Hay quá!', 'Đúng nhịp ghê!', 'Nổ nữa đi!']), 1.2); for (const q of [0, 1, 2]) bung(q, 8); } s.stat(1, dem);
  };
  const veNo = (c: Ctx, l: number) => { const b = nutNo(l), g = giat[l], den = not_.some((q) => !q.kq && q.l === l && abs(q.t - t) < u.dung * 0.8), r = b.r * (1 - g * 0.1); c.globalAlpha = 1; if (den) { c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.beginPath(); c.arc(b.x, b.y, r + 7, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(43,29,21,.3)'; c.beginPath(); c.arc(b.x, b.y + 5 - g * 4, r, 0, TAU); c.fill(); c.fillStyle = MAU3[l]; c.strokeStyle = '#2b1d15'; c.lineWidth = 3.5; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,253,246,.75)'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, r - 7, 0, TAU); c.stroke(); chuTo(c, 'BỐP', b.x, b.y, r * 0.5, den ? '#ffd23f' : '#fffdf6'); };
  const dienVien = (dt: number, vo = false) => { dien.forEach((n, i) => { giat[i] = max(0, giat[i] - dt * 3.4); if (vo) return; n.dat(PX[i], SAN + (giat[i] > 0.4 ? sin(giat[i] * PI) * 0.12 : 0), 0.55, sin(T * 1.3 + i) * 0.1, dt); n.dung(dt, T + i, 'yen'); for (const q of [0, 1]) n.tay[q].rotation.set(-1.32 - giat[i] * 0.7, 0, (q ? -1 : 1) * 0.32); n.net(giat[i] > 0.3 ? 'cuoi' : 'vui', 2); n.than.position.y -= abs(sin((t / P) * PI)) * 0.025; }); phao.forEach((o, i) => { const g = giat[i]; o.position.set(PX[i], SAN + 1.02 + g * 0.16, 0.95); o.scale.set(1 + g * 0.3, 1 - g * 0.12, 1 + g * 0.3); o.rotation.x = 0.16 - g * 0.2; o.rotation.z = sin(T * 2 + i) * 0.04; }); danh = max(0, danh - dt * 5); if (!vo) { trongNg.dat(3.05, SAN, -0.35, -0.2, dt); trongNg.dung(dt, T, 'yen'); trongNg.tay[0].rotation.set(-1.15 - danh * 1.1, 0, 0.2); trongNg.tay[1].rotation.set(-1.15 - (1 - danh) * 0.5, 0, -0.2); trongNg.net('cuoi', 2); } trong_.scale.setScalar(1 + danh * 0.04); };
  const danhTrong = () => { const i = floor(t / P); if (i === phach) return; phach = i; danh = 1; phat(i % 4 === 0 ? 'trong' : 'trongcon', { to: i % 4 === 0 ? 0.85 : 0.5 }); if (i >= 0 && i < 4) s.float(['Một', 'Hai', 'Ba', 'Vô!'][i], s.w / 2, s.h * 0.24, i === 3 ? '#ffd23f' : '#fffdf6', 44, P * 0.9); };
  const may = (dt: number, em: number, gan = 1) => K.nhin([sin(T * 0.3) * 0.35, lerp(3.4, 2.35, gan), lerp(11, 8.2, gan)], [0, lerp(1.9, 1.75, gan), 0.6], K.gocNhin(5.1, 7.6), dt, em);
  return {
    get xong() { return xong; },
    nghi(th, dt) { T = th; dienVien(dt); if (random() < dt * 1.3) bung(floor(random() * 3), 12); K.nhin([sin(th * 0.2) * 1.2, 2.3, 7.8], [0, 1.5, 0.4], K.gocNhin(5.2, 7.2), dt, 0); K.ve(-4, dt); },
    frame(dt, c) {
      t += dt; T += dt; const y0 = ytren(s);
      if (pha === 'vao') { dienVien(dt); const i = floor((t - 0.3) / dl); if (i >= lc && i < cau.length && t > 0.3) { lc = i + 1; loi.noi([ban[0].ng, ban[1].ng, me][i % 3], cau[i], dl - 0.1); phat('phach', { to: 0.25 }); } may(dt, dt < t ? 3 : 0, min(1, t / 1.6)); K.ve(-4, dt); s.prompt(C.lanDau && t > 1.2 ? 'Chạm để bỏ qua' : ''); if (t > tong) { pha = 'dien'; t = 0; loi.xoa(); s.prompt(''); } }
      else if (pha === 'dien') {
        danhTrong(); dienVien(dt); for (const n of not_) if (!n.kq && t - n.t > u.dung + 0.05) { n.kq = 3; chuoi = 0; vui = max(0.05, vui - 0.055); const [x, y] = mieng(n.l); s.float('Xịt…', x, y - 26, '#d9c9b0', 19, 0.6); phat('truot', { to: 0.25 }); } may(dt, 5); K.ve(-4, dt); s.prompt(s.fresh && t > 1.5 && t < 7 ? 'Vòng sáng khép vừa khít thì bấm nút cùng màu!' : '');
        if (t > giay + 0.4) { pha = 'ket'; t = 0; s.prompt(''); phat('phaohoa', { to: 0.8 }); sfx.reo(); s.float('BỐP! BỐP! BỐP!', s.w / 2, s.h * 0.3, '#ffd23f', 34, 1.6); }
      } else if (pha === 'ket') { dienVien(dt); dien.forEach((n, i) => { n.dung(dt, T + i, 'reo'); n.net('cuoi', 2); }); if (t < 1.2 && random() < dt * 22) { bung(floor(random() * 3), 10, 1.3); if (random() < 0.4) phat('dap', { to: 0.6, cao: 4 }); } may(dt, 3); K.ve(-4, dt); if (t > 1.9) { pha = 'vo'; t = 0; bac.hien(true); phat('coi', { to: 0.9 }); loi.noi(bac, 'Ai xả giấy đầy sân vầy nè?', 1.8); } }
      else {
        dienVien(dt, true); const kb_ = min(1, t / 1); bac.dat(lerp(8.4, 4.4, kb_), 0, lerp(1.5, 2.6, kb_), kb_ < 1 ? -PI / 2 : -0.9, dt); if (kb_ < 1) bac.chay(dt, 4); else bac.dung(dt, T, 'chong'); bac.net('gian', 2); const chayRa = (n: Nguoi, tre: number, vv: number) => { const e = t - tre, p = n.root.position; if (e < 0) { n.dung(dt, T, 'hai'); n.net('ngac', 2); return; } n.dat(p.x - dt * 0.7, p.z > 1.9 ? max(0, p.y - dt * 3.4) : p.y, p.z + dt * vv, -0.1, dt); if (p.y > 0.05 && p.z > 1.9) n.nhay(dt, 0.7); else n.chay(dt, vv); n.net('ngac', 2); }; chayRa(me, 0.95, 5.4); [ban[0].ng, ban[1].ng, trongNg].forEach((n, i) => chayRa(n, 0.8 + i * 0.12, 5)); K.nhin([0.9, 2.3, 8.8 + t * 0.4], [0.9, 1.2, 1], K.gocNhin(6, 8), dt, 4); K.ve(-4, dt);
        if (t > 2.4) { const k = not_.length ? dung / not_.length : 0; xong = { cach: lerp(-0.6, 1.8, k), thuong: dem + dai * 2, nho: 0, duoi: [bac] }; }
      }
      if (pha === 'dien') {
        thanhDo(c, s, 'Khán giả', vui, vui > 0.66 ? '#4d9a3c' : vui > 0.33 ? '#e8a530' : '#d9382a', `x${chuoi}`, { t: T }); const R0 = clamp(s.w * 0.072, 24, 34); for (const l of [0, 1, 2]) veNo(c, l); for (const l of [0, 1, 2]) { const [x, y] = mieng(l); c.lineWidth = 7; c.strokeStyle = '#2b1d15'; c.beginPath(); c.arc(x, y, R0, 0, TAU); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = MAU3[l]; c.stroke(); }
        for (const n of not_) { const e = n.t - t; if (n.kq || e > u.toi || e < -u.dung) continue; const [x, y] = mieng(n.l), k = clamp(e / u.toi, 0, 1), R = R0 + k * R0 * 2.6, gan = abs(e) < u.dung * 0.7; c.globalAlpha = min(1, (1 - k) * 2.2 + 0.15); c.lineWidth = 8; c.strokeStyle = '#2b1d15'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = gan ? '#ffd23f' : '#fffdf6'; c.stroke(); if (gan) { c.globalAlpha = 0.35; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, R0, 0, TAU); c.fill(); } } c.globalAlpha = 1; if (chuoi > 3) chuTo(c, `${chuoi} lần liền!`, s.w / 2, nutNo(1).y - nutNo(1).r - 26, 20 + min(8, chuoi * 0.4), '#b9f07c');
      }
      if (pha === 'vo' && t > 0.2) hetToang(c, s, ['Trưởng ban tới!', 'Nhặt giấy màu chạy mau!'], t - 0.2); loi.ve(c, K, s, dt, pha === 'vo' ? s.h * 0.22 + 66 : y0 + (pha === 'dien' ? 50 : 60));
    },
    down(x, y) { if (pha === 'vao') { t = max(t, tong); return; } const nb = [0, 1, 2].find((l) => { const b = nutNo(l); return hypot(x - b.x, y - b.y) < b.r + 14; }); if (nb !== undefined) { bam(nb); return; } let g = 0, d = 1e9; for (const l of [0, 1, 2]) { const e = abs(mieng(l)[0] - x); if (e < d) { d = e; g = l; } } bam(g); },
    phim(x, y) { if (pha === 'vao' && (x || y)) { t = max(t, tong); return; } if (x && x !== phimX) bam(x < 0 ? 0 : 2); if (y && y !== phimY) bam(1); phimX = x; phimY = y; }, space(d) { if (!d) return; if (pha === 'vao') t = max(t, tong); else bam(1); },
    don() { for (const o of [dat, trong_, ...phao]) K.bo(o); s.prompt(''); },
    soi: () => { const n = not_.find((q) => !q.kq && abs(q.t - t) < 0.07); return { pha, dung, khop, tong: not_.length, vui: +vui.toFixed(2), bam: pha === 'dien' && n ? mieng(n.l) : null }; },
  };
}

const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 120, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'bao', 'cui', 'muong', 'day', 'bun', 'ga'] },
  vung: (m) => (m === 0 ? ['hoi'] : m === 1 ? ['hoi', 'hoi', 'lang'] : ['hoi', 'lang', 'hoi', 'lang']), man1,
  chay: () => ({
    hieu: 'DỌN GIẤY MAU LÊN!', ten: 'bác trưởng ban', nho: 'giay', moi: 'chuoi', duoi: [], veDuoi: (c: Ctx, x, y, r) => matNguoiLon(c, x, y, r, '#d9d4ca', '#dba678'), tenNho: 'mớ giấy', tenMoi: 'vỏ chuối', choang: 'Bác trượt vỏ chuối!', tieng: (g, b) => phat('coi', { to: g * 0.4, ben: b, cao: random() * 3 }),
    la: ['Nhặt cho sạch nghe chưa!', 'Tuýt! Đứng lại kiểm tra!', 'Còn miếng giấy kia kìa!', 'Sân đình là của chung đó!'], ban: ['Bên kia còn kìa!', 'Nhặt lẹ lên!', 'Đợi tao với!', 'Giấy bay nữa rồi!', 'Bác tới sát rồi!', 'Bỏ vô giỏ nè!'],
    bat: { chu: pick(['Bác trưởng ban tới rồi!', 'Bị kiểm tra rồi!']), loi: pick(['Bác khen diễn hay, rồi đưa cho mỗi đứa một cây chổi quét hết sân đình', 'Cả bọn ở lại dọn với bà con, dọn xong được chia kẹo bột']) },
    ve: { chu: 'Đường sạch bong!', loi: pick(['Bác trưởng ban gật gù: diễn hay mà dọn cũng giỏi. Mỗi đứa được một cái kẹo bột', 'Giấy màu gom lại, mai cắt làm đèn ông sao']) },
  }),
};
export const info = thongTin({
  id: 'phao-giay', lead: 'Pháo giấy ngày hội, tui được', titles: ['Pháo xịt mất rồi', 'Nổ được vài tiếng', 'Tay giữ nhịp hội làng', 'Cả sân đình vỗ tay', 'Nghệ sĩ pháo giấy'], goalText: (_, l) => ['Trống chậm, dọn 210 mét', 'Có nhịp chen, 290 mét', 'Hai pháo một lượt, 370 mét', 'Trống dồn, 470 mét'][l],
  luatMot: 'Bấm đúng nhịp trống để pháo giấy bung màu. Diễn xong chạy dọc đường hội nhặt giấy, về tới đích trước bác trưởng ban là thắng.', nenNgay: () => 'hoi',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Pháo giấy ngày hội');
