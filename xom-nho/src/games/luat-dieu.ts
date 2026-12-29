// Luật bay của con diều, dùng chung cho trò Thả diều và cho con diều bé mang đi khắp làng. Chỉ có số, không vẽ, không kêu, nên chạy thử được ngoài trình duyệt.
//
// Nhả dây thì dây dài ra nhưng chùng xuống, diều trôi xa và tụt một chút. Phải chạy (nhất là chạy ra xa con diều) hoặc giật dây cho dây căng lại thì diều
// mới no gió mà vọt lên. Dây căng quá thì đứt, chùng quá thì diều mất gió, chao rồi rơi. Muốn diều đứng im ở độ cao nào thì giữ yên ở đó.

const { sin, cos, min, max, exp, sqrt, hypot, abs, sign, random, atan2 } = Math;
const kep = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), em = (dt: number, giay: number) => 1 - exp(-dt / giay);

/** Tay người chơi đang làm gì. */
export interface TayDieu {
  /** Đang nhả dây. */ nha: boolean;
  /** Chạy nhanh cỡ nào, 0 tới 1. */ chay: number;
  /** Chạy về đâu so với con diều: 1 là chạy ra xa, -1 là chạy về phía diều. */ xa: number;
  /** Phần chạy sang ngang, -1 tới 1: diều lái theo. */ ngang: number;
}
export interface MucDieu {
  /** Gió đều mạnh cỡ nào. */ gio: number;
  /** Cơn gió giật căng thêm bao nhiêu phần. */ giat: number;
  /** Dây chịu lực kém đi bao nhiêu: số càng lớn càng dễ căng. */ cang: number;
  /** Chùng hẳn được mấy giây thì diều mới rơi. */ chiu: number;
  /** Cò, mây giông dày và nhanh thêm bao nhiêu. */ kho: number;
}
export const MUC_DIEU: MucDieu[] = [
  { gio: 0.66, giat: 0.4, cang: 0.86, chiu: 3.4, kho: 0 },
  { gio: 0.6, giat: 0.55, cang: 0.94, chiu: 2.8, kho: 0.25 },
  { gio: 0.56, giat: 0.7, cang: 1.02, chiu: 2.3, kho: 0.55 },
  { gio: 0.52, giat: 0.85, cang: 1.1, chiu: 1.9, kho: 0.9 },
];

export type SuDieu = 'giogiat' | 'dut' | 'matgio' | 'chamdat' | 'cangday';
/** Muốn giữ diều đứng im thì diều phải lên quá chừng này mét. */
export const CAO_GIU = 12;

export class LuatDieu {
  readonly m: MucDieu;
  /** Dây đã nhả, mét. */ dai = 9;
  /** Dây chùng tới đâu: 0 căng như dây đàn, 1 võng xuống tận đất. */ chung = 0.2;
  /** Diều cao bao nhiêu mét, và đang lên xuống nhanh cỡ nào. */ cao = 6; vCao = 0;
  /** Lực căng của dây, tới 100 là đứt. */ cang = 12;
  /** Diều lệch ngang, tính bằng bề rộng khung trời. */ x = 0; vx = 0;
  /** Diều nhấp nhả quanh chỗ của nó theo tay giật: ngang và lên xuống. */ nx = 0; ny = 0; private vnx = 0; private vny = 0;
  /** Tay đang kéo dây lệch về đâu, mỗi chiều -1 tới 1; `ky` dương là ghì xuống. */ kx = 0; ky = 0;
  /** Đang giữ diều đứng im. */ yen = false;
  /** Gió thổi vào mặt diều, 0 tới chừng 1,6. */ luong = 0.6;
  /** Cơn gió giật còn mấy giây, thổi về bên nào. */ con = 0; huong = 1; private toi = 13;
  /** Chùng hẳn đã mấy giây. */ lau = 0;
  /** Đã đứt dây, đã rơi mất diều. */ dut = false;
  /** Vết giật đang chạy dọc sợi dây lên con diều: đã đi được mấy phần, mạnh cỡ nào, về phía nào. */ song = { u: 2, k: 0, x: 0, y: 0 };
  /** Lái được sang bên bao xa. */ rong = 0.43;
  private t = 0;
  constructor(m: MucDieu) { this.m = m; }

