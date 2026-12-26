// Bẻ ngô trộm: lẻn giữa các luống ngô, né ánh mắt chú Ba, chờ gió lên thì bẻ cho khỏi nghe tiếng rắc.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
import { phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick, rand } from '../../engine/util.ts';
import * as M from '../../stories/models.ts';
import { RA } from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';
import { NHO, buiTre, la } from './canh.ts';
import type { De } from './luat-chay.ts';
import { CanTay, LoiNoi, hetToang, nenDat, thanhDo, vongDay, ytren } from './man-chung.ts';
import type { Nguoi } from './nguoi3d.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { uon } from './vat-lieu.ts';
import { chuTo, matNguoiLon, vua } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs, hypot, atan2, random, floor } = Math, TAU = PI * 2;
const DU = ['rao', 'rom', 'bao', 'muong', 'xe', 'bun', 'cui', 'ga'] as const;
const DE: [De, De, De, De] = [
  { dai: 210, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 3, thap: 3, ngang: 2, mem: 2 }, vat: [...DU] },
  { dai: 290, v: 7.1, nhip: 1.3, cach: 6.1, duoi: 1.03, them: 0.03, hang: { mot: 3, hai: 2, thap: 4, ngang: 2, cui: 1, mem: 2 }, vat: [...DU, 'canh', 'ganh', 'chuoi'] },
  { dai: 370, v: 7.8, nhip: 1.14, cach: 5.7, duoi: 1.035, them: 0.052, hang: { mot: 2, hai: 3, thap: 3, ngang: 3, cui: 2, mem: 2, re: 2 }, vat: [...DU, 'canh', 'ganh', 'chuoi', 'trau', 'dap'] },
  { dai: 470, v: 8.6, nhip: 0.98, cach: 5.5, duoi: 1.036, them: 0.09, hang: { hai: 3, thap: 3, ngang: 3, cui: 2, mem: 1, cua: 2, doi: 2, re: 1 }, vat: [...DU, 'canh', 'day', 'ganh', 'chuoi', 'trau', 'dap', 'thoc'] },
];
/** can: mấy bắp; tam: chú nhìn xa mấy mét; goc: nửa góc nhìn; di: chú đi nhanh chừng nào; nghi: bao lâu thì nhận ra; tai: tiếng bẻ vang xa mấy mét. */
const MUC = [{ can: 4, tam: 4.2, goc: 0.42, di: 1.15, nghi: 1.5, tai: 4 }, { can: 5, tam: 4.8, goc: 0.48, di: 1.4, nghi: 2, tai: 5.5 }, { can: 6, tam: 5.4, goc: 0.52, di: 1.65, nghi: 2.5, tai: 7 }, { can: 8, tam: 5.8, goc: 0.56, di: 1.95, nghi: 3, tai: 9 }];
const LUONG = Array.from({ length: 9 }, (_, i) => -6 + i * 1.5), Z0 = -11.2, Z1 = 1.4;
const THOAI = [['Ngô non kìa, nướng lên thơm phải biết!', 'Chú Ba đang đi thăm ruộng đó.', 'Tao vô bẻ, tụi bây canh nha!'], ['Hôm nay chú đi nhanh hơn hôm qua!', 'Chờ gió lên hãy bẻ, khỏi ai nghe.'], ['Chú Ba tinh mắt lắm nha!', 'Bị nhìn thì đứng im như cây ngô á.'], ['Tám bắp! Bẻ xong là phải bay luôn.', 'Chú mà bắt được là quét sân cả tuần!']];

