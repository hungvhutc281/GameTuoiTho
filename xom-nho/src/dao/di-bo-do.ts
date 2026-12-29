// Đồ cầm tay của cả bọn trong trò Đi bộ quanh làng: mỗi bạn một thứ quen thuộc, đêm thì đổi sang đèn. Kèm mẹt quà lúc ngồi nghỉ và lá cờ đích lúc đua.
import { Vector3, type Object3D } from 'three';
import type { Clay } from '../stories/clay.ts';
import { LECH_TAY, type Dao } from './dao.ts';
import { TAM_TAY, TRE, buongTay, namTay, type Cam, type Kit, type Mon } from './do-cam.ts';

const { PI, sin, cos, min, max, abs } = Math, TAU = PI * 2;

const CHONG = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0'];
/** Cánh chong chóng gấp giấy, quay quanh trục z. */
const canhCC = (c: Clay) => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, k = cos(a), s = sin(a), p = (x: number, y: number, z: number): [number, number, number] => [x * k - y * s, x * s + y * k, z]; c.tri(CHONG[i], p(0, 0, 0.012), p(0.15, 0.005, 0), p(0.12, 0.1, 0.035), true); c.tri(CHONG[(i + 1) % 4], p(0, 0, 0.012), p(0.12, 0.1, 0.035), p(0.03, 0.05, 0.03), true); } c.ball('#fffdf6', 0, 0, 0.02, 0.016, 0.016, 0.016, 1); };
const boHoa = (c: Clay) => { const M = ['#f29bb7', '#fffdf6', '#f6c343', '#e86aa6', '#c9a0e0', '#fffdf6', '#f6c343']; M.forEach((m, i) => { const a = i * 2.4, r = i ? 0.05 + (i % 3) * 0.014 : 0, x = cos(a) * r, z = sin(a) * r, y = 0.17 + (i % 3) * 0.025; c.bar('#5f8f3c', [x * 0.2, -0.07, z * 0.2], [x, y, z], 0.005); for (let j = 0; j < 5; j++) { const b = (j / 5) * TAU; c.ball(m, x + cos(b) * 0.021, y, z + sin(b) * 0.021, 0.016, 0.009, 0.016, 1); } c.ball('#e8a83a', x, y + 0.006, z, 0.011, 0.009, 0.011, 1); }); for (let i = 0; i < 4; i++) c.ball('#6f9f45', cos(i * 1.6) * 0.04, 0.07, sin(i * 1.6) * 0.04, 0.016, 0.05, 0.009, 1); };
const bapNgo = (c: Clay) => { c.cyl('#f2c140', 0.022, 0.03, 0.15, 0, -0.02, 0, 10); c.ball('#f2c140', 0, 0.13, 0, 0.022, 0.026, 0.022, 1); c.soft(() => { for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + (j % 2) * 0.35, r = 0.03 - j * 0.0012; c.ball(i % 4 === 0 && j > 2 ? '#8a5a22' : '#f7d25c', cos(a) * r, 0.004 + j * 0.021, sin(a) * r, 0.0075, 0.009, 0.0075, 1); } }); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; c.rope('#a9bf62', [[cos(a) * 0.02, -0.02, sin(a) * 0.02], [cos(a) * 0.045, -0.055, sin(a) * 0.045], [cos(a) * 0.05, -0.11, sin(a) * 0.05]], 0.014, 0.005); } };
/** Lá sen cầm cuống che trên đầu như cái ô. */
const laSen = (c: Clay) => { c.rope('#5f8f3c', [[0, -0.12, 0], [0.01, 0.3, 0.01], [0, 0.62, 0]], 0.011, 0.009); const n = 14, R = 0.44; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, r1 = R * (1 + 0.06 * sin(i * 2.1)), r2 = R * (1 + 0.06 * sin((i + 1) * 2.1)), y1 = 0.6 + 0.035 * sin(i * 1.7), y2 = 0.6 + 0.035 * sin(((i + 1) % n) * 1.7), g: [number, number, number] = [0, 0.64, 0]; c.tri(i % 2 ? '#6fa24a' : '#79ad52', g, [cos(a) * r1, y1, sin(a) * r1], [cos(b) * r2, y2, sin(b) * r2], true); c.bar('#9cc56f', [0, 0.645, 0], [cos(a) * r1 * 0.94, y1 + 0.008, sin(a) * r1 * 0.94], 0.004, 0.002); } };
const banhDa = (c: Clay) => { c.cyl('#e9cf98', 0.13, 0.13, 0.01, 0, -0.005, 0, 18); c.soft(() => { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.12 * Math.sqrt((i + 0.5) / 40); c.ball(i % 5 ? '#4a3524' : '#f7e9c4', cos(a) * r, 0.007, sin(a) * r, 0.0055, 0.003, 0.0045, 1); } }); for (let i = 0; i < 6; i++) c.ball('#d9b06a', cos(i * 1.05) * 0.07, 0.004, sin(i * 1.05) * 0.07, 0.03, 0.007, 0.026, 1); };
const bupBe = (c: Clay) => { c.ball('#f3cfa8', 0, 0.13, 0, 0.05, 0.052, 0.048, 2); c.ball('#3a2a20', 0, 0.148, -0.01, 0.053, 0.047, 0.049, 1); for (const s of [-1, 1]) { c.ball('#3a2a20', s * 0.055, 0.125, -0.005, 0.017, 0.03, 0.017, 1); c.ball('#e5382c', s * 0.053, 0.15, 0, 0.011, 0.008, 0.011, 1); c.ball('#2a1a12', s * 0.018, 0.132, 0.046, 0.0055, 0.007, 0.004, 1); c.bar('#f3cfa8', [s * 0.035, 0.06, 0], [s * 0.09, 0.025, 0.02], 0.011); c.bar('#f3cfa8', [s * 0.02, -0.05, 0], [s * 0.025, -0.11, 0.01], 0.012); } c.ball('#e0566a', 0, 0.112, 0.048, 0.009, 0.004, 0.003, 1); c.cone('#e86a8a', 0.068, 0.16, 0, -0.07, 0, 12); c.cyl('#fffdf6', 0.066, 0.07, 0.012, 0, -0.07, 0, 12); };
/** Gậy tre vắt vai, đầu gậy buộc tay nải vải đỏ. */
const tayNai = (c: Clay) => { c.bar('#c49a48', [0, -0.1, 0.22], [0, 0.2, -0.5], 0.014); for (const k of [0.2, 0.5, 0.8]) c.ball('#a57d34', 0, -0.1 + 0.3 * k, 0.22 - 0.72 * k, 0.017, 0.014, 0.012, 1); c.at(0, 0.05, -0.47, 0, 1, () => { c.ball('#c9503a', 0, 0, 0, 0.098, 0.088, 0.098, 2); c.soft(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.05 - i * 0.013, r = Math.sqrt(max(0, 1 - (y / 0.088) ** 2)) * 0.097; c.ball('#fbeedd', cos(a) * r, y, sin(a) * r, 0.01, 0.01, 0.01, 1); } }); c.cyl('#a83a28', 0.024, 0.032, 0.03, 0, 0.08, 0, 8); for (const s of [-1, 1]) c.cone('#c9503a', 0.026, 0.085, s * 0.035, 0.11, 0, 6, 0, -s * 0.9); }); };
/** Đèn cầm tay ban đêm: que tre, dây treo, thân đèn sáng. */
const denSao = (mau: string, giua: string) => (c: Clay) => { c.bar(TRE, [0, -0.14, -0.02], [0, 0.42, 0.215], 0.01); c.at(0, 0.47, 0.22, 0, 1, () => { const P = Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i / 10) * TAU, r = i % 2 ? 0.075 : 0.19; return [cos(a) * r, -sin(a) * r] as const; }); for (const z of [-1, 1]) for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; c.tri(i % 2 ? mau : giua, [0, 0, z * 0.05], [a[0], a[1], z * 0.006], [b[0], b[1], z * 0.006], true); } for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; c.bar('#b98f45', [a[0], a[1], 0], [b[0], b[1], 0], 0.005); } }); };
const denLong = (mau: string) => (c: Clay) => { c.bar(TRE, [0, -0.12, -0.02], [0, 0.3, 0.28], 0.01); c.bar('#5a4632', [0, 0.3, 0.28], [0, 0.17, 0.28], 0.004); c.soft(() => { for (let i = 0; i < 6; i++) c.ball(i % 2 ? mau : '#ffb87a', 0, 0.06, 0.28, 0.105 - 0.0006 * i, 0.105, 0.105 - 0.0006 * i, 2); }); for (const y of [0.155, -0.045]) c.cyl('#3a2a20', 0.05, 0.05, 0.018, 0, y - 0.009, 0.28, 12); for (let i = 0; i < 5; i++) c.bar('#f6c343', [(i - 2) * 0.012, -0.05, 0.28], [(i - 2) * 0.014, -0.15, 0.28], 0.004); };

