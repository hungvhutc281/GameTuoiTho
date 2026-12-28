// Diễn viên của chuyện: thân nặn 3D, mặt vẽ nét, tay có khớp, biết chớp mắt, nói, vẫy, gật.
import { CanvasTexture, Group, Mesh, SRGBColorSpace, SphereGeometry, Vector3, type MeshToonMaterial } from 'three';
import { Clay, toon, type V3, dungChung } from './clay.ts';
import { CAO_CON, CON, type TenCon } from './con-giap.ts';
import * as M from './models.ts';
import { nguoiChuyen } from './nguoi-chuyen.ts';
import { thuChuyen } from './thu-chuyen.ts';
import { DA, SON, TOC, VANG, type Cam, type Mu } from './models.ts';

const { PI, sin, cos, abs, max, min, hypot } = Math;
export const NET = ['vui', 'cuoi', 'binh', 'buon', 'lo', 'gian', 'ngac', 'quyet', 'ngu', 'khoc'] as const;
export type Net = (typeof NET)[number];
export const DANG = ['dung', 'gio', 'vay', 'reo', 'chi', 'dua', 'om', 'chap', 'chong', 'nghi', 'chay', 'cui', 'quy', 'ngoi', 'ghe', 'nam', 'keo', 'viet', 'cheo', 'che', 'danh'] as const;
export const VOI = ['ngua', 'voi', 'trau', 'ho', 'rong', 'rua', 'chim', 'ca', 'chuot', 'meo', 'ran', 'de', 'khi', 'ga', 'cho', 'lon', 'chimvang'] as const;
export type Thu = (typeof VOI)[number];

/** Vai diễn, đọc từ dòng `vai` đầu mỗi chuyện. */
export interface Vai { ten: string; be?: boolean; tre?: boolean; gia?: boolean; nu?: boolean; dai?: boolean; giap?: boolean; kho?: boolean; yem?: boolean; dat?: boolean; /** Vẫn mặc áo thụng kiểu xưa dù chuyện đời sau. */ xua?: boolean; toc?: string; bac?: boolean; rau?: string; mu?: Mu; mau?: string; cam?: Cam; ao?: string; quan?: string; vien?: string; da?: string; choang?: string; khan?: string; h?: number; thu?: Thu }

