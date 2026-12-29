// Kéo cưa lừa xẻ: hai người kéo một lưỡi cưa, đi cùng nhịp thì gỗ đứt, lệch nhịp thì cưa kẹt.
import { ngan, phat, sfx } from '../audio.ts';
import { BI, FRIENDS, INK, type Ctx, type KidLook } from '../art/figures.ts';
import { chuThuong, chuVien, cua, khucGo, nutTo, thanh } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { paintCourt, shade } from '../art/props.ts';
import { haystack } from '../art/que.ts';
import { areca, banana, house, jar, seeded } from '../art/scenery.ts';
import { KEO_CUA, hatChu } from '../engine/dong-dao.ts';
import { NGUOI } from '../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import type { San3D } from './san/san-3d.ts';
import { buaGo, cuaXe, giaX, khucTron, nemGo, tamVan, vachMuc } from './san/do.ts';
import { clamp, lerp } from '../engine/util.ts';

const GIAY = 60, LOI = KEO_CUA.flatMap((c, k) => c.split(' ').map((chu) => ({ chu, k })));
const VAN = ['ván giường', 'ghế đẩu', 'cánh cửa', 'mặt bàn', 'cầu ao', 'chõng tre', 'tủ chè', 'thuyền nan'];

export function create(s: Stage): Game {
  const doi = s.nguoi === 2, l = doi ? 0 : s.level, thi = !Number.isFinite(s.goal) && !doi, nhe = 1 + s.nhuong * 0.14;
  const P0 = [2.5, 2.1, 1.8, 1.55][l] * nhe, HO = [0.46, 0.38, 0.32, 0.275][l] * nhe, doiNhip = [0, 0.18, 0.28, 0.36][l];
  let clock = 0, con = s.practice ? 25 : GIAY, over = false, pha = -Math.PI, P = P0, van = 0, cat = 0, ket = 0, dung = 0, roi = 0, chu = -1, loiNoi = '', loiT = 0, bup = 0, vui = 0, dau = true;
  /** Vị trí tay cầm mỗi bên, -1 đến 1. Một người thì bên phải là máy. */
  const tay = [{ x: 0, cu: 0, ngon: -1, ax: 0, a0: 0 }, { x: 0, cu: 0, ngon: -1, ax: 0, a0: 0 }], tieng = ngan('cuakeo');
  // Gặp mắt gỗ thì đóng ba nhát nêm cho gỗ toác ra; bạn kia có lúc ngủ gật, phải gọi dậy
  const coMat = () => !doi && (l > 1 || van % 2 === 1); let matO = 0.42, nem = 0, nemT = 0, ngu = 0, nguCho = 13 + Math.random() * 7, nN = 0;
  const vuong = () => coMat() && nem < 3 && cat >= matO && cat < matO + 0.12 && roi <= 0;
  const nutN = () => { const { w, h } = s; return w > h ? { x: w * 0.79, y: h * 0.8, w: w * 0.18, h: Math.min(54, h * 0.13) } : { x: w / 2 - 82, y: h * 0.735, w: 164, h: 52 }; };
  const nenGo = () => { // một nhát búa, hoặc một tiếng gọi bạn dậy
    nN = 1; if (over) return;
    if (ngu > 0) { ngu = 0; vui = 1; phat('cuoi', { to: 0.7 }); s.float('Ơ, tớ có ngủ đâu!', s.w * 0.7, goY() + goH() * 1.75, '#b9f07c', 21, 1.2); return; }
    if (!vuong()) return; nem++; nemT = 0.22; s.shake(0.1); phat('go2', { to: 0.9, cao: nem * 2 }); s.puff(s.w / 2, goY() - goH() * 0.4, 5, 5, '#e9c68c');
    if (nem >= 3) { cat = Math.min(0.97, matO + 0.13); ket = 0; phat('gay', { to: 0.9 }); sfx.right(); s.float('Toác! Gỗ nứt rồi!', s.w / 2, goY() - goH() * 1.8, '#ffd23f', 25, 1); } else s.float(nem === 1 ? 'Cốc!' : 'Cốc! Cốc!', s.w / 2, goY() - goH() * 1.7, '#fffdf6', 24, 0.4);
  };
  const xa = () => s.w * (doi ? 0.165 : 0.25), goY = () => s.h * 0.55, goW = () => Math.min(s.w * 0.36, 170), goH = () => Math.min(s.h * 0.1, 84);

  const step = (dt: number) => {
    clock += dt; vui = Math.max(0, vui - dt); roi = Math.max(0, roi - dt); loiT = Math.max(0, loiT - dt); if (over) return;
    if (dau && !doi && s.fresh && tay[0].ngon < 0) { pha = 0; tay[1].x = Math.sin(clock * 1.5) * 0.25; return; } // người mới: chờ đặt tay lên cưa
    dau = false; con -= dt; nN = Math.max(0, nN - dt * 5); nemT = Math.max(0, nemT - dt);
    if (!doi && !s.practice) { if (ngu > 0) { if ((ngu -= dt) <= 0) s.float('Oáp… kéo tiếp nào!', s.w * 0.7, goY() + goH() * 1.75, '#ffe0b0', 20, 1); } else if (con > 8 && (nguCho -= dt) <= 0) { nguCho = [99, 20, 15, 12][l] + Math.random() * 6; ngu = 4.2; loiT = 0; phat('oa', { to: 0.35 }); s.float('Bạn kia ngủ gật rồi!', s.w / 2, goY() + goH() * 1.75, '#ffb0a0', 22, 1.2); } }
    if (!doi) { // bạn kia kéo theo nhịp bài hát
      const cu = pha; if (ngu <= 0) pha += (dt * Math.PI * 2) / P; tay[1].x = ngu > 0 ? lerp(tay[1].x, 0, Math.min(1, dt * 3)) : lerp(tay[1].x, Math.sin(pha), Math.min(1, dt * 18));
      const q = Math.floor(pha / (Math.PI / 2)); if (q !== chu && pha >= 0) { chu = q; const c = LOI[q % LOI.length]; hatChu(c.chu, 'tranh', { to: 0.42 }); if (q % 2 === 0) sfx.drum(0.16); if (q % 8 === 0 && q && Math.random() < doiNhip * 1.6) { const nhanh = P > P0 ? true : P < P0 ? false : Math.random() < 0.5; P = P0 * (nhanh ? (P > P0 ? 1 : 1 - doiNhip * 0.62) : P < P0 ? 1 : 1 + doiNhip); loiNoi = nhanh ? 'Nhanh tay lên!' : 'Chậm lại chút!'; loiT = 1.6; phat('tick', { to: 0.4 }); } } void cu;
    } else { const q = Math.floor(clock / 0.5); if (q !== chu) { chu = q; hatChu(LOI[q % LOI.length].chu, 'tranh', { to: 0.36 }); } }
    const a = tay[0], b = tay[1], lech = Math.abs(a.x - b.x), v = (Math.abs(a.x - a.cu) + Math.abs(b.x - b.cu)) / 2 / Math.max(dt, 1e-3), dong = Math.sign(a.x - a.cu) === Math.sign(b.x - b.cu) || lech < HO * 0.5; a.cu = a.x; b.cu = b.x;
    const deu = lech < HO ? 1 : lech < HO * 1.7 ? 0.35 : 0; dung = lerp(dung, deu, Math.min(1, dt * 7));
    if (ngu > 0) ket = 0; else if (deu === 0 && v > 0.5) { if ((ket += dt) > 0.55) { ket = -0.8; sfx.creak(); phat('ket', { to: 0.7 }); s.float('Kẹt cưa!', s.w / 2, goY() - goH() * 1.7, '#ffb0a0', 24, 0.7); s.shake(0.08); } } else ket = Math.max(0, ket - dt * 2);
    if (ket < 0) ket += dt; const nang = 1 + van * 0.05; if (roi <= 0 && ngu <= 0) { cat += (vuong() ? 0.22 : nem >= 3 ? 1.3 : 1) * (Math.min(v, 4.2) * dt * deu * (dong ? 1 : 0.4)) * [1, 1, 1.12, 1.36][l] / (13.5 * nang); if (v > 0.4 && deu) { tieng.chinh(0.5 * Math.min(1, v / 2.4) * deu, clamp(v - 2.4, -3, 4)); bup += dt * v; if (bup > 0.24) { bup = 0; s.puff(s.w / 2, goY() + goH() * 0.5, 2, 4, '#e9c68c'); } } }
    if (cat >= 1) { cat = 0; nem = 0; matO = 0.3 + Math.random() * 0.3; van++; roi = 0.7; phat('go2', { to: 0.8 }); phat('roi', { to: 0.8 }); sfx.right(); vui = 1; s.shake(0.14); s.float(`Xong ${VAN[(van - 1) % VAN.length]}!`, s.w / 2, goY() - goH() * 1.8, '#ffd23f', 26, 1); s.stat(0, van); if (!doi && van >= s.goal) { over = true; return; } }
    if (!doi) s.stat(1, Math.max(0, Math.ceil(con))); else s.bang([{ ten: 'Cả đôi', mau: '#1f8f8a', diem: van }, { ten: 'Còn', mau: '#8a6f4d', diem: Math.max(0, Math.ceil(con)) }], -1);
    if (con <= 0) { over = true; sfx.home(); s.float('Hết giờ!', s.w / 2, s.h * 0.36, '#ffd23f', 36, 1.2); if (doi) s.tongKet([van, van], undefined, 1.3, { tua: `Cả đôi xẻ được ${van} tấm!`, chu: ['thợ bên trái', 'thợ bên phải'] }); else s.finish(van, 'tấm ván trong một phút', 1.2, thi || van >= s.goal); }
  };

  const tho = (c: Ctx, g: -1 | 1, x: number, look: KidLook, k: number) => { // ngồi duỗi chân, ngả người theo nhịp kéo
    const H = Math.min(s.h * 0.27, s.w * 0.46, 205), y = goY() + goH() * 1.25, px = s.w / 2 + g * s.w * 0.345, m = H / 100, nga = clamp(k * g, -1, 1) * 0.24 * g + (g > 0 && ngu > 0 ? -0.2 + Math.sin(clock * 2) * 0.05 : 0); shade(c, px, y, H * 0.26);
    deo(c, px, y, H, look, { nhun: 0.72, nga, quay: -g * 0.75, chan: [[(g > 0 ? -21 : -5), -3], [(g > 0 ? 5 : 21), -3]], tay: [[(x - px) / m, (goY() - goH() * 0.55 - y) / m - 3], [(x - px) / m, (goY() - goH() * 0.55 - y) / m + 7]], mood: vui > 0 ? 'cuoi' : ket < 0 ? 'lo' : 'vui', blink: g > 0 && ngu > 0 });
    if (g > 0 && ngu > 0) for (let i = 0; i < 3; i++) { const q = (clock * 0.55 + i / 3) % 1; c.globalAlpha = 1 - q; chuVien(c, 'z', px + H * 0.16 + q * 26 + Math.sin(q * 7) * 5, y - H * 0.66 - q * H * 0.42, 15 + q * 13, '#d8ecff'); c.globalAlpha = 1; }
  };
  // ---------- Sân 3D: khúc gỗ gác trên hai giá chữ X, hai bạn ngồi hai bên kéo chung một chiếc cưa ----------
  const H3 = () => Math.min(s.h * 0.27, s.w * 0.46, 205), dat3 = () => goY() + goH() * 1.25;
  const ve3 = (d: San3D) => {
    const S = H3(), y = dat3(), X = s.w / 2, m = d.met, gx = (tay[0].x + tay[1].x) / 2 * 0.24, lung = ket < 0 ? Math.sin(clock * 60) * 0.012 : 0, rG = 0.17, tG = 0.66, yC = tG + rG - 0.03 - cat * rG * 1.86 + lung, roiT = roi > 0 ? 0.7 - roi : 0, V = d.P(X, y);
    d.vat('go', khucTron, [V[0], tG, -1.02], 0); d.vat('gox', khucTron, [V[0] + roiT * 0.25, roi > 0 ? Math.max(0.17, tG - roiT * roiT * 3) : tG, 0.012], [0, 0, -roiT * 2.2], [1, 1, 0.46]); if (roi <= 0) d.vat('muc', vachMuc, [V[0], tG, 0.004]); d.vat('gia', giaX, [V[0], 0, -0.86]); d.vat('gia', giaX, [V[0], 0, -0.16]);
    if (coMat() && roi <= 0) { const my = tG + rG * (0.9 - matO * 1.86); for (const q of [-1, 1]) d.qua([V[0] + q * Math.sqrt(Math.max(0.002, rG * rG - (my - tG) ** 2)), my, 0.02], [0.03, 0.045, 0.06], '#5a3418');
      if (vuong() || (nem >= 3 && cat < matO + 0.3)) { const ny = tG + rG + 0.05 - nem * 0.022 + nemT * 0.1; d.vat('nem', nemGo, [V[0], ny, 0]); if (vuong()) { const g = nemT > 0 ? 0.05 : 0.75 + Math.sin(clock * 7) * 0.1; d.vat('bua', buaGo, [V[0] + 0.02, ny + 0.11 + g * 0.18, 0.02], [0, -0.7, g]); } } }
    d.vat('cua', cuaXe, [V[0] + gx, yC, 0.004], [0, 0, (tay[0].x - tay[1].x) * 0.03]);
    for (const g of [-1, 1] as const) {
      const T = tay[g < 0 ? 0 : 1], px = g * 1.12, hx = gx + g * 0.75, ngu1 = g > 0 && ngu > 0, k = clamp(T.x * g, -1, 1), tx = (hx - px) / 0.013, ty = -(yC + 0.1) / 0.013;
      d.deo(X + px * m, y, S, doi ? NGUOI[g < 0 ? 0 : 1].look : g < 0 ? BI : FRIENDS[0], { nhun: 0.62, quay: -g, chan: g > 0 ? [[-17, -3], [8, -3]] : [[-8, -3], [17, -3]], tay: [[tx, ty - 5], [tx, ty + 5]], siet: !ngu1, mood: vui > 0 ? 'cuoi' : ket < 0 ? 'lo' : 'vui', blink: ngu1 }, { yaw: -g * 1.35, id: `t${g}`, do_: ngu1 ? 0.16 + Math.sin(clock * 2) * 0.05 : -k * 0.2, z: 0.02 * m });
      if (ngu1) for (let i = 0; i < 3; i++) { const q = (clock * 0.55 + i / 3) % 1; d.chu('z', d.P(X + (px + 0.1 + q * 0.3) * m, y, (1.05 + q * 0.6) * m), 15 + q * 13, '#d8ecff'); }
    }
    for (let i = 0; i < Math.min(9, van); i++) d.vat('van', tamVan, [V[0] + 1.5 + (i % 2) * 0.05, (i % 9) * 0.04, -1.55], 0.25 + (i % 3) * 0.06); if (dung > 0.5 && Math.abs(T0v()) > 0.6 && roi <= 0 && Math.random() < 0.4) d.k.tron.them(V[0] + (Math.random() - 0.5) * 0.3, tG - 0.1, 0.03, (Math.random() - 0.5) * 0.5, 0.2, 0.3 + Math.random() * 0.4, 0.016, '#f0d29a', 0.5);
    d.vong([V[0], 0, 0.1], 0.2 + Math.min(0.35, van * 0.05 + cat * 0.12), '#f0d29a', 0.6, 0.85); d.xem(5, 2.6, vui > 0, { tu: -0.75, den: 0.75 });
  };
  let vCu = 0, vMuot = 0; const T0v = () => vMuot;
  return {
    san: { kieu: 'ngang', nen: 'nau', lang: 'nha', nghieng: 19, met: () => H3() / 1.3, khung: () => { const m = H3() / 1.3, x = s.h > s.w ? 1.5 : 2; return [s.w / 2 - x * m, dat3() - 1.45 * m, s.w / 2 + x * m, dat3()]; }, rong: () => { const m = H3() / 1.3; return [s.w / 2 - 2.9 * m, dat3() - 1.45 * m, s.w / 2 + 2.9 * m, dat3()]; }, sau: 0.8, le: s.h > s.w ? [0.35, 0.21] : [0.36, 0.22], ve: ve3 },
    nhieuNgon: true,
    paint(c, w, h) { paintCourt(c, w, h, h * 0.4, 'nau', 5); house(c, w * 0.34, h * 0.41, w * 0.5); areca(c, w * 0.66, h * 0.41, h * 0.24, 0.08); banana(c, w * 0.04, h * 0.42, h * 0.13); haystack(c, w * 0.86, h * 0.43, h * 0.13, seeded(4)); jar(c, w * 0.52, h * 0.42, h * 0.05); },
    frame(dt, c) {
      step(dt); const { w, h } = s, gx = (tay[0].x + tay[1].x) / 2, bien = Math.min(w * 0.1, 44), y = goY(), cw = w * 0.5, X = w / 2 + gx * bien; vMuot = lerp(vMuot, (tay[0].x - vCu) / Math.max(dt, 1e-3), 0.3); vCu = tay[0].x;
      if (!s.ve3(c)) {
      const lung = ket < 0 ? Math.sin(clock * 60) * 2 : 0; c.save(); if (roi > 0) c.translate(0, (0.7 - roi) * 10);
      khucGo(c, w / 2, y, goW(), goH(), cat); c.restore();
      if (coMat() && roi <= 0) { // mắt gỗ sẫm màu trên khúc gỗ, và chiếc nêm đang đóng
        const my = y - goH() * 0.42 + matO * goH() * 0.86 + 5, r = goH() * 0.17; for (const [k, m] of [[1, '#5a3418'], [0.66, '#7c4a22'], [0.34, '#3b2110']] as const) { c.fillStyle = m; c.beginPath(); c.ellipse(w / 2, my, r * 1.5 * k, r * k, 0.1, 0, Math.PI * 2); c.fill(); }
        if (vuong() || (nem >= 3 && cat < matO + 0.3)) { const sau = nem * goH() * 0.1 - nemT * 20, ny = y - goH() * 0.62 + sau; c.fillStyle = '#e0b35c'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(w / 2 - 9, ny - 24); c.lineTo(w / 2 + 9, ny - 24); c.lineTo(w / 2 + 2, ny + 14); c.lineTo(w / 2 - 2, ny + 14); c.closePath(); c.fill(); c.stroke();
          if (vuong()) { const a = nemT > 0 ? 0.1 : -0.75 + Math.sin(clock * 7) * 0.08; c.save(); c.translate(w / 2 + goW() * 0.42, ny - 22); c.rotate(a); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(-goW() * 0.4, -6); c.stroke(); c.strokeStyle = '#a06a35'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#8d949c'; c.lineWidth = 2.6; c.beginPath(); c.roundRect(-goW() * 0.4 - 11, -20, 22, 32, 5); c.fill(); c.stroke(); c.restore(); } }
      }
      for (const g of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2 + g * goW() * 0.3 - 13, y + goH() * 0.98); c.lineTo(w / 2 + g * goW() * 0.3 + 13, y + goH() * 0.42); c.moveTo(w / 2 + g * goW() * 0.3 + 13, y + goH() * 0.98); c.lineTo(w / 2 + g * goW() * 0.3 - 13, y + goH() * 0.42); c.stroke(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 5; c.stroke(); }
      tho(c, -1, X - cw / 2, doi ? NGUOI[0].look : BI, tay[0].x); tho(c, 1, X + cw / 2, doi ? NGUOI[1].look : FRIENDS[0], tay[1].x);
      cua(c, X, y - goH() * 0.42 + cat * goH() * 0.86 + lung, cw); }
      s.tren(c, () => { thanh(c, w * 0.2, h * 0.335, w * 0.6, 14, cat, '#e0a23c'); chuThuong(c, `Đang xẻ ${VAN[van % VAN.length]}`, w / 2, h * 0.312, 15, '#fffdf6');
      if (!doi) { const q = Math.max(0, chu), dong = LOI[q % LOI.length].k, dau0 = LOI.findIndex((o) => o.k === dong); chuVien(c, KEO_CUA[dong], w / 2, h * 0.215, Math.min(24, w * 0.06), '#fffdf6'); c.fillStyle = '#ffd23f'; c.fillRect(w / 2 - 70 + ((q % LOI.length) - dau0) * 36, h * 0.237, 30, 5); if (loiT > 0) chuVien(c, loiNoi, w * 0.66, h * 0.27, 19, '#ffd23f'); } else chuVien(c, 'Kéo qua, kéo lại cho đều nhau', w / 2, h * 0.225, Math.min(19, w * 0.046), '#fffdf6');
      // Rãnh kéo: vệt mờ là nhịp bạn mình, nút tròn là tay bạn
      const hang = doi ? 2 : 1; for (let i = 0; i < hang; i++) { const cx = doi ? w * (0.25 + i * 0.5) : w / 2, yy = h * 0.87, R = xa(), cung = tay[i], kia = tay[1 - i], dg = dung > 0.6; c.lineCap = 'round'; for (const [m, d] of [[INK, 50], ['#e9cf9b', 44]] as const) { c.strokeStyle = m; c.lineWidth = d; c.beginPath(); c.moveTo(cx - R, yy); c.lineTo(cx + R, yy); c.stroke(); } c.strokeStyle = dg ? 'rgba(125,190,80,.85)' : 'rgba(194,58,36,.55)'; c.lineWidth = 30; c.beginPath(); c.moveTo(clamp(cx + (kia.x - HO) * R, cx - R, cx + R), yy); c.lineTo(clamp(cx + (kia.x + HO) * R, cx - R, cx + R), yy); c.stroke(); c.fillStyle = doi ? NGUOI[i].mau : '#c23a24'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(cx + cung.x * R, yy, 25, 0, Math.PI * 2); c.fill(); c.stroke(); chuVien(c, '↔', cx + cung.x * R, yy + 1, 20, '#fffdf6'); } });
      if (!over && !doi && (ngu > 0 || vuong())) { const b = nutN(); nutTo(c, b.x, b.y, b.w, b.h, ngu > 0 ? 'Dậy đi!' : 'Đóng nêm!', '#d8901a', nN, 21); }
      if (!over && !doi) s.prompt(ngu > 0 ? 'Bạn kia ngủ gật, chạm Dậy đi!' : vuong() ? `Gặp mắt gỗ! Đóng ${3 - nem} nhát nêm` : s.fresh && (dau || con > (s.practice ? 25 : GIAY) - 6) ? 'Giữ nút đỏ, kéo qua lại theo vệt xanh' : '');
    },
    down(x, y, id) { const b = nutN(); if ((ngu > 0 || vuong()) && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8) { nenGo(); return; } const i = doi && x > s.w / 2 ? 1 : 0, t = tay[i]; if (t.ngon >= 0) return; t.ngon = id; const cx = doi ? s.w * (0.25 + i * 0.5) : s.w / 2, d = (x - cx) / xa(); t.ax = x; t.a0 = Math.abs(d - t.x) < 0.7 ? clamp(d, -1, 1) : t.x; t.x = t.a0; },
    move(x, _y, id) { const t = tay.find((o) => o.ngon === id); if (t) t.x = clamp(t.a0 + (x - t.ax) / xa(), -1, 1); },
    up(_x, _y, _ok, id) { const t = tay.find((o) => o.ngon === id); if (t) t.ngon = -1; },
    space(d) { if (d) nenGo(); },
    phu(_k, d) { if (d) nenGo(); },
    chamMan: true, tam: () => [s.w / 2, goY()],
    soi: () => ({ p: tay[1].x, w: s.w, xa: xa(), y: s.h * 0.87, over, P, x: tay[0].x, van, cat, ngu, vuong: vuong(), nem }),
  };
}

export const info: Info = {
  id: 'keo-cua', stats: ['tấm ván', 'giây'], lead: 'Kéo cưa lừa xẻ, tớ xẻ được', unit: 'tấm ván', nguoi: [1, 2, 3, 4], chung: [2], chungMotMuc: true, luotGiay: 0,
  luatChung: () => 'Hai bạn cùng một phe. Mỗi bạn kéo nút ở nửa màn hình của mình, kéo cho đều nhau trong một phút xem xẻ được mấy tấm.',
  luatMot: 'Bạn kia kéo theo nhịp bài hát. Kéo cùng nhịp thì gỗ đứt, lệch nhịp thì cưa kẹt.',
  goals: [4, 6, 6, 6], thu: 1, goalText: (g, l) => `Xẻ ${g} tấm trong một phút${['', ', bạn kia hay đổi nhịp', ', nhịp nhanh và hay đổi', ', nhịp rất nhanh, đổi liên tục'][l]}`,
  titles: ['Cưa kẹt mất rồi', 'Ăn ý ghê', 'Thợ khỏe cơm vua', 'Kéo như thợ làng mộc', 'Ông thợ cả'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
