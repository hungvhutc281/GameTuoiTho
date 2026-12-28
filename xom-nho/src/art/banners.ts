// Bốn góc tuổi thơ, mỗi danh mục một cảnh: sân đình, hiên nhà nhìn ra đồng, gốc đa đêm trăng, giếng nước ao sen.
import type { Part } from '../content.ts';
import { anh } from './anh.ts';
import { BI, FRIENDS, HOA, TEO, chicken, kid, type Ctx, type KidPose } from './figures.ts';
import { deo } from './nguoi-deo.ts';
import { tayO } from './nguoi-that.ts';
import { thung } from './vat-that.ts';
import { MARBLES, kite, marble, paintCourt } from './props.ts';
import { bed, buffalo, bucket, bunting, duck, elder, haystack, hills, lantern, lotusPond, mat, moon, paddies, starsky, well } from './que.ts';
import { areca, bamboo, banana, banyan, clothesline, cloud, communalHouse, grass, house, jar, poly, seeded, sky } from './scenery.ts';

const TAU = Math.PI * 2;
const pose = (p: Partial<KidPose> = {}): KidPose => ({ view: 'front', stride: 0, running: false, arm: 0, mood: 'cuoi', ...p });

/** Nền gạch của sân đình hay sân giếng, từ y tới đáy. */
function bricks(c: Ctx, w: number, y: number, h: number, a = '#cf8463', b = '#a95a41') {
  const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(0, y, w, h - y);
  c.strokeStyle = 'rgba(80,30,18,.3)'; c.lineWidth = 1.2; c.beginPath();
  for (let r = 0, yy = y; yy < h; r++) { const s = 7 + r * 3.4; c.moveTo(0, yy); c.lineTo(w, yy); for (let i = -9; i <= 9; i++) { const x = w / 2 + (i + (r % 2) / 2) * s * 3.1; c.moveTo(x, yy); c.lineTo(x + (x - w / 2) * 0.05, yy + s); } yy += s; }
  c.stroke();
}

export function sanDinh(c: Ctx, w: number, h: number, bare = false) {
  const rnd = seeded(21), m = Math.min(w, h * 1.9), g = h * 0.66;
  sky(c, w, h, [[0, '#62b3c6'], [0.45, '#bfe0cc'], [0.66, '#f8dda6']]);
  cloud(c, w * 0.16, h * 0.2, m * 0.3); cloud(c, w * 0.7, h * 0.12, m * 0.24, 'rgba(255,255,255,.6)');
  bamboo(c, -10, g + 2, w + 20, h * 0.34, rnd, '#8db487'); bamboo(c, -10, g + 2, w + 20, h * 0.2, rnd, '#5f9160');
  areca(c, w * 0.05, g + 2, h * 0.52, 5); areca(c, w * 0.115, g + 2, h * 0.42, -4);
  communalHouse(c, w * 0.42, g + 3, m * 0.53);
  bricks(c, w, g, h);
  banyan(c, w * 0.88, g + h * 0.07, h * 0.86, rnd);
  bunting(c, w * 0.02, h * 0.34, w * 0.42 - m * 0.27, h * 0.3, h * 0.055); bunting(c, w * 0.42 + m * 0.27, h * 0.3, w * 0.84, h * 0.36, h * 0.055);
  if (bare) return;
  // Nhảy dây, bắn bi giữa sân
  const ky = h * 0.95, kh = h * 0.35, x1 = w * 0.1, x2 = w * 0.46;
  deo(c, x1, ky, kh, HOA, { quay: 0.5, tay: [[-19, -38], [25, -56]], siet: true, mood: 'cuoi' }); const [ax, ay] = tayO(x1, ky, kh, 1); deo(c, x2, ky, kh, FRIENDS[4], { quay: -0.5, tay: [[-25, -56], [19, -38]], siet: true, mood: 'cuoi' }); const [bx, by] = tayO(x2, ky, kh, 0);
  thung(c, Math.max(2.6, kh * 0.045), () => { c.moveTo(ax, ay); c.bezierCurveTo(ax + (bx - ax) * 0.15, ky - kh * 1.95, bx - (bx - ax) * 0.15, ky - kh * 1.95, bx, by); }); kid(c, (x1 + x2) / 2, ky - h * 0.05, kh, BI, pose({ arm: 1 }));
  kid(c, w * 0.68, h * 0.97, kh * 0.98, TEO, pose({ mood: 'vui', arm: 0.5 }));
  [0, 1, 2, 3].forEach((i) => marble(c, w * (0.56 + i * 0.026), h * (0.95 + (i % 2) * 0.02), h * 0.016, MARBLES[i], i));
  chicken(c, w * 0.93, h * 0.95, h * 0.13, -1, 0.3, false);
}

