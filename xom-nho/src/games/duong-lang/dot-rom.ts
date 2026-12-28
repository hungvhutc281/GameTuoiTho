// Đốt đống rơm: định nhóm tí lửa nướng khoai bằng bật lửa hay diêm, ai ngờ cả đống rơm bùng lên. Bác Dần thấy, cả xóm thay nhau đuổi,
// cả bọn chạy quanh làng 5, 10 hay 20 phút, qua hết khung ảnh này tới khung ảnh khác. Mệt thì xin dừng, ra nhận lỗi.
import { Mesh, Quaternion, Vector3, type Object3D } from 'three';
import { nhipThoai } from '../../am/thoai.ts';
import { phat, sfx } from '../../audio.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import { clamp, lerp, pick, rand } from '../../engine/util.ts';
import type { Clay, V3 } from '../../stories/clay.ts';
import * as M from '../../stories/models.ts';
import { GO, TRE } from '../../stories/models.ts';
import { MON, hat } from '../tron-tim-xom/mon.ts';
import { ChayDai } from './chay-dai.ts';
import { NHO } from './canh.ts';
import { LuaRom, luaBe } from './lua.ts';
import type { De, KieuHang, TenVat } from './luat-chay.ts';
import { CanTay, LoiNoi, hetToang, nenDat, nhacNho, thanhDo, vongDay, yChu, ytren } from './man-chung.ts';
import type { Dang, Nguoi } from './nguoi3d.ts';
import { co, goc, trong, veNutTron, type Nut } from './nut-bam.ts';
import { moTro, thongTin, type Canh, type KichBan, type Man1, type Xong } from './tro.ts';
import { chuTo, chuVua, hop, matNguoiLon, vua } from './ve-tren.ts';

const { PI, sin, cos, min, max, abs, atan2, random, floor, hypot } = Math, TAU = PI * 2;
const DU: TenVat[] = ['rao', 'rom', 'bao', 'cui', 'xe', 'chuoi', 'chum', 'ganh', 'dap', 'muong', 'bun', 'ga', 'thoc', 'dat'], THEM: TenVat[] = [...DU, 'canh', 'day', 'trau'];
const NEN = { dai: 200, them: 0 };
/** Bốn mức. Cân bằng người chơi máy: chạy hết giờ chừng 98, 86, 42 và 17 phần trăm, 5, 10 hay 20 phút cũng gần như nhau. */
export const DE: [De, De, De, De] = [
  { ...NEN, v: 6.3, nhip: 1.95, cach: 7.2, duoi: 1.012, hang: { mot: 4, thap: 3, ngang: 2, mem: 2 }, vat: DU },
  { ...NEN, v: 6.9, nhip: 1.45, cach: 6.4, duoi: 1.038, hang: { mot: 3, hai: 2, thap: 3, ngang: 2, cui: 2, mem: 2 }, vat: THEM },
  { ...NEN, v: 7.5, nhip: 1.2, cach: 5.9, duoi: 1.022, hang: { mot: 2, hai: 3, thap: 3, ngang: 2, cui: 3, mem: 2, cong: 1 }, vat: THEM },
  { ...NEN, v: 8.1, nhip: 1.05, cach: 5.6, duoi: 1.025, hang: { hai: 4, thap: 3, ngang: 2, cui: 3, mem: 1, cua: 2, doi: 1, cong: 1 } satisfies Partial<Record<KieuHang, number>>, vat: THEM },
];
/** Bị tóm được vùng ra mấy lần, tính cho 5, 10, 20 phút. Chạy lâu dễ sẩy chân hơn nên số lần tăng nhanh hơn số phút. */
export const MANG = [[5, 10, 20], [4, 8, 16], [2, 6, 15], [1, 4, 12]];
/** cho: phải nhóm mấy chỗ; giay: trong bao lâu; que: mấy que diêm; vung: khoảng xanh rộng bao nhiêu; kim: kim chạy nhanh cỡ nào; gio: mấy giây một cơn gió; ngo: mấy giây bác Dần nhìn sang một lần, 0 là không nhìn. */
const MUC = [{ cho: 3, giay: 50, que: 8, vung: 0.42, kim: 0.85, gio: 9, ngo: 0 }, { cho: 3, giay: 46, que: 7, vung: 0.34, kim: 1.05, gio: 6.5, ngo: 9 }, { cho: 3, giay: 40, que: 6, vung: 0.27, kim: 1.3, gio: 5.2, ngo: 6.5 }, { cho: 4, giay: 42, que: 5, vung: 0.21, kim: 1.55, gio: 4.4, ngo: 5 }];
/** Đống rơm đứng ở đâu, bán kính, chiều cao. */
const RX = -1.2, RZ = 11, R = 2, H = 4;
const THOAI = [['Nướng khoai ăn không chúng mày?', 'Nhóm tí lửa cạnh đống rơm thôi nhé!', 'Khẽ thôi, bác Dần đang quét sân kìa!'], ['Hôm nay gió to, bật lửa hay tắt lắm!', 'Bác Dần nhìn sang thì che lửa lại nhé!'], ['Còn có mấy que diêm thôi đấy!', 'Canh gió lặng rồi hẵng châm!'], ['Rơm ẩm, phải châm bốn chỗ mới bén!', 'Bác Dần mà thấy là chạy cả buổi đấy!']];

// ---------- Những người thay nhau đuổi ----------
const DANG_DUOI: Record<'dan' | 'binh' | 'ty' | 'nham' | 'tuat', Dang> = {
  dan: { lon: true, ao: '#8a6a4a', quan: '#4b4038', mu: 'khan', cao: 1.82, da: '#c98f60', cam: 'choi', giong: ['bac', 0] }, binh: { lon: true, ao: '#6b7f4a', quan: '#3f4a34', mu: 'coi', cao: 1.84, da: '#d49a6a' },
  ty: { lon: true, ao: '#7a4a5c', quan: '#2f2a33', nu: true, gia: true, toc: 'bui', cao: 1.62, cam: 'choi' }, nham: { lon: true, ao: '#b9a98c', quan: '#4b4038', gia: true, toc: 'bac', cao: 1.74, cam: 'roi' }, tuat: { lon: true, ao: '#4f7f9a', quan: '#3b3f4a', cao: 1.86, da: '#dba678', giong: ['chu', 1.3] },
};
const mat = (toc: string, da: string) => (c: Ctx, x: number, y: number, r: number) => matNguoiLon(c, x, y, r, toc, da);
const LA = ['Đứng lại, đền rơm cho bác!', 'Đứa nào nghịch lửa đấy hả?', 'Bác mách bố mẹ cho mà xem!', 'Chạy đâu cho thoát!'];

