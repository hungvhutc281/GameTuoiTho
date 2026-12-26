// Tắm sông, tắm ao: bơi đuổi bắt trong dây phao có người lớn canh, mẹ gọi thì vô bờ nhặt đồ rồi chạy về trước khi chổi lông gà tới.
import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import { phat, sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick, rand } from '../../engine/util.ts';
import * as M from '../../stories/models.ts';
import { GO, RA } from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';
import { buiTre } from './canh.ts';
import type { De } from './luat-chay.ts';
import { CanTay, LoiNoi, hetToang, nenDat, thanhDo, ytren } from './man-chung.ts';
import { dep, type Nguoi } from './nguoi3d.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { uon } from './vat-lieu.ts';
import { goc, trong, veNutTron } from './nut-bam.ts';
import { chuTo, chuVua, matNguoiLon } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs, hypot, atan2, random, floor } = Math, TAU = PI * 2;
const DU = ['rao', 'rom', 'muong', 'chuoi', 'xe', 'bun', 'ga', 'cui'] as const;
const DE: [De, De, De, De] = [
  { dai: 210, v: 6.4, nhip: 1.9, cach: 7, duoi: 1.012, them: 0.025, hang: { mot: 3, thap: 2, ngang: 3, mem: 3 }, vat: [...DU] },
  { dai: 290, v: 7.1, nhip: 1.3, cach: 6.1, duoi: 1.03, them: 0.03, hang: { mot: 3, hai: 2, thap: 2, ngang: 3, cui: 2, mem: 3 }, vat: [...DU, 'day', 'ganh', 'chum'] },
  { dai: 370, v: 7.8, nhip: 1.14, cach: 5.7, duoi: 1.035, them: 0.052, hang: { mot: 2, hai: 3, thap: 3, ngang: 3, cui: 3, mem: 2, cong: 1, re: 1 }, vat: [...DU, 'day', 'canh', 'ganh', 'chum', 'trau', 'dap'] },
  { dai: 470, v: 8.6, nhip: 0.98, cach: 5.5, duoi: 1.036, them: 0.09, hang: { hai: 3, thap: 3, ngang: 3, cui: 3, mem: 1, cua: 2, doi: 2, cong: 1 }, vat: [...DU, 'day', 'canh', 'ganh', 'chum', 'trau', 'dap', 'thoc'] },
];
/** giay: chơi dưới nước bao lâu; can: bắt mấy lượt bạn; boi: các bạn bơi nhanh chừng nào; ve: mẹ đi tới bờ sông mất mấy giây. */
const MUC = [{ giay: 26, can: 4, boi: 1.35, ve: 13 }, { giay: 28, can: 5, boi: 1.6, ve: 11 }, { giay: 30, can: 6, boi: 1.85, ve: 9.5 }, { giay: 32, can: 7, boi: 2.05, ve: 8.5 }];
const X = 6.6, Z0 = -8.2, BO = 1.5;
/** Đồ để trên bờ phải nhặt đủ trước khi chạy. */
const DO_BO = [{ ten: 'đôi dép', x: -3.7, z: 3 }, { ten: 'cái nón', x: 0.4, z: 3.7 }, { ten: 'cái khăn', x: 3.5, z: 3 }];
const THOAI = [['Nóng quá, xuống tắm thôi!', 'Có chú Tư ngồi canh rồi, xuống đi!', 'Tao bắt, tụi bây bơi trốn nha!'], ['Bữa nay tao tập lặn được rồi đó!', 'Nhớ đừng qua dây phao nha.'], ['Đố mày bắt được tao!', 'Mẹ dặn tắm một chút thôi đó…'], ['Chơi trận cuối, ai thua gánh nước!', 'Nghe mẹ gọi là phải lên liền.']];

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, u = MUC[s.practice ? 0 : muc], giay = s.practice ? 14 : u.giay, r = hat(5151); K.anDuong = true; const datY = (z: number) => clamp((z - BO) / 1, 0, 1) * 0.22;
  const dat = K.bay((c) => {
    const nuoc = ['#58b2be', '#62bac4', '#54acb8']; nenDat(c, -42, 42, -12, 2, 2, () => nuoc[floor(r() * 3)], 0); nenDat(c, -44, 44, -46, -11.6, 4, () => ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)], 0.16); for (let x = -42; x < 42; x += 2) c.quad('#b99a68', [x, -0.1, -11], [x + 2, -0.1, -11], [x + 2, 0.18, -12], [x, 0.18, -12], true);
    for (let x = -42; x < 42; x += 2) { c.soft(() => { c.quad(['#d9bb84', '#d2b27a'][abs(x / 2) % 2], [x, 0.23, 2.7], [x + 2, 0.23, 2.7], [x + 2, -0.12, 1.1], [x, -0.12, 1.1]); }); } nenDat(c, -42, 42, 2.7, 4.7, 2, () => ['#dcc08c', '#d6b880', '#e0c694'][floor(r() * 3)], 0.225); nenDat(c, -42, 42, 4.7, 18.7, 2, () => ['#93b858', '#8bb052', '#9bc060'][floor(r() * 3)], 0.222);
    c.soft(() => { for (let i = 0; i < 90; i++) c.cone(i % 2 ? '#7fab4c' : '#a3c766', 0.05, 0.16 + r() * 0.14, (r() - 0.5) * 22, 0.2, 4.9 + r() * 4, 3, 0, (r() - 0.5) * 0.5); for (let i = 0; i < 30; i++) c.ball('#b99a68', (r() - 0.5) * 20, 0.24, 2.6 + r() * 2, 0.06, 0.03, 0.05, 0); });
    // Dây phao đỏ trắng quây chỗ tắm
    const phao = (x: number, z: number, i: number) => c.ball(i % 2 ? '#fffdf6' : '#e2402f', x, 0.06, z, 0.17, 0.15, 0.17, 2); let i = 0; for (let x = -7.2; x <= 7.21; x += 0.72) phao(x, -8.9, i++); for (let z = -8.2; z < 1.1; z += 0.72) { phao(-7.2, z, i); phao(7.2, z, i++); }
    // Cầu ao bằng ván, chỗ chú Tư ngồi
    c.at(4.9, 0, 0, 0, 1, () => { for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 1.6], [0.6, 1.6]] as const) c.bar(GO, [x, -0.6, z], [x, 0.42, z], 0.07); for (let k = 0; k < 8; k++) c.box(k % 2 ? '#b98350' : '#a9713d', 1.5, 0.07, 0.32, 0, 0.36, -0.75 + k * 0.36); });
    for (const [x, z, n] of [[-4.9, -4.4, 10], [3.2, -6.6, 9], [-1.2, -7.6, 7]] as const) { c.soft(() => { for (let k = 0; k < n; k++) { const a = k * 2.4, d = Math.sqrt(k / n) * 1.25; c.ball(k % 2 ? '#4f8f47' : '#6fa84c', x + cos(a) * d, 0.03, z + sin(a) * d * 0.7, 0.34, 0.012, 0.31, 1); } }); for (let k = 0; k < 2; k++) { const px = x + (k ? 0.5 : -0.4), pz = z + (k ? 0.2 : -0.3); c.bar('#6fa84c', [px, 0, pz], [px, 0.34, pz], 0.02, 0.02, 4); for (let q = 0; q < 7; q++) c.ball('#f09ab0', px + cos((q / 7) * TAU) * 0.09, 0.4, pz + sin((q / 7) * TAU) * 0.09, 0.055, 0.11, 0.055, 1); c.ball('#ffd23f', px, 0.4, pz, 0.05, 0.05, 0.05, 0); } }
    c.at(-10.4, 0.02, -7.6, 0.5, 1, () => M.boat(c, { l: 4.4, cabin: true })); c.at(-9.6, -0.42, -1.2, 0.9, 1.45, () => M.buffalo(c)); for (let k = 0; k < 7; k++) buiTre(c, r, -17 + k * 5.6, -14.6 - (k % 2) * 2, 5); c.at(-6, 0.16, -18.5, 0, 1, () => M.house(c, 5.4, { la: true })); c.at(5, 0.16, -20, 0, 1, () => M.house(c, 5.8)); c.at(11.5, 0.16, -16, 0, 1, () => M.palm(c, 5.6, 0.4)); c.at(-12, 0.16, -16.4, 0, 1, () => M.tree(c, 4.6, RA, 3)); c.at(8.6, 0.2, 4.8, 0, 1, () => M.palm(c, 5.2, 0.5)); c.at(-8.4, 0.2, 5.2, 0, 1, () => M.tree(c, 4.2, RA, 2));
    c.at(-7.4, 0.2, 8.6, 0.2, 0.8, () => MON.chuoi(c, r, 0)); for (const [x, z] of [[-1.7, 3.2], [2, 3.3]] as const) c.at(x, 0.23, z, x, 1, () => { dep(c, '#7fb6d9'); c.at(0.17, 0, 0.03, 0.2, 1, () => dep(c, '#7fb6d9')); });
  });
  const lap = K.bay((c) => c.soft(() => { for (let i = 0; i < 70; i++) c.box(i % 3 ? '#a6dfe4' : '#d4f4f5', 0.3 + r() * 0.9, 0.008, 0.045, (r() - 0.5) * 30, 0.012, -10.8 + r() * 11.6); }));
  const phaoCuu = K.bay((c) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU; c.bar(floor(i / 3) % 2 ? '#fffdf6' : '#e2402f', [cos(a) * 0.3, 0, sin(a) * 0.3], [cos(b) * 0.3, 0, sin(b) * 0.3], 0.085, 0.085, 8); } }, 5.4, 0.52, -0.2);
  const mon = DO_BO.map((d, i) => { const o = K.bay((c) => { if (!i) { c.at(-0.14, 0, 0, 0.2, 1.7, () => dep(c)); c.at(0.16, 0, 0.05, -0.15, 1.7, () => dep(c)); } else if (i === 1) { c.cone('#ecd9a0', 0.42, 0.27, 0, 0, 0, 20); c.soft(() => { for (const q of [0.35, 0.65, 0.9]) c.ring('#c9ac62', 0.42 * q, 0.008, 0, 0.27 * (1 - q) + 0.008, 0); }); } else { c.box('#e0567a', 0.62, 0.09, 0.4); c.soft(() => { for (const x of [-0.2, 0, 0.2]) c.box('#fffdf6', 0.06, 0.094, 0.402, x); }); } }, d.x, 0.24, d.z), v = K.bay((c) => c.soft(() => c.ring('#ffd23f', 0.62, 0.045, 0, 0, 0)), d.x, 0.27, d.z); v.visible = false; return { ...d, o, v, xong: false }; });
  const song = Array.from({ length: 16 }, () => { const m = new Mesh(new RingGeometry(0.42, 0.5, 26), uon(new MeshBasicMaterial({ color: '#f2ffff', transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }))); m.rotation.x = -PI / 2; m.frustumCulled = false; m.renderOrder = 1; K.scene.add(m); return { m, t: 9 }; }); let sI = 0;
  const vong = (x: number, z: number) => { const v = song[sI = (sI + 1) % 16]; v.t = 0; v.m.position.set(x, 0.03, z); }; const toe = (x: number, z: number, n: number, m = 3) => { for (let i = 0; i < n; i++) K.tron.them(x + (random() - 0.5) * 0.5, 0.1, z + (random() - 0.5) * 0.5, (random() - 0.5) * m, 1.4 + random() * m * 0.8, (random() - 0.5) * m, 0.05 + random() * 0.07, i % 3 ? '#a6dfe4' : '#ffffff', 0.7); };
  const chuTu = C.nguoi('chuTu', { lon: true, ao: '#e9e4d8', quan: '#4b5f7a', mu: 'non', cao: 1.8, da: '#c98a5c' }), ma = C.nguoi('me', { lon: true, nu: true, toc: 'bui', ao: '#b0486a', quan: '#2f2a33', dai: true, cam: 'long', cao: 1.72, da: '#e2a878' });
  const nutLan = () => { const g = goc(s.w, s.h).phai, r = g.r * 1.2; return { x: g.x - r + g.r, y: g.y - r + g.r, r }; };
  const loi = new LoiNoi(), tay = new CanTay(s); let pha: 'vao' | 'boi' | 'goi' | 'vo' = 'vao', t = 0, T = 0, dem = 0, x = -0.5, z = 0.2, h = PI, lan = 0, lanCho = 0, xong: Xong | null = null, lo = false, lc = 0, quat = 0, noiT = 3, conMe = 1, nhun = 0, quaPhao = 0, goi2 = 0;
  const B = ban.map((b, i) => ({ ng: b.ng, i: b.i, x: [-3, 2.6, 0.4][i], z: [-2.6, -3.4, -5.6][i], h: 0, dx: 0, dz: -4, lan: 0, cho: 1 + i, thua: 0, ten: ['Tôm', 'Hoa', 'Tèo', 'Na'][b.i], s: 0 }));
  const cau = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Bơi thôi, nước mát ghê!', 'Bữa nay tao không để mày bắt đâu!', 'Chú Tư canh rồi, xuống đi!'])], dai = 1.9, tong = cau.length * dai + 0.5; s.stat(0, s.practice ? 120 : DE[muc].dai); s.stat(1, 0); const nguoiLon = (n: Nguoi) => n.net('vui', 2);
  const ngoiCau = (dt: number) => { chuTu.dat(4.9, 0.42 - 0.3, -0.35, PI + 0.5 + sin(T * 0.4) * 0.35, dt, 9); chuTu.dung(dt, T, quaPhao > 0 ? 'vay' : 'yen'); for (const i of [0, 1]) { chuTu.dui[i].rotation.x = -1.45; chuTu.cang[i].rotation.x = 1.35; } nguoiLon(chuTu); };
  const duoiNuoc = (n: Nguoi, px: number, pz: number, hh: number, v: number, dt: number, chim: number) => { n.dat(px, lerp(v > 0.35 ? -0.5 : -0.62, -1.75, chim) + sin(T * 2.4 + px) * 0.02, pz, hh, dt, 8); if (v > 0.35) n.boi(dt, v); else n.dungNuoc(dt, T + pz); n.bong.visible = false; };
  const lanSau = () => { if (pha !== 'boi' || lanCho > 0 || lan > 0) return; lan = 1.25; lanCho = 3.4; phat('nuoc', { to: 0.7, cao: -3 }); toe(x, z, 14); vong(x, z); };
  const toang = (k: boolean) => { if (pha === 'vo') return; pha = 'vo'; lo = k; t = 0; { const p = ma.root.position; if (hypot(p.x - x, p.z - z) > 4.5) ma.dat(x + 3, 0.22, z - 0.6, -PI / 2, 1, 99); } tay.thoi(); loi.xoa(); s.prompt(''); loi.noi(ma, k ? 'Bắt được một đứa nè!' : 'Đứng lại! Về ăn cơm!', 1.6); sfx.drum(1); };
  const nuocDong = (dt: number) => { lap.position.x = sin(T * 0.5) * 0.7; lap.position.z = sin(T * 0.35) * 0.2; phaoCuu.position.y = 0.52; for (const v of song) { v.t += dt; const k = v.t / 1.1; v.m.visible = k < 1; if (k >= 1) continue; v.m.scale.setScalar(0.5 + k * 2.4); (v.m.material as MeshBasicMaterial).opacity = 0.75 * (1 - k); } };
  const mePhai = (dt: number, dkX: number, dkY: number) => {
    const l = hypot(dkX, dkY), can = z > BO + 0.25, vm = l * (can ? 4 : lan > 0 ? 3.5 : 2.35); if (l) h = atan2(dkX, dkY); x = clamp(x + (l ? dkX / l : 0) * vm * dt, -X, X); const zc = z + (l ? dkY / l : 0) * vm * dt; quaPhao = max(0, quaPhao - dt); if (zc < Z0 && quaPhao <= 0 && l) { quaPhao = 2.6; phat('coi', { to: 0.8 }); loi.noi(chuTu, 'Quay vô! Đừng qua dây phao!', 1.8); } z = clamp(zc, Z0, pha === 'goi' ? 5 : BO); lan = max(0, lan - dt); lanCho = max(0, lanCho - dt);
    if (can || (pha === 'goi' && z > BO - 0.1)) { me.dat(x, datY(z), z, h, dt, 12); me.bong.visible = true; if (l) me.chay(dt, vm); else me.dung(dt, T, 'yen'); if (l && random() < dt * 14) K.tron.them(x, 0.5, z, (random() - 0.5) * 2, 0.5, (random() - 0.5) * 2, 0.05, '#a6dfe4', 0.5); } else { duoiNuoc(me, x, z, h, vm, dt, lan > 0 ? min(1, (1.25 - lan) * 5, lan * 5) : 0); if (l && lan <= 0 && (quat -= dt * (1 + l)) < 0) { quat = 0.62; phat('cheo', { to: 0.22 }); vong(x, z); toe(x + sin(h) * 0.5, z + cos(h) * 0.5, 4, 1.6); } if (lan > 0 && random() < dt * 24) K.tron.them(x + (random() - 0.5) * 0.4, 0.03, z, 0, 0.5, 0, 0.05, '#ffffff', 0.4, 0); }
  };
  const banBoi = (dt: number, len: boolean) => { for (const b of B) {
    b.thua = max(0, b.thua - dt); b.lan = max(0, b.lan - dt); b.cho -= dt; const dx = b.x - x, dz = b.z - z, d = hypot(dx, dz), so = lan <= 0 && d < 3.1; let vx = 0, vz = 0; if (len) { vx = (b.i - 1.5) * 1.4 - b.x; vz = 9 - b.z; } else if (b.thua > 0) { vx = vz = 0; } else { if (so) { vx = dx / max(d, 0.1); vz = dz / max(d, 0.1); } else { if (hypot(b.dx - b.x, b.dz - b.z) < 0.7) { b.dx = rand(-X + 0.6, X - 1.6); b.dz = rand(Z0 + 0.6, 0.2); } vx = (b.dx - b.x) * 0.5; vz = (b.dz - b.z) * 0.5; } vx += b.x < -X + 1.1 ? 1.3 : b.x > X - 1.6 ? -1.3 : 0; vz += b.z < Z0 + 1 ? 1.3 : b.z > 0 ? -1.3 : 0; if (abs(b.x - 4.9) < 1.5 && b.z > -1.8) vx -= 1; for (const q of B) if (q !== b) { const e = hypot(b.x - q.x, b.z - q.z); if (e < 1.2) { vx += (b.x - q.x) * 0.7; vz += (b.z - q.z) * 0.7; } } if (so && d < 1.7 && b.cho < 0 && muc > 0) { b.lan = 0.95; b.cho = rand(4, 6.5); phat('nuoc', { to: 0.4 }); toe(b.x, b.z, 9); vong(b.x, b.z); } }
    const l = hypot(vx, vz), vm = len ? 3.4 : l < 0.12 ? 0 : (so ? u.boi : u.boi * 0.55) * (b.lan > 0 ? 1.75 : 1); if (l > 0.12) { b.h = atan2(vx, vz); b.x += (vx / l) * vm * dt; b.z += (vz / l) * vm * dt; } if (!len) { b.x = clamp(b.x, -X, X); b.z = clamp(b.z, Z0, 0.9); }
    if (len && b.z > BO) { b.ng.dat(b.x, datY(b.z), b.z, b.h, dt); b.ng.bong.visible = true; b.ng.chay(dt, vm); } else duoiNuoc(b.ng, b.x, b.z, b.thua > 0 ? atan2(-dx, -dz) : b.h, vm, dt, b.lan > 0 ? min(1, (0.95 - b.lan) * 6, b.lan * 6) : 0); b.ng.net(b.thua > 0 ? 'cuoi' : so ? 'ngac' : 'vui', 2); if (vm > 0.4 && b.lan <= 0 && (b.s -= dt) < 0) { b.s = 0.8; vong(b.x, b.z); }
    if (!len && pha === 'boi' && b.thua <= 0 && b.lan <= 0 && d < 0.95) { b.thua = 2.4; dem++; s.stat(1, dem * 15); sfx.right(); phat('nuoc', { to: 0.9 }); toe(b.x, b.z, 26, 4.4); vong(b.x, b.z); const p = K.chieu(b.x, 0.9, b.z); s.float(`Bắt được ${b.ten}!`, p[0], p[1], '#b9f07c', 22, 1); loi.noi(b.ng, pick(['Trời ơi, trúng rồi!', 'Hên thôi nha!', 'Thả tao ra, bắt lại nè!']), 1.3); if (dem % 2) sfx.cuoi(); } } };
  const may = (dt: number, em: number) => K.nhin([x * 0.62, 6.1, z + 6.5], [x * 0.78, 0.2, z - 1.7], K.gocNhin(6.6, 8.6), dt, em);
  return {
    get xong() { return xong; },
    nghi(th, dt) { T = th; nuocDong(dt); ngoiCau(dt); ma.hien(false); duoiNuoc(me, -0.6, -1.6, 0.2 + sin(th) * 0.2, 0, dt, 0); me.net('cuoi', 2); B.forEach((b, i) => { duoiNuoc(b.ng, [-2.4, 1.4, 0.4][i] + sin(th * 0.7 + i) * 0.2, [-3, -2.4, -4.4][i], [0.7, -0.6, 0.1][i], i === 2 ? 1 : 0, dt, 0); b.ng.net('cuoi', 2); }); if (random() < dt * 2.4) { const px = rand(-3, 2), pz = rand(-4.4, -1.4); vong(px, pz); toe(px, pz, 6); } K.nhin([sin(th * 0.2) * 1.4, 2.7, 4.6], [0.2, 0.35, -2.6], K.gocNhin(5.2, 7.6), dt, 0); K.ve(2, dt); },
    frame(dt, c) {
      t += dt; T += dt; const y0 = ytren(s); nuocDong(dt);
      if (pha === 'vao') {
        ma.hien(false); ngoiCau(dt); B.forEach((b, i) => { const k = clamp(t * 0.9 - i * 0.35, 0, 1), px = lerp([-2.4, 1.4, 0][i], b.x, k); if (k < 0.6) { b.ng.dat(px, 0.22, lerp(5.2, 1.6, k / 0.6), PI, dt); b.ng.chay(dt, 4); } else if (k < 1) { const q = (k - 0.6) / 0.4; b.ng.dat(px, 0.2 + sin(q * PI) * 1.1 - q * 0.6, lerp(1.6, b.z, q), PI, dt); b.ng.nhay(dt, 1); b.s = -1; } else { if (b.s === -1) { b.s = 0.5; phat('nuoc', { to: 0.9, cao: i * 2 - 2 }); toe(b.x, b.z, 26, 4.4); vong(b.x, b.z); } duoiNuoc(b.ng, b.x, b.z, 0, 0, dt, 0); } b.ng.net('cuoi', 2); });
        const k = clamp(t * 0.8 - 1.15, 0, 1); if (k <= 0) { me.dat(-0.5, 0.22, 2.9, PI, dt); me.dung(dt, T, 'vay'); } else if (k < 1) { me.dat(-0.5, 0.2 + sin(k * PI) * 1.2 - k * 0.7, lerp(2.9, 0.2, k), PI, dt); me.nhay(dt, 1); nhun = 1; } else { if (nhun) { nhun = 0; phat('nuoc', { to: 1 }); toe(x, z, 30, 4.8); vong(x, z); sfx.cuoi(); } duoiNuoc(me, x, z, PI, 0, dt, 0); } me.net('cuoi', 2);
        const i = floor((t - 0.4) / dai); if (i >= lc && i < cau.length && t > 0.4) { lc = i + 1; loi.noi([ban[0].ng, ban[1].ng, me][i % 3], cau[i], dai - 0.1); } K.nhin([1.6, 4.4, 9.4], [0, 0.5, -0.6], K.gocNhin(5.4, 9), dt, dt < t ? 3 : 0); K.ve(-z, dt); s.prompt(C.lanDau && t > 1.2 ? 'Chạm để bỏ qua' : ''); if (t > max(tong, 2.6)) { pha = 'boi'; t = 0; }
      } else if (pha === 'boi') {
        mePhai(dt, tay.x, tay.y); me.net(quaPhao > 0 ? 'ngac' : 'cuoi', 2); banBoi(dt, false); ngoiCau(dt); if ((noiT -= dt) < 0) { noiT = rand(3, 5); loi.noi(pick(B).ng, pick(['Lêu lêu, bắt không được!', 'Nước mát ghê!', 'Nó tới kìa, lặn!', 'Ê, đừng có té nước!', 'Bơi ếch nè!']), 1.4); } may(dt, 5); K.ve(-z, dt); s.prompt(quaPhao > 0 ? 'Không được bơi qua dây phao!' : s.fresh && t < 6 ? (t < 3 ? 'Kéo cần bên trái để bơi tới bắt bạn' : 'Bấm nút Lặn để tới gần mà không ai thấy') : '', quaPhao > 0);
        if (t > giay) { pha = 'goi'; t = 0; lan = 0; s.prompt(''); phat('trong', { to: 0.8 }); phat('oa', { to: 0.8 }); loi.xoa(); ma.hien(true); loi.noi(ma, 'Tắm lâu quá rồi! Về ăn cơm!', 2.2); for (const m of mon) m.v.visible = true; }
      } else if (pha === 'goi') {
        mePhai(dt, tay.x, tay.y); me.net('ngac', 2); banBoi(dt, true); ngoiCau(dt); conMe = 1 - t / u.ve; const mx = lerp(13.5, 4.4, min(1, t / u.ve * 1.15)), dm = conMe < 0.13 ? 1 : 0; const px = dm ? ma.root.position.x + clamp(x - ma.root.position.x, -dt * 3.4, dt * 3.4) : mx, pz = dm ? ma.root.position.z + clamp(max(z, 2.4) - ma.root.position.z, -dt * 3.4, dt * 3.4) : 4.6; ma.dat(px, 0.22, pz, dm ? atan2(x - px, max(z, 2.4) - pz) : -PI / 2, dt, 8); ma.chay(dt, 2.6, { gio: true }); ma.net('gian', 2); if ((goi2 -= dt) < 0) { goi2 = 2.4; if (t > 2) loi.noi(ma, pick([`${['Tôm', 'Hoa', 'Tèo', 'Na'][C.minh]} ơi! Về!`, 'Nguội hết cơm rồi!', 'Lên bờ ngay cho mẹ!']), 1.5); }
        for (const m of mon) { m.v.scale.setScalar(1 + sin(T * 6) * 0.1); if (!m.xong && hypot(m.x - x, m.z - z) < 0.8) { m.xong = true; m.o.visible = m.v.visible = false; sfx.pickup(); const p = K.chieu(m.x, 0.8, m.z); s.float(`Có ${m.ten}!`, p[0], p[1], '#ffd23f', 21, 0.9); if (m.ten === 'đôi dép') me.mangDep(true, true); } } may(dt, 5); K.ve(-z, dt); const con = mon.filter((m) => !m.xong); s.prompt(t > 1.5 ? (z < BO ? 'Bơi vô bờ mau!' : con.length ? `Còn thiếu ${con.map((m) => m.ten).join(', ')}` : '') : ''); if (!con.length) toang(false); else if (hypot(ma.root.position.x - x, ma.root.position.z - z) < 1 || conMe < -0.35) toang(true);
      } else {
        ngoiCau(dt); const q = max(0, t - (lo ? 0.75 : 0.3)); const p = me.root.position; if (q) { me.dat(p.x - dt * 0.6, 0.22, p.z + dt * 6.2, -0.1, dt); me.chay(dt, 6.2); } else me.dung(dt, T, 'hai'); me.net('ngac', 2); B.forEach((b, i) => { const e = b.ng.root.position; b.ng.dat(e.x + (e.x < x ? -0.5 : 0.5) * dt, 0.22, max(e.z, 3) + dt * 5.4, 0, dt); b.ng.chay(dt, 5.4); b.ng.net(i ? 'cuoi' : 'ngac', 2); }); const m = ma.root.position, qm = max(0, t - 0.7); if (qm) { ma.dat(m.x + clamp(p.x - m.x, -dt * 3, dt * 3), 0.22, m.z + clamp(p.z - 2 - m.z, -dt * 7, dt * 7), 0, dt); ma.chay(dt, 5, { gio: true }); } else { ma.dat(m.x, 0.22, m.z, atan2(p.x - m.x, p.z - m.z), dt); ma.dung(dt, T, 'chong'); } ma.net('gian', 2); K.nhin([p.x * 0.6, 2.8, p.z + 5.6], [p.x * 0.8, 1, p.z - 1.6], K.gocNhin(4.8, 6), dt, 8); K.ve(-p.z, dt);
        if (t > 2) xong = { cach: lo ? -0.4 : clamp(conMe * 2.6 + (dem >= u.can ? 0.6 : 0), 0, 2), thuong: dem * 15 + (lo ? 0 : 30), nho: 0, duoi: [ma] };
      }
      if (pha === 'boi') {
        thanhDo(c, s, 'Giờ chơi', 1 - t / giay, t > giay - 5 ? '#e88a1c' : '#4aa8c0', `${dem}/${u.can}`, { t: T, nguy: t > giay - 4 }); veNutTron(c, nutLan(), { hinh: 'xuong', chu: 'Lặn', bam: lan > 0, vong: 1 - lanCho / 3.4, mauVong: '#4aa8c0', mo: lanCho > 0, sang: s.fresh && t > 3 && t < 6 && lanCho <= 0 }, T); tay.ve(c, s.fresh && t < 3, T);
      } else if (pha === 'goi') { thanhDo(c, s, 'Mẹ sắp tới', clamp(1 - conMe, 0, 1), '#d9382a', `${mon.filter((m) => m.xong).length}/3`, { t: T, nguy: conMe < 0.35 }); for (const m of mon) if (!m.xong) { const [px, py, tr] = K.chieu(m.x, 0.9 + abs(sin(T * 5)) * 0.2, m.z); if (tr) { chuTo(c, '▼', px, py, 24, '#ffd23f'); if (z > BO - 1) chuVua(c, m.ten, px, py - 20, 13, '#fffdf6'); } } tay.ve(c, false, T); if (t < 1.5) hetToang(c, s, ['Mẹ gọi kìa!', 'Vô bờ nhặt đồ mau!'], t, '#ff8a4a'); }
      if (pha === 'vo' && t > 0.25) hetToang(c, s, lo ? ['Ối, mẹ tới rồi!', 'Chạy đằng trời!'] : ['Đủ đồ rồi!', 'Chạy về trước mẹ mau!'], t - 0.25); loi.ve(c, K, s, dt, pha === 'vo' || (pha === 'goi' && t < 1.5) ? s.h * 0.22 + 66 : y0 + (pha === 'vao' ? 60 : 96));
    },
    down(a, b, n) { if (pha === 'vao') t = max(t, tong, 2.6); if (pha === 'boi' && trong(nutLan(), a, b, 12)) { lanSau(); return; } if (pha !== 'vo') tay.xuong(a, b, n); }, move(a, b, n) { tay.di(a, b, n); }, up(_a, _b, _ok, n) { tay.len(n); }, phim(a, b) { if (pha === 'vao' && (a || b)) t = max(t, tong, 2.6); tay.phim(a, b); }, space(d) { if (!d) return; if (pha === 'vao') t = max(t, tong, 2.6); else lanSau(); },
    don() { for (const o of [dat, lap, phaoCuu, ...mon.flatMap((m) => [m.o, m.v])]) K.bo(o); for (const v of song) { v.m.removeFromParent(); v.m.geometry.dispose(); (v.m.material as MeshBasicMaterial).dispose(); } s.prompt(''); },
    soi: () => { const m = pha === 'goi' ? mon.filter((o) => !o.xong).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0] : B.filter((b) => b.thua <= 0 && b.lan <= 0).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0], d = m ? hypot(m.x - x, m.z - z) : 0; return { pha, dem, lan: +lan.toFixed(2), conMe: +conMe.toFixed(2), huong: (pha !== 'boi' && pha !== 'goi') || !m ? [0, 0] : [(m.x - x) / max(d, 0.01), (m.z - z) / max(d, 0.01)] }; },
  };
}