// ---------- Mặt vẽ bằng nét, đơn vị là radian trên quả đầu ----------
const NOI: Record<Net, [number, number]> = { vui: [0.13, 0.1], cuoi: [0.17, 0.15], binh: [0.1, 0.075], buon: [0.09, 0.07], lo: [0.1, 0.08], gian: [0.14, 0.12], ngac: [0.1, 0.13], quyet: [0.13, 0.09], ngu: [0.05, 0.05], khoc: [0.13, 0.13] };
const HOP = 183, VONG = 1.05, TREN = 0.7, DUOI = 0.75, faces = new Map<string, CanvasTexture>();
export function face(net: Net, nu: boolean, gia: boolean, rau: string, st: 0 | 1 | 2) {
  const key = `${net}${+nu}${+gia}${rau}${st}`; let t = faces.get(key); if (t) return t;
  const el = document.createElement('canvas'); el.width = Math.round(VONG * 2 * HOP); el.height = Math.round((TREN + DUOI) * HOP);
  const c = el.getContext('2d')!; c.scale(HOP, HOP); c.translate(VONG, TREN); c.scale(1.17, 1.17); c.lineCap = c.lineJoin = 'round';
  const nau = '#2b1511', arc = (x: number, y: number, r: number, a: number, b: number, w = 0.032, col = nau) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
  const line = (p: number[], w = 0.034, col = nau) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI * 2); c.fill(); };
  // Má hồng
  for (const s of [-1, 1]) oval(s * 0.62, 0.25, 0.13, 0.085, net === 'gian' ? 'rgba(214,74,44,.42)' : 'rgba(232,96,80,.34)');
  const kin = st === 1 || net === 'cuoi' || net === 'ngu' || net === 'khoc', to = net === 'ngac' ? 1.18 : 1;
  for (const s of [-1, 1]) {
    const x = s * 0.4;
    if (kin) { if (net === 'cuoi') arc(x, 0.08, 0.115, PI * 1.12, PI * 1.88, 0.042); else arc(x, -0.01, 0.11, PI * 0.12, PI * 0.88, 0.04); }
    else {
      oval(x, 0.02, 0.118 * to, 0.155 * to, '#fffdf8'); oval(x + s * -0.008, 0.032, 0.094 * to * (net === 'ngac' ? 0.8 : 1), 0.128 * to * (net === 'ngac' ? 0.8 : 1), nau); oval(x, 0.075, 0.056, 0.062, '#6d3a22');
      oval(x + 0.032, -0.022, 0.036, 0.044, '#fff'); oval(x - 0.03, 0.08, 0.017, 0.02, 'rgba(255,255,255,.85)');
      arc(x, 0.05, 0.155 * to, PI * 1.17, PI * 1.83, 0.034);
      if (net === 'gian' || net === 'quyet') { c.fillStyle = 'rgba(0,0,0,0)'; line([x - 0.14 * s, -0.045 + (net === 'gian' ? 0.02 : 0), x + 0.14 * s, -0.12], 0.04); }
      if (nu) { line([x + s * 0.12, -0.07, x + s * 0.19, -0.12], 0.024); line([x + s * 0.135, -0.03, x + s * 0.205, -0.055], 0.022); }
    }
    if (nu && kin) line([x + s * 0.1, 0.02, x + s * 0.17, 0.0], 0.022);
    // Lông mày
    const y = net === 'ngac' ? -0.3 : net === 'cuoi' ? -0.24 : -0.225, tilt = { gian: 0.085, quyet: 0.055, buon: -0.06, lo: -0.065, khoc: -0.07 }[net as string] ?? 0, day = gia ? 0.05 : nu ? 0.026 : 0.044, mau = gia ? '#e9e2d6' : '#2b1d19';
    line([x - s * 0.12, y + tilt, x, y - 0.035, x + s * 0.13, y - tilt * 0.7], day, mau);
  }
  if (gia) for (const s of [-1, 1]) { line([s * 0.22, 0.24, s * 0.3, 0.3, s * 0.29, 0.4], 0.016, 'rgba(96,48,28,.55)'); line([s * 0.6, 0.04, s * 0.68, 0.02], 0.014, 'rgba(96,48,28,.5)'); line([s * 0.6, 0.09, s * 0.68, 0.1], 0.014, 'rgba(96,48,28,.5)'); }
  arc(0, 0.155, 0.04, PI * 0.15, PI * 0.85, 0.022, 'rgba(120,56,34,.75)');
  // Miệng
  const m = 0.36;
  if (st === 2 || net === 'cuoi' || net === 'ngac' || net === 'khoc') {
    const [rx, ry] = NOI[net], q = st === 2 ? 1 : 0.86; c.save(); c.beginPath();
    if (net === 'ngac' || net === 'buon' || net === 'lo' || net === 'ngu') c.ellipse(0, m, rx * q, ry * q, 0, 0, PI * 2); else if (net === 'khoc' || net === 'gian') { c.moveTo(-rx, m + ry * 0.7); c.quadraticCurveTo(0, m - ry * 1.5 * q, rx, m + ry * 0.7); c.closePath(); } else { c.moveTo(-rx, m - ry * 0.55); c.quadraticCurveTo(0, m - ry * 0.3, rx, m - ry * 0.55); c.quadraticCurveTo(rx * 0.75, m + ry * 1.2 * q, 0, m + ry * 1.2 * q); c.quadraticCurveTo(-rx * 0.75, m + ry * 1.2 * q, -rx, m - ry * 0.55); }
    c.fillStyle = '#7a1f1c'; c.fill(); c.clip(); oval(0, m + ry * 0.95, rx * 0.7, ry * 0.6, '#ee7a72'); if (net === 'cuoi' || net === 'vui' || net === 'gian') { c.fillStyle = '#fffdf8'; c.fillRect(-rx, m - ry * 0.7, rx * 2, ry * 0.42); } c.restore();
    c.strokeStyle = nau; c.lineWidth = 0.026; c.stroke();
  } else if (net === 'vui') { arc(0, m - 0.07, 0.15, PI * 0.16, PI * 0.84, 0.036); }
  else if (net === 'binh') arc(0, m - 0.09, 0.14, PI * 0.28, PI * 0.72, 0.034); else if (net === 'quyet') line([-0.1, m, 0, m + 0.025, 0.11, m - 0.02], 0.038);
  else if (net === 'ngu') oval(0.01, m, 0.035, 0.04, '#7a1f1c'); else arc(0, m + 0.11, 0.12, PI * 1.24, PI * 1.76, 0.036);
  if (net === 'khoc') for (const s of [-1, 1]) { oval(s * 0.47, 0.2, 0.04, 0.09, 'rgba(120,200,235,.95)'); oval(s * 0.5, 0.42, 0.032, 0.05, 'rgba(120,200,235,.95)'); }
  if (net === 'lo') { c.fillStyle = 'rgba(120,200,235,.95)'; c.beginPath(); c.moveTo(0.74, -0.24); c.quadraticCurveTo(0.84, -0.06, 0.74, -0.05); c.quadraticCurveTo(0.65, -0.06, 0.74, -0.24); c.fill(); }
  if (rau) for (const s of [-1, 1]) line([s * 0.03, 0.25, s * 0.13, 0.225, s * 0.23, 0.31], 0.05, rau);
  t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; faces.set(key, t); dungChung.add(t);
  return t;
}
export const patch = () => new SphereGeometry(1, 20, 14, PI / 2 - VONG, VONG * 2, PI / 2 - TREN, TREN + DUOI);