interface Do { ve: (c: Clay) => void; /** Tay phải: ra trước, xoay, dang ngang. */ tay: [number, number, number]; /** Lệch so với lòng bàn tay, tính theo hướng người. */ o?: [number, number, number]; g?: [number, number, number]; quay?: boolean; /** Màu quầng sáng của đèn, và đèn nằm cao, trước tay bao nhiêu. */ sang?: string; cao?: number; truoc?: number }
const NGAY: Record<string, Do> = {
  'be': { ve: tayNai, tay: [-1.05, 0, -0.1], o: [0, 0.02, 0] },
  'Tôm': { ve: (c) => { c.bar(TRE, [0, -0.1, -0.05], [0, 0.27, 0.09], 0.009); }, tay: [-0.62, 0, -0.16], quay: true }, 'Hoa': { ve: boHoa, tay: [-0.38, 0, 0.06], g: [0.3, 0, 0.1] },
  'Tèo': { ve: bapNgo, tay: [-0.85, 0, 0.12], g: [-0.35, 0, 0.3] }, 'Na': { ve: laSen, tay: [-0.75, 0, -0.12], o: [0.02, 0.04, 0], g: [-0.2, 0, -0.06] },
  'Cu Tí': { ve: banhDa, tay: [-0.55, 0, 0.1], o: [0, 0.07, 0.05], g: [1.1, 0, 0.1] }, 'Bống': { ve: bupBe, tay: [-0.42, 0, 0.42], o: [0.06, 0.05, 0.03] },
};
const den = (ve: (c: Clay) => void, sang: string, cao: number, truoc: number): Do => ({ ve, tay: [-0.72, 0, -0.16], sang, cao, truoc });
const DEM: Record<string, Do> = {
  'be': den(denSao('#ff5a3c', '#ffd23f'), '#ffc46a', 0.47, 0.22), 'Tôm': den(denSao('#3fae6a', '#ffe08a'), '#d8f08a', 0.47, 0.22), 'Hoa': den(denLong('#ff7a4a'), '#ffb06a', 0.06, 0.28), 'Tèo': NGAY['Tèo'], 'Na': den(denLong('#f2607a'), '#ff9a8a', 0.06, 0.28),
  'Cu Tí': den(denSao('#4a8fe0', '#ffe08a'), '#a8cfff', 0.47, 0.22), 'Bống': NGAY['Bống'],
};