function quat(g: number, r: number) { const v: number[] = [], n = 14; for (let i = 0; i < n; i++) { const a = -g + (i / n) * g * 2, b = -g + ((i + 1) / n) * g * 2; for (let k = 0; k < 3; k++) { const p = (k / 3) * r, q = ((k + 1) / 3) * r; v.push(sin(a) * p, 0, cos(a) * p, sin(b) * q, 0, cos(b) * q, sin(a) * q, 0, cos(a) * q, sin(a) * p, 0, cos(a) * p, sin(b) * p, 0, cos(b) * p, sin(b) * q, 0, cos(b) * q); } } const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(v, 3)); return o; }

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, u = MUC[s.practice ? 0 : muc], can = s.practice ? 2 : u.can, r = hat(3131); K.anDuong = true;
  const dat = K.bay((c) => {
    nenDat(c, -42, 42, -46, 18, 4, (x, z) => (abs(x) < 8 && z > -14 && z < 4 ? null : ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)]), -0.012); nenDat(c, -8, 8, -14, 6, 1, (x, z) => (abs(x) < 6.9 && z > -12 && z < 2 ? ['#8f6440', '#87603c', '#976a45'][floor(r() * 3)] : z > 2.2 && z < 5 ? ['#cf9f6a', '#c99863', '#d4a671'][floor(r() * 3)] : ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)]), 0);
    c.soft(() => { for (const x of LUONG) for (let z = Z1; z > Z0; z -= 2.1) c.box('#7a5434', 0.62, 0.06, 2.1, x, 0, z - 1.05); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 18, z = 2 + r() * 5; c.cone(i % 2 ? '#7fab4c' : '#a3c766', 0.05, 0.14 + r() * 0.12, x, 0, z, 3, 0, (r() - 0.5) * 0.5); } });
    c.at(-5.2, 0, -14.6, 0.25, 1.15, () => MON.leu(c, r, 0)); c.at(8.6, 0, -8.6, -0.5, 1, () => MON.bunhin(c, r, 0)); c.at(-8.8, 0, -3.4, 0.6, 1.05, () => MON.bunhin(c, r, 0)); c.at(5.4, 0, -15.6, 0, 1, () => MON.rom(c, r, 0)); c.at(8.8, 0, 2.4, 0, 1, () => MON.rom(c, r, 0)); c.at(-9.4, 0, -11, 0, 1.1, () => M.tree(c, 4.2, RA, 3)); c.at(10.4, 0, -15, 0, 1, () => M.palm(c, 5, 0.3)); for (let i = 0; i < 6; i++) buiTre(c, r, -14 + i * 5.8, -21 - (i % 2) * 3, 5.4);
    for (const x of [-7.4, 7.4]) for (let i = 0; i < 38; i++) { const z = 1.6 - i * 0.36; c.bar(i % 2 ? '#d9b766' : '#c9a455', [x, 0, z], [x, 0.7 + r() * 0.16, z], 0.034, 0.03, 5); }
    c.at(2.2, 0, 4.1, 0.2, 0.9, () => { for (const [x, z] of [[-0.3, 0], [0.34, 0.12]]) { c.ball('#d9c29a', x, 0.26, z, 0.3, 0.32, 0.26, 2); c.ball('#cfb588', x, 0.56, z, 0.12, 0.07, 0.12, 1); } });
  });
  // Từng đoạn luống là một khối để gió thổi thì ngả nghiêng lệch nhau
  const ngo = Array.from({ length: 6 }, (_, k) => K.bay((c) => { for (const [i, x] of LUONG.entries()) for (let z = Z1 - 0.3 - k * 2.1; z > Z1 - 0.3 - (k + 1) * 2.1 && z > Z0; z -= 0.7) { if ((i * 7 + Math.round(-z / 0.7) * 5) % 11 === 0) continue; const a = x + (r() - 0.5) * 0.16, h = 1.35 + r() * 0.3, y0 = z + (r() - 0.5) * 0.14; c.bar('#8fae4e', [a, 0, y0], [a + (r() - 0.5) * 0.08, h, y0], 0.034, 0.018, 4); c.soft(() => { for (let q = 0; q < 5; q++) la(c, ['#79ad4a', '#5f9d45', '#8cc05c'][q % 3], a, 0.22 + q * 0.23, y0, q * 2.4 + r(), 0.52 + r() * 0.1, 0.12, 0.5); c.cone('#e5cf8e', 0.06, 0.24, a, h - 0.04, y0, 4); }); } }));
  const chu = C.nguoi('chuBa', { lon: true, ao: '#4f6d7a', quan: '#3b3f4a', mu: 'non', cam: 'roi', cao: 1.82, da: '#c98a5c' }), vl = uon(new MeshBasicMaterial({ color: '#ffe46a', transparent: true, opacity: 0.42, depthWrite: false, side: DoubleSide })), den = new Mesh(quat(u.goc, u.tam), vl); den.frustumCulled = false; den.renderOrder = 1; K.scene.add(den);
  const bap = (() => { const d: { x: number; z: number; o: ReturnType<typeof K.bay>; v: ReturnType<typeof K.bay>; xong: boolean; t: number }[] = []; let thu = 0; while (d.length < can + 2 && thu++ < 900) { const x = LUONG[floor(random() * 9)], z = rand(Z0 + 0.8, Z1 - 2.6); if (d.some((q) => hypot(q.x - x, q.z - z) < 2.5)) continue; d.push({ x, z, xong: false, t: 0, o: K.bay((c) => c.at(0, 0, 0, 0, 1.75, () => NHO.ngo(c))), v: K.bay((c) => c.soft(() => c.ring('#ffd23f', 0.5, 0.04, 0, 0, 0)), x, 0.07, z) }); } return d; })();
  const loi = new LoiNoi(), tay = new CanTay(s); let pha: 'vao' | 'be' | 'vo' = 'vao', t = 0, T = 0, dem = 0, nghi = 0, x = 0.75, z = 3.2, h = PI, gio = 0, gioT = rand(3, 5), gioM = 0, xong: Xong | null = null, lo = false, lc = 0, buoc = 0, lao = 0, noiT = 3, thay = false, v = 0;
  const O = { x: -3.75, z: -9, h: 0, dx: -3.75, dz: -2, mode: 'di' as 'di' | 'ngo' | 'nghe', t: 0, goc: 0 };
  const cau = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Canh lúc gió lên hãy bẻ!', 'Chú quay lưng kìa, vô lẹ!', 'Khom người xuống nha!'])], dai = 1.9, tong = cau.length * dai + 0.4; s.stat(0, s.practice ? 120 : DE[muc].dai); s.stat(1, 0);
  const NGA = [-10.2, -6, -2]; const moi = () => { const l = LUONG.map((q) => q + 0.75).slice(0, 8); O.dx = random() < 0.35 && muc ? l.reduce((a, b) => (abs(b - x) < abs(a - x) ? b : a)) : pick(l); O.dz = pick(NGA.filter((q) => abs(q - O.z) > 1)); };
  const toang = (vi: 'thay' | 'xong') => { if (pha === 'vo') return; pha = 'vo'; lo = vi === 'thay'; t = 0; O.z = clamp(O.z, z - 5.4, z - 3.4); O.x = clamp(O.x, x + 0.7, x + 1.7); tay.thoi(); s.prompt(''); loi.xoa(); sfx.drum(1); navigator.vibrate?.(100); loi.noi(chu, lo ? 'Đứa nào bẻ ngô đó?!' : 'Ủa, ngô của tui đâu rồi?', 1.7); phat('coi', { to: 0.4 }); };
  const chuDi = (dt: number) => {
    if (O.mode === 'ngo') { O.t -= dt; O.goc = sin(O.t * 2.1) * 1.15; if (O.t <= 0) { O.mode = 'di'; moi(); } chu.dung(dt, T, 'yen'); } else { const e = (O.mode === 'nghe' ? 1.5 : 1) * u.di * dt, dx = O.dx - O.x, dz = O.dz - O.z; let hx = 0, hz = 0; if (abs(dx) > 0.06) { hx = Math.sign(dx); O.x += clamp(dx, -e, e); } else if (abs(dz) > 0.06) { hz = Math.sign(dz); O.z += clamp(dz, -e, e); } else { O.mode = 'ngo'; O.t = rand(1.4, 2.4); } if (hx || hz) { const d = atan2(hx, hz); O.h += (((d - O.h + PI * 3) % TAU) - PI) * min(1, dt * 5); } O.goc += (sin(T * 1.25) * 0.42 - O.goc) * min(1, dt * 4); chu.chay(dt, u.di * (O.mode === 'nghe' ? 1.5 : 1)); }
    chu.dat(O.x, 0, O.z, O.h, dt, 8); chu.dau.rotation.y = O.goc; chu.net(nghi > 0.35 ? 'gian' : 'binh', 2); chu.tay[1].rotation.set(-0.95, 0, 0.1); den.position.set(O.x, 0.1, O.z); den.rotation.y = O.h + O.goc;
  };
  const gioThoi = (dt: number) => { gioT -= dt; if (gioT <= 0) { if (gio) { gio = 0; gioT = rand(3.6, 6); } else { gio = 1; gioT = 2.9; phat('vut', { to: 0.5, cao: -8, dai: 1.2 }); phat('ao', { to: 0.5, dai: 1.4 }); } } gioM += (gio - gioM) * min(1, dt * 3); ngo.forEach((o, i) => { o.rotation.z = -gioM * (0.075 + sin(T * 5 + i * 0.9) * 0.05) + sin(T * 1.6 + i) * 0.008; }); if (gioM > 0.3) for (let i = 0; i < 2; i++) if (random() < dt * 26) K.det.them(x - 6 + random() * 3, 0.6 + random() * 1.6, z - 5 + random() * 9, 7 + random() * 3, 0.6, random() - 0.5, 0.11, pick(['#79ad4a', '#e5cf8e', '#c9b24a']), 1.6, 0.6); };
  const banDung = (dt: number) => ban.forEach((b, i) => { b.ng.dat([1.5, -0.2, 2.9][i], 0, [3.5, 4, 3.3][i], PI + [0.1, -0.2, 0.3][i], dt); b.ng.dung(dt, T + i, nghi > 0.4 ? 'vay' : 'chum'); b.ng.net(nghi > 0.4 ? 'lo' : 'vui', 2); });
  const may = (dt: number, em: number) => K.nhin([x * 0.74, 7.1, z + 6.3], [x * 0.86, 0.5, z - 1.5], K.gocNhin(6.4, 8.8), dt, em);
  const ve3 = (dt: number) => { for (const b of bap) { b.o.visible = b.v.visible = !b.xong; if (b.xong) continue; b.o.position.set(b.x, 1.75 + sin(T * 3 + b.x) * 0.07, b.z); b.o.rotation.y = T * 2 + b.z; b.v.scale.setScalar(1 + sin(T * 4 + b.z) * 0.12); } K.ve(-z, dt); };
  return {
    get xong() { return xong; },
    nghi(th, dt) { T = th; gioThoi(0); me.dat(0.75, 0, 0.7, 2.6, dt); me.dung(dt, th, 'chum'); me.net('vui', 2); banDung(dt); O.x = -2.25; O.z = -5.6; chu.dat(O.x, 0, O.z, 0.4 + sin(th * 0.6) * 0.8, 1, 9); chu.dung(dt, th, 'yen'); den.position.set(O.x, 0.1, O.z); den.rotation.y = chu.root.rotation.y; for (const b of bap) { b.o.position.set(b.x, 1.75, b.z); b.o.rotation.y = th * 2; } K.nhin([sin(th * 0.2) * 1.2 + 0.4, 3.9, 6.9], [0, 0.7, -1.4], K.gocNhin(5.6, 8), dt, 0); K.ve(-2, dt); },
    frame(dt, c) {
      t += dt; T += dt; const y0 = ytren(s);
      if (pha === 'vao') {
        const k = min(1, t / 1.6); gioThoi(dt); chuDi(dt); me.dat(lerp(-2.6, 0.75, k), 0, lerp(6.5, 3.2, k), k < 1 ? PI - 0.8 : PI, dt); if (k < 1) me.chay(dt, 2.4); else me.dung(dt, T, 'chum'); me.net('vui', 2); banDung(dt); const i = floor((t - 0.4) / dai); if (i >= lc && i < cau.length && t > 0.4) { lc = i + 1; loi.noi([ban[0].ng, ban[1].ng, me][i % 3], cau[i], dai - 0.1); phat('phach', { to: 0.25 }); }
        K.nhin([1.4, 3.4, 8.4], [0.6, 0.8, 0], K.gocNhin(4.6, 6.4), dt, dt < t ? 3 : 0); ve3(dt); s.prompt(C.lanDau && t > 1.2 ? 'Chạm để bỏ qua' : ''); if (t > tong) { pha = 'be'; t = 0; }
      } else if (pha === 'be') {
        gioThoi(dt); chuDi(dt); const l = hypot(tay.x, tay.y), quaLuong = LUONG.some((q) => abs(q - x) < 0.3) && z < Z1 && z > Z0, vm = l * 2.75 * (quaLuong ? 0.55 : 1); v = vm; x = clamp(x + (l ? tay.x / max(l, 0.01) : 0) * vm * dt, -6.7, 6.7); z = clamp(z + (l ? tay.y / max(l, 0.01) : 0) * vm * dt, Z0 - 0.4, 3.6); if (l) h = atan2(tay.x, tay.y); me.dat(x, 0, z, h, dt, 12); if (l) { me.chay(dt, vm * 1.25); me.than.rotation.x = 0.5; if ((buoc += dt * vm) > 0.75) { buoc = 0; phat('buoc', { to: 0.12 }); } } else me.dung(dt, T, 'chum');
        if (quaLuong && l) { if ((lao -= dt) < 0) { lao = 0.3; phat('ao', { to: 0.35, cao: random() * 4 - 2 }); } if (random() < dt * 18) K.det.them(x, 0.8 + random() * 0.6, z, (random() - 0.5) * 3, 1 + random(), (random() - 0.5) * 3, 0.12, '#79ad4a', 1, 4); }
        const dx = x - O.x, dz = z - O.z, d = hypot(dx, dz), g = abs(((atan2(dx, dz) - O.h - O.goc + PI * 5) % TAU) - PI); thay = (d < u.tam && g < u.goc) || d < 0.8; const cu = l > 0.1; nghi = clamp(nghi + dt * (thay ? (cu ? u.nghi * (gio ? 0.55 : 1) : d < 1.5 ? 1 : 0.12) : -0.42), 0, 1); vl.opacity = 0.36 + nghi * 0.24; vl.color.set(nghi > 0.55 ? '#ff7a4a' : '#ffe46a'); me.net(thay ? 'lo' : 'vui', 2); if (thay && cu && random() < dt * 5) phat('tick', { to: 0.5 });
        for (const b of bap) { if (b.xong) continue; const gan = hypot(b.x - x, b.z - z) < 0.85; b.t = gan ? b.t + dt * (l > 0.5 ? 0.45 : 1.5) : max(0, b.t - dt * 2); if (b.t > 1) { b.xong = true; dem++; phat('dut', { to: gio ? 0.4 : 1 }); phat('nhat', { to: 0.5, cao: dem }); s.stat(1, dem * 10); const p = K.chieu(b.x, 1.7, b.z); s.float('+1 bắp', p[0], p[1], '#ffe46a', 23, 0.9); for (let i = 0; i < 12; i++) K.det.them(b.x, 1.1, b.z, (random() - 0.5) * 4, 1.5 + random() * 2, (random() - 0.5) * 4, 0.13, i % 2 ? '#8cc05c' : '#e5cf8e', 1.2, 5);
          if (!gio && hypot(b.x - O.x, b.z - O.z) < u.tai) { O.mode = 'nghe'; O.dx = clamp(b.x + 0.75, -5.25, 5.25); O.dz = b.z; loi.noi(chu, pick(['Tiếng gì đó?', 'Ai ngoài ruộng vậy?', 'Rắc? Chuột hả ta?']), 1.6); s.float('RẮC! Chú nghe thấy rồi', s.w / 2, s.h * 0.34, '#ffb0a0', 20, 1.2); } if (dem === can) { sfx.right(); loi.noi(ban[0].ng, 'Đủ rồi, ra đây lẹ lên!', 2); } } }
        if ((noiT -= dt) < 0) { noiT = rand(4, 6); loi.noi(nghi > 0.3 ? pick(ban).ng : random() < 0.4 ? chu : pick(ban).ng, nghi > 0.3 ? 'Đứng im! Chú ngó kìa!' : 'Khẽ thôi nha…', 1.4); }
        banDung(dt); may(dt, 5); ve3(dt); if (nghi >= 1) toang('thay'); else if (dem >= can && z > 2.1) toang('xong'); else s.prompt(thay && cu ? 'Bị nhìn rồi, đứng im!' : dem >= can ? 'Đủ ngô rồi, ra bờ ruộng!' : s.fresh && t < 6 ? (t < 3 ? 'Kéo cần bên trái để đi, né vệt sáng' : 'Đứng cạnh bắp vàng để bẻ') : '', thay && cu);
      } else {
        gioThoi(dt); const q = max(0, t - 0.45); if (q) { O.z = min(O.z + dt * 7.5, z - 2.2); O.x += clamp(x - O.x, -dt * 3, dt * 3); chu.dat(O.x, 0, O.z, 0, dt); chu.chay(dt, 5, { gio: true }); } else { chu.dat(O.x, 0, O.z, atan2(x - O.x, z - O.z), dt, 14); chu.dung(dt, T, 'chong'); } chu.net('gian', 2); den.visible = false;
        const chayRa = (n: Nguoi, tre: number, vv: number) => { const e = t - tre; if (e < 0) { n.dung(dt, T, 'hai'); n.net('ngac', 2); return; } const p = n.root.position; n.dat(p.x - dt * 0.9, 0, p.z + dt * vv, -0.2, dt); n.chay(dt, vv); n.net('ngac', 2); }; chayRa(me, 0.35, 6.4); if (t > 0.35) z = me.root.position.z; ban.forEach((b, i) => chayRa(b.ng, 0.25 + i * 0.12, 5.6)); { const p = me.root.position; K.nhin([p.x + 0.35, 2.9, p.z + 5.6], [p.x + 0.45, 0.95, p.z - 1.6], K.gocNhin(4.6, 6), dt, 9); } ve3(dt); if (t > 2.1) xong = { cach: lo ? -0.4 : 1.4, thuong: dem * 10 + (lo ? 0 : 40), nho: dem, duoi: [chu] };
      }
      if (pha === 'be') {
        thanhDo(c, s, 'Chú Ba nghi', nghi, nghi > 0.55 ? '#d9382a' : '#e8a530', `${dem}/${can}`, { t: T, nguy: nghi > 0.55 }); for (const b of bap) if (!b.xong && b.t > 0.03) { const [px, py] = K.chieu(b.x, 1.9, b.z); vongDay(c, px, py, 22, b.t, '#4d9a3c'); }
        const [ox, oy, tr] = K.chieu(O.x, chu.cao + 0.35, O.z); if (tr && (O.mode === 'nghe' || nghi > 0.15)) chuTo(c, nghi > 0.55 ? '!' : '?', ox, oy - 8 - abs(sin(T * 9)) * 5, nghi > 0.55 ? 42 : 32, nghi > 0.55 ? '#ff6a4a' : '#ffd23f');
        if (gioM > 0.4) { c.globalAlpha = min(1, (gioM - 0.4) * 3); const chuG = 'Gió lên! Bẻ đi!'; chuTo(c, chuG, s.w / 2, s.h - 40, vua(c, chuG, 24, s.w * 0.8), '#b9f07c'); c.globalAlpha = 1; }
        const m = dem >= can ? { x: 0.75, z: 3.4 } : bap.filter((b) => !b.xong).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0]; if (m) { const [mx, my] = K.chieu(m.x, 0.6, m.z); if (mx < 20 || mx > s.w - 20 || my < y0 + 60 || my > s.h - 20 || dem >= can) { const cx = s.w / 2, cy = s.h * 0.52, a = atan2(my - cy, mx - cx), R = min(s.w, s.h) * 0.36; c.save(); c.translate(cx + cos(a) * R, cy + sin(a) * R); c.rotate(a); c.fillStyle = '#ffd23f'; c.strokeStyle = '#2b1d15'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(20, 0); c.lineTo(-10, -15); c.lineTo(-4, 0); c.lineTo(-10, 15); c.closePath(); c.fill(); c.stroke(); c.restore(); } } tay.ve(c, s.fresh && t < 7, T);
      }
      if (pha === 'vo' && t > 0.25) hetToang(c, s, lo ? ['Lộ rồi!', 'Bị phát hiện rồi, chạy mau!'] : ['Chú Ba ra kìa!', 'Ôm ngô chạy mau!'], t - 0.25); loi.ve(c, K, s, dt, pha === 'vo' ? s.h * 0.22 + 66 : y0 + (pha === 'be' ? 96 : 60));
    },
    down(a, b, n) { if (pha === 'vao') t = max(t, tong); if (pha !== 'vo') tay.xuong(a, b, n); }, move(a, b, n) { tay.di(a, b, n); }, up(_a, _b, _ok, n) { tay.len(n); }, phim(a, b) { if (pha === 'vao' && (a || b)) t = max(t, tong); tay.phim(a, b); }, space(d) { if (d && pha === 'vao') t = max(t, tong); },
    don() { for (const o of [dat, ...ngo, ...bap.flatMap((b) => [b.o, b.v])]) K.bo(o); den.removeFromParent(); den.geometry.dispose(); vl.dispose(); s.prompt(''); },
    soi: () => { const m = dem >= can ? { x, z: 3.6 } : bap.filter((b) => !b.xong).sort((a, b) => hypot(a.x - x, a.z - z) + (hypot(a.x - O.x, a.z - O.z) < 3.5 ? 6 : 0) - hypot(b.x - x, b.z - z) - (hypot(b.x - O.x, b.z - O.z) < 3.5 ? 6 : 0))[0], d = m ? hypot(m.x - x, m.z - z) : 0; return { pha, dem, can, nghi: +nghi.toFixed(2), v: +v.toFixed(1), huong: pha !== 'be' || !m || (thay && nghi > 0.2) || (d < 0.6 && dem < can) ? [0, 0] : [(m.x - x) / max(d, 0.01), (m.z - z) / max(d, 0.01)] }; },
  };
}