// ---------- Dáng: vị trí hai bàn tay so với thân cao 1 ----------
type Hand = [number, number, number];
const TAY: Record<string, [Hand, Hand]> = {
  dung: [[-0.21, 0.29, 0.05], [0.21, 0.29, 0.05]], gio: [[-0.21, 0.29, 0.05], [0.25, 0.79, 0.08]], vay: [[-0.21, 0.29, 0.05], [0.29, 0.75, 0.08]], reo: [[-0.25, 0.8, 0.06], [0.25, 0.8, 0.06]], chi: [[-0.15, 0.35, 0.08], [0.36, 0.55, 0.2]], dua: [[-0.1, 0.42, 0.27], [0.1, 0.42, 0.27]],
  om: [[-0.075, 0.38, 0.2], [0.075, 0.38, 0.2]], chap: [[-0.02, 0.46, 0.21], [0.02, 0.46, 0.21]], chong: [[-0.15, 0.35, 0.06], [0.15, 0.35, 0.06]], nghi: [[-0.03, 0.4, 0.17], [0.07, 0.6, 0.2]], chay: [[-0.2, 0.44, -0.12], [0.18, 0.5, 0.2]], keo: [[0.02, 0.4, 0.25], [0.12, 0.44, 0.27]], viet: [[-0.12, 0.3, 0.26], [0.08, 0.32, 0.27]],
  cheo: [[-0.02, 0.42, 0.24], [0.12, 0.34, 0.26]], che: [[-0.12, 0.62, 0.2], [0.12, 0.62, 0.2]], danh: [[-0.2, 0.34, 0.1], [0.24, 0.7, 0.2]],
};
const VAI: V3 = [0.118, 0.535, 0], L1 = 0.155, L2 = 0.15;

