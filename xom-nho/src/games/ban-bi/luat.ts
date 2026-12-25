// Luật và vật lý của bốn kiểu bắn bi. Không vẽ gì ở đây, nên đo được tỷ lệ thắng bằng người chơi mô phỏng.
import { TAU, clamp, dist, rand } from '../../engine/util.ts';

/** 0 ăn bi trong vòng, 1 bắn vào lỗ, 2 đánh tam giác, 3 chạm bi bạn. */
export type Kieu = 0 | 1 | 2 | 3;

export interface Bi {
  x: number; y: number; vx: number; vy: number; r: number; m: number; roll: number;
  /** Người giữ viên này, -1 là bi góp giữa sân. */
  chu: number;
  mau: number; chua: boolean;
  /** Bi góp đã bị ăn: còn mờ dần trong `tan` giây. */
  an: boolean; tan: number;
  /** Đang nằm trong lỗ. */
  lo: boolean;
  /** Vừa bắn từ lỗ ra, chưa tính rơi lại. */
  ra: boolean;
}
export interface Nguoi { diem: number; quyen: boolean; luot: number; bi: Bi }
export interface Da { x: number; y: number; r: number; uot: boolean }
export type Viec =
  | { t: 'cham'; luc: number } | { t: 'doi' }
  | { t: 'an'; bi: Bi; diem: number }
  | { t: 'lo'; i: number; giup: boolean }
  | { t: 'trung'; i: number; ke: number; diem: number }
  | { t: 'xong'; so: number; tiep: boolean; het: boolean; du: boolean };

export interface Van {
  w: number; h: number; u: number; kieu: Kieu; muc: number;
  nguoi: Nguoi[]; gop: Bi[]; da: Da[];
  vong: { x: number; y: number; r: number }; lo: { x: number; y: number; r: number }; tam: [number, number][];
  vach: number; tren: number;
  toi: number; lan: boolean; het: boolean;
  /** Đã bắn mấy cú trong lượt này. */
  lien: number;
  /** Số điểm phải đạt ở kiểu 1 và 3; kiểu 0 và 2 thì chơi tới khi hết bi. */
  dich: number;
  /** Chuyện xảy ra trong cú bắn đang chạy. */
  cu: { an: number; ghi: boolean; trung: number[] };
}

export const TRAN_LUOT = 14;
/** Trúng thì bắn tiếp, nhưng mỗi lượt nhiều nhất ba cú, để ai cũng được chơi. */
export const CU_LIEN = 3;
const CO = [1.08, 1, 0.93, 0.86];

export const vanToc = (V: Van, p: number) => (180 + p * 980) * V.u;
/** Bi lăn được bao xa rồi dừng, với vận tốc đầu v. */
export const quang = (V: Van, v: number) => { const A = 250 * V.u, B = 0.55 * V.u; return v / B - (A / (B * B)) * Math.log(1 + (B * v) / A); };
/** Cần vận tốc đầu bao nhiêu để lăn hết quãng d mà vẫn còn vận tốc `con`. */
export const canV = (V: Van, d: number, con = 0) => { const D = d + quang(V, con); let a = 0, b = 2600 * V.u; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (quang(V, m) < D) a = m; else b = m; } return b; };
export const nuot = (V: Van) => [540, 440, 360, 300][V.muc] * V.u;

const bi = (x: number, y: number, r: number, chu: number, mau: number, chua = false): Bi => ({ x, y, vx: 0, vy: 0, r, m: chua ? 2.2 : chu >= 0 ? 1.4 : 1, roll: rand(0, 6), chu, mau, chua, an: false, tan: 0, lo: false, ra: false });

/** Bi góp còn nằm trong vòng hay trong tam giác không. */
export const trongSan = (V: Van, b: { x: number; y: number; r: number }) => {
  if (V.kieu === 0) return dist(b, V.vong) < V.vong.r + b.r * 0.3;
  return V.tam.every(([x1, y1], i) => { const [x2, y2] = V.tam[(i + 1) % 3], dx = x2 - x1, dy = y2 - y1; return (dx * (b.y - y1) - dy * (b.x - x1)) / Math.hypot(dx, dy) > -b.r * 0.3; });
};