/** Bật lửa đỏ và que diêm, cầm vừa tay trẻ con. */
export const DO_LUA: ((c: Clay) => void)[] = [
  (c) => { c.box('#d9382a', 0.075, 0.15, 0.045, 0, -0.07); c.box('#c9ccd0', 0.07, 0.035, 0.045, 0, 0.08); c.cyl('#59616a', 0.018, 0.018, 0.05, 0.015, 0.11, 0, 8); c.soft(() => c.box('#ff9a80', 0.012, 0.1, 0.047, -0.02, -0.05)); },
  (c) => { c.bar('#e8cfa0', [0, -0.06, 0], [0, 0.17, 0], 0.012, 0.011, 5); c.ball('#c23a24', 0, 0.18, 0, 0.024, 0.032, 0.024, 1); },
];
/** Thân cây rơm phình ở bụng, thót dần lên ngọn. */
const MEP = [[1.86, 0], [2.02, 0.7], [2.08, 1.5], [1.86, 2.3], [1.36, 3], [0.72, 3.6], [0.12, H]] as const;
const banKinh = (y: number) => { let i = 0; while (i < MEP.length - 2 && MEP[i + 1][1] < y) i++; const [a, b] = [MEP[i], MEP[i + 1]]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)); };
export function cayRom(c: Clay, r: () => number, m: string[], soi: string[], n: number) {
  const nen = Array.from({ length: 40 * 18 }, (_, i) => m[(floor(i / 40) * 2 + floor(r() * 1.6)) % m.length]); c.sheet((u, v) => nen[min(17, floor(v * 18)) * 40 + min(39, floor(u * 40))], 40, 18, (u, v) => { const y = v * H, a = u * TAU, k = banKinh(y) * (1 + sin(a * 7 + v * 11) * 0.022 + sin(a * 3 + 1) * 0.02); return [sin(a) * k, y, cos(a) * k]; });
  c.soft(() => { for (let i = 0; i < n; i++) { const a = r() * TAU, y = 0.1 + r() ** 1.12 * (H - 0.25), k = banKinh(y) + 0.01, d = 0.34 + r() * 0.5, e = a + (r() - 0.5) * 0.12; c.bar(soi[i % soi.length], [sin(a) * k, y, cos(a) * k], [sin(e) * (k + 0.1 + r() * 0.1), y - d, cos(e) * (k + 0.1 + r() * 0.1)], 0.018, 0.007, 3); } for (let i = 0; i < n / 5; i++) { const a = r() * TAU, k = 1.9 + r() * 0.6; c.bar(soi[i % soi.length], [sin(a) * k, 0.03, cos(a) * k], [sin(a + 0.1) * (k + 0.4), 0.03, cos(a + 0.1) * (k + 0.4)], 0.016, 0.008, 3); } });
  c.bar(GO, [0, H - 0.5, 0], [0.04, H + 0.85, 0], 0.05, 0.035); c.ball('#6b3f2a', 0.04, H + 0.55, 0, 0.27, 0.2, 0.27, 2); c.ring('#54301f', 0.2, 0.03, 0.04, H + 0.4, 0);
}

