// Đất ở xa hai bên đường làng: ruộng ô bàn cờ, xóm nhà, sông, bờ tre, ao. Đứng dưới đất thì sương che mất, chỉ hiện khi nhìn từ trên con diều xuống.
// Nặn thô cho nhẹ: cả ô 96 mét chỉ một lưới, bày lặp lại nối nhau dọc theo đường.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, Points, PointsMaterial, type Object3D } from 'three';
import { Clay, type V3 } from '../stories/clay.ts';
import * as M from '../stories/models.ts';
import { NGOI } from '../stories/models.ts';
import type { Vung } from './duong-lang/canh.ts';
import { anhQuang } from './duong-lang/troi-dem.ts';
import { luoi } from './duong-lang/vat-lieu.ts';
import { hat } from './tron-tim-xom/mon.ts';

const { PI, sin, cos, floor, abs } = Math, TAU = PI * 2;
/** Một ô dài bao nhiêu mét, và đất trải ra mỗi bên bao xa. */
const DAI = 96, XA = 156, LE = 2.75;
type R = () => number;
const o4 = (c: Clay, m: string, x0: number, x1: number, y: number, z0: number, z1: number) => c.quad(m, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
const LUA = ['#86a24a', '#9fb34a', '#a9b84c', '#8fb657', '#9ccf4f', '#c8b645', '#d9c054', '#b9bf4e'], VUON = ['#8fb657', '#87ae50', '#98be5e', '#7fa84a'];

/** Nhà nhìn từ xa: tường, mái dốc hai bên, sân gạch trước nhà. */
const nhaXa = (c: Clay, den: V3[], x: number, y: number, z: number, g: number, w: number, la: boolean, san = '#d9b48a') => c.at(x, y, z, g, 1, () => {
  const d = w * 0.62, h = w * 0.36, m = la ? '#b98f45' : NGOI, H = h + w * (la ? 0.42 : 0.32), W = w * 0.62, D = d * 0.78; o4(c, san, -W, W, 0.05, D + 2.6, -D); c.box(la ? '#c9a06a' : '#ecd9b0', w, h, d);
  for (const q of [1, -1]) c.quad(q > 0 ? m : la ? '#a9803c' : '#a8432e', [-q * W, h - 0.05, q * D], [q * W, h - 0.05, q * D], [q * W * 0.72, H, 0], [-q * W * 0.72, H, 0], true); for (const q of [1, -1]) c.tri(la ? '#a9803c' : '#b9523a', [q * W, h - 0.05, q * D], [q * W, h - 0.05, -q * D], [q * W * 0.72, H, 0], true);
  c.box('#4a3020', w * 0.2, h * 0.76, 0.04, 0, 0, d / 2); den.push(c.diem((c.size % 3) - 1, 2.1, D + 1.4));
});
const cay = (c: Clay, r: R, x: number, y: number, z: number, s = 1) => { const k = r(), m = ['#5a9a48', '#6fa84c', '#4f8f47', '#7fb052'][floor(r() * 4)]; if (k < 0.62) { c.ball(m, x, y + 2.1 * s, z, 1.7 * s, 1.5 * s, 1.7 * s, 0); c.ball(m, x + 1.1 * s, y + 1.6 * s, z + 0.7 * s, 1.1 * s, 1 * s, 1.1 * s, 0); } else { const h = (4 + r() * 1.6) * s; c.bar('#b9a27c', [x, y, z], [x, y + h, z], 0.12, 0.09, 4); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + k; c.tri(i % 2 ? '#6fa84c' : '#5d9448', [x + cos(a + 1.5) * 0.2, y + h, z + sin(a + 1.5) * 0.2], [x + cos(a - 1.5) * 0.2, y + h, z + sin(a - 1.5) * 0.2], [x + cos(a) * 2.1 * s, y + h - 0.7, z + sin(a) * 2.1 * s], true); } } };
const treXa = (c: Clay, r: R, x: number, y: number, z: number) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); c.ball(i % 2 ? '#7fa84a' : '#8fb552', x + cos(a) * 1.1, y + 2.6 + r(), z + sin(a) * 1.1, 1.1, 2.6, 1.1, 0); } };
const ao = (c: Clay, x: number, y: number, z: number, rx: number, rz: number) => { const N = 14, v = (k: number, m: string, h: number) => { for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU; c.tri(m, [x, y + h, z], [x + cos(b) * rx * k, y + h, z + sin(b) * rz * k], [x + cos(a) * rx * k, y + h, z + sin(a) * rz * k]); } }; v(1.08, '#a98a5c', 0.06); v(1, '#5fb3b8', 0.1); v(0.62, '#79c4c4', 0.13); };
/** Dải ruộng từ `x0` ra tới `x1` ở bên `s`: từng thửa một màu, giữa các thửa là bờ ruộng. */
const ruongXa = (c: Clay, r: R, s: number, x0: number, x1: number, y: number, chua: (x: number, z: number) => boolean) => {
  const q = (m: string, a: number, b: number, h: number, z0: number, z1: number) => o4(c, m, s > 0 ? a : -b, s > 0 ? b : -a, y + h, z0, z1); for (let z = 0; z < DAI; z += 24) q('#a3a552', x0, x1, 0, -z, -z - 24);
  for (let x = x0, n = 0; x < x1 - 4; n++) { const w = Math.min(x1 - x, 11 + r() * 9), so = r() < 0.5 ? 6 : 8, L = DAI / so; for (let i = 0; i < so; i++) { const z = -i * L, u = r(); if (chua(s * (x + w / 2), z - L / 2)) { q(VUON[floor(r() * 4)], x, x + w, 0.03, z, z - L); continue; } const nuoc = u < 0.13, m = nuoc ? '#74bcc4' : u < 0.2 ? '#a98350' : LUA[floor(r() * 8)]; for (let k = 0; k < 4; k++) q(k % 2 ? m : nuoc ? '#86cad0' : LUA.includes(m) && k ? LUA[(LUA.indexOf(m) + 1) % 8] : m, x + 0.35 + ((w - 0.7) * k) / 4, x + 0.35 + ((w - 0.7) * (k + 1)) / 4, 0.05, z - 0.35, z - L + 0.35); } x += w; if (n % 3 === 1 && x < x1 - 6) { q('#cf9f6a', x, x + 1.8, 0.04, 0, -DAI); x += 1.8; } }
};
/** Xóm nhà: `n` nóc rải trong ô chữ nhật, xen cây và lũy tre. */
const xom = (c: Clay, r: R, den: V3[], x0: number, x1: number, y: number, z0: number, z1: number, cot: number, hang: number) => {
  const W = (x1 - x0) / cot, L = (z1 - z0) / hang; for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) { const x = x0 + (i + 0.5) * W + (r() - 0.5) * W * 0.28, z = -(z0 + (j + 0.5) * L + (r() - 0.5) * L * 0.25), k = r(); if (k < 0.12) { ao(c, x, y, z, Math.min(W, L) * 0.34, Math.min(W, L) * 0.27); treXa(c, r, x + W * 0.32, y, z); continue; } nhaXa(c, den, x, y, z, floor(r() * 4) * (PI / 2) + (r() - 0.5) * 0.3, 5 + r() * 2, k < 0.42); cay(c, r, x + W * 0.38, y, z + (r() - 0.5) * L * 0.5, 0.9 + r() * 0.5); if (r() < 0.7) cay(c, r, x - W * 0.36, y, z - L * 0.36, 0.8 + r() * 0.6); if (r() < 0.35) treXa(c, r, x, y, z + L * 0.44); }
};
/** Lòng sông chảy dọc đường, từ `x0` tới `x1` về bên trái, có thuyền và sóng. */
const songXa = (c: Clay, r: R, den: V3[], x0: number, x1: number, y: number) => {
  for (let z = 0; z < DAI; z += 24) { const n = 5; for (let k = 0; k < n; k++) o4(c, ['#5fb3bd', '#67bac3', '#58aab6', '#62b6bf', '#6cc0c8'][(k + z / 24) % 5], x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n, y, -z, -z - 24); } o4(c, '#dcc88e', x0 - 4, x0, y + 0.02, 0, -DAI);
  for (let i = 0; i < 46; i++) { const x = x0 + 2 + r() * (x1 - x0 - 4), z = -r() * DAI, l = 1.2 + r() * 2.6; o4(c, '#a8dde0', x, x + 0.14, y + 0.03, z, z - l); }
  for (let i = 0; i < 3; i++) { const x = x0 + (x1 - x0) * (0.2 + r() * 0.55), z = -12 - i * 32 - r() * 8; c.at(x, y, z, (r() - 0.5) * 0.7 + (i % 2 ? PI : 0), 1, () => { M.boat(c, i === 1 ? { l: 6, sail: '#c9683c' } : { l: 5, cabin: true }); den.push(c.diem(0, 1.1, 1.3)); }); }
};