export function taoVan(w: number, h: number, kieu: Kieu, muc: number, n: number, thu = false): Van {
  const u = Math.min(w / 390, h / 620), co = CO[muc] ?? 1, R = Math.min(w * 0.43, h * 0.235), cx = w / 2, cy = h * 0.485;
  const V: Van = {
    w, h, u, kieu, muc, nguoi: [], gop: [], da: [],
    vong: { x: cx, y: h * 0.445, r: Math.min(w * 0.35, h * 0.19) * [0.94, 1, 1.06, 1.17][muc] },
    lo: { x: cx + rand(-0.2, 0.2) * w, y: h * rand(0.36, 0.47), r: [25, 22, 20, 18][muc] * u },
    tam: [-90, 30, 150].map((g) => [cx + Math.cos((g / 180) * Math.PI) * R, cy + Math.sin((g / 180) * Math.PI) * R] as [number, number]),
    vach: h * 0.83, tren: h * 0.225, toi: 0, lan: false, het: false, lien: 0,
    dich: thu ? [3, 1, 3, 2][kieu] : kieu === 1 ? (n > 2 ? 6 : [6, 6, 9, 12][muc]) : kieu === 3 ? (n > 2 ? 5 : [5, 6, 7, 10][muc]) : Infinity,
    cu: { an: 0, ghi: false, trung: [] },
  };
  for (let i = 0; i < n; i++) V.nguoi.push({ diem: 0, quyen: false, luot: 0, bi: bi(cx, V.vach, 15.5 * u * co, i, 0) });

  // Đá và vũng nước: mức càng cao càng nhiều, chừa quanh lỗ và quanh vạch
  const thoang = (x: number, y: number, r: number) => V.da.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + r + 26 * u);
  for (let i = 0, k = 0; i < muc && k < 80; k++) {
    const uot = i % 2 === 1, r = (uot ? 32 : 16) * u;
    const x = kieu === 1 || kieu === 3 ? rand(0.12, 0.88) * w : (Math.random() < 0.5 ? rand(0.1, 0.3) : rand(0.7, 0.9)) * w;
    const y = kieu === 1 || kieu === 3 ? rand(0.32, 0.7) * h : rand(0.68, 0.75) * h;
    if (!thoang(x, y, r) || (kieu === 1 && Math.hypot(x - V.lo.x, y - V.lo.y) < V.lo.r + r + 30 * u)) continue;
    V.da.push({ x, y, r, uot }); i++;
  }

  if (kieu === 0) {
    const so = thu ? 6 : n > 2 ? 9 + n : [10, 10, 12, 16][muc]; // cộng bi chúa hai điểm thì tổng là số lẻ, hai người khó hòa
    for (let i = 0; i < so; i++) {
      const chua = i === 0 && !thu, r = (chua ? 17 : 12.5) * u * co;
      for (let k = 0; k < 90; k++) {
        const a = rand(0, TAU), d = chua ? 0 : Math.sqrt(Math.random()) * V.vong.r * 0.76, p = { x: V.vong.x + Math.cos(a) * d, y: V.vong.y + Math.sin(a) * d };
        if (V.gop.every((b) => dist(b, p) > b.r + r + 3)) { V.gop.push(bi(p.x, p.y, r, -1, i, chua)); break; }
      }
    }
  } else if (kieu === 2) {
    const hang = thu ? 3 : n > 2 || muc > 1 ? 5 : 4, r = 12 * u * co, buoc = r * 2.34;
    for (let i = 0, k = 0; i < hang; i++) for (let j = 0; j <= i; j++, k++) {
      if (hang === 5 && k === 14) continue; // bớt một viên góc cho tổng điểm lẻ
      const giua = !thu && i === 2 && j === 1;
      V.gop.push(bi(cx + (j - i / 2) * buoc + rand(-1, 1) * u, cy + (i - (hang - 1) / 2) * buoc * 0.88 + R * 0.05 + rand(-1, 1) * u, giua ? r * 1.12 : r, -1, k, giua));
    }
  } else if (kieu === 1) V.nguoi.forEach((p, i) => { p.bi.x = w * (0.5 + (i - (n - 1) / 2) * 0.17); });
  else V.nguoi.forEach((p) => dat(V, p.bi, true));
  return V;
}

