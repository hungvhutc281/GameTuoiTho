// Hai mươi chín trò dân gian mang ra đường làng: bé cầm đúng đồ chơi của trò, bấm nút là chơi một miếng, có bạn thì chơi cùng.
import { Vector3 } from 'three';
import { saoDieu } from '../am/sao-dieu.ts';
import { not, phat, sfx } from '../audio.ts';
import { mat, o as luoiO } from '../crafts/choi.ts';
import { DUNG_DANG, KEO_CUA, KIM_THANG, hatChu } from '../engine/dong-dao.ts';
import { vatThat } from '../games/duong-lang/vat-that-3d.ts';
import { uon } from '../games/duong-lang/vat-lieu.ts';
import { dieuCua } from '../games/canh-dieu.ts';
import { Dieu3D, NUT } from '../nguoi/dieu-3d.ts';
import { doiMu } from '../nguoi/mu.ts';
import type { Clay } from '../stories/clay.ts';
import { ThuSong } from '../thu/song.ts';
import { TRE, bung, coBay, lan, muot, quayDat, vong, type Cam, type Kit, type Loai } from './do-cam.ts';
import { tangCau } from './mon-dao.ts';

const { PI, sin, cos, abs, max, min, floor, exp, random } = Math, TAU = PI * 2;
const HOI = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'], GO = '#a9713a';
/** Quân đi theo cờ: bên trái đi sau, bên phải đi trước một chút để không che mất bé. */
const HANG_QUAN: [number, number][] = [[-0.95, 0.35], [0.98, -1.05], [-1.7, 1.1], [1.75, -1.95], [-0.8, -1.35]];
const dat2 = (c: Cam, x: number, z: number) => { c.ng.tay[0].rotation.set(x, 0, -z); c.ng.tay[1].rotation.set(x, 0, z); };
/** Hát từng chữ theo nhịp bước, mỗi câu hiện lên một lần. */
function hat(d: Kit, LOI: readonly string[], dan: 'tranh' | 'sao' | 'trung' = 'tranh', nhip = 0.36) {
  let cau = 0, chu = 0, t = 0.6; const o = {
    /** Hát to hơn trong mấy giây tới. */ to: 0, dong: LOI[0], moi: false, xong: false,
    tick(dang: boolean) { o.moi = o.xong = false; o.to = max(0, o.to - d.dt); if (!dang && !o.to) return; t -= d.dt; if (t > 0) return; const ds = LOI[cau].replace(/[,.!?]/g, '').split(' '); if (chu === 0) { o.dong = LOI[cau]; d.noi(d.be, LOI[cau]); } hatChu(ds[chu], dan, { to: o.to ? 0.55 : 0.38 }); if (chu % 2 === 0) sfx.drum(o.to ? 0.3 : 0.16); o.moi = true; t += nhip; if (++chu >= ds.length) { chu = 0; o.xong = true; cau = (cau + 1) % LOI.length; t += nhip * (cau ? 0.7 : 3); } },
    lai() { cau = 0; chu = 0; t = 0; },
  }; return o;
}
/** Gậy tre cầm một tay, trả về hướng ngọn gậy. */
function gay(d: Kit, mau: string, r: number, dai: number, lui = 0.12) { const s = d.soi(mau, r), A = new Vector3(), H = new Vector3(), ngon = new Vector3(); return { s, ngon, tick(c: Cam, x: number, y: number, z: number) { d.huong(c, x, y, z, H).normalize(); ngon.copy(c.P).addScaledVector(H, dai); s(A.copy(c.P).addScaledVector(H, -lui), ngon); } }; }
/** Hình phấn vẽ trên mặt đường. */
function phan(d: Kit, k: string, ve: (c: CanvasRenderingContext2D) => void, w: number, h: number) { const g = d.nhom(1); g.add(Object.assign(d.tam(o4(w, h), d.da(d.anh(k, (c) => { c.lineWidth = 0.035; c.strokeStyle = c.fillStyle = '#fffdf6'; ve(c); }), true), false))); g.visible = false; return g; }
/** Tấm nằm sát đất, rộng `w`, dài `h`, khớp với tranh trong hệ tọa độ tâm. */
const o4 = (w: number, h: number) => { const g = mat(luoiO(8, -1, -1, 1, 1), (x, y) => [x, 0, y]); g.scale(w / 2, 1, h / 2); return g; };

const buiCay = (c: Clay, rom: boolean) => { if (rom) { c.cone('#dcb45a', 0.62, 0.95, 0, 0.02, 0, 12); c.cyl('#c99b42', 0.62, 0.7, 0.5, 0, 0, 0, 14); for (let i = 0; i < 12; i++) c.bar('#efd287', [cos(i) * 0.6, 0.1 + (i % 4) * 0.1, sin(i) * 0.6], [cos(i) * 0.74, 0.3 + (i % 3) * 0.12, sin(i) * 0.74], 0.012); } else for (let i = 0; i < 9; i++) c.ball(['#4f8a45', '#5fa04c', '#3f7a3c'][i % 3], cos(i * 2.4) * 0.36, 0.26 + (i % 3) * 0.2, sin(i * 2.4) * 0.34, 0.32); };

/** Trốn tìm: bé úp mặt đếm, các bạn chui sau bụi, đếm xong thì ùa ra. */
const tronTim = (rom: boolean): Loai => ({
  nut: 'Đếm đi', hinh: 'tim', moi: 'Úp mặt đếm tới năm, các bạn trốn thật nhanh nhé!', ban: 2, hang: (i) => [i % 2 ? 1.5 : -1.5, -1.9 - (i >> 1) * 1.3], lui: 0,
  tao(d) {
    const DEM = ['Một!', 'Hai!', 'Ba!', 'Bốn!', 'Năm! Mở mắt nào!'];
    return () => {
      const cay = Array.from({ length: 5 }, () => { const g = d.vat((c) => buiCay(c, rom)); g.visible = false; return g; }); let u = 99, dem = -1, oa = false;
      return {
        tu(c) { if (u < 5) { dat2(c, -2.05, -0.42); c.ng.than.rotation.x = 0.28; c.ng.dau.rotation.x = 0.3; } for (const p of d.doan) if (u > 0.7 && u < 6) p.ng.dung(d.dt, d.t, 'chum'); else if (u >= 6 && u < 8) p.ng.dung(d.dt, d.t, 'reo'); },
        tick() {
          u += d.dt; if (u < 5) { d.khoa = 0.2; const i = floor(u); if (i !== dem) { dem = i; d.chu(DEM[i], '#ffd23f'); not('trung', [65, 69, 72, 77, 81][i], { to: 0.5 }); } } if (u >= 6 && !oa) { oa = true; const p = d.gan(); d.noi(p ?? d.be, rom ? 'Ú òa! Tớ ở đống rơm này!' : 'Ú òa! Tớ ở đây cơ mà!'); sfx.reo(); d.nhun = 0.6; for (const q of d.doan) d.giay(new Vector3(q.x, 1, q.z), rom ? ['#efd287', '#dcb45a'] : ['#5fa04c', '#a9c95b'], 14); }
          cay.forEach((g, i) => { const p = d.doan[i], k = p ? muot((u - 0.5) / 0.35) * (1 - muot((u - 7.4) / 0.5)) : 0; g.visible = k > 0.01; if (!p || !g.visible) return; g.position.set(p.x, 0, p.z + 0.42); g.scale.set(1, max(0.01, k * (u < 6 ? 1 + sin(d.t * 17) * 0.02 : 1)), 1); });
        },
        kich() { if (u < 8) return; u = 0; dem = -1; oa = false; return 'Năm, mười, mười lăm, hai mươi...'; },
      };
    };
  },
});

