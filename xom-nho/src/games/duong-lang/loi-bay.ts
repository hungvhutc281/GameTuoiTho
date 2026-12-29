// Lời thoại của game 9x, 2k: thẻ nhỏ có ảnh mặt người nói, bắn từ mép phải vào hàng trên cùng rồi vụt sang trái.
// Không vẽ chữ trên đầu nhân vật hay giữa đường, để đang chạy vẫn thấy phía trước. Mỗi lúc chỉ một thẻ: thẻ sau tới thì đẩy thẻ trước đi.
import { reoTheo, thoai, type VaiNoi } from '../../am/thoai.ts';
import { INK, type Ctx } from '../../art/figures.ts';
import type { Stage } from '../../engine/shell.ts';
import type { KhungDuong } from './khung-duong.ts';
import { Cho, Nguoi } from './nguoi3d.ts';
import { chuVua, matCho, matNguoiLon } from './ve-tren.ts';

const { min, max, PI } = Math, TAU = PI * 2;

/** Nhân vật cất tiếng nói câu trên thẻ, trả về số giây. Tiếng tới từ phía người đó đứng; mỗi đứa trẻ cao thấp khác nhau một chút cho dễ nhận. */
export function catTieng(ai: Nguoi | Cho, chu: string): number {
  if (ai instanceof Cho) return 0; const d = ai.d, vai: VaiNoi = d.giong ? d.giong[0] : d.lon ? (d.nu ? (d.gia ? 'ba' : 'me') : d.gia ? 'ong' : 'chu') : d.nu ? 'gai' : 'trai';
  return thoai(chu, vai, { ben: ai.root.position.x * 0.09, cao: d.giong ? d.giong[1] : d.lon ? 0 : (([...d.ao].reduce((a, k) => a + k.charCodeAt(0), 0) % 5) - 2) * 0.45 });
}

interface The { ai: Nguoi | Cho | null; chu: string; dai: number; tin: boolean; gap: boolean; nen: string; vien: string; /** Đã hiện, đã chờ và đã rời đi được mấy giây. */ t: number; doi: number; ra: number; x: number; hinh: { W: number; dong: string[]; co: number; w: number; h: number } | null }
/** Màu chữ bay cũ đổi ra màu nền thẻ: xanh là được, đỏ là hỏng, vàng là để ý. */
const NEN: Record<string, string> = { '#b9f07c': '#dcf5b8', '#ffb0a0': '#ffd3c7', '#e2b57a': '#f4dcb4', '#ffd23f': '#ffe08a' };
const VAO = 0.24, RA = 0.2;

export class LoiBay {
  /** Mép phải bị cột nút che mấy điểm ảnh: thẻ dừng lệch sang trái chừng ấy. */ lePhai = 0;
  private nay: The | null = null; private di: The[] = []; private cho: The[] = []; private y = -1; private ho = { W: 0, H: 0, x0: 0, x1: 0, n: 0 };
  /** Người chơi, để lấy mặt cho thẻ báo tin. `duoi` cho biết ai là kẻ đang đuổi. */
  private me: Nguoi | null; private duoi: (ai: Nguoi | Cho) => boolean;
  constructor(me: Nguoi | null = null, duoi: (ai: Nguoi | Cho) => boolean = (ai) => ai instanceof Cho || !!ai.d.lon) { this.me = me; this.duoi = duoi; }
  noi(ai: Nguoi | Cho, chu: string, dai = 1.6) {
    dai = max(dai, catTieng(ai, chu) + 0.1); const xau = this.duoi(ai); this.cho = this.cho.filter((x) => x.tin); this.them(ai, chu, dai, false, xau ? '#ffe0d5' : '#fffdf6', xau ? '#c8321f' : '#2f8f86');
    if (!(ai instanceof Cho)) ai.that?.doc(chu, dai * 0.86);
  }
  /** Tin của ván chơi: va phải gì, rơi mất gì, được thêm gì. `gap` là chỉ đường, phải hiện ngay và chữ to hơn. */
  tin(chu: string, mau = '#ffd23f', dai = 1.1, gap = false) { reoTheo(chu); if (this.nay?.tin && this.nay.chu === chu) { this.nay.t = min(this.nay.t, 0.4); return; } this.cho = this.cho.filter((x) => !x.tin); this.them(this.me, chu, max(0.95, dai), true, NEN[mau] ?? '#fffdf6', '#e0a21a', gap); if (gap && this.nay) { this.nay.ra = 0; this.di.push(this.nay); this.nay = null; } }
  private them(ai: The['ai'], chu: string, dai: number, tin: boolean, nen: string, vien: string, gap = false) { this.cho[gap ? 'unshift' : 'push']({ ai, chu, dai, tin, gap, nen, vien, t: 0, doi: 0, ra: -1, x: 0, hinh: null }); }
  xoa() { this.nay = null; this.di = []; this.cho = []; }

