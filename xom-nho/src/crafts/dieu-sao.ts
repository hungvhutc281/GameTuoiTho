// Món Diều sáo Việt Nam, đứng đầu mục Làm đồ chơi. Bàn làm chính là xưởng diều của trò Thả diều, nên con diều làm ở đây
// cũng là con diều bay trong trò chơi và trong phần đi khắp làng. Tệp này còn giữ phần thử tài và cách làm thật ở nhà.
import { DUOI, MAU_SAN, SAO, TREN, cong, veDieuPhang, veGianSao, veKhung, type MauDieu } from '../art/dieu-ve.ts';
import { save } from '../store.ts';
import type { Toy } from './game.ts';

const { sin, min } = Math, S = 0.92, Y0 = 0.06;
/** Diều bé đã làm, chưa làm thì mượn mẫu có sẵn. */
const cuaBe = (): MauDieu => save.dieu?.[0] ?? MAU_SAN[0].d;
/** Nét cong dọc theo cánh, `v` từ viền trên 0 tới viền dưới 1. */
const doc = (v: number, tu = -0.9, den = 0.9): [number, number][] => Array.from({ length: 13 }, (_, i) => { const x = tu + ((den - tu) * i) / 12, u = Math.abs(x), a = cong(TREN, u); return [x * S, Y0 - (a + (cong(DUOI, u) - a) * v) * S]; });

export const DIEU_SAO: Toy = {
  id: 'dieu-sao', lead: 'Tớ làm diều sáo được',
  steps: [
    { say: 'Dựng sống diều bằng tre', kind: 'keo', from: [0.6, 0.95], to: [0, Y0] },
    { say: 'Uốn hai cánh cong', kind: 've', path: doc(0), tool: 'tay' },
    { say: 'Buộc lạt chỗ nan giao nhau', kind: 'quan', at: [0, Y0], r: 0.36, turns: 3 },
    { say: 'Phết hồ, phất vải lên khung', kind: 've', path: doc(0.5), tool: 'tay' },
    { say: 'Gắn dàn sáo lên lưng diều', kind: 'keo', from: [0.62, 0.9], to: [0, Y0 - 0.4] },
    { say: 'Thả diều: chạm khi gió lên', kind: 'canh', times: 2, hit: 'Vi vu!' },
  ],
  art(c, n, k, p, t) {
    const d = cuaBe(); c.save(); c.lineJoin = c.lineCap = 'round';
    if (n >= 5) { const bay = n > 5 ? 1 : k; c.translate(sin(t * 1.4) * 0.05 * bay, sin(t * 2.1) * 0.05 * bay); c.rotate(sin(t * 1.7) * 0.07 * bay); veDieuPhang(c, 0, Y0, S, 0, d); c.restore(); return; }
    if (n < 3) { if (n === 0) { const [x, y] = p ?? [0.6, 0.95]; c.strokeStyle = '#5c3d17'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x, y - 0.27); c.lineTo(x, y + 0.32); c.stroke(); c.strokeStyle = '#d8b06a'; c.lineWidth = 0.018; c.stroke(); } else { c.translate(0, Y0); veKhung(c, S, n === 1 ? 0.25 + k * 0.35 : 1); if (n === 2) for (let i = 0; i < 5; i++) if (k * 5 > i) { c.strokeStyle = '#c23a24'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.045, -0.03 + i * 0.015); c.lineTo(0.045, -0.045 + i * 0.015); c.stroke(); } } c.restore(); return; }
    c.save(); c.translate(0, Y0); veKhung(c, S, 1); c.restore(); const phu = n === 3 ? k : 1;
    if (phu > 0) { c.save(); c.beginPath(); c.rect(-1.2, -1.2, 0.3 + 1.9 * phu, 2.4); c.clip(); veDieuPhang(c, 0, Y0, S, 0, { ...d, so: 0 }); c.restore(); }
    if (n === 4) { const [x, y] = p ?? [0.62, 0.9], so = min(d.so, SAO.length); c.save(); c.translate(x, y + 0.4 * S); veGianSao(c, S, so, d.ong); c.restore(); }
    c.restore();
  },
  need: 'Tre già vót nhẵn (sống diều 60 cm, hai nan cánh 1 mét), lạt mềm, vải dù mỏng hoặc giấy dai, hồ dán, ba ống tre nhỏ làm sáo, dây dù chắc.',
  how: [
    'Nhờ người lớn vót nan tre thật nhẵn, hai cánh phải nặng bằng nhau.',
    'Uốn hai nan cánh thành hình con thoi dài, buộc lạt chỗ nan gặp nhau rồi buộc vào sống diều.',
    'Cắt vải rộng hơn khung 2 cm, phết hồ, gập mép dán cho thật căng.',
    'Vẽ hoa văn lên vải: hai cánh vẽ giống nhau thì diều vừa đẹp vừa cân.',
    'Khoét khe ở hai đầu ống tre làm sáo, xếp ống to ở dưới, ống nhỏ ở trên, buộc lên lưng diều.',
    'Buộc dây lèo vào hai điểm trên sống diều, thử thả tay xem diều có thăng bằng không.',
  ],
  safe: 'Dao vót tre và khoét sáo là việc của người lớn. Chỉ thả ở bãi trống, tránh xa dây điện, đường xe và sân bay, không thả khi có giông.',
  why: 'Gió lùa qua khe ở miệng ống làm không khí trong ống rung lên thành tiếng. Ống dài thì tiếng trầm, ống ngắn thì tiếng bổng, nên một dàn sáo nghe như cả bầy cùng hát.',
};