/** Đặt một viên vào chỗ trống bất kỳ trong sân. `dau` là lúc bày sân: rải từ giữa sân lên. */
export function dat(V: Van, b: Bi, dau = false) {
  let hay = { x: b.x, y: b.y }, xa = -1;
  for (let k = 0; k < 60; k++) {
    const x = rand(0.1, 0.9) * V.w, y = rand(0.3, dau ? 0.84 : 0.78) * V.h;
    let gan = Infinity;
    for (const p of V.nguoi) if (p.bi !== b) gan = Math.min(gan, Math.hypot(p.bi.x - x, p.bi.y - y));
    for (const d of V.da) if (Math.hypot(d.x - x, d.y - y) < d.r + b.r + 6 * V.u) gan = -1;
    if (gan > xa) { xa = gan; hay = { x, y }; }
    if (gan > 130 * V.u) break;
  }
  b.x = hay.x; b.y = hay.y; b.vx = b.vy = 0;
}

const veVach = (V: Van, b: Bi) => {
  b.vx = b.vy = 0; b.lo = b.ra = false; b.y = V.vach; b.x = clamp(b.x, V.w * 0.12, V.w * 0.88);
  // Trên vạch có bi khác thì nhích sang bên cạnh
  if (V.kieu === 1) for (let k = 0; k < 12 && V.nguoi.some((p) => p.bi !== b && dist(p.bi, b) < p.bi.r + b.r + 2); k++) b.x = V.w * (0.12 + 0.76 * ((k * 0.37 + 0.1) % 1));
};

/** Người đang tới lượt búng bi theo hướng (ax, ay), lực p từ 0 đến 1. */
export function bung(V: Van, ax: number, ay: number, p: number) {
  const b = V.nguoi[V.toi].bi, v = vanToc(V, p);
  if (b.lo) { b.lo = false; b.ra = true; }
  b.vx = ax * v; b.vy = ay * v; V.lan = true; V.lien++; V.cu = { an: 0, ghi: false, trung: [] };
}

/** Đang đứng sau vạch thì được dời chỗ dọc theo vạch. */
export const taiVach = (V: Van) => V.kieu !== 3 && !V.lan && Math.abs(V.nguoi[V.toi].bi.y - V.vach) < 1;
export const doiCho = (V: Van, x: number) => { const b = V.nguoi[V.toi].bi, nx = clamp(x, V.w * 0.1, V.w * 0.9); if (V.kieu !== 1 || V.nguoi.every((p) => p.bi === b || Math.hypot(p.bi.x - nx, p.bi.y - b.y) > p.bi.r + b.r + 2)) b.x = nx; };

const tatCa = (V: Van) => (V.kieu === 1 || V.kieu === 3 ? V.nguoi.map((p) => p.bi) : [V.nguoi[V.toi].bi, ...V.gop]);

