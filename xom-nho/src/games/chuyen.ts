// Chơi chuyền: tung bóng lên, nhặt que cho kịp, rồi bắt bóng trước khi chạm đất. Vừa chơi vừa đọc đồng dao.
import { phat, sfx } from '../audio.ts';
import { HOA, INK, TEO, FRIENDS, kid, type Ctx } from '../art/figures.ts';
import { chuVien, gay, nutTo } from '../art/hoi.ts';
import { deo } from '../art/nguoi-deo.ts';
import { hinh } from '../art/vat-that.ts';
import { paintCourt, shade } from '../art/props.ts';
import { mat } from '../art/que.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { TAU, clamp, lerp, rand } from '../engine/util.ts';

interface Que { x: number; y: number; a: number; m: string; o: 'dat' | 'tay' | 'xong'; t: number }

/** Đồng dao đọc theo từng lần tung; bàn mấy thì mỗi lần nhặt bấy nhiêu que. */
export const DONG_DAO = [
  ['Cái mốt', 'Cái mai', 'Con trai', 'Con hến', 'Con nhện', 'Chăng tơ', 'Quả mơ', 'Quả mít', 'Chuột chít', 'Lên bàn đôi!'],
  ['Đôi tôi', 'Đôi chị', 'Đôi cành thị', 'Đôi cành na', 'Đôi lên ba!'],
  ['Ba đi ra', 'Ba đi vào', 'Ba cành đào', 'Một lên tư!'],
  ['Tư ông sư', 'Tư bà vãi', 'Hai lên năm!'],
  ['Năm con tằm', 'Năm lên sáu!'],
];
const TEN = ['Bàn mốt', 'Bàn đôi', 'Bàn ba', 'Bàn tư', 'Bàn năm'];
/** Theo mức: vào ở bàn mấy, bóng bay mấy giây, thêm mấy giây cho mỗi que phải nhặt, khoảng bắt bóng. */
const M = { ban: [0, 0, 1, 1], bay: [1.9, 1.25, 0.95, 0.78], que: [0.5, 0.4, 0.33, 0.28], bat: [0.62, 0.46, 0.36, 0.3] };

