// Cướp cờ: quản trò gọi số, trúng số mình thì chạy lên lấy cờ mang về vạch, đừng để bạn kia chạm vào người.
import { tayO } from '../art/nguoi-that.ts';
import { trongTay } from '../art/vat-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, FRIENDS, INK, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, dayHoi, laCo } from '../art/hoi.ts';
import { paintCourt, shade } from '../art/props.ts';
import { SO } from '../am/loi.ts';
import { doc } from '../giong.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { laCoDo } from './san/do.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, lerp, pick, rand } from '../engine/util.ts';

interface Quan { x: number; y: number; hx: number; hy: number; so: number; look: KidLook; mau: string; ten: string; buoc: number; co: boolean; nhat: number; cham: number; di: boolean }

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, can = doi ? 5 : s.practice ? 2 : [3, 4, 4, 5][l], nhe = s.nhuong * 0.07;
  // Bạn kia: tốc độ, phản xạ khi đang canh, thời gian ngó lơ, bao lâu thì tự lấy cờ, nhặt cờ mất bao lâu
  const toc = [0.9, 1.04, 1.068, 1.092][l] - nhe, px = [0.4, 0.27, 0.215, 0.2][l] + nhe, lo = [1.1, 0.72, 0.6, 0.54][l], kien = [6.5, 4.4, 3.8, 3.4][l], cui = [0.34, 0.26, 0.2, 0.17][l];
  const moi = (i: number): Quan => ({ x: 0, y: 0, hx: 0, hy: 0, so: 3, look: doi ? NGUOI[i].look : i ? FRIENDS[0] : BI, mau: doi ? NGUOI[i].mau : i ? '#2f57a4' : '#c23a24', ten: doi ? NGUOI[i].ten : i ? 'Bạn kia' : s.ten, buoc: 0, co: false, nhat: 0, cham: 0, di: false });
  const q = [moi(0), moi(1)], joy = [new Joy(40), new Joy(40)], ngon = [-1, -1], diem = [0, 0], chay = [chanChay(0.21, 0.32), chanChay(0.21, 0.22)];
  let clock = 0, over = false, pha: 'goi' | 'chay' | 'nghi' = 'goi', cho = 1.1, goi: number[] = [], goiT = 0, dang = 0, nhin = 1.5, loT = 0, phanXa = -1, kienT = kien, co = { x: 0, y: 0 }, vui = [0, 0], dem = 0, phatSom = 0, tranh = 0, luot = 0, suc = 1; // `suc`: mỗi bạn bên kia chạy nhanh chậm một khác
  const tren = () => s.h * 0.27, duoi = () => s.h * (doi ? 0.8 : 0.83), giua = () => (tren() + duoi()) / 2, H = () => Math.min(s.w * 0.2, s.h * 0.115, 92), V = () => s.h * 0.29, tay = () => H() * 0.62, nhatR = () => H() * 0.34;
  const viet = () => { if (doi) s.bang(q.map((p, i) => ({ ten: p.ten, mau: p.mau, diem: diem[i] })), -1); else { s.stat(0, thi || s.practice ? diem[0] : `${diem[0]}/${can}`); s.stat(1, diem[1]); } };
  const vaoHang = () => { // hai đội về vạch, quản trò chuẩn bị gọi số mới
    luot++; const so = 1 + Math.floor(Math.random() * 5); suc = rand(0.9, 1.15); q.forEach((p) => { p.so = so; p.co = false; p.nhat = p.cham = 0; }); pha = 'goi'; dang = 0; cho = luot === 1 ? 1.4 : 0.9; const thua = [1, 2, 3, 4, 5].filter((x) => x !== so), n = s.fresh && luot === 1 ? 1 : 1 + Math.floor(Math.random() * [2, 3, 4, 4][l]); goi = []; for (let i = 0; i < n; i++) goi.push(pick(thua.filter((x) => x !== goi[i - 1]))); goi.push(so); goiT = 0; phatSom = 0; phanXa = -1; kienT = kien * rand(0.85, 1.2); nhin = rand(0.8, 1.6); loT = 0; dem = 0; viet();
  };
  const xep = () => { q.forEach((p, i) => { p.hx = p.x = s.w * (0.17 + 0.165 * (p.so - 1)); p.hy = p.y = i ? tren() : duoi(); }); co = { x: s.w / 2, y: giua() }; };
  const thang = (i: number, loi: string) => {
    diem[i]++; pha = 'nghi'; cho = 1.7; vui[i] = 1.6; viet(); const tot = doi || i === 0; s.float(loi, s.w / 2, s.h * 0.42, tot ? '#ffd23f' : '#ffb0a0', 27, 1.3); if (tot) { sfx.home(); phat('reo', { to: 0.5 }); } else sfx.caught();
    if (diem[i] >= can) { over = true; vui[i] = 4; sfx.reo(); if (doi) s.tongKet([...diem], undefined, 1.6); else s.finish(diem[0], `tỷ số ${diem[0]} - ${diem[1]}`, 1.6, thi || i === 0); }
  };
  const step = (dt: number) => {
    clock += dt; vui = vui.map((v) => Math.max(0, v - dt)); if (!q[0].hx) { vaoHang(); xep(); } if (over) return;
    if (pha === 'nghi') { if ((cho -= dt) <= 0) { vaoHang(); xep(); } return; }
    if (pha === 'goi') {
      if (!phatSom && q.some((_p, i) => (doi || !i) && Math.hypot(joy[i].x, joy[i].y) > 0.55) && cho <= 0) { phatSom = 1; const i = Math.hypot(joy[0].x, joy[0].y) > 0.55 ? 0 : 1; q[i].cham = 0.75; phat('truot', { to: 0.4 }); s.float('Chưa gọi số bạn!', s.w / 2, i ? s.h * 0.35 : s.h * 0.7, '#ffb0a0', 23, 0.9); }
      if (cho > 0) { cho -= dt; return; } if ((goiT -= dt) <= 0) { const so = goi[dang]; dang++; goiT = 0.95; sfx.drum(0.6); doc(SO[so - 1]); if (dang >= goi.length) { pha = 'chay'; dem = 0; phat('coi', { to: 0.35, tre: 0.05 }); } } return;
    }
    dem += dt; const v = V(), f = co, cam = q.findIndex((p) => p.co);
    q.forEach((p, i) => {
      p.cham = Math.max(0, p.cham - dt); let dx = 0, dy = 0;
      if (i === 0 || doi) { dx = joy[i].x; dy = joy[i].y; }
      else { // bạn kia tự chạy
        const ta = q[0]; let mx = p.x, my = p.y, k = 1;
        if (dem < px * 1.3) k = 0; else if (p.co) { mx = clamp(p.x + (p.x - ta.x) * 0.9, s.w * 0.1, s.w * 0.9); my = tren() - 20; }
        else if (cam === 0) { if (phanXa < 0) phanXa = px + Math.max(0, loT); if ((phanXa -= dt) > 0) k = 0; else { phanXa = 0; const T = dist(p, ta) / (v * 1.6); mx = ta.x + (joy[0].x * v * 0.8) * T; my = ta.y + v * 0.8 * T; } }
        else { const g = Math.atan2(f.y - ta.y, f.x - ta.x), r = H() * [0.95, 0.85, 0.75, 0.7][l]; mx = f.x + Math.cos(g) * r + Math.sin(clock * 2.3) * H() * 0.25; my = Math.min(f.y + H() * 0.2, f.y + Math.sin(g) * r); if (dist(p, f) < H() * 1.5) { if (loT > 0) { loT -= dt; k = 0; } else if ((nhin -= dt) < 0) { loT = lo * rand(0.65, 1.35); nhin = rand(1, 2.2); } kienT -= dt; if (loT <= 0 && (kienT < 0 || (dist(ta, f) > H() * 3 && kienT < kien * 0.7))) { mx = f.x; my = f.y; } } }
        const d = Math.hypot(mx - p.x, my - p.y); if (d > 3 && k) { dx = ((mx - p.x) / d) * toc * suc; dy = ((my - p.y) / d) * toc * suc; }
      }
      if (p.cham > 0) dx = dy = 0; if (p.nhat > 0) { p.nhat -= dt; dx *= 0.12; dy *= 0.12; if (p.nhat <= 0 && !q[1 - i].co) { p.co = true; phat('nhat', { to: 0.8 }); } }
      const cv = v * (p.co ? 0.86 : 1); p.x = clamp(p.x + dx * cv * dt, s.w * 0.07, s.w * 0.93); p.y = clamp(p.y + dy * cv * dt, tren() - 4, duoi() + 4); p.di = Math.hypot(dx, dy) > 0.2; p.buoc += p.di ? dt * 11 : 0; chay[i](dt, p.di);
      if (cam < 0 && !p.co && p.nhat <= 0 && dist(p, f) < nhatR()) { p.nhat = i && !doi ? cui : 0.2; phat('ne', { to: 0.25 }); }
      if (p.co) { co.x = p.x; co.y = p.y; }
    });
    const c2 = q.findIndex((p) => p.co); if (c2 >= 0) { const p = q[c2], k = q[1 - c2]; if (dist(p, k) < tay()) { phat('bat', { to: 0.7 }); s.puff(p.x, p.y, 8, 5); s.shake(0.12); return thang(1 - c2, doi ? `${k.ten} chạm được rồi!` : c2 ? 'Chạm trúng, được điểm!' : 'Bị chạm rồi!'); } if (c2 ? p.y <= tren() + 2 : p.y >= duoi() - 2) return thang(c2, doi ? `${p.ten} mang cờ về!` : c2 ? 'Bạn kia mang cờ về rồi!' : 'Mang cờ về rồi!'); }
    if (dem > (doi ? 14 : 12) && c2 < 0) { if (++tranh > 9 && !doi) { over = true; return s.finish(diem[0], 'giằng co lâu quá', 1.2, thi || diem[0] > diem[1]); } phat('coi', { to: 0.6 }); s.float('Hòa, gọi số khác!', s.w / 2, s.h * 0.42, '#fff', 26, 1.1); pha = 'nghi'; cho = 1.1; }
  };
  const ve = (c: Ctx, p: Quan, i: number) => { const h = H() * 1.08; shade(c, p.x, p.y, h * 0.2); kid(c, p.x, p.y, h, p.look, { view: i ? 'front' : 'back', stride: p.di ? p.buoc : 0, running: p.di, arm: p.co ? 1 : p.nhat > 0 ? 0 : 0.35, siet: p.co, mood: vui[i] > 0 ? 'cuoi' : loT > 0 && i ? 'vui' : 'vui' }); if (p.co) { const t = tayO(p.x, p.y, h, 1); trongTay(c, [t], h * 0.03, () => laCo(c, t[0], t[1] + h * 0.2, h * 0.86, '#d3262f', clock)); } so(c, p.x, p.y - h * 0.4, h * 0.15, p.so, p.mau); };
  const so = (c: Ctx, x: number, y: number, r: number, n: number, mau: string) => { c.fillStyle = '#fffdf6'; c.strokeStyle = mau; c.lineWidth = r * 0.3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.font = `800 ${r * 1.5}px "Be Vietnam Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + r * 0.08); };
  // ---------- Sân 3D ----------
  const vach = (c: Ctx) => {
    const { w } = s, a = H() * 0.95; for (const [y, m, g] of [[tren(), '#2f57a4', -1], [duoi(), '#c23a24', 1]] as const) { c.globalAlpha = 0.2; c.fillStyle = m; c.fillRect(w * 0.04, g > 0 ? y + 6 : y + 6 - a, w * 0.92, a); c.globalAlpha = 1; c.strokeStyle = '#fffdf6'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.04, y + 6); c.lineTo(w * 0.96, y + 6); c.stroke(); }
    c.lineWidth = 5; c.strokeStyle = 'rgba(255,253,246,.9)'; c.beginPath(); c.arc(w / 2, giua(), H() * 0.62, 0, TAU); c.stroke();
  };
  const ve3 = (d: San3D, c: Ctx) => {
    const { w } = s, hk = H(), h = H() * 1.08, badge = (x: number, y: number, cao: number, n: number, mau: string) => { const p = d.P(x, y, cao + h * 1.24), m = d.man(p); if (m[2]) so(c, m[0], m[1], Math.min(15, d.tiLe(p) * 0.13), n, mau); };
    for (let i = 0; i < 2; i++) for (let n = 1; n <= 5; n++) { if (n === q[i].so) continue; const x = w * (0.17 + 0.165 * (n - 1)), y = i ? tren() - hk * 0.42 : duoi() + hk * 0.5, vuiV = vui[i] > 0, cao = vuiV ? Math.abs(Math.sin(clock * 8 + n)) * hk * 0.16 : 0; d.kid(x, y, hk, NGUOI[4 + i * 5 + n - 1].look, { view: 'front', stride: 0, running: false, arm: vuiV ? 1 : 0.1, mood: vuiV ? 'cuoi' : 'vui', noi: vuiV || (pha === 'chay' && n % 2 === 0) }, { yaw: i ? 0 : Math.PI, cao, id: `h${i}${n}` }); badge(x, y, cao, n, q[i].mau); }
    if (!q.some((p) => p.co)) { const p = d.P(co.x, co.y); d.vat('co-do', laCoDo, p, 0.35 + Math.sin(clock * 1.7) * 0.12); if (!doi && pha === 'chay' && loT > 0 && dist(q[1], co) < hk * 1.6) d.vong(p, 0.5, '#b9f07c', 0.07); }
    q.forEach((p, i) => {
      const k = d.kid(p.x, p.y, h, p.look, { view: 'front', stride: p.di ? p.buoc : 0, running: p.di, arm: p.co ? 1 : 0, siet: p.co, mood: vui[i] > 0 ? 'cuoi' : 'vui' }, { id: `q${i}`, yaw: p.di ? undefined : pha === 'chay' ? Math.atan2(co.x - p.x, co.y - p.y + (co.x === p.x && co.y === p.y ? (i ? 1 : -1) : 0)) : i ? 0 : Math.PI, dang: p.nhat > 0 ? { nhun: 0.6, chay: null, tay: [null, [16, -16]] } : p.co ? { tay: [null, [19, -80]] } : undefined });
      if (p.co && k) { const t = k.tay(1); d.vat('co-do', laCoDo, [t[0], t[1] - 0.3, t[2]], 0.35 + Math.sin(clock * 3) * 0.2, 0.92); } badge(p.x, p.y, p.co ? 40 : 0, p.so, p.mau); if (i === 0 && !doi) d.vong(d.P(p.x, p.y), 0.36, '#ffd23f', 0.05);
    });
    if (!doi && pha === 'chay' && q[0].co) d.chi(d.P(w / 2, duoi() + 6), 0.7);
    if (!doi && pha === 'chay' && !q[0].co && !q[1].co && dem > 0.6) { const p = q[1], ngo = loT > 0; d.chu(ngo ? 'lơ đãng…' : '👀', d.P(p.x, p.y, h * 1.55), ngo ? 17 : 20, ngo ? '#b9f07c' : '#fff'); }
  };
  return {
    san: { kieu: 'mat', nen: 'co', lang: 'hoi', met: () => H() * 0.83, khung: () => [s.w * 0.06, tren() - H() * 0.7, s.w * 0.94, duoi() + H() * 0.8], sat: doi ? 1 : undefined, theo: doi ? 0 : undefined, vach, ve: ve3 },
    nhieuNgon: true,
    layout() { if (q[0].hx) xep(); },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.17, 'co', 12); dayHoi(c, w, h * 0.13); c.strokeStyle = '#fffdf6'; c.lineWidth = 6; for (const [y, m] of [[tren(), '#2f57a4'], [duoi(), '#c23a24']] as const) { c.strokeStyle = '#fffdf6'; c.beginPath(); c.moveTo(w * 0.04, y + 6); c.lineTo(w * 0.96, y + 6); c.stroke(); c.globalAlpha = 0.16; c.fillStyle = m; c.fillRect(0, y === duoi() ? y + 9 : h * 0.17, w, y === duoi() ? h - y : tren() - h * 0.17 + 3); c.globalAlpha = 1; }
      c.lineWidth = 5; c.strokeStyle = 'rgba(255,253,246,.9)'; c.beginPath(); c.ellipse(w / 2, giua(), w * 0.15, w * 0.105, 0, 0, TAU); c.stroke();
    },
    frame(dt, c) {
      step(dt); const { w, h } = s, hk = H() * 0.8;
      if (!s.ve3(c)) { for (let i = 0; i < 2; i++) for (let n = 1; n <= 5; n++) { if (n === q[i].so) continue; const x = w * (0.17 + 0.165 * (n - 1)), y = i ? tren() - hk * 0.08 : duoi() + hk * 0.42, nh = vui[i] > 0 ? Math.abs(Math.sin(clock * 8 + n)) * hk * 0.16 : 0, L = NGUOI[4 + i * 5 + n - 1].look; kid(c, x, y - nh, hk, L, { view: i ? 'front' : 'back', stride: 0, running: false, arm: vui[i] > 0 ? 1 : 0.1, mood: vui[i] > 0 ? 'cuoi' : 'vui' }); so(c, x, y - nh - hk * 0.4, hk * 0.13, n, q[i].mau); }
      if (!q.some((p) => p.co)) laCo(c, co.x, co.y, H() * 1.02, '#d3262f', clock);
      [...q.keys()].sort((a, b) => q[a].y - q[b].y).forEach((i) => ve(c, q[i], i));
      if (!doi && pha === 'chay' && !q[0].co && !q[1].co && dem > 0.6) { const p = q[1], ngo = loT > 0; chuVien(c, ngo ? 'lơ đãng…' : '👀', p.x, p.y - H() * 1.3, ngo ? 17 : 20, ngo ? '#b9f07c' : '#fff'); if (ngo && dist(p, co) < H() * 1.6) { c.strokeStyle = '#b9f07c'; c.lineWidth = 5; c.beginPath(); c.ellipse(co.x, co.y, H() * 0.5, H() * 0.2, 0, 0, TAU); c.stroke(); } } }
      s.tren(c, () => { if (pha === 'goi' && dang > 0) { const x = goi[dang - 1], k = clamp((0.95 - goiT) * 8, 0, 1); chuVien(c, `Số ${x}!`, w / 2, h * 0.43, lerp(20, 50, k), '#fffdf6'); } else if (pha === 'chay' && dem < 0.9) { chuVien(c, `Số ${q[0].so}! Chạy!`, w / 2, h * 0.43, 42, '#ffd23f'); if (!doi && l && toc * suc > 1.07) chuVien(c, 'Bạn kia chạy nhanh lắm!', w / 2, h * 0.49, 17, '#fffdf6'); }
      if (doi) for (const i of [0, 1]) if (!joy[i].on && pha !== 'nghi') { c.globalAlpha = 0.75; chuVien(c, `${q[i].ten}: kéo ở nửa ${i ? 'trên' : 'dưới'}`, w / 2, i ? h * 0.22 : h * 0.955, 15, '#fffdf6'); c.globalAlpha = 1; } });
      if (!over && !doi) veJoy(c, w, h, joy[0], luot === 1 && pha === 'chay', clock);
      if (!over && !doi) s.prompt(luot === 1 || s.practice ? (pha === 'goi' ? `Bạn mang số ${q[0].so}, chờ gọi đúng số` : q[0].co ? 'Chạy về vạch của mình!' : loT > 0 ? 'Bạn kia lơ đãng, lấy cờ đi!' : pha === 'chay' ? 'Kéo ngón tay để chạy tới gần cờ' : '') : '');
    },
    down(x, y, id) { const i = doi && y < s.h / 2 ? 1 : 0; if (ngon[i] >= 0) return; ngon[i] = id; joy[i].down(x, y); },
    move(x, y, id) { const i = ngon.indexOf(id); if (i >= 0) joy[i].move(x, y); },
    up(_x, _y, _ok, id) { const i = ngon.indexOf(id); if (i >= 0) { ngon[i] = -1; joy[i].up(); } },
    chamMan: true, tam: () => (doi ? [s.w / 2, giua()] : [(q[0].x * 2 + co.x) / 3, (q[0].y * 2 + co.y) / 3 - H() * 0.3]),
    phim(x, y) { const m = Math.hypot(x, y) || 1; joy[0].x = x / m; joy[0].y = y / m; },
    soi: () => ({ pha, ta: q[0], kia: q[1], co, lo: loT, dem, H: H(), V: V(), over, nha: duoi() }),
  };
}

export const info: Info = {
  id: 'cuop-co', stats: ['điểm', 'đội kia'], auto: false, lead: 'Cướp cờ, tớ ghi được', unit: 'điểm', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 75,
  luatChung: () => 'Mỗi bạn điều khiển một đội ở nửa màn hình của mình. Mang được cờ về vạch, hoặc chạm trúng bạn đang cầm cờ, thì được 1 điểm. Tới 5 là thắng.',
  luatMot: 'Lấy cờ mang về vạch thì được điểm. Đang cầm cờ mà bị chạm thì đội kia được điểm.',
  goals: [3, 4, 4, 5], goalText: (g, l) => `Tới ${g} điểm trước đội kia${['', ', bạn kia chạy khá nhanh', ', bạn kia nhanh ngang bạn', ', bạn kia rất nhanh và tinh mắt'][l]}`, nhuongText: () => 'Ván sau bạn kia chạy chậm lại một chút',
  titles: ['Suýt lấy được cờ', 'Nhanh chân ghê', 'Lấy cờ như chớp', 'Mưu cao chân nhanh', 'Tướng giữ cờ'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
