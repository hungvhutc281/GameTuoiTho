// Các món đồ chơi: các bước làm trên máy, hình vẽ từng bước và cách làm thật ở nhà.
import { INK, star, type Ctx } from '../art/figures.ts';
import { lantern } from '../art/que.ts';
import { poly } from '../art/scenery.ts';
import { arc, type Toy } from './game.ts';
import { DIEU_SAO } from './dieu-sao.ts';
import { TOYS_MOI } from './toys-moi.ts';
import { TOYS_TET } from './toys-tet.ts';

type XY = [number, number];
const TAU = Math.PI * 2, LW = 0.016;
const mixn = (a: number, b: number, k: number) => a + (b - a) * k;
const P = (c: Ctx, pts: number[], fill: string, w = LW) => poly(c, pts, fill, w);
const line = (c: Ctx, pts: XY[], col: string, w: number, ink = 0) => { for (const [q, m] of ink ? [[INK, w + ink], [col, w]] as const : [[col, w]] as const) { c.strokeStyle = q; c.lineWidth = m; c.beginPath(); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke(); } };
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, w = LW) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
/** Phần đầu của một nét, dài k lần cả nét. */
const part = (path: XY[], k: number) => path.slice(0, Math.max(1, Math.ceil(path.length * k)));

const TUA: XY[] = [[-0.66, -0.62], [-0.5, 0], [-0.33, -0.62], [-0.165, 0], [0, -0.62], [0.165, 0], [0.33, -0.62], [0.5, 0], [0.66, -0.62]];
function shuttle(c: Ctx, y: number, open: number) {
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.11 * open, col = ['#e5482f', '#f6c343', '#1f8f8a'][(i + 6) % 3];
    c.save(); c.translate(0, y); c.rotate(a);
    c.beginPath(); c.moveTo(-0.02, 0); c.quadraticCurveTo(-0.1 - 0.05 * open, -0.4, i * 0.02 * open, -0.78 + Math.abs(i) * 0.02); c.quadraticCurveTo(0.1 + 0.05 * open, -0.4, 0.02, 0); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.stroke(); c.restore();
  }
  oval(c, 0, y + 0.04, 0.2, 0.075, '#c9d2d4'); line(c, [[-0.09, y - 0.06], [0.09, y - 0.06]], '#c23a24', 0.05, 0.02);
}

const CIRCLE = arc(0, 0, 0.62, 0.62, -Math.PI / 2, Math.PI * 1.5, 1, 80), SPIRAL = arc(0, 0, 0.1, 0.5, 0, TAU * 2, 1, 90);
const tin = (c: Ctx, x: number, y: number, w: number, h: number, band = '#c23a24', open = true) => {
  c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.lineTo(x - w / 2, y + h / 2); c.ellipse(x, y + h / 2, w / 2, w * 0.15, 0, Math.PI, 0, true); c.lineTo(x + w / 2, y - h / 2); c.closePath(); c.fillStyle = '#d9e0e0'; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
  c.save(); c.clip(); c.fillStyle = band; c.beginPath(); c.moveTo(x - w / 2, y - h * 0.22); c.ellipse(x, y - h * 0.22, w / 2, w * 0.15, 0, Math.PI, 0, true); c.lineTo(x + w / 2, y + h * 0.25); c.ellipse(x, y + h * 0.25, w / 2, w * 0.15, 0, 0, Math.PI); c.closePath(); c.fill(); c.restore();
  oval(c, x, y - h / 2, w / 2, w * 0.15, open ? '#7a858a' : '#eef1f0');
};
const cup = (c: Ctx, x: number, dir: number) => { P(c, [x, -0.13, x + dir * 0.3, -0.2, x + dir * 0.3, 0.2, x, 0.13], '#f3efe2'); P(c, [x + dir * 0.08, -0.148, x + dir * 0.17, -0.17, x + dir * 0.17, 0.17, x + dir * 0.08, 0.148], '#c9352b', LW * 0.7); oval(c, x + dir * 0.3, 0, 0.06, 0.2, '#6d5a4b'); };
const WIRE: XY[] = Array.from({ length: 41 }, (_, i) => { const k = i / 40; return [-0.5 + k, Math.sin(k * TAU * 1.5) * 0.26 * (1 - Math.abs(k - 0.5) * 0.9)]; });

const leafPath = (c: Ctx, s = 1) => { c.beginPath(); c.moveTo(0, -0.86 * s); c.bezierCurveTo(0.5 * s, -0.6 * s, 0.6 * s, 0.4 * s, 0, 0.8 * s); c.bezierCurveTo(-0.6 * s, 0.4 * s, -0.5 * s, -0.6 * s, 0, -0.86 * s); c.closePath(); };
const horn = (c: Ctx, side: number, up: number) => { c.beginPath(); c.moveTo(side * 0.1, -0.3); c.quadraticCurveTo(side * (0.46 + up * 0.12), -0.34 - up * 0.02, side * (0.52 + up * 0.04), -0.44 - up * 0.36); c.quadraticCurveTo(side * (0.36 + up * 0.06), -0.42 - up * 0.02, side * 0.02, -0.42); c.closePath(); c.fillStyle = '#7cb552'; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); };
function leafBuffalo(c: Ctx, up: number, tied: number, t: number) {
  for (const [x, k] of [[-0.2, 1], [0.2, -1]]) line(c, [[x, 0.38], [x + Math.sin(t * 6) * 0.05 * k, 0.72]], '#a97b3c', 0.05, 0.03);
  horn(c, -1, up); horn(c, 1, up);
  P(c, [-0.3, -0.42, 0.3, -0.42, 0.34, 0.42, -0.34, 0.42], '#4b8a3c'); for (let i = -2; i <= 2; i++) line(c, [[i * 0.11, -0.4], [i * 0.12, 0.4]], 'rgba(225,240,170,.6)', 0.012);
  oval(c, 0, -0.42, 0.3, 0.09, '#69a449'); oval(c, 0, -0.42, 0.14, 0.04, '#3d7a3e', LW * 0.6);
  for (let i = 0; i < 3; i++) if (tied > i / 3) line(c, [[-0.33, -0.12 + i * 0.05], [0.33, -0.1 + i * 0.05]], '#e8d9a8', 0.026, 0.014);
  oval(c, -0.12, 0.12, 0.032, 0.04, INK, 0); oval(c, 0.12, 0.12, 0.032, 0.04, INK, 0);
}