export function create(s: Stage): Game {
  const l = Math.min(3, s.level), { w, h } = s, u = Math.min(w / 390, h / 740);
  const tay = { x: w / 2, y: h * 0.83 }, dinh = h * 0.3, vung = { x0: w * 0.13, x1: w * 0.87, y0: h * 0.43, y1: h * 0.68 };
  let ban = M.ban[l], lan = 0, got = 0, mang = 3, clock = 0, over = false, nghi = 0.6, bay = -1, dai = 2, nhip = 0;
  let ques: Que[] = [], loi = { chu: '', t: 9 }, bx = tay.x, by = tay.y, roi = 0;
  const k = () => ban + 1, con = () => ques.filter((q) => q.o === 'dat').length, cam = () => ques.filter((q) => q.o === 'tay').length;
  let phai = 1;

  const rai = () => {
    ques = [];
    for (let i = 0; i < 400 && ques.length < 10; i++) {
      const q = { x: rand(vung.x0, vung.x1), y: rand(vung.y0, vung.y1) }, gan = 46 - i * 0.08;
      if (ques.every((p) => Math.hypot(p.x - q.x, (p.y - q.y) * 1.2) > gan * u)) ques.push({ ...q, a: rand(-0.7, 0.7) + (Math.random() < 0.5 ? 0 : 0.9), m: ['#d9b061', '#cfa24c', '#e2c07a'][i % 3], o: 'dat', t: 0 });
    }
    lan = 0; if (!phat('tre', { to: 0.7 })) sfx.pebble(); phat('tre', { to: 0.4, cao: 4, tre: 0.09 }); s.float(TEN[ban], w / 2, h * 0.34, '#ffd23f', 34, 1.3); s.stat(1, ban + 1);
  };
  rai();

  // Hết mười que thì tung bóng múa tay: làm đủ các động tác theo thứ tự trước khi bóng rơi xuống
  const MUA = ['Vỗ tay', 'Đập chiếu', 'Xoa đầu']; let mua: { ds: number[]; i: number; t: number; dai: number; nham: number } | null = null, dongTac = -1, dongT = 0, choMua = 0; const lunM = [0, 0, 0], oM = (i: number) => ({ x: w * (0.055 + i * 0.3), y: h * 0.525, w: w * 0.28, h: Math.min(74, h * 0.115) });
  const batMua = () => { const n = [2, 3, 4, 5][l], ds: number[] = []; for (let i = 0; i < n; i++) { let v = Math.floor(Math.random() * 3); if (v === ds[i - 1]) v = (v + 1 + Math.floor(Math.random() * 2)) % 3; ds.push(v); } mua = { ds, i: 0, t: 0, dai: [3, 2.7, 2.6, 2.5][l], nham: 0 }; sfx.whoosh(); s.float('Chuyền tay nào!', w / 2, h * 0.36, '#ffd23f', 28, 1); };
  const lamMua = (v: number) => {
    const m = mua; if (!m || m.i >= m.ds.length || m.nham > 0) return; lunM[v] = 1; if (v !== m.ds[m.i]) { m.nham = 0.35; phat('truot', { to: 0.4 }); s.float('Nhầm rồi!', w / 2, h * 0.46, '#ffb0a0', 20, 0.4); return; }
    m.i++; dongTac = v; dongT = 0.28; if (v === 0) sfx.clap(); else if (v === 1) phat('go2', { to: 0.6 }); else phat('ne', { to: 0.5 }); if (m.i === m.ds.length) sfx.right();
  };
  const xongMua = () => { const m = mua!; mua = null; bx = tay.x; by = tay.y; if (m.i >= m.ds.length) { got += 3; s.stat(0, got); nhip = 1; sfx.pickup(); sfx.reo(); s.float('Chuyền đẹp! +3', w / 2, h * 0.36, '#b9f07c', 28, 1.1); } else { phat('cau', { to: 0.6 }); s.float('Hụt chuyền, không sao!', w / 2, h * 0.36, '#ffe0b0', 22, 1.1); } choRai = 0.7; };
  const truot = (vi: string) => {
    mang--; bay = -1; roi = 0.7; nghi = 1.2; sfx.miss(); s.lives(mang); s.shake(0.15);
    for (const q of ques) if (q.o === 'tay') { q.o = 'dat'; q.t = 0; }
    s.float(vi, w / 2, h * 0.36, '#ffb0a0', 28, 1.2);
    if (mang <= 0) { over = true; s.finish(got, `tới ${TEN[ban].toLowerCase()}`, 1.3); }
  };
  const batBong = () => {
    if (cam() < phai) { truot('Thiếu que rồi!'); return; }
    bay = -1; nghi = 0.12; nhip = 1; sfx.pickup(); let n = 0;
    for (const q of ques) if (q.o === 'tay') { q.o = 'xong'; n++; }
    got += n; lan++; s.stat(0, got);
    if (!con()) { // hết mười que thì lên bàn
      sfx.clap(); sfx.close(); sfx.reo(); nghi = 1.1; if (ban >= 4) ban = 0; else ban++;
      choMua = 0.8;
    }
  };
  let choRai = 0; // chờ một nhịp rồi rải que mới

  const tung = () => {
    phai = Math.min(k(), con()); dai = (M.bay[l] + M.que[l] * phai) * Math.max(0.6, 1 - got * [0, 0.003, 0.005, 0.0055][l]); bay = 0; // càng về sau bóng rơi càng nhanh
    sfx.whoosh();
    const bai = DONG_DAO[ban]; loi = { chu: bai[Math.min(lan, bai.length - 1)], t: 0 };
    bai[lan] && sfx.flute([392, 440, 523, 587, 523, 440][lan % 6], 0.35, 0.09);
  };

  const cham = (x: number, y: number) => {
    if (over || roi > 0) return;
    if (mua) { for (const i of [0, 1, 2]) { const o = oM(i); if (x > o.x - 6 && x < o.x + o.w + 6 && y > o.y - 12 && y < o.y + o.h + 16) lamMua(i); } return; }
    if (choMua > 0) return;
    const gan = Math.hypot(x - bx, y - by) < 62 * u || (y > h * 0.76);
    if (bay < 0) { if (nghi <= 0 && choRai <= 0 && choMua <= 0) tung(); return; }
    const muon = dai - bay < M.bat[l]; // bóng sắp tới tay
    if (gan && muon) { batBong(); return; }
    if (cam() >= phai) return;
    let q: Que | undefined, d0 = 40 * u;
    for (const p of ques) if (p.o === 'dat') { const d = Math.hypot(p.x - x, p.y - y); if (d < d0) { d0 = d; q = p; } }
    if (q) { q.o = 'tay'; q.t = 0; if (!phat('tre', { to: 0.45, cao: 7, dai: 0.16 })) sfx.pebble(); s.puff(q.x, q.y, 2, 3); if (cam() === phai) { sfx.tick(); if (l === 0) s.float('Đủ que!', q.x, q.y - 26, '#b9f07c', 20, 0.6); } }
  };

  const step = (dt: number) => {
    clock += dt; loi.t += dt; nhip = Math.max(0, nhip - dt * 4); roi = Math.max(0, roi - dt);
    for (const q of ques) q.t += dt;
    if (choRai > 0 && (choRai -= dt) <= 0) rai();
    dongT = Math.max(0, dongT - dt); for (const i of [0, 1, 2]) lunM[i] = Math.max(0, lunM[i] - dt * 6); if (choMua > 0 && (choMua -= dt) <= 0) batMua();
    if (mua) { const m = mua; m.t += dt; m.nham = Math.max(0, m.nham - dt); const e = clamp(m.t / m.dai, 0, 1); bx = tay.x + Math.sin(e * Math.PI) * w * 0.05; by = lerp(tay.y, h * 0.2, 4 * e * (1 - e)); if (e >= 1) xongMua(); return; }
    if (bay >= 0) {
      bay += dt; const e = clamp(bay / dai, 0, 1), c = 4 * e * (1 - e);
      bx = tay.x + Math.sin(e * Math.PI) * w * 0.05; by = lerp(tay.y, dinh, c);
      if (l === 0 && cam() >= phai && dai - bay < 0.06) { batBong(); return; } // mức Dễ: nhặt đủ que thì bóng tự rơi vào tay
      if (bay >= dai + 0.12) { by = tay.y + 30 * u; if (!phat('cau', { to: 0.8, cao: -3 })) sfx.slap(0.6); truot(cam() < phai ? 'Chưa kịp nhặt!' : 'Rơi bóng rồi!'); }
      return;
    }
    if (nghi > 0) nghi -= dt;
    if (roi <= 0) { bx = tay.x; by = tay.y; }
  };

  const veQue = (c: Ctx, x: number, y: number, a: number, m: string, sang: boolean) => {
    const d = 44 * u, dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.7; c.lineCap = 'round'; // que tre vót thật: có mắt, có bóng đổ
    for (const [col, lw, le] of sang ? [['rgba(255,253,246,.95)', 15, 0]] as const : [['rgba(60,30,10,.28)', 7, 3.5]] as const) { c.strokeStyle = col; c.lineWidth = lw * u; c.beginPath(); c.moveTo(x - dx + le * u, y - dy + le * u); c.lineTo(x + dx + le * u, y + dy + le * u); c.stroke(); }
    gay(c, x - dx, y - dy, x + dx, y + dy, 6.5 * u, m);
  };

  return {
    paint(c) {
      paintCourt(c, w, h, h * 0.3, 'gach', 19);
      for (const [x, look] of [[0.15, TEO], [0.85, FRIENDS[4]]] as const) kid(c, w * x, h * 0.43, 112 * u, look, { view: 'front', stride: 0, running: false, arm: 0.3, mood: 'cuoi' });
      mat(c, w * 0.04, h * 0.4, w * 0.92, h * 0.33);
    },
    frame(dt, c) {
      step(dt);
      const muon = bay >= 0 && dai - bay < M.bat[l], du = cam() >= phai;
      if (!over) s.prompt(mua ? (mua.i < mua.ds.length ? `Chạm: ${MUA[mua.ds[mua.i]]}!` : 'Xong rồi, bóng rơi vào tay!') : !s.fresh || got > 5 ? '' : bay < 0 ? (nghi <= 0 ? 'Chạm quả bóng để tung lên' : '') : !du ? (phai > 1 ? `Chạm ${phai} que trên chiếu` : 'Nhặt một que, nhanh lên!') : l === 0 ? 'Đủ rồi, chờ bóng rơi vào tay' : muon ? 'Chạm bóng để bắt!' : 'Chờ bóng rơi xuống…', muon && du && l > 0);
      for (const q of ques) if (q.o === 'dat') veQue(c, q.x, q.y, q.a, q.m, bay >= 0 && !du && l === 0);
      // Bạn Hoa: một tay nắm que vừa nhặt, tay kia ngửa ra tung và đỡ quả bưởi non
      const sz = 176 * u, r = 17 * u * (1 + nhip * 0.2), nh = bay >= 0 ? (bay < 0.18 ? -7 * (1 - bay / 0.18) : 0) : nhip * 4, X = tay.x - sz * 0.34, Y = tay.y + r * 0.9 + sz * 0.58, qx = X - sz * 0.27, qy = Y - sz * 0.53;
      const xong = ques.filter((q) => q.o === 'xong').length; for (let i = 0; i < xong; i++) veQue(c, w * 0.8 + ((i * 7) % 5) * u, h * 0.955 - i * 6.5 * u, ((i * 5) % 3) * 0.05 - 0.05, '#d9b061', false);
      shade(c, X, Y, sz * 0.24);
      const que = ques.filter((q) => q.o === 'tay'); que.forEach((q, i) => { const e = clamp(q.t / 0.18, 0, 1), goc = -1.95 + (i - (que.length - 1) / 2) * 0.17; veQue(c, lerp(q.x, qx + Math.cos(goc) * 18 * u, e), lerp(q.y, qy + Math.sin(goc) * 14 * u, e) - Math.sin(e * Math.PI) * 24, lerp(q.a, goc, e), q.m, false); });
      deo(c, X, Y, sz, HOA, { quay: 0.18, nhun: dongT > 0 && dongTac === 1 ? 0.5 : 0.1 + nhip * 0.1, tay: dongT > 0 ? ([[[-3, -52], [4, -52]], [[-24, -20], [24, -20]], [[-9, -96], [9, -96]]] as [[number, number], [number, number]][])[dongTac] : mua ? [[-22, -50], [22, -50]] : [[-27, -53], [34, -58 + nh]], siet: false, mood: roi > 0 ? 'lo' : 'cuoi' });
      // Quả bóng và vòng bắt bóng
      if (bay >= 0 && du && l > 0) { c.strokeStyle = muon ? '#ffd23f' : 'rgba(255,253,246,.8)'; c.lineWidth = 6; c.beginPath(); c.arc(tay.x, tay.y, (27 + (muon ? 6 * Math.sin(clock * 20) : 0) + clamp((dai - bay - M.bat[l]) * 70, 0, 80)) * u, 0, TAU); c.stroke(); }
      if (!hinh(c, 'buoi', bx, by, r * 2.05, bay >= 0 ? bay * 4 : mua ? mua.t * 4 : 0)) { c.fillStyle = '#8fb84b'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.stroke(); }
      if (mua && !over) s.tren(c, () => {
        const m = mua!; for (const i of [0, 1, 2]) { const o = oM(i), dung = m.ds[m.i] === i; nutTo(c, o.x, o.y, o.w, o.h, MUA[i], dung && l < 2 ? '#d8901a' : ['#c23a24', '#1f6f66', '#5a4a9c'][i], lunM[i], 19); if (dung && l < 2) { c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.roundRect(o.x - 5, o.y - 5, o.w + 10, o.h + 12, 20); c.stroke(); } }
        m.ds.forEach((v, i) => { const x = w / 2 + (i - (m.ds.length - 1) / 2) * Math.min(92, w * 0.19); c.globalAlpha = i < m.i ? 0.35 : 1; chuVien(c, MUA[v], x, h * 0.44, i === m.i ? 17 : 14, i < m.i ? '#b9f07c' : i === m.i ? '#ffd23f' : '#fffdf6'); c.globalAlpha = 1; });
      });
      if (bay < 0 && nghi <= 0 && choRai <= 0 && choMua <= 0 && !mua && !over) { c.strokeStyle = `rgba(255,210,63,${0.6 + 0.4 * Math.sin(clock * 6)})`; c.lineWidth = 5; c.beginPath(); c.arc(bx, by, r * 1.7, 0, TAU); c.stroke(); }
      // Câu đồng dao đang đọc
      if (loi.chu && loi.t < 2.2 && roi <= 0) s.tren(c, () => {
        const e = clamp(loi.t / 0.15, 0, 1); c.globalAlpha = clamp((2.2 - loi.t) * 3, 0, 1); c.font = `400 ${(25 + 6 * e) * u}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        const bw = c.measureText(loi.chu).width + 34 * u; c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(w / 2 - bw / 2, h * 0.235 - 23 * u, bw, 46 * u, 16); c.fill(); c.stroke(); c.fillStyle = '#c23a24'; c.fillText(loi.chu, w / 2, h * 0.235 + 2); c.globalAlpha = 1;
      });
    },
    down: cham, tam: () => [lerp(w / 2, tay.x, 0.4), lerp(h * 0.68, by, 0.35)],
    space(d) { if (d && !mua) cham(tay.x, tay.y); },
    phim(x, y) { if (x < 0) lamMua(0); else if (y > 0) lamMua(1); else if (x > 0) lamMua(2); },
    soi: () => ({ bay, dai, k: k(), cam: cam(), phai, ques: ques.filter((q) => q.o === 'dat').map((q) => [q.x, q.y]), mua: mua && { ds: mua.ds, i: mua.i, t: mua.t }, nghi, choRai, choMua, got, over, bat: M.bat[l], tay }),
  };
}

export const info: Info = {
  id: 'chuyen', stats: ['que', 'bàn'], lives: 3, lead: 'Chơi chuyền tớ nhặt được', unit: 'que',
  luotGiay: 90,
  goals: [20, 30, 50, 60], thu: 5, goalText: (n, l) => `Nhặt ${n} que${[': xong bàn mốt, bàn đôi', ', phải tự tay bắt bóng', ', vào từ bàn đôi, bóng rơi nhanh', ', vào từ bàn đôi, bóng rơi rất nhanh'][l]}`,
  titles: ['Bóng lăn mất rồi', 'Tay nhặt tay bắt', 'Lên bàn đều đều', 'Tay nhanh như chớp', 'Cao thủ chơi chuyền'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