export interface DienVien { /** Người, con vật thật chiếm bao nhiêu về mỗi bên, để máy quay đứng cho gần. */ be?: number; root: Group; id: string; ten: string; net: Net; noi: boolean; cao: number; dau: Vector3; tick(t: number, dt: number): void; /** Đọc câu này, miệng chạy theo từng tiếng trong bấy nhiêu giây. */ doc?(chu: string, giay?: number, song?: Float32Array): void; /** Nhìn về một chỗ trong cảnh. */ nhin?(v: Vector3 | null): void; don?(): void; /** Khớp để gắn đồ của bé: nhóm đầu và bàn tay phải. */ nhomDau?: Group; tay?: { g: Group; p: V3 } }

/** Con vật biết nói: thân là mô hình sẵn, chỉ gật gù. */
function thu(v: Vai, id: string): DienVien {
  const root = new Group(), c = new Clay(), k = v.h ?? 1, cao = { ngua: 1.5, voi: 1.75, trau: 1.05, ho: 0.95, rong: 0.6, rua: 0.75, chim: 0.4, ca: 0.4, ...CAO_CON }[v.thu!] * k;
  c.at(0, 0, 0, 0, k, () => animal(c, v.thu!, v.ao));
  const m = c.mesh(); root.add(m);
  const o: DienVien = { root, id, ten: v.ten, net: 'binh', noi: false, cao, dau: new Vector3(), tick(t) { m.rotation.x = o.noi ? sin(t * 9) * 0.05 : sin(t * 1.3) * 0.012; m.position.y = v.thu === 'chim' || v.thu === 'chimvang' || v.thu === 'rong' ? sin(t * 2) * 0.05 : 0; root.updateWorldMatrix(true, false); o.dau.set(0, cao, v.thu === 'rua' ? 0.9 * k : v.thu === 'ngua' || v.thu === 'voi' ? 0.7 * k : 0.3 * k).applyMatrix4(root.matrixWorld); } };
  return o;
}
export function animal(c: Clay, k: Thu, col?: string, rider?: (c: Clay) => void) {
  if (k in CON) CON[k as TenCon](c, col); else if (k === 'ngua') M.horse(c, col, rider); else if (k === 'voi') M.elephant(c, rider, col); else if (k === 'trau') M.buffalo(c, rider); else if (k === 'rua') M.turtle(c, 0.9); else if (k === 'chim') M.crane(c, 0.1);
  else if (k === 'ho') tiger(c); else if (k === 'ca') { c.ball(col ?? '#ee8a4a', 0, 0.2, 0, 0.12, 0.14, 0.26); c.cone(col ?? '#ee8a4a', 0.14, 0.2, 0, 0.1, -0.32, 6, PI / 2); } else { M.dragonHead(c, col ?? VANG); for (let i = 1; i < 9; i++) c.at(sin(i * 0.8) * 0.3, -0.04 * i, -i * 0.32, 0, 1 - i * 0.07, () => M.dragonLink(c, col ?? VANG)); }
}
export function tiger(c: Clay) {
  const h = '#eb9a3c', s = '#33211a'; for (const [x, z] of [[-0.14, 0.26], [0.14, 0.26], [-0.14, -0.3], [0.14, -0.3]]) { c.cyl(h, 0.075, 0.065, 0.34, x, 0, z, 8); c.ball('#fff3dc', x, 0.04, z + 0.03, 0.075, 0.045, 0.09); }
  c.ball(h, 0, 0.48, 0, 0.23, 0.22, 0.46); c.ball('#fff3dc', 0, 0.4, 0.04, 0.19, 0.18, 0.38); c.ball(h, 0, 0.66, 0.5, 0.23, 0.21, 0.2, 2); c.ball('#fff3dc', 0, 0.59, 0.64, 0.12, 0.09, 0.09); c.ball('#5a2a20', 0, 0.64, 0.72, 0.035, 0.026, 0.02);
  for (const x of [-1, 1]) { c.ball(h, x * 0.16, 0.85, 0.46, 0.07, 0.075, 0.04); c.ball('#fffdf6', x * 0.09, 0.7, 0.67, 0.045, 0.05, 0.03); c.ball(s, x * 0.088, 0.7, 0.695, 0.024, 0.032, 0.016); c.bar(s, [x * 0.04, 0.77, 0.67], [x * 0.14, 0.8, 0.63], 0.013); c.bar('#fff', [x * 0.045, 0.56, 0.71], [x * 0.045, 0.5, 0.71], 0.014, 0.003); }
  c.soft(() => { for (let i = 0; i < 5; i++) c.ring(s, 0.225 - abs(i - 2) * 0.016, 0.016, 0, 0.48, -0.3 + i * 0.14, 0, 0); }); c.rope(h, [[0, 0.56, -0.42], [0.06, 0.7, -0.62], [0.02, 0.94, -0.66]], 0.045, 0.04); c.ball(s, 0.02, 0.96, -0.66, 0.05);
}