function buoc(V: Van, h: number, bao: (e: Viec) => void) {
  const { u } = V, all = tatCa(V), ta = V.nguoi[V.toi].bi;
  let con = false;
  for (const b of all) {
    const v = Math.hypot(b.vx, b.vy);
    if (v > 0) {
      const uot = V.da.some((p) => p.uot && Math.hypot(p.x - b.x, p.y - b.y) < p.r), n = Math.max(0, v - (250 + v * 0.55) * u * (uot ? 4 : 1) * h);
      b.vx *= n / v; b.vy *= n / v; b.x += b.vx * h; b.y += b.vy * h; b.roll += (n * h) / b.r;
      if (n > 0) con = true;
    }
    for (const p of V.da) {
      if (p.uot) continue;
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1, min = b.r + p.r;
      if (d < min) { const nx = dx / d, ny = dy / d, k = b.vx * nx + b.vy * ny; b.x = p.x + nx * min; b.y = p.y + ny * min; if (k < 0) { b.vx -= 1.7 * k * nx; b.vy -= 1.7 * k * ny; bao({ t: 'doi' }); } }
    }
    if (V.kieu === 1) { // miệng lỗ hút bi vào, chạy nhanh quá thì vọt qua
      const d = dist(b, V.lo), chu = V.nguoi[b.chu];
      if (b.ra) { if (d > V.lo.r + b.r) b.ra = false; }
      else if (!b.lo && !chu.quyen && d < V.lo.r) {
        const k = 2600 * u * h; b.vx += ((V.lo.x - b.x) / (d || 1)) * k; b.vy += ((V.lo.y - b.y) / (d || 1)) * k;
        if (d < V.lo.r * 0.8 && Math.hypot(b.vx, b.vy) < nuot(V)) { b.lo = true; b.vx = b.vy = 0; b.x = V.lo.x; b.y = V.lo.y; chu.quyen = true; chu.diem++; if (b === ta) V.cu.ghi = true; bao({ t: 'lo', i: b.chu, giup: b !== ta }); }
        else con = true;
      }
    }
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], dx = b.x - a.x, min = a.r + b.r;
    if (dx >= min || dx <= -min || a.lo || b.lo || !(a.vx || a.vy || b.vx || b.vy)) continue; // hai viên đang nằm yên thì khỏi xét
    const dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= min || d === 0) continue;
    const nx = dx / d, ny = dy / d, day = min - d, tm = a.m + b.m;
    a.x -= nx * day * (b.m / tm); a.y -= ny * day * (b.m / tm); b.x += nx * day * (a.m / tm); b.y += ny * day * (a.m / tm);
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rel <= 0) continue;
    const jj = (1.92 * rel) / tm;
    a.vx -= jj * b.m * nx; a.vy -= jj * b.m * ny; b.vx += jj * a.m * nx; b.vy += jj * a.m * ny;
    if (rel > 25) bao({ t: 'cham', luc: clamp(rel / 700, 0.05, 1) });
    if (a !== ta && b !== ta) continue;
    const ke = (a === ta ? b : a).chu, p = V.nguoi[V.toi];
    if (ke < 0 || V.cu.trung.includes(ke)) continue;
    if (V.kieu === 3) { V.cu.trung.push(ke); p.diem++; V.cu.ghi = true; bao({ t: 'trung', i: V.toi, ke, diem: 1 }); }
    else if (p.quyen) { V.cu.trung.push(ke); p.quyen = false; p.diem += 2; V.cu.ghi = true; bao({ t: 'trung', i: V.toi, ke, diem: 2 }); }
  }
  for (const b of V.gop) if (!b.an && !trongSan(V, b)) { b.an = true; b.tan = 0.55; const diem = b.chua ? 2 : 1; V.cu.an++; V.nguoi[V.toi].diem += diem; bao({ t: 'an', bi: b, diem }); }
  for (const b of all) {
    if (b.chu < 0) continue;
    const lo = b.r + 4, phai = V.w - lo, tren = V.tren + b.r, duoi = V.h - lo;
    if (b.x < lo || b.x > phai) { b.x = clamp(b.x, lo, phai); b.vx *= -0.45; bao({ t: 'doi' }); }
    if (b.y < tren || b.y > duoi) { b.y = clamp(b.y, tren, duoi); b.vy *= -0.45; bao({ t: 'doi' }); }
  }
  if (!con) dung(V, bao);
}

