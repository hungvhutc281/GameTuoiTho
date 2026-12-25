// Luật trốn tìm cả xóm: đường đi, tầm mắt, cô Bống đi tìm, các bạn đi trốn. Không dính tới hình vẽ nên chạy mô phỏng được.
import { BAN_DO, LOAI, S, type Khoi } from './ban-do.ts';

const { hypot, sin, cos, atan2, abs, max, min, random, PI, floor } = Math;
const rand = (a: number, b: number) => a + random() * (b - a);
/** Đưa góc về khoảng -π đến π. */
export const goc = (a: number) => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; };

/** Kiểu 0: bạn đi trốn. 1: bạn đi tìm. 2: nhiều người thật chuyền máy, ai cũng tự chọn chỗ. */
export type Kieu = 0 | 1 | 2;
export interface Cho { i: number; x: number; z: number; r: number; suc: number; ten: string; k: string; che: boolean; /** Lần cuối bị soi, tính theo giờ của ván. */ soi: number }
export interface Be {
  i: number; x: number; z: number; huong: number; toc: number; may: boolean;
  /** chay: đang chạy tới chỗ nấp; nap: đang nấp; thay: vừa bị thấy; ve: đi về chiếu; ngoi: ngồi chờ. */
  vai: 'chay' | 'nap' | 'thay' | 've' | 'ngoi';
  dich: number; /** Đang ở trong chỗ nấp nào, -1 là ngoài trống. */ o: number;
  /** Bị nhìn trúng bao lâu rồi, tới 1 là lộ. */ lo: number;
  luc: number; doi: number; gan: boolean; cuoi: number; tre: number; dung: number;
}
export type Pha = 'dem' | 'di' | 'soi' | 'demlai' | 'quet';
export interface Bong { x: number; z: number; huong: number; dau: number; toc: number; pha: Pha; t: number; dich: number; nghe: number; ngheG: number; sau: number }
export type Ev = { t: 'dem'; so: number } | { t: 'timnao' } | { t: 'thay'; be: Be; cho: Cho | null } | { t: 'trong'; cho: Cho } | { t: 'demlai' } | { t: 'quet' } | { t: 'cuoi'; be: Be } | { t: 'chay'; be: Be } | { t: 'nap'; be: Be } | { t: 'het' };

export interface SoMuc {
  /** Đếm tới bao nhiêu, mỗi số mấy giây. */ dem: number; nhip: number;
  /** Đi trốn: phải trốn bao nhiêu giây, cô Bống đi nhanh chậm, nhìn xa, góc nhìn, bao lâu thì lộ. */ giay: number; di: number; xa: number; rong: number; lo: number; soi: number;
  /** Mỗi mấy giây cô Bống úp mặt đếm lại. */ lai: number;
  /** Đi trốn: cô Bống để ý tới bạn hơn các bạn khác bao nhiêu, 1 là như nhau, nhỏ hơn 1 là để ý hơn. */ uu: number;
  /** Bạn đi tìm: giây thêm, giây cho mỗi bạn trốn và số mũ (xem gio()), các bạn nhanh nhẹn tới đâu, bao lâu cười khúc khích một lần. */ them: number; moi: number; mu: number; lanh: number; khuc: number;
}
export const SO: SoMuc[] = [
  { dem: 30, nhip: 0.5, giay: 45, di: 2.1, xa: 5, rong: 0.42, lo: 0.95, soi: 1.2, lai: 13, uu: 1.15, them: 29, moi: 8.4, mu: 0.8, lanh: 0.1, khuc: 4.5 },
  { dem: 20, nhip: 0.62, giay: 55, di: 2.5, xa: 6, rong: 0.46, lo: 0.7, soi: 1, lai: 14, uu: 0.95, them: 18, moi: 8.1, mu: 0.8, lanh: 0.3, khuc: 6.5 },
  { dem: 20, nhip: 0.55, giay: 65, di: 2.9, xa: 7, rong: 0.5, lo: 0.5, soi: 0.8, lai: 15, uu: 0.85, them: 9.5, moi: 10.5, mu: 0.69, lanh: 0.5, khuc: 9 },
  { dem: 20, nhip: 0.5, giay: 75, di: 3.25, xa: 8, rong: 0.54, lo: 0.36, soi: 0.65, lai: 16, uu: 0.62, them: -12.6, moi: 23.6, mu: 0.4, lanh: 0.7, khuc: 13 },
];
/** Đi trốn: cô Bống đoán đúng chỗ có người bao nhiêu phần, theo mức. Càng đông bạn trốn thì cô càng phải nhanh mắt, xem mui(). */
export const MUI = [0.02, 0.16, 0.34, 0.52];
export const TOC_BE = 3.5, TOC_TOI = 3.7, TOC_BONG = 3.9, DEM_LAI = 4, QUET = 2.7, TAM_QUET = 13;

