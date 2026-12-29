// Nhảy lò cò: thả miếng ngói vào ô, rồi nhảy từng ô, chừa ô có ngói, quay về nhặt ngói.
import { tayO } from '../art/nguoi-that.ts';
import { hinh } from '../art/vat-that.ts';
import { phat, sfx } from '../audio.ts';
import { FRIENDS, HOA, INK, TEO, kid, type Ctx } from '../art/figures.ts';
import { deo } from '../art/nguoi-deo.ts';
import { paintCourt, shade } from '../art/props.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { manhNgoi } from './san/do.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

/** Các hàng ô từ gần tới xa; hàng hai ô thì đáp cả hai chân. */
const HANG = [[1], [2], [3], [4, 5], [6], [7, 8], [9]];
const LUOT = { dau: [1, 1, 2, 1], ngoi: [2.3, 3.4, 4.5, 6.6], dung: [4.2, 2.5, 1.65, 1.2], mep: [0, 0.07, 0.13, 0.19] };

export function create(s: Stage): Game {
  const l = Math.min(3, s.level), u = Math.min(s.w / 390, s.h / 740);
  const y0 = s.h * 0.845, y1 = s.h * 0.2, rh = (y0 - y1) / HANG.length;
  const rong = (r: number) => Math.min(s.w * 0.23, rh * 1.25) * (1.06 - r * 0.045);
  /** Hình chữ nhật của một ô. */
  const o = (n: number) => { const r = HANG.findIndex((h) => h.includes(n)), w = rong(r), hai = HANG[r].length === 2, i = HANG[r].indexOf(n), y = y0 - (r + 1) * rh; return { r, x: s.w / 2 + (hai ? (i - 1) * w : -w / 2), y, w, h: rh }; };
  const giua = (r: number, bo = 0) => { const con = HANG[r].filter((n) => n !== bo), q = con.map(o); return { x: q.reduce((a, b) => a + b.x + b.w / 2, 0) / q.length, y: q[0].y + rh * 0.8, hai: con.length === 2 }; };
  const nha = { x: s.w / 2, y: s.h * 0.945 };

  let muc = LUOT.dau[l], got = 0, mang = 3, pha: 'nem' | 'bay' | 'di' | 'nga' | 'mung' = 'nem', t = 0, clock = 0, over = false;
  let hang = -1, ve = false, cam = false, can = 1, bay = 1, x = nha.x, y = nha.y, tu = { x, y }, toi = { x, y }, hai = true, cho: [number, number] | null = null;
  let tayN: [number, number] = [0, 0]; // bàn tay đang cầm ngói
  let ngoi = { x: 0, y: 0 }, nTu = { x: 0, y: 0 }, chay = 0, nghieng = 0, lien = 0;

  const hangNgoi = () => o(muc).r;
  /** Hàng phải nhảy tới kế tiếp; -1 là về nhà. Ô ngói đứng một mình thì nhảy qua luôn. */
  const ke = () => { let r = hang + (ve ? -1 : 1); if (r >= 0 && r < HANG.length && HANG[r].length === 1 && HANG[r][0] === muc) r += ve ? -1 : 1; return r; };
  const cuoi = () => { const r = HANG.length - 1; return HANG[r][0] === muc ? r - 1 : r; };
  /** Đang đứng sát ô ngói trên đường về thì phải nhặt trước đã. */
  const phaiNhat = () => ve && !cam && (hangNgoi() === hang || ke() < hangNgoi());

  /** Vệt sáng bắt đầu ở chỗ mà chừng một hai giây nữa thì tới đúng ô, để bé khỏi đợi lâu. */
  const henSang = () => { const n = HANG.length * 2, r = hangNgoi() + 0.5; return ((Math.random() < 0.5 ? r : n - r) + n) / LUOT.ngoi[l] - rand(0.9, 2.1); };
  chay = henSang();
  const batDau = () => { pha = 'nem'; t = 0; chay = henSang(); hang = -1; ve = false; cam = false; hai = true; bay = 1; can = 1; x = nha.x; y = nha.y; cho = null; };
  const nga = (vi: string) => {
    mang--; lien = 0; pha = 'nga'; t = 0; can = 0; if (!phat('vatnga', { to: 0.7 })) sfx.slap(0.8); sfx.miss(); phat('oa', { to: 0.4, tre: 0.25 }); s.lives(mang); s.shake(0.18); s.puff(x, y, 8, 5);
    s.float(vi, s.w / 2, s.h * 0.5, '#ffb0a0', 30, 1.2);
    if (mang <= 0) { over = true; s.finish(got, 'hết lượt', 1.3); }
  };
  const nhay = (r: number) => {
    const g = r < 0 ? { ...nha, hai: true } : giua(r, muc);
    tu = { x, y }; toi = { x: g.x, y: g.y }; bay = 0; hang = r; hai = g.hai; sfx.whoosh();
  };

  const nem = () => {
    const r = Math.min(HANG.length - 1, Math.floor(viTri())), dich = hangNgoi(), trung = r === dich, q = trung ? o(muc) : o(HANG[r][0]);
    nTu = { x: tayN[0], y: tayN[1] }; ngoi = { x: q.x + q.w * (trung ? 0.5 : rand(0.3, 0.7)), y: q.y + q.h * 0.42 }; pha = 'bay'; t = 0; sfx.throw(0.4);
    bayTrung = trung;
  };
  let bayTrung = false;
  const viTri = () => { const n = HANG.length, k = (chay * LUOT.ngoi[l]) % (n * 2); return clamp(k < n ? k : n * 2 - k, 0, n - 0.001); };

  const cham = (px: number, py: number): void | false => {
    if (over || pha === 'nga' || pha === 'mung' || pha === 'bay') return;
    if (pha === 'nem') { if (t > 0.25) nem(); return; }
    if (bay < 1) { if (bay > 0.45) cho = [px, py]; return; }
    if (phaiNhat()) {
      if (Math.hypot(px - ngoi.x, py - ngoi.y) < Math.max(34, rh * 0.62)) { cam = true; can = 1; sfx.pickup(); s.float('Nhặt được ngói!', ngoi.x, ngoi.y - 26, '#b9f07c', 21, 0.8); } else sfx.tick();
      return;
    }
    const r = ke();
    if (r < 0) { nhay(-1); return; } // về nhà thì chạm đâu cũng được
    const dich = HANG[r].filter((n) => n !== muc), m = LUOT.mep[l];
    for (const n of HANG.flat()) {
      const q = o(n), noi = l === 0 ? 10 : 3;
      if (px < q.x - noi || px > q.x + q.w + noi || py < q.y - noi || py > q.y + q.h + noi) continue;
      if (dich.includes(n)) {
        const ex = Math.min(px - q.x, q.x + q.w - px) / q.w, ey = Math.min(py - q.y, q.y + q.h - py) / q.h;
        if (l > 0 && Math.min(ex, ey) < m) { nhay(r); giam = true; } else nhay(r);
        return;
      }
      if (l === 0) { if (n === muc) { sfx.tick(); s.float('Chừa ô này ra!', q.x + q.w / 2, q.y, '#fff3c4', 20, 0.8); } continue; } // mức Dễ: chạm lộn thì chỉ nhắc, không phạt
      if (q.r === hang) continue;
      nga(n === muc ? 'Ô có ngói mà!' : 'Lộn ô rồi!'); return;
    }
    return false; // chạm ra ngoài ô thì để xoay máy quay
  };
  let giam = false;

  const dap = () => { // vừa chạm đất
    if (!phat('buocgach', { to: 0.85 })) sfx.slap(0.35); s.puff(x, y, 3, 4); can = 1; lien++;
    if (giam) { giam = false; nga('Giẫm vạch!'); return; }
    if (hang < 0) {
      got++; pha = 'mung'; t = 0; sfx.home(); sfx.clap(); sfx.reo(); s.stat(0, got); s.stat(1, lien);
      s.float(`Xong ô ${muc}!`, s.w / 2, s.h * 0.5, '#ffd23f', 32, 1.1); muc = (muc % 9) + 1; return;
    }
    s.stat(1, lien);
    if (!ve && hang === cuoi()) { ve = true; s.float('Quay về nào!', x, y - 90 * u, '#b9f07c', 21, 0.8); }
    if (cho) { const [a, b] = cho; cho = null; cham(a, b); }
  };

  const step = (dt: number) => {
    clock += dt; t += dt; nghieng += (((1 - can) * (pha === 'di' ? 1 : 0)) - nghieng) * Math.min(1, dt * 8);
    if (over) return;
    if (pha === 'nem') { chay += dt; return; }
    if (pha === 'bay') {
      if (t < 0.5) return;
      if (!phat('soi', { to: 0.9, cao: -4 })) sfx.clack(0.6);
      if (bayTrung) { pha = 'di'; can = 1; s.float('Trúng ô!', ngoi.x, ngoi.y - 24, '#b9f07c', 22, 0.7); }
      else { s.float('Lệch ô, thả lại!', s.w / 2, s.h * 0.5, '#fff3c4', 24, 1); if (l >= 2) { mang--; s.lives(mang); sfx.miss(); if (mang <= 0) { over = true; s.finish(got, 'thả ngói trượt', 1.1); return; } } batDau(); }
      return;
    }
    if (pha === 'nga') { if (t > 1.2) { pha = 'di'; hang = -1; ve = false; cam = false; bay = 1; can = 1; x = nha.x; y = nha.y; hai = true; cho = null; } return; }
    if (pha === 'mung') { if (t > 1) batDau(); return; }
    if (bay < 1) {
      bay = Math.min(1, bay + dt / 0.24); x = lerp(tu.x, toi.x, bay); y = lerp(tu.y, toi.y, bay);
      if (bay >= 1) dap();
      return;
    }
    if (hang >= 0) { // đứng một chân thì mau mỏi, hai chân thì được thở
      can -= (dt / LUOT.dung[l]) * (hai ? 0.35 : 1);
      if (can < 0.35 && Math.sin(clock * 20) > 0.9) sfx.tick();
      if (can <= 0) nga('Mất thăng bằng!');
    }
  };

  const chuO = (c: Ctx, n: number) => { const q = o(n); c.fillText(n === 9 ? 'TRĂNG' : String(n), q.x + q.w / 2, q.y + q.h * 0.32); };

  // ---------- Sân 3D ----------
  const vach = (c: Ctx) => {
    c.strokeStyle = '#fffdf6'; c.fillStyle = 'rgba(255,253,246,.13)'; c.lineWidth = 4.5; c.lineJoin = 'round';
    for (const n of HANG.flat()) { const q = o(n); c.beginPath(); if (n === 9) { c.moveTo(q.x - q.w * 0.3, q.y + q.h); c.bezierCurveTo(q.x - q.w * 0.3, q.y - q.h * 0.25, q.x + q.w * 1.3, q.y - q.h * 0.25, q.x + q.w * 1.3, q.y + q.h); c.closePath(); } else c.rect(q.x, q.y, q.w, q.h); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(255,253,246,.92)'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const n of HANG.flat()) { c.font = `400 ${rh * (n === 9 ? 0.24 : 0.34)}px Bungee, sans-serif`; chuO(c, n); }
    c.beginPath(); c.moveTo(s.w * 0.24, y0 + 9); c.lineTo(s.w * 0.76, y0 + 9); c.stroke();
  };
  let tay3: V3 = [0, 1, 0];
  const ve3 = (d: San3D, c: Ctx) => {
    const r = ke(), nhat = pha === 'di' && phaiNhat(), sang = l === 0 || s.fresh, size = 104 * u, to = (n: number, mau: string, mo: number) => { const q = o(n); d.o(q.x + 3, q.y + 3, q.w - 6, q.h - 6, mau, mo); };
    [[-2.2, 0.3, TEO], [2.2, 0.42, FRIENDS[4]], [-2.25, 0.68, FRIENDS[2]]].forEach(([dx, y, look], i) => d.tu(s.w / 2 + (dx as number) * 80 * u, s.h * (y as number), 94 * u, look as typeof TEO, pha === 'mung' ? 'reo' : i === 1 ? 'chi' : 'votay', { yaw: (dx as number) < 0 ? 1.3 : -1.3, id: `x${i}`, noi: i === 2 || pha === 'nga', net: pha === 'nga' ? 'cuoi2' : 'vui2' }));
    if (pha === 'nem') { to(muc, '#ffd23f', 0.35 + 0.2 * Math.sin(clock * 7)); const v = Math.min(HANG.length - 1, Math.floor(viTri())); for (const n of HANG[v]) to(n, v === hangNgoi() ? '#8ff07c' : '#fffdf6', v === hangNgoi() ? 0.85 : 0.6); }
    else if (pha === 'di' && sang && bay >= 1 && !nhat && r >= 0) for (const n of HANG[r]) if (n !== muc) to(n, '#ffd23f', 0.42 + 0.22 * Math.sin(clock * 8));
    if (pha !== 'nem' && pha !== 'mung' && !cam) { const k = pha === 'bay' ? clamp(t / 0.5, 0, 1) : 1, b = d.P(ngoi.x, ngoi.y, 1.5), p: V3 = [lerp(tay3[0], b[0], k), lerp(tay3[1], b[1], k) + Math.sin(k * Math.PI) * 0.6, lerp(tay3[2], b[2], k)]; d.vat('ngoi', manhNgoi, p, [pha === 'bay' ? k * 9 : 0, 0.6 + k * 5, 0]); if (nhat) d.vong([p[0], 0, p[2]], 0.26 + 0.05 * Math.sin(clock * 9), '#ffd23f', 0.05); }
    const cao = Math.sin(clamp(bay, 0, 1) * Math.PI) * 34 * u + (pha === 'mung' ? Math.abs(Math.sin(t * 9)) * 16 * u : 0), mot = pha === 'di' && !hai, lac = Math.sin(clock * (8 + nghieng * 9)) * (0.03 + nghieng * 0.3), truoc = ve || pha === 'mung' || pha === 'nga', o_ = { yaw: truoc ? 0 : Math.PI, cao, id: 'hoa', do_: pha === 'nga' ? Math.min(1.35, t * 6) : undefined };
    const n = pha === 'nem' || pha === 'bay' ? d.deo(x, y, size, HOA, { nhun: 0.14, nga: pha === 'bay' ? 0 : 0.06, chan: [[-7, -5], [7, -2]], tay: [[-22, -44], pha === 'bay' ? [15, -80] : [28, -52 - 6 * Math.sin(clock * 5)]], mood: 'vui' }, o_)
      : mot || bay < 1 ? d.deo(x, y, size, HOA, { nhun: bay < 1 ? 0.05 : 0.16, nga: mot ? lac : 0, chan: [[-3, -3], [6, bay < 1 && hai ? -9 : -25]], tay: [[-27, -56 - 6 * Math.sin(clock * 6)], [27, -56 + 6 * Math.sin(clock * 6)]], mood: can < 0.4 ? 'lo' : 'vui' }, o_)
      : d.kid(x, y, size, HOA, { view: 'front', stride: 0, running: false, arm: pha === 'mung' ? 1 : 0.6, mood: pha === 'nga' ? 'lo' : pha === 'mung' ? 'cuoi' : can < 0.4 ? 'lo' : 'vui' }, o_);
    if (n && (pha === 'nem' || cam)) { tay3 = n.tay(truoc ? 0 : 1); d.vat('ngoi', manhNgoi, [tay3[0], tay3[1] - 0.02, tay3[2]], [1.1, truoc ? 0 : Math.PI, 0.2]); }
    if (pha === 'di' && hang >= 0 && bay >= 1) { const q = d.man(d.P(x, y, size * 1.22)); thanh(c, q[0], q[1], Math.max(u, 0.7)); }
  };
  /** Thanh thăng bằng. */
  const thanh = (c: Ctx, tx: number, by: number, u: number) => { const bw = 58 * u; c.fillStyle = 'rgba(43,29,21,.6)'; c.beginPath(); c.roundRect(tx - bw / 2 - 2, by - 2, bw + 4, 12 * u + 4, 7); c.fill(); c.fillStyle = can > 0.5 ? '#8fc06a' : can > 0.25 ? '#f2bd3a' : '#dd5a44'; c.beginPath(); c.roundRect(tx - bw / 2, by, Math.max(4, bw * can), 12 * u, 6); c.fill(); };

  return {
    san: { kieu: 'mat', nen: 'gach', lang: 'nha', met: () => 80 * u, khung: () => { const q = o(9), W = Math.max(rong(3) * 2.1, 3.2 * 80 * u); return [s.w / 2 - W / 2, q.y, s.w / 2 + W / 2, nha.y + 14 * u]; }, rong: () => { const W = 5.6 * 80 * u; return [s.w / 2 - W / 2, y1 - 30 * u, s.w / 2 + W / 2, nha.y + 30 * u]; }, sat: s.h > s.w ? 0.86 : 0.95, theo: 0.4, vach, ve: ve3 },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.13, 'gach', 77);
      for (const [px, look] of [[0.12, TEO], [0.88, FRIENDS[4]], [0.1, FRIENDS[2]]] as const) kid(c, w * px, h * (px === 0.1 ? 0.62 : 0.4), 92 * u, look, { view: 'front', stride: 0, running: false, arm: 0.6, mood: 'cuoi' });
      vach(c);
    },
    frame(dt, c) {
      step(dt);
      const r = ke(), nhat = pha === 'di' && phaiNhat(), sang = l === 0 || s.fresh;
      if (!over) s.prompt(pha === 'nem' ? `Chạm khi vệt sáng tới ô ${muc === 9 ? 'trăng' : muc}` : pha === 'di' && s.fresh ? (nhat ? 'Chạm miếng ngói để nhặt' : hang < 0 && !ve ? 'Chạm từng ô để nhảy, chừa ô có ngói' : '') : nhat ? 'Nhặt ngói!' : '', nhat);
      if (s.ve3(c)) return;
      const to = (n: number, col: string) => { const q = o(n); c.fillStyle = col; c.fillRect(q.x + 3, q.y + 3, q.w - 6, q.h - 6); };
      if (pha === 'nem') { to(muc, `rgba(255,210,63,${0.35 + 0.2 * Math.sin(clock * 7)})`); const v = Math.min(HANG.length - 1, Math.floor(viTri())); for (const n of HANG[v]) to(n, v === hangNgoi() ? 'rgba(143,240,124,.85)' : 'rgba(255,253,246,.62)'); }
      else if (pha === 'di' && sang && bay >= 1 && !nhat && r >= 0) for (const n of HANG[r]) if (n !== muc) to(n, `rgba(255,210,63,${0.42 + 0.22 * Math.sin(clock * 8)})`);
      // Miếng ngói
      if (pha !== 'nem' && pha !== 'mung' && !cam) {
        const k = pha === 'bay' ? clamp(t / 0.5, 0, 1) : 1, nx = lerp(nTu.x, ngoi.x, k), ny = lerp(nTu.y, ngoi.y, k) - Math.sin(k * Math.PI) * 70 * u;
        if (nhat) { c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.arc(nx, ny, (20 + 5 * Math.sin(clock * 9)) * u, 0, TAU); c.stroke(); }
        if (!hinh(c, 'ngoi', nx, ny, 25 * u, k * 7, pha === 'bay' ? 1 : 0.8)) { c.save(); c.translate(nx, ny); c.rotate(k * 7); c.fillStyle = '#a8442c'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-13 * u, -8 * u); c.lineTo(11 * u, -10 * u); c.lineTo(14 * u, 7 * u); c.lineTo(-9 * u, 11 * u); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      }
      const cao = Math.sin(clamp(bay, 0, 1) * Math.PI) * 34 * u, mot = pha === 'di' && !hai, size = 104 * u, lac = Math.sin(clock * (8 + nghieng * 9)) * (0.03 + nghieng * 0.3);
      shade(c, x, y, 22 * u * (1 - cao / 90));
      c.save(); c.translate(x, y - cao - (pha === 'mung' ? Math.abs(Math.sin(t * 9)) * 16 * u : 0)); c.rotate(pha === 'nga' ? Math.min(1.35, t * 6) : mot ? lac : 0);
      // Miếng ngói luôn ở tay phải: lúc ngắm, và từ khi nhặt lên cho tới lúc về nhà
      const truoc = ve || pha === 'mung' || pha === 'nga', view = truoc ? 'front' : 'back', do_ = pha === 'nem' || cam ? { cam: truoc ? ['ngoi', null] as const : [null, 'ngoi'] as const, camTo: 2 } : {};
      if (pha === 'nem' || pha === 'bay') deo(c, 0, 0, size, HOA, { view, ...do_, nhun: 0.14, nga: pha === 'bay' ? 0 : 0.06, chan: [[-7, -5], [7, -2]], tay: [[-22, -44], pha === 'bay' ? [15, -80] : [28, -52 - 6 * Math.sin(clock * 5)]], mood: can < 0.4 ? 'lo' : 'vui' });
      else if (mot || bay < 1) deo(c, 0, 0, size, HOA, { view, ...do_, nhun: bay < 1 ? 0.05 : 0.16, chan: [[-3, -3], [6, bay < 1 && hai ? -9 : -25]], tay: [[-27, -56 - 6 * Math.sin(clock * 6)], [27, -56 + 6 * Math.sin(clock * 6)]], mood: can < 0.4 ? 'lo' : 'vui' });
      else kid(c, 0, 0, size, HOA, { view, ...do_, stride: 0, running: false, arm: pha === 'mung' ? 1 : 0.6, mood: pha === 'nga' ? 'lo' : pha === 'mung' ? 'cuoi' : can < 0.4 ? 'lo' : 'vui' });
      c.restore(); if (pha === 'nem') tayN = tayO(x, y, size, 1);
      if (pha === 'di' && hang >= 0 && bay >= 1) { // thanh thăng bằng
        thanh(c, x, y - size - 16 * u, u);
      }
    },
    soi: () => { const r = ke(), q = HANG[r] ? giua(r, muc) : nha; return { pha, muc, hang, ve, cam, r, dich: hangNgoi(), v: Math.floor(viTri()), nhat: phaiNhat(), oKe: [q.x, q.y], ngoi, got, mang, bay, over }; },
    down: cham, tam: () => [lerp(s.w / 2, x, 0.6), pha === 'nem' ? Math.min(s.h * 0.78, o(muc).y + rh * 0.5 + s.h * 0.14) : lerp(s.h * 0.5, y - 50 * u, 0.75)],
    space(k) { if (k && pha === 'nem') cham(0, 0); },
  };
}

export const info: Info = {
  id: 'lo-co', stats: ['ô', 'bước liền'], lives: 3, lead: 'Tớ nhảy lò cò qua', unit: 'ô',
  luotGiay: 90,
  goals: [3, 4, 5, 9], goalText: (n, l) => l === 3 ? 'Nhảy trọn chín ô, đứng một chân rất mau mỏi' : `Nhảy xong ${n} ô ngói${['', '', ', không được giẫm vạch'][l]}`,
  titles: ['Chân còn run', 'Đứng một chân ngon ơ', 'Bước nào trúng bước đó', 'Nhẹ như chuồn chuồn', 'Nhảy tới cung trăng'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
