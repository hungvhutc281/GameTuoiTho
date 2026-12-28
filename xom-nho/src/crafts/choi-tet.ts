// Cảnh 3D chơi với tám món ngày Tết. Khuôn chung và các mẹo dựng hình nằm trong choi.ts.
import { Vector3 } from 'three';
import { phat, sfx } from '../audio.ts';
import type { Clay, V3 } from '../stories/clay.ts';
import * as M from '../stories/models.ts';
import { lan, luoi, mat, nhip, nhom, o, ong, phang, tay, type Canh, type Nghe } from './choi.ts';
import { TAU, an, giay } from './do-nghe.ts';
import { thanhPham } from './mon.ts';
import { MAM, VITRI, bong, con, phao } from './tet.ts';

const { PI, sin, cos, abs, max, min, sqrt, exp, floor } = Math;
const TRE = '#d2a94e', MAUG: Record<string, string> = { do: '#e0402f', vang: '#f6c343', hong: '#f29bb7', xanh: '#5fae57', bien: '#4a9fd0', vay: '#2f9e8f', cham: '#f6c343', tim: '#9a78cf' };
const TUA = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'];
const muot = (k: number) => { const u = max(0, min(1, k)); return u * u * (3 - 2 * u); };
/** Giấy màu rơi: bung ra lúc `lucNay()` nhỏ, tắt sau hai giây. */
const giayBay = (n: number, mau: string, lucNay: () => number, tu: () => V3) => ({ n, mau, f(p: { [i: number]: number }, i: number) { const j = i / 3, e = lucNay(), [x, y, z] = tu(); if (e < 0 || e > 2.2) { p[i + 1] = -5; return; } const a = j * 2.4, v = 0.5 + (j % 5) * 0.16; p[i] = x + cos(a) * v * (1 - exp(-e * 2.4)) + sin(e * 4 + j) * 0.05; p[i + 1] = max(0.02, y + (0.9 + (j % 4) * 0.3) * e - 1.15 * e * e); p[i + 2] = z + sin(a) * v * 0.6 * (1 - exp(-e * 2.4)); } });
const noi = (n: Nghe, s: string) => { const ai = s.startsWith('Ông') ? 'ong' : s.startsWith('Bạn') ? 'ban' : 'be'; n.sk().noi(ai, 'cuoi'); setTimeout(() => n.sk().noi(null), 2400); return s; };