const O = 0.5, N = (S * 2) / O, XA = 1e9;

/** Sân chơi đã dựng sẵn khối chắn và bản đồ đường đi, dùng lại qua nhiều ván. */
export class San {
  readonly khoi: Khoi[] = [];
  readonly cho: Cho[] = [];
  readonly goc: { x: number; z: number };
  /** Khối che mắt, kể cả chỗ nấp cao. */
  readonly che: Khoi[];
  private o = new Uint8Array(N * N);
  private duong = new Map<string, Float32Array>();
  constructor(so: number) {
    const b = BAN_DO[so]; this.goc = { x: b.goc[0], z: b.goc[1] };
    for (const [k, x, z, q = 0, s = 1] of b.vat) {
      const l = LOAI[k], a = (q * PI) / 180;
      for (const v of l.khoi ?? []) { const vx = (v.x ?? 0) * s, vz = (v.z ?? 0) * s; this.khoi.push({ x: x + vx * cos(a) + vz * sin(a), z: z - vx * sin(a) + vz * cos(a), r: v.r && v.r * s, w: v.w && v.w * s, d: v.d && v.d * s, q: a, che: !!v.che }); }
      if (l.nap) this.cho.push({ i: this.cho.length, x, z, r: l.nap.r * s, suc: l.nap.suc, ten: l.nap.ten, k, che: !!l.nap.che, soi: -99 });
    }
    this.che = [...this.khoi.filter((k) => k.che), ...this.cho.filter((c) => c.che).map((c) => ({ x: c.x, z: c.z, r: c.r * 0.72, che: true }))];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -S + (i + 0.5) * O, z = -S + (j + 0.5) * O; this.o[j * N + i] = abs(x) > S - 0.5 || abs(z) > S - 0.5 || this.khoi.some((k) => trongKhoi(k, x, z, 0.36)) ? 1 : 0; }
  }
  private oCua(x: number, z: number) { return min(N - 1, max(0, floor((z + S) / O))) * N + min(N - 1, max(0, floor((x + S) / O))); }
  thoang(x: number, z: number) { return !this.o[this.oCua(x, z)]; }
  /** Khoảng cách theo đường đi thật từ mọi ô tới điểm (x, z). */
  toi(x: number, z: number): Float32Array {
    const khoa = `${x.toFixed(1)},${z.toFixed(1)}`; let f = this.duong.get(khoa); if (f) return f;
    f = new Float32Array(N * N).fill(XA); const q = [this.oCua(x, z)], dem = new Uint8Array(N * N); f[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { // loang dần, ô nào ngắn lại thì xét lại
      const a = q[h], ai = a % N, aj = floor(a / N), d = f[a]; dem[a] = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ai + di, j = aj + dj; if ((!di && !dj) || i < 0 || j < 0 || i >= N || j >= N) continue;
        const b = j * N + i; if (this.o[b] || (di && dj && (this.o[aj * N + i] || this.o[j * N + ai]))) continue;
        const m = d + (di && dj ? 0.7071 : 0.5); if (m < f[b] - 1e-4) { f[b] = m; if (!dem[b]) { dem[b] = 1; q.push(b); } }
      }
    }
    this.duong.set(khoa, f); return f;
  }
  dai(x: number, z: number, tx: number, tz: number) {
    const f = this.toi(tx, tz), a = this.oCua(x, z); if (f[a] < XA) return f[a];
    let gan = XA; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = (a % N) + di, j = floor(a / N) + dj; if (i >= 0 && j >= 0 && i < N && j < N) gan = min(gan, f[j * N + i] + 1); }
    return gan; // đứng sát vật cản thì tính từ ô thoáng bên cạnh
  }
  /** Hướng nên đi từ (x, z) để tới đích: dò trước vài ô cho đường bớt gấp khúc. */
  huong(x: number, z: number, tx: number, tz: number): number {
    if (hypot(tx - x, tz - z) < 1.2) return atan2(tx - x, tz - z);
    const f = this.toi(tx, tz); let a = this.oCua(x, z), dx = tx, dz = tz;
    if (f[a] >= XA) { // đang kẹt sát khối chắn: tìm ô thoáng gần nhất
      let gan = XA; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = (a % N) + di, j = floor(a / N) + dj; if (i < 0 || j < 0 || i >= N || j >= N) continue; const b = j * N + i; if (f[b] < XA && f[b] + hypot(di, dj) < gan) { gan = f[b] + hypot(di, dj); dx = -S + (i + 0.5) * O; dz = -S + (j + 0.5) * O; } }
      return atan2(dx - x, dz - z);
    }
    for (let n = 0; n < 4; n++) {
      const ai = a % N, aj = floor(a / N); let b = a;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = ai + di, j = aj + dj; if (i < 0 || j < 0 || i >= N || j >= N) continue; const c = j * N + i; if (f[c] < f[b] && !(di && dj && (this.o[aj * N + i] || this.o[j * N + ai]))) b = c; }
      if (b === a) break; a = b; dx = -S + ((a % N) + 0.5) * O; dz = -S + (floor(a / N) + 0.5) * O;
    }
    return atan2(dx - x, dz - z);
  }
  /** Đẩy một người ra khỏi vật cản. */
  day(p: { x: number; z: number }, r: number) {
    for (const k of this.khoi) {
      if (k.r) { const dx = p.x - k.x, dz = p.z - k.z, d = hypot(dx, dz), m = k.r + r; if (d < m) { const e = d || 1; p.x = k.x + (dx / e) * m; p.z = k.z + (dz / e) * m; } continue; }
      const c = cos(k.q!), s = sin(k.q!), dx = p.x - k.x, dz = p.z - k.z, u = dx * c - dz * s, v = dx * s + dz * c, W = k.w! / 2, D = k.d! / 2, cu = max(-W, min(W, u)), cv = max(-D, min(D, v)); let nu = u, nv = v;
      if (cu === u && cv === v) { if (W - abs(u) < D - abs(v)) nu = (u < 0 ? -1 : 1) * (W + r); else nv = (v < 0 ? -1 : 1) * (D + r); }
      else { const eu = u - cu, ev = v - cv, d = hypot(eu, ev); if (d >= r) continue; nu = cu + (eu / d) * r; nv = cv + (ev / d) * r; }
      p.x = k.x + nu * c + nv * s; p.z = k.z - nu * s + nv * c;
    }
    p.x = max(-S + r + 0.3, min(S - r - 0.3, p.x)); p.z = max(-S + r + 0.3, min(S - r - 0.3, p.z));
  }
  /** Tia nhìn từ (x, z) theo hướng a đi được bao xa thì vướng. Vật đang đứng sát thì bỏ qua. */
  tia(x: number, z: number, a: number, xa: number) {
    const dx = sin(a), dz = cos(a); let t = xa;
    for (const k of this.che) {
      const ox = x - k.x, oz = z - k.z;
      if (k.r) { const b = ox * dx + oz * dz, c = ox * ox + oz * oz - k.r * k.r; if (c <= 0 || b > 0) continue; const h = b * b - c; if (h > 0) t = min(t, -b - Math.sqrt(h)); continue; }
      const c = cos(k.q!), s = sin(k.q!), u = ox * c - oz * s, v = ox * s + oz * c, du = dx * c - dz * s, dv = dx * s + dz * c, W = k.w! / 2, D = k.d! / 2;
      if (abs(u) < W && abs(v) < D) continue;
      let lo = 0, hi = t; const a1 = (-W - u) / du, a2 = (W - u) / du, b1 = (-D - v) / dv, b2 = (D - v) / dv;
      if (abs(du) < 1e-9) { if (abs(u) > W) continue; } else { lo = max(lo, min(a1, a2)); hi = min(hi, max(a1, a2)); }
      if (abs(dv) < 1e-9) { if (abs(v) > D) continue; } else { lo = max(lo, min(b1, b2)); hi = min(hi, max(b1, b2)); }
      if (lo < hi) t = min(t, lo);
    }
    return t;
  }
  thong(ax: number, az: number, bx: number, bz: number) { const d = hypot(bx - ax, bz - az); return this.tia(ax, az, atan2(bx - ax, bz - az), d) >= d - 0.05; }
}
function trongKhoi(k: Khoi, x: number, z: number, r: number) {
  const dx = x - k.x, dz = z - k.z; if (k.r) return hypot(dx, dz) < k.r + r;
  const c = cos(k.q!), s = sin(k.q!); return abs(dx * c - dz * s) < k.w! / 2 + r && abs(dx * s + dz * c) < k.d! / 2 + r;
}

