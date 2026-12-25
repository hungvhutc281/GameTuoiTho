// Hình nhỏ cho từng món trong danh sách và mười kỷ vật trong hộp thiếc.
import { TOYS } from '../crafts/toys.ts';
import { cake } from '../math/scenes.ts';
import { BI, FRIENDS, HOA, INK, TEO, can, chicken, dep, kid, type Ctx, type KidPose } from './figures.ts';
import { MARBLES, TOP_COLORS, drum, kite, marble, pot, reed, top, warship, whip } from './props.ts';
import { bambooBridge, buffalo, bucket, duck, well } from './que.ts';
import { cloud, poly, seeded } from './scenery.ts';

const TAU = Math.PI * 2;
type Paint = (c: Ctx, w: number, h: number) => void;
const pose = (p: Partial<KidPose> = {}): KidPose => ({ view: 'front', stride: 0, running: false, arm: 0, mood: 'cuoi', ...p });

/** Nền hai mảng màu: trời và đất. */
function bg(c: Ctx, w: number, h: number, a: string, b: string, y = 0.72) {
  c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b;
  c.beginPath(); c.moveTo(0, h * y); c.quadraticCurveTo(w / 2, h * (y - 0.05), w, h * y); c.lineTo(w, h); c.lineTo(0, h); c.fill();
}
const dot = (c: Ctx, x: number, y: number, r: number, col: string, line = 1.8) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); } };