  /** Giật một cái: (x, y) là hướng tay giật trên màn hình, y dương là ghì xuống; `k` từ 0 tới 1 là mạnh hay nhẹ. */
  giat(x: number, y: number, k: number) {
    const d = hypot(x, y) || 1, nx = x / d, ny = y / d; k = kep(k, 0.2, 1);
    this.vnx += nx * 6.5 * k; this.vny -= ny * 6.5 * k; this.song = { u: 0, k, x: nx, y: -ny };
    if (this.dut || this.yen) return; // đang giữ yên thì diều chỉ nhún rồi về chỗ cũ
    this.chung = max(0, this.chung - 0.17 * k); this.vCao += (3.6 + 2.4 * abs(ny)) * k * (1 - 0.5 * this.chung); this.vx += nx * 0.62 * k; this.cang += 9 * k * (1 - this.chung) * this.m.cang;
  }
  /** Bật hay thôi giữ yên. Trả về có giữ được không. */
  giuYen(on: boolean) { if (on && (this.dut || this.cao < CAO_GIU)) return false; this.yen = on; return true; }
  /** Gió thổi ngay một cơn. */
  noiGio(huong = random() < 0.5 ? -1 : 1) { this.con = 2.4; this.huong = huong; this.toi = 9 + random() * 5; }
  /** Cho diều bay lại sau khi rơi xuống đất. */
  tungLai() { this.dai = max(9, min(this.dai, 12)); this.cao = 6; this.vCao = 3; this.chung = 0.15; this.cang = 15; this.lau = 0; this.yen = false; }