export function hienNha(c: Ctx, w: number, h: number) {
  const rnd = seeded(34), m = Math.min(w, h * 1.9), g = h * 0.44;
  sky(c, w, h, [[0, '#5fb0c2'], [0.3, '#b6dac6'], [0.45, '#f8dda6']]);
  cloud(c, w * 0.3, h * 0.13, m * 0.26); cloud(c, w * 0.06, h * 0.24, m * 0.2, 'rgba(255,255,255,.6)');
  hills(c, w, g + 1, h * 0.14, '#9cc6a8', rnd); bamboo(c, -8, g + 2, w * 0.4, h * 0.14, rnd, '#5f9160');
  paddies(c, w, g, h * 0.76, rnd);
  buffalo(c, w * 0.2, h * 0.66, h * 0.2, 1, 0, FRIENDS[5]);
  buffalo(c, w * 0.44, h * 0.53, h * 0.085, -1);
  kite(c, w * 0.42, h * 0.2, h * 0.16, -0.2, 0.4);
  kid(c, w * 0.3, h * 0.66, h * 0.14, BI, pose({ arm: 1, siet: true })); { const [x, y] = tayO(w * 0.3, h * 0.66, h * 0.14, 1); c.strokeStyle = 'rgba(43,29,21,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(w * 0.42, h * 0.22); c.quadraticCurveTo(w * 0.38, h * 0.44, x, y); c.stroke(); }
  // Hiên nhà bên phải
  haystack(c, w * 0.53, h * 0.72, h * 0.3, rnd);
  house(c, w * 0.62, h * 0.76, Math.max(w * 0.44, m * 0.42), { tv: false });
  jar(c, w * 0.605, h * 0.8, h * 0.13);
  const gr = c.createLinearGradient(0, h * 0.74, 0, h); gr.addColorStop(0, '#d9a669'); gr.addColorStop(1, '#bb7c46');
  c.fillStyle = gr; c.beginPath(); c.moveTo(0, h * 0.77); c.quadraticCurveTo(w * 0.4, h * 0.73, w, h * 0.755); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  for (let i = 0; i < 12; i++) grass(c, rnd() * w * 0.6, h * (0.77 + rnd() * 0.04), h * 0.05, rnd);
  mat(c, w * 0.32, h * 0.86, w * 0.64, h * 0.2);
  // Đồ chơi bày trên chiếu
  lantern(c, w * 0.79, h * 0.84, h * 0.095, '#e5482f', false);
  kid(c, w * 0.5, h * 0.99, h * 0.37, HOA, pose({ arm: 0.3 })); kid(c, w * 0.93, h * 1.0, h * 0.37, TEO, pose({ arm: 0.6 }));
  poly(c, [w * 0.6, h * 0.93, w * 0.62, h * 0.97, w * 0.7, h * 0.97, w * 0.72, h * 0.93, w * 0.66, h * 0.93, w * 0.66, h * 0.86, w * 0.625, h * 0.93], '#fffdf6', 1.8);
}

export function gocDa(c: Ctx, w: number, h: number) {
  const rnd = seeded(55), m = Math.min(w, h * 1.9), g = h * 0.7;
  sky(c, w, h, [[0, '#142a4c'], [0.45, '#2b4f74'], [0.72, '#5b7b88']]);
  starsky(c, w, h * 0.5, rnd, 60); moon(c, w * 0.2, h * 0.24, h * 0.1);
  hills(c, w, g, h * 0.18, '#2c5568', rnd); bamboo(c, -10, g + 2, w * 0.6, h * 0.2, rnd, '#1f4a4c');
  house(c, w * 0.03, g + 4, m * 0.27, { lit: true, tv: false });
  const gr = c.createLinearGradient(0, g, 0, h); gr.addColorStop(0, '#5a6350'); gr.addColorStop(1, '#3f4438');
  c.fillStyle = gr; c.fillRect(0, g, w, h - g);
  c.fillStyle = 'rgba(253,240,192,.10)'; c.beginPath(); c.ellipse(w * 0.5, h * 0.88, w * 0.5, h * 0.12, 0, 0, TAU); c.fill();
  banyan(c, w * 0.72, h * 0.8, h * 1.02, rnd);
  const dusk = c.createLinearGradient(w * 0.25, 0, w * 0.6, 0); dusk.addColorStop(0, 'rgba(18,36,66,0)'); dusk.addColorStop(1, 'rgba(18,36,66,.36)');
  c.fillStyle = dusk; c.fillRect(0, 0, w, h); // tán đa chìm trong đêm
  lantern(c, w * 0.52, h * 0.5, h * 0.075); lantern(c, w * 0.93, h * 0.48, h * 0.065, '#f6c343');
  bed(c, w * 0.72, h * 0.84, m * 0.3); elder(c, w * 0.72, h * 0.81, h * 0.33);
  [[0.33, 0.98, BI], [0.46, 1.02, HOA], [0.6, 1.05, FRIENDS[2]], [0.86, 1.05, FRIENDS[3]], [0.98, 1.0, TEO]].forEach(([x, y, l]) => kid(c, w * (x as number), h * (y as number), h * 0.32, l as typeof BI, pose({ view: 'back' })));
  for (let i = 0; i < 16; i++) { const x = rnd() * w, y = h * (0.5 + rnd() * 0.45); c.fillStyle = 'rgba(214,255,140,.25)'; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); c.fillStyle = '#e6ff9c'; c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); }
}