export const ICON: Record<string, Paint> = {
  'tat-lon': (c, w, h) => { bg(c, w, h, '#f8dda6', '#cf9257'); can(c, w * 0.36, h * 0.88, h * 0.56, 0); dep(c, w * 0.7, h * 0.52, h * 0.62, 0.7, 0.62); },
  'nhay-day': (c, w, h) => { bg(c, w, h, '#a9d3c4', '#cf8463'); c.strokeStyle = '#c23a24'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(w * 0.2, h * 0.66); c.bezierCurveTo(w * 0.22, -h * 0.3, w * 0.78, -h * 0.3, w * 0.8, h * 0.66); c.stroke(); kid(c, w * 0.2, h * 0.95, h * 0.5, HOA, pose({ arm: 0.4 })); kid(c, w * 0.8, h * 0.95, h * 0.5, FRIENDS[4], pose({ arm: 0.4 })); kid(c, w * 0.5, h * 0.8, h * 0.54, BI, pose({ arm: 1 })); },
  'dap-nieu': (c, w, h) => { bg(c, w, h, '#bfe0cc', '#cf9257'); c.strokeStyle = '#8b4a2f'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 5); c.lineTo(w, 5); c.stroke(); [0.2, 0.5, 0.8].forEach((x, i) => pot(c, w * x, h * 0.6, h * 0.36, '', (i - 1) * 0.12)); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.94, h * 0.98); c.lineTo(w * 0.62, h * 0.72); c.stroke(); c.strokeStyle = '#d9b061'; c.lineWidth = 4.6; c.stroke(); },
  'ban-bi': (c, w, h) => { bg(c, w, h, '#d9a669', '#c68a52', 0.4); c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); c.ellipse(w * 0.55, h * 0.46, w * 0.3, h * 0.34, 0, 0, TAU); c.stroke(); [[0.46, 0.34], [0.62, 0.3], [0.55, 0.52], [0.7, 0.5]].forEach(([x, y], i) => marble(c, w * x, h * y, h * 0.1, MARBLES[i], i)); marble(c, w * 0.2, h * 0.78, h * 0.15, MARBLES[4], 0.5, true); },
  'tha-dieu': (c, w, h) => { bg(c, w, h, '#8fcbd6', '#8fb84b', 0.84); cloud(c, w * 0.18, h * 0.3, w * 0.3); kite(c, w * 0.62, h * 0.4, h * 0.4, 0.3, 0.6); kid(c, w * 0.2, h * 0.97, h * 0.42, TEO, pose({ arm: 1 })); },
  'rong-ran': (c, w, h) => { bg(c, w, h, '#f8dda6', '#cf8463'); [FRIENDS[2], FRIENDS[4], HOA, TEO, BI].forEach((l, i) => kid(c, w * (0.14 + i * 0.18), h * (0.94 - Math.sin(i * 1.3) * 0.05), h * 0.58, l, pose({ arm: 0.4 }))); },
  'danh-quay': (c, w, h) => { bg(c, w, h, '#bfe0cc', '#cf9257'); top(c, w * 0.38, h * 0.92, h * 0.78, 0.14, 0.6, TOP_COLORS[0]); whip(c, w * 0.76, h * 0.42, h * 0.5, 0); },
  'co-lau': (c, w, h) => { bg(c, w, h, '#c4e3cf', '#7ea44c'); reed(c, w * 0.12, h * 0.96, h * 0.55, -4); reed(c, w * 0.9, h * 0.96, h * 0.52, 5); buffalo(c, w * 0.46, h * 0.94, h * 0.56, 1, 0, BI); reed(c, w * 0.74, h * 0.9, h * 0.6, 3, '#c23a24'); },
  'bach-dang': (c, w, h) => { bg(c, w, h, '#5aa3b0', '#3f8a9a', 0.3); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (0.06 + i * 0.2), h * (0.2 + (i % 3) * 0.24)); c.quadraticCurveTo(w * (0.11 + i * 0.2), h * (0.14 + (i % 3) * 0.24), w * (0.16 + i * 0.2), h * (0.2 + (i % 3) * 0.24)); c.stroke(); } warship(c, w * 0.42, h * 0.46, h * 0.84, 1.2, 'mac'); for (const x of [0.12, 0.28, 0.6, 0.76, 0.9]) poly(c, [w * x - 5, h * 0.98, w * x, h * 0.6, w * x + 5, h * 0.98], '#8a5a2c', 2); },
  'o-an-quan': (c, w, h) => {
    bg(c, w, h, '#cf8463', '#cf8463', 0); const x0 = w * 0.24, x1 = w * 0.76, y0 = h * 0.24, y1 = h * 0.8; c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.moveTo(x0, (y0 + y1) / 2); c.lineTo(x1, (y0 + y1) / 2); for (let i = 1; i < 5; i++) { const x = x0 + ((x1 - x0) * i) / 5; c.moveTo(x, y0); c.lineTo(x, y1); } c.moveTo(x0, y0); c.bezierCurveTo(w * 0.03, y0, w * 0.03, y1, x0, y1); c.moveTo(x1, y0); c.bezierCurveTo(w * 0.97, y0, w * 0.97, y1, x1, y1); c.stroke();
    const r = seeded(4); for (let i = 0; i < 10; i++) for (let k = 0; k < 2 + (i % 3); k++) dot(c, x0 + ((x1 - x0) * ((i % 5) + 0.3 + r() * 0.4)) / 5, y0 + (y1 - y0) * (i < 5 ? 0.25 : 0.75) + (r() - 0.5) * h * 0.13, h * 0.034, ['#fbe3a0', '#e9efe9', '#9fb7b1'][k % 3], 1.3); dot(c, w * 0.15, h * 0.52, h * 0.1, '#6d7f84'); dot(c, w * 0.85, h * 0.52, h * 0.1, '#6d7f84');
  },
  'keo-gau': (c, w, h) => { bg(c, w, h, '#a9d3c4', '#cfa27c'); well(c, w * 0.36, h * 0.93, h * 0.8); bucket(c, w * 0.78, h * 0.93, h * 0.36); },
  'dem-dan': (c, w, h) => { bg(c, w, h, '#c4e3cf', '#8fb84b', 0.5); buffalo(c, w * 0.66, h * 0.7, h * 0.5, -1); [0.14, 0.34, 0.54].forEach((x, i) => duck(c, w * x, h * 0.94, h * 0.26, 1, 0, i % 2 ? '#f2dc8c' : '#fffaf0', false)); },
  'di-cho': (c, w, h) => {
    bg(c, w, h, '#f8dda6', '#cf9257', 0.8); poly(c, [w * 0.1, h * 0.36, w * 0.5, h * 0.06, w * 0.9, h * 0.36], '#ecd59a', 2.2); poly(c, [w * 0.16, h * 0.36, w * 0.16, h * 0.9, w * 0.2, h * 0.9, w * 0.2, h * 0.36], '#a9713a', 1.6); poly(c, [w * 0.8, h * 0.36, w * 0.8, h * 0.9, w * 0.84, h * 0.9, w * 0.84, h * 0.36], '#a9713a', 1.6);
    poly(c, [w * 0.24, h * 0.66, w * 0.76, h * 0.66, w * 0.68, h * 0.92, w * 0.32, h * 0.92], '#c98f4a', 2.2); [[0.33, 0.6, '#e8843a'], [0.44, 0.57, '#c23a24'], [0.55, 0.6, '#e8b93f'], [0.66, 0.58, '#6fa044'], [0.5, 0.48, '#e8843a']].forEach(([x, y, f]) => dot(c, w * (x as number), h * (y as number), h * 0.1, f as string)); c.strokeStyle = 'rgba(70,35,10,.45)'; c.lineWidth = 1.4; for (const y of [0.74, 0.82]) { c.beginPath(); c.moveTo(w * 0.28, h * y); c.lineTo(w * 0.72, h * y); c.stroke(); }
  },
  'cau-tre': (c, w, h) => { bg(c, w, h, '#a9d3c4', '#5aa3b0', 0.66); bambooBridge(c, w * 0.04, w * 0.96, h * 0.7, h * 0.26, 6); kid(c, w * 0.4, h * 0.76, h * 0.46, HOA, pose({ arm: 0.7 })); },
  'chia-banh': (c, w, h) => { bg(c, w, h, '#c23a24', '#8f2a1a', 0.7); cake(c, w * 0.3, h * 0.6, h * 0.48); cake(c, w * 0.7, h * 0.6, h * 0.48); cake(c, w * 0.5, h * 0.44, h * 0.5); },
  'ga-gay': (c, w, h) => { bg(c, w, h, '#f7c98a', '#8fb84b', 0.78); dot(c, w * 0.7, h * 0.44, h * 0.33, '#fffdf6', 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; dot(c, w * 0.7 + Math.cos(a) * h * 0.26, h * 0.44 + Math.sin(a) * h * 0.26, i % 3 ? 1.4 : 2.6, INK, 0); } c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.7, h * 0.27); c.lineTo(w * 0.7, h * 0.44); c.stroke(); c.strokeStyle = '#c23a24'; c.beginPath(); c.moveTo(w * 0.7, h * 0.44); c.lineTo(w * 0.7 + h * 0.13, h * 0.5); c.stroke(); chicken(c, w * 0.24, h * 0.92, h * 0.5, 1, 0.3, false); },
};