export interface Van {
  san: San; kieu: Kieu; muc: number; n: number; be: Be[]; bong: Bong; m: SoMuc;
  /** Giờ đi tìm đã trôi qua, và tổng giờ. */ t: number; T: number; so: number; thu: number[]; het: boolean; mui: number; cuaSoi: number; dangSoi: number;
}

/** Càng nhiều người trốn thì mỗi lần đoán trúng càng ít khi là bạn, nên cô Bống được tinh hơn để ván đông vẫn hồi hộp. */
export const mui = (muc: number, tron: number) => min(0.95, MUI[muc] * min(1.4, 0.1 + 0.48 * Math.log(tron)));
/** Số giây để đi tìm `tron` bạn. */
export const gio = (m: SoMuc, tron: number) => Math.round(m.them + m.moi * tron ** m.mu);

/** Ván mới. `n` là cả xóm: một người tìm, còn lại đi trốn. `chon` là chỗ nấp từng người đã chọn khi chuyền máy. */
export function taoVan(san: San, kieu: Kieu, muc: number, n: number, chon?: number[], nhe = 0): Van {
  const m = { ...SO[muc] }, tron = n - 1, g = san.goc;
  if (nhe) { m.di *= 1 - 0.08 * nhe; m.xa *= 1 - 0.1 * nhe; m.moi *= 1 + 0.15 * nhe; m.them *= 1 + 0.15 * nhe; }
  for (const c of san.cho) c.soi = -99;
  const be: Be[] = Array.from({ length: tron }, (_, i) => {
    const a = PI * 0.25 + ((i + 0.5) / tron) * PI * 1.1, r = 1.7 + (i % 3) * 0.55, c = chon && san.cho[chon[i]];
    const b: Be = { i, x: g.x + sin(a - PI * 0.3) * r, z: g.z + 0.9 + abs(cos(a - PI * 0.3)) * r, huong: 0, toc: 0, may: !(kieu === 0 && i === 0), vai: 'chay', dich: -1, o: -1, lo: 0, luc: 0, doi: 0, gan: false, cuoi: rand(3, SO[muc].khuc * 1.6), tre: rand(0, 0.5), dung: 0 };
    if (c) { const k = chon!.slice(0, i).filter((x) => x === c.i).length; b.x = c.x + (k ? 0.35 * (k % 2 ? 1 : -1) : 0); b.z = c.z + (k > 1 ? 0.3 : 0); b.vai = 'nap'; b.dich = b.o = c.i; }
    return b;
  });
  for (const b of be) san.day(b, 0.3);
  const V: Van = { san, kieu, muc, n, be, bong: { x: g.x, z: g.z, huong: PI, dau: PI, toc: 0, pha: 'dem', t: 0, dich: -1, nghe: 0, ngheG: 0, sau: 0 }, m, t: 0, T: kieu === 0 ? m.giay : gio(m, tron), so: 0, thu: [], het: false, mui: mui(muc, tron) * (1 - 0.3 * nhe), cuaSoi: 0, dangSoi: -1 };
  if (kieu !== 2) for (const b of be) if (b.may) b.dich = chonCho(V, b, m.dem * m.nhip * TOC_BE * 0.86 - 1.5);
  return V;
}

