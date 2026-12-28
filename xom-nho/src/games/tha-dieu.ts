// Thả diều: làm con diều sáo của mình trước (xuong-dieu.ts), rồi giữ để kéo dây cho diều lên, thả tay cho dây chùng lại.
// Càng lên cao sáo càng to, gắn nhiều sáo thì càng vang.
import { saoDieu } from '../am/sao-dieu.ts';
import { nhacDoan } from '../am/phoi.ts';
import { veDieuPhang } from '../art/dieu-ve.ts';
import { deo } from '../art/nguoi-deo.ts';
import { THAT, tayO } from '../art/nguoi-that.ts';
import { can, phat, sfx } from '../audio.ts';
import { BI, INK, type Ctx } from '../art/figures.ts';
import { bird, stormCloud, shade } from '../art/props.ts';
import { cloud, sky } from '../art/scenery.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { ghim } from '../engine/ghim.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';
import { CHAN, MAY, NOI, PHIEN_DIEU, dieuCua } from './canh-dieu.ts';
import { moXuong } from './xuong-dieu.ts';

interface Thing { on: boolean; kind: 'chim' | 'giong' | 'may'; x: number; alt: number; vx: number; /** Đã bay qua được mấy giây, 0 là chưa. */ got: number }
interface Not { t: number; x: number; y: number; vx: number; s: number }

const { sin, cos, min, max, exp, hypot, floor, sign, round } = Math;
const bam = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); };

/* ---- Ảnh cảnh: chỉ giữ ảnh nơi đang chơi ---- */
const anh = new Map<string, HTMLImageElement>();
function lay(ten: string, xong: () => void): HTMLImageElement | null {
  let a = anh.get(ten); if (a?.complete && a.naturalWidth) return a;
  if (!a) { a = new Image(); a.src = `./img/dieu/${ten}.webp?v=${PHIEN_DIEU}`; anh.set(ten, a); a.addEventListener('error', () => anh.delete(ten)); }
  a.addEventListener('load', xong, { once: true }); return null;
}

const sao = saoDieu(() => nhacDoan({ nhac: 'tha-dieu', nen: 'gio' })); // không tải được tiếng sáo thì nghe nhạc nền như trước

/** Ván mới nhất: ảnh về muộn thì ván đã bỏ không dựng cảnh nữa. */
let lanMo = 0;