export const CHOI_TET: Record<string, (n: Nghe) => Canh> = {
  'banh-chung'(n) {
    let u = 9; const loi = lan(['Ông: Bánh rền rồi, thơm quá cháu ơi!', 'Bé: Chiếc này cháu tự tay gói đấy ông ạ!', 'Ông: Bánh đầu tiên để dâng lên bàn thờ nhé.', 'Bé: Cho cháu thức canh nồi bánh với ông nhé!']);
    return {
      kich: '== san dem domdom\n@ be -0.95 0.25 cuoi dua q:26; ong 0.98 0.12 cuoi q:-26\n+ khoi 0 0.2 0 0.6 y:0.85\n',
      them(k) {
        k.put(0, 0.3, 0, 1, (c) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; c.box('#a8573a', 0.14, 0.24, 0.14, cos(a) * 0.3, 0, sin(a) * 0.3, -a); } c.cyl('#59616a', 0.42, 0.37, 0.46, 0, 0.23, 0, 24); c.ring('#7d878b', 0.42, 0.02, 0, 0.69, 0); c.cyl('#3a4a3a', 0.4, 0.4, 0.01, 0, 0.67, 0, 24); for (const s of [-1, 1]) c.bar('#3a3f44', [s * 0.42, 0.5, -0.07], [s * 0.42, 0.5, 0.07], 0.022); });
        const vung = nhom(k, 0, 0.7, 0.3, 1, (c) => { c.cyl('#8f999e', 0.4, 0.43, 0.04, 0, 0, 0, 24); c.ball('#3a3f44', 0, 0.07, 0, 0.05); });
        const b = nhom(k, 0, 0.3, 0.3, 1, (c) => M.cake(c, 0.44), luoi(mat(o(8, -0.68, -0.68, 0.68, 0.68), (x, y) => [x * 0.333, 0.185, y * 0.333]), n.da(n.anh((c) => thanhPham(n.id, c, n.b)))));
        const lua = nhom(k, 0, 0, 0.36, 1, (c) => M.fire(c, 0.24)); nhip(k, lua, (t) => { lua.scale.set(1 + sin(t * 11) * 0.06, 1 + sin(t * 8 + 1) * 0.14, 1); });
        k.glow(0, 0.1, 0.95, 0.42, '#ff9d3e', 1.3);
        nhip(k, b, (t, dt) => { u += dt; const mo = muot(u / 0.35) * (1 - muot((u - 3.1) / 0.4)), len = muot((u - 0.25) / 0.6) * (1 - muot((u - 2.6) / 0.5)); vung.position.set(mo * 0.62, 0.7 + mo * 0.34 + sin(t * 14) * 0.006 * (1 - mo), 0.3 - mo * 0.2); vung.rotation.z = -mo * 0.9; b.visible = len > 0.01; b.position.set(0, 0.36 + len * 0.86, 0.3 + len * 0.34); b.rotation.set(len * 1.05, sin(len * PI) * 0.8 + sin(t * 1.3) * 0.12 * len, 0); });
        return { rong: 2.35, cao: 1.6, y: 0.66 };
      },
      nhan() { if (u < 2.4) return ''; u = 0; sfx.pickup(); phat('chum', { to: 0.3, tre: 0.25 }); return noi(n, loi()); },
    };
  },
  'bao-li-xi'(n) {
    let u = 9, ben = 0; const loi = lan(['Bé: Cháu chúc ông mạnh khỏe, sống lâu trăm tuổi!', 'Ông: Ông chúc cháu hay ăn, chóng lớn, học giỏi!', 'Bé: Cháu cảm ơn ông ạ!', 'Ông: Nhớ khoanh tay chào khách nữa nhé!']);
    return {
      kich: '== nha sang\n@ be -0.66 0.35 cuoi dua q:42; ong 0.72 0.25 cuoi dua q:-42\n',
      them(k, ai) {
        const da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), g = nhom(k, 0, 0.6, 0.6, 0.23, null, luoi(mat(o(6, -0.63, -1, 0.63, 1), phang()), da), luoi(mat(o(6, -0.63, -1, 0.63, 1), (x, y) => [x, -y, -0.03]), da)), A = new Vector3(), Z = new Vector3();
        for (const m of ['#e5382c', '#f6c343', '#e86aa6']) { const b = giayBay(18, m, () => u - 0.7, () => [ben ? 0.6 : -0.6, 0.9, 0.6]); k.dust(b.n, 0.1, b.mau, () => [0, -5, 0], (p, i) => b.f(p, i)); }
        nhip(k, g, (t, dt) => { u += dt; const e = muot(u / 0.75), q = ben ? e : 1 - e; tay(ai[0], A); tay(ai[1], Z); A.lerp(Z, 0.12 + q * 0.76); g.position.set(A.x, A.y + 0.14 + sin(e * PI) * 0.34, A.z + 0.12); g.rotation.set(-0.1, sin(t * 0.9) * 0.2 + sin(e * PI) * 3 * (e < 1 ? 1 : 0), sin(t * 1.7) * 0.05); });
        return { rong: 2.0, cao: 1.35, y: 0.58 };
      },
      nhan() { if (u < 0.8) return ''; u = 0; ben = 1 - ben; sfx.right(); phat('chum', { to: 0.35, tre: 0.6 }); return noi(n, loi()); },
    };
  },
  'canh-dao'(n) {
    let u = 9; const loi = lan(['Hoa rơi như mưa xuân!', 'Bé: Chúc cả nhà năm mới vui vẻ!', 'Bạn: Đẹp quá, cho tớ một bông nhé!', 'Bé: Tớ treo thêm bao lì xì lên cành đây!']);
    return {
      kich: '== nha sang\n@ be -1.02 0.25 cuoi chi q:22; ban 1.05 0.2 cuoi reo q:-20\n',
      them(k) {
        const s = 0.66, T = 0.4; k.put(0, 0.25, 0, 1, (c) => { M.table(c, 0.9, 0.5, T, '#8a4a2c'); c.box('#e0402f', 0.5, 0.012, 0.52, 0, T + 0.05); });
        const m = n.b.o.lo ?? '#2f6fa8', NHANH: V3[][] = [[[0, -0.5, 0], [0.08, 0.1, 0.02], [-0.02, 0.5, 0], [-0.1, 0.88, 0.04]], [[0.04, -0.1, 0], [-0.3, -0.02, 0.1], [-0.68, 0.14, 0.14]], [[0.06, 0.08, 0], [0.3, 0.14, 0.12], [0.66, 0.26, 0.16]], [[0, 0.36, 0], [-0.26, 0.46, -0.06], [-0.52, 0.58, -0.04]], [[-0.02, 0.42, 0], [0.2, 0.54, -0.04], [0.42, 0.7, -0.02]]];
        const da = n.da(n.anh((c) => bong(c, giay(c, n.b.o.hoa), 0.96))), hoa = VITRI.map((p, i) => { const q = luoi(mat(o(4, -1, -1, 1, 1), phang((x, y) => 0.3 * min(1, x * x + y * y))), da); q.position.set(p[0], -p[1], 0.09 + (i % 3) * 0.03); q.scale.setScalar(0.17); q.rotation.set((i % 3) * 0.2 - 0.2, sin(i * 3) * 0.4, i); return q; });
        const g = nhom(k, 0, T + 0.06 + 1.02 * s, 0.25, s, (c) => { c.ball(m, 0, -0.78, 0, 0.32, 0.25, 0.32, 2); c.cyl(m, 0.15, 0.22, 0.2, 0, -0.62, 0, 18); c.ring('#fffdf6', 0.15, 0.02, 0, -0.42, 0); c.ring('#fffdf6', 0.32, 0.016, 0, -0.78, 0); NHANH.forEach((q, i) => c.rope('#6b4630', q, i ? 0.034 : 0.05, 0.018)); for (let i = 0; i < 14; i++) { const q = NHANH[i % 5], a = q[q.length - 1], z = q[q.length - 2], f = 0.2 + ((i * 7) % 10) / 14; c.ball(i % 3 ? '#a9c95b' : '#d8487a', a[0] + (z[0] - a[0]) * f, a[1] + (z[1] - a[1]) * f + 0.03, a[2] + (z[2] - a[2]) * f + 0.03, 0.028, 0.045, 0.028); } }, ...hoa);
        if (n.b.lop.mat) { const p = luoi(mat(o(8, -1.05, -1.05, 1.05, 0.45), phang(() => 0.2)), n.da(n.anh((c) => an(c, n.b, 'mat')))); p.castShadow = false; g.add(p); }
        const mau = MAUG[n.b.o.hoa] ?? '#f29bb7'; k.dust(34, 0.12, n.b.o.hoa === 'trang' ? '#fffdf6' : mau, () => [0, -5, 0], (p, i) => { const j = i / 3, e = u - (j % 9) * 0.12; if (e < 0 || e > 3.4) { p[i + 1] = -5; return; } const v = VITRI[j % 7]; p[i] = v[0] * s + sin(e * 2.4 + j) * 0.16 + (j % 5) * 0.03; p[i + 1] = max(0.02, T + 0.75 - v[1] * s - e * 0.52); p[i + 2] = 0.35 + sin(j) * 0.25 + cos(e * 2 + j) * 0.08; });
        nhip(k, g, (t, dt) => { u += dt; const r = max(0, 1 - u / 0.9); g.rotation.z = sin(t * 1.1) * 0.012 + sin(u * 22) * 0.05 * r; g.rotation.y = sin(t * 0.5) * 0.16; hoa.forEach((h, i) => { h.scale.setScalar(0.17 * (1 + sin(t * 1.6 + i) * 0.04 + sin(min(1, max(0, u - i * 0.05) / 0.5) * PI) * 0.22)); }); });
        return { rong: 2.4, cao: 1.95, y: 0.86 };
      },
      nhan() { u = 0; sfx.whoosh(); phat('chum', { to: 0.3, tre: 0.2 }); return loi(); },
    };
  },
  'day-phao'(n) {
    let u = 9, dem = 0; const loi = lan(['Đì đẹt! Đì đẹt! Đùng!', 'Bé: Pháo giấy kêu bằng miệng mới vui!', 'Bạn: Đẹt đẹt đẹt! Tết đến rồi!', 'Xác pháo hồng rơi kín cả sân!']);
    return {
      kich: '== san sang\n@ be -0.9 0.4 cuoi reo q:16; ban 0.92 0.36 cuoi reo q:-16\n',
      them(k) {
        k.put(0, 0.1, 0, 1, (c) => { for (const x of [-0.52, 0.52]) { c.bar('#a9713a', [x, 0, 0], [x, 2.06, 0], 0.045); c.box('#8a5a34', 0.2, 0.06, 0.2, x); } c.bar('#a9713a', [-0.66, 2.02, 0], [0.66, 2.02, 0], 0.045); c.ball('#f6c343', -0.68, 2.02, 0, 0.06); c.ball('#f6c343', 0.68, 2.02, 0, 0.06); });
        const da = n.da(n.anh((c) => phao(c, n.b))), g = nhom(k, 0, 1.98, 0.1, 1, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -1.2, 0], 0.013); c.ball('#f6c343', 0, -1.22, 0, 0.05); for (let i = 0; i < 7; i++) c.bar('#f6c343', [cos(i * 0.9) * 0.02, -1.24, sin(i * 0.9) * 0.02], [cos(i * 0.9) * 0.06, -1.5, sin(i * 0.9) * 0.06], 0.009); });
        const qua = Array.from({ length: 8 }, (_, i) => { const s = i % 2 ? 1 : -1, q = nhom(k, 0, 0, 0, 0.24, (c) => { c.cyl('#f6c343', 0.35, 0.35, 0.02, 0, 0.65, 0, 18); c.cyl('#f6c343', 0.35, 0.35, 0.02, 0, -0.66, 0, 18); c.bar('#5a3a26', [0, 0.66, 0], [0, 0.82, 0], 0.03); }, luoi(ong(0.36, -0.66, 0.64), da)); g.add(q); q.position.set(s * 0.16, -0.16 - floor(i / 2) * 0.28 - (s > 0 ? 0.06 : 0), 0.03 * s); q.rotation.z = s * 0.55; return q; });
        for (const [j, m] of ['#e5382c', '#f29bb7', '#f6c343'].entries()) { const b = giayBay(22, m, () => u, () => [0, 1.15 + j * 0.2, 0.25]); k.dust(b.n, 0.1, m, () => [0, -5, 0], (p, i) => b.f(p, i)); }
        nhip(k, g, (t, dt) => { u += dt; const r = max(0, 1 - u / 1.8); g.rotation.z = sin(t * 1.2) * 0.03 + sin(u * 9) * 0.22 * r; g.rotation.y = sin(t * 0.7) * 0.2; qua.forEach((q, i) => { const s = i % 2 ? 1 : -1; q.rotation.z = s * (0.55 + sin(u * 26 + i * 2) * 0.35 * r); }); });
        return { rong: 2.3, cao: 2.15, y: 0.98 };
      },
      nhan() { u = 0; dem++; for (let i = 0; i < 6; i++) phat('tre', { to: 0.8, tre: i * 0.11, cao: (i % 3) * 2 }); phat('trongcon', { to: 0.7, tre: 0.72 }); if (dem % 2) sfx.reo(); return loi(); },
    };
  },
  'dau-lan'(n) {
    let u = 9; const loi = lan(['Tùng cheng! Tùng cheng! Lân múa chào xuân!', 'Lân nhảy lên hái lộc kìa!', 'Ông: Gõ nhanh nữa cho lân nhảy nào!', 'Lân lắc đầu, chớp mắt chúc Tết cả xóm!']);
    return {
      kich: '== dinh sang\n@ be -0.55 0.5 cuoi reo q:14; ban 0.2 -0.35 cuoi reo; ong 1.28 0.05 cuoi danh q:-24\n+ trong 1.05 0.42 -16 0.95\n* dan-reo 7 0 -2.1 4.6\n',
      them(k, ai) {
        const mau = MAUG[n.b.o.mat] ?? '#e0402f', rau = n.b.o.rau ?? '#fffdf6', da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), dau = nhom(k, 0, 0, 0, 0.36, (c) => { c.box(mau, 1.5, 1.16, 1.0, 0, -0.66, -0.02); c.ball(mau, 0, 0.5, 0, 0.74, 0.3, 0.52, 2); for (let i = 0; i < 5; i++) c.ball('#2f9e6a', 0, 0.76 - abs(i - 1) * 0.07, 0.3 - i * 0.22, 0.1); for (let i = 0; i < 9; i++) c.bar(rau, [-0.6 + i * 0.15, -0.68, -0.4], [-0.62 + i * 0.155, -0.98, -0.44], 0.05, 0.02); }, luoi(mat(o(14, -1.06, -1.08, 1.06, 1.12), phang((x, y) => 0.6 - 0.16 * x * x - (y < -0.5 ? 0.1 : 0))), da));
        ai[0].nhomDau!.add(dau); dau.position.set(0, 0.2, 0.02);
        const minh = nhom(k, 0, 0, 0, 1, (c) => { c.sheet((q) => ['#f6c343', mau, '#fffdf6', mau][floor(q * 7.99) % 4], 16, 8, (q, w): V3 => { const z = (w - 0.5) * 2; return [z * 0.3, 0.1 - z * z * 0.36 + sin(q * PI) * 0.07, q]; }, true); }), A = new Vector3(), Z = new Vector3();
        nhip(k, minh, (t, dt) => { u += dt; const r = u < 2.6 ? sin(min(1, u / 0.3) * (PI / 2)) * (1 - muot((u - 2.2) / 0.4)) : 0, nh = abs(sin(t * 7)) * 0.2 * r; ai[0].root.position.y = nh; ai[1].root.position.y = abs(sin(t * 7 - 0.8)) * 0.1 * r; ai[0].root.position.x = -0.55 + sin(t * 2.4) * 0.14 * r; dau.rotation.set(sin(t * 7) * 0.24 * r + sin(t * 1.3) * 0.05, sin(t * 3.4) * 0.4 * r + sin(t * 0.8) * 0.12, sin(t * 5) * 0.18 * r); ai[0].root.updateWorldMatrix(true, true); dau.getWorldPosition(A); ai[1].root.getWorldPosition(Z); Z.y += 0.86; A.y += 0.08; minh.position.copy(A); minh.lookAt(Z); minh.scale.set(1, 1, max(0.3, A.distanceTo(Z))); });
        return { rong: 2.75, cao: 1.6, x: 0.18, y: 0.66 };
      },
      nhan() { u = 0; for (let i = 0; i < 6; i++) { phat('trongcon', { to: 0.7, tre: i * 0.36 }); if (i % 2) phat('chum', { to: 0.35, tre: i * 0.36 }); } const s = loi(); return s.startsWith('Ông') ? noi(n, s) : s; },
    };
  },
  'qua-con'(n) {
    let u = 9, dem = 0, xong = true; const X = 0.05, Y = 2.12, Zc = -1.35;
    return {
      kich: '== nui sang\n@ be -0.8 0.5 cuoi danh q:24; ban 0.95 0.35 cuoi reo q:-20\n',
      them(k, ai) {
        const cot = nhom(k, X, 0, Zc, 1, (c) => { c.bar(TRE, [0, 0, 0], [0, Y - 0.3, 0], 0.045, 0.03); for (let y = 0.3; y < 1.8; y += 0.3) c.ring('#a9803a', 0.045, 0.008, 0, y, 0); c.ring('#e5382c', 0.3, 0.035, 0, Y, 0, 0); c.ring('#f6c343', 0.25, 0.014, 0, Y, 0.01, 0); for (let i = 0; i < 5; i++) c.bar(TUA[i], [-0.2 + i * 0.1, Y - 0.32, 0], [-0.24 + i * 0.12, Y - 0.62, 0.02], 0.014); });
        const da = n.da(n.anh((c) => con(c, n.b))), cau = (s: number) => luoi(mat(o(12, -0.75, -0.75, 0.75, 0.75), (x, y) => [x, -y, s * sqrt(max(0, 0.56 - x * x - y * y))]), da), g = nhom(k, 0, 0, 0, 0.17, (c) => { c.rope('#c23a24', [[0, 0.7, 0], [0.1, 1.3, 0.1], [0, 1.9, 0]], 0.05); TUA.forEach((m, i) => { const a = (i - 2) * 0.5; for (const e of [-0.08, 0.08]) c.bar(m, [sin(a) * 0.7, -cos(a) * 0.7, e], [sin(a) * 1.2, -cos(a) * 1.55, e * 2], 0.05, 0.03); }); }, cau(1), cau(-1)), A = new Vector3(), B = new Vector3();
        nhip(k, g, (t, dt) => {
          u += dt / 0.85; const lac = sin(t * 1.7) * 0.2; cot.rotation.z = lac; tay(ai[0], A);
          if (u >= 1 && !xong) { xong = true; const lech = abs(sin(-lac) * Y); if (lech < 0.24) { dem++; n.bao(dem > 1 ? `Còn bay qua vòng! Bé trúng ${dem} lần rồi!` : 'Trúng rồi! Còn bay qua vòng!'); sfx.right(); sfx.clap(); } else { n.bao('Sượt mất rồi! Đợi vòng đứng giữa hãy ném nhé!'); sfx.scoop(); } }
          if (u < 1) { B.set(X, Y, Zc); g.position.lerpVectors(A, B, u); g.position.y += sin(u * PI) * 0.55; g.rotation.z = -u * TAU * 1.5; } else if (u < 1.9) { const e = u - 1; g.position.set(X + e * 0.2, max(0.12, Y + 0.3 * e - 3.2 * e * e), Zc - e * 1.2); g.rotation.z = e * 6; } else { g.position.set(A.x + sin(t * 6) * 0.12, A.y + 0.12 + cos(t * 6) * 0.08, A.z + 0.1); g.rotation.z = sin(t * 6) * 0.4; }
        });
        return { rong: 2.5, cao: 2.55, y: 1.14 };
      },
      nhan() { if (u < 1.9) return ''; u = 0; xong = false; if (!phat('vut')) sfx.whoosh(); return 'Còn bay lên này!'; },
    };
  },
  'neu-nho'(n) {
    let u = 9; const loi = lan(['Leng keng! Leng keng! Khánh reo rồi!', 'Bạn: Quỷ con nghe tiếng khánh, chạy mất dép!', 'Bé: Nhà mình có cây nêu, chẳng sợ gì!', 'Gió xuân về trên ngọn nêu!']);
    return {
      kich: '== san sang\n@ be -0.92 0.45 cuoi reo q:16; ban 0.9 0.42 cuoi chi q:-16\n',
      them(k) {
        const CN: V3[] = [[0, 0, 0], [0, 1.4, 0], [0.03, 1.95, 0], [0.16, 2.3, 0], [0.4, 2.5, 0], [0.68, 2.5, 0]];
        const g = nhom(k, -0.12, 0, -0.5, 1, (c) => { c.cyl('#a07a4a', 0.2, 0.3, 0.12, 0, 0, 0, 14); c.rope('#8fae4a', CN, 0.05, 0.016); for (let y = 0.3; y < 1.9; y += 0.32) c.ring('#5f7f34', 0.048, 0.008, 0, y, 0); c.ring(TRE, 0.4, 0.022, 0.02, 1.84, 0); for (const a of [0, PI / 2]) c.bar(TRE, [0.02 - cos(a) * 0.4, 1.84, -sin(a) * 0.4], [0.02 + cos(a) * 0.4, 1.84, sin(a) * 0.4], 0.01); c.soft(() => { for (let i = 0; i < 16; i++) { const q = CN[3 + (i % 3)], a = i * 1.9; c.cone('#6fae4c', 0.045, 0.34, q[0] + cos(a) * 0.12, q[1] - 0.1 + sin(a) * 0.1, sin(a * 2) * 0.12, 4, 0.4 * sin(a), -a); } for (let i = 0; i < 7; i++) c.cone('#4f8a45', 0.035, 0.4, 0.02 + cos(i) * 0.08, 1.92, sin(i) * 0.08, 4, sin(i) * 0.6, cos(i) * -0.6); }); });
        const treo = (x: number, y: number, z: number, dat: (c: Clay) => void) => { const q = nhom(k, 0, 0, 0, 1, dat); g.add(q); q.position.set(x, y, z); return q; };
        const mon = [treo(-0.36, 1.84, 0.06, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.2, 0], 0.008); c.rope('#b5552f', [[-0.13, -0.32, 0], [-0.08, -0.22, 0], [0, -0.19, 0], [0.08, -0.22, 0], [0.13, -0.32, 0]], 0.03); }), treo(0.4, 1.84, 0.06, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.18, 0], 0.008); c.ball('#f0803c', 0, -0.28, 0, 0.14, 0.08, 0.05, 2); c.tri('#f0803c', [0.12, -0.28, 0], [0.24, -0.18, 0], [0.24, -0.38, 0], true); c.ball('#2b1d15', -0.09, -0.26, 0.045, 0.016); }), treo(0.02, 1.84, 0.4, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.16, 0], 0.008); c.cone('#f2c14a', 0.07, 0.14, 0, -0.3, 0, 12); c.ball('#c9973f', 0, -0.32, 0, 0.025); }), treo(0.02, 1.84, -0.4, (c) => { c.bar('#c23a24', [0, 0, 0], [0, -0.14, 0], 0.008); c.cyl(TRE, 0.1, 0.07, 0.1, 0, -0.26, 0, 10); c.ball('#4f8a45', 0, -0.16, 0, 0.06); })];
        const ph = nhom(k, 0, 0, 0, 0.42, (c) => { c.bar(TRE, [-0.36, 0, 0], [0.36, 0, 0], 0.03); }, luoi(mat(o(10, -0.34, -0.96, 0.34, 0.86), (x, y) => [x, -y - 0.96, sin(y * 3.4) * 0.06]), n.da(n.anh((c) => { c.save(); c.beginPath(); c.rect(-0.34, -0.96, 0.68, 1.8); c.fillStyle = giay(c, n.b.o.phuon ?? 'do'); c.fill(); c.clip(); an(c, n.b, 'mat'); c.restore(); })))); g.add(ph); ph.position.set(0.68, 2.44, 0.02);
        const quy = nhom(k, 1.9, 0, -1.7, 0.5, (c) => { c.ball('#6b7fb8', 0, 0.42, 0, 0.34, 0.4, 0.3, 2); for (const s of [-1, 1]) { c.cone('#f2c14a', 0.07, 0.2, s * 0.16, 0.74, 0, 8, 0, -s * 0.3); c.ball('#fffdf6', s * 0.13, 0.52, 0.26, 0.09, 0.11, 0.05); c.ball('#2b1d15', s * 0.12, 0.5, 0.31, 0.04, 0.05, 0.02); c.bar('#6b7fb8', [s * 0.12, 0.12, 0], [s * 0.14, 0, 0.05], 0.06); c.bar('#6b7fb8', [s * 0.3, 0.44, 0], [s * 0.44, 0.66, 0.05], 0.05); } c.ball('#7a1f1c', 0, 0.32, 0.29, 0.07, 0.05, 0.03); }); quy.castShadow = false;
        nhip(k, g, (t, dt) => { u += dt; const r = max(0, 1 - u / 2.6); g.rotation.z = sin(t * 1.1) * 0.012 - 0.05 * r + sin(u * 6) * 0.03 * r; mon.forEach((q, i) => { q.rotation.z = sin(t * 1.8 + i) * 0.08 + sin(u * 11 + i) * 0.5 * r; q.rotation.x = cos(t * 1.4 + i) * 0.06; }); ph.rotation.y = sin(t * 0.9) * 0.3 + sin(u * 8) * 0.5 * r; ph.rotation.z = 0.05 + 0.3 * r; const chay = u < 4 ? muot((u - 0.25) / 1.1) : 1 - muot((u - 4) / 1.4); quy.position.set(1.16 + chay * 2.6, abs(sin(t * (chay > 0.02 && chay < 0.98 ? 16 : 2))) * (chay > 0.02 && chay < 0.98 ? 0.14 : 0.03), -1.25 - chay * 0.4); quy.rotation.y = chay > 0.02 && chay < 0.98 && u < 4 ? 1.2 : -0.4; });
        return { rong: 2.7, cao: 2.75, y: 1.24 };
      },
      nhan() { u = 0; sfx.whoosh(); for (let i = 0; i < 4; i++) phat('chum', { to: 0.4, tre: 0.15 + i * 0.3, cao: 5 + (i % 2) * 3 }); return loi(); },
    };
  },
  'mam-ngu-qua'(n) {
    let quay = 0; const nam = n.b.o.mien === 'nam', loi = lan(nam ? ['Ông: Mãng cầu, dừa, đu đủ, xoài: trong Nam ước cầu vừa đủ xài!', 'Bé: Sung bé tí mà sum suê ông ạ!', 'Ông: Mâm miền Nam ít bày chuối lắm cháu ạ.', 'Bạn: Quả nào cũng tròn, thích quá!'] : ['Ông: Nải chuối như bàn tay nâng các quả khác.', 'Bé: Quả bưởi to nhất cháu đặt ở giữa!', 'Ông: Năm quả, năm màu, mong nhà mình đủ đầy.', 'Bé: Quất bé tí cháu nặn mỏi cả tay!']);
    return {
      kich: `== nha sang\n@ be -1.0 0.25 cuoi chi q:22; ${nam ? 'ban 1.62 -0.3 cuoi q:-24; ' : ''}ong 1.02 0.15 vui q:-22\n`,
      them(k) {
        const s = 0.46, T = 0.42; k.put(0, 0.3, 0, 1, (c) => { M.table(c, 1.0, 0.6, T, '#8a4a2c'); c.box('#e0402f', 0.56, 0.012, 0.62, 0, T + 0.05); });
        const ds = n.b.nan.length ? n.b.nan : MAM[n.b.o.mien ?? 'bac'].net, g = nhom(k, 0, T + 0.06 + 0.94 * s, 0.3, s, (c) => { c.cyl('#8f2a1a', 0.26, 0.4, 0.34, 0, -0.94, 0, 20); c.cyl('#a8301f', 0.92, 0.8, 0.08, 0, -0.62, 0, 28); c.ring('#f2c14a', 0.92, 0.03, 0, -0.54, 0); ds.forEach((q, i) => { const z = ((i * 5) % 7) * 0.045 - 0.13, a: V3 = [q.a[0], -q.a[1], z], b: V3 = [q.b[0], -q.b[1], z]; c.ball(q.mau, ...a, q.r, q.r, q.r, 2); if (q.a !== q.b && (q.a[0] !== q.b[0] || q.a[1] !== q.b[1])) { c.bar(q.mau, a, b, q.r, q.r, 12); c.ball(q.mau, ...b, q.r, q.r, q.r, 2); } }); });
        if (n.b.lop.mat) { const p = luoi(mat(o(8, -1.05, -1.05, 1.05, 0.7), phang(() => 0.34)), n.da(n.anh((c) => an(c, n.b, 'mat')))); p.castShadow = false; g.add(p); } let goc = 0;
        nhip(k, g, (t, dt) => { quay *= exp(-dt * 0.9); goc += quay * dt; g.rotation.y = sin(t * 0.6) * 0.22 + goc; }); return { rong: 2.45, cao: 1.6, y: 0.7 };
      },
      nhan() { quay = 5.65; sfx.right(); return noi(n, loi()); },
    };
  },
};