const conTron = (b: Be) => b.vai === 'chay' || b.vai === 'nap';
export const conLai = (V: Van) => V.be.filter(conTron).length;
const dongNguoi = (V: Van, c: Cho, tru: Be) => V.be.reduce((n, b) => n + +(b !== tru && conTron(b) && (b.dich === c.i || b.o === c.i)), 0);

/** Chọn chỗ nấp: còn chỗ, chạy kịp, hơi thích chỗ xa gốc cây; lúc bị rượt thì chọn chỗ khuất và ở phía ngược lại. */
function chonCho(V: Van, b: Be, xa: number, chayTron = false): number {
  let hay = -1, diem = -XA; const B = V.bong;
  for (const c of V.san.cho) {
    if (c.i === b.o || dongNguoi(V, c, b) >= c.suc) continue;
    const d = V.san.dai(b.x, b.z, c.x, c.z); if (d > xa) continue;
    let p = random() * 7 + (chayTron ? -d * 0.5 : min(9, hypot(c.x - V.san.goc.x, c.z - V.san.goc.z)) * 0.35);
    if (chayTron) { p += min(8, hypot(c.x - B.x, c.z - B.z)) * 0.8; if (V.t - c.soi < 25) p += 3; if (abs(goc(atan2(c.x - B.x, c.z - B.z) - B.dau)) < 0.7) p -= 5; }
    if (p > diem) { diem = p; hay = c.i; }
  }
  return hay;
}