/** Bi dừng hết: tính xem được bắn tiếp, đổi lượt hay hết ván. */
function dung(V: Van, bao: (e: Viec) => void) {
  V.lan = false;
  const p = V.nguoi[V.toi], b = p.bi, { an, ghi, trung } = V.cu, hetBi = V.gop.length > 0 && V.gop.every((x) => x.an);
  for (const j of trung) if (V.kieu === 3) dat(V, V.nguoi[j].bi); else veVach(V, V.nguoi[j].bi);
  if (V.kieu === 1) for (const q of V.nguoi) { // có quyền rồi thì không nằm chắn miệng lỗ
    const d = dist(q.bi, V.lo), xa = V.lo.r + q.bi.r + 3;
    if (!q.bi.lo && d < xa) { const a = d > 1 ? Math.atan2(q.bi.y - V.lo.y, q.bi.x - V.lo.x) : Math.PI / 2; q.bi.x = V.lo.x + Math.cos(a) * xa; q.bi.y = V.lo.y + Math.sin(a) * xa; }
  }
  if (V.kieu === 0 && an && trongSan(V, b)) veVach(V, b); // nằm lại trong vòng thì về vạch bắn tiếp
  const trungRoi = V.kieu === 0 ? an > 0 : V.kieu === 2 ? false : ghi, tiep = trungRoi && V.lien < CU_LIEN;
  if (hetBi || p.diem >= V.dich) V.het = true;
  bao({ t: 'xong', so: an || trung.length, tiep: tiep && !V.het, het: V.het, du: trungRoi && !tiep });
  if (!V.het && !tiep) sangLuot(V);
}

export function sangLuot(V: Van) {
  V.nguoi[V.toi].luot++; V.lien = 0;
  V.toi = (V.toi + 1) % V.nguoi.length;
  if (V.nguoi.every((p) => p.luot >= TRAN_LUOT)) { V.het = true; return; }
  if (V.kieu === 0 || V.kieu === 2) { const b = V.nguoi[V.toi].bi; b.x = V.w / 2; veVach(V, b); }
}

/** Chạy tiếp `dt` giây, chia nhỏ để bi nhanh không xuyên qua nhau. */
export function chay(V: Van, dt: number, bao: (e: Viec) => void, nhip = 0.003) {
  const n = Math.ceil(dt / nhip);
  for (let i = 0; i < n && V.lan; i++) buoc(V, dt / n, bao);
}

export interface Tay { /** Lệch hướng, radian. */ goc: number; /** Lệch lực. */ luc: number; /** Biết chọn viên dễ ăn: 0 bắn đại, 1 tính kỹ. */ khon: number; /** Nhẩm trước mấy cú rồi mới chọn. */ nham?: number }
const gauss = (sd: number) => sd * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * TAU);

/** Máy ngắm: trả về hướng và lực. Tay càng run thì càng lệch. */
export function ngam(V: Van, tay: Tay): { ax: number; ay: number; p: number } {
  const ta = V.nguoi[V.toi], b = ta.bi, { u } = V;
  const vuong = (x: number, y: number, bo?: Bi) => { // đường thẳng tới đích có vướng gì không
    const a = Math.atan2(y - b.y, x - b.x), d = Math.hypot(x - b.x, y - b.y);
    return [...tatCa(V).filter((q) => q !== b && q !== bo && !q.an && !q.lo), ...V.da.filter((q) => !q.uot)].some((q) => { const s = (q.x - b.x) * Math.cos(a) + (q.y - b.y) * Math.sin(a); return s > 0 && s < d && Math.abs((q.x - b.x) * Math.sin(a) - (q.y - b.y) * Math.cos(a)) < q.r + b.r; });
  };
  let dich = { x: V.w / 2, y: V.h * 0.4 }, v = 0;
  const chon = (ds: Bi[], xa: (q: Bi, d: number, a: number) => number) => {
    let hay = -Infinity;
    for (const q of ds) { const d = dist(q, b), a = Math.atan2(q.y - b.y, q.x - b.x), g = xa(q, d, a) * tay.khon - (vuong(q.x, q.y, q) ? 300 * tay.khon : 0) + Math.random() * (420 - 390 * tay.khon); if (g > hay) { hay = g; dich = q; } }
  };
  if (V.kieu === 0 || V.kieu === 2) {
    const tamX = V.kieu === 0 ? V.vong.x : V.w / 2, tamY = V.kieu === 0 ? V.vong.y : V.h * 0.485, R = V.kieu === 0 ? V.vong.r : V.vong.r * 0.8;
    chon(V.gop.filter((q) => !q.an), (q, d, a) => -d * 0.4 - (R - ((q.x - tamX) * Math.cos(a) + (q.y - tamY) * Math.sin(a))) + (q.chua ? 10 : 0));
    v = (0.72 + 0.2 * tay.khon) * vanToc(V, 1);
  } else {
    const ke = V.nguoi.filter((q) => q !== ta && !q.bi.lo).map((q) => q.bi);
    if (V.kieu === 1 && !ta.quyen) {
      dich = V.lo; v = canV(V, dist(b, V.lo), nuot(V) * 0.45);
      if (vuong(V.lo.x, V.lo.y) && tay.khon > 0.4) { // bị chắn thì búng lách sang bên
        const a = Math.atan2(V.lo.y - b.y, V.lo.x - b.x) + (Math.random() < 0.5 ? 0.35 : -0.35), d = dist(b, V.lo) * 0.6; dich = { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d }; v = canV(V, d);
      }
    } else if (ke.length) { chon(ke, (_q, d) => -d); v = canV(V, dist(b, dich), 260 * u); }
    else v = canV(V, 70 * u);
  }
  const a = Math.atan2(dich.y - b.y, dich.x - b.x) + gauss(tay.goc);
  return { ax: Math.cos(a), ay: Math.sin(a), p: clamp((v / u - 180) / 980 + gauss(tay.luc), 0.02, 1) };
}