/** `bare` là chỉ vẽ cảnh, chừa chỗ giữa cho phần chơi. */
export function giengNuoc(c: Ctx, w: number, h: number, bare = false) {
  const rnd = seeded(89), m = Math.min(w, h * 1.9), g = h * 0.56;
  sky(c, w, h, [[0, '#6fbccb'], [0.35, '#c4e3cf'], [0.56, '#fbe6b4']]);
  cloud(c, w * 0.62, h * 0.14, m * 0.28); cloud(c, w * 0.16, h * 0.22, m * 0.22, 'rgba(255,255,255,.6)');
  hills(c, w, g, h * 0.14, '#9cc6a8', rnd);
  bamboo(c, -10, g + 2, w * 0.55, h * 0.26, rnd, '#7fae78'); bamboo(c, w * 0.7, g + 2, w * 0.4, h * 0.2, rnd, '#5f9160');
  areca(c, w * 0.9, h * 0.66, h * 0.56, 6); areca(c, w * 0.97, h * 0.68, h * 0.46, -5);
  house(c, w * 0.52, h * 0.62, m * 0.36, { tv: false });
  const gr = c.createLinearGradient(0, g, 0, h); gr.addColorStop(0, '#b7cc6b'); gr.addColorStop(1, '#7ea44c');
  c.fillStyle = gr; c.beginPath(); c.moveTo(0, h * 0.58); c.quadraticCurveTo(w * 0.5, h * 0.61, w, h * 0.6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  lotusPond(c, w * 0.17, h * 0.78, w * 0.24, h * 0.13, rnd);
  duck(c, w * 0.12, h * 0.8, h * 0.09, 1); duck(c, w * 0.22, h * 0.84, h * 0.08, 1, 0, '#f2dc8c');
  c.fillStyle = '#cfa27c'; c.beginPath(); c.ellipse(w * 0.68, h * 0.93, w * 0.36, h * 0.16, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(43,29,21,.4)'; c.lineWidth = 1.6; c.stroke();
  clothesline(c, w * 0.8, h * 0.44, w * 1.02, h * 0.47, h * 0.1);
  if (bare) return;
  banana(c, w * 0.42, h * 0.68, h * 0.34); jar(c, w * 0.53, h * 0.69, h * 0.12);
  kid(c, w * 0.87, h * 0.93, h * 0.4, HOA, pose({ arm: 0.4 }));
  well(c, w * 0.68, h * 0.94, h * 0.44);
  kid(c, w * 0.47, h * 0.98, h * 0.4, BI, pose({ arm: 0.8 })); bucket(c, w * 0.56, h * 0.995, h * 0.13);
  for (let i = 0; i < 14; i++) grass(c, rnd() * w * 0.45, h * (0.92 + rnd() * 0.08), h * 0.06, rnd);
}

/** Cổng làng ở trang đầu. Biển tên nằm giữa khoảng 24% tới 60% chiều cao. */
export function congLang(c: Ctx, w: number, h: number) {
  const rnd = seeded(7), g = h * 0.8, x0 = w * 0.1, x1 = w * 0.9, cx = w / 2, wall = '#efc15a';
  sky(c, w, h, [[0, '#5fb0c2'], [0.5, '#b6dac6'], [0.8, '#f8dda6']]);
  cloud(c, w * 0.12, h * 0.14, w * 0.2); cloud(c, w * 0.92, h * 0.2, w * 0.18, 'rgba(255,255,255,.6)');
  hills(c, w, g, h * 0.18, '#9cc6a8', rnd); paddies(c, w, g - 1, h, rnd);
  areca(c, w * 0.045, h * 0.98, h * 0.82, -4); areca(c, w * 0.965, h * 0.98, h * 0.74, 5);
  bamboo(c, -8, h, w * 0.2, h * 0.34, rnd, '#4d8154'); bamboo(c, w * 0.86, h, w * 0.2, h * 0.3, rnd, '#5f9160');
  // Thân cổng tường vôi, vòm ở giữa nhìn thấu ra đồng
  const aw = w * 0.17, ay = h * 0.78;
  c.beginPath(); c.moveTo(x0, h + 4); c.lineTo(x0, h * 0.2); c.lineTo(x1, h * 0.2); c.lineTo(x1, h + 4); c.lineTo(cx + aw, h + 4); c.lineTo(cx + aw, ay); c.bezierCurveTo(cx + aw, h * 0.6, cx - aw, h * 0.6, cx - aw, ay); c.lineTo(cx - aw, h + 4); c.closePath();
  c.fillStyle = wall; c.fill(); c.strokeStyle = '#2b1d15'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(130,75,20,.2)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(x0 + rnd() * (x1 - x0), h * (0.62 + rnd() * 0.4), 8 + rnd() * 26, 3 + rnd() * 9, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(60,90,40,.35)'; c.fillRect(x0, h * 0.94, x1 - x0, h * 0.06); c.restore();
  for (const x of [x0, x1]) { const d = w * 0.028; poly(c, [x - d, h + 4, x - d, h * 0.2, x + d, h * 0.2, x + d, h + 4], '#e0a942', 2.4); poly(c, [x - d * 1.5, h * 0.2, x - d * 1.5, h * 0.155, x + d * 1.5, h * 0.155, x + d * 1.5, h * 0.2], '#a5492f', 2.2); }
  for (const d of [-1, 1]) { const x = cx + d * w * 0.275; poly(c, [x - w * 0.05, h * 0.96, x - w * 0.05, h * 0.72, x + w * 0.05, h * 0.72, x + w * 0.05, h * 0.96], '#c23a24', 2); c.fillStyle = '#ffe9b0'; c.font = `400 ${h * 0.085}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d < 0 ? 'VUI' : 'KHỎE', x, h * 0.84, w * 0.09); }
  // Con đường làng
  poly(c, [cx - aw + 3, h + 2, cx - aw * 0.3, g + 2, cx + aw * 0.3, g + 2, cx + aw - 3, h + 2], '#d8a669', 0);
  // Mái ngói đầu đao
  c.fillStyle = '#b4543a'; c.strokeStyle = '#2b1d15'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(w * 0.15, h * 0.225); c.quadraticCurveTo(w * 0.2, h * 0.2, w * 0.26, h * 0.075); c.lineTo(w * 0.74, h * 0.075); c.quadraticCurveTo(w * 0.8, h * 0.2, w * 0.85, h * 0.225); c.quadraticCurveTo(cx, h * 0.245, w * 0.15, h * 0.225); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(70,20,10,.4)'; c.lineWidth = 1.5; for (let i = 1; i < 15; i++) { const k = i / 15; c.beginPath(); c.moveTo(w * (0.26 + 0.48 * k), h * 0.08); c.lineTo(w * (0.17 + 0.66 * k), h * 0.226); c.stroke(); }
  poly(c, [w * 0.245, h * 0.085, w * 0.245, h * 0.05, w * 0.755, h * 0.05, w * 0.755, h * 0.085], '#e0a942', 2.2);
}

export const BANNER: Record<Part, (c: Ctx, w: number, h: number) => void> = { choi: sanDinh, tho: anh('banner', 0.44), lam: hienNha, chuyen: gocDa, toan: (c, w, h) => giengNuoc(c, w, h) };

/** Nền làm đồ chơi: hiên nhà nhìn ra đồng ở trên, chiếu cói ở dưới. */
export function porch(c: Ctx, w: number, h: number, top: number) {
  paintCourt(c, w, h, top, 'nau', 34);
  const rnd = seeded(8);
  paddies(c, w, top * 0.74, top + 2, rnd); buffalo(c, w * 0.2, top * 0.98, top * 0.24, 1, 0, FRIENDS[5]);
  for (const x of [w * 0.02, w * 0.98]) poly(c, [x - w * 0.022, 0, x - w * 0.022, top * 1.12, x + w * 0.022, top * 1.12, x + w * 0.022, 0], '#8b4a2f', 2);
  poly(c, [0, top, w, top, w, top * 1.1, 0, top * 1.1], '#b9a58c', 2);
  mat(c, w * 0.04, top * 1.18, w * 0.92, h - top * 1.26);
}