export function dienVien(id: string, v: Vai, net: Net, dang: string[]): DienVien {
  if (v.thu) return thuChuyen(id, v, net, dang) ?? thu(v, id); const that = nguoiChuyen(id, v, net, dang); if (that) return that;
  const root = new Group(), than = new Group(), dau = new Group(), s = (v.h ?? 1) * (v.be ? 0.7 : v.tre ? 0.86 : 1), k = v.be ? 1.24 : v.tre ? 1.1 : 1;
  const da = v.da ?? DA, ao = v.ao ?? '#8a5a3c', quan = v.quan ?? '#4b3a34', vien = v.vien ?? (v.dai ? VANG : '#5e3a26'), on = (x: string) => dang.includes(x), ngoi = on('ngoi'), ghe = on('ghe'), quy = on('quy'), chay = on('chay'), nam = on('nam');
  const c = new Clay();
  // Chân
  const chan = (x: number, a: V3, b: V3, d: V3) => { c.bar(v.kho ? da : quan, a, b, 0.066, 0.06, 9); c.bar(v.kho || v.dat ? da : quan, b, d, 0.058, 0.05, 9); c.ball(v.dat || v.kho ? da : '#4a3226', d[0], d[1] + 0.005, d[2] + 0.03, 0.056, 0.036, 0.085); void x; };
  const cuoi = on('cuoi'); if (cuoi) { for (const x of [-1, 1]) chan(x, [x * 0.06, 0.31, 0], [x * 0.2, 0.25, 0.1], [x * 0.22, 0.07, 0.06]); if (v.dai) c.ball(ao, 0, 0.29, 0.02, 0.2, 0.08, 0.19, 2); }
  else if (v.dai && (ngoi || quy)) c.ball(ao, 0, 0.27, 0.06, 0.24, 0.1, 0.24, 2);
  else if (v.dai && !ghe && !chay) { c.cyl(ao, 0.118, 0.195, 0.3, 0, 0.035, 0, 16); c.cyl(vien, 0.196, 0.199, 0.028, 0, 0.03, 0, 16); c.box(vien, 0.03, 0.28, 0.012, 0, 0.05, 0.168, 0, -0.24); for (const x of [-1, 1]) c.ball('#4a3226', x * 0.075, 0.03, 0.15, 0.05, 0.034, 0.07); }
  else for (const x of [-1, 1]) {
    if (ngoi) chan(x, [x * 0.06, 0.28, 0.02], [x * 0.2, 0.26, 0.14], [-x * 0.03, 0.225, 0.25]);
    else if (ghe) chan(x, [x * 0.065, 0.3, 0.02], [x * 0.075, 0.3, 0.21], [x * 0.075, 0.09, 0.22]);
    else if (quy) chan(x, [x * 0.065, 0.3, 0], [x * 0.075, 0.2, 0.13], [x * 0.075, 0.2, -0.12]);
    else if (chay) chan(x, [x * 0.06, 0.3, 0], [x * 0.065, 0.2, x * 0.13], [x * 0.065, x > 0 ? 0.03 : 0.14, x > 0 ? 0.17 : -0.24]);
    else chan(x, [x * 0.066, 0.31, 0], [x * 0.074, 0.17, 0.008], [x * 0.076, 0.03, 0]);
  }
  // Thân áo
  const lung = v.kho ? da : ao;
  c.cyl(lung, 0.1, 0.13, 0.27, 0, 0.29, 0, 16); c.ball(lung, 0, 0.548, 0, 0.125, 0.052, 0.092, 2); c.cyl(da, 0.045, 0.05, 0.07, 0, 0.565, 0, 10);
  if (v.kho) { c.cyl(quan, 0.134, 0.136, 0.07, 0, 0.27, 0, 14); c.box(quan, 0.1, 0.17, 0.016, 0, 0.14, 0.125); }
  else {
    c.cyl(vien, 0.127, 0.134, 0.036, 0, 0.325, 0, 16); // thắt lưng
    if (v.yem) { c.ball(v.yem ? '#f4e3cf' : ao, 0, 0.47, 0.068, 0.08, 0.1, 0.045, 2); c.ball(SON, 0, 0.45, 0.078, 0.066, 0.09, 0.043, 2); }
    else if (!v.giap && !v.khan) { c.bar(vien, [-0.066, 0.575, 0.06], [0.036, 0.4, 0.118], 0.016); c.bar(vien, [0.066, 0.575, 0.06], [-0.006, 0.475, 0.108], 0.016); }
    if (v.giap) { for (let i = 0; i < 4; i++) c.cyl(i % 2 ? vien : ao, 0.116 + (3 - i) * 0.008, 0.124 + (3 - i) * 0.008, 0.052, 0, 0.345 + i * 0.05, 0, 16); c.ball(VANG, 0, 0.455, 0.12, 0.045, 0.045, 0.02); for (const x of [-1, 1]) c.ball(vien, x * 0.135, 0.545, 0, 0.066, 0.045, 0.075); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.5; c.box(vien, 0.09, 0.11, 0.018, sin(a) * 0.14, 0.215, cos(a) * 0.14, a, 0); } }
  }
  if (v.khan) { c.cyl(v.khan, 0.074, 0.1, 0.05, 0, 0.55, 0.004, 12); for (const x of [-1, 1]) c.box(v.khan, 0.05, 0.13, 0.014, x * 0.03, 0.42, 0.115, 0, -0.1, x * 0.24); c.ball(v.khan, 0, 0.545, 0.095, 0.03, 0.028, 0.02); }
  if (v.choang) { const w = v.choang; c.sheet(w, 5, 4, (u, q) => { const a = (u - 0.5) * (1.7 + q * 0.5), r = 0.13 + q * 0.13; return [sin(a) * r, 0.575 - q * 0.52, -cos(a) * r + 0.02]; }, true); c.ball(VANG, 0, 0.555, 0.09, 0.028); }
  // Đầu
  const h = new Clay(), y0 = 0.185, R = 0.205, toc = v.bac || (v.gia && !v.toc) ? '#e9e4da' : TOC;
  h.ball(da, 0, y0, 0, R, R * 0.97, R * 0.95, 3); for (const x of [-1, 1]) h.ball(da, x * R * 0.99, y0 - 0.012, 0, 0.034, 0.05, 0.026);
  const kieu = v.toc ?? (v.nu ? 'bui' : v.be ? 'chom' : 'ngan');
  if (kieu !== 'troc' && kieu !== 'chom') h.ball(toc, 0, y0 + 0.036, -0.04, R * 1.055, R * 1.01, R * 1.02, 3);
  if (kieu === 'chom') { h.ball(toc, 0, y0 + R * 0.86, 0.03, 0.085, 0.05, 0.075); for (const x of [-1, 1]) h.ball(toc, x * R * 0.86, y0 + R * 0.45, -0.02, 0.045, 0.06, 0.06); h.ball(toc, 0, y0 + 0.02, -R * 0.62, R * 0.62, R * 0.5, R * 0.45, 2); }
  if (kieu === 'bui') h.ball(toc, 0, y0 + 0.2, -0.13, 0.092, 0.08, 0.085, 2);
  if (kieu === 'cu') { h.ball(toc, 0, y0 + 0.235, -0.03, 0.062, 0.062, 0.06, 2); h.cyl(vien, 0.05, 0.055, 0.03, 0, y0 + 0.19, -0.03, 10); }
  if (kieu === 'xoa') { h.ball(toc, 0, y0 - 0.12, -0.11, R * 0.92, R * 1.35, R * 0.55, 2); }
  if (kieu === 'bim') for (const x of [-1, 1]) { h.rope(toc, [[x * 0.18, y0 + 0.02, -0.03], [x * 0.25, y0 - 0.1, 0], [x * 0.23, y0 - 0.23, 0.03]], 0.045, 0.026); h.ball(SON, x * 0.236, y0 - 0.2, 0.025, 0.034); }
  if (kieu === 'ngan' && !v.mu) for (let i = 0; i < 4; i++) h.ball(toc, -0.09 + i * 0.058, y0 + 0.158 - abs(i - 1.4) * 0.012, 0.115, 0.045, 0.035, 0.045);
  if (v.mu) h.at(0, y0 - 0.775 * 1.32, 0, 0, 1.32, () => M.hat(h, v.mu!, v.mau));
  if (v.rau) { h.ball(v.rau, 0, y0 - R * 0.86, R * 0.66, 0.062, v.rau === '#2a1d19' ? 0.075 : 0.13, 0.045, 2); }
  const hm = h.mesh(); hm.receiveShadow = false; dau.add(hm); // mũ nón không che tối mặt
  const mat = toon({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }) as MeshToonMaterial, mask = new Mesh(patch(), mat); mask.scale.set(R * 1.008, R * 0.978, R * 0.958); mask.position.y = y0; mask.renderOrder = 2; dau.add(mask);
  const tex = (st: 0 | 1 | 2) => face(o.net, !!v.nu, !!v.gia, v.rau ?? '', st);
  // Tay hai khớp
  const kieuTay = dang.find((d) => TAY[d]) ?? (v.cam ? 'dua1' : 'dung'), [ht, hp] = kieuTay === 'dua1' ? [TAY.dung[0], [0.2, 0.42, 0.18] as Hand] : TAY[kieuTay], tay: Group[] = []; let ban: V3 = [0, 0, 0];
  for (const x of [-1, 1]) {
    const a = new Clay(), g = new Group(), H = x < 0 ? ht : hp, sx = x * VAI[0], v3 = new Vector3(H[0] - sx, H[1] - VAI[1], H[2]); if (v3.length() > L1 + L2 - 0.012) v3.setLength(L1 + L2 - 0.012);
    const d = v3.length(), mid = v3.clone().multiplyScalar(0.5), pole = new Vector3(x * 0.75, -0.6, -0.4), n = v3.clone().normalize(); pole.addScaledVector(n, -pole.dot(n)).normalize(); mid.addScaledVector(pole, Math.sqrt(max(0, L1 * L1 - (d * d) / 4)));
    const e: V3 = [mid.x, mid.y, mid.z], w: V3 = [mid.x + (v3.x - mid.x) * 0.82, mid.y + (v3.y - mid.y) * 0.82, mid.z + (v3.z - mid.z) * 0.82], tayAo = v.kho || v.yem ? da : ao;
    a.bar(tayAo, [0, 0, 0], e, 0.05, 0.05, 10); a.ball(tayAo, ...e, 0.05); a.bar(tayAo, e, w, 0.05, v.dai ? 0.075 : 0.052, 10); if (v.dai) a.bar(vien, w, [w[0] + (v3.x - w[0]) * 0.18, w[1] + (v3.y - w[1]) * 0.18, w[2] + (v3.z - w[2]) * 0.18], 0.078, 0.078, 10);
    a.ball(da, v3.x, v3.y, v3.z, 0.047, 0.047, 0.047, 2);
    if (x > 0 && v.cam) M.hold(a, v.cam, v3.x, v3.y, v3.z, v.mau);
    g.add(a.mesh()); g.position.set(sx, VAI[1], 0); than.add(g); tay.push(g); if (x > 0) ban = [v3.x, v3.y, v3.z];
  }
  than.add(c.mesh(), dau); dau.position.y = 0.585; dau.scale.setScalar(k); root.add(than); than.scale.setScalar(s);
  const ha = ngoi ? -0.19 : quy ? -0.16 : 0; than.position.y = ha * s; if (on('cui')) than.rotation.x = 0.42; if (chay) than.rotation.x = 0.16; if (nam) { than.rotation.set(-0.75, 0, PI / 2); than.position.set(0.45 * s, 0.17 * s, 0); }
  let chop = 1 + Math.random() * 3, prev = -1; const pha = Math.random() * 9;
  const o: DienVien = {
    root, id, ten: v.ten, net, noi: false, cao: (0.585 + (y0 + R + (v.mu ? 0.1 : 0.04)) * k + ha) * s, dau: new Vector3(), nhomDau: dau, tay: { g: tay[1], p: ban },
    tick(t, dt) {
      const q = t + pha; chop -= dt; const st = o.noi && sin(t * 15) + sin(t * 6.3) * 0.6 > 0 ? 2 : chop < 0 ? 1 : 0; if (chop < -0.13) chop = 1.6 + Math.random() * 3.4;
      const key = st + NET.indexOf(o.net) * 3; if (key !== prev) { mat.map = tex(st as 0 | 1 | 2); mat.needsUpdate = prev < 0; prev = key; }
      if (nam) return aim();
      dau.rotation.z = sin(q * 0.9) * 0.035 + (o.noi ? sin(t * 5) * 0.05 : 0); dau.rotation.x = on('cui') ? -0.2 : (o.noi ? sin(t * 7) * 0.05 : sin(q * 1.4) * 0.018); dau.rotation.y = sin(q * 0.5) * 0.08;
      than.scale.y = s * (1 + sin(q * 2.1) * 0.008);
      const nhun = chay ? abs(sin(t * 9)) * 0.05 : on('reo') || net === 'cuoi' ? abs(sin(q * 5)) * 0.045 : o.noi ? abs(sin(t * 6)) * 0.014 : 0; than.position.y = (ha + nhun) * s;
      if (on('vay')) tay[1].rotation.z = sin(t * 7) * 0.26; else if (on('reo')) { tay[0].rotation.z = sin(q * 6) * 0.12; tay[1].rotation.z = -sin(q * 6) * 0.12; } else if (chay) { tay[0].rotation.x = sin(t * 9) * 0.5; tay[1].rotation.x = -sin(t * 9) * 0.5; } else if (on('keo') || on('cheo')) { than.rotation.x = 0.1 + sin(t * 2.4) * 0.12; } else if (on('danh')) tay[1].rotation.x = sin(t * 5) * 0.4; else { tay[0].rotation.x = sin(q * 1.2) * 0.03; tay[1].rotation.x = o.noi ? sin(t * 4.4) * 0.12 : sin(q * 1.1) * 0.03; }
      aim();
    },
  };
  const aim = () => { root.updateWorldMatrix(true, false); o.dau.set(nam ? -0.4 * s : 0, nam ? 0.5 * s : o.cao, 0).applyMatrix4(root.matrixWorld); };
  return o;
}
void min; void hypot; void cos;
