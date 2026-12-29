// Đẩy gậy: giữ gậy cho thẳng với bạn kia rồi đẩy. Đẩy lúc bạn kia lấy hơi, đỡ lúc bạn kia gồng.
import { ngan, phat, sfx } from '../audio.ts';
import { BI, FRIENDS, INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, dayHoi, gay, giang, hangXem, muiTen, nutTo, thanh } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { paintCourt, shade } from '../art/props.ts';
import { communalHouse } from '../art/scenery.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import type { V3 } from '../stories/clay.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, can = s.practice ? 1 : 2, nhe = s.nhuong * 0.07;
  // Bạn kia: sức đẩy, đảo người nhanh cỡ nào, mỗi lần gồng và lấy hơi bao lâu
  const suc0 = [0.7, 0.955, 0.886, 0.848][l] - nhe, dao = [0.55, 0.85, 1.1, 1.3][l], HO = [0.42, 0.34, 0.29, 0.255][l], nghiT = [1.7, 1.35, 1.15, 1.0][l];
  const diem = [0, 0], ng = [0, 1].map(() => ({ x: 0, ngon: -1, ax: 0, a0: 0, hoi: 1, day: false, muc: 0 }));
  let clock = 0, over = false, pha: 'chao' | 'dau' | 'xong' = 'chao', t = 1.8, d = 0, keo = 1, vui = 0, cp = 0, gong = false, gongT = 1.2, u = 0, uv = 0, thang = 0, hut = 0, dau = true, thoT = 0, kenh = 0, suc = suc0, con = 30; const ket = ngan('ket');
  // Dồn sức: đẩy bật một cái lúc bạn kia lấy hơi. Có lúc bạn kia cười gian rồi buông tay, ai đang đẩy thì chúi về trước.
  let donNghi = 0, nD = 0, lua = -1, luaCho = l ? 7 : 11, chui = 0, chuiAi = 0;
  const nutD = () => { const { w, h } = s, H = Math.min(56, h * 0.13); return { x: 12, y: Math.min(h * 0.715, h * 0.85 - 40 - H), w: Math.min(128, w * 0.33), h: H }; };
  const donSuc = () => {
    nD = 1; if (doi || over || pha !== 'dau' || donNghi > 0) return; const p = ng[0], X = s.w / 2, Y = s.h * 0.37; donNghi = 4.2; phat('ne', { to: 0.6 });
    if (gong) { d -= 0.1; hut = 0.8; phat('khep', { to: 0.6 }); s.shake(0.1); s.float('Bạn kia đang gồng, đẩy không nổi!', X, Y, '#ffb0a0', 19, 1); }
    else if (p.hoi < 0.22) { s.float('Hết hơi rồi, nghỉ đã!', X, Y, '#ffe0b0', 20, 0.8); donNghi = 1.2; }
    else { const k = p.muc > 0.6 ? 0.21 : 0.1; p.hoi -= 0.2; d += k; phat('trongcon', { to: 0.5 }); s.shake(0.16); s.puff(X, s.h * 0.55, 8, 6); vui = 0.8; s.float(k > 0.15 ? 'Dô ta! Bật cả người!' : 'Dô ta! Gậy hơi lệch', X, Y, k > 0.15 ? '#b9f07c' : '#ffd23f', 23, 0.9); }
  };
  const buongTay = () => { // bạn kia buông lỏng tay bất ngờ
    lua = -1; luaCho = rand(6, 9) - l * 0.8; const X = s.w / 2, Y = s.h * 0.37; chui = 0.8; if (ng[0].day) { chuiAi = 0; d -= [0.1, 0.15, 0.18, 0.2][l]; phat('truot', { to: 0.7 }); phat('cuoi', { to: 0.5, tre: 0.2 }); s.shake(0.14); s.float('Bạn kia buông tay, chúi rồi!', X, Y, '#ffb0a0', 21, 1); } else { chuiAi = 1; d += 0.15; phat('vatnga', { to: 0.4 }); vui = 1; s.float('Không mắc lừa! Bạn kia hụt đà', X, Y, '#b9f07c', 20, 1); }
  };
  const xn = (i: number) => (doi ? s.w * (0.25 + i * 0.5) : s.w / 2), R = () => s.w * (doi ? 0.165 : 0.36);
  const viet = () => { if (doi) s.bang([0, 1].map((i) => ({ ten: NGUOI[i].ten, mau: NGUOI[i].mau, diem: diem[i] })), -1); else { s.stat(0, thi || s.practice ? diem[0] : `${diem[0]}/${can}`); s.stat(1, diem[1]); } };
  const het = (i: number) => { pha = 'xong'; t = 2.3; thang = i; diem[i]++; vui = 2.2; viet(); phat('vatnga', { to: 0.6 }); sfx.drum(1); s.shake(0.18); const tot = doi || !i; if (tot) sfx.reo(); else sfx.miss(); s.float(doi ? `${NGUOI[i].ten} thắng hiệp ${keo}!` : con <= 0 ? (tot ? 'Hết giờ, bạn lấn hơn!' : 'Hết giờ, bạn kia lấn hơn') : tot ? 'Bạn kia ra khỏi vòng!' : 'Bạn bị đẩy ra ngoài', s.w / 2, s.h * 0.34, tot ? '#ffd23f' : '#ffb0a0', 26, 1.6); if (diem[i] >= can) { over = true; if (doi) s.tongKet([...diem], undefined, 2); else s.finish(diem[0], `${diem[0]} hiệp thắng, ${diem[1]} hiệp thua`, 2, thi || !i); } };
  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); hut = Math.max(0, hut - dt); if (pha === 'xong') { if (!over && (t -= dt) <= 0) { keo++; pha = 'chao'; t = 1.4; d = 0; for (const p of ng) p.hoi = 1; } return; }
    if (pha === 'chao') { if (keo === 1 && t === 1.8) viet(); if ((t -= dt) <= 0) { pha = 'dau'; suc = suc0 * rand(0.92, 1.08); con = 30; phat('coi', { to: 0.6 }); sfx.drum(0.9); s.float('Đẩy!', s.w / 2, s.h * 0.34, '#ffd23f', 36, 0.8); gong = false; gongT = 1.3; } return; }
    if (over) return; // Vệt xanh đảo qua đảo lại: gậy phải thẳng với bạn kia
    nD = Math.max(0, nD - dt * 5); donNghi = Math.max(0, donNghi - dt); chui = Math.max(0, chui - dt);
    if (!doi) { if (lua >= 0) { if ((lua -= dt) <= 0) buongTay(); } else if ((luaCho -= dt) <= 0) { lua = [1.15, 0.95, 0.8, 0.7][l]; gong = false; gongT = lua + 0.7; phat('cuoi', { to: 0.35 }); } }
    if ((cp -= dt) <= 0) { cp = rand(0.7, 1.5) / dao; uv = rand(-0.85, 0.85); } u = lerp(u, uv, Math.min(1, dt * 1.7 * dao)); if ((gongT -= dt) <= 0) { gong = !gong; gongT = gong ? rand(0.9, 1.6) : nghiT * rand(0.8, 1.25); if (gong) phat('khep', { to: 0.35 }); }
    const luc = ng.map((p, i) => {
      if (!doi && i) return 0; p.day = p.ngon >= 0 || (i === 0 && phimDay); const lech = Math.abs(p.x - u), k = clamp(1.25 - lech / HO, 0, 1); p.muc = lerp(p.muc, k, Math.min(1, dt * 10)); if (p.day) { p.hoi = Math.max(0, p.hoi - dt * (gong && !doi ? 0.34 : 0.2)); if (lech > HO * 1.5 && (kenh += dt) > 0.9 && !doi) { kenh = -1; hut = 0.8; phat('truot', { to: 0.6 }); s.float('Trượt gậy!', s.w / 2, s.h * 0.37, '#ffb0a0', 22, 0.7); d -= 0.09; } else if (lech < HO) kenh = Math.max(0, kenh - dt); } else p.hoi = Math.min(1, p.hoi + dt * 0.5);
      return p.day ? (0.25 + 0.95 * p.muc) * (p.hoi > 0.02 ? 1 : 0.35) : 0.42 + 0.18 * p.muc;
    });
    const kia = doi ? luc[1] : suc * (gong ? 1.24 : 0.62); d += (luc[0] - kia) * dt * (doi ? 0.4 : 0.36); if (ng[0].day) dau = false;
    if (ng.some((p) => p.day)) ket.chinh(0.14 + 0.12 * ng[0].muc, gong ? 2 : -2); if ((thoT -= dt) < 0) { thoT = 0.55; sfx.drum(0.24 + Math.abs(d) * 0.4); if (Math.abs(luc[0] - kia) > 0.15) { phat('buoc', { to: 0.35 }); s.puff(s.w / 2, s.h * (d > 0 ? 0.5 : 0.76), 2, 4); } }
    if (d >= 1) het(0); else if (d <= -1) het(1); else if ((con -= dt) <= 0) het(d >= 0 ? 0 : 1); // hết 30 giây thì ai đang lấn hơn là thắng
  };
  let phimDay = false;
  const veDau = (c: Ctx) => { // nhìn từ sau lưng mình: bạn kia đứng phía trên, hai người chống chung một cây gậy
    const { w, h } = s, cy = h * 0.6, dy = d * h * 0.075, H0 = Math.min(h * 0.235, w * 0.42, 180), H1 = H0 * 0.8, x0 = w / 2 + ng[0].x * w * (doi ? 0.05 : 0.09), x1 = w / 2 + (doi ? -ng[1].x : u) * w * (doi ? 0.05 : 0.09), y0 = cy + h * 0.165 - dy, y1 = cy - h * 0.03 - dy, rung = pha === 'dau' && ng[0].day ? Math.sin(clock * 34) * 1.4 : 0;
    const La: KidLook = doi ? NGUOI[0].look : BI, Lb: KidLook = doi ? NGUOI[1].look : FRIENDS[0]; const nga = (i: number) => pha === 'xong' && thang !== i;
    shade(c, x1, y1, H1 * 0.25); const ga = ng[0].day && pha === 'dau' ? 1 : 0, gb = pha === 'dau' && (doi ? ng[1].day : gong) ? 1 : 0, tayY1 = y1 - H1 * 0.4, tayY0 = y0 - H0 * 0.42;
    deo(c, x1, y1, H1, Lb, nga(1) ? { nhun: 0.95, mood: 'lo', chan: [[-22, -5], [22, -5]], tay: [[-26, -20], [26, -20]] } : { nhun: 0.3 + gb * 0.28, nga: chui > 0 && chuiAi ? Math.sin(chui * 4) * 0.22 : 0, chan: [[-17, -3], [13, 1]], tay: pha === 'chao' ? undefined : [[-5, -40], [6, -46]], mood: lua >= 0 ? 'cuoi' : thang === 1 && pha === 'xong' ? 'cuoi' : gb ? 'thuong' : 'vui' });
    if (pha !== 'xong') { c.save(); gay(c, x1 + 1, tayY1 - H1 * 0.02, x0 + rung, tayY0 + H0 * 0.04, 12, ng[0].muc > 0.6 ? '#e3c06a' : '#d98d4a'); c.fillStyle = '#c23a24'; c.beginPath(); c.arc((x0 + x1) / 2, (tayY0 + tayY1) / 2, 7, 0, TAU); c.fill(); c.restore(); }
    shade(c, x0, y0, H0 * 0.27); deo(c, x0, y0, H0, La, nga(0) ? { view: 'back', nhun: 0.95, chan: [[-24, -4], [24, -4]], tay: [[-28, -20], [28, -20]] } : { view: 'back', nhun: 0.28 + ga * 0.26, nga: clamp((x1 - x0) / w, -0.2, 0.2) + (chui > 0 && !chuiAi ? Math.sin(chui * 9) * 0.2 : 0), chan: [[-17, -4], [15, -1]], tay: pha === 'chao' ? undefined : [[-7 + rung, -36], [7 + rung, -48]], taySau: true, mood: 'vui' });
    if (lua >= 0 && pha === 'dau') { chuVien(c, 'hí hí…', x1 + H1 * 0.55, y1 - H1 * 0.95, 19, '#ffd23f'); muiTen(c, x1, y1 - H1 * 1.22 + Math.sin(clock * 16) * 3, Math.PI / 2, 13, '#ff7a5c'); } else if (gb && !doi && pha === 'dau') chuVien(c, 'gồng!', x1 + H1 * 0.5, y1 - H1 * 0.95, 17, '#ff9a7c'); else if (!doi && pha === 'dau') chuVien(c, 'lấy hơi…', x1 + H1 * 0.52, y1 - H1 * 0.95, 15, '#b9f07c');
  };
  const veCan = (c: Ctx, i: number) => { const { h } = s, p = ng[i], x = xn(i), y = h * 0.9, r = R(), tot = p.muc > 0.6; c.lineCap = 'round'; for (const [m, dd] of [[INK, 50], ['#e9cf9b', 44]] as const) { c.strokeStyle = m; c.lineWidth = dd; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); } c.strokeStyle = tot ? 'rgba(125,190,80,.9)' : 'rgba(125,190,80,.5)'; c.lineWidth = 32; c.beginPath(); c.moveTo(clamp(x + (u - HO * 0.8) * r, x - r, x + r), y); c.lineTo(clamp(x + (u + HO * 0.8) * r, x - r, x + r), y); c.stroke(); c.fillStyle = p.day ? '#c23a24' : doi ? NGUOI[i].mau : '#1f6f66'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(x + p.x * r, y, p.day ? 27 : 24, 0, TAU); c.fill(); c.stroke(); thanh(c, x - r, h * 0.85 - 10, r * 2, 9, p.hoi, p.hoi < 0.25 ? '#e8602a' : '#5fae4a'); chuVien(c, 'Hơi sức', x - r + 32, h * 0.85 - 25, 13, '#fffdf6'); };
  // ---------- Sân 3D: hai bạn đứng trong vòng vôi, chống chung một cây gậy tre ----------
  const S3 = () => Math.min(s.h * 0.2, s.w * 0.36, 170), M3 = () => S3() / 1.3, cY = () => s.h * 0.56, VONG3 = 2.05;
  const ve3 = (d: San3D) => {
    const S = S3(), m = M3(), X = s.w / 2, Y0 = cY(), day = d_() * 1.08, dau_ = pha === 'dau', ga = ng[0].day && dau_ ? 1 : 0, gb = dau_ && (doi ? ng[1].day : gong) ? 1 : 0, La: KidLook = doi ? NGUOI[0].look : BI, Lb: KidLook = doi ? NGUOI[1].look : FRIENDS[0], rung = ga ? Math.sin(clock * 34) * 0.01 : 0;
    const xa = X + ng[0].x * 0.42 * m, xb = X + (doi ? -ng[1].x : u) * 0.42 * m, ya = Y0 + (0.98 - day) * m, yb = Y0 - (0.98 + day) * m, huong = Math.atan2(xb - xa, yb - ya), nga = (i: number) => pha === 'xong' && thang !== i, buoc = dau_ ? Math.sin(clock * 7) * 3 * (Math.abs(ng[0].muc - 0.5) + 0.3) : 0;
    const ngoi3 = (x: number, y: number, L: KidLook, yaw: number, id: string) => d.tu(x, y, S, L, 'ngoi', { yaw, id, net: 'lo2', tay: 'chong' });
    const dung = (x: number, y: number, L: KidLook, yaw: number, id: string, g: number, chuiN: number, mood: 'vui' | 'cuoi' | 'thuong') => d.deo(x, y, S, L, { nhun: pha === 'chao' ? 0.05 : 0.26 + g * 0.24, chan: pha === 'chao' ? undefined : [[-15, -3 - Math.max(0, buoc)], [15, -3 - Math.max(0, -buoc)]], tay: pha === 'chao' ? [[-4, -56], [4, -56]] : [[-6, -40], [8, -47]], siet: dau_, mood, noi: pha === 'chao' }, { yaw, id, do_: pha === 'chao' ? (t < 1 && t > 0.3 ? 0.4 : 0) : 0.2 + g * 0.16 + chuiN });
    const a = nga(0) ? ngoi3(xa, ya, La, huong, 'a') : dung(xa, ya, La, huong, 'a', ga, chui > 0 && !chuiAi ? Math.sin(chui * 4) * 0.35 : 0, pha === 'xong' ? 'cuoi' : 'vui'), b = nga(1) ? ngoi3(xb, yb, Lb, huong + Math.PI, 'b') : dung(xb, yb, Lb, huong + Math.PI, 'b', gb, chui > 0 && chuiAi ? Math.sin(chui * 4) * 0.35 : 0, lua >= 0 || pha === 'xong' ? 'cuoi' : gb ? 'thuong' : 'vui');
    if (a && b && dau_) { const giua = (k: typeof a): V3 => { const p = k!.tay(0), q = k!.tay(1); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.02, (p[2] + q[2]) / 2]; }, A = giua(a), B = giua(b), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, D = (k: number): V3 => [A[0] + (dx * k) / L + rung, A[1] + (dy * k) / L, A[2] + (dz * k) / L]; d.gay(D(-0.42), D(L + 0.42), 0.03, ng[0].muc > 0.6 ? '#e3c06a' : '#d98d4a'); d.gay(D(L / 2 - 0.05), D(L / 2 + 0.05), 0.038, '#c23a24'); if (Math.random() < 0.18 && (ga || gb)) d.bui(Math.random() < 0.5 ? xa : xb, Math.random() < 0.5 ? ya : yb, 1); }
    else if (pha === 'chao') { const p = d.P(X, Y0); d.gay([p[0], 0.03, p[2] - 0.95], [p[0], 0.03, p[2] + 0.95], 0.03, '#d9b061'); d.gay([p[0], 0.03, p[2] - 0.05], [p[0], 0.03, p[2] + 0.05], 0.038, '#c23a24'); }
    const dB = d.P(xb, yb, 1.62 * m); if (lua >= 0 && dau_) { d.chu('hí hí…', dB, 20, '#ffd23f'); d.chi([dB[0], dB[1] - 0.1, dB[2]], 0.45); } else if (gb && !doi) d.chu('gồng!', dB, 18, '#ff9a7c'); else if (!doi && dau_) d.chu('lấy hơi…', dB, 16, '#b9f07c');
    d.xem(8, VONG3 + 1.05, vui > 0, { tu: -1.75, den: 1.75, x: X, y: Y0 });
  }, d_ = () => d;
  const vach = (c: Ctx) => { const m = M3(), X = s.w / 2, Y = cY(); c.fillStyle = '#d9b27a'; c.strokeStyle = '#fffdf6'; c.lineWidth = 0.08 * m; c.beginPath(); c.arc(X, Y, VONG3 * m, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 0.05 * m; c.beginPath(); c.moveTo(X - VONG3 * m, Y); c.lineTo(X + VONG3 * m, Y); c.stroke(); };
  return {
    san: { kieu: 'mat', nen: 'co', lang: 'hoi', goc: 0.5, nghieng: s.h > s.w ? 33 : 28, tron: true, met: M3, khung: () => { const r = (VONG3 - 0.1) * M3(); return [s.w / 2 - r, cY() - r, s.w / 2 + r, cY() + r]; }, rong: () => { const r = 3.5 * M3(); return [s.w / 2 - r, cY() - r, s.w / 2 + r, cY() + r]; }, sat: s.h > s.w ? 0.92 : 0.95, theo: 0, le: s.h > s.w ? [0.26, 0.23] : [0.27, 0.24], vach, ve: ve3 },
    nhieuNgon: true,
    paint(c, w, h) { paintCourt(c, w, h, h * 0.38, 'co', 10); communalHouse(c, w * 0.5, h * 0.39, w * 0.66); dayHoi(c, w, h * 0.15); c.fillStyle = '#d9b27a'; c.strokeStyle = '#fffdf6'; c.lineWidth = 7; c.beginPath(); c.ellipse(w / 2, h * 0.655, w * 0.45, h * 0.16, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.06, h * 0.655); c.lineTo(w * 0.94, h * 0.655); c.stroke(); },
    frame(dt, c) {
      step(dt); const { w, h } = s; if (!s.ve3(c)) { hangXem(c, w, h * 0.455, h * 0.08, clock, vui, 8); veDau(c); } s.tren(c, () => { giang(c, w * 0.12, h * 0.205, w * 0.76, 18, d, doi ? NGUOI[0].mau : '#1f8f8a', doi ? NGUOI[1].mau : '#c98612'); chuVien(c, doi ? NGUOI[0].ten : s.ten, w * 0.2, h * 0.243, 15, '#fffdf6'); chuVien(c, doi ? NGUOI[1].ten : 'Bạn kia', w * 0.8, h * 0.243, 15, '#fffdf6'); veCan(c, 0); if (doi) veCan(c, 1);
      if (pha === 'chao') chuVien(c, `Hiệp ${keo}`, w / 2, h * 0.32, 28); else if (pha === 'dau') chuVien(c, String(Math.ceil(con)), w / 2, h * 0.243, 17, con < 6 ? '#ff9a7c' : '#fffdf6'); });
      if (!over && !doi && pha === 'dau') { const b = nutD(); nutTo(c, b.x, b.y, b.w, b.h, donNghi > 0 ? `Nghỉ ${Math.ceil(donNghi)}` : 'Dồn sức!', donNghi > 0 ? '#9a8a78' : gong ? '#8a6f4d' : '#c23a24', nD, 19); }
      if (!over && !doi) s.prompt(lua >= 0 ? 'Bạn kia cười gian, thả tay ra mau!' : s.fresh && keo === 1 && pha === 'dau' ? (dau ? 'Giữ nút tròn và kéo theo vệt xanh để đẩy' : ng[0].hoi < 0.3 ? 'Sắp hết hơi, thả tay nghỉ một chút' : gong ? 'Bạn kia đang gồng, thả tay lấy hơi' : 'Bạn kia lấy hơi, đẩy đi!') : '');
    },
    down(x, y, id) { const b = nutD(); if (!doi && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8) { donSuc(); return; } const i = doi && x > s.w / 2 ? 1 : 0, p = ng[i]; if (p.ngon >= 0) return; p.ngon = id; p.ax = x; const dd = (x - xn(i)) / R(); p.a0 = Math.abs(dd - p.x) < 0.8 ? clamp(dd, -1, 1) : p.x; p.x = p.a0; phat('ne', { to: 0.15 }); },
    move(x, _y, id) { const p = ng.find((o) => o.ngon === id); if (p) p.x = clamp(p.a0 + (x - p.ax) / R(), -1, 1); },
    up(_x, _y, _ok, id) { const p = ng.find((o) => o.ngon === id); if (p) p.ngon = -1; },
    space(k) { phimDay = k; },
    phu(_k, k) { if (k) donSuc(); },
    chamMan: true, tam: () => [s.w / 2, s.h * 0.58],
    soi: () => ({ u, x: ng[0].x, gong, hoi: ng[0].hoi, d, lua, donNghi, chui, nut: nutD(), pha, w: s.w, R: R(), y: s.h * 0.9, over }),
  };
}

export const info: Info = {
  id: 'day-gay', stats: ['hiệp thắng', 'hiệp thua'], auto: false, lead: 'Đẩy gậy, tớ thắng', unit: 'hiệp', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Mỗi bạn giữ nút tròn ở nửa màn hình của mình và kéo theo vệt xanh. Ai giữ thẳng hơn và khéo dành hơi thì đẩy được bạn kia. Thắng hai hiệp là thắng.',
  luatMot: 'Giữ nút tròn trong vệt xanh để đẩy cho thẳng. Bạn kia gồng thì thả tay lấy hơi, bạn kia lấy hơi thì đẩy.',
  goals: [2, 2, 2, 2], goalText: (_g, l) => `Thắng 2 trong 3 hiệp${['', ', bạn kia đảo người nhanh hơn', ', bạn kia khỏe', ', bạn kia rất khỏe và đảo liên tục'][l]}`, nhuongText: () => 'Ván sau bạn kia đẩy nhẹ tay hơn một chút',
  titles: ['Trượt gậy mất rồi', 'Đứng tấn vững ghê', 'Đẩy là đi', 'Khỏe như voi', 'Vua đẩy gậy'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