/** Độ phóng và độ lệch dọc để món nào cũng vừa khung. */
const FIT: Record<string, [number, number]> = { 'qua-cau-giay': [0.78, 0.2], 'thuyen-giay': [0.74, -0.06], 'dien-thoai-ong-bo': [0.74, 0], 'con-quay-bia': [0.92, 0.06], 'trong-lon': [0.6, -0.02], 'phao-dat': [0.68, 0.02], 'trau-la': [0.55, 0.04], 'dieu-giay': [0.54, -0.14], 'den-lon': [0.5, 0], 'den-ong-sao': [0.6, 0] };

/** Món đồ chơi đã làm xong, đặt trên chiếu. */
export const toyIcon = (id: string, step?: number): Paint => (c, w, h) => {
  const toy = TOYS.find((t) => t.id === id)!, full = step === undefined, [k, dy] = full ? FIT[id] : [0.46, 0], s = Math.min(w, h) * k;
  c.fillStyle = '#ecd59a'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(170,125,50,.28)'; c.lineWidth = 1; c.beginPath(); for (let y = 0; y < h; y += 5) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.translate(w / 2, h / 2 + s * dy); c.scale(s, s); toy.art(c, step ?? toy.steps.length, 0, null, 0.4); c.restore();
};

/** Mười kỷ vật, thứ tự như KY_VAT. */
export const KEEP: Paint[] = [
  (c, w, h) => cake(c, w / 2, h / 2, h * 0.72),
  (c, w, h) => drum(c, w / 2, h * 0.56, h * 0.82),
  (c, w, h) => { for (const [x, k] of [[-0.24, 0.1], [0, -0.06], [0.24, 0.06]]) { const X = w / 2 + h * x; poly(c, [X - h * 0.09, h * 0.94, X - h * 0.09, h * (0.34 + k), X, h * (0.1 + k), X + h * 0.09, h * (0.34 + k), X + h * 0.09, h * 0.94], '#8a5a2c', 2); c.fillStyle = '#5d646a'; c.beginPath(); c.moveTo(X - h * 0.07, h * (0.32 + k)); c.lineTo(X, h * (0.12 + k)); c.lineTo(X + h * 0.07, h * (0.32 + k)); c.fill(); } },
  (c, w, h) => { reed(c, w * 0.42, h * 0.96, h * 0.66, 2, '#c23a24'); reed(c, w * 0.6, h * 0.96, h * 0.5, 5); },
  (c, w, h) => { kite(c, w / 2, h * 0.42, h * 0.46, 0.3, 0.4); },
  (c, w, h) => { dot(c, w / 2, h * 0.56, h * 0.33, '#ef8b2c', 2.2); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(w / 2 - h * 0.12, h * 0.44, h * 0.08, h * 0.05, -0.6, 0, TAU); c.fill(); c.fillStyle = '#4f9d4a'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(w / 2, h * 0.24); c.quadraticCurveTo(w / 2 + h * 0.1, h * 0.02, w / 2 + h * 0.3, h * 0.12); c.quadraticCurveTo(w / 2 + h * 0.2, h * 0.28, w / 2, h * 0.24); c.fill(); c.stroke(); },
  (c, w, h) => { c.fillStyle = '#b7c94f'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(w / 2, h * 0.1); c.bezierCurveTo(w / 2 + h * 0.16, h * 0.16, w / 2 + h * 0.4, h * 0.4, w / 2 + h * 0.36, h * 0.66); c.bezierCurveTo(w / 2 + h * 0.3, h * 0.96, w / 2 - h * 0.3, h * 0.96, w / 2 - h * 0.36, h * 0.66); c.bezierCurveTo(w / 2 - h * 0.4, h * 0.4, w / 2 - h * 0.16, h * 0.16, w / 2, h * 0.1); c.fill(); c.stroke(); poly(c, [w / 2, h * 0.12, w / 2 + h * 0.28, h * 0.02, w / 2 + h * 0.2, h * 0.2], '#4f9d4a', 1.8); },
  (c, w, h) => { c.lineWidth = 2.2; c.strokeStyle = INK; c.fillStyle = '#d9b04f'; c.beginPath(); c.ellipse(w / 2, h * 0.72, h * 0.48, h * 0.17, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(w / 2 - h * 0.28, h * 0.7); c.bezierCurveTo(w / 2 - h * 0.26, h * 0.12, w / 2 + h * 0.26, h * 0.12, w / 2 + h * 0.28, h * 0.7); c.quadraticCurveTo(w / 2, h * 0.8, w / 2 - h * 0.28, h * 0.7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(110,70,10,.6)'; c.lineWidth = 2; for (const y of [0.36, 0.48, 0.6]) { c.beginPath(); c.moveTo(w / 2 - h * 0.2 - y * 0.1 * h, h * y); c.quadraticCurveTo(w / 2, h * (y + 0.1), w / 2 + h * 0.2 + y * 0.1 * h, h * y); c.stroke(); } },
  (c, w, h) => { c.save(); c.translate(w / 2, h / 2); c.rotate(-0.08); poly(c, [-h * 0.5, -h * 0.34, h * 0.5, -h * 0.34, h * 0.5, h * 0.34, -h * 0.5, h * 0.34], '#efe0bd', 2); c.strokeStyle = '#9b7b56'; c.lineWidth = 1; c.setLineDash([4, 3]); c.beginPath(); for (const k of [-1 / 6, 1 / 6]) { c.moveTo(h * k, -h * 0.34); c.lineTo(h * k, h * 0.34); } c.moveTo(-h * 0.5, 0); c.lineTo(h * 0.5, 0); c.stroke(); c.setLineDash([]); c.fillStyle = INK; c.font = `700 ${h * 0.13}px "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['GẠO', 'VẢI', 'DẦU', 'ĐƯỜNG', 'THỊT', 'MẮM'].forEach((s, i) => c.fillText(s, ((i % 3) - 1) * h * 0.333, i < 3 ? -h * 0.17 : h * 0.17, h * 0.3)); c.restore(); },
  (c, w, h) => { dep(c, w / 2, h * 0.54, h * 0.86, 0.6, 0.66); },
];


