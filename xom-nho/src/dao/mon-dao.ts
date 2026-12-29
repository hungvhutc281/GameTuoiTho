// Hai mươi hai món đồ chơi bé tự làm, cầm trên tay đi khắp làng. Hình bé tô thành da của mô hình, xem crafts/choi.ts.
import { Group, MeshBasicMaterial, Vector3 } from 'three';
import { phat, sfx } from '../audio.ts';
import type { Ctx } from '../art/figures.ts';
import { dia, mat, o as luoiO, ong, phang, type Ba } from '../crafts/choi.ts';
import { BIEN, TAU, an, giay, to, tron, tua, type Bai, type XY } from '../crafts/do-nghe.ts';
import { DANG_HE, PL, canhCC, cau, loThung, matSao, quayBia, thanhPham, veTranh } from '../crafts/mon.ts';
import { MAM, VITRI, bong, con, phao } from '../crafts/tet.ts';
import type { Clay, V3 } from '../stories/clay.ts';
import * as M from '../stories/models.ts';
import { DIEU_DAO } from './dieu-dao.ts';
import { GioDieu } from './gio-dieu.ts';
import { TRE, doi, lan, muot, quayDat, que, theoGoc, veTay, vong, vongTheo, type Cam, type Kit, type Loai } from './do-cam.ts';

const { PI, sin, cos, abs, max, min, hypot, sqrt, floor, exp, random } = Math;
type LoaiMon = Omit<Loai, 'tao'> & { tao(d: Kit, b: Bai): (c: Cam) => ReturnType<ReturnType<Loai['tao']>> };
const MAUG: Record<string, string> = { do: '#e0402f', vang: '#f6c343', hong: '#f29bb7', xanh: '#5fae57', bien: '#4a9fd0', vay: '#2f9e8f', cham: '#f6c343', tim: '#9a78cf' }, TUA = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'], HOI = ['#e5382c', '#f6c343', '#e86aa6', '#fffdf6'];
/** Lon tròn: thân là hình bé dán, hai vành sáng. */
const lonO = (c: Clay) => { c.ring('#c9d2d4', 0.61, 0.035, 0, 0.62, 0); c.ring('#c9d2d4', 0.61, 0.035, 0, -0.62, 0); };
const thanLon = (c: Ctx, b: Bai, o: string, l: string, lo = false) => { to(c, PL, giay(c, b.o[o])); c.save(); c.clip(PL); an(c, b, l); c.restore(); if (lo) loThung(c, b, 1); };
/** Mâm gỗ đội trên đầu. */
const mamDoi = (c: Clay) => { c.cyl('#a8301f', 0.94, 0.8, 0.1, 0, 0, 0, 24); c.ring('#f2c14a', 0.94, 0.035, 0, 0.1, 0); };