const kb: KichBan = {
  de: DE, thu: { ...DE[0], dai: 120, cach: 10, duoi: 0.93, nhip: 2.1, vat: ['rao', 'rom', 'cui', 'muong', 'day', 'bun', 'ga'] },
  vung: (m) => (m === 0 ? ['song', 'song', 'lang'] : m === 1 ? ['song', 'song', 'lang', 'lang'] : ['song', 'lang', 'dong', 'song', 'lang']), man1,
  chay: () => ({
    hieu: 'VỀ ĂN CƠM NGAY!', ten: 'mẹ', nho: 'cua', moi: 'chuoi', duoi: [], veDuoi: (c: Ctx, x, y, r) => matNguoiLon(c, x, y, r, '#2a1d19', '#e2a878'), tenNho: 'con cua', tenMoi: 'vỏ chuối', choang: 'Mẹ khựng lại vì vỏ chuối!', tieng: (g, b) => phat('dap', { to: g * 0.45, ben: b }),
    la: ['Tắm gì mà tắm cả buổi!', 'Đứng lại cho mẹ!', 'Cơm canh nguội hết rồi!', 'Đếm tới ba nha! Một… hai…'], ban: ['Mẹ mày dữ quá trời!', 'Chạy lẹ, còn kịp ăn cơm!', 'Quần áo ướt nhẹp luôn!', 'Đợi tao với, tuột dép!', 'Bắt cua đi kìa!', 'Mai tắm nữa nha!'],
    bat: { chu: pick(['Mẹ tóm được rồi!', 'Chổi lông gà tới rồi!']), loi: pick(['Mẹ lấy khăn lau tóc cho, vừa lau vừa la. Tối nay rửa hết chồng chén', 'Mẹ giơ chổi lên rồi lại phì cười, dắt cả bọn về ăn cơm']) },
    ve: { chu: 'Về kịp bữa cơm!', loi: pick(['Mẹ về tới sau, thấy cả bọn ngồi ngay ngắn bên mâm cơm thì phì cười', 'Cua đồng nấu canh rau đay. Lần sau nhớ xin phép và rủ người lớn đi cùng']) },
  }),
};
export const info = thongTin({
  id: 'tam-song', lead: 'Tắm sông đuổi bắt, tui được', titles: ['Mới ướt có ngón chân', 'Bơi chó thạo rồi', 'Rái cá con', 'Kình ngư khúc sông làng', 'Vua đuổi bắt dưới nước'], goalText: (_, l) => ['Bắt 4 lượt rồi chạy 210 mét', 'Các bạn biết lặn, chạy 290 mét', 'Mẹ tới nhanh hơn, 370 mét', 'Bơi lẹ, chạy lẹ, 470 mét'][l],
  luatMot: 'Bắt được bạn nào dưới nước là có điểm. Mẹ gọi thì vô bờ nhặt đủ dép, nón, khăn rồi chạy về tới nhà trước mẹ là thắng.', nenNgay: () => 'suoi',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Tắm sông, tắm ao');