function veXa(c: Clay, v: Vung, den: V3[]) {
  const r = hat(9107 + v.length * 71 + v.charCodeAt(0)), de = v === 'de', song = v === 'song', lang = v === 'ngo' || v === 'hoi', y = de ? -3.27 : -0.07; c.line = false;
  // Lối đi ở giữa, nằm thấp hơn khúc đường nặn kỹ một chút nên chỉ lộ ra ở ngoài xa
  for (let z = 0; z < DAI; z += 24) { const a = -z, b = -z - 24; o4(c, z % 48 ? '#cf9f6a' : '#cb9a65', -LE, LE, -0.07, a, b); if (de) { for (const s of [-1, 1]) for (const [p, q, h, k, m] of [[LE, LE + 2.2, -0.1, -0.95, '#7fb052'], [LE + 2.2, LE + 5.4, -0.95, -3.27, '#76a74b']] as const) { const w: V3[] = [[s * p, h, a], [s * q, k, a], [s * q, k, b], [s * p, h, b]]; if (s < 0) w.reverse(); c.quad(m, ...(w as [V3, V3, V3, V3])); } } else for (const s of [-1, 1]) { if (song && s < 0) { o4(c, '#8fb657', -4.9, -LE, -0.07, a, b); continue; } o4(c, '#8fb657', s > 0 ? LE : -27, s > 0 ? 27 : -LE, -0.09, a, b); if (v === 'dong') for (let k = 0; k < 2; k++) o4(c, LUA[floor(r() * 8)], s > 0 ? 4.2 : -17, s > 0 ? 17 : -4.2, -0.05, a - k * 12 - 0.3, b + (1 - k) * 12 + 0.3); } }
  const T = de ? LE + 5.3 : 26.5, O = (x: number, z: number) => { const k = -z; return v === 'dong' ? (x > 58 && x < 98 && k > 18 && k < 66) || (x < -74 && x > -108 && k > 40 && k < 88) : de ? x > 64 && x < 100 && k > 30 && k < 80 : lang ? abs(x) < 82 : song ? x > 0 && x < 58 : false; };
  if (de || song) { songXa(c, r, den, de ? -74 : -64, de ? -T : -4.8, y + (song ? 0.09 : 0)); ruongXa(c, r, -1, de ? 78 : 68, XA, y, (x, z) => x < -88 && x > -122 && -z > 20 && -z < 70); xom(c, r, den, -120, -90, y, 22, 68, 2, 4); for (let i = 0; i < 9; i++) treXa(c, r, (de ? -80 : -70) - r() * 4, y, -5 - i * 10.4 - r() * 4); } else ruongXa(c, r, -1, T, XA, y, O);
  ruongXa(c, r, 1, T, XA, y, O);
  if (v === 'dong') { xom(c, r, den, 60, 96, y, 20, 64, 3, 4); xom(c, r, den, -106, -76, y, 42, 86, 2, 4); for (let i = 0; i < 12; i++) treXa(c, r, 57 + r() * 2, y, -16 - i * 4.4); }
  if (de) { xom(c, r, den, 66, 98, y, 32, 78, 3, 4); for (let i = 0; i < 8; i++) cay(c, r, 30 + r() * 110, y, -r() * DAI, 1.2); }
  if (song) xom(c, r, den, 28, 56, y, 2, 94, 2, 8);
  if (lang) { for (const s of [-1, 1]) { xom(c, r, den, s > 0 ? 28 : -80, s > 0 ? 80 : -28, y, 1, 95, 4, 7); for (let i = 0; i < 10; i++) treXa(c, r, s * (82 + r() * 4), y, -4 - i * 9.4 - r() * 3); } if (v === 'hoi') { o4(c, '#c9704c', 84, 118, y + 0.08, -20, -62); nhaXa(c, den, 106, y, -41, -PI / 2, 17, false, '#c9704c'); ao(c, 92, y, -76, 9, 7); } }
  for (let i = 0; i < 26; i++) { const x = (r() < 0.5 ? -1 : 1) * (88 + r() * 62), z = -r() * DAI; if (!(de || song) || x > 0 || x < -92) cay(c, r, x, y, z, 1 + r() * 0.6); }
}