export const MON_DAO: Record<string, LoaiMon> = {
  // Con diều sáo làm trong xưởng: thả y như trò Thả diều ở tro-dao.ts
  'dieu-sao': { ...DIEU_DAO, nhac: 'tha-dieu', tao: (d) => DIEU_DAO.tao(d) },
  'dieu-giay': {
    nut: 'Lượn diều', hinh: 'dieu', moi: 'Chạy lên cho diều no gió, bấm nút cho diều lượn vòng!', cao: 0.5, xa: 1.12, goc: 0.12, sau: true,
    tao(d, b) {
      const da = d.da(d.anh('dieu', (c) => thanhPham('dieu-giay', c, b))), g0 = mat(luoiO(12), phang((x, y) => -abs(x) * 0.22 - max(0, y - 0.6) * 0.2)), loi = lan(['Diều lượn một vòng!', 'Lên cao nữa nào!', 'Gió to rồi, nhả dây ra!', 'Diều của bé bay cao nhất xóm!']);
      return () => {
        const g = d.nhom(0.62, d.tam(g0, da)), day = d.day('#fffdf6', 0.006, 9), A = new Vector3(), Z = new Vector3(), Q = new Vector3(0, 1.6, -2), G = new GioDieu(); let u = 9, cao = 0.25, kh = 0; g.rotation.order = 'YXZ';
        return {
          troi: g.position,
          tu: (q) => { q.ng.tay[0].rotation.set(-1.7 + sin(d.t * 2) * 0.12, 0, -0.1); },
          tick(q) {
            u += d.dt / 1.3; cao += ((q.v > 1.4 ? 1 : q.v > 0.2 ? 0.55 : 0.32) - cao) * d.dt * 0.5; kh = max(0, kh - d.dt * 0.18); const e = u < 1 ? muot(u) * TAU : 0, k = min(1, cao + kh);
            G.buoc(d, q); const gs = sin(G.gio), gc = cos(G.gio), xa = 3.5 + k * 1.4, ng = 0.1 - sin(d.t * 0.6) * 0.38; A.set(gs * xa + gc * ng, 2.1 + k * 1.7 + sin(d.t * 1.1) * 0.12, gc * xa - gs * ng); Q.lerp(A, 1 - exp(-d.dt * 4)); g.position.set(G.goc.x + Q.x, Q.y, G.goc.z + Q.z); g.position.x -= gc * sin(e) * 0.75; g.position.z += gs * sin(e) * 0.75; g.position.y += (1 - cos(e)) * 0.42; g.rotation.set(-0.16, G.gio + PI + sin(d.t * 0.9) * 0.24, -cos(d.t * 0.7) * 0.16 - e);
            Z.set(0, 0.2, 0.02).applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale)); day.dat((v, r) => { r.lerpVectors(q.P, Z, v); r.y -= sin(v * PI) * (0.36 - k * 0.2); });
          },
          kich() { u = 0; kh = 0.5; if (!phat('vut', { cao: -5 })) sfx.whoosh(); phat('co', { to: 0.7, tre: 0.15 }); return loi(); },
        };
      };
    },
  },
  'den-ong-sao': {
    nut: 'Xoay đèn', hinh: 'sao', moi: 'Giơ đèn lên, rước đèn khắp làng nào!', chung: true,
    tao(d, b) {
      const S = Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i / 10) * TAU, r = i % 2 ? 0.37 : 0.94; return [cos(a) * r, sin(a) * r] as XY; }), da = d.da(d.anh('sao', (c) => { matSao(c, b); tua(c, -0.55, 0.76, '#e5382c'); tua(c, 0.55, 0.76, '#f6c343'); }), true), ba = S.map((p, i) => [[0, 0], p, S[(i + 1) % 10]] as Ba), g1 = mat(ba, phang((x, y) => (hypot(x, y) < 0.01 ? 0.3 : 0.02))), g2 = mat(ba, phang((x, y) => (hypot(x, y) < 0.01 ? -0.3 : -0.02))), g3 = mat(luoiO(8), phang());
      const loi = lan(['Đèn xoay, sao sáng khắp sân!', 'Tùng dinh dinh, rước đèn đi các bạn ơi!']);
      return (c) => {
        const g = d.nhom(0.38, d.tam(g1, da), d.tam(g2, da), d.tam(g3, da)), q = que(d, g, { dai: 0.52, lun: 0.2 }), sang = d.quang('#ffcf6a', 1.05); let quay = 0, goc = 0;
        return { tu: q.tu, tick(p) { quay *= exp(-d.dt * 0.9); goc += quay * d.dt; q.tick(p, sin(d.t * 1.9 + c.so * 2) * 0.05); g.rotation.y += sin(d.t * 0.9 + c.so) * 0.35 + goc; g.rotation.z = sin(d.t * 1.6 + c.so) * 0.06; sang.dat(g.position, d.dem ? 0.62 + sin(d.t * 9 + c.so) * 0.05 : 0.14); d.den(p, g.position, '#ffb95e'); }, kich(p) { quay = 13; if (!p.chinh) return; sfx.home(); phat('trongcon', { to: 0.6 }); phat('trongcon', { to: 0.7, tre: 0.4 }); phat('chum', { to: 0.3, tre: 0.8 }); return loi(); } };
      };
    },
  },
  'den-lon': {
    nut: 'Đẩy đèn', hinh: 'den', moi: 'Đẩy đèn lon đi, hoa nắng chạy khắp mặt đường!', chung: true, goc: 0.42,
    tao(d, b) {
      const da = d.da(d.anh('lon', (c) => thanLon(c, b, 'boc', 'mat', true)), true), loi = lan(['Đèn lăn, hoa nắng chạy theo!', `Đếm thử xem: ${b.lo.length} đốm sáng của ${b.lo.length} cái lỗ!`]);
      return () => {
        const s = 0.3, g = d.nhom(s, d.nan((k) => { lonO(k); k.cyl('#fff0a8', 0.09, 0.09, 0.4, 0, -0.5, 0); k.cone('#ffb52e', 0.08, 0.26, 0, -0.1, 0); k.rope('#9aa3a8', Array.from({ length: 9 }, (_, i): V3 => [cos((i / 8) * PI) * 0.6, 0.62 + sin((i / 8) * PI) * 0.6, 0]), 0.03); k.cyl('#aeb7ba', 0.6, 0.6, 0.03, 0, -0.64, 0, 20); }), d.tam(ong(0.62, -0.62, 0.62), da)), banh = [-0.36, 0.36].flatMap((z) => [-0.52, 0.52].map((x) => { const m = d.nan((k) => { k.bar('#a9713a', [-0.06, 0, 0], [0.06, 0, 0], 0.2, 0.2, 12); k.box('#fbe3a0', 0.14, 0.05, 0.3, 0, -0.025); }); m.position.set(x, -0.78, z); g.add(m); return m; }));
        const can = d.soi(TRE, 0.013), A = new Vector3(), dom = d.dom((b.lo.length ? b.lo : [[0, 0]] as XY[]).flatMap((l) => [0, PI].map((q): [number, number, number] => { const a = Math.asin(max(-1, min(1, l[0] / 0.62))) + q, r = 0.5 + (0.6 - l[1]) * 0.62; return [sin(a) * r * 1.2, cos(a) * r, 0.13]; })), '#ffe08a'), sang = d.quang('#ffcf6a', 0.95), theo = vongTheo(d); let u = 9, x = 0;
        return {
          tu: (q) => { q.ng.tay[0].rotation.set(-0.62, 0, -0.16); },
          tick(q) { u += d.dt; const { M, ve } = theo(q), e = u < 1.7 ? sin((u / 1.7) * PI) * 1.9 * (1 - ve * 0.95) : 0, dx = e - x; x = e; d.dat(g, M, -0.36 + ve * 0.32, 0.98 * s, 0.86 + e); g.rotation.z = sin(d.t * 9) * 0.03 * min(1, q.v + e); for (const m of banh) m.rotation.x += (q.v * d.dt + dx) / 0.06; d.cho(M, -0.36 + ve * 0.32, 0.78 * s, 0.64 + e * 0.96, A); if (e < 0.05) { can.m.visible = true; can(q.P, A); } else can.m.visible = false; dom.position.set(g.position.x, 0.05, g.position.z); dom.rotation.y = q.h + sin(d.t * 0.8) * 0.12; (dom.material as MeshBasicMaterial).opacity = d.dem ? 0.9 : 0.25; sang.dat(g.position, d.dem ? 0.55 : 0.12); d.den(q, A.copy(g.position).setY(0.5), '#ffcf6a'); },
          kich(q) { if (u < 1.2) return; u = 0; if (!q.chinh) return; if (!phat('cuakeo', { to: 0.3 })) sfx.creak(); phat('bupbe', { to: 0.35 }); return loi(); },
        };
      };
    },
  },
  'trong-lon': {
    nut: 'Gõ trống', hinh: 'trong', moi: 'Vừa đi vừa gõ trống, cả xóm chạy ra xem!', goc: 0.5,
    tao(d, b) {
      const than = d.da(d.anh('trong', (c) => thanLon(c, b, 'boc', 'mat'))), mt = d.da(d.anh('mattrong', (c) => { const p = tron(0, 0, 0.92); to(c, p, giay(c, b.o.da)); an(c, b, 'da'); to(c, p, null, 0.03); })), chu = ['Tùng!', 'Tùng tùng!', 'Cắc tùng tùng!', 'Tùng dinh dinh cắc!'];
      return () => {
        const g = d.nhom(0.34, d.nan((k) => { for (let r = 0; r < 3; r++) k.ring('#c23a24', 0.63, 0.028, 0, 0.56 - r * 0.07, 0); k.ring('#aeb7ba', 0.61, 0.035, 0, -0.62, 0); }), d.tam(ong(0.62, -0.62, 0.62), than), d.tam(dia(0.62, 0.91, 0.91).translate(0, 0.64, 0), mt)), dui = [0, 1].map(() => { const s = d.soi(TRE, 0.012), q = d.vat((k) => k.ball('#e5382c', 0, 0, 0, 0.03)); return { s, q }; }), deo = d.day('#c23a24', 0.012, 6), A = new Vector3(), B = new Vector3(), go = [9, 9]; let i = 0, dem = 0, doan = 0;
        const danh = (to_: number) => { i = 1 - i; go[i] = 0; sfx.drum(to_); };
        return {
          tu(q) { for (const j of [0, 1]) { const v = max(0, 1 - go[j] / 0.2); q.ng.tay[j].rotation.set(-0.72 - sin(v * PI) * 0.7, 0, j ? -0.12 : 0.12); } },
          tick(q) {
            go[0] += d.dt; go[1] += d.dt; if (q.v > 0.5 && floor(q.di / 1.15) !== doan) { doan = floor(q.di / 1.15); danh(0.5); } const v = max(0, 1 - min(go[0], go[1]) / 0.3); d.dat(g, q, -0.03, 0.6, 0.33); g.rotation.order = 'YXZ'; g.rotation.x = 0.36; g.scale.setScalar(0.34 * (1 + sin(v * 18) * 0.04 * v));
            for (const j of [0, 1]) { const e = max(0, 1 - go[j] / 0.2), x = j ? 0.09 : -0.14; d.cho(q, x, 0.83 + sin(e * PI) * 0.16, 0.4, B); dui[j].s(j ? q.T : q.P, B); dui[j].q.position.copy(B); }
            deo.dat((k, r) => { const a = k * PI; d.cho(q, cos(a) * 0.2 - 0.02, 0.78 + sin(a) * 0.26, 0.3 - sin(a) * 0.36, r); }); void A;
          },
          kich() { danh(1); dem++; if (dem % 4 === 0) { setTimeout(() => danh(0.8), 170); setTimeout(() => danh(1), 340); } d.nhun = 0.3; return chu[dem % 4]; },
        };
      };
    },
  },
  'con-quay-bia': {
    nem: true, nut: 'Quay tít', hinh: 'quay', moi: 'Thả con quay xuống sân, xem các màu trộn vào nhau!',
    tao(d, b) {
      const net = d.anh('bia', (c) => quayBia(c, b)), mo = d.anh('biamo', (c) => { for (let i = 0; i < 26; i++) { c.save(); c.globalAlpha = 1 / (i + 1); c.rotate((i / 26) * 1.1); c.drawImage(net.image as HTMLCanvasElement, -BIEN, -BIEN, BIEN * 2, BIEN * 2); c.restore(); } }), loi = lan(['Nhìn kìa, các màu trộn vào nhau!', 'Quay tít, thành màu khác rồi!', 'Bé đoán xem ra màu gì?']);
      return () => {
        const t1 = d.tam(dia(0.5, 0.88, 0.88), d.da(net)), t2 = d.tam(dia(0.5, 0.88, 0.88).translate(0, 0.008, 0), d.da(mo)), g = d.nhom(0.62, d.nan((k) => { k.bar(TRE, [0, -0.34, 0], [0, 0.34, 0], 0.012, 0.03); k.ball(TRE, 0, 0.35, 0, 0.034); }), t1, t2), q = quayDat(d, g, { cao: 0.22, keu: () => { if (!phat('quay')) sfx.whoosh(); phat('got', { to: 0.4 }); }, nghieng: 0.62 });
        return { tu: q.tu, tick(p) { q.tick(p); t2.visible = q.w > 9; }, kich(p) { if (q.tha(p)) { d.khoa = 0.5; return loi(); } } };
      };
    },
  },
  'chong-chong': {
    nut: 'Đón gió', hinh: 'gio', moi: 'Chạy càng nhanh, chong chóng quay càng tít!', chung: true,
    tao(d, b) {
      const da = d.da(d.anh('cc', (c) => { canhCC(c, b, () => 1); to(c, tron(0, 0, 0.09), '#f6c343'); })), g0 = mat(luoiO(10, -0.9, -0.9, 0.9, 0.9), phang((x, y) => 0.1 * sin(abs(x * y) * 4))), loi = lan(['Chạy nhanh, chong chóng quay tít!', 'Gió đồng thổi mát quá!', 'Bạn ơi, đua với tớ nào!']);
      return (c) => {
        const canh = new Group(); canh.add(d.tam(g0, da)); const g = d.nhom(0.36, canh, d.nan((k) => k.ball('#f6c343', 0, 0, -0.09, 0.08))), q = que(d, g, { dai: 0.5 }); let w = 3, goc = 0, keu = 0;
        return { tu: q.tu, tick(p) { const to_ = 2 + p.v * 5.5; w += (to_ - w) * (1 - exp(-d.dt * (w > to_ ? 0.6 : 2.4))); goc -= w * d.dt; q.tick(p, sin(d.t * 2 + c.so) * 0.03); canh.rotation.z = goc; g.rotation.y = p.h + PI + 0.12; keu -= d.dt; if (p.chinh && p.v > 2.6 && keu < 0) { keu = 2.2; phat('xoay', { to: 0.4 }); } if (p.chinh && random() < d.dt * w * 0.35) d.K.det.them(g.position.x + (random() - 0.5) * 1.6, g.position.y + (random() - 0.5) * 0.8, g.position.z - 1, 0, 0.1, 3.4, 0.035, '#fffdf6', 0.9, 0.2); }, kich(p) { w = 26; if (!p.chinh) return; d.nhanh = 2.4; if (!phat('xoay')) sfx.whoosh(); return loi(); } };
      };
    },
  },
  'qua-cau-giay': {
    nut: 'Tâng cầu', hinh: 'cau', moi: 'Bấm nút tâng cầu, cầu rơi gần chân thì tâng tiếp!',
    tao(d, b) {
      const da = d.da(d.anh('cau', (c) => cau(c, b, 1)));
      return () => {
        const g = d.nhom(0.27, d.nan((k) => { for (const q of [0, 0.1]) k.cyl('#e0b04c', 0.27, 0.27, 0.07, 0, -0.68 + q, 0, 18); }), ...[0, 1, 2].map((i) => { const m = d.tam(mat(luoiO(4, -1, -0.8, 1, 0.55), phang()), da); m.rotation.y = (i / 3) * PI; return m; }));
        return tangCau(d, g, { cao: 0.19, keu: () => { if (!phat('cau')) sfx.slap(0.5); } });
      };
    },
  },
  'thuyen-giay': {
    nut: 'Thổi thuyền', hinh: 'thuyen', moi: 'Thuyền trôi theo dòng mương cạnh đường, thổi một hơi cho thuyền vượt lên!', goc: -0.3, cao: 0.3,
    tao(d, b) {
      const da = d.da(d.anh('thuyen', (c) => thanhPham('thuyen-giay', c, b))), rong = (x: number, y: number) => 0.34 * max(0, 1 - (x / 0.98) ** 2) * (1 - (0.45 * max(0, y)) / 0.52), P: XY[] = [[-0.98, 0], [-0.66, 0.065], [-0.3, 0.14], [0, 0.14], [0.3, 0.14], [0.66, 0.065], [0.98, 0]], Q: XY[] = [[-0.6, 0.52], [-0.45, 0.52], [-0.22, 0.52], [0, 0.52], [0.22, 0.52], [0.45, 0.52], [0.6, 0.52]], man: Ba[] = P.slice(1).flatMap((p, i) => [[P[i], Q[i], Q[i + 1]], [P[i], Q[i + 1], p]] as Ba[]), g1 = mat(man, phang(rong)), g2 = mat(man, phang((x, y) => -rong(x, y))), g3 = mat(luoiO(8, -0.9, -1.1, 0.9, 0.2), phang()), loi = lan(['Phù! Thuyền lướt sóng!', 'Bạn ếch hoa tiêu giỏi quá!']);
      return () => {
        d.le = 0.8; const X = 1.75, muong = d.vat((c) => { for (let i = 0; i < 22; i++) { c.box('#7a5a3a', 1.06, 0.05, 1.7, 0, 0, 12.4 - i * 1.65); c.box('#3f9ab8', 0.86, 0.06, 1.7, 0, 0, 12.4 - i * 1.65); } }), song = Array.from({ length: 14 }, (_, i) => { const m = d.vat((c) => c.soft(() => c.rope('#e4f7f2', Array.from({ length: 7 }, (_2, j): V3 => [-0.3 + j * 0.1, 0, sin(j * 1.2) * 0.05]), 0.012))); return { m, i }; }); for (const { m } of song) m.castShadow = false;
        const g = d.nhom(0.4, d.tam(g1, da), d.tam(g2, da), d.tam(g3, da)); let z = 9e9, v = 0, dai = 0;
        return {
          tu: (q) => { q.ng.tay[0].rotation.set(-0.5, 0, -0.5); },
          tick(q) { if (z > 8e9) z = q.z - 1.4; const dich = q.z - 1.5 - dai; dai = max(0, dai - d.dt * 0.5); v += ((dich - z) * 1.6 - v) * (1 - exp(-d.dt * 3)); z += v * d.dt; g.position.set(X + sin(d.t * 0.8) * 0.12, 0.12 + sin(d.t * 2.3) * 0.02, z); g.rotation.set(sin(d.t * 1.3) * 0.05, PI / 2 + sin(d.t * 0.6) * 0.12, sin(d.t * 1.9) * 0.06); muong.position.set(X, 0.005, q.z - 5); for (const { m, i } of song) { const L = 24; m.position.set(X + sin(i * 3) * 0.12, 0.078, q.z - 17 + ((i * L) / 14 + d.t * 0.5 - q.z - floor(((i * L) / 14 + d.t * 0.5 - q.z) / L) * L)); } if (abs(v) > 0.8 && random() < d.dt * 14) d.K.tron.them(g.position.x + (random() - 0.5) * 0.3, 0.08, z + 0.3, (random() - 0.5) * 0.8, 0.9, 0.6, 0.03, '#e4f7f2', 0.4); },
          kich() { dai = min(3.4, dai + 1.9); sfx.whoosh(); sfx.splash(); return loi(); },
        };
      };
    },
  },
  'dien-thoai-ong-bo': {
    nut: 'A lô!', hinh: 'loa', moi: 'Kéo căng dây, nói vào ống bơ, bạn ở đầu kia nghe rõ mồn một!', ban: 1, hang: (i) => (i ? [i % 2 ? 1.1 : -1.1, -1.6 - i * 0.5] : [-0.5, -2.5, true]), lui: 1, goc: -0.35,
    tao(d, b) {
      const ongs = [0, 1].map((j) => d.da(d.anh(`ong${j}`, (c) => thanLon(c, b, j ? 'g2' : 'g1', j ? 'l2' : 'l1')))), NOI: [boolean, string][] = [[true, 'A lô, bạn nghe rõ không?'], [false, 'Nghe rõ! Tớ ở tận bên này cơ!'], [true, 'Chiều nay ra đồng thả diều nhé!'], [false, 'Ừ, nhớ rủ cả bạn Tèo nữa!'], [true, 'Bí mật nhé: ông vừa cho tớ quả ổi!'], [false, 'Chia tớ một nửa với!']];
      return () => {
        const lon = ongs.map((da) => d.nhom(0.12, d.nan((k) => { lonO(k); k.cyl('#aeb7ba', 0.6, 0.6, 0.03, 0, -0.62, 0, 18); }), d.tam(ong(0.62, -0.62, 0.62), da))), day = d.day(b.o.day ?? '#c23a24', 0.009, 12), Q = [new Vector3(), new Vector3()], N = new Vector3(); let u = 9, chieu = 1, i = -1, nghe = 0;
        const giu = (q: Cam) => { q.ng.tay[0].rotation.set(-2.05, 0, 0.36); };
        return {
          tu(q) { giu(q); const p = d.gan(); if (p) giu(p); },
          tick(q) {
            u += d.dt / 0.9; const p = d.gan(); nghe -= d.dt; for (const [j, a] of [q, p ?? q].entries()) { d.cho(a, -0.1, a.ng.cao * 0.79, 0.22, Q[j]); lon[j].position.copy(Q[j]); lon[j].visible = j === 0 || !!p; } if (!p) { day.hien(false); return; } day.hien(true); N.copy(Q[1]).sub(Q[0]); const L = N.length(); N.normalize(); for (const j of [0, 1]) lon[j].quaternion.setFromUnitVectors(new Vector3(0, -1, 0), j ? N.clone().negate() : N);
            day.dat((k, r) => { r.lerpVectors(Q[0], Q[1], k); r.y -= sin(k * PI) * max(0, 2.2 - L) * 0.4; const x = chieu > 0 ? u : 1 - u; if (u < 1) r.y += sin((k - x) * 26) * 0.09 * exp(-(((k - x) * 6) ** 2)); });
          },
          kich(q) { const p = d.gan(); if (!p || nghe > 0) return; i = (i + 1) % NOI.length; nghe = 1.2; const [minh, s] = NOI[i]; u = 0; chieu = minh ? 1 : -1; d.noi(minh ? q : p, s); sfx.pickup(); },
        };
      };
    },
  },
  'phao-dat': {
    nem: true, nut: 'Ném pháo', hinh: 'no', moi: 'Giơ cao rồi ném úp xuống đường, nổ bùm một cái!', goc: 0.4,
    tao(d, b) {
      const da = d.da(d.anh('phaodat', (c) => thanhPham('phao-dat', c, b))), m = b.o.dat, loi = lan(['BÙM! Nổ to nhất sân!', 'ĐÙNG! Gà chạy hết rồi!', 'ĐOÀNG! Vỡ một lỗ to ghê!']);
      return () => {
        const g = d.nhom(0.21, d.nan((c) => { c.sheet(m, 20, 5, (a, q): V3 => { const r = 1 - q * q * 0.45, f = a * TAU; return [cos(f) * r, -q * 0.42, sin(f) * r]; }, true); c.cyl(m, 0.55, 0.55, 0.02, 0, -0.42, 0, 20); c.ring(m, 0.98, 0.07, 0, 0, 0); }), d.tam(dia(0.97, 0.76, 0.55, 0.3), da)), vo = d.nhom(1, d.nan((c) => c.soft(() => { for (let i = 0; i < 11; i++) c.ball(i % 2 ? m : '#c98b5a', cos(i * 0.7) * 0.34, 0.02, sin(i * 0.7) * 0.3, 0.1, 0.02, 0.08); }))), A = new Vector3(), B = new Vector3(); let u = 9, no = false; vo.visible = false;
        return {
          tu(q) { const k = u < 0.45 ? muot(u / 0.4) : u < 0.7 ? 1 - muot((u - 0.45) / 0.2) : 0; q.ng.tay[0].rotation.set(-0.95 - k * 1.7, 0, 0.26); q.ng.tay[1].rotation.set(-0.95 - k * 1.7, 0, -0.26); },
          tick(q) {
            u += d.dt; d.cho(q, 0, 0.72, 0.36, A); if (u < 0.45) { const k = muot(u / 0.4); g.position.lerpVectors(A, d.cho(q, 0, 1.62, 0.12, B), k); g.rotation.set(k * PI, q.h, 0); d.cho(q, -0.1, 0.06, 1.25, B); } else if (u < 0.66) { d.cho(q, 0, 1.62, 0.12, A); vong(A, B, (u - 0.45) / 0.21, 0.05, g.position); g.rotation.set(PI, q.h, 0); } else if (u < 1.9) g.visible = false; else { g.visible = true; g.position.copy(A); g.rotation.set(0.5, q.h, 0); g.scale.setScalar(0.21 * min(1, (u - 1.9) * 4)); }
            if (u > 0.66 && no) { no = false; if (!phat('no', { cao: 5 })) sfx.smash(); sfx.drum(1); d.bui(B, m, 26, 2.3); d.bui(B, '#e8c48a', 12, 1.6); d.K.rung(0.55); d.hoang(); d.nhun = 0.5; vo.visible = true; vo.position.copy(B).setY(0.02); setTimeout(() => sfx.reo(), 260); d.chu('BÙM!', '#ffd23f'); }
          },
          kich() { if (u < 2.2) return; u = 0; no = true; d.khoa = 0.7; sfx.whoosh(); return loi(); },
        };
      };
    },
  },
  'trau-la': {
    nut: 'Họ họ!', hinh: 'trau', moi: 'Dắt trâu lá ra đồng, bấm nút cho trâu chạy!', chung: true, goc: 0.55,
    tao(d, b) {
      const da = d.da(d.anh('trau', (c) => thanhPham('trau-la', c, b))), hinh = mat(luoiO(8), phang()), loi = lan(['Họ họ, trâu đi cày!', 'Trâu của bé ăn cỏ no rồi!', 'Hai con đua nhau về chuồng!']);
      return (c) => {
        const s = c.chinh ? 0.46 : 0.34, g = d.nhom(s, ...[-2, -1, 0, 1, 2].map((z) => { const m = d.tam(hinh, da); m.position.z = z * 0.035; return m; })), day = d.day('#b98f45', 0.009, 5), M0 = new Vector3(), theo = vongTheo(d); let u = 9, x = 0;
        return { tu: (q) => { q.ng.tay[0].rotation.set(-0.8, 0, -0.2); }, tick(q) { u += d.dt; const e = u < 1.8 ? sin((u / 1.8) * PI) * 1.7 : 0; const { M, ve } = theo(q); x += (e * (1 - ve * 0.95) - x) * min(1, d.dt * 8); const di = min(1, q.v * 0.8 + (u < 1.8 ? 1 : 0)); d.cho(M, -0.55 + ve * 0.5, 0.7 * s + abs(sin(d.t * 10 + c.so)) * 0.06 * di, 0.85 + x, g.position); g.rotation.set(0, M.h - PI / 2 + 0.62, sin(d.t * 10 + c.so) * 0.07 * di); M0.copy(g.position); M0.y += 0.12; day.dat((k, r) => { r.lerpVectors(q.P, M0, k); r.y -= sin(k * PI) * 0.12; }); if (q.chinh && di > 0.5 && random() < d.dt * 8) d.K.tron.them(g.position.x, 0.05, g.position.z, (random() - 0.5) * 0.6, 0.5, 0.4, 0.05, '#d9b98a', 0.5); }, kich(q) { u = 0; if (!q.chinh) return; phat('trau', { to: 0.7 }); for (const t of [0, 0.16, 0.32]) phat('buoc', { to: 0.4, tre: t }); return loi(); } };
      };
    },
  },
  'mat-na': {
    nut: 'Hù một cái', hinh: 'matna', moi: 'Đeo mặt nạ đi khắp xóm, hù cho các bạn giật mình!', chung: true,
    tao(d, b) {
      const da = d.da(d.anh('matna', (c) => thanhPham('mat-na', c, b))), g0 = mat(luoiO(16), phang((x, y) => 0.62 * sqrt(max(0.03, 1 - min(1, hypot(x, y - 0.08) / 0.98) ** 2)))), ten: Record<string, string[]> = { teu: ['Tễu tôi chào bà con!', 'Hi hi, đố ai biết tớ là ai?'], tho: ['Thỏ ngọc xuống trần chơi đây!', 'Cho thỏ củ cà rốt với!'], ho: ['Gầm gừ! Hổ con đây!', 'Hù! Có sợ không?'], meo: ['Meo meo! Chuột đâu rồi?', 'Mèo mướp múa cho xem này!'], trau: ['Ò ọ! Trâu đi hội làng!', 'Ai muốn cưỡi trâu nào?'] }, loi = lan(ten[b.o.na] ?? ten.teu);
      return (c) => {
        const m = d.tam(g0, da, false), g = new Group(); g.add(m); const n = c.ng.that; if (n) { const S = n.so_(); g.scale.setScalar(S.r * 1.3); g.position.set(0, S.y - S.r * 1.12, S.z + S.r * 0.5); n.deo('dau', g); } else { g.scale.setScalar(0.26); g.position.set(0, 0.2, 0.05); c.ng.dau.add(g); } let u = 9;
        return { tu(q) { if (u < 0.8) { const k = sin((u / 0.8) * PI); for (const j of [0, 1]) q.ng.tay[j].rotation.set(-1.9 * k, 0, (j ? 1 : -1) * 0.75 * k); } }, tick(q) { u += d.dt; if (u < 0.8 && q.chinh) q.y = abs(sin((u / 0.8) * TAU)) * 0.16; else if (q.chinh) q.y = 0; }, kich(q) { u = 0; if (!q.chinh) return; sfx.pickup(); sfx.clap(); d.ngo(2.4); d.nhun = 0.5; for (const p of d.doan) p.ng.net('ngac', 2); return loi(); } };
      };
    },
  },
  'tranh-dong-ho': {
    nut: 'Khoe tranh', hinh: 'tranh', moi: 'Giơ bức tranh thật cao cho cả làng cùng xem!', cao: 0.25,
    tao(d, b) {
      const da = d.da(d.anh('tranh', (c) => veTranh(c, b, 1)), true), Y: Record<string, string[]> = { lon: ['Ông: Tranh lợn chúc nhà mình no đủ, đông vui.', 'Ông: Hai xoáy tròn trên mình lợn là xoáy âm dương.'], ga: ['Ông: Gà gáy gọi mặt trời, chúc ngày mới tốt lành.', 'Ông: Tranh gà hay được treo vào dịp Tết.'], ca: ['Ông: Cá chép trông trăng, mong các cháu học giỏi.', 'Ông: Cá đang ngắm bóng trăng dưới nước đấy.'] }, loi = lan(Y[b.o.tranh] ?? Y.lon), kh: Ba[] = [[[-0.94, -0.98], [-0.94, 0.98], [0.94, 0.98]], [[-0.94, -0.98], [0.94, 0.98], [0.94, -0.98]]];
      return () => {
        const mt = d.tam(mat(kh, phang(() => 0.03)), da), ms = d.tam(mat(kh, phang(() => 0.03)), da); ms.rotation.y = PI; const g = d.nhom(0.46, d.nan((c) => { for (const x of [-1, 1]) c.box('#8f2a1a', 0.1, 2.16, 0.1, x, -1.08, 0); for (const y of [-1.08, 0.98]) c.box('#8f2a1a', 2.1, 0.1, 0.1, 0, y, 0); for (const x of [-1, 1]) for (const y of [-1.04, 1.04]) c.ball('#f2c14a', x, y, 0.05, 0.06); }), mt, ms), can = [0, 1].map(() => d.soi('#8f5a2c', 0.016)), A = new Vector3(); let u = 9;
        return { tu: (q) => { q.ng.tay[0].rotation.set(-2.5, 0, -0.2); q.ng.tay[1].rotation.set(-2.5, 0, 0.2); }, tick(q) { u += d.dt; const e = max(0, 1 - u / 0.9), k = u < 0.6 ? sin((u / 0.6) * PI) : 0; d.dat(g, q, 0, 2.02 + k * 0.16 + sin(d.t * 2.2) * 0.012, 0.1); g.rotation.z = sin(u * 14) * 0.05 * e; for (const j of [0, 1]) can[j](j ? q.T : q.P, d.cho(q, j ? 0.3 : -0.3, 1.6 + k * 0.16, 0.1, A)); }, kich() { u = 0; sfx.right(); d.ngo(3); return loi(); } };
      };
    },
  },
  'to-he': {
    nut: 'Xoay tò he', hinh: 'xoay', moi: 'Cầm que tò he đi khoe, xoay một vòng cho mọi người ngắm!', chung: true,
    tao(d, b) {
      const loi = lan(['Nặn khéo như nghệ nhân!', 'Xoay một vòng cho mọi người ngắm!']), ds = b.nan.length ? b.nan : DANG_HE.ga.net, ve = (c: Clay) => { ds.forEach((q, i) => { const z = (i % 5) * 0.012, a: V3 = [q.a[0], -q.a[1], z], e: V3 = [q.b[0], -q.b[1], z]; c.ball(q.mau, ...a, q.r, q.r, q.r * 0.9, 2); if (q.a !== q.b) { c.bar(q.mau, a, e, q.r, q.r, 12); c.ball(q.mau, ...e, q.r, q.r, q.r * 0.9, 2); } }); };
      return (c) => { const g = d.nhom(c.chinh ? 0.42 : 0.34, d.nan(ve)), q = que(d, g, { dai: 0.5, r: 0.012 }); let quay = 0, goc = 0; return { tu: q.tu, tick(p) { quay *= exp(-d.dt * 0.9); goc += quay * d.dt; q.tick(p, sin(d.t * 2 + c.so) * 0.03); g.rotation.y = p.h + PI + sin(d.t * 0.7 + c.so) * 0.35 + goc; }, kich(p) { quay = 5.65; if (!p.chinh) return; sfx.right(); d.ngo(2.2); return loi(); } }; };
    },
  },
  'banh-chung': {
    nut: 'Mời bánh', hinh: 'banh', moi: 'Đội mâm bánh chưng đi biếu cả xóm!', cao: 0.2,
    tao(d, b) {
      const da = d.da(d.anh('banh', (c) => thanhPham('banh-chung', c, b))), g0 = mat(luoiO(8, -0.68, -0.68, 0.68, 0.68), (x, y) => [x * 0.333, 0.185, y * 0.333]), loi = lan(['Ông: Bánh rền rồi, thơm quá cháu ơi!', 'Bé: Chiếc này cháu tự tay gói đấy ông ạ!', 'Ông: Bánh đầu tiên để dâng lên bàn thờ nhé.']);
      return () => {
        const chiec = [[-0.24, 0, 0.05], [0.24, 0, -0.05], [0, 0.19, 0]].map(([x, y, z], i) => { const g = new Group(); g.add(d.nan((c) => M.cake(c, 0.44)), d.tam(g0, da)); g.position.set(x * 0.92, 0.1 + y, z * 0.9); g.rotation.y = i * 0.5 - 0.4; return g; }), g = d.nhom(0.74, d.nan((c) => c.at(0, 0, 0, 0, 0.62, () => mamDoi(c))), ...chiec), Q = new Vector3(); let u = 9;
        return { tu: doi, tick(q) { u += d.dt; const k = u < 1.2 ? sin((u / 1.2) * PI) : 0; d.dat(g, q, 0, q.ng.cao + 0.07 + k * 0.1, 0); chiec[2].position.y = 0.29 + k * 0.5; chiec[2].rotation.y = 0.6 + muot(u / 1.2) * TAU; if (random() < d.dt * (u < 2 ? 16 : 4)) d.K.tron.them(g.position.x + (random() - 0.5) * 0.3, g.position.y + 0.4, g.position.z, 0, 0.5, 0.2, 0.07, '#f4f1ea', 1.1, -0.2); d.den(q, d.cho(q, -0.5, 1.1, 0.5, Q), '#ffb35a', 0.7); }, kich() { if (u < 1.2) return; u = 0; sfx.pickup(); phat('chum', { to: 0.3, tre: 0.25 }); d.ngo(2.6); return loi(); } };
      };
    },
  },
  'bao-li-xi': {
    nut: 'Mừng tuổi', hinh: 'lixi', moi: 'Mang bao lì xì đi mừng tuổi khắp làng!',
    tao(d, b) {
      const da = d.da(d.anh('lixi', (c) => thanhPham('bao-li-xi', c, b))), g1 = mat(luoiO(6, -0.63, -1, 0.63, 1), phang(() => 0.02)), loi = lan(['Bé: Cháu chúc ông mạnh khỏe, sống lâu trăm tuổi!', 'Ông: Ông chúc cháu hay ăn, chóng lớn, học giỏi!', 'Bé: Cháu cảm ơn ông ạ!']);
      return () => {
        const mt = d.tam(g1, da), ms = d.tam(g1, da), g = d.nhom(0.2, mt, ms), A = new Vector3(), B = new Vector3(); ms.rotation.y = PI; let u = 9, no = false;
        return {
          tu: (q) => { q.ng.tay[0].rotation.set(u < 0.5 ? -2 : -1.35, 0, -0.1); if (u < 0.5) q.ng.tay[1].rotation.set(-1.4, 0, -0.1); },
          tick(q) { u += d.dt; A.copy(q.P); A.y += 0.17; const p = d.gan(); if (u < 0.8) { if (p) d.cho(p, 0, 1, 0.3, B); else d.cho(q, 0, 2.4, 1.2, B); vong(A, B, muot(u / 0.8), 0.7, g.position); g.rotation.set(0, q.h + PI + u * 9, 0); } else if (u < 1.8) g.visible = false; else { g.visible = true; g.position.copy(A); g.rotation.set(-0.1, q.h + PI + sin(d.t * 0.9) * 0.2, sin(d.t * 1.7) * 0.05); } if (no && u > 0.78) { no = false; d.giay(B, HOI, 34); phat('chum', { to: 0.4 }); phat('votay', { to: 0.35 }); d.nhun = 0.5; } },
          kich() { if (u < 1.8) return; u = 0; no = true; sfx.right(); return loi(); },
        };
      };
    },
  },
  'canh-dao': {
    nut: 'Rung hoa', hinh: 'hoa', moi: 'Vác cành đào đi chơi xuân, rung một cái là hoa bay đầy đường!',
    tao(d, b) {
      const s = 0.66, NHANH: V3[][] = [[[0, -0.5, 0], [0.08, 0.1, 0.02], [-0.02, 0.5, 0], [-0.1, 0.88, 0.04]], [[0.04, -0.1, 0], [-0.3, -0.02, 0.1], [-0.68, 0.14, 0.14]], [[0.06, 0.08, 0], [0.3, 0.14, 0.12], [0.66, 0.26, 0.16]], [[0, 0.36, 0], [-0.26, 0.46, -0.06], [-0.52, 0.58, -0.04]], [[-0.02, 0.42, 0], [0.2, 0.54, -0.04], [0.42, 0.7, -0.02]]], da = d.da(d.anh('dao', (c) => bong(c, giay(c, b.o.hoa), 0.96), 256)), g0 = mat(luoiO(4, -1, -1, 1, 1), phang((x, y) => 0.3 * min(1, x * x + y * y))), mau = b.o.hoa === 'trang' ? '#fffdf6' : MAUG[b.o.hoa] ?? '#f29bb7', loi = lan(['Hoa rơi như mưa xuân!', 'Bé: Chúc cả nhà năm mới vui vẻ!', 'Bé: Tớ treo thêm bao lì xì lên cành đây!']);
      return () => {
        const hoa = [-1, 1].flatMap((mt) => VITRI.map((p, i) => { const q = d.tam(g0, da); q.position.set(p[0], -p[1], mt * (0.09 + (i % 3) * 0.03)); q.scale.setScalar(0.17); q.rotation.set((i % 3) * 0.2 - 0.2, (mt < 0 ? PI : 0) + sin(i * 3) * 0.4, i); return q; })), g = d.nhom(s, d.nan((c) => { NHANH.forEach((q, i) => c.rope('#6b4630', q, i ? 0.034 : 0.05, 0.018)); for (let i = 0; i < 14; i++) { const q = NHANH[i % 5], a = q[q.length - 1], z = q[q.length - 2], f = 0.2 + ((i * 7) % 10) / 14; c.ball(i % 3 ? '#a9c95b' : '#d8487a', a[0] + (z[0] - a[0]) * f, a[1] + (z[1] - a[1]) * f + 0.03, a[2] + (z[2] - a[2]) * f + 0.03, 0.028, 0.045, 0.028); } }), ...hoa), q = que(d, g, { dai: 0.3, lun: 0.3, mau: '#6b4630', r: 0.024 }); let u = 9;
        const roi = (n: number) => { for (let i = 0; i < n; i++) d.K.det.them(g.position.x + (random() - 0.5) * 0.9, g.position.y + random() * 0.7, g.position.z + (random() - 0.5) * 0.4, (random() - 0.5) * 1.4, random() * 0.8, (random() - 0.5) * 1.4 + 0.4, 0.06 + random() * 0.03, i % 4 ? mau : '#fffdf6', 2.6, 1.1); };
        return { tu: q.tu, tick(p) { u += d.dt; const r = max(0, 1 - u / 0.9); q.tick(p, sin(d.t * 1.7) * 0.03 + sin(u * 22) * 0.12 * r); g.rotation.z = sin(u * 22) * 0.09 * r; g.rotation.y = p.h + sin(d.t * 0.5) * 0.2; hoa.forEach((h, i) => h.scale.setScalar(0.17 * (1 + sin(d.t * 1.6 + i) * 0.04))); if (random() < d.dt * (1 + p.v * 1.6)) roi(1); }, kich() { u = 0; roi(d.yeu ? 16 : 34); sfx.whoosh(); phat('chum', { to: 0.3, tre: 0.2 }); return loi(); } };
      };
    },
  },
  'day-phao': {
    nut: 'Đì đẹt đùng', hinh: 'phao', moi: 'Giơ dây pháo giấy, cả bọn cùng kêu đì đẹt đùng!',
    tao(d, b) {
      const da = d.da(d.anh('phao', (c) => phao(c, b))), g0 = ong(0.36, -0.66, 0.64), loi = lan(['Đì đẹt! Đì đẹt! Đùng!', 'Bé: Pháo giấy kêu bằng miệng mới vui!', 'Xác pháo hồng rơi kín cả sân!']);
      return () => {
        const qua = Array.from({ length: 8 }, (_, i) => { const s = i % 2 ? 1 : -1, q = new Group(); q.add(d.nan((c) => { c.cyl('#f6c343', 0.35, 0.35, 0.02, 0, 0.65, 0, 14); c.cyl('#f6c343', 0.35, 0.35, 0.02, 0, -0.66, 0, 14); }), d.tam(g0, da)); q.scale.setScalar(0.24); q.position.set(s * 0.16, -0.2 - floor(i / 2) * 0.28 - (s > 0 ? 0.06 : 0), 0.03 * s); return q; }), g = d.nhom(0.66, d.nan((c) => { c.bar('#c23a24', [0, 0, 0], [0, -1.24, 0], 0.013); c.ball('#f6c343', 0, -1.26, 0, 0.05); for (let i = 0; i < 7; i++) c.bar('#f6c343', [cos(i * 0.9) * 0.02, -1.28, sin(i * 0.9) * 0.02], [cos(i * 0.9) * 0.06, -1.54, sin(i * 0.9) * 0.06], 0.009); }), ...qua), q = que(d, g, { dai: 1.0, ngang: -0.34, truoc: 0.5, r: 0.018, tay: -1.35 }), Q = new Vector3(); let u = 9, no = 0, dem = 0;
        return { tu: q.tu, tick(p) { u += d.dt; const r = max(0, 1 - u / 1.8); q.tick(p); g.rotation.z = sin(d.t * 1.6) * 0.05 + sin(u * 9) * 0.2 * r + min(0.2, p.v * 0.05); qua.forEach((x, i) => { x.rotation.z = (i % 2 ? 1 : -1) * (0.55 + sin(u * 26 + i * 2) * 0.35 * r); }); if (no > 0 && u > (7 - no) * 0.13) { no--; Q.copy(g.position); Q.y -= 0.15 + (7 - no) * 0.1; d.giay(Q, ['#e5382c', '#f29bb7', '#f6c343'], no ? 9 : 26, no ? 0.7 : 1.2); if (!no) { d.nhun = 0.45; d.hoang(); } } }, kich() { if (u < 1.2) return; u = 0; no = 7; dem++; for (let i = 0; i < 6; i++) phat('tre', { to: 0.8, tre: i * 0.13, cao: (i % 3) * 2 }); phat('trongcon', { to: 0.8, tre: 0.82 }); if (dem % 2) sfx.reo(); return loi(); } };
      };
    },
  },
  'dau-lan': {
    nut: 'Múa lân', hinh: 'lan', moi: 'Hai đứa một con lân, múa khắp làng chào xuân!', ban: 1, hang: (i) => (i ? [i % 2 ? 1.25 : -1.25, -0.4 - i * 0.5] : [0, 1.2]), lui: 1, goc: 0.6, xa: 1.18, nhac: 'dau-lan',
    tao(d, b) {
      const mau = MAUG[b.o.mat] ?? '#e0402f', rau = b.o.rau ?? '#fffdf6', da = d.da(d.anh('lan', (c) => thanhPham('dau-lan', c, b))), loi = lan(['Tùng cheng! Tùng cheng! Lân múa chào xuân!', 'Lân nhảy lên hái lộc kìa!', 'Lân lắc đầu, chớp mắt chúc Tết cả xóm!']);
      return () => {
        const dau = d.nhom(0.52, d.nan((k) => { k.box(mau, 1.5, 1.16, 1.0, 0, -0.66, -0.02); k.ball(mau, 0, 0.5, 0, 0.74, 0.3, 0.52, 2); for (let i = 0; i < 5; i++) k.ball('#2f9e6a', 0, 0.76 - abs(i - 1) * 0.07, 0.3 - i * 0.22, 0.1); for (let i = 0; i < 9; i++) k.bar(rau, [-0.6 + i * 0.15, -0.68, -0.4], [-0.62 + i * 0.155, -0.98, -0.44], 0.05, 0.02); }), d.tam(mat(luoiO(14, -1.06, -1.08, 1.06, 1.12), phang((x, y) => 0.6 - 0.16 * x * x - (y < -0.5 ? 0.1 : 0))), da)), minh = [mau, '#f6c343'].map((m, i) => d.vai(3, 12, d.mau(i ? m : mau), undefined)), A = new Vector3(), Z = new Vector3(), N = new Vector3(), H = new Vector3(); let u = 9;
        dau.rotation.order = 'YXZ';
        return {
          tu(q) { for (const j of [0, 1]) q.ng.tay[j].rotation.set(-1.9, 0, (j ? 1 : -1) * 0.3); const p = d.gan(); if (p) { p.ng.than.rotation.x = 0.5; for (const j of [0, 1]) p.ng.tay[j].rotation.set(-1.5, 0, (j ? 1 : -1) * 0.35); } },
          tick(q) {
            u += d.dt; const r = u < 2.6 ? 1 - muot((u - 2) / 0.6) : 0, di = min(1, q.v / 2), nh = abs(sin(d.t * 7)) * (0.34 * r + 0.05 * di); q.y = nh; const p = d.gan(); if (p) p.y = abs(sin(d.t * 7 - 0.8)) * 0.16 * r;
            d.dat(dau, q, 0, q.ng.cao * 0.94, 0.14); dau.rotation.x = sin(d.t * 7) * (0.22 * r + 0.06 * di) + sin(d.t * 1.3) * 0.05; dau.rotation.y = q.h + sin(d.t * 3.4) * 0.45 * r + sin(d.t * 0.9) * 0.16; dau.rotation.z = sin(d.t * 5) * 0.16 * r;
            A.copy(dau.position); A.y += 0.1; if (p) d.cho(p, 0, p.ng.cao * 0.82, -0.32, Z); else d.cho(q, 0, 0.7, -0.9, Z); H.copy(Z).sub(A); N.set(-H.z, 0, H.x).normalize();
            minh.forEach((v, k) => v.cap((x, y, ra) => { const w = k ? (x - 0.5) * 0.24 : (x - 0.5) * 1.02, e = abs(w) * 2; ra.copy(A).addScaledVector(H, y); ra.y += sin(y * PI) * 0.16 + (k ? 0.015 : 0) - e * e * 0.34 + sin(d.t * 8 - y * 7) * 0.035 * (r + di); ra.addScaledVector(N, w * (1 - y * 0.25)); }));
          },
          kich() { if (u < 1.6) return; u = 0; for (let i = 0; i < 6; i++) { phat('trongcon', { to: 0.7, tre: i * 0.36 }); if (i % 2) phat('chum', { to: 0.35, tre: i * 0.36 }); } d.giay(dau.position, HOI, 22); d.nhun = 1.4; d.ngo(3); return loi(); },
        };
      };
    },
  },
  'qua-con': {
    nem: true, nut: 'Tung còn', hinh: 'con', moi: 'Quay còn lấy đà rồi tung qua vòng tròn trên ngọn tre!', cao: 0.3, xa: 1.1,
    tao(d, b) {
      const da = d.da(d.anh('con', (c) => con(c, b))), cua = (s: number) => mat(luoiO(12, -0.75, -0.75, 0.75, 0.75), (x, y) => [x, -y, s * sqrt(max(0, 0.56 - x * x - y * y))]);
      return () => {
        const g = d.nhom(0.15, d.nan((c) => { c.rope('#c23a24', [[0, 0.7, 0], [0.1, 1.3, 0.1], [0, 1.9, 0]], 0.05); TUA.forEach((m, i) => { const a = (i - 2) * 0.5; for (const e of [-0.08, 0.08]) c.bar(m, [sin(a) * 0.7, -cos(a) * 0.7, e], [sin(a) * 1.2, -cos(a) * 1.55, e * 2], 0.05, 0.03); }); }), d.tam(cua(1), da), d.tam(cua(-1), da)), Y = 3, cot = d.vat((c) => { c.bar(TRE, [0, 0, 0], [0, Y - 0.36, 0], 0.05, 0.034); c.ring('#e5382c', 0.36, 0.04, 0, Y, 0, 0); c.ring('#f6c343', 0.3, 0.016, 0, Y, 0.01, 0); for (let i = 0; i < 5; i++) c.bar(TUA[i], [-0.2 + i * 0.1, Y - 0.36, 0], [-0.24 + i * 0.12, Y - 0.7, 0.02], 0.014); }), day = d.soi('#c23a24', 0.007), B = new Vector3(), Q = new Vector3(), A = new Vector3(); let u = 9, dem = 0, no = false, h0 = PI; cot.visible = false; const ve = veTay(d, g), F = new Vector3();
        return {
          tu: (q) => { q.ng.tay[0].rotation.set(u < 0.25 ? -2.6 : -1.5, 0, -0.35); },
          tick(q) {
            u += d.dt; const len = muot(min(1, u / 0.3)) * (1 - muot((u - 2.6) / 0.5)); cot.visible = len > 0.01; cot.scale.set(1, max(0.01, len), 1); if (u < 0.3) { d.cho(q, 0, 0, 4.4, cot.position); cot.position.y = 0; h0 = q.h; B.copy(cot.position); B.y = Y; A.copy(q.P); }
            if (u > 0.35 && u < 1.15) { vong(A, B, (u - 0.35) / 0.8, 0.9, g.position); g.rotation.z = -u * 9; day.m.visible = false; ve(false); } else if (u >= 1.15 && u < 1.9) { const e = u - 1.15; g.position.copy(B); g.position.y = max(0.1, Y + 0.4 * e - 4.6 * e * e); g.position.add(theoGoc(h0, 0, 0, e * 1.6, F)); ve(false); if (no) { no = false; dem++; sfx.right(); sfx.clap(); d.giay(B, TUA, 30); d.nhun = 0.6; d.chu(dem > 1 ? `Trúng ${dem} lần!` : 'Trúng rồi!'); } } else { const a = d.t * 6.5; d.cho(q, -0.34, 0.95 + cos(a) * 0.4, 0.25 + sin(a) * 0.4, Q); g.position.copy(Q); g.rotation.z = -a; ve(true); day.m.visible = true; day(q.P, g.position); }
          },
          kich() { if (u < 2.8) return; u = 0; no = true; d.khoa = 1.2; if (!phat('vut')) sfx.whoosh(); return 'Còn bay lên này!'; },
        };
      };
    },
  },
  'neu-nho': {
    nut: 'Rung khánh', hinh: 'chuong', moi: 'Rước cây nêu đi khắp làng, khánh kêu leng keng xua quỷ con!', cao: 0.45, xa: 1.1, chung: false,
    tao(d, b) {
      const CN: V3[] = [[0, 0, 0], [0, 1.4, 0], [0.03, 1.95, 0], [0.16, 2.3, 0], [0.4, 2.5, 0], [0.68, 2.5, 0]], da = d.da(d.anh('phuon', (c) => { c.save(); c.beginPath(); c.rect(-0.34, -0.96, 0.68, 1.8); c.fillStyle = giay(c, b.o.phuon ?? 'do'); c.fill(); c.clip(); an(c, b, 'mat'); c.restore(); })), loi = lan(['Leng keng! Leng keng! Khánh reo rồi!', 'Bé: Nhà mình có cây nêu, chẳng sợ gì!', 'Gió xuân về trên ngọn nêu!']);
      return () => {
        const g = d.nhom(0.92, d.nan((c) => { c.rope('#8fae4a', CN, 0.04, 0.016); for (let y = 0.3; y < 1.9; y += 0.32) c.ring('#5f7f34', 0.042, 0.008, 0, y, 0); c.ring(TRE, 0.4, 0.022, 0.02, 1.84, 0); for (const a of [0, PI / 2]) c.bar(TRE, [0.02 - cos(a) * 0.4, 1.84, -sin(a) * 0.4], [0.02 + cos(a) * 0.4, 1.84, sin(a) * 0.4], 0.01); c.soft(() => { for (let i = 0; i < 16; i++) { const q = CN[3 + (i % 3)], a = i * 1.9; c.cone('#6fae4c', 0.045, 0.34, q[0] + cos(a) * 0.12, q[1] - 0.1 + sin(a) * 0.1, sin(a * 2) * 0.12, 4, 0.4 * sin(a), -a); } }); })), treo = (x: number, y: number, z: number, dat: (c: Clay) => void) => { const q = d.nan(dat); g.add(q); q.position.set(x, y, z); return q; };
        const mon = [treo(-0.36, 1.84, 0.06, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.2, 0], 0.008); c.rope('#b5552f', [[-0.13, -0.32, 0], [-0.08, -0.22, 0], [0, -0.19, 0], [0.08, -0.22, 0], [0.13, -0.32, 0]], 0.03); }), treo(0.4, 1.84, 0.06, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.18, 0], 0.008); c.ball('#f0803c', 0, -0.28, 0, 0.14, 0.08, 0.05, 2); c.tri('#f0803c', [0.12, -0.28, 0], [0.24, -0.18, 0], [0.24, -0.38, 0], true); }), treo(0.02, 1.84, 0.4, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.16, 0], 0.008); c.cone('#f2c14a', 0.07, 0.14, 0, -0.3, 0, 12); c.ball('#c9973f', 0, -0.32, 0, 0.025); }), treo(0.02, 1.84, -0.4, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.14, 0], 0.008); c.cyl(TRE, 0.1, 0.07, 0.1, 0, -0.26, 0, 10); c.ball('#4f8a45', 0, -0.16, 0, 0.06); })];
        const ph = new Group(); ph.add(d.tam(mat(luoiO(10, -0.34, -0.96, 0.34, 0.86), (x, y) => [x, -y - 0.96, sin(y * 3.4) * 0.06]), da), d.nan((c) => c.bar(TRE, [-0.36, 0, 0], [0.36, 0, 0], 0.03))); ph.scale.setScalar(0.46); ph.position.set(0.68, 2.44, 0.02); g.add(ph); const Q = new Vector3(); let u = 9, buoc = 0;
        return { tu: (q) => { q.ng.tay[0].rotation.set(-1.15, 0, 0.05); q.ng.tay[1].rotation.set(-0.8, 0, -0.35); }, tick(q) { u += d.dt; const r = max(0, 1 - u / 2.6); g.position.copy(q.P); g.position.y -= 0.62; g.rotation.set(0, q.h + PI, sin(d.t * 1.6) * 0.03 + sin(u * 6) * 0.08 * r); mon.forEach((x, i) => { x.rotation.z = sin(d.t * 2.4 + i) * (0.1 + q.v * 0.06) + sin(u * 11 + i) * 0.5 * r; x.rotation.x = cos(d.t * 1.4 + i) * 0.08; }); ph.rotation.y = sin(d.t * 0.9) * 0.3 + sin(u * 8) * 0.5 * r; ph.rotation.z = 0.05 + min(0.4, q.v * 0.12) + 0.3 * r; if (q.v > 0.5 && floor(q.di / 2.2) !== buoc) { buoc = floor(q.di / 2.2); phat('chum', { to: 0.16, cao: 5 + (buoc % 3) * 2 }); } d.den(q, d.cho(q, 0, 1.5, 0.4, Q), '#ffd98a', 0.5); }, kich() { u = 0; sfx.whoosh(); for (let i = 0; i < 4; i++) phat('chum', { to: 0.4, tre: 0.15 + i * 0.3, cao: 5 + (i % 2) * 3 }); d.nhun = 0.5; return loi(); } };
      };
    },
  },
  'mam-ngu-qua': {
    nut: 'Xoay mâm', hinh: 'qua', moi: 'Đội mâm ngũ quả đi khoe, khéo kẻo rơi mất quả bưởi!', cao: 0.25,
    tao(d, b) {
      const ds = b.nan.length ? b.nan : MAM[b.o.mien ?? 'bac'].net, loi = lan(b.o.mien === 'nam' ? ['Ông: Mãng cầu, dừa, đu đủ, xoài: trong Nam ước cầu vừa đủ xài!', 'Bé: Sung bé tí mà sum suê ông ạ!'] : ['Ông: Nải chuối như bàn tay nâng các quả khác.', 'Bé: Quả bưởi to nhất cháu đặt ở giữa!', 'Ông: Năm quả, năm màu, mong nhà mình đủ đầy.']);
      return () => {
        const g = d.nhom(0.4, d.nan((c) => { mamDoi(c); c.at(0, 0.72, 0, 0, 1, () => ds.forEach((q, i) => { const z = ((i * 5) % 7) * 0.045 - 0.13, a: V3 = [q.a[0], -q.a[1], z], e: V3 = [q.b[0], -q.b[1], z]; c.ball(q.mau, ...a, q.r, q.r, q.r, 2); if (q.a !== q.b && (q.a[0] !== q.b[0] || q.a[1] !== q.b[1])) { c.bar(q.mau, a, e, q.r, q.r, 12); c.ball(q.mau, ...e, q.r, q.r, q.r, 2); } })); })); let quay = 0, goc = 0;
        return { tu: doi, tick(q) { quay *= exp(-d.dt * 0.9); goc += quay * d.dt; d.dat(g, q, 0, q.ng.cao + 0.04 + abs(sin(d.t * 5)) * 0.01 * min(1, q.v), 0, PI + goc + sin(d.t * 0.7) * 0.2); g.rotation.z = sin(d.t * 2.6) * 0.03 * min(1, q.v); }, kich() { quay = 5.65; sfx.right(); d.ngo(2.4); return loi(); } };
      };
    },
  },
};