function man1(C: Canh): Man1 {
  const { s, K, me, ban, muc } = C, u = MUC[s.practice ? 0 : muc], n = s.practice ? 1 : u.cho, giay = s.practice ? 30 : u.giay, r = hat(2025); K.anSau = true;
  K.thaThu('trau', { cao: 1.6, x: RX - 8.4, z: RZ - 4, g: 1.1, r: 1, viec: ['an', 'an', 'dung', 'nam'] }); for (let i = 0; i < 3; i++) K.thaThu(i ? 'gacon' : 'gamai', { cao: i ? 0.3 : 0.56, x: RX + 5 + i * 0.5, z: RZ + 1.5, r: 1.1, viec: ['an', 'an', 'dung'] });
  const dat = K.bay((c) => {
    nenDat(c, -44, 44, 0, 34, 2, (x, z) => (abs(x) < 3 && z < 9 ? ['#cf9f6a', '#c99863', '#d4a671'][floor(r() * 3)] : hypot(x - RX, z - RZ) < 6 ? ['#d3b069', '#cba75f', '#dab873'][floor(r() * 3)] : ['#c4b25e', '#b9a955', '#cdbc6a', '#a9b45a'][floor(r() * 4)]), -0.01);
    c.soft(() => { for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 40, z = 2 + r() * 26, d = hypot(x - RX, z - RZ); if (d < 5.4 || (abs(x) < 3.2 && z < 10)) continue; for (let q = 0; q < 3; q++) c.bar(q % 2 ? '#dcc26a' : '#b99f48', [x + q * 0.05, 0, z + (r() - 0.5) * 0.08], [x + q * 0.05 + (r() - 0.5) * 0.12, 0.13 + r() * 0.1, z + (r() - 0.5) * 0.14], 0.014, 0.008, 3); } for (let i = 0; i < 110; i++) { const a = r() * TAU, d = 2.1 + r() * 3, q = r() * PI; c.bar(i % 2 ? '#f0cf78' : '#c79a3e', [RX + sin(a) * d, 0.02, RZ + cos(a) * d], [RX + sin(a) * d + cos(q) * 0.36, 0.03, RZ + cos(a) * d + sin(q) * 0.36], 0.015, 0.008, 3); } });
    for (const [x, z, k] of [[-13, 4, 1.7], [-17, 13, 2], [13, 14, 1.8], [17, 5, 2.1]]) c.at(x, 0, z, x, k, () => MON.rom(c, r, 0)); c.at(9, 0, RZ - 5.4, -0.9, 1, () => M.house(c, 5.4, { la: true })); c.at(6.4, 0, RZ - 6.6, 0, 1, () => M.tree(c, 4.4, '#5a9a48', 3)); c.at(-6.4, 0, 1.6, 0, 1, () => M.tree(c, 4.8, '#4f8a45', 5));
    c.box('#c9704c', 5.4, 0.04, 4.2, 7.4, 0.01, RZ - 1.4); c.box('#edc75a', 3.4, 0.05, 2.2, 7.4, 0.05, RZ - 1.2); for (let i = 0; i < 3; i++) c.at(4.8 + i * 0.5, 0, RZ - 5 + (i % 2) * 0.5, i, 1, () => { c.cyl(TRE, 0.4, 0.3, 0.36, 0, 0, 0, 14); c.ball('#e8bd5c', 0, 0.36, 0, 0.34, 0.12, 0.34, 1); });
    c.at(RX - 3.1, 0, RZ + 3.1, 0.4, 1, () => { c.cyl(TRE, 0.34, 0.24, 0.2, 0, 0, 0, 14); for (let i = 0; i < 5; i++) c.at(cos(i * 1.3) * 0.15, 0.24 + (i > 3 ? 0.1 : 0), sin(i * 1.3) * 0.13, i, 0.8, () => NHO.khoai(c)); });
  });
  const vang = K.bay((c) => cayRom(c, r, ['#dfb250', '#ddaf4c', '#e1b554', '#dbac48'], ['#f6d987', '#b98a30', '#e9c25e', '#c99c3c', '#f0cd74'], 1700), RX, 0, RZ, 0.4), den = K.bay((c) => c.at(0, 0, 0, 0, 0.93, () => cayRom(c, r, ['#2c211c', '#2a1f1a', '#30241e', '#281d18'], ['#5a4032', '#a8562a', '#1c1411', '#43302a'], 520)), RX, 0, RZ, 0.4); den.visible = false;
  const lua = new LuaRom(K, [RX, 0, RZ], R, H), dan = C.nguoi('dan', DANG_DUOI.dan), ty = C.nguoi('ty', DANG_DUOI.ty), binh = C.nguoi('binh', DANG_DUOI.binh); ty.hien(false); binh.hien(false); C.nguoi('nham', DANG_DUOI.nham).hien(false); C.nguoi('tuat', DANG_DUOI.tuat).hien(false);
  // Đồ cầm tay: bật lửa đỏ và que diêm, đầu có ngọn lửa bé
  const tay = DO_LUA.map((ve) => K.bay(ve)), ngon = [luaBe(), luaBe()]; tay.forEach((o, i) => { o.scale.setScalar(0.85); ngon[i].scale.set(0.1, 0.22, 0.1); ngon[i].position.y = i ? 0.18 : 0.12; o.add(ngon[i]); me.cam.add(o); o.visible = false; });
  const DOC = s.w < s.h, yc = (k: number) => (s.h < 480 ? s.h * (k + 0.11) : yChu(s, k)), cho = Array.from({ length: n }, (_, i) => { const a = n === 1 ? 0.25 : lerp(-1, 1, i / (n - 1)) * [0, 0.55, 0.85, 1.05][n - 1] + 0.1; return { a, x: RX + sin(a) * (R + 0.05), y: 0.42, z: RZ + cos(a) * (R + 0.05), k: 0, xong: false }; });
  const LEN = new Vector3(0, 1, 0), huong = new Vector3(), quayTay = new Quaternion(), quayMon = new Quaternion(), cay = new CanTay(s), loi = new LoiNoi(); let pha: 'vao' | 'cham' | 'bung' | 'chay' = 'vao', t = 0, T = 0, lc = 0, xong: Xong | null = null, x = RX + 1.5, z = RZ + 4.4, gh = PI, gv = 0, kieu = 0, giu = false, chay = false, nong = 0, phong = 0, que = s.practice ? 9 : u.que, conQue = 0, kim = 0, kimX = 0, daCham = 0, daDi = 0, daDoi = false, bangPhim = false, diem = 0, nghi = 0, som = false, kLua = 0, tieng = 0, noiT = 4, thuBat = 0, xongLuc = -99, nutNgon: number | null = null;
  let gio = { luc: s.practice ? 1e9 : u.gio * 0.8, t: 0, pha: '' as '' | 'sap' | 'thoi', huong: 1 }, ngo = { luc: u.ngo && !s.practice ? u.ngo * 0.9 : 1e9, t: 0, pha: '' as '' | 'sap' | 'nhin' };
  const cau = C.lanDau && !s.practice ? THOAI[muc] : [pick(['Lần này nhóm bé thôi nhé!', 'Khoai to thế này, nướng lên thơm lắm!', 'Nhanh lên, bụng tớ đói meo rồi!'])], dl = nhipThoai(cau, 1.9), tong = cau.length * dl + 0.3; s.stat(1, 0); s.stat(0, `${s.practice ? 1 : s.phut || 5} phút`);
  const BAN_DUNG: V3[] = [[RX - 3.7, 0, RZ + 3.9], [RX + 4.1, 0, RZ + 2.7], [RX - 4.3, 0, RZ + 1.7]];
  const nut = (): Nut => { const g = goc(s.w, s.h), q = co(s.w, s.h) * 1.34; return { x: g.phai.x + g.phai.r - q, y: g.phai.y + g.phai.r - q, r: q }; }, nutDoi = (): Nut => { const b = nut(), q = co(s.w, s.h) * 0.94; return { x: b.x + b.r - q, y: b.y - b.r - q - 16, r: q }; };
  const gan = () => cho.filter((o) => !o.xong).map((o) => ({ o, d: hypot(o.x - x, o.z - z) })).sort((a, b) => a.d - b.d)[0], che = () => chay && kieu === 1 && giu;
  const tat = (chu = '') => { if (!chay) return; chay = false; conQue = 0; phat('ho', { to: 0.4, cao: 4 }); K.tron.them(x, 0.9, z - 0.4, 0.2, 0.9, 0, 0.12, '#c9c2ba', 0.9, -0.4); if (chu) s.float(chu, s.w / 2, yc(0.4), '#fff', 21, 1); };
  const chamLua = () => { chay = true; daCham++; phat('lua', { to: 0.4, cao: 4 }); };
  const doiMon = () => { if (kieu === 0 && que <= 0) { s.float('Hết diêm rồi!', s.w / 2, yc(0.4), '#ffb0a0', 20, 1); return; } if (kieu === 0) tat(); else if (chay) return; kieu = 1 - kieu; giu = false; daDoi = true; phat('gap', { to: 0.4 }); };
  const nhan = () => {
    if (pha === 'vao') { t = max(t, tong); return; } if (pha !== 'cham') return; giu = true;
    if (kieu === 0) { thuBat = 0; if (phong > 0) { sfx.miss(); s.float('Bật lửa nóng quá, chờ tí!', s.w / 2, yc(0.4), '#ffb0a0', 19, 1); } return; }
    if (chay) return; if (que <= 0) { doiMon(); return; } que--; const lech = abs(kim - kimX) / (u.vung / 2); phat('cat', { to: 0.6, cao: 5 });
    if (lech < 1) { chamLua(); conQue = lech < 0.42 ? 4.3 : 3.3; if (lech < 0.42) { diem += 5; s.float('XOẸT! Lửa đẹp +5', s.w / 2, yc(0.36), '#ffd23f', 25, 0.9); } else s.float('Xoẹt!', s.w / 2, yc(0.36), '#fffdf6', 21, 0.7); } else { s.float(pick(['Xịt rồi!', 'Gãy que rồi!']), s.w / 2, yc(0.36), '#d9c9b0', 21, 0.8); phat('gay', { to: 0.35 }); } kimX = rand(-0.42, 0.42);
    if (!que && !chay) { setTimeout(() => { if (pha === 'cham' && !que && !chay) { kieu = 0; s.float('Hết diêm, dùng bật lửa nhé!', s.w / 2, yc(0.44), '#fff', 19, 1.2); } }, 500); }
  };
  const buong = () => { giu = false; if (kieu === 0 && chay) { if (gio.pha === 'sap' || ngo.pha === 'sap') { diem += 3; s.float('Khéo lắm! +3', s.w / 2, yc(0.4), '#b9f07c', 19, 0.8); } chay = false; } };
  const ngGio = (dt: number) => {
    if (gio.pha === '') { if ((gio.luc -= dt) < 0) { gio = { luc: 0, t: 0, pha: 'sap', huong: random() < 0.5 ? -1 : 1 }; phat('ne', { to: 0.5, cao: -8 }); } }
    else { gio.t += dt; const m = gio.pha === 'thoi'; if (random() < dt * (m ? 44 : 14)) K.det.them(RX - gio.huong * 6 + random() * 2, 0.5 + random() * 2.6, RZ + 1 + random() * 4, gio.huong * (m ? 11 : 5), random() * 1.4, 0, 0.12, pick(['#f3d488', '#dfae4a', '#a9c46a']), 1.3, 1.2); if (gio.pha === 'sap' && gio.t > 1.05) { gio.pha = 'thoi'; gio.t = 0; phat('ne', { to: 0.9, cao: -5 }); if (chay && !che()) tat('Phụt! Gió thổi tắt rồi'); for (const o of cho) if (!o.xong) o.k = max(0, o.k - 0.12); } else if (m && gio.t > 1.1) gio = { luc: u.gio * rand(0.75, 1.25), t: 0, pha: '', huong: 1 }; if (m && chay && !che()) tat('Phụt! Gió thổi tắt rồi'); }
  };
  const ngBac = (dt: number) => {
    const lam = !ngo.pha; if (lam) { if ((ngo.luc -= dt) < 0) { ngo = { luc: 0, t: 0, pha: 'sap' }; phat('mo', { to: 0.3 }); if (random() < 0.6) loi.noi(ban[1].ng, pick(['Bác nhìn sang kìa!', 'Che lửa lại, bác nhìn đấy!']), 1.2); } }
    else { ngo.t += dt; if (ngo.pha === 'sap' && ngo.t > 0.8) { ngo.pha = 'nhin'; ngo.t = 0; } else if (ngo.pha === 'nhin') { if (chay && !che()) { nghi += dt * 0.75; if (nghi >= 1) { som = true; bung(); } } if (ngo.t > 1.5) ngo = { luc: u.ngo * rand(0.75, 1.25), t: 0, pha: '' }; } }
    const nhin = ngo.pha === 'nhin'; dan.dat(6.4 + sin(T * 0.5) * 0.5, 0, RZ - 1.2, nhin || ngo.pha === 'sap' ? atan2(x - 6.4, z - RZ + 1.2) : 2.2 + sin(T * 0.4) * 0.4, dt, 7); dan.dung(dt, T, nhin ? 'chong' : 'yen'); if (lam) { const q = sin(T * 3.2); dan.tay[1].rotation.set(-0.7 + q * 0.25, 0, -0.3 + q * 0.5); dan.tay[0].rotation.set(-0.9 + q * 0.2, 0, 0.4); dan.than.rotation.x = 0.28; } dan.net(nhin && chay ? 'gian' : 'vui', 2);
  };
  const bung = () => { if (pha !== 'cham') return; pha = 'bung'; t = 0; giu = false; chay = false; cay.thoi(); s.prompt(''); loi.xoa(); tay.forEach((o) => { o.visible = false; }); phat('lua', { to: 1 }); phat('lua', { to: 0.9, tre: 0.5, cao: -3 }); phat('no', { to: 0.28, cao: -6 }); K.rung(0.7); navigator.vibrate?.(120); if (!som && cho.every((o) => o.xong)) sfx.reo(); };
  const banDung = (dt: number, so = false) => ban.forEach((b, i) => { const p = BAN_DUNG[i]; b.ng.dat(p[0], 0, p[2], atan2((i === 1 ? 6 : RX) - p[0], (i === 1 ? RZ - 1 : RZ) - p[2]), dt, 6); b.ng.dung(dt, T + i, so ? 'hai' : i === 1 ? (ngo.pha ? 'chi' : 'yen') : i ? 'chum' : cho.some((o) => o.k > 0.5) ? 'reo' : 'yen'); b.ng.net(so ? 'ngac' : 'cuoi', 2); });
  const may = (dt: number, em: number) => { const g = s.h < 480; K.nhin([RX + (x - RX) * 0.62 + 0.5, g ? 2.5 : DOC ? 3.5 : 2.9, max(z + (DOC ? 5.3 : 4.1), RZ + (DOC ? 8.6 : 7.4))], [RX + (x - RX) * 0.45 + 0.35, g ? 1.25 : 1.05, RZ + 0.9], K.gocNhin(5.6, 5.6), dt, em); };
  /** Đường chạy vòng bên trái đống rơm ra vạch xuất phát. `d` là đã chạy mấy mét. */
  const vong = (a: V3, b: V3, d: number): [V3, number, boolean] => { const ds: V3[] = [a, [RX - 3.4, 0, RZ + 0.8], [RX - 2.7, 0, RZ - 2.6], [b[0] * 0.6 - 0.7, 0, 4.2], b]; for (let i = 0; i < 4; i++) { const p = ds[i], q = ds[i + 1], L = hypot(q[0] - p[0], q[2] - p[2]); if (d < L || i === 3) { const k = min(1, d / L); return [[lerp(p[0], q[0], k), 0, lerp(p[2], q[2], k)], atan2(q[0] - p[0], q[2] - p[2]), d >= L]; } d -= L; } return [b, PI, true]; };
  let tu: V3[] = [];
  return {
    donSau: 34, get xong() { return xong; },
    nghi(th, dt) { C.dai?.sanSang(); T = th; const a = th * 0.16; me.dat(RX + 1.5, 0, RZ + 3.4, PI - 0.5, dt); me.dung(dt, th, 'chum'); banDung(dt); ngBac(0); K.nhin([RX + sin(a) * 3.2, 2.7 + sin(a * 0.7) * 0.3, RZ + 8.6], [RX + 0.4, 1.75, RZ], K.gocNhin(6.4, 8.6), dt, 0); K.ve(-4, dt); },
    frame(dt, c) {
      t += dt; T += dt; C.dai?.sanSang(); K.xayTu(4); const y0 = ytren(s); let so_ = false;
      if (pha === 'vao') { const i = floor((t - 0.3) / dl); if (i >= lc && i < cau.length && t > 0.3) { lc = i + 1; loi.noi([ban[0].ng, ban[2].ng, ban[1].ng][i % 3], cau[i], dl - 0.1); phat('phach', { to: 0.25 }); } me.dat(x, 0, z, PI, dt); me.dung(dt, T, 'yen'); me.net('cuoi', 2); banDung(dt); ngBac(0); may(dt, dt < t ? 3 : 0); s.prompt(C.lanDau && t > 1.2 ? 'Chạm để bỏ qua' : ''); if (t > tong) { pha = 'cham'; t = 0; loi.xoa(); s.prompt(''); kimX = rand(-0.4, 0.4); } }
      else if (pha === 'cham') {
        ngGio(dt); ngBac(dt); if (pha === 'cham') {
        phong = max(0, phong - dt); if (kieu === 0) { if (giu && phong <= 0) { if (!chay) { if ((thuBat -= dt) <= 0) { thuBat = 0.3; phat('khep', { to: 0.5, cao: 9 }); K.tron.them(x + sin(gh) * 0.5, 0.95, z + cos(gh) * 0.5, 0, 0.8, 0, 0.05, '#fff2a6', 0.16, 0); if (gio.pha !== 'thoi' && random() < 0.72) chamLua(); } } else if ((nong += dt / 3.1) >= 1) { nong = 1; phong = 1.5; tat(); giu = false; sfx.miss(); s.float('Á, nóng tay!', s.w / 2, yc(0.4), '#ffb0a0', 23, 1); } } if (!chay) nong = max(0, nong - dt * 0.75); } else { nong = max(0, nong - dt * 0.75); if (chay && (conQue -= dt) <= 0) tat(); kim = sin(T * u.kim * PI) * 0.94; }
        const g = gan(), v0 = 3 * (chay ? 0.55 : 1), x0 = x, z0 = z; x = clamp(x + cay.x * v0 * dt, RX - 4.3, RX + 4.3); z = clamp(z + cay.y * v0 * dt, RZ + 0.5, RZ + 5.4); { const dx = x - RX, dz = z - RZ, d = hypot(dx, dz); if (d < R + 0.62) { x = RX + (dx / d) * (R + 0.62); z = RZ + (dz / d) * (R + 0.62); } } if (dt > 0) gv += (hypot(x - x0, z - z0) / dt - gv) * min(1, dt * 12); daDi += gv * dt;
        const sat = !!g && g.d < 1.25, gh2 = gv > 0.5 && !(sat && chay) ? atan2(x - x0, z - z0) : g ? atan2(g.o.x - x, g.o.z - z) : PI; gh = gh2; const cham_ = sat && gv < 0.5 && (chay || giu); me.dat(x, 0, z, gh + (cham_ ? 0.95 : 0), dt, 11); /* châm lửa thì xoay nghiêng cho thấy cái bật lửa, que diêm trên tay */ if (gv > 0.4) me.chay(dt, max(1.3, gv)); else me.dung(dt, T, sat && (chay || giu) ? 'chum' : 'yen'); tay.forEach((o, i) => { o.visible = i === kieu; }); if (chay || giu) { me.tay[1].rotation.set(che() ? -1 : -1.2, 0, 0.35); if (che()) me.tay[0].rotation.set(-1.15, 0, 0.75); } { const o = tay[kieu]; if (cham_ && g && o.parent) { huong.set(g.o.x - x, 0, g.o.z - z).normalize().multiplyScalar(kieu ? 0.9 : 0.35).setY(1).normalize(); o.quaternion.copy(o.parent.getWorldQuaternion(quayTay).invert().multiply(quayMon.setFromUnitVectors(LEN, huong))); } else o.quaternion.identity(); } /* giữ món cầm tay thẳng đứng, ngả về phía rơm */ me.net(chay ? 'quyet' : 'vui', 2);
        for (const o of cho) if (!o.xong) { if (g?.o === o && sat && chay && !che()) { o.k += (dt / 2.9) * (kieu ? 1.6 : 1); if (o.k >= 1) { o.xong = true; o.k = 1; if (xongLuc < 0) xongLuc = T; const d = kieu ? 14 : 10; diem += d; sfx.right(); phat('lua', { to: 0.7 }); const q = K.chieu(o.x, 1, o.z); s.float(`Bén rồi! +${d}`, clamp(q[0], 80, s.w - 80), q[1] - 20, '#ffd23f', 24, 1.1); loi.noi(pick(ban).ng, pick(['Bén rồi, bén rồi!', 'Khói thơm phức!', 'Thêm chỗ nữa đi!']), 1.2); } } else if (!chay) o.k = max(0, o.k - dt * 0.035); }
        s.stat(1, diem); if (chay && (tieng -= dt) <= 0) { tieng = 0.9; phat('lua', { to: 0.3, cao: 3 }); } if ((noiT -= dt) < 0) { noiT = rand(4, 6); loi.noi(pick(ban).ng, pick(g && g.d > 2 ? ['Lại sát đống rơm vào!', 'Chỗ có vòng tròn ấy!'] : ['Thổi phù phù vào!', 'Khoai của tớ củ to nhất!', 'Gió lặng rồi, châm đi!', 'Khẽ thôi kẻo bác nghe thấy!']), 1.3); }
        banDung(dt); may(dt, 6); const p = bangPhim; nhacNho(c, s, !s.fresh && !s.practice ? '' : gio.pha === 'sap' && chay ? (kieu ? 'Gió tới! Giữ nút để che lửa' : 'Gió tới! Thả nút ra') : ngo.pha && chay ? (kieu ? 'Bác nhìn sang! Giữ nút che lửa' : 'Bác nhìn sang! Thả nút ra') : g && g.d > 1.25 ? (p ? 'Mũi tên để đi lại chỗ có vòng tròn' : 'Kéo cần tròn, đi lại chỗ có vòng tròn') : !daCham ? (p ? 'Giữ Space để bật lửa, giữ tới khi rơm bén' : 'Giữ nút Bật lửa tới khi rơm bén') : kieu === 1 && !chay ? 'Kim vào khoảng xanh thì quẹt' : !daDoi && T - xongLuc < 5 ? (p ? 'Bấm Ctrl đổi sang diêm, bén nhanh hơn' : 'Đổi sang diêm: khó quẹt hơn mà bén nhanh hơn') : '');
        if (cho.every((o) => o.xong)) bung(); else if (t > giay) { s.float('Gió thổi tàn lửa bay vào rơm!', s.w / 2, yc(0.36), '#ffb0a0', 21, 1.6); bung(); } }
      }
      if (pha === 'bung') {
        kLua = min(1, t / 2.1); so_ = t > 0.5; const lui = min(1, max(0, t - 0.35) * 1.8), a = atan2(x - RX, z - RZ), d = lerp(hypot(x - RX, z - RZ), 4.4, lui), px = RX + sin(a) * d, pz = RZ + cos(a) * d; me.dat(px, 0, pz, a + PI, dt); me.dung(dt, T, t > 0.6 ? 'hai' : 'yen'); me.net('ngac', 2); banDung(dt, so_); if (t > 0.9 && t - dt <= 0.9) loi.noi(ban[0].ng, 'Ối, cháy to quá rồi!', 1.3); if (t > 1.9 && t - dt <= 1.9) { phat('coi', { to: 0.5 }); loi.noi(dan, 'Giời ơi, đống rơm nhà tao!', 1.8); }
        dan.dat(t > 1.9 ? 6.4 - (t - 1.9) * 1.4 : 6.4, 0, RZ - 1.2, t > 1.4 ? -PI / 2 + 0.7 : 2.2, dt); dan.dung(dt, T, t > 1.9 ? 'chi' : t > 1.4 ? 'hai' : 'yen'); dan.net(t > 1.4 ? 'gian' : 'vui', 2); K.nhin([RX + 2.4 + t * 0.25, 2.7, RZ + 10.4], [RX + 1.1, 2.1, RZ], K.gocNhin(6.6, 9.4), dt, 4);
        if (t > 3.3) { pha = 'chay'; t = 0; tu = [me, ...ban.map((b) => b.ng)].map((q) => [q.root.position.x, 0, q.root.position.z]); loi.noi(ban[1].ng, 'Chạy đi chúng mày ơi!', 1.3); ty.hien(true); binh.hien(true); sfx.drum(0.8); }
      } else if (pha === 'chay') {
        kLua = 1; const dich: V3[] = [[0, 0, 0], [-2.35, 0, -4.6], [2.35, 0, -3.1], [-2.35, 0, -1.2]]; let ve = true; [me, ...ban.map((b) => b.ng)].forEach((q, i) => { const [p, g, x1] = vong(tu[i], dich[i], max(0, t - i * 0.1) * (i ? 7.8 : 6.6)); if (!x1) ve = false; if (x1) q.dat(p[0], 0, p[2], PI, dt); else q.dat(p[0], 0, p[2], g, dt, 9); q.chay(dt, 6.4); q.net(i % 2 ? 'cuoi' : 'lo', 2); }); const mz = me.root.position, k = clamp(t / 2.6, 0, 1); // máy quay cũng phải vòng bên trái đống lửa, đừng chui qua lửa
        dan.dat(lerp(5.4, 0.8, k), 0, lerp(RZ - 1.2, 3.1, k * k), k < 0.85 ? atan2(-4.6, -7) : PI, dt); dan.chay(dt, 6, { gio: true }); dan.net('gian', 2); ty.dat(lerp(8, 3.2, k), 0, RZ + 1.6, -PI / 2 + 0.3, dt); ty.chay(dt, 3); binh.dat(lerp(9, 3.6, k), 0, RZ - 1.8, -PI / 2, dt); binh.chay(dt, 3.4); if (random() < dt * 26) K.tron.them(RX + 2.6, 1.2 + random(), RZ + (random() - 0.5) * 3, -3 - random() * 2, 2 + random() * 2, 0, 0.09, pick(['#8fd6e0', '#c8f0f6']), 0.8);
        const q = clamp((mz.z - 0.4) / 1.7, 0, 1); K.nhin([lerp(mz.x * 0.62, RX - 5.2, q), 3.35, max(mz.z + 6.7, t < 0.55 ? RZ + 7.6 : 0)], [mz.x * 0.78, 0.95, mz.z - 4.6], K.gocNhin(5, 6.95), dt, 5); if (ve && t > 1.6) { const f = cho.reduce((e, o) => e + o.k, 0) / n; ty.hien(false); binh.hien(false); xong = { cach: lerp(-1.2, 0.9, f) - (som ? 0.7 : 0) + (t < 0 ? 1 : 0), thuong: diem + (som ? 0 : 10), nho: 3, duoi: [dan] }; }
      }
      vang.scale.y = lerp(1, 0.62, clamp((kLua - 0.35) * 1.5, 0, 1)); vang.scale.x = vang.scale.z = lerp(1, 0.94, kLua); den.visible = kLua > 0.4; vang.visible = kLua < 0.93; K.anhLua(kLua * (0.75 + 0.12 * sin(T * 9))); lua.buoc(kLua, dt, T, kLua ? [] : cho); ngon.forEach((o, i) => { o.visible = chay && i === kieu; o.scale.set(0.1, 0.2 + sin(T * 21) * 0.03, 0.1); o.rotation.z = gio.pha ? -gio.huong * 0.5 : sin(T * 9) * 0.1; });
      K.ve(pha === 'chay' ? min(0, -me.root.position.z) : -4, dt);
      // ---------- Vẽ phẳng ----------
      if (pha === 'cham') {
        const con = max(0, giay - t); thanhDo(c, s, 'Nhóm lửa', cho.reduce((e, o) => e + o.k, 0) / n, '#ff8a1f', String(Math.ceil(con)), { t: T, nguy: con < 6 });
        if (u.ngo && !s.practice) { const W = min(s.w - 24, 350), bx = (s.w - W) / 2, y = y0 + 46; hop(c, bx, y, 172, 24, 9, ngo.pha === 'nhin' ? '#ffd9cf' : 'rgba(255,253,246,.92)', 2.2); chuVua(c, 'Bác để ý', bx + 9, y + 12.5, 12, INK, 'left'); c.fillStyle = '#e4d6b8'; c.beginPath(); c.roundRect(bx + 68, y + 7, 94, 10, 5); c.fill(); if (nghi > 0.02) { c.fillStyle = '#c23a24'; c.beginPath(); c.roundRect(bx + 68, y + 7, max(8, 94 * min(1, nghi)), 10, 5); c.fill(); } }
        const g = gan(); for (const o of cho) { const [px, py, thay] = K.chieu(o.x, o.y + (g?.o === o && g.d < 1.25 ? 1.45 : 0.35), o.z); if (!thay) continue; if (o.xong) { chuTo(c, '✓', px, py - 26, 20, '#b9f07c'); continue; } const on = g?.o === o; vongDay(c, px, py, (on ? 20 : 15) + (on && !chay ? sin(T * 7) * 2.5 : 0), o.k, '#ff8a1f'); }
        if (gio.pha) { const chu = gio.pha === 'sap' ? 'Gió sắp thổi!' : 'VÙÙÙ...'; chuTo(c, chu, s.w / 2 + (gio.pha === 'thoi' ? gio.huong * gio.t * 40 : 0), yc(0.3), vua(c, chu, 25, s.w * 0.7), '#bfeaf5'); }
        if (ngo.pha) { const [px, py, thay] = K.chieu(dan.root.position.x, dan.cao + 0.35, dan.root.position.z), qx = clamp(px, 26, s.w - 26), qy = clamp(thay ? py : y0 + 110, y0 + 88, s.h * 0.6), nh = ngo.pha === 'nhin'; c.fillStyle = nh ? '#c23a24' : '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(qx, qy, 17 + sin(T * 16) * 1.6, 0, TAU); c.fill(); c.stroke(); chuTo(c, nh ? '!' : '?', qx, qy + 1, 21, '#fffdf6'); }
        cay.ve(c, s.fresh && daDi < 0.5, T); const b = nut(), d = nutDoi(); if (kieu === 0) veNutTron(c, b, { hinh: 'batlua', chu: 'Bật lửa', bam: giu, sang: s.fresh && !chay && !gio.pha && !ngo.pha && !!g && g.d < 1.25, mo: phong > 0, vong: 1 - nong, mauVong: nong > 0.65 ? '#d9382a' : '#e8a530', mauHinh: '#d9382a', phim: bangPhim ? 'Space' : '' }, T); else veNutTron(c, b, { hinh: 'diem', chu: chay ? 'Che lửa' : 'Quẹt', bam: giu, sang: !chay && abs(kim - kimX) < u.vung / 2, vong: chay ? conQue / 4.3 : 1, mauVong: chay ? '#ff8a1f' : '#e4d6b8', phim: bangPhim ? 'Space' : '' }, T); veNutTron(c, d, { hinh: kieu ? 'batlua' : 'diem', chu: kieu ? 'Bật lửa' : `Diêm ${que}`, mo: !kieu && !que, mauHinh: kieu ? '#d9382a' : undefined, phim: bangPhim ? 'Ctrl' : '' }, T);
        if (kieu === 1 && !chay && que > 0) { const W = min(190, s.w * 0.44), bx = b.x + b.r - W, y = d.y - d.r - 34, tx = (v: number) => bx + ((v + 1) / 2) * W; hop(c, bx, y, W, 20, 10, '#e4d6b8', 2.6); c.fillStyle = '#6fb84c'; c.fillRect(tx(max(-0.97, kimX - u.vung / 2)), y + 2.5, (u.vung / 2) * W, 15); c.fillStyle = '#ffd23f'; c.fillRect(tx(kimX - u.vung * 0.21), y + 2.5, u.vung * 0.21 * W, 15); c.fillStyle = '#c23a24'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(tx(kim) - 4, y - 6, 8, 32, 4); c.fill(); c.stroke(); }
      }
      if (kLua > 0) { const q = c.createRadialGradient(s.w / 2, s.h * 0.45, min(s.w, s.h) * 0.3, s.w / 2, s.h * 0.45, max(s.w, s.h) * 0.7); q.addColorStop(0, 'rgba(255,120,30,0)'); q.addColorStop(1, `rgba(255,90,20,${0.34 * kLua * (0.8 + 0.2 * sin(T * 13))})`); c.fillStyle = q; c.fillRect(0, 0, s.w, s.h); }
      if (pha === 'bung') { if (t < 1.7) hetToang(c, s, ['BÙNG!', 'Cháy cả đống rơm rồi!'], t, '#ff8a1f'); else hetToang(c, s, ['Bác Dần thấy rồi!', 'Bỏ khoai đấy, chạy mau!'], t - 1.7); }
      loi.ve(c, K, s, dt, pha === 'cham' ? y0 + (u.ngo ? 80 : 56) : pha === 'vao' ? y0 : s.h * 0.2 + 66);
    },
    down(px, py, so) { if (pha === 'vao') { t = max(t, tong); if (px < s.w * 0.45 && py > s.h * 0.5) cay.xuong(px, py, so); return; } if (pha !== 'cham') return; if (trong(nut(), px, py, 10)) { nutNgon = so; nhan(); return; } if (trong(nutDoi(), px, py, 7)) { doiMon(); return; } if (px < s.w * 0.55) cay.xuong(px, py, so); },
    move(px, py, so) { cay.di(px, py, so); }, up(_x, _y, _ok, so) { cay.len(so); if (so === nutNgon) { nutNgon = null; buong(); } }, phim(px, py) { if (px || py) bangPhim = true; if (pha === 'vao' && (px || py)) { t = max(t, tong); return; } cay.phim(px, py); }, space(d) { bangPhim = true; if (d) nhan(); else buong(); }, phu(_k, d) { if (d && pha === 'cham') { bangPhim = true; doiMon(); } },
    don() { for (const o of tay) { o.traverse((m) => { if (m instanceof Mesh && ngon.includes(m)) (m.material as { dispose(): void }).dispose(); }); K.bo(o); } for (const o of [dat, vang, den] as Object3D[]) K.bo(o); lua.don(); K.anhLua(0); s.prompt(''); },
    soi: () => ({ pha, t, x, z, giu, kieu, chay, que, kim, kimX, vung: u.vung, nong, phong, gio: gio.pha, ngo: ngo.pha, nghi, cho: cho.map((o) => ({ x: o.x, z: o.z, k: o.k, xong: o.xong })), nut: nut(), doi: nutDoi(), kLua }),
  };
}