export function create(s: Stage): Game {
  const noi = NOI[s.canh] ?? NOI[0], giong = s.level, lan = ++lanMo, cuaToi = dieuCua(s.luot);
  let coCo = false, alt = 6, best = 6, vy = 0, x = 0, vx = 0, tilt = 0, aimX = 0, hold = false, started = false;
  let tension = 0, lives = 3, safe = 0, over = false, snapped = 0, clock = 0, nextAlt = 40, creak = 0, song = 0;
  let gust = 0, gustDir = 1, nextGust = 14, rings = 0, phimX = 0, phimLen = false, giu = false;
  // Những thứ chỉ để ngắm, đều đuổi theo đích từ từ nên không giật
  let keo = 0, cang = 0, do_ = 0, bung = 0, vBung = 0, tayX = 0, tayY = 0, coTay = false, rungLac = 0, not_ = 0;
  let nut: [number, number] = [0, 0], dutX = 0, dutY = 0, dutV = 0;
  // U: cỡ chung của diều, chim, mây. B: bề rộng khoảng trời diều bay được, màn hình ngang thì rộng hơn
  let U = 390, B = 390, gh = 0, dat: HTMLCanvasElement | null = null, datY = 0, hien = 0, to: HTMLCanvasElement | null = null, daXep = false;
  const things: Thing[] = Array.from({ length: 28 }, () => ({ on: false, kind: 'chim', x: 0, alt: 0, vx: 0, got: 0 })), nhac: Not[] = Array.from({ length: 12 }, () => ({ t: 9, x: 0, y: 0, vx: 0, s: 1 }));
  void can('thu'); sao.tai(cuaToi.so, true);
  const M = () => s.h / 62; // điểm ảnh cho mỗi mét
  const ky = () => s.h * 0.6;
  const yOf = (a: number) => ky() - (a - alt) * M();
  /** Mặt đất tụt xuống bao nhiêu: lúc mới bay thì nhanh, lên cao thì chậm dần, nên lúc nào cũng còn thấy đồng đất ở chân trời. */
  const tut = () => { const a = max(0, alt - 6); return s.h * (0.15 * (1 - exp(-a / 24)) + 0.13 * (1 - exp(-a / 250))); };
  const dinh = () => min(Number.isFinite(s.goal) ? s.goal : 300, 420);

  const spawn = () => {
    while (nextAlt < alt + 46) {
      const t = things.find((k) => !k.on);
      if (!t) return;
      const roll = Math.random(), hard = clamp(nextAlt / 500 + ([0, 0.25, 0.55, 0.9][giong] ?? 0), 0, 1 + giong * 0.12);
      t.on = true; t.got = 0; t.alt = nextAlt; t.x = s.w / 2 + rand(-0.36, 0.36) * B;
      t.kind = roll < 0.3 ? 'may' : roll < 0.3 + 0.24 + hard * 0.12 && nextAlt > 90 - giong * 20 ? 'giong' : 'chim';
      t.vx = t.kind === 'chim' ? (Math.random() < 0.5 ? -1 : 1) * rand(0.115, 0.205 + hard * 0.18) * U : t.kind === 'giong' ? rand(-0.03, 0.03) * U : 0;
      nextAlt += (rand(13, 19) - hard * 5) * (U / B) ** 0.75; // màn rộng thì thêm chim, thêm mây cho khỏi thưa
    }
  };

  const keoDay = () => { hold = giu || phimLen; if (hold && !started) { started = true; sao.vao(); } };

  const end = (why: string) => {
    over = true; sao.roi();
    s.finish(round(best), why, 1.4);
  };

  const ngam = (dt: number) => { // các chuyển động mềm, chạy cả lúc chưa vào ván
    const e = (cham: number) => 1 - exp(-dt / cham);
    keo += ((hold && !over ? 1 : 0) - keo) * e(0.16); cang += (tension / 100 - cang) * e(0.12); do_ += ((tension > 72 && !over ? 1 : 0) - do_) * e(0.16); rungLac = max(0, rungLac - dt);
    const dich = (1 - cang) * s.h * 0.17 + sin(clock * 1.3) * s.h * 0.008; vBung += ((dich - bung) * 70 - vBung * 11) * dt; bung += vBung * dt;
    for (const n of nhac) if (n.t < 1.9) { n.t += dt; n.x += (n.vx + sin(clock * 3 + n.s * 9) * U * 0.05) * dt; n.y -= U * 0.16 * dt; }
    for (const t of things) if (t.on && t.got) t.got += dt;
    if (dat) hien = started ? min(1, hien + dt * 2.5) : 1;
  };

  const step = (dt: number) => {
    clock += dt; ngam(dt);
    if (over) {
      if (snapped) { snapped += dt; x += U * (0.12 + snapped * 0.12) * dt; alt += (3 - snapped * 14) * dt; tilt += cos(snapped * 5) * 2.2 * dt; dutV += s.h * 0.9 * dt; dutY += dutV * dt; dutX += U * 0.1 * dt; }
      else if (lives <= 0) { alt = max(4, alt - 7 * dt); tilt = sin(clock * 5) * 0.35; }
      return;
    }
    if (!started) { x = s.w / 2 + sin(clock * 0.8) * U * 0.03; tilt = sin(clock * 0.8 + 0.6) * 0.07; aimX = x; return; }
    safe = max(0, safe - dt);
    nextGust -= dt;
    if (nextGust <= 0 && alt > 50) {
      gust = 2.4; gustDir = Math.random() < 0.5 ? -1 : 1; nextGust = rand(9, 14);
      if (!phat('vut', { cao: -7 })) sfx.whoosh(); phat('co', { to: 0.8, tre: 0.1 }); s.float('Gió giật!', s.w / 2, s.h * 0.3, '#ffb0a0', 28, 1.3);
    }
    gust = max(0, gust - dt);
    vy += clamp((hold ? 11 : -3.2) - vy, -40 * dt, 34 * dt);
    alt = max(4, alt + vy * dt);
    best = max(best, alt);
    tension = clamp(tension + (hold ? 15 + alt * 0.014 + (gust > 0 ? 15 : 0) : -40) * dt, 0, 100);
    if (phimX) aimX = x + phimX * U * 0.3;
    const day = (hold ? clamp((aimX - x) * 7, -0.8 * U, 0.8 * U) : 0) + (gust > 0 ? gustDir * U * 0.2 * min(1, gust * 2, (2.4 - gust) * 4) : 0), le = U * 0.067;
    vx += (day - vx) * (1 - exp(-dt / 0.085));
    const nx = clamp(x + vx * dt, s.w / 2 - B / 2 + le, s.w / 2 + B / 2 - le); if (nx !== x + vx * dt) vx *= 0.5; x = nx;
    tilt += (clamp((vx / U) * 0.62, -0.5, 0.5) + sin(clock * 1.4) * 0.03 + (gust > 0 ? sin(clock * 9) * 0.06 : 0) + sin(rungLac * 22) * rungLac * 0.5 - tilt) * (1 - exp(-dt / 0.11));

    if (tension > 72 && (creak -= dt) < 0) { creak = 0.24 - (tension - 72) * 0.005; sfx.creak(); }
    if (tension >= 100) { snapped = 0.01; [dutX, dutY] = nut; dutV = -s.h * 0.1; sfx.snap(); s.shake(0.2); s.float('Đứt dây rồi!', s.w / 2, s.h * 0.4, '#ffb0a0', 34, 1.3); end('căng quá đứt dây'); return; }
    if (alt > 80 && (song -= dt) < 0) { // lên cao thì nghe vải diều phần phật rất khẽ, nhường cho tiếng sáo
      song = 1.3; phat('co', { to: 0.04 + min(0.08, tension * 0.001), cao: tension / 25 });
    }
    const len = clamp(alt / dinh(), 0, 1); sao.chinh(len, 0.35 + 0.5 * keo + 0.15 * cang + (gust > 0 ? 0.2 : 0), ((x - s.w / 2) / B) * 2);
    if ((not_ -= dt) < 0 && len > 0.12) { not_ = lerp(1.5, 0.42, len) * rand(0.8, 1.2); const n = nhac.find((k) => k.t >= 1.9); if (n) { n.t = 0; n.s = Math.random(); n.x = x + rand(-0.08, 0.08) * U; n.y = ky() - U * 0.14; n.vx = rand(-0.05, 0.12) * U; } }

    spawn();
    const R = U * 0.07, bien = s.w / 2 + U * 0.1;
    for (const t of things) {
      if (!t.on) continue;
      t.x += t.vx * dt;
      if (t.kind === 'chim' && (t.x - s.w / 2) * sign(t.vx) > bien) t.vx *= -1;
      const y = yOf(t.alt);
      if (y > s.h + U * 0.16 || t.got > 0.9) { t.on = false; continue; }
      const d = hypot(t.x - x, (y - ky()) * 1.15);
      if (t.kind === 'may') {
        if (!t.got && d < R + U * 0.072) { t.got = 0.01; rings++; tension = max(0, tension - 35); sfx.pickup(); s.float('Gió êm!', t.x, y - 26, '#b9f07c', 21, 0.9); }
      } else if (safe <= 0 && d < R + U * (t.kind === 'chim' ? 0.028 : 0.067)) {
        lives--; safe = 1.6; vy = -7; tension = min(92, tension + 8); rungLac = 0.8;
        if (t.kind === 'chim') { if (!phat('chimbay')) sfx.cluck(); } else if (!phat('sam')) sfx.drum(1);
        s.shake(0.2); s.lives(lives); s.float(t.kind === 'chim' ? 'Đụng cò!' : 'Mây giông!', x, ky() - 50, '#ffb0a0', 26);
        if (lives <= 0) { end('va chạm ba lần'); return; }
      }
    }
    s.stat(0, round(best));
  };

  /* ---- Cảnh ---- */
  /** Vẽ sẵn mặt đất vừa khít màn: chân trời luôn ở một chỗ, ảnh phủ kín hai bên và dưới đáy. */
  const dungDat = () => {
    const { w, h } = s; if (!w || !h) return; const cao = 1.35 * gh, a = lay(`${noi.id}-${w <= cao ? 'doc' : 'rong'}`, () => { if (lan === lanMo && !dat) dungDat(); }); if (!a) return;
    const tl = max(cao / a.naturalHeight, w / a.naturalWidth), W = a.naturalWidth * tl, H = a.naturalHeight * tl; datY = h - cao * (1 - CHAN) - CHAN * H;
    dat = s.layer(w, min(H, h - datY), (c) => { c.imageSmoothingQuality = 'high'; c.drawImage(a, (w - W) / 2, 0, W, H); });
  };
  /** Tờ mây đã ngả theo màu nắng của từng nơi. */
  const dungMay = () => {
    const a = lay('may', () => { if (lan === lanMo && !to) dungMay(); }); if (!a) return; const k = (U * 0.95) / 640, W = a.naturalWidth * k, H = a.naturalHeight * k, nang = ['rgba(255,214,160,.16)', '', 'rgba(228,240,220,.1)', 'rgba(255,150,118,.34)'][noi.may];
    to = s.layer(W, H, (c) => { c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, W, H); if (nang) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = nang; c.fillRect(0, 0, W, 321 * k); c.fillRect(0, 321 * k, 561 * k, H); } });
  };
  /** Một đám mây tâm (x, y), rộng `r`. */
  const may = (c: Ctx, k: keyof typeof MAY, px: number, py: number, r: number) => {
    if (!to) return k === 'giong' ? stormCloud(c, px, py, r * 0.72) : cloud(c, px, py + r * 0.06, r * 0.7, 'rgba(255,255,255,.95)');
    const f = to.width / 1164, [a, b, w, h] = MAY[k]; c.drawImage(to, a * f, b * f, w * f, h * f, px - r / 2, py - r / 4, r, r / 2);
  };
  const troi = (c: Ctx) => { // mây trôi phía sau, đám gần tụt nhanh, đám xa tụt chậm nên thấy diều đang lên
    const { w, h } = s, n = 5 + round(B / U) * 2, cot = h * 1.6, rong = w + U * 1.1;
    for (let i = 0; i < n; i++) {
      const sau = 0.13 + 0.1 * (i % 4), p = (alt - 6) * M() * sau + bam(i) * cot * 0.5 + (i / n) * cot, lan = floor(p / cot), q = bam(i * 3.1 + lan * 17.3);
      const y = p - lan * cot - h * 0.42, px = ((q * rong + clock * U * (0.012 + sau * 0.05)) % rong) - U * 0.55; c.globalAlpha = 0.5 + sau * 1.1; may(c, (['a', 'c', 'b'] as const)[floor(q * 97) % 3], px, y, U * (0.34 + sau * 1.25));
    }
    c.globalAlpha = 1;
  };
  /** Dây diều từ tay (ax, ay) lên nút buộc (bx, by): võng ở giữa, gợn theo gió, thanh dần về phía diều. */
  const day = (c: Ctx, ax: number, ay: number, bx: number, by: number, vong: number, toiTroi: number) => {
    const N = 40, dx = bx - ax, dy = by - ay, L = hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (ax + bx) / 2 + dx * 0.06, my = (ay + by) / 2 + vong, gon = min(U, L) * 0.006 * (1.25 - cang), rung = do_ * 0.9, co = (U / 390) ** 0.5;
    const r = round(lerp(lerp(58, 236, toiTroi), 226, do_)), g = round(lerp(lerp(44, 226, toiTroi), 58, do_)), b = round(lerp(lerp(34, 202, toiTroi), 40, do_)); c.lineCap = c.lineJoin = 'round';
    const X = (i: number) => { const u = i / N, v = 1 - u, k = sin(u * Math.PI), z = k * (gon * (sin(u * 8 - clock * 3.1) * 0.65 + sin(u * 15 - clock * 4.7) * 0.35) + rung * sin(u * 31 - clock * 34)); return [v * v * ax + 2 * v * u * mx + u * u * bx + nx * z, v * v * ay + 2 * v * u * my + u * u * by + ny * z]; };
    const P = Array.from({ length: N + 1 }, (_, i) => X(i));
    if (toiTroi > 0) { c.strokeStyle = `rgba(20,20,48,${0.42 * toiTroi})`; c.lineWidth = 3.6 * co; c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); } // trời tối: viền sẫm mờ cho dây sáng nổi lên
    c.strokeStyle = `rgba(${r},${g},${b},.88)`; for (let p = 0; p < 4; p++) { c.lineWidth = (2.3 - p * 0.42) * co; c.beginPath(); for (let i = p * 10; i <= p * 10 + 10; i++) { const [px, py] = P[i]; if (i === p * 10) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke(); }
  };
  const vong = (c: Ctx, t: Thing, y: number) => { // vòng gió êm: vành sáng quanh một cụm mây trắng
    const k = t.got ? min(1, t.got / 0.9) : 0, rx = U * 0.092 * (1 + k * 0.9), ry = U * 0.06 * (1 + k * 0.9); c.save(); c.globalAlpha = 1 - k; may(c, 'b', t.x, y + U * 0.01, U * 0.27); c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,205,70,.38)'; c.lineWidth = U * 0.03; c.beginPath(); c.ellipse(t.x, y, rx, ry, 0, 0, TAU); c.stroke(); c.strokeStyle = '#ffd23f'; c.lineWidth = U * 0.011; c.stroke();
    c.strokeStyle = 'rgba(255,252,226,.95)'; const a = clock * 1.8 + t.alt; for (const q of [0, Math.PI]) { c.beginPath(); c.ellipse(t.x, y, rx, ry, 0, a + q, a + q + 0.7); c.stroke(); } c.restore();
  };
  const set = (c: Ctx, t: Thing, y: number) => { // mây giông thỉnh thoảng loé chớp
    const r = U * 0.4, loe = sin(clock * 1.9 + t.alt * 1.7) + sin(clock * 5.3 + t.alt); may(c, 'giong', t.x, y, r); if (loe < 1.55) return;
    const k = min(1, (loe - 1.55) * 4), v = floor(clock * 9 + t.alt); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * 0.6; may(c, 'giong', t.x, y, r); c.restore();
    c.strokeStyle = `rgba(255,246,190,${k})`; c.lineWidth = U * 0.008; c.lineJoin = 'round'; c.beginPath(); let px = t.x + (bam(v) - 0.5) * r * 0.3, py = y + r * 0.1; c.moveTo(px, py); for (let i = 1; i < 5; i++) { px += (bam(v + i) - 0.5) * U * 0.07; py += U * 0.032; c.lineTo(px, py); } c.stroke();
  };
  const nota = (c: Ctx, n: Not) => { const k = n.t / 1.9, r = U * (0.013 + n.s * 0.006); c.globalAlpha = sin(min(1, k * 1.15) * Math.PI) * 0.9; c.save(); c.translate(n.x, n.y); c.rotate(sin(clock * 3 + n.s * 6) * 0.2); c.fillStyle = c.strokeStyle = '#fffbe8'; c.lineWidth = r * 0.34; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, r, r * 0.74, -0.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(r * 0.86, -r * 0.2); c.lineTo(r * 0.86, -r * 3.5); c.quadraticCurveTo(r * 1.2, -r * 2.5, r * 2.2, -r * 2.2); c.stroke(); c.restore(); c.globalAlpha = 1; };

  return {
    layout() {
      const { w, h } = s, cu = B; U = min(w, h * 0.66); B = min(w, U * 1.8); gh = h * 0.56; dat = to = null; coTay = false;
      if (!daXep) { x = aimX = w / 2; daXep = true; } else { x = w / 2 + ((x - w / 2) * B) / cu; aimX = x; }
      dungDat(); dungMay(); if (dat) hien = 1;
    },
    paint(c, w, h) {
      const chan = 1 - 1.35 * 0.56 * (1 - CHAN); sky(c, w, h, [...noi.troi.map(([k, m]) => [k * chan, m] as [number, string]), [1, noi.troi[noi.troi.length - 1][1]]]);
      if (noi.id === 'song') { const g = c.createRadialGradient(w * 0.7, h * chan * 0.86, 0, w * 0.7, h * chan * 0.86, h * 0.42); g.addColorStop(0, 'rgba(255,246,205,1)'); g.addColorStop(0.085, 'rgba(255,238,180,1)'); g.addColorStop(0.1, 'rgba(255,214,140,.55)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    },
    frame(dt, c) {
      step(dt);
      const { w, h } = s, xuong = tut(), night = clamp((alt - 220) / 420, 0, 0.82), chan = h - 1.35 * gh * (1 - CHAN);
      troi(c);
      if (hien < 1) { const g = c.createLinearGradient(0, chan + xuong, 0, h); g.addColorStop(0, '#a9c48a'); g.addColorStop(1, '#7ea44c'); c.fillStyle = g; c.fillRect(0, chan + xuong, w, h); }
      if (dat) { c.globalAlpha = hien; c.drawImage(dat, 0, datY + xuong, w, (dat.height / dat.width) * w); c.globalAlpha = 1; }
      if (night > 0) { // càng lên cao trời càng về chiều
        c.fillStyle = `rgba(28,34,82,${night})`; c.fillRect(0, 0, w, h);
        if (night > 0.3) { c.fillStyle = `rgba(255,250,220,${night})`; const cao = chan + xuong - h * 0.02; for (let i = 0; i < 34; i++) { const yy = (i * 137.5 + alt * 1.2) % h; if (yy > cao) continue; c.beginPath(); c.arc((i * 83.7) % w, yy, 1 + (i % 3) * 0.6, 0, TAU); c.fill(); } }
      }
      if (!coCo) coCo = !!THAT.v?.thu(c, -900, -900, U * 0.115 * 0.95, 1, { ten: 'chim', viec: 'bay', ngang: 0.55 }); // dựng sẵn con cò ngoài màn, không thì con đầu tiên bay vào làm khựng hình
      // Bạn nhỏ cầm cuộn dây. Khuất dưới màn rồi thì tay vẫn ở chỗ cũ so với mặt đất, nên đầu dây không bị nhảy
      const cao = gh * 0.34, kx = w / 2 + noi.dung * gh, y0 = h - gh * 0.07 + xuong, nhip = sin(clock * 5.2) * keo; let tx = kx + cao * 0.25, ty = y0 - cao * 0.76;
      if (y0 - cao * 1.1 < h) {
        shade(c, kx, y0, cao * 0.2);
        deo(c, kx, y0, cao, BI, { view: 'back', quay: clamp((x - kx) / w, -0.5, 0.5), nga: -cang * 0.11, nhun: 0.06 + cang * 0.16, chan: [[-9, -2], [9, -5]], tay: [[-18 + nhip * 2, -50 - nhip * 5], [25, -74 + sin(clock * 1.7) * 1.6 + nhip * 3]], cam: [null, 'cuon'], camTo: 1.25 }); [tx, ty] = tayO(kx, y0, cao, 1);
      }
      const e = coTay ? 1 - exp(-dt / 0.05) : 1; tayX += (tx - kx - tayX) * e; tayY += (ty - y0 - tayY) * e; coTay = true;
      for (const t of things) { if (!t.on) continue; const y = yOf(t.alt); if (y > -U * 0.2 && t.kind === 'may') vong(c, t, y); }
      // Vẽ diều trước rồi mới vẽ dây, để dây bám đúng nút buộc của chính khung hình này
      const S = U * 0.235 * (1 - 0.14 * min(1, alt / 300)), dx = x + sin(clock * 0.9) * U * 0.008, dy = ky() + sin(clock * 1.7) * U * 0.007 - keo * U * 0.01, dang = { nghieng: tilt, quay: clamp((vx / U) * 0.55, -0.45, 0.45), ngua: -0.1 - keo * 0.14, gio: 0.3 + cang * 0.45 + keo * 0.2, mau: cuaToi }, mo = safe > 0 ? 0.62 + 0.38 * sin(clock * 24) : 1;
      c.globalAlpha = mo; const n = THAT.v?.dieu?.(c, dx, dy, S, dang); nut = n ?? veDieuPhang(c, dx, dy, S, tilt, cuaToi); c.globalAlpha = 1;
      const sang = clamp((night - 0.34) / 0.12, 0, 1);
      if (!snapped) day(c, kx + tayX, y0 + tayY, nut[0], nut[1], bung, sang);
      else if (dutY < h * 1.2) day(c, kx + tayX, y0 + tayY, dutX, dutY, h * 0.16, sang);
      for (const t of things) { if (!t.on) continue; const y = yOf(t.alt); if (y < -U * 0.2) continue; if (t.kind === 'chim') bird(c, t.x, y, U * 0.115, sign(t.vx), clock + t.alt); else if (t.kind === 'giong') set(c, t, y); }
      for (const k of nhac) if (k.t < 1.9) nota(c, k);
      if (gust > 0) { const m = min(1, gust * 2, (2.4 - gust) * 4); c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const k = (clock * (0.9 + bam(i) * 0.6) + i * 0.29) % 1, d = U * (0.16 + bam(i + 20) * 0.16), gx = gustDir > 0 ? k * (w + d * 2) - d : w + d - k * (w + d * 2), yy = h * (0.16 + i * 0.075), q = gustDir * d; c.strokeStyle = `rgba(255,255,255,${0.55 * m * sin(k * Math.PI)})`; c.lineWidth = 1.4 + bam(i + 9) * 1.8; c.beginPath(); c.moveTo(gx - q / 2, yy); c.bezierCurveTo(gx - q / 6, yy - U * 0.024, gx + q / 6, yy + U * 0.02, gx + q / 2, yy); c.stroke(); } }
      ghim(c, () => { // Thước đo độ căng dây, phóng to vẫn nằm yên một chỗ
      const bx = w - 30, by = h * 0.3, bh = h * 0.32;
      c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 3, by - 3, 20, bh + 6, 10); c.fill();
      c.fillStyle = '#f4e8cc'; c.beginPath(); c.roundRect(bx, by, 14, bh, 7); c.fill();
      const k = tension / 100;
      if (k > 0.03) { c.fillStyle = k > 0.72 ? '#e5482f' : k > 0.45 ? '#f3b52f' : '#7cc04f'; c.beginPath(); c.roundRect(bx, by + bh * (1 - k), 14, bh * k, 7); c.fill(); }
      c.font = '700 13px "Be Vietnam Pro", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillStyle = night > 0.35 ? '#fff' : INK; c.fillText('Căng dây', w - 12, by + bh + 17); });
      s.prompt(over ? '' : !started ? 'Giữ để kéo diều lên, kéo ngang để lái' : tension > 72 ? 'Thả tay! Dây sắp đứt' : s.fresh && best < 40 && !hold ? 'Giữ tiếp để lên cao' : '', !over && tension > 72);
    },
    bu: step,
    tam: () => [s.w / 2 + (x - s.w / 2) * 0.8, min(s.h * 0.66, ky() + U * 0.22)],
    down(px) { aimX = px; giu = true; keoDay(); },
    move(px) { aimX = px; },
    up() { giu = false; keoDay(); },
    space(d) { if (d) aimX = x; giu = d; keoDay(); },
    phim(px, py) { phimX = px; if (!px) aimX = x; phimLen = py < 0; keoDay(); }, // phím lên để kéo dây, trái phải để lái
    soi: () => ({ alt, x, tension, lives, nut: [...nut], tay: [tayX, tayY], day: bung, rings, over, vat: things.filter((t) => t.on).map((t) => [t.kind, t.x, t.alt, t.vx]) }),
  };
}

export const info: Info = {
  id: 'tha-dieu', stats: ['mét'], lives: 3, lead: 'Diều của tớ lên cao', unit: 'mét',
  goals: [150, 230, 350, 540], thu: 50, goalText: (n) => `Đưa diều lên cao ${n} mét`,
  titles: ['Mới rời bờ đê', 'Diều đã no gió', 'Sáo diều vang xa', 'Diều chạm mây', 'Trạng nguyên thả diều'],
  xuong: { nut: 'Sửa diều', nutBan: (ten) => `Làm diều cho ${ten}`, mo: (el, o, xong) => moXuong(el, { ...o, sao }, xong) },
  canh: NOI.map((n) => n.ten), nen: (canh) => NOI[canh].nen,
};
export const mount = (root: HTMLElement) => { const thoi = play(root, info, create); return () => { thoi(); sao.tat(); anh.clear(); }; };
