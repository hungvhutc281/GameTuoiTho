// Trốn tìm: đếm năm mười, rồi để ý chỗ nào ló đầu, cười khúc khích hay lay động mà chạm vào.
import { chanChay, phat, sfx } from '../audio.ts';
import type { San3D } from './san/san-3d.ts';
import { mon } from './duong-lang/canh.ts';
import { hat } from './tron-tim-xom/mon.ts';
import * as MH from '../stories/models.ts';
import { MAY } from '../engine/util.ts';
import { BI, FRIENDS, HOA, INK, TEO, chicken, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { shade, speech } from '../art/props.ts';
import { haystack, well } from '../art/que.ts';
import { areca, bamboo, banana, banyan, cloud, grass, house, jar, poly, seeded, sky } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, pick, rand } from '../engine/util.ts';

type Kieu = 'chum' | 'rom' | 'chuoi' | 'thung' | 'bui' | 'gieng' | 'da' | 'cui' | 'cong';
interface Cho { x: number; y: number; k: Kieu; lac: number; mo: number }
interface Ban { look: KidLook; cho: number; phe: 1 | -1; t: number; ho: number; kieu: 0 | 1 | 2; x: number; y: number; vai: 'nap' | 'chay' | 'thay' | 'thoat'; dt: number }

export const GIAY = 60;
const DEM = ['Năm, mười…', 'Mười lăm, hai mươi…', 'Hai lăm, ba mươi…', 'Trốn xong chưa?'];
/** Theo mức: ló ra bao lâu, mấy giây mới lộ một lần, chỉ nhầm mất mấy giây, bao lâu thì vùng chạy về gốc cây. */
const M = { lo: [1.9, 1.35, 0.95, 0.72], cach: [1.5, 2.3, 3, 3.6], phat: [0, 1, 2, 3], vung: [99, 13, 10, 8], so: [2, 2, 3, 3] };