/** Điểm này có nằm trong vùng mắt cô Bống không. */
export function trongMat(V: Van, x: number, z: number, xa = V.m.xa, rong = V.m.rong) {
  const B = V.bong, d = hypot(x - B.x, z - B.z);
  return d < xa && (d < 0.9 || abs(goc(atan2(x - B.x, z - B.z) - B.dau)) < rong) && V.san.thong(B.x, B.z, x, z);
}

function thay(V: Van, b: Be, bao: (e: Ev) => void) {
  if (!conTron(b)) return;
  const c = b.o >= 0 ? V.san.cho[b.o] : null; b.vai = 'thay'; b.luc = V.t; b.doi = 1.3; b.toc = 0; b.lo = 1; V.thu.push(b.i); bao({ t: 'thay', be: b, cho: c });
}

/** Một bước của ván. `lai` là hướng người chơi kéo, dài từ 0 đến 1. */
export function chay(V: Van, dt: number, lai: { x: number; z: number }, bao: (e: Ev) => void) {
  if (V.het) return;
  const B = V.bong, m = V.m, toi = V.kieu === 0 ? V.be[0] : null; B.t += dt;
  if (B.pha === 'dem') {
    const so = min(m.dem, floor(B.t / m.nhip) + 1); if (so !== V.so) { V.so = so; bao({ t: 'dem', so }); }
    B.toc = 0; B.huong = B.dau = PI;
    if (B.t >= m.dem * m.nhip) { B.pha = 'di'; B.t = 0; B.dich = -1; B.sau = m.lai; B.huong = PI; bao({ t: 'timnao' }); }
  } else V.t += dt;
  // ---- Các bạn đi trốn ----
  for (const b of V.be) {
    if (b.vai === 'thay') { if ((b.doi -= dt) <= 0) b.vai = 've'; continue; }
    if (b.vai === 've') { diToi(V, b, V.san.goc.x + 2.6 + (b.i % 3) * 0.55, V.san.goc.z - 1.8 + floor(b.i / 3) * 0.5, 2.4, dt); if (hypot(b.x - V.san.goc.x - 2.6 - (b.i % 3) * 0.55, b.z - V.san.goc.z + 1.8 - floor(b.i / 3) * 0.5) < 0.35 || V.t - b.luc > 16) { b.vai = 'ngoi'; b.toc = 0; } continue; }
    if (b.vai === 'ngoi') continue;
    if (b === toi) {
      const l = min(1, hypot(lai.x, lai.z)); b.toc = l < 0.12 ? 0 : TOC_TOI * (b.o >= 0 ? 0.62 : 1) * (l < 0.6 ? 0.45 : 1);
      if (b.toc) { b.huong = atan2(lai.x, lai.z); b.x += sin(b.huong) * b.toc * dt; b.z += cos(b.huong) * b.toc * dt; V.san.day(b, 0.3); }
      const o = V.san.cho.findIndex((c) => hypot(c.x - b.x, c.z - b.z) < c.r * 0.8);
      if (o !== b.o) { b.o = o; if (o >= 0) bao({ t: 'nap', be: b }); }
      b.vai = o >= 0 && !b.toc ? 'nap' : 'chay';
    } else mayTron(V, b, dt, bao);
    // Lộ hay không
    const thayO = B.pha === 'di' && b.o < 0 && trongMat(V, b.x, b.z), dong = B.pha === 'quet' && B.t > (b === toi ? 0.95 - V.muc * 0.15 : 0.45) && b.o < 0 && b.toc > 0.3 && trongMat(V, b.x, b.z, TAM_QUET, 0.7);
    if (thayO) { b.lo += (dt / m.lo) * (hypot(b.x - B.x, b.z - B.z) < m.xa * 0.45 ? 1.7 : 1); B.ngheG = atan2(b.x - B.x, b.z - B.z); B.nghe = 0.5; }
    else if (dong) b.lo += dt / 0.16; else b.lo = max(0, b.lo - dt * 0.8);
    if (b.lo >= 1) thay(V, b, bao);
  }
  // ---- Người đi tìm ----
  if (B.pha !== 'dem') { if (V.kieu === 0) bongMay(V, dt, bao); else bongToi(V, dt, lai, bao); }
  const con = conLai(V);
  if (V.kieu === 0 ? !conTron(V.be[0]) || V.t >= V.T || (V.be.length > 1 && con === 1) : !con || V.t >= V.T) { V.het = true; bao({ t: 'het' }); }
}