  buoc(dt: number, v: TayDieu, bao: (s: SuDieu) => void = () => {}) {
    const { m } = this; this.t += dt; this.song.u += dt * 2.6; this.nhun(dt);
    if (this.dut) return;
    // Gió: thổi đều, thỉnh thoảng giật một cơn. Chạy thì có thêm gió vào mặt diều, chạy ra xa con diều là được nhiều nhất
    if (this.con > 0) this.con = max(0, this.con - dt); else if (this.cao > 45 && !this.yen && (this.toi -= dt) <= 0) { this.noiGio(); bao('giogiat'); }
    const g = min(1, this.con * 2, (2.4 - this.con) * 4), cg = this.con > 0 ? g : 0, loi = 0.7 + 0.3 * v.xa, luong = m.gio * (1 + 0.1 * sin(this.t * 0.7) + 0.05 * sin(this.t * 1.9)) + v.chay * loi * 0.72 + cg * 0.4; this.luong += (luong - this.luong) * em(dt, 0.25);
    if (this.yen) { // đứng im: giữ nguyên dây, nguyên chỗ, chỉ khẽ đung đưa
      this.vCao *= exp(-dt / 0.12); this.cao += this.vCao * dt; this.vx *= exp(-dt / 0.12); this.x += this.vx * dt; this.chung += (0.1 - this.chung) * em(dt, 0.6); this.cang += (26 - this.cang) * em(dt, 0.5); this.lau = 0; return;
    }
    const nhanh = 6 + this.dai * 0.012; if (v.nha) this.dai += nhanh * dt;
    this.chung = kep(this.chung + ((v.nha ? 0.6 : 0) - 0.07 * this.luong - 0.62 * v.chay * loi - max(0, this.ky) * 0.25 - (v.nha ? 0 : 0.08 * this.chung)) * dt, 0, 1);
    // Thõng lâu quá thì mất hẳn gió: dây dài mấy cũng rơi, phải chạy hay giật cho căng lại mới cứu được.
    // Dây càng căng diều càng bám sát đầu gió mà đứng cao; dây chùng thì diều ngả ra xa rồi tụt
    const no = min(1, this.luong / 0.72), goc = (0.2 + 0.86 * no) * (1 - 0.8 * this.chung ** 1.4), dich = 1.3 + this.dai * (1 - 0.14 * this.chung) * sin(goc), len = (5.6 + this.dai * 0.012) * (0.55 + 0.45 * no) * (1 - 0.55 * this.chung) + v.chay * loi * 2.2, xuong = 1.6 + 4.2 * this.chung + (this.lau > m.chiu ? 9 + this.dai * 0.05 : 0);
    this.vCao += ((this.lau > m.chiu ? -xuong : kep((dich - this.cao) * 1.6, -xuong, len)) - this.vCao) * em(dt, 0.3); this.cao += this.vCao * dt; const het = 1.3 + this.dai * 0.985; if (this.cao > het) { this.cao = het; this.vCao = min(this.vCao, 0); }
    if (this.chung > 0.9 && !v.chay) { if (this.lau <= m.chiu && this.lau + dt > m.chiu) bao('matgio'); this.lau += dt; } else this.lau = max(0, this.lau - dt * (this.chung < 0.75 ? 6 : 1.5));
    if (this.cao < 2.6) { bao('chamdat'); return; }
    // Lực căng: gió, chạy và tay ghì cùng kéo; đang nhả dây thì đỡ căng
    const keo = (this.luong * 50 + v.chay * loi * 24 + cg * m.giat * 62 + max(0, this.ky) * 20 + min(12, this.cao * 0.03)) * m.cang * (1 - 0.92 * this.chung) - (v.nha ? 34 : 0), k0 = this.cang; this.cang = kep(this.cang + kep((keo - this.cang) * 2.4, -75, 40) * dt, 0, 100); if (k0 <= 74 && this.cang > 74) bao('cangday');
    if (this.cang >= 99) { this.dut = true; this.yen = false; bao('dut'); return; }
    // Sang ngang: diều theo người chạy, theo tay giật và theo cơn gió
    const day = v.ngang * 0.5 + this.kx * 0.3 + (this.con > 0 ? this.huong * 0.2 * g : 0); this.vx += (day - this.vx) * em(dt, abs(day) > 0.02 ? 0.14 : 0.3); const x = this.x + this.vx * dt; this.x = kep(x, -this.rong, this.rong); if (this.x !== x) this.vx *= 0.4;
  }
  /** Con diều nảy như buộc ở đầu cành trúc: tay kéo tới đâu nó ngả theo tới đó, buông ra thì bật lại mấy nhịp. */
  private nhun(dt: number) {
    const n = max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { this.vnx += ((this.kx * 0.9 - this.nx) * 62 - this.vnx * 5.2) * h; this.vny += ((-this.ky * 0.9 - this.ny) * 62 - this.vny * 5.2) * h; this.nx += this.vnx * h; this.ny += this.vny * h; }
    this.nx = kep(this.nx, -1.3, 1.3); this.ny = kep(this.ny, -1.3, 1.3);
  }
  /** Diều cách người bao xa theo mặt đất. */
  get xaDat() { const r = this.dai * (1 - 0.14 * this.chung); return sqrt(max(4, r * r - (this.cao - 1.3) ** 2)); }
}