export function create(s: Stage): Game {
  const l = Math.min(3, s.level), { w, h } = s, u = Math.min(w / 390, h / 740), co = 88 * u;
  const goc = { x: w * 0.13, y: h * 0.93 }, M3 = co / 1.25, giua = (k: number): [number, number] => (s.san ? [w / 2, h * 0.5] : [w / 2, h * k]), chanB = chanChay(0.24, 0.3);
  const LOAI: Kieu[] = ['da', 'cui', 'bui', 'chum', 'rom', 'gieng', 'thung', 'cong', 'chuoi'];
  const chos: Cho[] = LOAI.map((k, i) => ({ k, x: w * [0.2, 0.5, 0.82][i % 3] + (i >= 3 && i < 6 ? w * 0.02 : 0), y: h * [0.43, 0.61, 0.8][Math.floor(i / 3)], lac: 0, mo: 0 }));
  const anh: HTMLCanvasElement[] = [];
  let pha: 'dem' | 'tim' | 'xong' = 'dem', t = 0, clock = 0, left = GIAY, got = 0, van = 0, over = false, nguoi = 0, ga = 6;
  let bans: Ban[] = [], meo: { x: number; y: number; t: number; dir: number } | null = null;

  const vanMoi = () => {
    van++; pha = 'dem'; t = 0;
    const n = s.practice ? 2 : Math.min(6, M.so[l] + Math.floor(van / 2)), cho = chos.map((_, i) => i).sort(() => Math.random() - 0.5), looks = [HOA, TEO, ...FRIENDS].sort(() => Math.random() - 0.5);
    bans = Array.from({ length: n }, (_, i) => ({ look: looks[i], cho: cho[i], phe: Math.random() < 0.5 ? -1 : 1, t: 0, ho: rand(0.2, 1.2) + i * 0.5, kieu: 0, x: w * 0.5, y: h * 0.93, vai: 'nap', dt: 0 }));
  };
  vanMoi(); s.stat(1, GIAY);

  const lo = (b: Ban) => { // độ ló ra khỏi chỗ nấp, 0 đến 1
    if (b.vai !== 'nap' || b.ho > 0) return 0;
    const k = -b.ho / M.lo[l]; return k >= 1 ? 0 : Math.sin(k * Math.PI) ** 0.5;
  };
  const cho = (b: Ban) => chos[b.cho];
  const viTri = (b: Ban) => { const c = cho(b), k = b.kieu === 0 ? lo(b) : 0; if (s.san && b.vai === 'nap') { const S = Math.sin(MAY.a), C = Math.cos(MAY.a), n = b.phe * lerp(0.2, BE[c.k], k) * M3, sau = 0.45 * M3; return { x: c.x + C * n - S * sau, y: c.y - S * n - C * sau }; } return b.vai === 'nap' ? { x: c.x + b.phe * k * 40 * u, y: c.y - 2 } : { x: b.x, y: b.y }; };

  const thay = (b: Ban) => {
    const p = viTri(b); b.vai = 'thay'; b.dt = 0; b.x = p.x; b.y = p.y; got++;
    sfx.close(); phat('cuoi', { to: 0.65, tre: 0.35 }); navigator.vibrate?.(30); s.stat(0, got); s.puff(b.x, b.y - 20, 8, 6, '#fff3c4');
    s.float(pick(['Thấy rồi nhé!', 'Ra đây nào!', 'Bắt quả tang!']), b.x, b.y - co * 1.1, '#ffd23f', 26, 1);
  };

  const cham = (x0: number, y0: number) => {
    if (over || pha !== 'tim' || nguoi > 0) return; const [x, y] = s.san ? s.man(x0, y0) : [x0, y0], ra = (px: number, py: number, cao: number) => (s.san ? s.raMan(px, py, cao * M3) : ([px, py - (cao === 0.55 ? co * 0.45 : 34 * u)] as const));
    const chay = bans.find((b) => { if (b.vai !== 'chay') return false; const p = ra(b.x, b.y, 0.55); return Math.hypot(p[0] - x, p[1] - y) < (s.san ? 60 : 58 * u); });
    if (chay) { thay(chay); s.stat(0, got); return; }
    let i = -1, gan = s.san ? 76 : 66 * u;
    chos.forEach((c, k) => { const p = ra(c.x, c.y, 0.5), d = Math.hypot(p[0] - x, p[1] - y); if (d < gan) { gan = d; i = k; } });
    if (i < 0) return;
    const c = chos[i], b = bans.find((k) => k.vai === 'nap' && k.cho === i);
    c.lac = 1; nguoi = 0.28; if (!phat('ao')) sfx.scoop();
    if (b) { thay(b); return; }
    sfx.tick();
    if (M.phat[l]) { left -= M.phat[l]; s.float(`Không có ai, mất ${M.phat[l]} giây`, c.x, c.y - 84 * u, '#ffb0a0', 19, 0.9); } else s.float('Không có ai!', c.x, c.y - 84 * u, '#fff', 20, 0.8);
  };

  const step = (dt: number) => {
    clock += dt; t += dt; if (!over && ((pha === 'dem' && t < 2.6) || bans.some((b) => b.vai === 'chay'))) chanB(dt, true); nguoi = Math.max(0, nguoi - dt);
    for (const c of chos) c.lac = Math.max(0, c.lac - dt * 2);
    if (meo) { meo.t += dt; meo.x += meo.dir * 150 * u * dt; if (meo.t > 2.4) meo = null; }
    if (over) return;
    if (pha === 'dem') {
      const dai = van === 1 ? 3.6 : 2.6, k = clamp(t / (dai * 0.82), 0, 1);
      bans.forEach((b, i) => { const c = cho(b), e = clamp(k * 1.25 - i * 0.05, 0, 1); b.x = lerp(w * (0.3 + i * 0.1), c.x, e); b.y = lerp(h * 0.95, c.y, e); });
      if (Math.floor((t - dt) / (dai / 4)) !== Math.floor(t / (dai / 4))) sfx.flute([392, 440, 523, 587][Math.floor(t / (dai / 4)) % 4], 0.3, 0.09);
      if (t > dai) { pha = 'tim'; t = 0; sfx.drum(1); s.float('Đi tìm nào!', ...giua(0.32), '#ffd23f', 34, 1); }
      return;
    }
    if (pha === 'xong') { if (t > 1.5) vanMoi(); return; }
    left -= dt;
    for (const b of bans) {
      b.t += dt; b.dt += dt;
      if (b.vai === 'nap') {
        const truoc = b.ho; b.ho -= dt;
        if (truoc > 0 && b.ho <= 0) { // tới lúc để lộ dấu vết
          b.kieu = Math.random() < 0.55 ? 0 : Math.random() < 0.6 ? 1 : 2; b.phe = cho(b).x < w * 0.3 ? 1 : cho(b).x > w * 0.7 ? -1 : Math.random() < 0.5 ? 1 : -1;
          if (b.kieu === 1) sfx.cuoi(); else if (b.kieu === 2) { cho(b).lac = 1; if (!phat('ao', { to: 0.8 })) sfx.scoop(); }
        }
        if (b.ho < -M.lo[l]) b.ho = M.cach[l] * rand(0.6, 1.4);
        if (b.t > M.vung[l] + (b.cho % 4) * 1.5) { b.vai = 'chay'; b.dt = 0; b.x = cho(b).x; b.y = cho(b).y; for (let k = 0; k < 7; k++) phat('buoc', { to: 0.6, tre: k * 0.17 }); s.float('Bạn ấy vùng chạy kìa!', ...giua(0.3), '#ffb0a0', 22, 1); }
      } else if (b.vai === 'chay') {
        const dx = goc.x - b.x, dy = goc.y - b.y, d = Math.hypot(dx, dy), v = [150, 165, 200, 235][l] * u * dt;
        if (d < v + 24) { b.vai = 'thoat'; b.dt = 0; sfx.caught(); s.float('Ù! Về tới gốc cây', goc.x + 60, goc.y - 90 * u, '#ffb0a0', 23, 1.1); } else { b.x += (dx / d) * v; b.y += (dy / d) * v; }
      }
    }
    if (l > 0 && (ga -= dt) <= 0) { // gà ở sau bụi cũng làm lay động, đừng vội
      ga = rand(5, 8) - l; const trong = chos.filter((_, i) => !bans.some((b) => b.vai === 'nap' && b.cho === i)); const c = pick(trong);
      if (c) { c.lac = 1; sfx.cluck(); meo = { x: c.x, y: c.y + 6, t: 0, dir: c.x < w / 2 ? 1 : -1 }; }
    }
    s.stat(1, Math.max(0, Math.ceil(left)));
    if (left <= 0) { over = true; s.finish(got, 'hết giờ', 1.2); return; }
    if (bans.every((b) => b.vai === 'thay' || b.vai === 'thoat') && bans.every((b) => b.dt > 0.5)) { pha = 'xong'; t = 0; sfx.clap(); sfx.reo(); s.float('Tìm hết rồi!', ...giua(0.32), '#b9f07c', 30, 1.2); }
  };

  /** Hình của một chỗ nấp, vẽ một lần rồi dùng lại; chân đặt ở giữa đáy ô vuông `q`. */
  const veCho = (c: Ctx, k: Kieu, q: number) => {
    const x = q / 2, y = q * 0.88, r = seeded(k.length * 7 + k.charCodeAt(0));
    if (k === 'chum') jar(c, x, y, q * 0.7);
    else if (k === 'rom') haystack(c, x, y, q * 0.78, r);
    else if (k === 'chuoi') { banana(c, x - q * 0.1, y, q * 0.86); banana(c, x + q * 0.12, y, q * 0.72); }
    else if (k === 'gieng') well(c, x, y, q * 0.68);
    else if (k === 'da') banyan(c, x, y, q * 0.9, r);
    else if (k === 'bui') { bamboo(c, x - q * 0.34, y, q * 0.68, q * 0.62, r, '#4d8154'); for (let i = 0; i < 14; i++) grass(c, x + (r() - 0.5) * q * 0.7, y, q * 0.16, r); }
    else if (k === 'cui') { for (let i = 0; i < 4; i++) for (let j = 0; j < 5 - (i % 2); j++) { const px = x + (j - 2 + (i % 2) * 0.5) * q * 0.15, py = y - q * 0.08 - i * q * 0.13; c.fillStyle = ['#c98f5a', '#b57a45', '#d9a669'][(i + j) % 3]; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(px, py, q * 0.076, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(px, py, q * 0.038, 0, TAU); c.stroke(); } }
    else if (k === 'thung') { c.fillStyle = '#d9b061'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - q * 0.3, y); c.quadraticCurveTo(x - q * 0.3, y - q * 0.5, x, y - q * 0.52); c.quadraticCurveTo(x + q * 0.3, y - q * 0.5, x + q * 0.3, y); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(110,70,10,.55)'; c.lineWidth = 1.6; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - q * 0.29, y - i * q * 0.075); c.quadraticCurveTo(x, y - i * q * 0.075 + q * 0.05, x + q * 0.29, y - i * q * 0.075); c.stroke(); } }
    else { poly(c, [x - q * 0.36, y, x - q * 0.36, y - q * 0.56, x + q * 0.36, y - q * 0.56, x + q * 0.36, y], '#c9a06a', 2.4); for (let i = 0; i < 7; i++) poly(c, [x - q * 0.33 + i * q * 0.1, y, x - q * 0.33 + i * q * 0.1, y - q * 0.62, x - q * 0.26 + i * q * 0.1, y - q * 0.62, x - q * 0.26 + i * q * 0.1, y], i % 2 ? '#b98a50' : '#d1ab74', 1.6); }
  };
  const Q = 128 * u;

  /** Phóng to rồi thì chạm về phía nào, cảnh trôi về phía đó. */
  const nhinO: [number, number] = [w / 2, h * 0.6];
  // ---------- Sân 3D: chín chỗ nấp thật giữa sân nhà lúc nhá nhem tối ----------
  /** Phải ló ra bao xa thì mới thò khỏi chỗ nấp, tính bằng mét. */
  const BE: Record<Kieu, number> = { da: 0.75, cui: 0.85, bui: 0.85, chum: 0.95, rom: 0.95, gieng: 0.9, thung: 0.9, cong: 0.95, chuoi: 0.8 };
  const NAN: Record<Kieu, [Parameters<typeof mon>[1], number]> = { da: ['bia', 0.95], cui: ['cui', 0.74], bui: ['bui', 0.76], chum: ['chum', 0.7], rom: ['rom', 0.6], gieng: ['gieng', 0.68], thung: ['thung', 0.76], cong: ['rao', 0.46], chuoi: ['chuoi', 0.55] };
  const ve3 = (d: San3D, _c: Ctx, dt: number) => {
    chos.forEach((p) => {
      const z = p.lac > 0 ? Math.sin(clock * 34) * 0.07 * p.lac : 0, [ten, co_] = NAN[p.k], P = d.P(p.x, p.y); d.vat(`cho${p.k}`, (k) => mon(k, ten, hat(31 + p.k.length * 7), 0, 0, 0, co_, 1), P, [0, 0, z]);
      if (p.lac > 0.5 && dt && Math.random() < 0.5) d.k.det.them(P[0] + (Math.random() - 0.5) * 0.9, 0.9, P[2] + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.4, 1 + Math.random(), (Math.random() - 0.5) * 1.4, 0.05, ['#8fae3f', '#c9862f', '#d9b061'][Math.floor(Math.random() * 3)], 0.8, 5);
    });
    bans.forEach((b, i) => {
      if (b.vai === 'thoat' && b.dt > 1.4) return; const id = `b${i}`;
      if (pha === 'dem') { if (t < (van === 1 ? 3.6 : 2.6) * 0.86) d.kid(b.x, b.y, co, b.look, { view: 'back', stride: clock * 16, running: true, arm: 0, mood: 'vui' }, { id }); return; }
      const nap = b.vai === 'nap'; if (nap && (b.kieu !== 0 || lo(b) <= 0.02)) return; const p = viTri(b);
      if (b.vai === 'chay') d.kid(p.x, p.y, co, b.look, { view: 'front', stride: clock * 17, running: true, arm: 0, mood: 'cuoi' }, { id });
      else if (nap) d.deo(p.x, p.y, co, b.look, { nhun: 0.25, tay: [[-17, -70], [17, -70]], mood: 'cuoi' }, { id, gap: true, yaw: MAY.a - b.phe * 0.25, nghieng: -b.phe * 0.16 * lo(b) });
      else d.tu(p.x, p.y, co, b.look, 'reo', { id, yaw: MAY.a, cao: b.vai === 'thay' ? Math.abs(Math.sin(b.dt * 10)) * 0.16 * M3 : 0, noi: true, net: 'cuoi2' });
    });
    if (meo) d.thu(meo.x, meo.y, 0.5 * M3, meo.dir, { ten: 'ga', viec: 'chay', mieng: 1 }, { id: 'meo' });
    if (pha === 'tim' && !over) for (const b of bans) if (b.vai === 'nap' && b.kieu === 1 && b.ho <= 0) d.chu('Hí hí!', d.P(cho(b).x, cho(b).y, 1.55 * M3), 20, '#ffd23f');
    // Gốc cau để đếm và để chạy về
    const g = d.P(goc.x, goc.y); d.vat('cau', (k) => MH.palm(k, 4.6, 0.12), [g[0] - 0.34, 0, g[2]], 0.6); d.vong(g, 0.62, '#ffd23f', 0.05, 0.8);
    if (pha === 'dem') d.tu(goc.x, goc.y, co * 1.05, BI, 'mat', { id: 'ta', yaw: -1.57 }); else d.tu(goc.x, goc.y, co * 1.05, BI, over ? 'reo' : 'chi', { id: 'ta', yaw: Math.PI * 0.8, net: 'cuoi2' });
  };
  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'nha', troi: 1, nghieng: h > w ? 50 : 40, met: () => M3, khung: () => [w * 0.07, h * 0.4 - 0.2 * M3, w * 0.95, h * 0.93], rong: () => [-0.6 * M3, h * 0.4 - 1.2 * M3, w + 0.6 * M3, h + 0.6 * M3], cao: 1.3, sat: h > w ? 0.86 : 0.88, theo: 0.12, le: h > w ? [0.15, 0.04] : [0.17, 0.04], ve: ve3 },
    layout() { anh.length = 0; for (const c of chos) anh.push(s.layer(Q, Q, (k) => veCho(k, c.k, Q))); },
    paint(c) {
      const rnd = seeded(510), g = h * 0.33;
      sky(c, w, g + 6, [[0, '#7a6fa8'], [0.45, '#e59a7a'], [1, '#f9d595']]);
      c.fillStyle = 'rgba(255,240,190,.9)'; c.beginPath(); c.arc(w * 0.72, g * 0.62, w * 0.075, 0, TAU); c.fill();
      cloud(c, w * 0.22, g * 0.4, w * 0.3, 'rgba(255,235,220,.6)');
      bamboo(c, -10, g + 2, w + 20, g * 0.4, rnd, '#7d9a72'); areca(c, w * 0.93, g + 3, g * 0.66, -5);
      house(c, w * 0.3, g + h * 0.02, w * 0.42, { tv: false, lit: true });
      const d = c.createLinearGradient(0, g, 0, h); d.addColorStop(0, '#d79c66'); d.addColorStop(1, '#a9683c'); c.fillStyle = d; c.beginPath(); c.moveTo(0, g + 2); c.quadraticCurveTo(w / 2, g + h * 0.025, w, g + 2); c.lineTo(w, h); c.lineTo(0, h); c.fill();
      for (let i = 0; i < 46; i++) { const x = rnd() * w, y = g + 14 + rnd() * (h - g), r = 5 + rnd() * 24; c.fillStyle = rnd() < 0.5 ? 'rgba(80,45,20,.08)' : 'rgba(255,230,180,.1)'; c.beginPath(); c.ellipse(x, y, r, r * 0.36, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 26; i++) grass(c, rnd() * w, g + 18 + rnd() * (h - g), 9 + rnd() * 9, rnd);
      // Gốc cây để đếm và để chạy về
      c.fillStyle = '#7b5a3e'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, h); c.quadraticCurveTo(w * 0.05, h * 0.93, w * 0.035, h * 0.8); c.lineTo(-4, h * 0.79); c.fill(); c.stroke(); c.beginPath(); c.moveTo(w * 0.035, h * 0.8); c.quadraticCurveTo(w * 0.05, h * 0.94, w * 0.2, h + 4); c.lineTo(-4, h + 4); c.lineTo(-4, h * 0.8); c.fill(); c.stroke();
    },
    frame(dt, c) {
      step(dt);
      if (!over) s.prompt(pha === 'dem' ? DEM[Math.min(3, Math.floor((t / (van === 1 ? 3.6 : 2.6)) * 4))] : pha === 'tim' && s.fresh && got === 0 ? 'Chỗ nào ló đầu, cười hí hí thì chạm vào' : '');
      if (!s.ve3(c)) {
      const xep: { y: number; ve: () => void }[] = [];
      chos.forEach((p, i) => xep.push({ y: p.y, ve: () => {
        const z = p.lac > 0 ? Math.sin(clock * 34) * 4 * u * p.lac : 0;
        shade(c, p.x, p.y, 42 * u); c.drawImage(anh[i], p.x - Q / 2 + z, p.y - Q * 0.88, Q, Q);
      } }));
      for (const b of bans) {
        if (b.vai === 'thoat' && b.dt > 1.4) continue;
        const p = viTri(b), sau = b.vai === 'nap';
        if (pha === 'dem') { xep.push({ y: b.y - 1, ve: () => kid(c, b.x, b.y, co, b.look, { view: 'back', stride: clock * 16, running: t < 2.9, arm: 0.2, mood: 'vui' }) }); continue; }
        if (sau && lo(b) <= 0.02) continue;
        if (sau && b.kieu !== 0) continue;
        const nhay = b.vai === 'thay' ? Math.abs(Math.sin(b.dt * 10)) * 14 * u : 0;
        xep.push({ y: sau ? cho(b).y - 0.5 : b.y, ve: () => { shade(c, p.x, p.y, 16 * u); kid(c, p.x, p.y - nhay, co * 0.94, b.look, { view: 'front', stride: clock * 17, running: b.vai === 'chay', arm: b.vai === 'chay' ? 0 : 0.9, mood: 'cuoi' }); } });
      }
      if (meo) { const q = meo; xep.push({ y: q.y, ve: () => chicken(c, q.x, q.y, 34 * u, q.dir, clock, true) }); }
      xep.sort((a, b) => a.y - b.y).forEach((q) => q.ve());
      if (pha === 'tim' && !over) for (const b of bans) if (b.vai === 'nap' && b.kieu === 1 && b.ho <= 0) speech(c, pick(['Hí hí!']), cho(b).x, cho(b).y - Q * 0.62, w, clamp(Math.min(-b.ho * 6, (M.lo[l] + b.ho) * 5), 0, 1));
      kid(c, goc.x, goc.y + 26 * u, co * 1.12, BI, { view: pha === 'dem' ? 'back' : 'front', stride: 0, running: false, arm: pha === 'dem' ? 0.7 : 0.3, mood: 'vui' });
      }
      if (pha === 'dem' && over === false) { // úp mặt vào gốc cây: mức càng khó thì càng ít hé mắt
        c.fillStyle = `rgba(30,14,22,${[0.35, 0.55, 0.74, 0.86][l] * clamp(t * 4, 0, 1)})`; c.fillRect(0, 0, w, h);
      }
    },
    down(x, y) { nhinO[0] = x; nhinO[1] = y; cham(x, y); }, tam: () => nhinO, soi: () => ({ pha, over, got, left, bans: bans.map((b) => { const p = viTri(b); return { vai: b.vai, kieu: b.kieu, lo: lo(b), p: s.raMan(p.x, p.y, 0.7 * M3), c: s.raMan(cho(b).x, cho(b).y, 0.5 * M3) }; }) }),
  };
}

export const info: Info = {
  id: 'tron-tim', stats: ['bạn', 'giây'], lead: 'Tớ tìm ra', unit: 'bạn',
  luotGiay: 0,
  goals: [15, 21, 36, 39], thu: 3, goalText: (n, l) => `Tìm ra ${n} bạn trong ${GIAY} giây${['', '', ', chỉ nhầm mất 2 giây', ', chỉ nhầm mất 3 giây'][l]}`,
  titles: ['Còn bạn chưa ra kìa', 'Mắt tinh ghê', 'Không ai trốn nổi', 'Thám tử xóm nhỏ', 'Mắt thần gốc đa'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