export interface Cu { ax: number; ay: number; p: number; x: number; loi: number }
/** Nhẩm thử một cú trên bản chép của sân, `loi` là lời lãi. Gọi mỗi khung một lần để máy yếu không khựng. */
export function nhamThu(V: Van, tay: Tay): Cu {
  const N = structuredClone(V), i = V.toi, truoc = V.nguoi[i].diem;
  if (taiVach(N)) doiCho(N, rand(0.12, 0.88) * V.w);
  const x = N.nguoi[i].bi.x, c = ngam(N, { ...tay, goc: 0.05, luc: 0.08 });
  let tiep = false;
  bung(N, c.ax, c.ay, c.p);
  for (let k = 0; k < 400 && N.lan; k++) chay(N, 0.02, (e) => { if (e.t === 'xong') tiep = e.tiep || e.het; }, 0.0067);
  return { ...c, x, loi: N.nguoi[i].diem - truoc + (tiep ? (V.kieu ? 0.7 : 1.6) : 0) + Math.random() * 0.1 };
}
/** Tay người run nên cú đã nhẩm vẫn lệch đi một chút. */
export const run = (c: Cu, tay: Tay) => { const a = Math.atan2(c.ay, c.ax) + gauss(tay.goc); return { ax: Math.cos(a), ay: Math.sin(a), p: clamp(c.p + gauss(tay.luc), 0.02, 1) }; };

/** Bạn trong xóm ở từng kiểu và từng mức. Chỉnh `goc` để đổi độ khó: số càng nhỏ bắn càng chuẩn. */
export const TAY_MAY: Tay[][] = [
  [{ goc: 0.3, luc: 0.2, khon: 0 }, { goc: 0.12, luc: 0.15, khon: 0.4 }, { goc: 0.05, luc: 0.08, khon: 1, nham: 3 }, { goc: 0.008, luc: 0.03, khon: 1, nham: 20 }],
  [{ goc: 0.3, luc: 0.2, khon: 0 }, { goc: 0.12, luc: 0.12, khon: 0.4 }, { goc: 0.055, luc: 0.07, khon: 1 }, { goc: 0.01, luc: 0.03, khon: 1, nham: 10 }],
  [{ goc: 0.3, luc: 0.2, khon: 0 }, { goc: 0.12, luc: 0.15, khon: 0.4 }, { goc: 0.045, luc: 0.08, khon: 1, nham: 3 }, { goc: 0.014, luc: 0.04, khon: 1, nham: 8 }],
  [{ goc: 0.3, luc: 0.2, khon: 0 }, { goc: 0.12, luc: 0.12, khon: 0.4 }, { goc: 0.045, luc: 0.07, khon: 1 }, { goc: 0.006, luc: 0.03, khon: 1, nham: 9 }],
];