export const TRO_DAO: Record<string, Loai> = {
  'tat-lon': {
    nut: 'Ném dép', hinh: 'dep', moi: 'Dép trên tay, lon Coca trên đường, ném trúng cho lon đổ kềnh!', vat: ['coca', 'dep'], goc: 0.4,
    tao(d) {
      const loi = lan(['Trúng rồi! Lon đổ kềnh!', 'Keng! Lon bay xa ghê!', 'Ném trúng phóc, giỏi quá!']);
      return () => {
        const lon = d.nhom(1, vatThat('coca', 2.4)), dep = d.nhom(1, vatThat('dep', 1.15)), A = new Vector3(), B = new Vector3(), S = new Vector3(), V = new Vector3(); let u = 9, trung = false;
        return {
          tu: (c) => { const k = u < 0.75 ? muot((u - 0.35) / 0.3) : u < 1 ? 1 - muot((u - 0.75) / 0.16) * 1.4 : 0; c.ng.tay[0].rotation.set(-0.75 - k * 2.1, 0, -0.1); if (u > 0.5 && u < 1) c.ng.than.rotation.y = -0.4 * k; c.ng.tay[1].rotation.set(-1.05, 0, -0.05); },
          tick(c) {
            u += d.dt; d.cho(c, 0, 0, 3.4, B); if (u < 0.3) { vong(A.copy(c.T), S.copy(B), u / 0.3, 0.3, lon.position); lon.rotation.set(u * 21, 0, 0); } else if (u < 1.02) { if (u < 0.36) S.copy(B); lon.position.copy(S); lon.rotation.set(0, 0.6, 0); } else if (u < 2.6) { if (!trung) { trung = true; V.set((random() - 0.5) * 2.4, 3.2, -2.6); lon.position.copy(S); if (!phat('lon', { to: 1 })) sfx.keng(1); d.bui(S, '#d9b98a', 12, 1.2); d.K.rung(0.12); d.chu('Keng!', '#ffd23f'); setTimeout(() => sfx.clap(), 260); } V.y -= 9 * d.dt; lon.position.addScaledVector(V, d.dt); if (lon.position.y < 0.09) { lon.position.y = 0.09; if (V.y < -1) phat('lonnho', { to: 0.4 }); V.y *= -0.42; V.x *= 0.7; V.z *= 0.7; } lon.rotation.x -= d.dt * 13 * min(1, abs(V.z)); lon.rotation.z = min(1.4, (u - 1) * 6); } else { lon.position.copy(c.T); lon.position.y -= 0.1; lon.rotation.set(0, c.h, 0); lon.scale.setScalar(min(1, (u - 2.6) * 5)); }
            if (u < 0.75 || u >= 2.6) { dep.position.copy(c.P); dep.position.y -= 0.03; dep.rotation.set(0.4, c.h, 0.9); dep.scale.setScalar(u > 2.6 ? min(1, (u - 2.6) * 5) : 1); } else if (u < 1.02) { vong(A.copy(c.P), S, (u - 0.75) / 0.27, 0.24, dep.position); dep.position.y += 0.1; dep.rotation.y += d.dt * 24; } else { dep.position.lerp(A.set(S.x + 0.5, 0.02, S.z - 0.5), 1 - exp(-d.dt * 9)); dep.rotation.set(0, 1.1, 0); }
          },
          kich() { if (u < 2.9) return; u = 0; trung = false; d.khoa = 1.3; sfx.whoosh(); return loi(); },
        };
      };
    },
  },
  'nhay-day': {
    nut: 'Nhảy dây', hinh: 'day', moi: 'Quay dây đều tay, nhún theo nhịp, cả làng đếm cùng bé!', goc: 0.45,
    tao(d) {
      return () => {
        const day = d.day('#e5382c', 0.013, 14), can_ = [0, 1].map(() => d.soi(GO, 0.022)), A = new Vector3(), B = new Vector3(), M = new Vector3(); let a = PI, con = 0, dem = 0, vua = false;
        return {
          tu(c) { const q = con > 0 ? 1 : 0.4; dat2(c, -0.62 - sin(a) * 0.16 * q, 0.62); if (con > 0 && c.y > 0.04) for (const i of [0, 1]) { c.ng.dui[i].rotation.x = -0.45; c.ng.cang[i].rotation.x = 0.85; } },
          tick(c) {
            const nhanh = con > 0 ? 8.4 : c.v > 0.4 ? 4.4 + c.v : 0; if (nhanh) { const t = a; a += nhanh * d.dt; const v = (((a % TAU) + TAU) % TAU); vua = floor(t / TAU) !== floor(a / TAU); c.y = max(0, sin(v / 2 + PI / 2) ** 2 - 0.35) * (con > 0 ? 0.42 : 0.16); if (vua) { phat('vut', { to: con > 0 ? 0.35 : 0.14, cao: 4 }); if (con > 0) { con--; dem++; not('trung', [65, 69, 72, 77, 81][dem % 5], { to: 0.45 }); sfx.step(); d.chu(`${dem}`, '#ffd23f'); if (!con) { sfx.clap(); d.nhun = 0.4; } } } } else { a += (PI * (2 * floor(a / TAU) + 1) - a) * min(1, d.dt * 5); c.y *= 1 - min(1, d.dt * 10); }
            // Dây quay quanh hai tay: góc 0 là sát đất dưới chân, PI là trên đầu
            A.copy(c.P); B.copy(c.T); const R = nhanh ? 1 : 0.7, g = nhanh ? a : 0.35; day.dat((u, r) => { r.lerpVectors(A, B, u); const e = sin(u * PI) ** 0.75; d.huong(c, (u - 0.5) * 0.7 * e, 0, 0, M); r.add(M); r.y += -cos(g) * e * (cos(g) > 0 ? max(0.1, min(r.y, 0.78) - 0.03) : 0.98) * R; d.huong(c, 0, 0, -sin(g) * 0.78 * e * R, M); r.add(M); r.y = max(0.025, r.y); }); for (const i of [0, 1]) { const p = i ? B : A; d.huong(c, i ? -0.13 : 0.13, 0, 0, M); can_[i](M.add(p), p); }
          },
          kich() { if (con > 0) return; con = 8; dem = 0; d.khoa = 6; a = PI * 0.2; return 'Một, hai, ba, nhảy nào!'; },
        };
      };
    },
  },
  'dap-nieu': {
    nut: 'Đập niêu', hinh: 'nieu', moi: 'Vác gậy đi tìm niêu, đập trúng là kẹo rơi như mưa!', vat: ['nieu'], cao: 0.2,
    tao(d) {
      const loi = lan(['Bịt mắt mà vẫn trúng phóc!', 'Choang! Kẹo rơi đầy đường!', 'Cả làng ra nhặt kẹo này!']);
      return (c0) => {
        const g = gay(d, TRE, 0.028, 0.95, 0.18), gian = d.vat((c) => { for (const x of [-1.15, 1.15]) { c.bar(TRE, [x, 0, 0], [x, 2.2, 0], 0.05, 0.04); c.bar(TRE, [x, 0, 0.5], [x, 1.2, 0], 0.03); } c.bar(TRE, [-1.35, 2.15, 0], [1.35, 2.15, 0], 0.04); for (let i = 0; i < 9; i++) c.tri(HOI[i % 5], [-1.1 + i * 0.27, 2.12, 0.02], [-0.92 + i * 0.27, 2.12, 0.02], [-1.01 + i * 0.27, 1.92, 0.02], true); }), nieu = d.nhom(1, vatThat('nieu', 1.9)), day = d.soi('#c9a25a', 0.01), khan = c0.ng.that ? doiMu(c0.ng.that, 'bitmat') : null, B = new Vector3(), T = new Vector3(); let u = 9, no = false; gian.visible = nieu.visible = false; if (khan) khan.visible = false;
        return {
          tu(c) { const k = u < 1.1 ? muot((u - 0.7) / 0.3) : u < 1.35 ? 1 - muot((u - 1.1) / 0.13) : 0; c.ng.tay[0].rotation.set(-0.5 - k * 2.2, 0, 0.15); if (u < 1.8) c.ng.tay[1].rotation.set(-0.6 - k * 2.0, 0, -0.35); },
          tick(c) {
            u += d.dt; if (khan) khan.visible = u > 0.2 && u < 2; const len = muot(u / 0.35) * (1 - muot((u - 3.4) / 0.4)); gian.visible = day.m.visible = len > 0.01 && u < 9; if (u < 0.05) d.cho(c, 0, 0, 1.25, B); gian.position.copy(B); gian.rotation.y = c.h; gian.scale.y = max(0.01, len); nieu.visible = len > 0.1 && u < 1.2; nieu.position.set(B.x, 1.32 * len, B.z); nieu.rotation.z = sin(d.t * 2) * 0.06; T.copy(nieu.position); T.y += 0.28; if (u < 1.2) day(T, new Vector3(B.x, 2.15 * len, B.z)); else day.m.visible = false;
            if (u > 1.2 && no) { no = false; T.y -= 0.14; if (!phat('vo')) sfx.smash(); d.K.rung(0.3); d.bui(T, '#b5552f', 26, 1.7); d.giay(T, HOI, 60, 1.3); d.giay(T, ['#b5552f', '#8a4a2a'], 18, 1.4); d.nhun = 1; setTimeout(() => sfx.reo(), 260); d.chu('CHOANG!', '#ffd23f'); }
            const k = u < 1.1 ? muot((u - 0.7) / 0.3) : u < 1.5 ? 1 - muot((u - 1.1) / 0.13) : 0; g.tick(c, 0.1 * k, u < 1.8 && u > 0.6 ? 0.25 + k : 1, u < 1.8 && u > 0.6 ? 1 - k * 1.3 : -0.35);
          },
          kich() { if (u < 3.8) return; u = 0; no = true; d.khoa = 1.8; sfx.pickup(); return loi(); },
        };
      };
    },
  },
  'ban-bi': {
    nut: 'Búng bi', hinh: 'bi', moi: 'Nắm viên bi thủy tinh, búng một phát cho tan vòng bi!', goc: 0.45,
    tao(d) {
      const MAU = ['#3fa0e0', '#e5483a', '#4fb35a', '#f2b52c', '#9a5fd0', '#2fb5a5'], loi = lan(['Cạch! Tan cả vòng bi!', 'Bi cái chạy thẳng băng!', 'Ăn được mấy viên rồi này!']), vien = (m: string) => d.vat((c) => { c.ball(m, 0, 0, 0, 0.075, 0.075, 0.075, 3); c.soft(() => { c.rope('#fffdf6', [[-0.05, -0.04, 0.045], [0, 0.02, 0.068], [0.05, 0.05, 0.035]], 0.013); c.ball('#ffffff', -0.026, 0.05, 0.05, 0.014); }); });
      return () => {
        const cai = vien(MAU[0]), ds = MAU.slice(1).map((m, i) => ({ g: vien(m), a: (i / 5) * TAU, x: 0, z: 0, vx: 0, vz: 0 })), vg = phan(d, 'vongbi', (c) => { c.beginPath(); c.arc(0, 0, 0.86, 0, TAU); c.stroke(); }, 1.1, 1.1), B = new Vector3(), A = new Vector3(); let u = 9, no = false; for (const q of ds) q.g.visible = false;
        return {
          tu(c) { if (u > 0.2 && u < 1.6) { c.ng.dung(d.dt, d.t, 'chum'); c.ng.tay[0].rotation.set(-1, 0, 0.1); } else c.ng.tay[0].rotation.set(-1, 0, -0.1); },
          tick(c) {
            u += d.dt; if (u < 0.05) { d.cho(c, 0, 0, 2.6, B); for (const q of ds) { q.x = B.x + cos(q.a) * 0.19; q.z = B.z + sin(q.a) * 0.19; q.vx = q.vz = 0; } vg.position.copy(B).setY(0.03); } const con = u < 4.2; vg.visible = con; for (const q of ds) { q.g.visible = con; q.g.scale.setScalar(min(1, u * 5) * (1 - muot((u - 3.8) / 0.4) || 0.001)); }
            if (u < 0.9) { cai.position.copy(c.P); cai.position.y += 0.07; if (u > 0.05) A.copy(cai.position); } else if (u < 1.35) { const k = (u - 0.9) / 0.45; vong(A, B, k, 0.02, cai.position); cai.position.y = max(0.075, A.y * (1 - k * 3)); cai.rotation.x -= d.dt * 30; } else if (u < 3.4) { if (no) { no = false; if (!phat('bi')) sfx.clack(1); phat('bi', { to: 0.6, tre: 0.08, cao: 2 }); for (const q of ds) { const v = 2.4 + random() * 2; q.vx = cos(q.a) * v + (random() - 0.5); q.vz = sin(q.a) * v - 1.6; } d.bui(B, '#d9b98a', 10); d.chu('Cạch!', '#ffd23f'); sfx.clap(); } cai.position.set(B.x, 0.075, B.z - min(0.5, (u - 1.35) * 1.2)); } else { cai.position.copy(c.P); cai.position.y += 0.07; }
            for (const q of ds) { q.x += q.vx * d.dt; q.z += q.vz * d.dt; const m = exp(-d.dt * 2.2); q.vx *= m; q.vz *= m; q.g.position.set(q.x, 0.075, q.z); q.g.rotation.x += q.vz * d.dt * 12; q.g.rotation.z -= q.vx * d.dt * 12; }
          },
          kich() { if (u < 4.3) return; u = 0; no = true; d.khoa = 1.9; return loi(); },
        };
      };
    },
  },
  'tha-dieu': {
    nut: 'Nhả dây', hinh: 'dieu', moi: 'Chạy lên cho diều no gió, càng lên cao tiếng sáo càng ngân!', dieu: true, tuHat: true, cao: 0.6, xa: 1.18, goc: 0.12, sau: true, vat: ['cuon'],
    tao(d) {
      const loi = lan(['Diều lên cao, sáo ngân vang cả đồng!', 'Nhả thêm dây, diều lên nữa nào!', 'Nghe kìa, tiếng sáo vi vu!']);
      return (c) => {
        const mau = dieuCua(0), D = new Dieu3D(d.yeu, mau), day = d.day('#fffdf6', 0.006, 12), g = d.nhom(0.95, D.root), sao = saoDieu(() => {}), cuon = d.nhom(1, vatThat('cuon', 1.4)), A = new Vector3(), Z = new Vector3(), Q = new Vector3(c.x, 1.7, c.z - 2); let cao = 0.2, them = 0, gio = 0.5; sao.tai(mau.so, true); sao.vao(); d.khiDon.push(() => { sao.tat(); D.don(); });
        return {
          tu: (q) => { q.ng.tay[0].rotation.set(-1.75 + sin(d.t * 2) * 0.1, 0, -0.1); q.ng.tay[1].rotation.set(-1, 0, -0.25); },
          tick(q) {
            them = max(0, them - d.dt * 0.12); gio += ((q.v > 1.4 ? 1 : 0.55) - gio) * d.dt; const to = min(1, (q.v > 1.4 ? 0.62 : q.v > 0.2 ? 0.45 : 0.3) + them); cao += (to - cao) * d.dt * (to > cao ? 0.5 : 0.25); A.set(q.x * 0.5 - 0.5 + sin(d.t * 0.5) * 0.7, 2.2 + cao * 3 + sin(d.t * 0.9) * 0.15, q.z - 4.2 - cao * 3.6); Q.lerp(A, 1 - exp(-d.dt * 2.6)); D.dat(d.t, gio); g.position.copy(Q); g.rotation.set(0.12 - cao * 0.1, sin(d.t * 0.8) * 0.14, -(A.x - Q.x) * 0.25 + sin(d.t * 0.63) * 0.1); g.updateMatrixWorld();
            Z.set(...NUT).applyMatrix4(D.root.matrixWorld); day.dat((v, r) => { r.lerpVectors(q.P, Z, v); r.y -= sin(v * PI) * (0.5 - gio * 0.34); }); cuon.position.copy(q.T); cuon.rotation.set(0, d.t * (them > 0 ? 9 : 0), PI / 2); sao.chinh(0.25 + cao * 0.75, gio, Q.x / 4);
          },
          kich() { them = min(0.6, them + 0.4); phat('vut', { to: 0.4, cao: -5 }); return loi(); },
        };
      };
    },
  },
  'rong-ran': {
    nut: 'Lên mây', hinh: 'rong', moi: 'Nối đuôi nhau làm rồng rắn, uốn lượn khắp đường làng!', ban: 3, duoi: 0.78, goc: 0.55, xa: 1.1, tuHat: false,
    tao(d) {
      const LOI = ['Rồng rắn lên mây', 'Có cây lúc lắc', 'Hỏi thăm thầy thuốc', 'Có nhà hay không?'];
      return () => {
        const h = hat(d, LOI, 'tranh', 0.34), s = d.soi(TRE, 0.02), dau = d.nhom(0.3, d.nan((c) => { c.ball('#2f9e6a', 0, 0, 0, 0.62, 0.52, 0.72, 3); c.ball('#f2c14a', 0, -0.16, 0.62, 0.42, 0.26, 0.4, 2); c.ball('#c23a24', 0, -0.36, 0.56, 0.32, 0.1, 0.34, 2); for (const x of [-1, 1]) { c.ball('#fffdf6', x * 0.3, 0.3, 0.42, 0.2); c.ball('#241c26', x * 0.32, 0.32, 0.58, 0.09); c.rope('#e0a02c', [[x * 0.25, 0.44, 0], [x * 0.42, 0.9, -0.1], [x * 0.7, 1.05, -0.3]], 0.07, 0.03); c.rope('#e5382c', [[x * 0.3, -0.14, 0.86], [x * 0.7, -0.1, 1.05], [x * 0.95, 0.1, 0.9]], 0.03, 0.012); } for (let i = 0; i < 5; i++) c.cone('#e5382c', 0.14, 0.42, 0, 0.42 - i * 0.05, -0.1 - i * 0.16, 5, -0.6); })), than = ['#2f9e6a', '#f2c14a'].map((m) => d.vai(2, d.yeu ? 14 : 26, d.mau(m))), P = new Vector3(), Q = new Vector3(), N = new Vector3(), A = new Vector3();
        const cot = (i: number, ra: Vector3) => { const p = i <= 0 ? d.be : d.doan[min(d.doan.length, i) - 1] ?? d.be; return ra.set(p.x, p.ng.cao + 0.24 + p.y, p.z); };
        return {
          tu(c) { c.ng.tay[0].rotation.set(-2.2, 0, 0.1); for (const p of d.doan) { p.ng.tay[0].rotation.set(-1.5, 0, 0.1); p.ng.tay[1].rotation.set(-1.5, 0, -0.1); } },
          tick(c) {
            h.tick(c.v > 0.3); d.cho(c, -0.12, c.ng.cao + 0.42 + sin(d.t * 5) * 0.05, 0.3, P); s(A.copy(c.P), P); dau.position.copy(P); dau.rotation.set(sin(d.t * 3) * 0.12, c.h + sin(d.t * 2.4) * 0.3, sin(d.t * 2) * 0.1); const n = max(1, d.doan.length); than.forEach((v, k) => v.cap((x, y, ra) => { const f = y * n * 1.08, i = min(n - 1, floor(f)), e = f - i; cot(i, A); cot(i + 1, Q); if (i === 0 && e < 0.3) A.lerp(P, 1 - e / 0.3); N.subVectors(Q, A); ra.copy(A).addScaledVector(N, e); N.set(-N.z, 0, N.x).normalize(); const rong = (k ? 0.1 : 0.26) * (1 - y * 0.75); ra.addScaledVector(N, (x - 0.5) * 2 * rong + sin(d.t * 5 - y * 9) * 0.12 * y); ra.y += sin(d.t * 6 - y * 11) * 0.09 - abs(x - 0.5) * 0.12 + (k ? 0.012 : 0); }));
          },
          kich() { h.lai(); h.to = 6.5; d.nhun = 1; d.giay(P, ['#2f9e6a', '#f2c14a', '#e5382c'], 24); sfx.reo(); return 'Rồng rắn lên mây!'; },
        };
      };
    },
  },
  'danh-quay': {
    nut: 'Bổ quay', hinh: 'quay', moi: 'Quấn dây thật chặt, bổ một phát cho quay tít!', vat: ['quay'],
    tao(d) {
      const loi = lan(['Quay tít thò lò!', 'Quay của bé quay lâu nhất xóm!', 'Nghe tiếng quay kêu vo vo kìa!']);
      return () => { const g = d.nhom(1, vatThat('quay', 3.4)), q = quayDat(d, g, { cao: 0.0, keu: () => { if (!phat('quay')) sfx.whoosh(); phat('got', { to: 0.5 }); }, nghieng: 0.42 }), day = d.day('#d9c193', 0.008, 6), H = new Vector3(); return { tu: (c) => { q.tu(c); }, tick(c) { q.tick(c); day.dat((u, r) => { d.huong(c, -0.1 * u, 0, -0.1 * u + sin(d.t * 3 - u * 4) * 0.05 * u, H); r.copy(c.P).add(H); r.y -= u * 0.42; }); }, kich(c) { if (q.tha(c)) { d.khoa = 0.5; return loi(); } } }; };
    },
  },
  'co-lau': {
    nut: 'Phất cờ', hinh: 'colau', moi: 'Phất cờ lau dẫn quân đi khắp làng như cậu bé Đinh Bộ Lĩnh!', chung: true, ban: 2, hang: (i) => HANG_QUAN[i % 5], lui: 0, xa: 1.12,
    tao(d) {
      const ve = (c: Clay) => { for (let i = 0; i < 3; i++) { const a = i * 2.1; c.rope('#c9b06a', [[0, 0, 0], [cos(a) * 0.03, 0.5, sin(a) * 0.03], [cos(a) * 0.12, 0.95, sin(a) * 0.12]], 0.013, 0.008); c.soft(() => { for (let j = 0; j < 9; j++) { const y = 0.82 + j * 0.06, r = 0.075 * (1 - j / 11); c.ball(j % 2 ? '#fbf6e6' : '#ece0c0', cos(a) * (0.08 + j * 0.018) + sin(j * 2) * 0.02, y, sin(a) * (0.08 + j * 0.018), r, 0.07, r, 1); } }); } for (let i = 0; i < 3; i++) c.rope('#8fae4a', [[0, 0.1 + i * 0.1, 0], [cos(i * 2) * 0.14, 0.4 + i * 0.08, sin(i * 2) * 0.14], [cos(i * 2) * 0.32, 0.36, sin(i * 2) * 0.32]], 0.014, 0.004); }, loi = lan(['Quân ta tiến lên!', 'Cờ lau phấp phới, xung phong!', 'Theo ta, các bạn ơi!']);
      return (c) => { const g = d.nhom(c.chinh ? 1 : 0.85, d.nan(ve)); let u = 9; return { tu: (q) => { const k = u < 2.4 ? 1 - muot((u - 1.8) / 0.6) : 0; q.ng.tay[0].rotation.set(-1.2 - k * 1.5, 0, -0.08); }, tick(q) { u += d.dt; const k = max(0, 1 - u / 2.4); g.position.copy(q.P); g.rotation.set(-0.14, q.h, sin(d.t * 2 + q.so) * 0.06 + sin(u * 7) * 0.5 * k); if (q.chinh && random() < d.dt * (1 + k * 20)) d.K.det.them(g.position.x, g.position.y + 1, g.position.z, (random() - 0.5) * 0.6, 0.2, 0.5, 0.035, '#fbf6e6', 2.4, 0.3); }, kich(q) { u = 0; if (!q.chinh) return; for (const [t, v] of [[0, 0.8], [0.3, 0.5], [0.45, 0.5], [0.6, 0.9]]) phat('trong', { to: v, tre: t }); d.nhun = 1.2; d.nhanh = 1.6; setTimeout(() => sfx.reo(), 500); return loi(); } }; };
    },
  },
  'bach-dang': {
    nut: 'Thúc quân', hinh: 'co', moi: 'Giương cờ lệnh, trống trận nổi lên, tiến ra Bạch Đằng!', ban: 2, hang: (i) => HANG_QUAN[i % 5], lui: 0, cao: 0.4, xa: 1.18,
    tao(d) {
      const da = d.da(d.anh('colenh', (c) => { c.fillStyle = '#c8281e'; c.fillRect(-1.05, -1.05, 2.1, 2.1); c.strokeStyle = '#f2c14a'; c.lineWidth = 0.12; c.strokeRect(-0.92, -0.9, 1.84, 1.8); c.beginPath(); c.arc(0, 0, 0.42, 0, TAU); c.stroke(); c.lineWidth = 0.07; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = -0.3; x <= 0.3; x += 0.03) c.lineTo(x, -0.14 + i * 0.14 + sin(x * 16) * 0.05); c.stroke(); } })), loi = lan(['Tiến lên! Sông nước là của ta!', 'Nước triều đang rút, đánh!', 'Quân reo dậy sóng Bạch Đằng!']);
      return () => {
        const g = gay(d, GO, 0.02, 1.35, 0.4), co = coBay(d, da, { dai: 0.95, cao: 0.66 }), muc = d.nan((c) => { c.cone('#f2c14a', 0.05, 0.2, 0, 0, 0, 8); c.ball('#c8281e', 0, -0.02, 0, 0.06); }), T = new Vector3(); d.them(muc); let u = 9, nhip = 0, dem = 0;
        return { tu: (c) => { const k = u < 2.2 ? 1 - muot((u - 1.6) / 0.6) : 0; c.ng.tay[0].rotation.set(-1.15 - k * 1.3, 0, -0.05); if (k) for (const p of d.doan) p.ng.tay[0].rotation.set(-2.7 + sin(d.t * 9) * 0.3, 0, -0.2); }, tick(c) { u += d.dt; const k = max(0, 1 - u / 2.2); g.tick(c, -0.1 + sin(u * 5) * 0.4 * k, 1, 0.12); T.copy(g.ngon); T.y -= 0.03; muc.position.copy(g.ngon); co.tick(c, T, k); nhip -= d.dt; if (c.v > 0.4 && nhip < 0) { nhip = 0.62; dem++; phat('trong', { to: dem % 4 ? 0.22 : 0.4 }); } }, kich() { u = 0; for (const [t, v] of [[0, 1], [0.24, 0.6], [0.48, 1], [0.6, 0.7], [0.72, 1]]) phat('trong', { to: v, tre: t }); phat('cong', { to: 0.5, tre: 0.9 }); d.nhanh = 2; d.nhun = 1.2; setTimeout(() => sfx.reo(), 700); return loi(); } };
      };
    },
  },
  'o-an-quan': {
    nut: 'Rải quân', hinh: 'soi', moi: 'Nắm một vốc sỏi, vẽ ô ngay trên đường, rải quân nào!', goc: 0.35, cao: 0.6,
    tao(d) {
      const loi = lan(['Rải từng viên, mỗi ô một quân!', 'Ăn quan to rồi!', 'Hết quan tàn dân, thu quân kéo về!']), SOI = ['#8d8a86', '#c9b49a', '#6f7a80', '#b5a48e', '#e2ddd2'];
      return () => {
        const ban = phan(d, 'oanquan', (c) => { c.lineWidth = 0.03; c.strokeRect(-0.62, -0.62, 1.24, 1.24); c.beginPath(); c.moveTo(-0.62, 0); c.lineTo(0.62, 0); for (let i = 1; i < 5; i++) { c.moveTo(-0.62 + i * 0.248, -0.62); c.lineTo(-0.62 + i * 0.248, 0.62); } c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.62, 0, 0.34, 0.62, 0, s > 0 ? -PI / 2 : PI / 2, s > 0 ? PI / 2 : (PI * 3) / 2); c.stroke(); } }, 2.6, 1.5), soi = Array.from({ length: 15 }, (_, i) => { const g = d.vat((c) => c.ball(SOI[i % 5], 0, 0, 0, i > 12 ? 0.075 : 0.042, i > 12 ? 0.055 : 0.032, i > 12 ? 0.07 : 0.04, 1)); return { g, i }; }), O = new Vector3(), B = new Vector3(), A = new Vector3(); let u = 99, dem = -1;
        // năm viên trong tay, mười viên nằm sẵn trong ô, hai viên to là quan
        return {
          tu(c) { const k = u < 4 ? 1 : 0; c.ng.tay[0].rotation.set(k ? -0.9 - abs(sin(u * PI * 2.2)) * 0.35 : -1, 0, k ? 0.1 : -0.1); if (u > 0.3 && u < 4) { c.ng.dung(d.dt, d.t, 'chum'); c.ng.tay[0].rotation.x = -0.9 - abs(sin(u * 6)) * 0.4; } },
          tick(c) {
            u += d.dt; if (u < 0.05) { d.cho(c, 0, 0, 1.05, O); ban.position.set(O.x, 0.03, O.z); } const con = u < 6; ban.visible = con; for (const { g, i } of soi) { if (i < 5) { const t = 0.7 + i * 0.45; if (!con || u < t) { d.huong(c, (i % 3 - 1) * 0.045, 0.045 + (i > 2 ? 0.035 : 0), (i % 2) * 0.05, A); g.position.copy(c.P).add(A); } else { B.set(O.x + (i - 2) * 0.322, 0.05, O.z + 0.23); vong(c.P, B, min(1, (u - t) / 0.3), 0.16, g.position); if (i > dem && u > t + 0.28) { dem = i; not('trung', [65, 69, 72, 77, 81][i], { to: 0.55 }); if (!phat('soi', { to: 0.6 })) sfx.step(); } } } else { g.visible = con; const q = i - 5; if (q >= 8) g.position.set(O.x + (q === 8 ? -1.02 : 1.02), 0.06, O.z); else g.position.set(O.x + ((q % 4) - 1.5) * 0.322 + (q > 3 ? 0.06 : 0), 0.05, O.z - 0.22 + (q > 3 ? 0.06 : 0)); g.scale.setScalar(min(1, max(0.001, u * 4))); } }
            if (dem === 4) { dem = 9; sfx.right(); sfx.clap(); d.nhun = 0.4; }
          },
          kich() { if (u < 6) return; u = 0; dem = -1; d.khoa = 4; return loi(); },
        };
      };
    },
  },
  'tron-tim': tronTim(false),
  'tron-tim-xom': { ...tronTim(true), moi: 'Cả xóm cùng trốn, bé úp mặt đếm rồi đi tìm nhé!', ban: 3 },
  'keo-co': {
    nut: 'Dô ta!', hinh: 'thung', moi: 'Nắm chắc dây thừng, cả đội cùng hô dô ta!', ban: 3, hang: (i) => (i === 0 ? [0, -2.3, true] : i === 1 ? [0, -0.85] : i === 2 ? [0, -3.1, true] : [0.1, 0.9]), goc: 0.62, xa: 1.1,
    tao(d) {
      return () => {
        const day = d.day('#c9a25a', 0.03, 18), nut = Array.from({ length: 6 }, () => new Vector3()), no = d.nhom(1, d.nan((c) => { c.ball('#e5382c', 0, 0, 0, 0.075); for (const s of [-1, 1]) c.bar('#e5382c', [0, 0, 0], [s * 0.12, -0.2, 0], 0.03, 0.045); })), A = new Vector3(); let u = 9, nhip = -1;
        const cam = (c: Cam, k: number) => { c.ng.tay[0].rotation.set(-0.62 - k * 0.12, 0, 0.3); c.ng.tay[1].rotation.set(-0.78 - k * 0.12, 0, -0.3); if (k) { c.ng.than.rotation.x = -0.34 * k; c.ng.dui[0].rotation.x = -0.55 * k; c.ng.cang[0].rotation.x = 0.4 * k; c.ng.dui[1].rotation.x = 0.1; } };
        return {
          tu(c) { const k = u < 3.6 ? 0.55 + 0.45 * abs(sin((u / 0.6) * PI)) : 0; cam(c, k); for (const p of d.doan) cam(p, k); },
          tick(c) { u += d.dt; const i = floor(u / 0.6); if (u < 3.6 && i !== nhip) { nhip = i; sfx.drum(0.7); d.chu(i % 2 ? 'Dô ta!' : 'Hai ba nào!', '#ffd23f'); d.bui(A.set(c.x, 0.05, c.z), '#d9b98a', 5); if (i === 5) { sfx.reo(); d.nhun = 0.8; d.giay(no.position, HOI, 24); } } const ds = [c, d.doan[1], d.doan[0], d.doan[2] ?? d.doan[0]].filter(Boolean), keo = u < 3.6 ? sin((u / 0.6) * PI) * 0.1 + muot(u / 3.6) * 0.3 : 0; ds.sort((a, b) => b.z - a.z); ds.forEach((p, k) => nut[k + 1].lerpVectors(p.P, p.T, 0.5)); d.cho(ds[0], 0.1, 0.12, -0.55, nut[0]); const n = ds.length; d.cho(ds[n - 1], 0.1, 0.12, -0.55, nut[n + 1]); day.dat((v, r) => { const f = min(v * (n + 1), n + 0.999), k = floor(f), e = f - k; r.lerpVectors(nut[k], nut[k + 1], e); r.y -= sin(e * PI) * (k && k < n ? (u < 3.6 ? 0.01 : 0.07) : 0.05); }); no.position.lerpVectors(nut[2], nut[min(3, n)], 0.5); no.position.z += keo; no.position.y -= 0.03; },
          kich() { if (u < 3.6) return; u = 0; nhip = -1; d.khoa = 3.6; return 'Hai ba, dô ta nào!'; },
        };
      };
    },
  },
  'lo-co': {
    truc: true,
    nut: 'Lò cò', hinh: 'lo', moi: 'Vẽ ô phấn trên đường rồi lò cò, mỗi ô ngân một nốt đàn!', vat: ['ngoi'], goc: 0.4,
    tao(d) {
      return () => {
        const O = Array.from({ length: 6 }, (_, i) => phan(d, `lo${i}`, (c) => { c.lineWidth = 0.05; c.strokeRect(-0.86, -0.86, 1.72, 1.72); c.save(); c.font = '700 1px Baloo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.85; c.fillText(String(i + 1), 0, 0.06); c.restore(); }, 0.86, 0.72)), ngoi = d.nhom(1, vatThat('ngoi', 2.2)), B = new Vector3(), A = new Vector3(); let u = 99, z0 = 0, x0 = 0, dem = -1;
        return {
          tu(c) { if (u > 0.6 && u < 4.2) { c.ng.dui[1].rotation.set(-0.5, 0, 0.1); c.ng.cang[1].rotation.x = 1.75; dat2(c, -0.3, 1.15); } else c.ng.tay[0].rotation.set(u < 0.4 ? -1.9 : -0.9, 0, -0.1); },
          tick(c) {
            u += d.dt; if (u < 0.05) { z0 = c.z - 0.9; x0 = c.x; A.copy(c.P); O.forEach((g, i) => g.position.set(x0, 0.03, z0 - i * 0.66)); B.set(x0 + 0.1, 0.04, z0 - 3 * 0.66); } O.forEach((g) => (g.visible = u < 9 && g.position.z < c.z + 6)); if (u < 0.5) { vong(A, B, u / 0.5, 0.8, ngoi.position); ngoi.rotation.y += d.dt * 14; } else if (dem < 3 && u < 5) ngoi.position.copy(B); else { ngoi.position.copy(c.P); ngoi.rotation.set(0.4, c.h, 0); }
            if (u > 0.6 && u < 4.2) { d.khoa = 0.1; const k = (u - 0.6) / 0.56, i = floor(k), f = k - i; if (i < 6) { d.tien = max(0, (c.z - (z0 - i * 0.66)) / max(0.05, (1 - f) * 0.56)); if (d.tien > 3) d.tien = 3; c.y = sin(f * PI) * 0.26; if (f > 0.9 && i > dem) { dem = i; not('trung', [65, 69, 72, 77, 81, 84][i], { to: 0.6 }); sfx.step(); d.bui(A.set(c.x, 0.04, c.z), '#fffdf6', 5, 0.7); if (i === 3) { sfx.pickup(); d.chu('Nhặt ngói!', '#ffd23f'); } if (i === 5) { sfx.clap(); d.nhun = 0.5; d.giay(A.setY(1), HOI, 22); } } } else c.y = 0; } else if (u < 4.4) c.y = 0;
          },
          kich() { if (u < 4.6) return; u = 0; dem = -1; return 'Lò cò một chân, đừng giẫm vạch nhé!'; },
        };
      };
    },
  },
  'bat-de': {
    truc: true,
    nut: 'Bắt dê', hinh: 'de', moi: 'Bịt mắt lại, nghe tiếng dê kêu ở đâu thì vồ ở đấy!', thu: ['de'], goc: 0.4,
    tao(d) {
      const loi = lan(['Hụt rồi! Dê chạy mất!', 'Be be! Dê ở bên này cơ!', 'Bắt được rồi! Ôm chặt nào!']);
      return (c0) => {
        const de = new ThuSong('de', { cao: 0.72, boc: uon, nhe: d.yeu }); de.coBong(uon); d.them(de.root); d.khiDon.push(() => de.don()); const khan = c0.ng.that ? doiMu(c0.ng.that, 'bitmat') : null; if (khan) khan.visible = false; let u = 9, ben = 1, x = 0.8, z = c0.z - 2, lan_ = 0, keu = 3, h = PI; const T = new Vector3();
        return {
          tu(c) { if (u < 2.6) { const k = u > 0.9 && u < 1.7 ? sin(((u - 0.9) / 0.8) * PI) : 0; dat2(c, -1.3 - k * 0.3, 0.3 - k * 0.35); c.ng.than.rotation.x = 0.15 + k * 0.7; } },
          tick(c) {
            u += d.dt; if (khan) khan.visible = u < 3; const bat = lan_ % 3 === 0 && lan_ > 0; let tx = c.x + ben * 0.95, tz = c.z - 1.7; if (u < 0.9) { tx = c.x; tz = c.z - 1.15; } else if (u < 3 && !bat) { tx = c.x + ben * 1.3; tz = c.z - 2.4; } else if (u < 3) { tx = c.x + 0.05; tz = c.z - 0.62; } const dx = max(-2.4, min(2.4, tx)) - x, dz = tz - z, l = Math.hypot(dx, dz), v = min(6, l * (u > 0.9 && u < 1.6 ? 7 : 3.2)); if (l > 0.02) { x += (dx / l) * v * d.dt; z += (dz / l) * v * d.dt; } if (v > 0.3) { let g = Math.atan2(dx, dz) - h; g -= Math.round(g / TAU) * TAU; h += g * min(1, d.dt * 8); }
            de.viec = v > 2.6 ? 'chay' : v > 0.25 ? 'di' : bat && u < 4 ? 'dung' : 'an'; de.v = v; de.net = bat && u < 4 ? 'vui' : 'binh'; de.root.position.set(x, 0, z); de.root.rotation.y = h; keu -= d.dt; if (keu < 0) { keu = 5 + random() * 5; phat('de', { to: 0.4, ben: max(-1, min(1, x - c.x)) }); de.doc('be be'); } de.tick(d.t, d.dt); if (bat && u > 1.5 && u < 1.5 + d.dt * 1.5) { d.giay(T.set(x, 0.9, z), HOI, 26); sfx.reo(); d.nhun = 0.6; }
          },
          kich() { if (u < 3) return; u = 0; ben = -ben; lan_++; d.khoa = 1.9; phat('de', { to: 0.8, tre: 0.35 }); setTimeout(() => sfx.whoosh(), 900); return loi(); },
        };
      };
    },
  },
  chuyen: {
    nut: 'Tung chuyền', hinh: 'que', moi: 'Tay tung quả bưởi, tay vơ que chuyền, đọc theo cho đúng nhịp!', vat: ['buoi', 'que'], goc: 0.5, cao: -0.1,
    tao(d) {
      const loi = lan(['Cái mốt, cái mai!', 'Con trai, con hến!', 'Con nhện chăng tơ!', 'Quả mơ, quả mận!']);
      return () => {
        const buoi = d.nhom(1, vatThat('buoi', 2.1)), que = Array.from({ length: 10 }, () => d.nhom(1, vatThat('que', 1.75))), H = new Vector3(), Q = new Vector3(); let u = 9, y = 0, v = 0, cao = 0;
        return {
          tu(c) { const k = max(0, 1 - y * 4); c.ng.tay[0].rotation.set(-1.0 - k * 0.12, 0, -0.05); c.ng.tay[1].rotation.set(u < 0.95 ? -1 + sin((u / 0.95) * PI) * 0.75 : -1.0, 0, -0.1); if (u < 1.2) c.ng.dau.rotation.x = -0.35; },
          tick(c) {
            u += d.dt; v -= 6 * d.dt; y += v * d.dt; if (y <= 0) { y = 0; if (cao) { cao = 0; sfx.right(); d.chu('Bắt gọn!', '#ffd23f'); } else phat('bat', { to: 0.12 }); v = 1.35; } buoi.position.copy(c.P); buoi.position.y += 0.07 + y; buoi.rotation.x += d.dt * 4;
            que.forEach((g, i) => { const a = (i - 4.5) * 0.045; if (u < 1.05) { const k = sin(min(1, u / 1.05) * PI); d.huong(c, a * (1 + k * 3), -0.02 - k * 0.42, 0.04 + k * 0.28 + (i % 3) * 0.03 * k, H); g.rotation.set(PI / 2 - k * 0.2, c.h + a * 5 * k, i * k * 0.4); } else { d.huong(c, a * 0.45, 0.02 + (i % 3) * 0.012, 0.05, H); g.rotation.set(0.5, c.h, a * 1.4); } g.position.copy(Q.copy(c.T).add(H)); });
          },
          kich() { if (cao) return 'Đợi bưởi rơi xuống đã nhé!'; u = 0; v = 3.3; y = 0.01; cao = 1; phat('vut', { to: 0.4, cao: 3 }); setTimeout(() => sfx.clack(0.6), 420); return loi(); },
        };
      };
    },
  },
  'ca-kheo': {
    nut: 'Nhảy kheo', hinh: 'kheo', moi: 'Đứng trên cà kheo cao lênh khênh mà đi, giữ thăng bằng nhé!', cao: 0.5, xa: 1.18, goc: 0.45,
    tao(d) {
      const loi = lan(['Lênh khênh mà chẳng ngã!', 'Cao bằng người lớn rồi!', 'Nhảy trên cà kheo, tài chưa!']);
      return () => {
        const CAO = 0.55, cay = [0, 1].map(() => { const g = d.nhom(1, d.nan((c) => { c.bar(TRE, [0, 0, 0], [0, 1.62, 0], 0.032, 0.028); for (const y of [0.3, 0.7, 1.1, 1.45]) c.ring('#a97f35', 0.034, 0.008, 0, y, 0); c.box(GO, 0.09, 0.05, 0.2, 0, CAO - 0.05, 0.05); c.bar(GO, [0, CAO - 0.24, 0], [0, CAO - 0.04, 0.12], 0.02); })); return g; }), A = new Vector3(), H = new Vector3(); let u = 9, k = 0, chan = 0;
        return {
          di(c) { c.ng.dung(d.dt, d.t, 'yen'); }, tu(c) { dat2(c, -0.62, 0.2); const m = min(1, c.v / 1.4); for (const i of [0, 1]) { const p = sin(k + (i ? PI : 0)); c.ng.dui[i].rotation.set(-p * 0.42 * m, 0, 0); c.ng.cang[i].rotation.x = max(0, -cos(k + (i ? PI : 0))) * 0.5 * m; } c.ng.root.rotation.z = sin(k) * 0.05 * m + sin(d.t * 1.3) * 0.02; },
          tick(c) { u += d.dt; k += c.v * d.dt * 3.4; const m = min(1, c.v / 1.4), nh = u < 1.4 ? abs(sin((u / 0.47) * PI)) * 0.3 : 0; c.y = CAO + abs(sin(k)) * 0.03 * m + nh; for (const i of [0, 1]) { const s = i ? 1 : -1, p = sin(k + (i ? PI : 0)), nc = max(0, -cos(k + (i ? PI : 0))) * 0.16 * m; d.cho(c, s * 0.15, 0, p * 0.26 * m, A); A.y = nc + nh; cay[i].position.copy(A); d.huong(c, s * 0.05, 1, -p * 0.12 * m, H); cay[i].rotation.set(0, c.h, 0); cay[i].rotateX(-p * 0.14 * m); cay[i].rotateZ(-s * 0.05); } const b = floor(k / PI); if (b !== chan) { chan = b; phat('got', { to: 0.35, cao: b % 2 ? 2 : 0 }); } if (u < 1.4 && floor(u / 0.47) !== floor((u - d.dt) / 0.47)) { phat('got', { to: 0.7 }); d.bui(A.set(c.x, 0.05, c.z), '#d9b98a', 6); } },
          kich() { if (u < 1.5) return; u = 0; phat('got', { to: 0.8 }); setTimeout(() => sfx.clap(), 900); d.nhun = 0.6; return loi(); },
        };
      };
    },
  },
  'bao-bo': {
    nut: 'Nhảy vọt', hinh: 'bao', moi: 'Chui vào bao, nhảy tưng tưng khắp làng, đua với các bạn!', chung: true, goc: 0.45,
    tao(d) {
      const loi = lan(['Bật thật mạnh, vượt lên!', 'Tưng tưng tưng, về đích!', 'Bạn ơi, đuổi kịp tớ không?']);
      return (c0) => {
        const vl = d.da(d.anh('bao', (c) => { c.fillStyle = '#c9a76a'; c.fillRect(-1.05, -1.05, 2.1, 2.1); c.lineWidth = 0.012; for (let i = -26; i < 27; i++) { c.strokeStyle = i % 2 ? 'rgba(110,76,30,.35)' : 'rgba(255,240,200,.35)'; c.beginPath(); c.moveTo(i * 0.04, -1.05); c.lineTo(i * 0.04, 1.05); c.moveTo(-1.05, i * 0.04); c.lineTo(1.05, i * 0.04); c.stroke(); } c.fillStyle = '#b5552f'; c.fillRect(-1.05, -0.5, 2.1, 0.07); c.fillRect(-1.05, -0.36, 2.1, 0.07); })), v = d.vai(16, 6, vl), P = new Vector3(), pha = c0.so * 0.9; let k = pha, u = 9, cham = false;
        return {
          di(c) { c.ng.dung(d.dt, d.t, 'yen'); },
          tu(c) { dat2(c, -0.72, 0.12); const n = min(1, c.y * 5); c.ng.than.rotation.x = 0.12 + (1 - n) * 0.12; },
          tick(c) { u += d.dt; const di = min(1, c.v / 1); k += d.dt * (c.v > 0.15 || u < 0.7 ? 7.4 : 0); const h = c.v > 0.15 || u < 0.7 ? abs(sin(k)) : 0; if (u < 0.7) { c.y = sin((u / 0.7) * PI) * 0.6; if (c.chinh) d.tien = 3.4; } else c.y += (h * 0.22 * (0.5 + di * 0.5) - c.y) * min(1, d.dt * 30); if (c.y < 0.03 && !cham && c.v > 0.3) { cham = true; if (c.chinh) { sfx.step(); phat('bao', { to: 0.2 }); } d.bui(P.set(c.x, 0.04, c.z), '#d9b98a', 3, 0.7); } if (c.y > 0.08) cham = false; const ep = 1 - min(1, c.y * 6); v.cap((x, y, ra) => { const a = x * TAU, mi = 0.52 - y * 0.5, r = 0.2 + sin(y * PI) * 0.07 + y * 0.02 + ep * 0.03 * y + sin(a * 5 + y * 4) * 0.012, rz = r * (y > 0.96 ? 0.55 : 0.92); d.cho(c, sin(a) * r * (y > 0.96 ? 0.8 : 1), max(0.015, mi), cos(a) * rz + 0.02, ra); }); },
          kich(c) { if (u < 0.9) return; u = 0; k = 0; if (!c.chinh) return; sfx.whoosh(); setTimeout(() => { sfx.step(); d.nhun = 0.2; }, 700); return loi(); },
        };
      };
    },
  },
  'da-cau': {
    nut: 'Tâng cầu', hinh: 'cau', moi: 'Bấm nút tâng cầu, cầu rơi gần chân thì tâng tiếp!',
    tao(d) { return () => tangCau(d, d.nhom(1.35, d.nan((c) => { for (let i = 0; i < 4; i++) c.cyl(i % 2 ? '#c23a24' : '#f2c14a', 0.05, 0.05, 0.012, 0, i * 0.013, 0, 16); c.cyl('#5f7f34', 0.014, 0.02, 0.05, 0, 0.05, 0, 8); c.soft(() => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, x = cos(a), z = sin(a), m = ['#fffdf6', '#e5382c', '#fffdf6', '#2f9e6a', '#fffdf6'][i]; c.rope(m, [[x * 0.01, 0.08, z * 0.01], [x * 0.035, 0.16, z * 0.035], [x * 0.09, 0.25, z * 0.09]], 0.028, 0.02); } }); })), { cao: 0.14, keu: () => { if (!phat('cau')) sfx.slap(0.5); } }); },
  },
  'dung-dang': {
    nut: 'Ngồi thụp', hinh: 'tay', moi: 'Nắm tay nhau thành hàng, vung vẩy dung dăng dung dẻ!', ban: 2, hang: (i) => [[0.82, -0.82, 1.64, -1.64, 0.4][i] ?? 0, i === 4 ? -1.2 : 0], lui: 4, goc: 0.12, xa: 1.1,
    tao(d) {
      return () => {
        const h = hat(d, DUNG_DANG, 'tranh', 0.33); let ngoi = 0, pha = 0;
        const nam = (c: Cam, trai: boolean, phai: boolean) => { const s = sin(pha) * 0.62; c.ng.tay[0].rotation.set(phai ? s : 0.2, 0, phai ? -0.62 : -0.2); c.ng.tay[1].rotation.set(trai ? s : 0.2, 0, trai ? 0.62 : 0.2); };
        return {
          tu(c) { const n = d.doan.length; if (ngoi > 0) { for (const p of [c, ...d.doan]) p.ng.dung(d.dt, d.t, 'chum'); } nam(c, n > 0, n > 1); d.doan.forEach((p, i) => { if (i < 4) nam(p, i === 1 || i === 3 || (i === 0 && n > 2), i === 0 || i === 2 || (i === 1 && n > 3)); }); },
          tick(c) { h.tick(c.v > 0.3 && ngoi <= 0); pha += d.dt * (c.v > 0.3 || h.to ? 4.75 : 1.6); const t = ngoi; ngoi = max(0, ngoi - d.dt); if (t > 0 && !ngoi) { d.nhun = 0.7; sfx.reo(); } if (h.xong && h.dong.startsWith('Ngồi thụp') && !ngoi) { ngoi = 1.2; d.khoa = 1.2; sfx.drum(0.8); } },
          kich() { if (ngoi > 0) return; ngoi = 1.3; d.khoa = 1.3; DUNG_DANG[8].split(' ').forEach((s, i) => hatChu(s, 'tranh', { to: 0.6, tre: i * 0.18 })); phat('trongcon', { to: 0.8, tre: 0.7 }); h.lai(); return 'Ngồi thụp xuống đây!'; },
        };
      };
    },
  },
  'keo-cua': {
    nut: 'Kéo cưa', hinh: 'cua', moi: 'Nắm tay bạn, ngồi xuống kéo cưa lừa xẻ một bài!', ban: 1, hang: (i) => (i ? [i % 2 ? 1.2 : -1.2, -0.9 - (i >> 1) * 0.5] : [0, -0.86, true]), lui: 1, goc: 0.72, cao: -0.1,
    tao(d) {
      return () => {
        const h = hat(d, KEO_CUA, 'tranh', 0.36); let u = 0, pha = 0;
        return {
          tu(c) { const p = d.gan(); if (u > 0) { const s = sin(pha) * 0.42; c.ng.dung(d.dt, d.t, 'ngoi'); c.ng.than.rotation.x = 0.1 + s; dat2(c, -1.35 - s * 0.5, -0.05); if (p) { p.ng.dung(d.dt, d.t, 'ngoi'); p.ng.than.rotation.x = 0.1 - s; dat2(p, -1.35 + s * 0.5, -0.05); } } else { c.ng.tay[0].rotation.set(-1.2, 0, 0.05); c.ng.tay[1].rotation.set(-1.2, 0, -0.05); if (p && c.v < 0.4) dat2(p, -1.2, -0.05); } },
          tick(c) { u = max(0, u - d.dt); if (u > 0) d.khoa = 0.2; h.tick(c.v > 0.4 || u > 0); pha += (d.dt * PI) / 0.72; if (u > 0 && h.moi && random() < 0.5) phat('cua', { to: 0.12 }); },
          kich() { if (u > 0) return; u = 9.2; h.lai(); h.to = 9; sfx.clap(); },
        };
      };
    },
  },
  'cuop-co': {
    nut: 'Cướp cờ', hinh: 'co', moi: 'Cờ trong tay rồi, chạy thật nhanh về làng!', cao: 0.3, xa: 1.1,
    tao(d) {
      const vl = d.mau('#e02e22'), vl2 = d.mau('#f6c343'), loi = lan(['Cướp được cờ rồi, chạy thôi!', 'Nhanh nữa lên, sắp về tới nhà!', 'Trống giục rồi, tăng tốc!']);
      return () => { const g = gay(d, TRE, 0.018, 0.95, 0.24), co = coBay(d, vl, { dai: 0.85, cao: 0.46, nheo: true }), vien = coBay(d, vl2, { dai: 0.5, cao: 0.1, nheo: true }), T = new Vector3(); let nhip = 0; return { tu: (c) => { c.ng.tay[0].rotation.set(d.nhanh > 0 ? -2.5 : -1.3, 0, -0.08); }, tick(c) { g.tick(c, -0.12, 1, 0.1); T.copy(g.ngon); co.tick(c, T, 0.3); T.y += 0.08; vien.tick(c, T, 0.4); if (d.nhanh > 0) { d.tien = max(d.tien, 5.2); nhip -= d.dt; if (nhip < 0) { nhip = 0.2; phat('trongcon', { to: 0.5 }); } if (random() < d.dt * 20) d.bui(new Vector3(c.x, 0.05, c.z), '#d9b98a', 1); } }, kich() { if (d.nhanh > 0) return; d.nhanh = 2.6; sfx.whoosh(); sfx.reo(); d.nhun = 0.5; return loi(); } }; };
    },
  },
  'nhay-sap': {
    nut: 'Vào sạp', hinh: 'sap', moi: 'Hai bạn gõ sạp, bé nhảy vào ra theo nhịp trống!', ban: 2, hang: (i) => (i < 2 ? [i ? -1.62 : 1.62, -0.75] : [i % 2 ? 1.2 : -1.2, 0.3]), goc: 0.3, cao: 0.45, xa: 1.12,
    tao(d) {
      return () => {
        const sao = [0, 1].map(() => d.soi(TRE, 0.038)), A = new Vector3(), B = new Vector3(), C = new Vector3(); let u = 99, nhip = -1; const P = 0.42;
        return {
          tu(c) { const nh = u < 8.4; for (const [i, p] of d.doan.entries()) if (i < 2) { if (nh) p.ng.dung(d.dt, d.t, 'chum'); dat2(p, nh ? -0.7 : -0.6, 0.05); p.ng.root.rotation.y = nh ? (i ? PI / 2 : -PI / 2) : p.ng.root.rotation.y; } if (nh) { const i = floor(u / P), le = i % 4; dat2(c, -0.4, 0.95 + sin(d.t * 7) * 0.2); c.ng.dui[le % 2].rotation.x = -0.75; c.ng.cang[le % 2].rotation.x = 1.0; } },
          tick(c) {
            u += d.dt; const nh = u < 8.4, i = floor(u / P), f = (u % P) / P, dong = nh && i % 4 > 1; if (nh) { d.khoa = 0.2; if (i !== nhip) { nhip = i; phat('tre', { to: 0.7, cao: i % 2 ? 3 : 0 }); if (i % 4 === 0) sfx.drum(0.5); not('trung', [65, 69, 72, 77, 81, 77, 72, 69][i % 8], { to: 0.35 }); if (i === 19) { sfx.clap(); d.nhun = 0.6; d.giay(C.set(c.x, 1.2, c.z), HOI, 26); } } c.y = sin(f * PI) * 0.2; } else if (u < 8.7) c.y = 0;
            const [p, q] = d.doan; if (!p || !q) { for (const s of sao) s.m.visible = false; return; } const y = nh ? 0.07 : 0.72, mo = nh ? (dong ? 0.05 : 0.27) : 0.1, zz = nh ? c.z - 0.02 : (p.z + q.z) / 2; [0, 1].forEach((s) => { const e = s ? 1 : -1, m = sao[s].m; m.visible = true; A.set(p.x + (nh ? 0.1 : 0), y, zz + e * mo); B.set(q.x - (nh ? 0.1 : 0), y, zz + e * mo); if (!nh) { A.y = p.T.y || y; B.y = q.P.y || y; } sao[s](A, B); });
          },
          kich() { if (u < 8.6) return; u = 0; nhip = -1; return 'Son la son, mời bạn vào sạp!'; },
        };
      };
    },
  },
  'bac-kim-thang': {
    nut: 'Khoèo chân', hinh: 'bi', moi: 'Ôm quả bí rợ, hát bắc kim thang, nhảy lò cò vòng quanh!', ban: 2, hang: (i) => [i % 2 ? 0.95 : -0.95, -0.3 - (i >> 1) * 1.1], lui: 0, goc: 0.4,
    tao(d) {
      return () => {
        const h = hat(d, KIM_THANG, 'tranh', 0.32), bi = d.nhom(1, d.nan((c) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; c.ball(i % 2 ? '#e8892c' : '#f09a38', cos(a) * 0.1, 0, sin(a) * 0.1, 0.11, 0.13, 0.11, 2); } c.rope('#5f7f34', [[0, 0.1, 0], [0.01, 0.17, 0], [0.05, 0.21, 0.02]], 0.024, 0.016); c.soft(() => c.ball('#6fae4c', 0.09, 0.19, 0.02, 0.08, 0.012, 0.06, 1)); })), A = new Vector3(), S = new Vector3(); let u = 0, y = 0, v = 0;
        const co = (c: Cam, i: number) => { const e = i % 2; c.ng.dui[e].rotation.set(-0.85, 0, e ? -0.3 : 0.3); c.ng.cang[e].rotation.x = 1.55; c.y = abs(sin(d.t * 8.5 + i)) * 0.16; };
        return {
          tu(c) { bung(c, -1.05); if (u > 0) { co(c, 0); d.doan.forEach((p, i) => { co(p, i + 1); const n = sin(d.t * 8.5 + i) > 0 ? 0.12 : -0.12; dat2(p, -1.3, n); }); } },
          tick(c) { const t = u; u = max(0, u - d.dt); if (t > 0 && !u) { c.y = 0; for (const p of d.doan) p.y = 0; sfx.clap(); } h.tick(c.v > 0.3 || u > 0); if (h.xong && u > 0) v = 2.6; if (y > 0 || v > 0) { v -= 7 * d.dt; y = max(0, y + v * d.dt); if (!y) v = 0; } A.addVectors(c.P, c.T).multiplyScalar(0.5); d.huong(c, 0, 0.05 + y, 0.08, S); bi.position.copy(A).add(S); bi.rotation.set(0, c.h + y * 6, 0); },
          kich() { if (u > 0) return; u = 6; h.lai(); h.to = 6; v = 2.6; sfx.reo(); },
        };
      };
    },
  },
  'danh-phet': {
    nut: 'Đánh phết', hinh: 'phet', moi: 'Dắt quả phết bằng gậy cong, vụt một cú thật xa!', goc: 0.35,
    tao(d) {
      const loi = lan(['Vụt! Phết lăn xa tít!', 'Đuổi theo phết nào!', 'Phết vào lỗ, cả làng reo hò!']);
      return (c0) => {
        const s = d.nhom(1, d.nan((c) => { c.bar(TRE, [0, 0.12, 0], [0, -0.68, 0], 0.024); c.rope(TRE, [[0, -0.66, 0], [0, -0.76, 0.03], [0, -0.79, 0.12], [0, -0.74, 0.2]], 0.026); c.cyl('#c23a24', 0.03, 0.03, 0.16, 0, -0.04, 0, 10); })), q = d.vat((c) => { c.ball('#c23a24', 0, 0, 0, 0.12, 0.12, 0.12, 3); c.ring('#f2c14a', 0.119, 0.01, 0, 0, 0); c.ring('#f2c14a', 0.119, 0.01, 0, 0, 0, 0); }), bong = d.bong(0.14), B = new Vector3(c0.x - 0.3, 0.12, c0.z - 0.9), V = new Vector3(), D = new Vector3(); let u = 9, xa = 0;
        return {
          tu(c) { const k = u < 0.28 ? muot(u / 0.22) : u < 0.55 ? 1 - muot((u - 0.28) / 0.12) * 1.5 : 0; c.ng.tay[0].rotation.set(-0.72 + k * 1.3 + sin(d.t * 5) * 0.08 * min(1, c.v), 0, -0.12 + k * 0.1); c.ng.than.rotation.y += -k * 0.35; },
          tick(c) {
            u += d.dt; xa = max(0, xa - d.dt); const k = u < 0.28 ? muot(u / 0.22) : u < 0.55 ? 1 - muot((u - 0.28) / 0.12) * 1.6 : 0; s.position.copy(c.P); s.rotation.order = 'YXZ'; s.rotation.set(-0.32 + k * 1.5, c.h, 0.08); d.cho(c, -0.34, 0.12, 0.82 + sin(d.t * 4.4) * 0.12 * min(1, c.v), D); if (u > 0.3 && u - d.dt <= 0.3) { d.huong(c, 0.1, 0, 1, V); V.normalize().multiplyScalar(11); V.y = 2; xa = 2.4; phat('gay', { to: 1 }) || sfx.clack(1); d.bui(B, '#d9b98a', 8); d.nhanh = 2.2; setTimeout(() => sfx.reo(), 500); }
            if (xa > 0) { V.y -= 9 * d.dt; B.addScaledVector(V, d.dt); if (B.y < 0.12) { B.y = 0.12; V.y *= -0.45; } V.x *= exp(-d.dt * 1.1); V.z *= exp(-d.dt * 1.1); B.x = max(-2.3, min(2.3, B.x)); } else { V.copy(D).sub(B); const l = V.length(); B.addScaledVector(V, min(1, d.dt * (l > 2 ? 1.6 : 7))); B.y = 0.12; if (c.v > 0.5 && sin(d.t * 4.4) > 0.98 && l < 0.4) phat('got', { to: 0.12 }); }
            q.rotation.x += (B.z - q.position.z) / 0.12; q.rotation.z -= (B.x - q.position.x) / 0.12; q.position.copy(B); bong(B);
          },
          kich() { if (u < 0.6 || xa > 0) return; u = 0; sfx.whoosh(); return loi(); },
        };
      };
    },
  },
  'dau-vat': {
    truc: true,
    nut: 'Múa xe đài', hinh: 'vat', moi: 'Thắt đai đỏ, ra sới múa một vòng xe đài cho oai!', goc: 0.5,
    tao(d) {
      const loi = lan(['Đô vật ra sới, trống nổi lên!', 'Hạc bay giữa trời, đứng một chân!', 'Ai lên đấu nào?']);
      return (c0) => {
        const n = c0.ng.that; if (n) { doiMu(n, 'luc'); } const dai = d.nhom(1, d.nan((c) => { c.at(0, 0, 0, 0, 1, () => { c.ring('#d42b1e', 0.158, 0.034, 0, 0, 0); c.bar('#d42b1e', [-0.05, 0, 0.16], [-0.1, -0.3, 0.19], 0.03, 0.045); c.bar('#d42b1e', [0.03, 0, 0.16], [0.05, -0.25, 0.2], 0.03, 0.045); c.ball('#b8241a', -0.01, 0, 0.17, 0.045); }); })); let u = 99, nhip = -1; const A = new Vector3();
        return {
          tu(c) { if (u < 6.4) { const k = u / 6.4, le = floor(u / 1.6) % 2, m = muot(min(1, (u % 1.6) / 0.35)) * (1 - muot(((u % 1.6) - 1.25) / 0.35)); c.ng.tay[0].rotation.set(-0.5 - sin(u * 3.9) * 0.4, 0, -1.35 - sin(u * 3.9) * 0.35); c.ng.tay[1].rotation.set(-0.5 + sin(u * 3.9) * 0.4, 0, 1.35 - sin(u * 3.9) * 0.35); c.ng.dui[le].rotation.set(-1.35 * m, 0, (le ? 1 : -1) * 0.35 * m); c.ng.cang[le].rotation.x = 1.5 * m; c.ng.than.rotation.y = sin(k * TAU) * 0.4; } else { c.ng.than.rotation.x -= 0.05; } },
          tick(c) { u += d.dt; if (u < 6.4) { d.khoa = 0.2; const i = floor(u / 0.4); if (i !== nhip) { nhip = i; phat('trong', { to: i % 4 === 0 ? 0.9 : i % 2 ? 0.3 : 0.55 }); if (i % 4 === 0) d.bui(A.set(c.x, 0.05, c.z), '#d9b98a', 6); if (i === 15) { phat('cong', { to: 0.6 }); sfx.reo(); d.nhun = 0.8; } } } dai.position.set(c.x, c.y + 0.655 * (c.ng.cao / 1.3), c.z); dai.rotation.set(0, c.h, sin(d.t * 3) * 0.02); dai.scale.setScalar(c.ng.cao / 1.3); },
          kich() { if (u < 6.4) return; u = 0; nhip = -1; return loi(); },
        };
      };
    },
  },
  'danh-du': {
    nut: 'Lên đu', hinh: 'du', moi: 'Dựng cây đu ngay giữa đường, nhún thật bổng!', cao: 0.5, goc: 0.36, sau: true,
    tao(d) {
      const loi = lan(['Nhún nữa cho đu bay bổng!', 'Đu cao quá, thấy cả ngọn tre!', 'Gió lồng lộng, thích ghê!']);
      return () => {
        const Y = 3.2, gian = d.vat((c) => { for (const x of [-1, 1]) for (const z of [-1, 1]) c.bar(TRE, [x * 1.05, 0, z * 0.85], [x * 0.78, Y + 0.12, -z * 0.05], 0.06, 0.045); c.bar(TRE, [-1.2, Y, 0], [1.2, Y, 0], 0.055); for (let i = 0; i < 8; i++) c.tri(HOI[i % 5], [-0.95 + i * 0.25, Y - 0.05, 0.03], [-0.78 + i * 0.25, Y - 0.05, 0.03], [-0.86 + i * 0.25, Y - 0.26, 0.03], true); }), tay = [0, 1].map(() => d.soi(TRE, 0.026)), van = d.vat((c) => c.box(GO, 0.66, 0.05, 0.24, 0, -0.05, 0)), cuon = d.nhom(1, d.nan((c) => { for (let i = 0; i < 3; i++) c.ring('#c9a25a', 0.13 + i * 0.012, 0.018, 0, i * 0.03, 0, 0); })), B = new Vector3(), A = new Vector3(), T = new Vector3(), S = new Vector3(); let u = 99, a = 0, w = 0, dang = false; gian.visible = van.visible = false; for (const s of tay) s.m.visible = false;
        const L = Y - 0.32;
        return {
          tu(c) { if (dang) { dat2(c, -2.25, 0.32); const n = abs(sin(u * 1.1)); for (const i of [0, 1]) { c.ng.dui[i].rotation.x = -0.35 * n; c.ng.cang[i].rotation.x = 0.7 * n; } c.ng.than.rotation.x = a * 0.25; const H = d.huong(c, 0, 0, sin(a) * L, S); c.ng.root.position.set(B.x + H.x, Y - cos(a) * L, B.z + H.z); c.ng.root.rotation.x = -a * 0.7; } else { c.ng.root.rotation.x = 0; c.ng.tay[1].rotation.set(-1.0, 0, -0.1); } },
          tick(c) {
            u += d.dt; const truoc = dang; dang = u < 9; d.lui = dang ? 0.95 : 0; if (u < 0.05) { B.set(c.x, 0, c.z); a = 0; w = 0.5; } if (dang) { d.khoa = 0.2; const cap = 1 - muot((u - 7) / 2), dich = 1.02 * muot(u / 4) * cap, om = 1.78; const cu = w; a = sin(u * om) * dich; w = cos(u * om) * dich; if (cu * w < 0 || (cu > 0.02 && w <= 0.02 && u > 1)) { phat('co', { to: 0.4 }); if (abs(a) > 0.8) d.chu('Bổng quá!', '#ffd23f'); } c.y = 0; if (random() < d.dt * 0.6) phat('ket', { to: 0.2 }); } else if (truoc) { sfx.reo(); d.nhun = 0.6; }
            const len = muot(u / 0.4) * (1 - muot((u - 10.5) / 0.5)); gian.visible = len > 0.01; gian.position.copy(B); gian.rotation.y = c.h; gian.scale.y = max(0.01, len); van.visible = tay[0].m.visible = tay[1].m.visible = u < 10.6; const H = d.huong(c, 0, 0, sin(a) * L, S), y = Y - cos(a) * L; van.position.set(B.x + H.x, max(0.05, y * len), B.z + H.z); van.rotation.set(-a, c.h, 0); [0, 1].forEach((i) => { d.huong(c, i ? 0.32 : -0.32, 0, 0, A); T.copy(van.position).add(A); A.add(B).setY(Y * len); tay[i](T, A); }); if (!dang) { cuon.visible = true; cuon.position.copy(c.T); cuon.rotation.set(0, c.h, 0.2); } else cuon.visible = false;
          },
          kich() { if (u < 11) return; u = 0; sfx.creak(); return loi(); },
        };
      };
    },
  },
  'day-gay': {
    nut: 'Đẩy!', hinh: 'gay', moi: 'Hai đứa một cây gậy, đẩy cho bạn lùi khỏi vòng!', ban: 1, hang: (i) => (i ? [i % 2 ? 1.2 : -1.2, -1 - (i >> 1) * 0.6] : [0, -2.05, true]), lui: 1, goc: 0.68, xa: 1.08,
    tao(d) {
      return () => {
        const s = d.soi(TRE, 0.036), v = [0, 1].map(() => d.nhom(1, d.nan((c) => c.ball('#e5382c', 0, 0, 0, 0.05)))), A = new Vector3(), B = new Vector3(), H = new Vector3(), O = new Vector3(), vg = phan(d, 'vongday', (c) => { c.lineWidth = 0.02; c.beginPath(); c.arc(0, 0, 0.9, 0, TAU); c.stroke(); }, 4.4, 4.4); let u = 99, nhip = -1;
        const day = (c: Cam, k: number) => { c.ng.tay[0].rotation.set(-0.95, 0, 0.18); c.ng.tay[1].rotation.set(-1.2, 0, -0.1); c.ng.than.rotation.x = 0.1 + 0.42 * k; c.ng.dui[0].rotation.x = -0.6 * k; c.ng.cang[0].rotation.x = 0.5 * k; c.ng.dui[1].rotation.x = 0.42 * k; };
        return {
          tu(c) { const k = u < 4 ? 0.7 + sin(u * 9) * 0.3 : 0; day(c, k); const p = d.gan(); if (p && (c.v < 0.4 || k)) day(p, u > 3.3 ? 0 : k); else if (p) dat2(p, -0.8, -0.1); if (p && u > 3.3 && u < 4) p.ng.than.rotation.x = -0.4; },
          tick(c) { u += d.dt; const p = d.gan(); vg.visible = u < 5; if (u < 0.05) { d.cho(c, 0, 0.03, 1, O); vg.position.copy(O); } if (u < 4) { d.khoa = 0.2; const i = floor(u / 0.55); if (i !== nhip) { nhip = i; sfx.drum(0.55); if (i < 6) d.chu(i % 2 ? 'Đẩy!' : 'Dô!', '#ffd23f'); d.bui(A.set(c.x, 0.04, c.z), '#d9b98a', 5); if (i === 6) { sfx.reo(); d.nhun = 0.8; d.giay(H.set(c.x, 1.4, c.z - 0.6), HOI, 24); d.noi(p ?? c, 'Bạn khỏe thật đấy!'); } } } const k = u < 4 ? sin(u * 9) * 0.05 + muot(u / 3.4) * 0.12 : 0; d.cho(c, -0.1, 0.72, -0.1 + k, A); if (p) d.cho(p, 0.1, 0.72, -0.1 - k, B); else d.cho(c, -0.1, 0.72, 1.8, B); s(A, B); v[0].position.copy(A); v[1].position.copy(B); },
          kich() { if (u < 4.6) return; u = 0; nhip = -1; return 'Chuẩn bị, đẩy nào!'; },
        };
      };
    },
  },
  'danh-khang': {
    nut: 'Đánh khăng', hinh: 'khang', moi: 'Hất khăng lên rồi vụt thật mạnh, xem khăng bay bao xa!', goc: 0.4, cao: 0.2,
    tao(d) {
      return () => {
        const g = gay(d, GO, 0.026, 0.62, 0.1), k = d.nhom(1, d.nan((c) => { c.bar('#c98d4c', [0, -0.13, 0], [0, 0.13, 0], 0.03); for (const y of [-0.14, 0.14]) c.ball('#fbe3a0', 0, y, 0, 0.03, 0.012, 0.03, 1); })), V = new Vector3(), B = new Vector3(), bong = d.bong(0.12); let u = 99, z0 = 0, dem = 0;
        return {
          tu(c) { const q = u < 0.6 ? muot(u / 0.4) : u < 0.95 ? 1 - muot((u - 0.6) / 0.14) * 1.5 : 0; c.ng.tay[0].rotation.set(-0.8 - q * 1.6, 0, -0.1); c.ng.tay[1].rotation.set(u < 0.35 ? -1.3 : -0.9, 0, -0.1); if (u < 1) c.ng.than.rotation.y = -0.35 * q; },
          tick(c) {
            u += d.dt; const q = u < 0.6 ? muot(u / 0.4) : u < 0.95 ? 1 - muot((u - 0.6) / 0.14) * 1.5 : 0; g.tick(c, -0.1, 0.55 + q, 1 - q * 1.5); if (u < 0.66) { const e = u / 0.66; k.position.copy(c.T); if (u > 0.12) { d.cho(c, -0.12, 0.8 + sin(e * PI) * 0.62, 0.62, B); k.position.lerp(B, min(1, (u - 0.12) * 4)); } k.rotation.x += d.dt * 9; } else if (u < 3.4) { if (!dem) { dem = 1; z0 = k.position.z; V.set((random() - 0.5) * 1.4, 4.4, -8.4); phat('gay', { to: 1 }) || sfx.clack(1); d.K.rung(0.1); } if (dem === 1) { V.y -= 7.4 * d.dt; k.position.addScaledVector(V, d.dt); k.position.x = max(-2.2, min(2.2, k.position.x)); k.rotation.x -= d.dt * 22; k.rotation.z += d.dt * 7; if (k.position.y < 0.05) { k.position.y = 0.05; if (V.y < -2) phat('tre', { to: 0.4 }); V.y *= -0.35; V.z *= 0.6; V.x *= 0.6; if (V.length() < 1.2) { dem = 2; const n = max(1, Math.round((z0 - k.position.z) / 0.7)); d.chu(`Xa ${n} gang gậy!`, '#ffd23f'); sfx.clap(); d.nhun = 0.5; } } } } else { k.position.copy(c.T); k.rotation.set(PI / 2 - 0.3, 0, c.h); } bong(k.position);
          },
          kich() { if (u < 3.5) return; u = 0; dem = 0; d.khoa = 0.9; sfx.whoosh(); return 'Khăng bay lên này!'; },
        };
      };
    },
  },
};