const DIA: XY[] = [[0, -0.86], [0.62, -0.32], [0, 0.72], [-0.62, -0.32], [0, -0.86]];
function kiteArt(c: Ctx, paper: boolean, tail: number, t: number) {
  if (tail > 0) { const pts: XY[] = Array.from({ length: 14 }, (_, i) => [Math.sin(t * 4 + i * 0.7) * 0.05 * (i / 5), 0.72 + (i / 13) * 0.34 * tail]); line(c, pts, '#c23a24', 0.05, 0.018); for (const i of [4, 8, 12]) P(c, [pts[i][0] - 0.1, pts[i][1] - 0.05, pts[i][0], pts[i][1], pts[i][0] - 0.1, pts[i][1] + 0.05, pts[i][0] + 0.1, pts[i][1] + 0.05, pts[i][0], pts[i][1], pts[i][0] + 0.1, pts[i][1] - 0.05], '#f6c343', LW * 0.7); }
  if (paper) { P(c, [0, -0.86, 0.62, -0.32, 0, 0.72, -0.62, -0.32], '#e5482f'); P(c, [0, -0.86, 0.62, -0.32, 0, -0.32], '#f6c343', LW * 0.6); P(c, [0, 0.72, -0.62, -0.32, 0, -0.32], '#1f8f8a', LW * 0.6); }
}
const stick = (c: Ctx, a: XY, b: XY, w = 0.035) => line(c, [a, b], '#d3a758', w, 0.018);

const FLOWER: XY[] = [...arc(0, 0.06, 0.3, 0.3, -Math.PI / 2, Math.PI * 1.5, 1, 100)].map(([x, y], i) => { const a = (i / 100) * TAU, r = 0.7 + 0.3 * Math.cos(a * 5); return [x * r * 1.05, 0.06 + (y - 0.06) * r * 1.05]; });
const HANDLE = arc(0, -0.42, 0.42, 0.42, Math.PI, TAU, 1.05, 40);
const PENTA: XY[] = [0, 2, 4, 1, 3, 0].map((i) => { const a = -Math.PI / 2 + (i * TAU) / 5; return [Math.cos(a) * 0.78, Math.sin(a) * 0.78]; });
const RIM: XY[] = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + (i * TAU) / 10, r = i % 2 ? 0.3 : 0.78; return [Math.cos(a) * r, Math.sin(a) * r]; });
const bulb = (c: Ctx, x: number, y: number, on: boolean) => { if (on) { const g = c.createRadialGradient(x, y, 0.02, x, y, 0.5); g.addColorStop(0, 'rgba(255,224,120,.95)'); g.addColorStop(1, 'rgba(255,224,120,0)'); c.fillStyle = g; c.fillRect(x - 0.5, y - 0.5, 1, 1); } P(c, [x - 0.06, y, x + 0.06, y, x + 0.06, y + 0.2, x - 0.06, y + 0.2], '#fffdf6'); c.beginPath(); c.moveTo(x - 0.045, y); c.quadraticCurveTo(x - 0.05, y - 0.08, x, y - 0.15); c.quadraticCurveTo(x + 0.05, y - 0.08, x + 0.045, y); c.closePath(); c.fillStyle = '#ffb52e'; c.fill(); c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.stroke(); };