function diToi(V: Van, b: { x: number; z: number; huong: number; toc: number }, x: number, z: number, v: number, dt: number, r = 0.3) {
  const a = V.san.huong(b.x, b.z, x, z); b.huong += goc(a - b.huong) * min(1, dt * 12); b.toc = v;
  b.x += sin(b.huong) * v * dt; b.z += cos(b.huong) * v * dt; V.san.day(b, r);
}

/** Máy lo cho các bạn đi trốn. */
function mayTron(V: Van, b: Be, dt: number, bao: (e: Ev) => void) {
  const B = V.bong, lanh = V.kieu === 0 ? 0.35 : V.m.lanh;
  if (b.vai === 'chay') {
    if (b.tre > 0) { b.tre -= dt; b.toc = 0; if (B.pha === 'quet' && b.o >= 0) { b.vai = 'nap'; b.dich = b.o; b.tre = 0; } return; } // chưa kịp rời chỗ thì thôi, nấp tiếp
    if (B.pha === 'quet') { // nghe tiếng quay phắt thì phải đứng im, có bạn phản ứng chậm
      if (b.dung <= 0) b.dung = random() < 0.5 ? rand(0.9, 1.7) : rand(0.12, 0.5); if (B.t > b.dung) { b.toc = 0; return; }
    } else b.dung = 0;
    const c = V.san.cho[b.dich]; if (!c) { b.dich = chonCho(V, b, 40); return; }
    diToi(V, b, c.x, c.z, TOC_BE * (0.9 + (b.i % 4) * 0.04), dt);
    b.o = hypot(c.x - b.x, c.z - b.z) < c.r * 0.8 ? c.i : -1;
    if (hypot(c.x - b.x, c.z - b.z) < 0.3 + (dongNguoi(V, c, b) ? 0.25 : 0)) { b.vai = 'nap'; b.toc = 0; b.gan = false; b.doi = rand(9, 20); bao({ t: 'nap', be: b }); }
    return;
  }
  b.toc = 0; if (V.kieu === 2) { khuc(V, b, dt, bao); return; }
  const d = hypot(B.x - b.x, B.z - b.z), toiGan = B.pha === 'di' && B.toc > 0.4 && d < 4.4 && abs(goc(atan2(b.x - B.x, b.z - B.z) - B.huong)) < 0.5;
  if (toiGan && !b.gan) { b.gan = true; if (random() < lanh) { const c = chonCho(V, b, 13, true); if (c >= 0) { b.dich = c; b.vai = 'chay'; b.tre = rand(0, 0.3); bao({ t: 'chay', be: b }); } } }
  if (d > 6) b.gan = false;
  if ((b.doi -= dt) < 0) { // lâu lâu đổi chỗ, nhất là lúc cô Bống úp mặt đếm lại
    b.doi = rand(8, 18); const lucTot = V.kieu === 0 ? B.pha === 'demlai' && B.t < 3.4 : d > 8 && !trongMat(V, b.x, b.z);
    if (lucTot && random() < 0.3 + lanh * 0.5) { const c = chonCho(V, b, V.kieu === 0 ? 9 : 11, true); if (c >= 0) { b.dich = c; b.vai = 'chay'; b.tre = V.kieu === 0 ? rand(0.2, 3.8) : 0; } } else if (!lucTot) b.doi = 0.4;
  }
  khuc(V, b, dt, bao);
}
function khuc(V: Van, b: Be, dt: number, bao: (e: Ev) => void) { if (V.kieu !== 0 && V.bong.pha !== 'dem' && (b.cuoi -= dt) < 0) { b.cuoi = V.m.khuc * rand(0.8, 1.5) * max(1, conLai(V) * 0.55); bao({ t: 'cuoi', be: b }); } }