const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 120, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'bao', 'cui', 'muong', 'canh', 'bun'] },
  vung: (m) => (m === 0 ? ['dong', 'dong', 'lang'] : m === 1 ? ['dong', 'lang', 'lang'] : ['dong', 'dong', 'song', 'lang']), man1,
  chay: () => ({
    hieu: 'BỎ NGÔ XUỐNG MAU!', ten: 'chú Ba', nho: 'ngo', moi: 'chuoi', duoi: [], veDuoi: (c: Ctx, x, y, r) => matNguoiLon(c, x, y, r, '#2a1d19', '#c98a5c'), tenNho: 'bắp ngô', tenMoi: 'vỏ chuối', choang: 'Chú giẫm vỏ chuối!', roi: 2, mauRoi: '#f2c14a', tieng: (g, b) => phat('dap', { to: g * 0.5, ben: b }),
    la: ['Đứng lại! Ngô của tao!', 'Giẫm nát ruộng rồi!', 'Con cái nhà ai đó?', 'Tao nhớ mặt rồi nha!'], ban: ['Rớt bắp ngô rồi!', 'Chạy ra đường cái đi!', 'Đợi tao với!', 'Chú chạy khỏe quá trời!', 'Nhảy qua mương mau!', 'Tối nay nướng ngô nha!'],
    bat: { chu: pick(['Chú Ba tóm được rồi!', 'Hết đường chạy!']), loi: pick(['Chú bắt cả bọn nhổ cỏ ruộng, nhổ xong chú nướng ngô cho ăn', 'Cả bọn cúi đầu xin lỗi. Chú bảo: thèm thì nói chú một tiếng']) },
    ve: { chu: 'Thoát rồi, nhóm lửa thôi!', loi: pick(['Bà bắt mang ngô sang trả. Chú Ba cười, cho lại nửa rổ', 'Ngô nướng thơm nức sân. Sáng mai cả bọn ra ruộng làm cỏ đền chú Ba']) },
  }),
};
export const info = thongTin({
  id: 'be-ngo', lead: 'Bẻ ngô trộm, tui được', titles: ['Chưa kịp bẻ bắp nào', 'Được mấy bắp ngô non', 'Bóng ma ruộng ngô', 'Vác cả bao về nhà', 'Trùm nướng ngô xóm Nhỏ'], goalText: (_, l) => ['Bẻ 4 bắp rồi chạy 210 mét', 'Bẻ 5 bắp, chú đi nhanh hơn', 'Bẻ 6 bắp, chạy 370 mét', 'Bẻ 8 bắp, chạy 470 mét'][l],
  luatMot: 'Bẻ đủ ngô, ra tới bờ ruộng rồi chạy về sân nhà là thắng. Không bị phát hiện thì được thưởng thêm và xuất phát xa hơn.', nenNgay: () => 'dong',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Bẻ ngô trộm');