export class DatXa {
  private ds: Object3D[] = []; private bo: (() => void)[] = []; private cha: Object3D;
  /** `dem`: ban đêm thì mỗi nhà một đốm đèn. */
  constructor(cha: Object3D, v: Vung, dem: boolean) {
    this.cha = cha; const c = new Clay(), den: V3[] = []; veXa(c, v, den); const goc = luoi(c, false, false); this.bo.push(() => goc.geometry.dispose()); let P: BufferGeometry | null = null, vl: PointsMaterial | null = null;
    if (dem) { P = new BufferGeometry(); P.setAttribute('position', new BufferAttribute(new Float32Array(den.flat()), 3)); vl = new PointsMaterial({ map: anhQuang(), color: '#ffb04a', size: 8.5, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }); const a = P, b = vl; this.bo.push(() => { a.dispose(); b.dispose(); }); }
    for (let i = -2; i <= 2; i++) { const m: Object3D = i === -2 ? goc : new Mesh(goc.geometry, goc.material); m.frustumCulled = true; m.visible = false; if (P && vl) { const q = new Points(P, vl); q.renderOrder = 3; m.add(q); } this.ds.push(m); cha.add(m); }
  }
  /** `z` là chỗ người đang đứng. Bày các ô nối nhau quanh chỗ ấy, hoặc cất đi. */
  bay(on: boolean, z: number) { const g = Math.round(z / DAI + 0.5) * DAI; this.ds.forEach((m, i) => { m.visible = on; m.position.z = g + (i - 2) * DAI; }); }
  don() { for (const m of this.ds) this.cha.remove(m); for (const f of this.bo) f(); }
}
