// Đi cà kheo: người ngả bên nào thì bước chân bên đó cho khỏi ngã. Bước đúng lúc thì bước dài.
import { phat, sfx } from '../audio.ts';
import { BI, type Ctx } from '../art/figures.ts';
import { caKheo, chuThuong, chuVien, dayHoi, hangXem, laCo, muiTen, nutTo } from '../art/hoi.ts';
import { paintCourt } from '../art/props.ts';
import { communalHouse } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { clamp, lerp } from '../engine/util.ts';

const DUA = 25;
interface Di { a: number; v: number; m: number; chan: number; nhac: number; te: number; lien: number; buoc: number; nut: [number, number] }

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level;
  const NGA = [0.6, 0.56, 0.5, 0.43][l], nhip = [0.62, 0.54, 0.47, 0.42][l], doc = [2.5, 3.05, 3.3, 3.5][l];
  const moi = (g: number): Di => ({ a: 0.12 * g, v: 0, m: 0, chan: 0, nhac: 0, te: 0, lien: 0, buoc: 0, nut: [0, 0] });
  const di = doi ? [moi(1), moi(-1)] : [moi(1)];
  let mang = 3, over = false, clock = 0, gioCho = l ? 7 : 99, gio = 0, gioHuong = 1, vui = 0, dau = true;
  const tam = (i: number) => (doi ? s.w * (0.26 + i * 0.48) : s.w / 2), dayY = () => s.h * 0.77, tren = () => s.h * 0.36, cao = () => Math.min(s.h * 0.25, s.w * (doi ? 0.42 : 0.52));
  /** Điểm trên sân cách người đi `d` mét về phía trước. */
  const xa = (d: number) => { const k = 1 / (1 + Math.max(-0.9, d) * 0.17); return { y: tren() + (dayY() - tren()) * k, k }; };
  const tron = (m: number) => l >= 2 && m % 18 > 11 && m % 18 < 15.5; // đoạn đất ướt

  const te = (p: Di, i: number) => {
    p.te = doi ? 1.5 : 1.35; p.lien = 0; if (!phat('vatnga', { to: 0.8 })) sfx.slap(0.9); phat('oa', { to: 0.5, tre: 0.15 }); s.shake(0.2); s.puff(tam(i), dayY(), 10, 6);
    s.float('Ngã rồi!', tam(i), dayY() - cao(), '#ffb0a0', 30, 1.1);
    if (!doi) { sfx.miss(); s.lives(--mang); if (mang <= 0) { over = true; s.finish(Math.floor(p.m), `đi vững nhất được ${p.buoc} bước`, 1.3); } }
  };

  const buoc = (i: number, ben: number) => {
    const p = di[i]; p.nut[ben < 0 ? 0 : 1] = 1; if (over || p.te > 0) return; dau = false;
    const g = Math.sign(p.a) || 1, do_ = Math.abs(p.a);
    if (ben !== g && do_ > 0.05) { p.v += g * 0.42; p.lien = 0; sfx.creak(); s.float(ben < 0 ? 'Đang ngả sang phải!' : 'Đang ngả sang trái!', tam(i), dayY() - cao() * 1.15, '#ffb0a0', doi ? 16 : 21, 0.7); return; }
    if (do_ < 0.06) { p.v += ben * 0.25; return; } // nhấc chân khi đang thẳng thì chỉ chao nhẹ
    const dep = do_ > 0.09 && do_ < 0.3, T = Math.max(0.3, nhip * (1 - Math.min(0.14, p.m * 0.0022))), A = dep ? 0.15 : 0.15 + (do_ - 0.2) * 0.35, x = doc * T;
    p.v = (doc * (-g * A - p.a * Math.cosh(x))) / Math.sinh(x); p.chan = ben; p.nhac = 1; p.lien = dep ? p.lien + 1 : 0; p.buoc = Math.max(p.buoc, p.lien);
    p.m += dep ? 0.8 : 0.5; if (!phat('got', { to: 0.7, cao: ben * 0.8 })) sfx.slap(0.3); phat('buoc', { to: 0.3 }); if (dep && p.lien % 10 === 0) { vui = 1.3; sfx.reo(); s.float(`${p.lien} bước vững!`, tam(i), dayY() - cao() * 1.2, '#b9f07c', doi ? 18 : 24, 1); }
  };

  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); gio = Math.max(0, gio - dt);
    if (over) return;
    if ((gioCho -= dt) < 0 && !doi) { gioCho = [99, 9, 7, 5.5][l] + Math.random() * 3; gio = 1.5; gioHuong = Math.random() < 0.5 ? -1 : 1; if (!phat('vut', { to: 0.7, cao: -8 })) sfx.whoosh(); s.float('Gió thổi!', s.w / 2, s.h * 0.3, '#a9dcff', 25, 1); }
    di.forEach((p, i) => {
      p.nhac = Math.max(0, p.nhac - dt * 4); p.nut[0] = Math.max(0, p.nut[0] - dt * 5); p.nut[1] = Math.max(0, p.nut[1] - dt * 5);
      if (p.te > 0) { p.te -= dt; if (p.te <= 0) { p.a = 0.12 * (Math.random() < 0.5 ? -1 : 1); p.v = 0; } return; }
      if (dau && s.fresh) { p.a = 0.14; return; } // người mới: đứng chờ bước đầu tiên
      const k = doc * (tron(p.m) ? 1.22 : 1); p.v += k * k * p.a * dt; if (gio > 0.5 && gio < 1) p.v += gioHuong * 0.7 * dt; p.a += p.v * dt;
      if (Math.abs(p.a) > NGA) te(p, i);
    });
    if (doi) { s.bang(di.map((p, i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: Math.floor(p.m) })), -1); const v = di.findIndex((p) => p.m >= DUA); if (v >= 0) { over = true; vui = 3; sfx.reo(); s.float(`${NGUOI[v].ten} tới đích!`, s.w / 2, s.h * 0.4, '#ffd23f', 30, 1.6); s.tongKet(di.map((p) => Math.min(DUA, Math.floor(p.m))), undefined, 1.6); } } else { s.stat(0, Math.floor(di[0].m)); if (di[0].m >= s.goal) over = true; }
  };

  const duong = (c: Ctx, i: number) => {
    const p = di[i], x0 = tam(i), nua = s.w * (doi ? 0.21 : 0.34), moc = doi ? DUA : s.goal;
    c.lineCap = 'butt';
    for (let d = Math.ceil(p.m) - p.m; d < 34; d += 1) {
      const so = Math.round(p.m + d), q = xa(d); if (q.y > s.h) continue; const w5 = so % 5 === 0;
      if (tron(so + 0.01)) { const q2 = xa(d + 1); c.fillStyle = 'rgba(86,140,160,.45)'; c.beginPath(); c.moveTo(x0 - nua * q.k, q.y); c.lineTo(x0 + nua * q.k, q.y); c.lineTo(x0 + nua * q2.k, q2.y); c.lineTo(x0 - nua * q2.k, q2.y); c.fill(); }
      c.strokeStyle = w5 ? 'rgba(255,250,235,.75)' : 'rgba(255,250,235,.26)'; c.lineWidth = Math.max(1, (w5 ? 5 : 3) * q.k); c.beginPath(); c.moveTo(x0 - nua * q.k, q.y); c.lineTo(x0 + nua * q.k, q.y); c.stroke();
      if (w5 && so > 0 && d < 16) chuThuong(c, `${so} m`, x0 + (nua + 4) * q.k, q.y - 9 * q.k, Math.max(9, 17 * q.k), '#fffdf6', 'right');
      if (Number.isFinite(moc) && so === moc) for (const g of [-1, 1]) laCo(c, x0 + g * nua * q.k, q.y, 120 * q.k + 10, g < 0 ? '#d3262f' : '#1f6f66', clock);
    }
    c.strokeStyle = '#fffdf6'; c.lineWidth = 4; for (const g of [-1, 1]) { const a = xa(-0.7), b = xa(34); c.beginPath(); c.moveTo(x0 + g * nua * a.k, a.y); c.lineTo(x0 + g * nua * b.k, b.y); c.stroke(); }
  };

  return {
    nhieuTay: true,
    paint(c, w, h) { paintCourt(c, w, h, tren(), 'nau', 7); communalHouse(c, w * 0.5, tren() + 6, w * 0.62); dayHoi(c, w, h * 0.17); },
    frame(dt, c) {
      step(dt); const { w, h } = s;
      hangXem(c, w, tren() + h * 0.045, h * 0.075, clock, vui, 9);
      di.forEach((_, i) => duong(c, i));
      if (gio > 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = h * (0.4 + i * 0.06), x = (((clock * 520 + i * 137) % (w + 200)) - 100) * gioHuong + (gioHuong < 0 ? w : 0); c.beginPath(); c.moveTo(x, y); c.lineTo(x - gioHuong * 60, y); c.stroke(); } }
      di.forEach((p, i) => {
        const y = dayY(), H = cao(), x = tam(i);
        if (p.te > 0) { c.save(); c.translate(x, y); const k = clamp((1.35 - p.te) * 5, 0, 1); c.rotate(Math.sign(p.a) * lerp(NGA, 1.35, k)); caKheo(c, 0, 0, H, doi ? NGUOI[i].look : BI, { mood: 'lo' }); c.restore(); return; }
        caKheo(c, x, y, H, doi ? NGUOI[i].look : BI, { nga: p.a, buoc: p.chan * Math.sin(p.nhac * Math.PI), mood: 'vui', tay: undefined });
        if (l < 2 || s.fresh) { const g = Math.sign(p.a), k = clamp((Math.abs(p.a) - 0.05) / 0.2, 0, 1); if (k > 0) { c.globalAlpha = k; muiTen(c, x + g * H * 0.62, y - H * 0.95, g > 0 ? 0 : Math.PI, 15 + k * 5, Math.abs(p.a) > 0.36 ? '#ff7a5c' : '#ffd23f'); c.globalAlpha = 1; } }
      });
      const bh = Math.min(84, h * 0.125), by = h - bh - Math.max(14, h * 0.022), n = di.length;
      di.forEach((p, i) => { const W = w / n; for (const g of [0, 1]) { const sang = !dau && l === 0 && (g ? 1 : -1) === Math.sign(p.a) && Math.abs(p.a) > 0.09; nutTo(c, i * W + 10 + g * (W / 2 - 4), by, W / 2 - 16, bh, g ? 'Phải' : 'Trái', sang || (dau && g) ? '#c23a24' : doi ? NGUOI[i].mau : '#1f6f66', p.nut[g], doi ? 17 : 24); } });
      if (!over && !doi) s.prompt(dau && s.fresh ? 'Bạn đang ngả sang phải, chạm nút Phải!' : s.fresh && di[0].m < 6 ? 'Ngả bên nào, bước chân bên đó' : tron(di[0].m) ? 'Đất ướt, bước nhanh chân!' : '');
      else if (!over) { chuVien(c, `Đích ${DUA} mét`, w / 2, h * 0.31, 18, '#fffdf6'); }
    },
    down(x) { if (doi) { const i = x < s.w / 2 ? 0 : 1; buoc(i, x - (i * s.w) / 2 < s.w / 4 ? -1 : 1); } else buoc(0, x < s.w / 2 ? -1 : 1); },
    phim(x) { if (x) buoc(0, x); },
    soi: () => ({ a: di[0].a, v: di[0].v, te: di[0].te, over }),
  };
}

export const info: Info = {
  id: 'ca-kheo', stats: ['mét'], lives: 3, lead: 'Đứng trên cà kheo, tớ đi được', unit: 'mét', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true,
  luatChung: () => 'Hai bạn đi song song, mỗi bạn hai nút ở nửa màn hình của mình. Ai tới vạch 25 mét trước thì thắng.', luotGiay: 75,
  goals: [30, 40, 50, 60], thu: 12, goalText: (g, l) => `Đi ${g} mét${['', ', có gió thổi', ', gió và đất ướt', ', gió to, đất trơn, đi rất gấp'][l]}`,
  titles: ['Ôm cột mà đứng', 'Bước vững ghê', 'Chân dài nhất xóm', 'Đi trên mây', 'Vua cà kheo'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