export const TOYS: Toy[] = [
  DIEU_SAO,
  {
    id: 'qua-cau-giay', lead: 'Tớ làm quả cầu giấy được',
    steps: [
      { say: 'Cắt giấy thành tua theo nét đứt', kind: 've', path: TUA, tool: 'keo' },
      { say: 'Kéo long đền vào giữa tờ giấy', kind: 'keo', from: [0.72, 0.72], to: [0, 0.24] },
      { say: 'Túm giấy lại, quấn chun cho đều tay', kind: 'quan', at: [0, 0.2], r: 0.52, turns: 4 },
      { say: 'Kéo cho tua xòe ra', kind: 'keo', from: [0.1, -0.5], to: [0.62, -0.66] },
      { say: 'Tâng thử: chạm khi kim vào vạch xanh', kind: 'canh', times: 3, hit: 'Tâng!' },
    ],
    art(c, n, k, p, t) {
      if (n < 2) {
        P(c, [-0.78, -0.62, 0.78, -0.62, 0.78, 0.76, -0.78, 0.76], '#f6c343'); P(c, [-0.72, -0.56, 0.84, -0.56, 0.84, 0.82, -0.72, 0.82], '#e5482f');
        const cut = n > 0 ? 1 : k; c.fillStyle = '#ecd59a'; c.strokeStyle = INK; c.lineWidth = LW * 0.8;
        for (let i = 0; i < 4; i++) if (cut * 8 > i * 2 + 1.6) { const x = TUA[i * 2][0]; c.beginPath(); c.moveTo(x, -0.64); c.lineTo(x + 0.163, 0); c.lineTo(x + 0.33, -0.64); c.fill(); c.stroke(); }
        const [x, y] = n === 1 && p ? p : [0.72, 0.72]; oval(c, x, y, 0.17, 0.17, '#aab3b5'); oval(c, x, y, 0.06, 0.06, '#e5482f');
        return;
      }
      const open = n === 2 ? 0.12 : n === 3 ? 0.12 + k * 0.88 : 1;
      const y = n === 4 ? 0.3 - Math.abs(Math.sin(t * 3)) * 0.1 * (1 + k) : n > 4 ? 0.34 - Math.abs(Math.sin(t * 3.4)) * 0.42 : 0.3;
      c.save(); if (n === 2) c.scale(1.5 - k * 0.5, 1); shuttle(c, y, open); c.restore();
    },
    need: '1 long đền hoặc đồng xu cỡ 3 cm, 2 tờ giấy mềm 20 × 20 cm, dây chun.',
    how: ['Chồng hai tờ giấy, đặt long đền vào giữa.', 'Túm bốn góc giấy lên cao.', 'Buộc chun thật chặt sát long đền.', 'Cắt phần trên thành tua rộng 1 cm.', 'Xòe tua ra rồi đá thử. Cầu rơi nhanh quá thì để tua dài hơn.'],
    safe: 'Bé nhỏ thì nhờ người lớn cầm kéo. Long đền nhỏ, đừng để em bé cho vào miệng.',
    why: 'Long đền nặng nên luôn rơi xuống trước. Tua giấy cản gió giữ cho cầu đứng thẳng.',
  },
  {
    id: 'thuyen-giay', lead: 'Tớ gấp thuyền giấy được',
    steps: [
      { say: 'Kéo mép trên xuống để gấp đôi', kind: 'keo', from: [0, -0.7], to: [0, 0.66] },
      { say: 'Gấp góc trái vào giữa', kind: 'keo', from: [-0.74, -0.04], to: [-0.03, 0.5] },
      { say: 'Gấp góc phải vào giữa', kind: 'keo', from: [0.74, -0.04], to: [0.03, 0.5] },
      { say: 'Lật vành dưới lên thành cái mũ', kind: 'keo', from: [0, 0.68], to: [0, 0.3] },
      { say: 'Kéo hai góc ra thành thuyền', kind: 'keo', from: [0.16, -0.12], to: [0.76, 0.02] },
      { say: 'Thả thuyền: chạm khi sóng êm', kind: 'canh', times: 2, hit: 'Lướt êm!' },
    ],
    art(c, n, k, p, t) {
      const W = '#fffdf6', S = '#dfe7e4';
      if (n === 0) { const y = p ? Math.min(0.66, Math.max(-0.7, p[1])) : -0.7; P(c, [-0.76, -0.04, 0.76, -0.04, 0.76, 0.66, -0.76, 0.66], W); P(c, [-0.76, -0.04, 0.76, -0.04, 0.76 + (y > -0.04 ? 0.02 : 0), y, -0.76 - (y > -0.04 ? 0.02 : 0), y], y > -0.04 ? S : W); return; }
      if (n < 4) {
        const L = n > 1 ? 1 : n === 1 ? k : 0, R = n > 2 ? 1 : n === 2 ? k : 0, up = n === 3 ? k : 0;
        const fold = (side: number, q: number) => { const cx = side * mixn(0.76, 0.02, q), cy = mixn(-0.04, 0.5, q); P(c, [0, -0.04, side * 0.38, 0.5 - 0.0, cx, cy], S); };
        P(c, [L > 0 ? -0.38 : -0.76, L > 0 ? 0.23 : -0.04, 0, -0.04, R > 0 ? 0.38 : 0.76, R > 0 ? 0.23 : -0.04, 0.76, 0.5, 0.76, 0.66, -0.76, 0.66, -0.76, 0.5], W);
        if (L > 0) fold(-1, L); if (R > 0) fold(1, R);
        if (n === 3) P(c, [-0.76, 0.5, 0.76, 0.5, 0.7, mixn(0.66, 0.32, up), -0.7, mixn(0.66, 0.32, up)], '#cfe0dc');
        return;
      }
      const q = n === 4 ? k : 1, bob = n >= 5 ? Math.sin(t * 2.4) * 0.04 : 0;
      if (n >= 5) { P(c, [-1, 0.42, 1, 0.42, 1, 0.8, -1, 0.8], '#7cc7d6', 0); for (let i = 0; i < 6; i++) { const x = ((i * 0.37 + t * 0.12) % 2) - 1; line(c, [[x, 0.52 + (i % 3) * 0.09], [x + 0.18, 0.52 + (i % 3) * 0.09]], '#fffdf6', 0.018); } }
      c.save(); c.translate(n > 5 ? Math.sin(t * 0.8) * 0.3 : 0, bob); c.rotate(bob * 0.8);
      const w = mixn(0.42, 0.8, q), top = mixn(-0.42, -0.02, q), low = mixn(0.62, 0.46, q);
      P(c, [0, mixn(-0.42, -0.5, q), mixn(0.36, 0.26, q), 0.14, mixn(-0.36, -0.26, q), 0.14], W); P(c, [0, mixn(-0.42, -0.5, q), mixn(0.36, 0.26, q), 0.14, 0, 0.14], S, LW * 0.7);
      P(c, [-w, top + 0.02, 0, 0.14, w, top + 0.02, mixn(0, 0.46, q), low, mixn(0, -0.46, q), low], W); line(c, [[0, 0.14], [0, low]], INK, LW * 0.6);
      c.restore();
    },
    need: '1 tờ giấy A4.',
    how: ['Gấp đôi tờ giấy, nếp gấp nằm ở trên.', 'Gấp hai góc trên vào giữa.', 'Gấp hai mép dưới lên hai mặt, được cái mũ.', 'Mở mũ ra, ép dẹt thành hình vuông.', 'Gấp hai góc dưới lên hai mặt, lại mở và ép thành hình vuông.', 'Kéo hai góc trên ra hai bên là thành thuyền.'],
    safe: 'Thả trong chậu nước. Không ra ao, ra sông một mình.',
    why: 'Lòng thuyền rỗng đẩy được nhiều nước hơn sức nặng của giấy, nên thuyền nổi. Tô sáp màu dưới đáy thì lâu ngấm.',
  },
  {
    id: 'dien-thoai-ong-bo', lead: 'Tớ làm điện thoại ống bơ được',
    steps: [
      { say: 'Nhờ người lớn đục đáy: chạm đúng vạch xanh', kind: 'canh', times: 2, hit: 'Cộc!' },
      { say: 'Luồn dây từ ống này sang ống kia', kind: 've', path: WIRE, tool: 'day' },
      { say: 'Quấn dây quanh que tăm cho khỏi tuột', kind: 'quan', at: [0, 0], r: 0.5, turns: 3 },
      { say: 'Đi ra xa cho dây thật căng', kind: 'keo', from: [0.36, 0], to: [0.68, 0] },
      { say: 'Alô! Nói lúc bạn áp ống vào tai', kind: 'canh', times: 2, hit: 'Nghe rõ!' },
    ],
    art(c, n, k, p, t) {
      const x = n < 3 ? 0.5 : n === 3 ? Math.min(0.72, Math.max(0.3, p ? p[0] : 0.36)) : 0.68, l = n < 3 ? 0.5 : n === 3 ? 0.36 + (x - 0.36) : 0.68;
      if (n === 1) line(c, part(WIRE, k), '#1f6f66', 0.03, 0.014);
      if (n === 2) { line(c, WIRE, '#1f6f66', 0.03, 0.014); stick(c, [-0.14, 0], [0.14, 0], 0.05); for (let i = 0; i < 6; i++) if (k * 6 > i) line(c, [[-0.09 + i * 0.036, -0.045], [-0.07 + i * 0.036, 0.045]], '#1f6f66', 0.024); }
      if (n >= 3) { const sag = Math.max(0, 0.68 - x) * 1.7, hum = n >= 4 ? Math.sin(t * 40) * 0.012 : 0; const pts: XY[] = Array.from({ length: 21 }, (_, i) => { const q = i / 20; return [-l + 2 * l * q, Math.sin(q * Math.PI) * sag + Math.sin(q * Math.PI * 6) * hum]; }); line(c, pts, '#1f6f66', 0.03, 0.014); }
      cup(c, -l, -1); cup(c, x, 1);
      if (n === 0) for (const [i, s] of [[0, -0.5], [1, 0.5]] as const) if (k > i * 0.5 + 0.2) oval(c, s, 0, 0.025, 0.025, INK, 0);
      if (n === 0) { P(c, [-0.04, -0.75, 0.04, -0.75, 0.04, -0.4, -0.04, -0.4], '#a97b3c'); P(c, [-0.16, -0.86, 0.16, -0.86, 0.16, -0.72, -0.16, -0.72], '#7a858a'); }
      if (n >= 4) for (let i = 1; i <= 3; i++) { c.strokeStyle = `rgba(194,58,36,${0.9 - i * 0.2})`; c.lineWidth = 0.022; c.beginPath(); c.arc(0.98, 0, 0.05 + ((i / 3 + t) % 1) * 0.2, -0.7, 0.7); c.stroke(); }
    },
    need: '2 cốc giấy hoặc 2 lon sạch, 5 đến 10 mét dây chắc, 2 mẩu que tăm.',
    how: ['Nhờ người lớn úp cốc xuống, đục một lỗ nhỏ giữa đáy.', 'Luồn đầu dây từ ngoài đáy vào trong lòng cốc.', 'Buộc đầu dây vào mẩu que tăm để kéo không tuột.', 'Hai người đi ra xa cho dây căng, dây không chạm vào đâu.', 'Người nói ghé miệng vào cốc, người nghe áp cốc vào tai. Rồi đổi lượt.'],
    safe: 'Để người lớn đục lỗ. Dùng lon thì dán băng keo quanh mép cho khỏi đứt tay, và đừng căng dây ngang lối đi.',
    why: 'Tiếng nói làm đáy cốc rung. Dây căng truyền rung sang cốc bên kia. Dây chùng thì rung bị tắt giữa đường.',
  },
  {
    id: 'con-quay-bia', lead: 'Tớ làm con quay được',
    steps: [
      { say: 'Cắt hình tròn cho thật tròn', kind: 've', path: CIRCLE, tool: 'keo' },
      { say: 'Tô một vòng xoắn ốc từ trong ra', kind: 've', path: SPIRAL, tool: 'but' },
      { say: 'Chấm lỗ đúng tâm', kind: 'keo', from: [0.76, 0.76], to: [0, 0] },
      { say: 'Cắm bút chì vào lỗ', kind: 'keo', from: [0.74, -0.74], to: [0, 0] },
      { say: 'Xoay tròn cho quay tít', kind: 'quan', at: [0, 0], r: 0.72, turns: 4 },
    ],
    art(c, n, k, p, t) {
      if (n === 0) { P(c, [-0.84, -0.8, 0.84, -0.8, 0.84, 0.8, -0.84, 0.8], '#d8b980'); c.strokeStyle = 'rgba(43,29,21,.5)'; c.lineWidth = 0.012; c.beginPath(); c.arc(0, 0, 0.62, 0, TAU); c.stroke(); line(c, part(CIRCLE, k), INK, 0.03); return; }
      c.save(); const spin = n > 4 ? t * 16 : n === 4 ? k * 26 : 0; if (n >= 4) c.scale(1, 0.72); c.rotate(spin);
      oval(c, 0, 0, 0.62, 0.62, '#fffdf6', 0.02);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.6, (i * TAU) / 6, ((i + 1) * TAU) / 6); c.closePath(); c.fillStyle = ['#f6c343', '#fffdf6', '#7cc7d6'][i % 3]; c.fill(); }
      line(c, n === 1 ? part(SPIRAL, k) : SPIRAL, '#c23a24', 0.05);
      c.restore();
      if (n === 2) { const [x, y] = p ?? [0.76, 0.76]; oval(c, x, y, 0.045, 0.045, INK, 0); }
      if (n > 2) oval(c, 0, 0, 0.035, 0.035, INK, 0);
      if (n >= 3) { const [x, y] = n > 3 ? [0, 0] : p ?? [0.74, -0.74]; P(c, [x - 0.045, y - 0.42, x + 0.045, y - 0.42, x + 0.045, y + 0.02, x - 0.045, y + 0.02], '#f6c343'); P(c, [x - 0.045, y - 0.42, x + 0.045, y - 0.42, x + 0.045, y - 0.5, x - 0.045, y - 0.5], '#e0567a'); if (n === 3) P(c, [x - 0.045, y + 0.02, x + 0.045, y + 0.02, x, y + 0.13], '#efd9b0'); }
    },
    need: 'Bìa cứng, 1 đoạn bút chì khoảng 7 cm, keo, bút màu.',
    how: ['Cắt 2 hoặc 3 hình tròn đường kính 8 cm, dán chồng lên nhau.', 'Tô màu hoặc vẽ xoắn ốc.', 'Chọc một lỗ đúng tâm.', 'Cắm bút chì, để mũi thò xuống khoảng 2 cm, dán keo quanh lỗ.', 'Xoay bằng hai ngón tay trên nền phẳng.'],
    safe: 'Nhờ người lớn chọc lỗ.',
    why: 'Đang quay nhanh thì con quay cố giữ nguyên trục nên không đổ. Quay bị lắc là do lỗ lệch tâm.',
  },
  {
    id: 'trong-lon', lead: 'Tớ làm trống lon được',
    steps: [
      { say: 'Cắt bỏ cổ quả bóng', kind: 've', path: arc(0, 0.02, 0.5, 0.5, Math.PI * 0.86, Math.PI * 0.14, 0.7, 30), tool: 'keo' },
      { say: 'Kéo bóng trùm lên miệng lon', kind: 'keo', from: [0, -0.8], to: [0, -0.34] },
      { say: 'Quấn chun quanh miệng lon', kind: 'quan', at: [0, -0.2], r: 0.6, turns: 3 },
      { say: 'Vẽ trang trí thân trống', kind: 've', path: [[-0.4, 0.42], [-0.26, 0.12], [-0.13, 0.46], [0, 0.14], [0.13, 0.46], [0.26, 0.12], [0.4, 0.42]], tool: 'but' },
      { say: 'Gõ thử: chạm đúng nhịp', kind: 'canh', times: 4, hit: 'Tùng!' },
    ],
    art(c, n, k, p, t) {
      if (n === 0) { oval(c, 0, -0.16, 0.56, 0.62, '#e5482f'); P(c, [-0.1, 0.44, 0.1, 0.44, 0.16, 0.8, -0.16, 0.8], '#c23a24'); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-0.24, -0.4, 0.1, 0.18, 0.5, 0, TAU); c.fill(); line(c, part(arc(0, 0.02, 0.5, 0.5, Math.PI * 0.86, Math.PI * 0.14, 0.7, 30), k), INK, 0.026); return; }
      tin(c, 0, 0.12, 0.96, 0.92, '#1f8f8a', n < 2);
      if (n >= 3) line(c, n === 3 ? part([[-0.4, 0.42], [-0.26, 0.12], [-0.13, 0.46], [0, 0.14], [0.13, 0.46], [0.26, 0.12], [0.4, 0.42]], k) : [[-0.4, 0.42], [-0.26, 0.12], [-0.13, 0.46], [0, 0.14], [0.13, 0.46], [0.26, 0.12], [0.4, 0.42]], '#f6c343', 0.05, 0.016);
      const y = n === 1 ? Math.min(-0.34, p ? p[1] : -0.8) : -0.34, hit = n >= 4 ? Math.max(0, Math.sin(t * 9)) * 0.03 : 0;
      c.beginPath(); c.moveTo(-0.5, y); c.lineTo(-0.5, y + 0.16); c.ellipse(0, y + 0.16, 0.5, 0.15, 0, Math.PI, 0, true); c.lineTo(0.5, y); c.closePath(); c.fillStyle = '#c23a24'; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); oval(c, 0, y + hit, 0.5, 0.15, '#e5482f');
      for (let i = 0; i < 3; i++) if (n > 2 || (n === 2 && k * 3 > i)) { c.strokeStyle = '#f6c343'; c.lineWidth = 0.03; c.beginPath(); c.ellipse(0, y + 0.1 + i * 0.045, 0.505, 0.15, 0, 0.05, Math.PI - 0.05); c.stroke(); }
      if (n >= 4) for (const s of [-1, 1]) { const a = Math.max(0, Math.sin(t * 9 + (s > 0 ? Math.PI : 0))); line(c, [[s * 0.95, -0.78 - a * 0.1], [s * 0.2, -0.44 - a * 0.2]], '#d3a758', 0.04, 0.018); oval(c, s * 0.2, -0.44 - a * 0.2, 0.07, 0.07, '#fffdf6'); }
    },
    need: 'Lon sữa hoặc hộp bánh, 1 quả bóng bay to, dây chun, 2 chiếc đũa, vải vụn.',
    how: ['Cắt bỏ cổ quả bóng bay.', 'Căng phần còn lại trùm lên miệng lon.', 'Quấn chun 2 hoặc 3 vòng cho chặt.', 'Bọc vải vào đầu đũa làm dùi.', 'Trang trí thân trống rồi gõ thử.'],
    safe: 'Không để bóng bay và mảnh bóng gần em bé vì rất dễ hóc.',
    why: 'Gõ vào mặt trống làm không khí trong lon rung theo. Mặt càng căng thì tiếng càng cao.',
  },
  {
    id: 'phao-dat', lead: 'Tớ nặn pháo đất được',
    steps: [
      { say: 'Nhào đất cho dẻo, xoay đều tay', kind: 'quan', at: [0, 0.05], r: 0.56, turns: 4 },
      { say: 'Nặn miệng bát thật tròn', kind: 've', path: arc(0, 0.05, 0.62, 0.62, -Math.PI / 2, Math.PI * 1.5, 0.72, 80), tool: 'tay' },
      { say: 'Miết đáy cho mỏng dần', kind: 've', path: arc(0, 0.05, 0.4, 0.06, 0, TAU * 2, 0.72, 90), tool: 'tay' },
      { say: 'Nhấc pháo lên cao', kind: 'keo', from: [0, 0.2], to: [0, -0.6] },
      { say: 'Úp miệng đập xuống: chạm đúng vạch', kind: 'canh', times: 1, hit: 'BỤP!' },
    ],
    art(c, n, k, p, t) {
      const A = '#b0683c', B = '#8f4f2b', D = '#6f3a1f';
      if (n === 0) { const q = Math.sin(t * 7) * 0.04 * (k > 0 ? 1 : 0); c.beginPath(); c.ellipse(0, 0.08, 0.5 + q, 0.4 - q, 0, 0, TAU); c.fillStyle = A; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); for (const [x, y] of [[-0.2, -0.04], [0.16, 0.1], [-0.05, 0.22]]) { c.strokeStyle = D; c.lineWidth = 0.02; c.beginPath(); c.arc(x, y, 0.1, 0.3, 2); c.stroke(); } return; }
      if (n < 3) { const q = n === 1 ? k : 1; oval(c, 0, 0.1, 0.72, 0.54, B, 0.02); oval(c, 0, 0.05, 0.72, 0.52, A, 0.02); oval(c, 0, 0.07, 0.2 + 0.32 * q, 0.14 + 0.24 * q, n === 2 ? `rgb(${Math.round(mixn(111, 176, k))},${Math.round(mixn(58, 110, k))},${Math.round(mixn(31, 66, k))})` : D); return; }
      const y = n === 3 ? Math.max(-0.65, Math.min(0.2, p ? p[1] : 0.2)) : n === 4 ? -0.6 + Math.sin(t * 5) * 0.02 : 0.42;
      if (n > 4) { for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI, r = 0.5 + ((t * 0.8 + i * 0.13) % 0.4); oval(c, Math.cos(a) * r, 0.35 + Math.sin(a) * r, 0.05, 0.04, A, LW * 0.7); } }
      c.beginPath(); c.moveTo(-0.6, y + 0.2); c.quadraticCurveTo(-0.5, y - 0.22, 0, y - 0.22); c.quadraticCurveTo(0.5, y - 0.22, 0.6, y + 0.2); c.quadraticCurveTo(0, y + 0.34, -0.6, y + 0.2); c.closePath(); c.fillStyle = A; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
      if (n > 4) { oval(c, 0, y - 0.18, 0.18, 0.09, D); c.font = '0.24px Bungee, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c23a24'; c.strokeStyle = '#fffdf6'; c.lineWidth = 0.05; c.strokeText('BỤP!', 0, -0.42); c.fillText('BỤP!', 0, -0.42); }
    },
    need: 'Một nắm đất sét dẻo cỡ quả cam, chút nước, nền cứng ngoài trời.',
    how: ['Nhào đất cho dẻo mịn.', 'Nặn thành cái bát, thành dày, miệng bằng.', 'Miết đáy thật mỏng nhưng không thủng.', 'Úp miệng bát xuống, đập mạnh và phẳng xuống nền.', 'Hơi ép làm bục đáy, kêu một tiếng "bụp".'],
    safe: 'Đập xuống nền, không ném vào người. Chơi xong rửa tay bằng xà phòng.',
    why: 'Không khí bị nhốt trong lòng bát, ép mạnh thì bục ra ở chỗ mỏng nhất là đáy. Miệng bát phải bằng để hơi không thoát ra ngoài.',
  },
  {
    id: 'trau-la', lead: 'Tớ làm trâu lá được',
    steps: [
      { say: 'Xé mép lá bên trái làm sừng', kind: 've', path: [[-0.14, -0.7], [-0.27, -0.45], [-0.34, -0.15], [-0.34, 0.15]], tool: 'tay' },
      { say: 'Xé mép lá bên phải', kind: 've', path: [[0.14, -0.7], [0.27, -0.45], [0.34, -0.15], [0.34, 0.15]], tool: 'tay' },
      { say: 'Cuộn lá từ dưới lên', kind: 'keo', from: [0, 0.74], to: [0, -0.24] },
      { say: 'Buộc rơm quanh cổ trâu', kind: 'quan', at: [0, -0.05], r: 0.56, turns: 3 },
      { say: 'Vuốt sừng cong lên', kind: 'keo', from: [0.52, -0.44], to: [0.6, -0.84] },
      { say: 'Dắt trâu đi: giật dây đúng nhịp', kind: 'canh', times: 2, hit: 'Vắt, vắt!' },
    ],
    art(c, n, k, _p, t) {
      if (n < 3) {
        const roll = n === 2 ? k : 0;
        line(c, [[0, -0.84], [0.04, -1.02]], '#7a5a2e', 0.05, 0.018);
        c.save(); c.beginPath(); c.rect(-1, -1, 2, 1.8 - roll * 0.98); c.clip(); leafPath(c); c.fillStyle = '#4b8a3c'; c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
        line(c, [[0, -0.84], [0, 0.78]], '#cfe0a4', 0.022); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) line(c, [[0, -0.5 + i * 0.24], [s * 0.32, -0.66 + i * 0.24]], 'rgba(207,224,164,.7)', 0.012);
        for (const [s, q] of [[-1, n === 0 ? k : 1], [1, n === 1 ? k : n > 1 ? 1 : 0]] as const) if (q > 0) line(c, part([[s * 0.14, -0.7], [s * 0.2, -0.6], [s * 0.27, -0.45], [s * 0.31, -0.3], [s * 0.34, -0.15], [s * 0.35, 0], [s * 0.34, 0.15]], q), '#fffdf6', 0.03);
        c.restore();
        if (roll > 0) { const y = 0.8 - roll * 0.98; P(c, [-0.42, y - 0.09, 0.42, y - 0.09, 0.42, y + 0.09, -0.42, y + 0.09], '#69a449'); }
        return;
      }
      leafBuffalo(c, n === 4 ? k : n > 4 ? 1 : 0, n === 3 ? k : 1, n > 4 ? t : 0);
      if (n > 4) line(c, [[0.32, -0.06], [0.6, 0.2], [0.98, -0.1 + Math.sin(t * 5) * 0.06]], '#e8d9a8', 0.026, 0.014);
    },
    need: '1 lá mít hoặc lá đa to còn tươi, 1 sợi dây hoặc cọng rơm.',
    how: ['Xé một dải nhỏ ở mỗi bên mép lá, vẫn để dính, làm hai sừng.', 'Cuộn phần lá còn lại thành thân trâu.', 'Buộc dây ở cổ cho khỏi bung.', 'Vuốt hai sừng cong lên.', 'Buộc thêm một sợi dây để dắt trâu.'],
    safe: 'Nhặt lá rụng hoặc hỏi người lớn trước khi hái. Nhựa mít dính, làm xong nhớ rửa tay.',
    why: 'Lá để hơi héo thì mất bớt nước nên dẻo, cuộn không gãy. Mỗi vùng làm trâu lá một kiểu, hỏi ông bà xem quê mình làm thế nào nhé.',
  },
  {
    id: 'dieu-giay', lead: 'Tớ làm diều giấy được',
    steps: [
      { say: 'Đặt nan ngang lên nan dọc', kind: 'keo', from: [0, 0.86], to: [0, -0.32] },
      { say: 'Quấn dây chỗ hai nan giao nhau', kind: 'quan', at: [0, -0.32], r: 0.42, turns: 3 },
      { say: 'Cắt giấy theo hình thoi', kind: 've', path: DIA, tool: 'keo' },
      { say: 'Buộc dây lèo', kind: 've', path: [[0, -0.32], [0.26, -0.12], [0.34, 0.1], [0.2, 0.32], [0, 0.5]], tool: 'day' },
      { say: 'Gắn đuôi diều', kind: 'keo', from: [0.72, 0.84], to: [0, 0.76] },
      { say: 'Thả diều: chạm khi gió lên', kind: 'canh', times: 2, hit: 'Lên rồi!' },
    ],
    art(c, n, k, p, t) {
      if (n === 2) { P(c, [-0.86, -0.92, 0.86, -0.92, 0.86, 0.84, -0.86, 0.84], '#f7e3b4'); line(c, part([[0, -0.86], [0.31, -0.59], [0.62, -0.32], [0.41, 0.03], [0.2, 0.38], [0, 0.72], [-0.2, 0.38], [-0.41, 0.03], [-0.62, -0.32], [-0.31, -0.59], [0, -0.86]], k), INK, 0.026); }
      c.save(); if (n > 5) { c.translate(Math.sin(t * 1.4) * 0.12, Math.sin(t * 2.1) * 0.06); c.rotate(Math.sin(t * 1.7) * 0.12); c.scale(0.86, 0.86); }
      kiteArt(c, n > 2, n > 4 ? 1 : 0, t);
      stick(c, [0, -0.86], [0, 0.72]);
      const y = n === 0 ? (p ? p[1] : 0.86) : -0.32; stick(c, [-0.62, y], [0.62, y]);
      for (let i = 0; i < 4; i++) if (n > 1 || (n === 1 && k * 4 > i)) line(c, [[-0.05 + (i % 2) * 0.02, -0.37 + i * 0.03], [0.05, -0.36 + i * 0.03]], '#c23a24', 0.02);
      if (n >= 3) line(c, n === 3 ? part([[0, -0.32], [0.14, -0.23], [0.26, -0.12], [0.33, 0], [0.34, 0.1], [0.28, 0.22], [0.2, 0.32], [0.1, 0.42], [0, 0.5]], k) : [[0, -0.32], [0.34, 0.08], [0, 0.5]], '#fffdf6', 0.02, 0.014);
      if (n === 4) { const [x, q] = p ?? [0.72, 0.84]; line(c, [[x, q], [x + 0.08, q + 0.08], [x, q + 0.16], [x + 0.08, q + 0.24]], '#c23a24', 0.05, 0.018); }
      if (n > 4) line(c, [[0.34, 0.08], [0.6, 0.6], [0.95, 1.1]], '#fffdf6', 0.014);
      c.restore();
    },
    need: '2 nan tre vót nhẵn (dọc 60 cm, ngang 50 cm), giấy mỏng dai, hồ, dây dù mảnh, giấy làm đuôi.',
    how: ['Đặt nan ngang vuông góc nan dọc, cách đỉnh 15 cm, buộc chặt.', 'Căng dây quanh bốn đầu nan thành hình thoi.', 'Cắt giấy rộng hơn khung 2 cm, gập mép, dán hồ.', 'Buộc dây lèo vào hai điểm trên nan dọc: chỗ giao nhau và gần đuôi.', 'Gắn đuôi dài 2 đến 3 mét, buộc dây thả vào dây lèo.'],
    safe: 'Thả ở bãi trống, tránh xa dây điện, đường xe và sân bay. Không thả khi có giông.',
    why: 'Dây lèo giữ diều nghiêng để gió đẩy lên. Diều chao đảo thì nối dài đuôi; diều không lên thì dịch nút buộc trên dây lèo.',
  },
  {
    id: 'den-lon', lead: 'Tớ làm đèn lon được',
    steps: [
      { say: 'Vẽ bông hoa lên thân lon', kind: 've', path: FLOWER, tool: 'but' },
      { say: 'Người lớn đục lỗ theo nét: chạm đúng vạch', kind: 'canh', times: 3, hit: 'Cộc!' },
      { say: 'Uốn dây thép làm quai', kind: 've', path: HANDLE, tool: 'day' },
      { say: 'Đặt nến điện vào lon', kind: 'keo', from: [0.76, 0.7], to: [0, 0.2] },
      { say: 'Xoay đèn cho hoa chạy quanh tường', kind: 'quan', at: [0, 0.02], r: 0.72, turns: 3 },
    ],
    art(c, n, k, p, t) {
      const lit = n > 3, turn = n > 4 ? t * 0.9 : k * 3;
      if (lit) { c.fillStyle = 'rgba(20,26,48,.72)'; c.beginPath(); c.roundRect(-1.02, -1.06, 2.04, 2.04, 0.1); c.fill(); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + turn, x = Math.cos(a) * 0.78, y = -0.05 + Math.sin(a) * 0.72; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(255,214,110,.75)'; for (let j = 0; j < 5; j++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -0.08, 0.035, 0.06, 0, 0, TAU); c.fill(); } c.restore(); } }
      if (n >= 2) line(c, n === 2 ? part(HANDLE, k) : HANDLE, '#aab3b5', 0.03, 0.016);
      tin(c, 0, 0.08, 0.84, 1.0, '#2d6896', n < 3);
      if (lit) { const g = c.createRadialGradient(0, 0.1, 0.05, 0, 0.1, 0.5); g.addColorStop(0, 'rgba(255,214,110,.7)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(-0.42, -0.4, 0.84, 0.98); }
      if (n === 0) line(c, part(FLOWER, k), '#f6c343', 0.03);
      else for (let i = 0; i < FLOWER.length - 1; i += 4) { const holed = n > 1 || i / FLOWER.length < k; oval(c, FLOWER[i][0], FLOWER[i][1], 0.026, 0.026, holed ? (lit ? '#ffe48a' : '#1a130f') : '#f6c343', 0); }
      if (n === 3) { const [x, y] = p ?? [0.76, 0.7]; bulb(c, x, y, true); }
    },
    need: '1 lon sữa bò sạch, đinh, búa, dây thép, nến điện, bút dạ.',
    how: ['Đổ nước đầy lon rồi để đông đá, để lúc đục lon không bị móp.', 'Vẽ hoa văn bằng các chấm.', 'Nhờ người lớn đục lỗ theo từng chấm.', 'Để tan đá, lau khô lon.', 'Luồn dây thép làm quai, đặt nến điện vào trong.'],
    safe: 'Chỉ người lớn đục lỗ. Dùng nến điện, không dùng nến thật.',
    why: 'Ánh sáng đi thẳng qua từng lỗ nhỏ nên in nguyên hình bông hoa lên tường. Đưa đèn ra xa tường thì hoa to ra.',
  },
  {
    id: 'den-ong-sao', lead: 'Tớ làm đèn ông sao được',
    steps: [
      { say: 'Nối năm que tre thành ngôi sao', kind: 've', path: PENTA, tool: 'day' },
      { say: 'Chồng ngôi sao thứ hai lên', kind: 'keo', from: [0.5, 0.62], to: [0, 0] },
      { say: 'Buộc năm đỉnh thật chắc', kind: 'quan', at: [0, 0], r: 0.72, turns: 3 },
      { say: 'Dán giấy bóng kính theo viền sao', kind: 've', path: RIM, tool: 'tay' },
      { say: 'Lắp đèn điện vào giữa', kind: 'keo', from: [-0.78, 0.78], to: [0, 0] },
      { say: 'Rước đèn: chạm đúng nhịp trống', kind: 'canh', times: 3, hit: 'Tùng dinh dinh!' },
    ],
    art(c, n, k, p, t) {
      const frame = (x: number, y: number) => { for (let i = 0; i < 5; i++) stick(c, [PENTA[i][0] + x, PENTA[i][1] + y], [PENTA[i + 1][0] + x, PENTA[i + 1][1] + y], 0.036); };
      if (n === 0) { for (const [x, y] of PENTA) oval(c, x, y, 0.045, 0.045, '#c23a24'); line(c, part(Array.from({ length: 101 }, (_, i) => { const q = (i / 100) * 5, j = Math.min(4, Math.floor(q)), f = q - j; return [mixn(PENTA[j][0], PENTA[j + 1][0], f), mixn(PENTA[j][1], PENTA[j + 1][1], f)] as XY; }), k), '#d3a758', 0.04, 0.018); return; }
      if (n >= 5) { stick(c, [0, 0.2], [0, 1.08], 0.05); c.save(); c.rotate(n > 5 ? Math.sin(t * 4) * 0.1 : 0); c.scale(0.01, 0.01); lantern(c, 0, 0, 78); c.restore(); return; }
      if (n >= 3) { star(c, 0, 0, 0.78); c.save(); c.clip(); c.fillStyle = 'rgba(229,72,47,.9)'; if (n > 3) c.fillRect(-1, -1, 2, 2); else { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.closePath(); c.fill(); } c.restore(); }
      frame(0, 0);
      if (n === 1) { const [x, y] = p ?? [0.5, 0.62]; c.globalAlpha = 0.85; frame(x, y); c.globalAlpha = 1; } else frame(0.03, 0.03);
      if (n >= 2) for (let i = 0; i < 5; i++) if (n > 2 || k * 5 > i) oval(c, PENTA[i][0], PENTA[i][1], 0.05, 0.05, '#c23a24');
      if (n === 4) { const [x, y] = p ?? [-0.78, 0.78]; bulb(c, x, y, true); }
    },
    need: '10 que tre 40 cm, 5 que chống 8 cm, dây, giấy bóng kính, hồ, 1 cán cầm, đèn điện nhỏ.',
    how: ['Xếp 5 que thành ngôi sao, buộc các đỉnh.', 'Làm ngôi sao thứ hai giống hệt.', 'Chồng hai ngôi sao, buộc 5 đỉnh vào nhau.', 'Chống 5 que ngắn ở các góc trong cho đèn phồng lên.', 'Dán giấy bóng kính, chừa một ô để đặt đèn.', 'Buộc cán cầm.'],
    safe: 'Vót nhẵn que tre để không xước tay. Dùng đèn điện, không dùng nến.',
    why: 'Năm que chống đẩy hai ngôi sao ra xa nhau, tạo khoảng rỗng để đặt đèn. Giấy bóng kính cho ánh sáng đi qua và nhuộm thành màu.',
  },
  ...TOYS_MOI,
  ...TOYS_TET,
];