/** Hướng có nhiều bạn đang ở ngoài trống nhất, nhìn từ chỗ cô Bống. */
function dongNhat(V: Van) {
  const B = V.bong, ho = V.be.filter((b) => conTron(b) && b.o < 0 && hypot(b.x - B.x, b.z - B.z) < TAM_QUET && V.san.thong(B.x, B.z, b.x, b.z)).map((b) => atan2(b.x - B.x, b.z - B.z));
  let h = B.huong, n0 = 0; for (const a of ho) { const n = ho.filter((x) => abs(goc(x - a)) < 0.6).length; if (n > n0) { n0 = n; h = a; } } return h;
}

/** Máy lo cho cô Bống: đi từng chỗ, soi, lâu lâu úp mặt đếm lại rồi quay phắt đầu. */
function bongMay(V: Van, dt: number, bao: (e: Ev) => void) {
  const B = V.bong, m = V.m, cho = V.san.cho, nhin = (a: number, k: number) => { B.dau += goc(a - B.dau) * min(1, dt * k); };
  B.nghe = max(0, B.nghe - dt);
  if (B.pha === 'demlai') { B.toc = 0; nhin(B.huong + PI, 9); if (B.t >= DEM_LAI) { B.pha = 'quet'; B.t = 0; B.ngheG = dongNhat(V); bao({ t: 'quet' }); } return; }
  if (B.pha === 'quet') { // quay phắt về phía đông bạn đang chạy nhất, nhìn chằm chằm rồi đảo mắt một vòng
    B.toc = 0; B.dau = B.t < 0.25 ? goc(B.dau + goc(B.ngheG - B.dau) * min(1, dt * 22)) : goc(B.ngheG + (max(0, B.t - 0.9) / (QUET - 0.9)) * PI * 2);
    if (B.t >= QUET) { B.pha = 'di'; B.t = 0; B.sau = m.lai; B.nghe = 0; }
    return;
  }
  if (B.pha === 'soi') {
    B.toc = 0; const c = cho[B.dich]; nhin(atan2(c.x - B.x, c.z - B.z), 8);
    if (B.t >= m.soi) { c.soi = V.t; const ai = V.be.filter((b) => b.o === c.i && conTron(b)); if (ai.length) ai.forEach((b) => thay(V, b, bao)); else bao({ t: 'trong', cho: c }); B.pha = 'di'; B.t = 0; B.dich = -1; }
    return;
  }
  if ((B.sau -= dt) <= 0 && V.T - V.t > 8) { B.pha = 'demlai'; B.t = 0; bao({ t: 'demlai' }); return; }
  const toi = V.be[0]; // nghe tiếng chân chạy ở gần thì ngoái lại
  if (toi.toc > TOC_TOI * 0.7 && B.nghe <= 0 && hypot(toi.x - B.x, toi.z - B.z) < 4.6 && random() < dt * (0.5 + V.muc * 0.45)) { B.nghe = 0.9; B.ngheG = atan2(toi.x - B.x, toi.z - B.z); }
  if (B.dich < 0) {
    const co = cho.filter((c) => V.t - c.soi > 9 && V.be.some((b) => b.vai === 'nap' && b.o === c.i)), uu = 1 - (1 - m.uu) * min(1, (4 / V.be.length) ** 1.4), la = cho.filter((c) => V.t - c.soi > 28);
    const ds = co.length && random() < V.mui ? co : la.length ? la : cho; let gan = XA * 2;
    for (const c of ds) { const d = V.san.dai(B.x, B.z, c.x, c.z) * rand(0.55, 1.5) * (toi.o === c.i ? uu : 1); if (d < gan) { gan = d; B.dich = c.i; } }
  }
  const c = cho[B.dich]; diToi(V, B, c.x, c.z, m.di, dt, 0.38);
  if (B.nghe > 0) nhin(B.ngheG, 7); else nhin(B.huong + sin(V.t * 1.7) * 0.75, 5);
  if (hypot(c.x - B.x, c.z - B.z) < c.r + 0.55) { B.pha = 'soi'; B.t = 0; }
}