const kb: KichBan = {
  nam: 1997, de: DE, thu: { ...DE[0], cach: 10, duoi: 0.94, nhip: 2.1, mang: 1, vat: ['rao', 'bao', 'cui', 'muong', 'day', 'bun', 'ga'] }, vung: () => ['lang'], man1,
  dai: (C, de) => { if (!C.s.practice) de.mang = MANG[C.muc][C.s.phut >= 20 ? 2 : C.s.phut >= 10 ? 1 : 0]; return new ChayDai(C.s, C.K, C.nguoi); },
  chay: (C) => {
    const L = C.dai!, lay = (k: keyof typeof DANG_DUOI): Nguoi => { const q = C.nguoi(k, DANG_DUOI[k]); q.hien(k === 'dan'); return q; };
    L.tiep = [{ ng: lay('binh'), ten: 'chú Bính', ve: mat('#3b2a20', '#d49a6a'), la: ['Đứng lại, dân quân đây!', 'Chú chạy nhanh nhất làng đấy!', 'Tuýt! Mấy đứa kia!'], vao: 'Chú Bính ra đuổi tiếp!', bo: 'Tôi hụt hơi rồi, chú Bính đuổi hộ!' }, { ng: lay('ty'), ten: 'bà Tý', ve: mat('#d9d4ca', '#dba678'), la: ['Bà mách mẹ cho mà xem!', 'Cháy lan sang bếp bà thì sao hả?', 'Đứng lại bà bảo!'], vao: 'Bà Tý cầm chổi ra kìa!', bo: 'Bà Tý ơi, chặn chúng nó lại!' }, { ng: lay('nham'), ten: 'ông Nhâm', ve: mat('#e9e4da', '#cf9a68'), la: ['Ông chỉ hỏi một câu thôi!', 'Nghịch lửa là hỏng, là hỏng!', 'Đứng lại ông bảo cho mà nghe!'], vao: 'Ông Nhâm chống gậy đuổi kìa!', bo: 'Thôi, ông Nhâm đuổi giúp tôi!' }, { ng: lay('tuat'), ten: 'chú Tuất', ve: mat('#2b211a', '#dba678'), la: ['Chú vô địch chạy huyện đây!', 'Mấy đứa chạy khỏe phết nhỉ!', 'Dừng lại, chú không mắng đâu!'], vao: 'Chú Tuất chạy như gió kìa!', bo: 'Chú Tuất đâu, ra đuổi hộ cái!' }, { ng: lay('dan'), ten: 'bác Dần', ve: mat('#4a3424', '#c98f60'), la: LA, vao: 'Bác Dần nghỉ xong, đuổi tiếp rồi!', bo: 'Bác Dần lại sức chưa, đuổi tiếp đi!' }];
    return {
      dai: L, hieu: 'CHẠY ĐI CHÚNG MÀY!', ten: 'bác Dần', nho: 'khoai', moi: 'chuoi', duoi: [], veDuoi: mat('#4a3424', '#c98f60'), la: LA, tenNho: 'củ khoai', tenMoi: 'vỏ chuối', choang: 'Trượt vỏ chuối kìa!', roi: 1, mauRoi: '#c9606e', tieng: (g, b) => { if (random() < 0.3) phat('coi', { to: g * 0.3, ben: b, cao: random() * 3 }); else phat('buoc', { to: g * 0.5, ben: b }); },
      lai: { k: 'khoai', chu: 'Ném', trung: ['Bắt được khoai, nóng quá!', 'Khoai nóng rơi vào tay rồi!', 'Ối, bỏng tay, thơm quá!'] }, ban: ['Nhanh nữa lên!', 'Đợi tớ với!', 'Sắp đuổi kịp rồi kìa!', 'Vui quá, chạy nữa đi!', 'Rẽ lối nào đây?', 'Tớ hết hơi rồi!', 'Nhìn đằng sau kìa!'],
      bat: { chu: pick(['Bị tóm rồi!', 'Hết đường chạy!']), loi: pick(['Cả bọn khoanh tay xin lỗi, chiều ra phụ bác Dần đánh đống rơm mới', 'Bác Dần không đánh, chỉ bắt mỗi đứa gánh mười bó rơm đền']) },
      ve: { chu: 'VỀ TỚI NHÀ!', loi: pick(['Chạy trọn cả buổi, về nhà vẫn phải sang xin lỗi bác Dần. Bác cười, cho mỗi đứa một củ khoai', 'Lửa đã có cả xóm dập xong. Tối ấy bố dắt sang nhà bác Dần xin lỗi, hứa không nghịch lửa nữa']) },
      nghi: { chu: 'XIN DỪNG!', loi: pick(['Cả bọn đứng lại thở, khoanh tay nhận lỗi. Bác cũng mệt lử, cười xoà rồi rủ về ăn khoai', 'Biết mệt thì nghỉ, biết lỗi thì xin. Bác xoa đầu từng đứa rồi dắt về dọn tro']), ket: { rank: 'Xin dừng, không tính thua', title: 'Biết mệt, biết nhận lỗi' }, dan: 'Trò này chỉ nghịch trong máy thôi nhé. Lửa rơm cháy nhanh lắm: trẻ con không nghịch diêm, bật lửa. Thấy cháy thì tránh xa, gọi người lớn, gọi 114.' },
    };
  },
};
export const info = thongTin({
  id: 'dot-rom', lead: 'Chạy quanh làng, tớ được', stats: ['còn lại', 'điểm'], phut: [5, 10, 20], titles: ['Bị tóm giữa đường', 'Chạy dai như trâu', 'Thuộc hết ngõ làng', 'Gió đuổi không kịp', 'Huyền thoại xóm nhỏ'], goalText: (_, l, p) => [`Chạy đủ ${p} phút, đường thoáng`, `Đủ ${p} phút, vật chắn dày hơn`, `Đủ ${p} phút, bị đuổi sát nút`, `Đủ ${p} phút, ngõ ngoặt gấp`][l],
  luatMot: 'Nhóm lửa quanh đống rơm bằng bật lửa hay diêm. Rơm bùng lên là cả xóm đuổi: chạy đủ số phút đã chọn, qua hết khung ảnh này tới khung ảnh khác thì thắng. Mệt thì bấm Xin dừng.', nenNgay: () => 'dong',
});
export const mount = (root: HTMLElement) => moTro(root, info, kb, 'Đốt đống rơm');