  /** Máy nằm ngang thì hàng trên cùng còn trống ở giữa, từ sau các nút bên trái tới nút dừng bên phải. */
  private khoang(s: Stage) {
    const o = this.ho; if (o.W === s.w && o.H === s.h && o.x1 && ++o.n % 45) return o; /* ô điểm dài ra ngắn lại thì chỗ trống cũng đổi, nên lâu lâu đo lại */ o.W = s.w; o.H = s.h; o.x0 = 0; o.x1 = s.w; const hud = s.khung.closest('.stage')?.querySelector('.hud'); if (!hud || s.h >= 480) return o;
    const g = s.khung.getBoundingClientRect(), ds = [...hud.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => [r.left - g.left, r.right - g.left]).sort((a, b) => a[0] - b[0]); let r = 0, a = 0, b = 0;
    for (const [p, q] of [...ds, [s.w, s.w]]) { if (p - r > b - a) { a = r; b = p; } r = max(r, q); } o.x0 = a; o.x1 = b; return o;
  }
  /** Xuống dòng một lần cho mỗi thẻ: nhiều nhất hai dòng, dài nữa thì chữ nhỏ lại. */
  private xep(c: Ctx, x: The, rong: number, thap: boolean) {
    if (x.hinh?.W === rong) return x.hinh; const cho_ = rong - 66; let co = x.gap ? 18 : 15, dong: string[] = [];
    for (; ; co -= 0.5) { c.font = `700 ${co}px "Be Vietnam Pro", sans-serif`; const W = c.measureText(x.chu).width; if (W <= cho_) { dong = [x.chu]; break; } const tu = x.chu.split(' '); let tot = 1e9; for (let i = 1; i < tu.length; i++) { const a = tu.slice(0, i).join(' '), b = tu.slice(i).join(' '), m = max(c.measureText(a).width, c.measureText(b).width); if (m < tot) { tot = m; dong = [a, b]; } } if (tot <= cho_ || co <= 11) break; } // chia hai dòng cho đều
    return (x.hinh = { W: rong, dong, co, w: min(rong, max(...dong.map((d) => c.measureText(d).width)) + 66), h: dong.length > 1 ? (thap ? 42 : 46) : 38 });
  }
  /** `y` là mép trên của hàng thẻ. `an`: thời gian vẫn trôi nhưng không vẽ, lúc đang nhòm qua ống nhòm. */
  ve(c: Ctx, K: KhungDuong, s: Stage, dt: number, y: number, an = false) {
    const thap = s.h < 480, k = this.khoang(s), nhac = s.dayNhac, tren = thap && k.x1 - k.x0 > 210, x0 = tren ? k.x0 : 0, x1 = tren ? k.x1 : s.w - this.lePhai, rong = min(x1 - x0 - 20, 350); y = tren ? 10 : nhac && nhac < s.h / 2 ? max(y, nhac + 8) : y; this.y = this.y < 0 || !this.nay ? y : this.y + (y - this.y) * min(1, dt * 12);
    for (const x of this.cho) x.doi += dt; this.cho = this.cho.filter((x) => x.doi < 2.4); const n = this.nay;
    if (n) { n.t += dt; if (n.t >= n.dai || (this.cho.length && n.t > (n.gap ? n.dai * 0.8 : n.tin ? 0.75 : 0.95))) { n.ra = 0; this.di.push(n); this.nay = null; } }
    if (!this.nay && this.cho.length) { this.nay = this.cho.shift()!; this.nay.t = dt; } for (const x of this.di) x.ra += dt; this.di = this.di.filter((x) => x.ra < RA); if (an) return;
    for (const x of this.nay ? [...this.di, this.nay] : this.di) {
      const h = this.xep(c, x, rong, thap), giua = (x0 + x1 - h.w) / 2; if (x.ra < 0) { const e = min(1, x.t / VAO), q = 1 - (1 - e) ** 3; x.x = s.w + 12 + (giua - s.w - 12) * (q + Math.sin(e * PI) * 0.035) - x.t * 7; } const e = max(0, x.ra) / RA, px = x.x - (x.x + h.w + 30) * e * e; this.the(c, K, x, px, this.y, h);
    }
  }
  private the(c: Ctx, K: KhungDuong, x: The, px: number, y: number, h: NonNullable<The['hinh']>) {
    const r = 23, cy = y + h.h / 2, cx = px + r; c.fillStyle = x.nen; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(px + 10, y, h.w - 10, h.h, 14); c.fill(); c.stroke();
    h.dong.forEach((d, i) => chuVua(c, d, px + 54, cy + (i - (h.dong.length - 1) / 2) * (h.co + 3.5) + 0.5, h.co, INK, 'left'));
    const anh = x.ai && K.chanDung(x.ai); c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = '#bfe3dd'; c.fill(); c.clip(); if (anh) c.drawImage(anh, cx - r, cy - r, r * 2, r * 2); else if (x.ai instanceof Cho) matCho(c, cx, cy + 3, 17); else if (x.ai) matNguoiLon(c, cx, cy + 2, 19, x.ai.d.gia ? '#d9d4ca' : '#2b211c', x.ai.d.da); c.restore();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.lineWidth = 2.6; c.strokeStyle = x.vien; c.stroke();
  }
}
