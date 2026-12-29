// Đánh phết: hai phe ba bạn cầm gậy cong, lùa quả phết vào lỗ bên kia. Thả tay thì vụt mạnh.
import { tayO } from '../art/nguoi-that.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { BI, INK, kid, type Ctx, type KidLook } from '../art/figures.ts';
import { chuVien, dayHoi, gayPhet, hangXem, nutTo, phet } from '../art/hoi.ts';
import { paintCourt, shade } from '../art/props.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { gayPhet3, loDat, quaPhet } from './san/do.ts';
import { veJoy } from '../engine/can.ts';
import { Joy, TAU, clamp, dist, lerp, rand } from '../engine/util.ts';

interface Cau { x: number; y: number; vx: number; vy: number; phe: 0 | 1; vai: number; look: KidLook; buoc: number; di: boolean; gx: number; gy: number; cho: number; vung: number; suc: number }
const GIAY = 75;

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 1 : s.level, thi = !Number.isFinite(s.goal) && !doi, can = s.practice ? 1 : 3, nhe = s.nhuong * 0.06;
  // Phe kia: chạy nhanh cỡ nào, vụt lệch bao nhiêu, chần chừ bao lâu trước khi vụt
  const toc = [0.66, 0.79, 0.805, 0.822][l] - nhe, lech = [0.6, 0.4, 0.35, 0.3][l], cham = [0.6, 0.41, 0.36, 0.31][l];
  const joy = [new Joy(), new Joy()], diem = [0, 0], chay = chanChay(0.22, 0.28);
  let clock = 0, con = s.practice ? 60 : GIAY, over = false, nghi = 1.6, vui = [0, 0], vang = false, lan = 0, ket = 0, dau = true, cuoiPhe = -1, cu = { x: 0, y: 0 };
  const q = { x: 0, y: 0, vx: 0, vy: 0 };
  const L = () => ({ x0: s.w * 0.07, x1: s.w * 0.93, y0: s.h * 0.235, y1: s.h * (doi ? 0.885 : 0.9) }), lo = (phe: number) => { const b = L(); return { x: s.w / 2, y: phe ? lerp(b.y0, b.y1, 0.92) : lerp(b.y0, b.y1, 0.08) }; }, R = () => Math.min(s.w * 0.068, 31), H = () => Math.min(s.w * 0.17, s.h * 0.105, 80), V = () => s.h * 0.25, qr = () => H() * 0.13;
  const ng: Cau[] = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 0, y: 0, vx: 0, vy: 0, phe: (i < 3 ? 0 : 1) as 0 | 1, vai: i % 3, look: i === 0 ? { ...(doi ? NGUOI[0].look : BI) } : { ...NGUOI[4 + i].look, shirt: i < 3 ? '#c23a24' : '#2f57a4' }, buoc: 0, di: false, gx: 0, gy: i < 3 ? -1 : 1, cho: 0, vung: 0, suc: rand(0.94, 1.06) })); ng[0].look.shirt = '#c23a24'; if (doi) ng[3].look = { ...NGUOI[1].look, shirt: '#2f57a4' };
  let nV = 0; const nutVut = () => { const W = Math.min(132, s.w * 0.33), H = Math.min(62, s.h * 0.1); return { x: s.w - W - 12, y: s.h - 46 - H, w: W, h: H }; };
  const nguoiChoi = (i: number) => i === 0 || (doi && i === 3);
  const xep = (phe: number) => { const b = L(); ng.forEach((p) => { const g = p.phe ? -1 : 1; p.x = s.w * [0.5, 0.24, 0.76][p.vai]; p.y = (b.y0 + b.y1) / 2 + g * (b.y1 - b.y0) * [0.12, 0.2, 0.2][p.vai]; p.vx = p.vy = p.cho = p.vung = 0; }); q.x = s.w / 2; q.y = (b.y0 + b.y1) / 2 + (phe < 0 ? 0 : phe ? 1 : -1) * 0; q.vx = q.vy = 0; ket = 0; };
  const viet = () => { if (doi) s.bang([0, 1].map((i) => ({ ten: `Phe ${NGUOI[i].ten}`, mau: i ? '#2f57a4' : '#c23a24', diem: diem[i] })), -1); else { s.stat(0, thi || s.practice ? diem[0] : `${diem[0]}/${can}`); s.stat(1, `${diem[1]}`); } };
  const het = (thang: boolean, loi?: string) => { over = true; if (doi) s.tongKet([...diem], undefined, 1.7); else s.finish(diem[0], loi ?? `tỷ số ${diem[0]} - ${diem[1]}`, 1.7, thi || thang); };
  /** Vụt quả phết theo hướng (dx, dy), mạnh `v`. */
  const vut = (p: Cau, dx: number, dy: number, v: number, to = 1) => { const m = Math.hypot(dx, dy) || 1; q.vx = (dx / m) * v; q.vy = (dy / m) * v; p.vung = 1; p.gx = dx / m; p.gy = dy / m; cuoiPhe = p.phe; phat('gay', { to: 0.75 * to }); phat('go2', { to: 0.35 * to }); s.puff(q.x, q.y, 3, 4); };
  const danh = (i: number) => { // người chơi bấm Vụt hay thả cần
    const p = ng[i]; p.vung = 1; if (over || nghi > 0) return; if (dist(p, q) > H() * 0.72) { phat('ne', { to: 0.3 }); return; } const g = lo(p.phe), tx = g.x - q.x, ty = g.y - q.y, m = Math.hypot(tx, ty) || 1; let dx = p.gx, dy = p.gy; const cos = (dx * tx + dy * ty) / m; if (cos > 0.55) { dx = lerp(dx, tx / m, 0.72); dy = lerp(dy, ty / m, 0.72); } vut(p, dx, dy, V() * 1.75); dau = false;
  };
  const vao = (phe: 0 | 1) => { diem[phe]++; viet(); nghi = 1.9; vui[phe] = 1.8; phat('trongcon', { to: 0.7 }); if (phe && !doi) sfx.miss(); else sfx.right(); phat('reo', { to: 0.6 }); s.shake(0.15); s.float(doi ? `Phe ${NGUOI[phe].ten} vào lỗ!` : phe ? 'Phe kia vào lỗ rồi' : 'Vào lỗ rồi!', s.w / 2, s.h * 0.5, phe && !doi ? '#ffb0a0' : '#ffd23f', 32, 1.4); if (diem[phe] >= can || vang) het(!phe); };
  const step = (dt: number) => {
    clock += dt; vui = vui.map((v) => Math.max(0, v - dt)); if (!q.x) { xep(-1); viet(); } for (const p of ng) p.vung = Math.max(0, p.vung - dt * 4.5); if (over) return;
    if (nghi > 0) { if ((nghi -= dt) <= 0) { phat('coi', { to: 0.6 }); sfx.drum(0.8); } else if (nghi < 1 && nghi + dt >= 1 && !dau) xep(cuoiPhe); return; }
    con -= dt; if (con <= 0) { if (diem[0] !== diem[1]) { sfx.home(); return het(diem[0] > diem[1]); } if (!vang) { vang = true; con = 40; s.float('Hòa! Ai vào lỗ trước là thắng', s.w / 2, s.h * 0.5, '#ffd23f', 22, 1.8); phat('trongcon', { to: 0.8 }); } else return het(false, 'hai phe hòa nhau'); }
    const b = L(), v = V();
    const gan = [0, 1].map((f) => { let g = -1, d = 1e9; ng.forEach((p, i) => { if (p.phe !== f || (nguoiChoi(i) && doi === false && dist(p, q) > H() * 1.6)) return; const dd = dist(p, q); if (dd < d) { d = dd; g = i; } }); return g; });
    ng.forEach((p, i) => {
      let dx = 0, dy = 0; const dq = dist(p, q);
      if (nguoiChoi(i)) { const j = joy[p.phe]; dx = j.x; dy = j.y; const m = Math.hypot(dx, dy); if (m > 0.25) { p.gx = dx / m; p.gy = dy / m; } }
      else {
        const g = lo(p.phe), nha = lo(1 - p.phe), k = p.phe ? toc : 0.72; let mx: number, my: number;
        if (gan[p.phe] === i) { const m = Math.hypot(g.x - q.x, g.y - q.y) || 1, sau = H() * 0.32; mx = q.x + q.vx * 0.18 - ((g.x - q.x) / m) * sau; my = q.y + q.vy * 0.18 - ((g.y - q.y) / m) * sau; if ((p.phe ? p.y > q.y + 6 : p.y < q.y - 6) && dq < H() * 1.2) mx += (p.x > q.x ? 1 : -1) * H() * 0.5; if (dq < H() * 0.55) { if ((p.cho += dt) > (p.phe ? cham : 0.5)) { p.cho = 0; const a = Math.atan2(g.y - q.y, g.x - q.x) + rand(-1, 1) * (p.phe ? lech : 0.45); vut(p, Math.cos(a), Math.sin(a), v * rand(1.2, 1.7), 0.7); } } else p.cho = Math.max(0, p.cho - dt); }
        else if (p.vai === 2) { mx = lerp(nha.x, q.x, 0.45); my = lerp(nha.y, q.y, 0.3); } // người giữ lỗ
        else { mx = clamp(q.x + (p.vai ? -1 : 1) * s.w * 0.24, b.x0, b.x1); my = lerp(q.y, g.y, 0.28); }
        const d = Math.hypot(mx - p.x, my - p.y); if (d > 5) { const kk = k * p.suc * Math.min(1, d / 24); dx = ((mx - p.x) / d) * kk; dy = ((my - p.y) / d) * kk; p.gx = dx / kk; p.gy = dy / kk; }
      }
      p.vx = lerp(p.vx, dx * v, Math.min(1, dt * 11)); p.vy = lerp(p.vy, dy * v, Math.min(1, dt * 11)); p.x = clamp(p.x + p.vx * dt, b.x0, b.x1); p.y = clamp(p.y + p.vy * dt, b.y0, b.y1); p.di = Math.hypot(p.vx, p.vy) > v * 0.12; p.buoc += p.di ? dt * 11 : 0; if (i === 0) chay(dt, p.di);
      if (dq < H() * 0.42 && p.di) { const sp = Math.hypot(p.vx, p.vy); if (Math.hypot(q.vx, q.vy) < sp * 1.15) { q.vx = lerp(q.vx, p.vx * 1.18, 0.5); q.vy = lerp(q.vy, p.vy * 1.18, 0.5); if (cuoiPhe !== p.phe || Math.random() < dt * 3) phat('go2', { to: 0.14 }); cuoiPhe = p.phe; } } // lùa nhẹ phết theo hướng chạy
    });
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = ng[i], c = ng[j], d = dist(a, c), m = H() * 0.42; if (d < m && d > 0.01) { const k = (m - d) / 2 / d; a.x -= (c.x - a.x) * k; a.y -= (c.y - a.y) * k; c.x += (c.x - a.x) * k; c.y += (c.y - a.y) * k; } }
    q.x += q.vx * dt; q.y += q.vy * dt; lan += Math.hypot(q.vx, q.vy) * dt * 0.05; const ms = Math.exp(-1.25 * dt); q.vx *= ms; q.vy *= ms;
    if (q.x < b.x0 || q.x > b.x1) { q.vx *= -0.7; q.x = clamp(q.x, b.x0, b.x1); phat('go2', { to: 0.2 }); } if (q.y < b.y0 || q.y > b.y1) { q.vy *= -0.7; q.y = clamp(q.y, b.y0, b.y1); phat('go2', { to: 0.2 }); }
    ket = Math.hypot(q.x - cu.x, q.y - cu.y) < H() * 0.5 ? ket + dt : 0; if (!ket) cu = { x: q.x, y: q.y }; if (ket > 5) { ket = 0; q.vx = rand(-1, 1) * v; q.vy = rand(-1, 1) * v; s.float('Tung lại!', q.x, q.y - 30, '#fff', 20, 0.7); phat('coi', { to: 0.4 }); }
    for (const f of [0, 1] as const) { const g = lo(f); if (dist(q, g) < R() * 0.86) { q.x = g.x; q.y = g.y; q.vx = q.vy = 0; return vao(f); } }
  };
  const gayCong = (c: Ctx, p: Cau, h: number) => { const a = Math.atan2(p.gy, p.gx), v = p.vung > 0 ? Math.sin(p.vung * Math.PI) * 1.1 : 0, g = p.gx >= 0 ? 1 : -1; gayPhet(c, tayO(p.x, p.y, h, 1), h, a * 0.35 + g * (0.35 - v), g); };
  // ---------- Sân 3D ----------
  const vach = (c: Ctx) => {
    const { w } = s, b = L(), m = (b.y0 + b.y1) / 2; c.strokeStyle = '#fffdf6'; c.lineWidth = 5; c.strokeRect(b.x0 - 14, b.y0 - 14, b.x1 - b.x0 + 28, b.y1 - b.y0 + 28); c.lineWidth = 3; c.beginPath(); c.moveTo(b.x0 - 14, m); c.lineTo(b.x1 + 14, m); c.stroke(); c.beginPath(); c.arc(w / 2, m, H() * 0.75, 0, TAU); c.stroke();
    for (const f of [0, 1]) { const g = lo(f); c.fillStyle = f ? 'rgba(194,58,36,.35)' : 'rgba(47,87,164,.35)'; c.beginPath(); c.arc(g.x, g.y, R() * 1.8, 0, TAU); c.fill(); }
  };
  const ve3 = (d: San3D) => {
    const h = H() * 1.02, b = L(); for (const f of [0, 1]) d.vat('lo', loDat, d.P(lo(f).x, lo(f).y), f, R() / d.met);
    if (!doi && !over) d.chi(d.P(lo(0).x, lo(0).y), 0.75);
    { const trongLo = nghi > 0 && nghi < 1.9 && vui.some((v) => v > 0), r = (qr() * 1.05) / d.met; const o = d.vat('phet', quaPhet, d.P(q.x, q.y, trongLo ? -qr() * 0.5 : qr() * 1.05), [lan, Math.atan2(q.vx, q.vy), 0], r); void o; d.bongDat(d.P(q.x, q.y), r * 1.15); }
    ng.forEach((p, i) => {
      const yaw = Math.atan2(p.gx, p.gy), v = p.vung > 0 ? Math.sin(p.vung * Math.PI) : 0, k = d.kid(p.x, p.y, h, p.look, { view: 'front', stride: p.di ? p.buoc : 0, running: p.di, arm: 0, siet: true, mood: vui[p.phe] > 0 ? 'cuoi' : 'vui' }, { id: `p${i}`, yaw, dang: { tay: [[-4, -48 - v * 14], [10, -44 - v * 18]] } });
      if (k) d.vat('gay-phet', gayPhet3, k.tay(1), [-v * 1.5, yaw, 0]);
      if (nguoiChoi(i)) { const P = d.P(p.x, p.y); d.vong(P, 0.4, '#ffd23f', 0.05); if (dist(p, q) < h * 0.72 && nghi <= 0) d.mui(d.P(q.x, q.y), yaw, 0.95, '#ffd23f'); }
    });
    for (let i = 0; i < 6; i++) { const t = i % 2 ? 1 : -1, x = t < 0 ? b.x0 - 14 - H() * 0.55 : b.x1 + 14 + H() * 0.55, y = b.y0 + (b.y1 - b.y0) * (0.2 + 0.3 * (i >> 1)), vuiM = Math.max(...vui) > 0; d.kid(x, y, h * 0.95, NGUOI[(i * 2 + 5) % NGUOI.length].look, { view: 'front', stride: 0, running: false, arm: vuiM || Math.sin(clock * 1.3 + i * 2) > 0.7 ? 1 : 0.1, mood: 'cuoi', noi: vuiM || i % 3 === 0 }, { id: `x${i}`, yaw: -t * Math.PI / 2, cao: vuiM ? Math.abs(Math.sin(clock * 8 + i)) * 7 : 0 }); }
  };
  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'hoi', troi: 2, met: () => H() * 0.785, khung: () => { const b = L(); return [b.x0 - 14, b.y0 - 14, b.x1 + 14, b.y1 + 14]; }, sat: doi ? 1 : undefined, theo: doi ? 0 : undefined, vach, ve: ve3 },
    nhieuNgon: true,
    layout() { if (q.x) xep(-1); },
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.15, 'nau', 9); dayHoi(c, w, h * 0.125); const b = L(); c.strokeStyle = '#fffdf6'; c.lineWidth = 5; c.strokeRect(b.x0 - 14, b.y0 - 14, b.x1 - b.x0 + 28, b.y1 - b.y0 + 28); c.lineWidth = 3; c.beginPath(); c.moveTo(b.x0 - 14, (b.y0 + b.y1) / 2); c.lineTo(b.x1 + 14, (b.y0 + b.y1) / 2); c.moveTo(w / 2 + w * 0.12, (b.y0 + b.y1) / 2); c.ellipse(w / 2, (b.y0 + b.y1) / 2, w * 0.12, w * 0.12, 0, 0, TAU); c.stroke();
      for (const f of [0, 1]) { const g = lo(f), r = R(); c.fillStyle = f ? 'rgba(194,58,36,.35)' : 'rgba(47,87,164,.35)'; c.beginPath(); c.arc(g.x, g.y, r * 1.7, 0, TAU); c.fill(); c.fillStyle = '#c79a62'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(g.x, g.y, r * 1.12, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2f1c10'; c.beginPath(); c.arc(g.x, g.y + 2, r * 0.9, 0, TAU); c.fill(); }
    },
    frame(dt, c) {
      step(dt); const { w, h } = s; if (!s.ve3(c)) { hangXem(c, w, h * 0.2, h * 0.06, clock, Math.max(...vui), 10);
      const thuTu = [...ng.keys()].sort((a, b) => ng[a].y - ng[b].y); let veQ = false; const veP = () => { veQ = true; shade(c, q.x, q.y + qr() * 0.6, qr()); phet(c, q.x, q.y, qr() * (nghi > 0 && nghi < 1.9 && vui.some((v) => v > 0) ? 0.7 : 1), lan); };
      for (const i of thuTu) { const p = ng[i]; if (!veQ && q.y < p.y) veP(); const hh = H(); if (nguoiChoi(i)) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y, hh * 0.32, hh * 0.13, 0, 0, TAU); c.stroke(); if (dist(p, q) < hh * 0.72 && nghi <= 0) { const g = lo(p.phe), a = Math.atan2(p.gy, p.gx); c.save(); c.translate(q.x, q.y); c.rotate(a); c.setLineDash([7, 7]); c.strokeStyle = 'rgba(255,210,63,.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(12, 0); c.lineTo(hh * 0.95, 0); c.stroke(); c.restore(); void g; } } shade(c, p.x, p.y, hh * 0.2); kid(c, p.x, p.y, hh, p.look, { view: p.gy < 0 ? 'back' : 'front', stride: p.di ? p.buoc : 0, running: p.di, arm: 0.2 + p.vung * 0.5, siet: true, mood: vui[p.phe] > 0 ? 'cuoi' : 'vui' }); gayCong(c, p, hh); }
      if (!veQ) veP(); }
      s.tren(c, () => { if (!doi) chuVien(c, nghi > 1 && dau ? 'Chuẩn bị' : `${vang ? 'Hiệp phụ ' : ''}${Math.max(0, Math.ceil(con))}`, w / 2, h * 0.935 + 6, 20, '#fffdf6'); else for (const i of [0, 1]) if (!joy[i].on) { c.globalAlpha = 0.7; chuVien(c, `${NGUOI[i].ten}: kéo cần tròn, thả tay để vụt`, w / 2, i ? h * 0.265 : h * 0.965, 14, '#fffdf6'); c.globalAlpha = 1; } });
      if (!over) { veJoy(c, w, h, joy[0], s.fresh && diem[0] + diem[1] < 1 && Math.hypot(joy[0].x, joy[0].y) < 0.1, clock); nV = Math.max(0, nV - dt * 5); if (doi) veJoy(c, w, h, joy[1], false, clock, 0, true); else { const b = nutVut(); nutTo(c, b.x, b.y, b.w, b.h, 'Vụt!', '#c23a24', nV, 24); } }
      if (!over && !doi) s.prompt(s.fresh && diem[0] + diem[1] < 1 ? (dist(ng[0], q) < H() * 0.72 && nghi <= 0 ? 'Bấm Vụt để đánh thật mạnh!' : 'Kéo cần tròn để chạy, lùa phết về lỗ phía trên') : '');
    },
    down(x, y, id) {
      const i = doi && y < s.h / 2 ? 1 : 0, b = nutVut(); if (joy[i].down(x, y, id)) return;
      if (doi || (x > b.x - 8 && x < b.x + b.w + 10 && y > b.y - 8 && y < b.y + b.h + 12)) { nV = 1; danh(i ? 3 : 0); return; } return false;
    },
    move(x, y, id) { for (const j of joy) j.move(x, y, id); },
    up(_x, _y, ok, id) { for (const i of [0, 1]) if (joy[i].up(id) && ok) danh(i ? 3 : 0); },
    chamMan: true, tam: () => (doi ? [s.w / 2, s.h * 0.55] : [(ng[0].x * 2 + q.x) / 3, (ng[0].y * 2 + q.y) / 3]),
    phim(x, y) { joy[0].phim(x, y); },
    space(d) { if (d) { nV = 1; danh(0); } },
    soi: () => ({ ta: ng[0], q, lo: lo(0), nha: lo(1), H: H(), nghi, over, V: V() }),
  };
}

export const info: Info = {
  id: 'danh-phet', stats: ['điểm', 'phe kia'], auto: false, lead: 'Đánh phết, phe tớ được', unit: 'điểm', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Mỗi bạn dẫn một phe ở nửa màn hình của mình. Phe nào đưa phết vào lỗ bên kia 3 lần trước thì thắng.',
  luatMot: 'Đưa phết vào lỗ phía trên thì được điểm. Tới 3 điểm trước, hoặc hơn điểm khi hết giờ, là thắng.',
  goals: [3, 3, 3, 3], goalText: (_g, l) => `Tới 3 điểm trước phe kia${['', ', phe kia chạy khá', ', phe kia nhanh và vụt chuẩn', ', phe kia toàn tay cừ'][l]}`, nhuongText: () => 'Ván sau phe kia chạy chậm lại một chút',
  titles: ['Phết lăn mất rồi', 'Vụt trúng ghê', 'Dẫn phết như múa', 'Tướng phết của làng', 'Vua hội phết'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