/** Đồ của một người. Nắm tay hay ngồi nghỉ thì cất đi, tay để làm việc khác. */
export function doCam(d: Kit, lay: () => Dao | null, c0: Cam, viec: Pick<Mon, 'kich' | 'phu'>): Mon {
  const o = (d.dem ? DEM : NGAY)[c0.chinh ? 'be' : c0.ten] ?? NGAY['Hoa'], g = d.nhom(1, d.nan(o.ve)); g.rotation.order = 'YXZ'; let canh: Object3D | null = null, goc = 0; if (o.quay) { canh = d.nan(canhCC); canh.position.set(0, 0.27, 0.105); g.add(canh); }
  const sang = o.sang ? d.quang(o.sang, 0.5) : null, Q = new Vector3();
  return {
    ...viec,
    tu(c) {
      buongTay(c); const D = lay(); if (!D || D.nghi || (D.xemGi?.toi && c.v < 0.25)) return; const T = c.ng.tay;
      if (D.hangTay) { const L = D.kit.doan, x = (q: Cam) => (q === D.be ? 0 : LECH_TAY[L.indexOf(q) % 5]), s = sin(D.kit.t * 4.2) * 0.2 * min(1, 0.25 + D.be.v * 0.35); for (const q of [D.be, ...L]) if (abs(abs(x(q) - x(c)) - TAM_TAY) < 0.05) namTay(c, q, s); return; }
      T[0].rotation.set(o.tay[0] + sin(d.t * 2.2 + c.so) * 0.04, o.tay[1], o.tay[2]);
    },
    tick(c) {
      const D = lay(), an = !!D && (D.hangTay || !!D.nghi || (!!D.xemGi?.toi && c.v < 0.25 && !o.sang)); g.visible = !an && c.ng.root.visible; if (sang) sang.m.visible = g.visible; if (!g.visible) return;
      const l = o.o ?? [0, 0, 0]; d.huong(c, l[0], l[1], l[2], Q); g.position.copy(c.P).add(Q); const r = o.g ?? [0, 0, 0]; g.rotation.set(r[0] + sin(d.t * 2 + c.so) * 0.03, c.h + r[1], r[2] + sin(d.t * 1.6 + c.so * 2) * 0.035);
      if (canh) canh.rotation.z = goc += d.dt * (1.2 + c.v * 6.5);
      if (sang) { d.huong(c, 0, o.cao!, o.truoc!, Q).add(g.position); sang.dat(Q, 0.3 + sin(d.t * 8 + c.so * 3) * 0.04); if (c.chinh) d.den(c, Q, o.sang!); }
    },
  };
}