/* ---- Những thứ gặp trên trời ---- */
export interface VatTroi { on: boolean; k: 'chim' | 'giong' | 'vong'; x: number; cao: number; vx: number; /** Đã bay qua được mấy giây, 0 là chưa. */ qua: number }
/** Một mét độ cao bằng bao nhiêu phần bề rộng khung trời. */
export const MET = 0.0349;
/** Diều to chừng này, tính cả phần nhường cho người chơi. */
const R = 0.07, TO: Record<VatTroi['k'], number> = { chim: 0.028, giong: 0.067, vong: 0.076 };
export class TroiDieu {
  /** Đang ngắm từ trên con diều thì cò với mây giông tránh ra, chỉ còn vòng gió êm. */ nghi = false; readonly ds: VatTroi[] = Array.from({ length: 24 }, () => ({ on: false, k: 'chim', x: 0, cao: 0, vx: 0, qua: 0 })); private toi = 40; /** Vừa bị đụng, còn được tha mấy giây. */ tha = 0;
  private L: LuatDieu; private kho: number; constructor(L: LuatDieu) { this.L = L; this.kho = L.m.kho; }
  /** `gap` báo mỗi khi diều chạm phải vật nào. */
  buoc(dt: number, gap: (v: VatTroi) => void) {
    const { L, kho, ds } = this; this.tha = max(0, this.tha - dt);
    while (this.toi < L.cao + 46) {
      const v = ds.find((q) => !q.on); if (!v) break; const r = random(), k = kep(this.toi / 500 + kho, 0, 1 + kho * 0.4); v.on = true; v.qua = 0; v.cao = this.toi; v.x = (random() - 0.5) * 1.64 * L.rong;
      v.k = r < 0.27 ? 'vong' : r < 0.51 + k * 0.12 && this.toi > 90 - kho * 60 ? 'giong' : 'chim'; v.vx = v.k === 'chim' ? (random() < 0.5 ? -1 : 1) * (0.115 + random() * (0.09 + k * 0.18)) : v.k === 'giong' ? (random() - 0.5) * 0.06 : 0;
      this.toi += (13 + random() * 6 - k * 5) * (0.43 / L.rong) ** 0.7;
    }
    for (const v of ds) {
      if (!v.on) continue; v.x += v.vx * dt; if (v.k === 'chim' && v.x * sign(v.vx) > L.rong + 0.1) v.vx *= -1; if (v.qua) v.qua += dt; if (v.qua > 0.9 || v.cao < L.cao - 26) { v.on = false; continue; }
      if (L.yen || L.dut || v.qua || (this.nghi && v.k !== 'vong')) continue; const d = hypot(v.x - L.x - L.nx * 0.05, (v.cao - L.cao) * MET * 1.15); if (d > R + TO[v.k]) continue;
      if (v.k === 'vong') { v.qua = 0.01; L.cang = max(0, L.cang - 35); L.chung = max(0, L.chung - 0.3); L.vCao += 5; gap(v); } else if (this.tha <= 0) { this.tha = 1.6; L.vCao = -7; L.chung = min(0.8, L.chung + 0.3); L.giat(sign(L.x - v.x) || 1, 0.4, 0.7); gap(v); }
    }
  }
}
/** Diều bay ở đâu trong cảnh 3D, tính từ chân người thả. Dây càng dài thì diều càng ra xa thật, nên nhìn càng bé lại: 9 mét dây diều to cả sải tay, 500 mét dây chỉ còn như con chim.
 * `dai` là đường chim bay từ người tới diều, `xa` và `len` là phần theo mặt đất và phần lên cao. `nhanh` lớn hơn 1 thì nhả ít dây đã thấy diều ra xa, dành cho phần đi dạo không tính mét.
 * `doc` là dốc của dây so với ngoài đời: đứng dưới đất thì ép thấp xuống cho cả người lẫn diều cùng lọt khung hình, nhìn từ trên diều thì để gần như thật. */
export const choDieu = (L: LuatDieu, nhanh = 1, doc = 0.45) => {
  const dai = 5 + 0.95 * (L.dai * (1 - 0.14 * L.chung) * nhanh) ** 0.65, g = atan2(max(0, L.cao - 1.6), L.xaDat) * doc; return { dai, xa: dai * cos(g), len: 1.1 + dai * sin(g) };
};
export { kep, em, cos as cosin };