/** Tâng cầu: bấm đúng lúc cầu gần chân thì cầu lại bay lên. Dùng cho cả cầu giấy và cầu lông gà. */
export function tangCau(d: Kit, g: Group, o: { cao: number; keu: () => void }) {
  let y = 0, v = 0, dang = false, dem = 0, ky = 9, nghi = 0; const Q = new Vector3(), bong_ = d.bong(0.13);
  return {
    tu(c: Cam) { if (ky < 0.34) { const k = sin((ky / 0.34) * PI); c.ng.dui[0].rotation.set(-1.15 * k, 0, 0.25 * k); c.ng.cang[0].rotation.x = 0.9 * k; } c.ng.tay[0].rotation.set(dang ? 0.2 : -1, 0, dang ? -0.55 : -0.1); if (dang) c.ng.tay[1].rotation.set(0.2, 0, 0.55); },
    tick(c: Cam) {
      ky += d.dt; nghi -= d.dt; if (dang) { v -= 5.4 * d.dt; y += v * d.dt; if (y < o.cao) { y = o.cao; dang = false; nghi = 0.5; if (dem) d.chu(dem > 1 ? `Bé tâng được ${dem} quả!` : 'Rơi rồi!'); dem = 0; sfx.step(); } d.cho(c, -0.16, y, 0.44, Q); } else if (nghi > 0) d.cho(c, -0.16, o.cao, 0.44, Q); else { Q.copy(c.P); Q.y += 0.12; }
      g.position.lerp(Q, 1 - exp(-d.dt * (dang ? 40 : 14))); g.rotation.y += d.dt * (dang ? 5 : 0.4); g.rotation.x = v && dang ? sin(y * 5) * 0.12 : 0; bong_(g.position);
    },
    kich(): string | void { if (dang && y > 0.95) return 'Đợi cầu rơi xuống gần chân nhé!'; if (!dang) y = max(o.cao, 0.3); dang = true; dem++; v = 3.45; ky = 0; o.keu(); return dem === 1 ? 'Tâng nữa đi, đừng để cầu rơi!' : `${dem} quả rồi!`; },
  };
}