/** Mẹt quà bày giữa vòng lúc cả bọn ngồi nghỉ: bánh đa, khoai nướng, ấm nước. */
export const metQua = (d: Kit) => { const m = d.vat((c) => { c.cyl(TRE, 0.34, 0.3, 0.05, 0, 0, 0, 20); c.cyl('#e6cf96', 0.31, 0.31, 0.012, 0, 0.045, 0, 20); c.ring('#a9803c', 0.33, 0.014, 0, 0.05, 0); c.at(-0.11, 0.075, 0.06, 0, 1, () => banhDa(c)); c.at(-0.1, 0.09, 0.05, 1, 0.94, () => banhDa(c)); [[0.12, 0.09, 0.4], [0.18, 0, 1.3], [0.08, -0.02, 2.2]].forEach(([x, z, a]) => { c.at(x, 0.085, z, a, 1, () => { c.ball('#8a4a5a', 0, 0, 0, 0.066, 0.032, 0.034, 1); c.ball('#f2b84a', 0.052, 0.004, 0, 0.022, 0.026, 0.026, 1); }); }); c.at(0.02, 0.057, -0.17, 0, 1, () => { c.ball('#8a4a34', 0, 0.06, 0, 0.07, 0.06, 0.07, 1); c.cyl('#6b3a28', 0.03, 0.035, 0.02, 0, 0.11, 0, 10); c.rope('#8a4a34', [[0.06, 0.06, 0], [0.1, 0.09, 0], [0.125, 0.12, 0]], 0.014, 0.008); }); }); m.visible = false; return m; };
/** Vạch vôi và hai lá cờ đuôi nheo ở đích lúc đua. */
export const coDich = (d: Kit) => { const m = d.vat((c) => { for (let i = 0; i < 14; i++) c.box('#fffdf6', 0.3, 0.012, 0.13, (i - 6.5) * 0.37, 0.03, i % 2 ? 0.07 : -0.07); for (const s of [-1, 1]) { c.bar(TRE, [s * 2.65, 0, 0], [s * 2.65, 1.9, 0], 0.022, 0.016); c.tri('#e5382c', [s * 2.65, 1.88, 0], [s * 2.65, 1.42, 0], [s * 2.65 - s * 0.62, 1.63, 0.04], true); c.tri('#ffd23f', [s * 2.65, 1.79, 0.012], [s * 2.65, 1.52, 0.012], [s * 2.65 - s * 0.36, 1.64, 0.04], true); } }); m.visible = false; return m; };
/** Đôi dép đứt quai đặt trước mặt bạn đang ngồi. */
export const depDut = (d: Kit) => { const m = d.vat((c) => { c.box('#c98a3a', 0.09, 0.02, 0.2, 0, 0.01, 0); c.ball('#c98a3a', 0, 0.02, 0.1, 0.045, 0.011, 0.045, 1); c.rope('#5a3a24', [[0.035, 0.03, -0.02], [0.03, 0.06, 0.04], [0.07, 0.035, 0.1]], 0.008); c.rope('#5a3a24', [[-0.035, 0.03, -0.02], [-0.02, 0.055, 0.03], [0, 0.03, 0.075]], 0.008); }); m.visible = false; return m; };