/** Người chơi điều khiển cô Bống: đứng sát chỗ nấp một chút là soi được. */
function bongToi(V: Van, dt: number, lai: { x: number; z: number }, bao: (e: Ev) => void) {
  const B = V.bong, l = min(1, hypot(lai.x, lai.z)); B.toc = l < 0.12 ? 0 : TOC_BONG * (l < 0.6 ? 0.55 : 1);
  if (B.toc) { B.huong += goc(atan2(lai.x, lai.z) - B.huong) * min(1, dt * 14); B.x += sin(B.huong) * B.toc * dt; B.z += cos(B.huong) * B.toc * dt; V.san.day(B, 0.38); }
  B.dau += goc(B.huong - B.dau) * min(1, dt * 12); B.pha = 'di';
  let gan = -1, d0 = XA; for (const c of V.san.cho) { const d = hypot(c.x - B.x, c.z - B.z) - c.r; if (d < 0.75 && d < d0 && V.t - c.soi > 2.5) { d0 = d; gan = c.i; } }
  if (gan !== V.dangSoi) { V.dangSoi = gan; V.cuaSoi = 0; }
  if (gan >= 0 && (V.cuaSoi += dt) >= 0.42) { const c = V.san.cho[gan]; c.soi = V.t; V.dangSoi = -1; V.cuaSoi = 0; const ai = V.be.filter((b) => conTron(b) && b.o === c.i); if (ai.length) ai.forEach((b) => thay(V, b, bao)); else bao({ t: 'trong', cho: c }); }
}
