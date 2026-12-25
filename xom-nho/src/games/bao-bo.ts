// Nhảy bao bố: chạm đúng lúc bao vừa chạm đất thì bật xa. Chạm khi còn trên không thì vướng bao mà ngã.
import { phat, sfx } from '../audio.ts';
import { BI, FRIENDS, type Ctx, type KidLook } from '../art/figures.ts';
import { chuThuong, chuVien, dayHoi, hangXem, laCo, nutTo, trongBao } from '../art/hoi.ts';
import { paintCourt } from '../art/props.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { clamp, rand } from '../engine/util.ts';

const D = 15, BAY = 0.42; // sân dài 15 mét, nhảy tới cọc rồi nhảy về
interface Dua { ten: string; look: KidLook; mau: string; may: number; m: number; tu: number; toi: number; bay: number; dat: number; te: number; lien: number; voi: number; cho: number; ve: number; xep: number; nut: number }

export function create(s: Stage): Game {
  const l = s.level, n = s.nguoi, may = n > 1 ? 0 : 3, giup = s.nhuong * 0.08;
  const dich = s.practice ? D : D * 2, rong = [0.19, 0.16, 0.135, 0.12][l];
  /** Tốc độ của ba bạn máy, mét mỗi giây. */
  const suc = [[1.08, 0.95, 0.8], [1.4, 1.22, 1.05], [1.57, 1.42, 1.26], [1.74, 1.6, 1.42]][l];
  const ds: Dua[] = Array.from({ length: n + may }, (_, i) => { const p = NGUOI[i]; return { ten: n > 1 || i ? p.ten : 'Bạn', look: i ? (n > 1 ? p.look : FRIENDS[i]) : BI, mau: i ? (n > 1 ? p.mau : FRIENDS[i].shirt) : NGUOI[0].mau, may: i < n ? 0 : Math.max(0.6, suc[i - n] - giup) * rand(0.95, 1.05), m: 0, tu: 0, toi: 0, bay: -1, dat: 0, te: 0, lien: 0, voi: 0, cho: 0, ve: 0, xep: 0, nut: 0 }; });
  let clock = 0, dem = 2.4, over = false, xong = 0, gio = 0, vui = 0, hetCho = 9;
  const lanY = (i: number) => s.h * 0.4 + ((i + 1) * s.h * (n > 1 ? 0.38 : 0.42)) / ds.length, cao = () => Math.min((s.h * 0.42) / ds.length * 1.02, s.w * 0.24, 112);
  const X = (m: number) => s.w * 0.1 + (m > D ? 2 * D - m : m) * ((s.w * 0.8) / D);

  const nga = (p: Dua) => { p.te = 1.15; p.bay = -1; p.lien = 0; p.voi = 0; if (!phat('vatnga', { to: p.may ? 0.3 : 0.75 })) sfx.slap(0.6); if (!p.may) { phat('oa', { to: 0.4, tre: 0.15 }); s.float('Vướng bao!', X(p.m), lanY(ds.indexOf(p)) - cao(), '#ffb0a0', 24, 0.9); } s.puff(X(p.m), lanY(ds.indexOf(p)), 7, 5); };
  const bat = (p: Dua, dai: number) => { p.tu = p.m; p.toi = Math.min(dich, p.m + dai); if (p.m < D && p.toi > D) p.toi = D; p.bay = 0; p.dat = 0; if (!phat('bao', { to: p.may ? 0.16 : 0.75 }) && !p.may) sfx.slap(0.4); s.puff(X(p.m), lanY(ds.indexOf(p)), p.may ? 1 : 3, 4); };
  const nhay = (i: number) => {
    const p = ds[i]; if (!p || p.may) return; p.nut = 1; if (dem > 0 || over || p.te > 0 || p.xep) return;
    if (p.bay >= 0) { // còn trên không: gần chạm đất thì nhớ lại, sớm quá thì luống cuống
      if (BAY - p.bay < rong * 0.75) { p.cho = 1; return; }
      if (++p.voi >= (l < 2 ? 3 : 2)) nga(p); else { p.lien = 0; s.float('Vội quá!', X(p.m), lanY(i) - cao() * 1.1, '#ffe0b0', 19, 0.5); } return;
    }
    const dep = p.dat < rong; p.lien = dep ? p.lien + 1 : 0; if (dep) p.voi = Math.max(0, p.voi - 0.5); if (dep && p.lien > 1) s.float(p.lien > 4 ? 'Bay luôn!' : 'Đúng nhịp!', X(p.m), lanY(i) - cao() * 1.1, '#ffd23f', 18, 0.45);
    bat(p, dep ? 0.64 + Math.min(5, p.lien) * 0.06 : 0.52);
  };

  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); for (const p of ds) p.nut = Math.max(0, p.nut - dt * 6);
    if (dem > 0) { const cu = Math.ceil(dem / 0.8); dem -= dt; if (dem <= 0) { phat('coi', { to: 0.7 }); sfx.drum(1); vui = 1.5; s.float('Nhảy!', s.w / 2, s.h * 0.34, '#ffd23f', 40, 0.9); } else if (Math.ceil(dem / 0.8) !== cu) sfx.drum(0.6); return; }
    if (!over) gio += dt;
    ds.forEach((p, i) => {
      if (p.te > 0) { p.te -= dt; if (p.te <= 0) p.dat = 0.2; return; }
      if (p.bay >= 0) {
        p.bay += dt; p.m = p.tu + (p.toi - p.tu) * clamp(p.bay / BAY, 0, 1);
        if (p.bay >= BAY) {
          p.bay = -1; p.dat = 0; p.m = p.toi; if (!p.may) phat('buoc', { to: 0.5 });
          if (p.m >= dich && !p.xep) { p.xep = ++xong; vui = 2.2; sfx.reo(); if (!p.may) sfx.home(); s.float(`${p.ten} về ${p.xep === 1 ? 'nhất' : `thứ ${p.xep}`}!`, s.w / 2, s.h * 0.34, p.may ? '#fff' : '#ffd23f', 30, 1.3); if (xong === 1) hetCho = n > 1 ? 5 : 3.4; }
          else if (p.cho) { p.cho = 0; nhay(i); }
        }
      } else if (!p.xep) {
        p.dat += dt;
        if (p.may) { const L = 0.78; if (p.dat > L / p.may - BAY + (Math.random() - 0.5) * 0.02) { if (Math.random() < 0.012) nga(p); else bat(p, L * rand(0.88, 1.12)); } }
      }
    });
    if (over) return;
    if (xong) hetCho -= dt;
    if (n > 1) { s.bang(ds.map((p) => ({ ten: p.ten, mau: p.mau, diem: Math.floor(p.m) })), -1); if (xong >= n - 1 || hetCho <= 0) { over = true; s.tongKet(ds.map((p) => (p.xep ? 200 - p.xep : Math.floor(p.m))), undefined, 1.5, { chu: ds.map((p) => (p.xep ? `về ${p.xep === 1 ? 'nhất' : `thứ ${p.xep}`}` : `nhảy ${Math.floor(p.m)} mét`)) }); } return; }
    const ta = ds[0], hang = ta.xep || 1 + ds.filter((p) => p !== ta && (p.xep || p.m > ta.m)).length; s.stat(0, Math.floor(ta.m)); s.stat(1, hang);
    if (ta.xep || hetCho <= 0) { over = true; const thang = s.practice ? !!ta.xep : ta.xep === 1; if (thang) sfx.close(); s.finish(Math.floor(ta.m), ta.xep ? `về ${ta.xep === 1 ? 'nhất' : `thứ ${ta.xep}`}, ${gio.toFixed(1).replace('.', ',')} giây` : 'các bạn về hết rồi', 1.7, thang); }
  };

  const ve = (c: Ctx, p: Dua, i: number) => {
    const x = X(p.m), y = lanY(i), H = cao(), b = p.bay >= 0 ? Math.sin((p.bay / BAY) * Math.PI) : 0, huong = p.m >= D ? -1 : 1;
    const g = p.te > 0 ? clamp((1.15 - p.te) * 6, 0, 1) * clamp(p.te * 4, 0, 1) * 1.45 * huong : 0;
    if (!p.may && dem <= 0 && !p.xep && p.te <= 0) { const k = p.bay >= 0 ? 1 - p.bay / BAY : 0; c.strokeStyle = p.bay < 0 && p.dat < rong ? '#ffd23f' : 'rgba(255,253,246,.85)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, H * (0.3 + k * 0.42), H * (0.3 + k * 0.42) * 0.34, 0, 0, Math.PI * 2); c.stroke(); }
    trongBao(c, x, y, H, p.look, { bay: b, nga: g, mau: p.mau, quay: huong * 0.8, mood: p.te > 0 ? 'lo' : p.xep ? 'cuoi' : 'vui' });
    if (n === 1 && !i) { c.fillStyle = '#ffd23f'; c.strokeStyle = '#2b1d15'; c.lineWidth = 2; const yy = y - H * (1.12 + b * 0.3); c.beginPath(); c.moveTo(x, yy); c.lineTo(x - 8, yy - 12); c.lineTo(x + 8, yy - 12); c.closePath(); c.fill(); c.stroke(); }
  };

  return {
    nhieuTay: true,
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.3, 'co', 9); dayHoi(c, w, h * 0.15);
      for (let i = 0; i <= ds.length; i++) { const y = lanY(i - 1) + 8; c.strokeStyle = 'rgba(255,253,246,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.04, y); c.lineTo(w * 0.96, y); c.stroke(); }
      c.strokeStyle = '#fffdf6'; c.lineWidth = 6; for (const x of [0.1, 0.9]) { c.beginPath(); c.moveTo(w * x, lanY(-1) + 8); c.lineTo(w * x, lanY(ds.length - 1) + 8); c.stroke(); }
    },
    frame(dt, c) {
      step(dt); const { w, h } = s; hangXem(c, w, h * 0.335, h * 0.075, clock, vui, 9);
      chuThuong(c, 'Đích', w * 0.1, lanY(-1) - 5, 14, '#fffdf6'); if (!s.practice) chuThuong(c, 'Vòng lại', w * 0.82, lanY(-1) - 5, 14, '#fffdf6');
      laCo(c, w * 0.95, lanY(-1) + 14, h * 0.09, '#d3262f', clock);
      ds.forEach((p, i) => { chuThuong(c, p.ten, w * 0.015, lanY(i) + 1, 12, '#fffdf6', 'left'); ve(c, p, i); });
      if (dem > 0) chuVien(c, String(Math.ceil(dem / 0.8)), w / 2, h * 0.36, 60);
      if (n > 1) { const bh = Math.min(92, h * 0.13), W = w / n; ds.forEach((p, i) => nutTo(c, i * W + 6, h - bh - 14, W - 12, bh, n > 2 ? p.ten : `${p.ten}, nhảy!`, p.mau, p.nut, 20)); }
      else { const bh = Math.min(74, h * 0.1); nutTo(c, w * 0.14, h - bh - 14, w * 0.72, bh, 'Nhảy!', '#c23a24', ds[0].nut, 26); }
      if (!over && n === 1) s.prompt(s.fresh && dem <= 0 && gio < 5 ? 'Chạm khi bao vừa chạm đất' : '');
    },
    down(x) { nhay(n > 1 ? clamp(Math.floor((x / s.w) * n), 0, n - 1) : 0); },
    space(d) { if (d) nhay(0); },
    soi: () => ({ dem, bay: ds[0].bay, dat: ds[0].dat, te: ds[0].te, BAY, over }),
  };
}

export const info: Info = {
  id: 'bao-bo', stats: ['mét', 'thứ hạng'], auto: false, lead: 'Nhảy bao bố, tui nhảy được', unit: 'mét', nguoi: [1, 2, 3, 4], chung: [2, 3, 4], chungMotMuc: true,
  luatMot: 'Đua với ba bạn trong xóm, nhảy tới cọc cờ rồi vòng về. Về nhất là thắng.', luatChung: () => 'Mỗi bạn một nút màu ở cuối màn hình. Nhảy tới cọc rồi vòng về, ai về trước thì thắng.',
  goals: [1, 1, 1, 1], goalText: (_g, l) => `Về nhất${['', ', các bạn nhảy khá đều', ', các bạn nhảy nhanh', ', toàn tay đua giỏi'][l]}`,
  nhuongText: () => 'Ván sau các bạn nhảy chậm lại một chút',
  titles: ['Vướng bao mất rồi', 'Nhảy êm ghê', 'Bật như lò xo', 'Ếch cũng chào thua', 'Vô địch bao bố'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
