// Nhảy sạp: các cặp sào tre gõ nhịp mở, mở, khép. Sào mở thì nhảy vào lòng sào, rồi nhảy ra khoảng trống trước khi sào khép.
import { phat, sfx } from '../audio.ts';
import { INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, gay, hangXem, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { shade } from '../art/props.ts';
import { hills, starsky } from '../art/que.ts';
import { bamboo, seeded } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { not } from '../audio.ts';
import { clamp, lerp } from '../engine/util.ts';

/** Áo của bạn nhảy: áo cóm trắng, váy chàm. */
const AO: KidLook[] = [{ shirt: '#fbf6ea', shorts: '#26304f', skin: '#f0c092', bow: true }, { shirt: '#8a2f56', shorts: '#26304f', skin: '#e3ae7e' }];
interface Nhay { o: number; tu: number; u: number; vap: number; lien: number; qua: number; lun: number; huong: number }

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, n = 4, CUOI = n * 2;
  // Một nhịp sạp dài bao lâu, phần mở của nhịp, và ở mức cao sào khép so le
  const B0 = [1.5, 1.24, 1.1, 1.075][l] * (1 + s.nhuong * 0.12), mo = [0.68, 0.64, 0.6, 0.57][l] + s.nhuong * 0.03, soLe = [0, 0, 0.5, 0.5][l], NHAY = 0.2;
  let clock = 0, over = false, nhip = 0, mang = 3, con = doi ? 45 : 0, vui = 0, phachT = -1, dau = true;
  const ds: Nhay[] = Array.from({ length: doi ? 2 : 1 }, () => ({ o: 0, tu: 0, u: 1, vap: 0, lien: 0, qua: 0, lun: 0, huong: 1 }));
  const diem = [0, 0], x0 = (i: number) => s.w * (doi ? 0.27 + i * 0.46 : 0.5), rongX = () => s.w * (doi ? 0.2 : 0.36), H = () => Math.min(s.h * 0.19, s.w * (doi ? 0.32 : 0.4), 160);
  /** Chỗ số lẻ là trong lòng cặp sào, chỗ số chẵn là khoảng trống an toàn giữa hai cặp. */
  const Y = (o: number) => { const k = clamp(o, 0, CUOI) / CUOI; return lerp(s.h * 0.84, s.h * 0.445, k); }, co = (o: number) => lerp(1, 0.76, o / CUOI), trong = (o: number) => o % 2 === 1;
  /** Pha của cặp sào thứ i: nhỏ hơn `mo` là đang mở. */
  const pha = (o: number, them = 0) => { const v = nhip + them + (o % 4 === 1 ? 0 : soLe); return v - Math.floor(v); };
  const ho = (i: number) => { const p = pha(i), k = p < mo ? Math.min(1, p / 0.09, (mo - p) / 0.07 + 0.12) : 0; return clamp(k, 0, 1); }; // độ hở của cặp sào, 1 là mở hết
  const viet = () => { if (doi) s.bang(ds.map((_, i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: diem[i] })), -1); else s.stat(0, diem[0]); };
  const vap = (p: Nhay, i: number) => {
    p.vap = 1; p.lien = 0; phat('khep', { to: 0.8 }); phat('oa', { to: 0.35, tre: 0.1 }); s.shake(0.12); s.float('Kẹp chân rồi!', x0(i), Y(p.o) - H(), '#ffb0a0', 24, 0.9);
    if (!doi) { sfx.miss(); s.lives(--mang); if (mang <= 0) { over = true; s.finish(diem[0], 'nhịp sạp', 1.2, thi || diem[0] >= s.goal); } }
  };
  const nhay = (i: number) => {
    const p = ds[i]; p.lun = 1; if (over || p.vap > 0 || p.u < 0.75) return; dau = false; p.tu = p.o; const m = p.o + p.huong; if (m > CUOI || m < 0) return; p.o = m; p.u = 0; phat('buoc', { to: 0.5 }); phat('ne', { to: 0.12 });
  };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); if (over) return; const B = B0 * (1 - Math.min(0.13, (doi ? 45 - con : diem[0] * 0.55) * 0.004)); nhip += dt / B;
    // Tiếng tre: hai tiếng mở giữa nhịp, một tiếng khép
    const c3 = Math.floor((nhip % 1) / (mo / 2)); if (c3 !== phachT) { phachT = c3; if (nhip % 1 >= mo) { phat('khep', { to: 0.75 }); sfx.drum(0.5); } else { phat('tre', { to: c3 ? 0.4 : 0.55, cao: c3 ? 2 : 0 }); not('trung', [65, 69, 72, 77, 72, 69][Math.floor(nhip * 2) % 6], { to: 0.34 }); } }
    ds.forEach((p, i) => {
      p.lun = Math.max(0, p.lun - dt * 6); if (p.vap > 0) { p.vap -= dt; if (p.vap <= 0) { p.o = clamp(p.o - p.huong, 0, CUOI); p.u = 1; } return; }
      if (p.u < 1) { p.u = Math.min(1, p.u + dt / NHAY); if (p.u < 1) return; if (trong(p.o)) { if (pha(p.o) >= mo) return vap(p, i); phat('go2', { to: 0.16 }); } else { p.lien++; diem[i]++; viet(); if (p.lien % 10 === 0) { vui = 1.3; sfx.reo(); s.float(`${p.lien} nhịp liền!`, x0(i), Y(p.o) - H() * 1.1, '#b9f07c', 24, 0.9); } if (p.o === 0 || p.o === CUOI) { p.qua++; p.huong *= -1; sfx.pickup(); s.float('Qua sạp!', x0(i), Y(p.o) - H() * 1.05, '#ffd23f', 22, 0.8); } } if (!doi && diem[0] >= s.goal) { over = true; vui = 3; } return; }
      if (trong(p.o) && pha(p.o) >= mo) vap(p, i); // đứng trong lòng sào lúc sào khép
    });
    if (doi && !over && (con -= dt) <= 0) { over = true; vui = 3; sfx.home(); s.tongKet([...diem], undefined, 1.3); }
  };
  const veSap = (c: Ctx, i: number, o: number) => { const y = Y(o), k = ho(o), g = (5 + k * 15) * co(o) * Math.min(1.2, s.h / 760), R = rongX() * co(o) * 1.05, day = 9 * co(o); for (const d of [-1, 1]) gay(c, x0(i) - R, y + d * g, x0(i) + R, y + d * g, day, k > 0.5 ? '#e3c06a' : '#d98d4a'); if (k > 0.6 && (l < 2 || s.fresh)) { const p = ds[i]; if (o === p.o + p.huong && p.u >= 1 && !p.vap) { c.fillStyle = 'rgba(185,240,124,.4)'; c.beginPath(); c.ellipse(x0(i), y, R * 0.42, g * 0.62, 0, 0, Math.PI * 2); c.fill(); } } };
  const nguoiGo = (c: Ctx, i: number, o: number, L: KidLook, g: -1 | 1) => { const y = Y(o), h = H() * 0.62 * co(o), x = x0(i) + g * (rongX() * co(o) * 1.05 + h * 0.12); deo(c, x, y + h * 0.16, h, L, { nhun: 0.85, quay: -g * 0.8, tay: [[-g * 16 - 4, -16 - ho(o) * 4], [-g * 16 + 4, -8 + ho(o) * 4]] }); };
  return {
    nhieuTay: true,
    paint(c, w, h) {
      starsky(c, w, h * 0.42, seeded(4)); hills(c, w, h * 0.35, h * 0.15, '#2f4a5b', seeded(3)); hills(c, w, h * 0.37, h * 0.08, '#24394a', seeded(9));
      const g = c.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.6, h * 0.62); g.addColorStop(0, '#c98a4a'); g.addColorStop(0.5, '#8a5a38'); g.addColorStop(1, '#4a3230'); c.fillStyle = g; c.fillRect(0, h * 0.365, w, h);
      for (const x of [0.16, 0.84]) { const X = w * x, Yy = h * 0.365, W = w * 0.24; c.fillStyle = '#5b3a24'; for (const k of [-0.36, -0.12, 0.12, 0.36]) c.fillRect(X + W * k, Yy - h * 0.035, 5, h * 0.04); c.fillStyle = '#8a5a34'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.rect(X - W * 0.44, Yy - h * 0.075, W * 0.88, h * 0.043); c.fill(); c.stroke(); c.fillStyle = '#ffd98a'; for (const k of [-0.24, 0.06]) c.fillRect(X + W * k, Yy - h * 0.066, W * 0.16, h * 0.024); c.fillStyle = '#6b4a2c'; c.beginPath(); c.moveTo(X - W * 0.56, Yy - h * 0.072); c.lineTo(X - W * 0.3, Yy - h * 0.135); c.lineTo(X + W * 0.3, Yy - h * 0.135); c.lineTo(X + W * 0.56, Yy - h * 0.072); c.closePath(); c.fill(); c.stroke(); }
      bamboo(c, w * 0.99, h * 0.39, w * 0.2, h * 0.2, seeded(7), '#2d5a45');
    },
    frame(dt, c) {
      step(dt); const { w, h } = s; const fx = w * 0.5, fy = h * 0.375; // bếp lửa giữa sân
      for (const [m, r] of [['rgba(255,150,50,.25)', 46], ['#e8622a', 17], ['#ffc53d', 10]] as const) { c.fillStyle = m; c.beginPath(); if (r > 40) c.arc(fx, fy - 10, r + Math.sin(clock * 9) * 4, 0, Math.PI * 2); else { const f = r * (1.9 + 0.25 * Math.sin(clock * 11 + r)); c.moveTo(fx - r, fy); c.quadraticCurveTo(fx - r * 0.9, fy - f * 0.6, fx + Math.sin(clock * 7) * 4, fy - f); c.quadraticCurveTo(fx + r * 0.9, fy - f * 0.6, fx + r, fy); } c.fill(); }
      hangXem(c, w * 0.42, h * 0.4, h * 0.07, clock, vui, 4, 5); c.save(); c.translate(w * 0.58, 0); hangXem(c, w * 0.42, h * 0.4, h * 0.07, clock, vui, 4, 8); c.restore();
      ds.forEach((_, i) => { for (let o = CUOI - 1; o >= 1; o -= 2) { veSap(c, i, o); nguoiGo(c, i, o, NGUOI[4 + ((o + i) % 10)].look, -1); nguoiGo(c, i, o, NGUOI[4 + ((o + 5 + i) % 10)].look, 1); } });
      ds.forEach((p, i) => { const u = p.u, o = lerp(p.tu, p.o, u), b = p.u < 1 ? Math.sin(u * Math.PI) : 0, y = Y(p.vap > 0 ? p.o : p.u < 1 ? o : p.o), k = co(o), hh = H() * k; shade(c, x0(i), y, hh * 0.18); deo(c, x0(i), y - b * hh * 0.26, hh, AO[i], { view: p.huong > 0 ? 'back' : 'front', nhun: p.vap > 0 ? 0.6 : 0.12 + (1 - b) * 0.06, chan: b ? [[-9, -9], [8, -1]] : [[-7, -3], [7, -3]], nga: p.vap > 0 ? Math.sin(clock * 30) * 0.12 : 0, tay: [[-26 - b * 4, -54 - b * 14], [26 + b * 4, -54 - b * 14]], mood: p.vap > 0 ? 'lo' : vui > 0 ? 'cuoi' : 'vui' }); });
      const bh = Math.min(78, h * 0.11); ds.forEach((p, i) => nutTo(c, (i * w) / ds.length + 10, h - bh - 12, w / ds.length - 20, bh, doi ? `${NGUOI[i].ten}, nhảy!` : 'Nhảy!', doi ? NGUOI[i].mau : '#c23a24', p.lun, 25));
      if (doi) chuVien(c, `${Math.max(0, Math.ceil(con))} giây`, w / 2, h * 0.17, 24, '#fffdf6'); else if (!over) s.prompt(s.fresh && (dau || diem[0] < 6) ? ds[0].o % 2 ? 'Chạm để nhảy ra trước khi sào khép' : 'Sào vừa mở thì chạm để nhảy vào' : '');
    },
    down(x) { nhay(doi && x > s.w / 2 ? 1 : 0); },
    space(d) { if (d) nhay(0); },
    soi: () => { const p = ds[0], m = p.o + p.huong, v = (o: number) => (trong(o) ? pha(o, NHAY / B0) : -1); return { p, sau: v(m), nay: trong(p.o) ? pha(p.o) : -1, mo, B: B0, over }; },
  };
}

export const info: Info = {
  id: 'nhay-sap', stats: ['nhịp'], lives: 3, lead: 'Nhảy sạp, tui nhảy đúng', unit: 'nhịp', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true,
  luatChung: () => 'Mỗi bạn một dãy sạp ở nửa màn hình của mình, cùng nhảy 45 giây. Ai nhảy đúng nhiều nhịp hơn thì thắng.',
  goals: [25, 40, 45, 50], thu: 10, goalText: (g, l) => `Nhảy đúng ${g} nhịp${['', ', sào gõ nhanh hơn', ', các cặp sào mở so le', ', so le và rất nhanh'][l]}`,
  titles: ['Sào khép nhanh quá', 'Chân nhẹ ghê', 'Bước theo tiếng tre', 'Múa giữa rừng tre', 'Ngôi sao đêm hội'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
