// Câu hỏi toán, sinh ngẫu nhiên theo mức. Chỉ có số và chữ nên chạy thử được bằng Node.
import { mix, shuffle, type Question, type Rule } from '../engine/quiz.ts';

export const int = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const one = <T,>(a: readonly T[]) => a[int(0, a.length - 1)];
/** Đáp án nhiễu: những chỗ trẻ hay nhầm trước, rồi mới tới số gần đúng. */
export const near = (n: number, slips: number[] = [], min = 0) => {
  const base = n >= 30 ? [10, -10, 1, -1, 2, -2, 20, 5, -5] : [1, -1, 2, -2, 3, -3, 4, 5];
  return [...shuffle(slips.filter((x) => Number.isInteger(x) && x >= min && x !== n)).slice(0, 2), ...shuffle(base.slice(0, 4)).map((d) => n + d).filter((x) => x >= min), ...base.map((d) => n + d).filter((x) => x >= min)];
};
export const num = (ask: string, n: number, why: string, pic?: unknown, slips: number[] = [], unit = '', min = 0) =>
  mix(ask, `${n}${unit}`, near(n, slips, min).map((x) => `${x}${unit}`), why, pic);

export type Beast = 'vit' | 'ga' | 'trau' | 'cho';
export interface GauPic { dots?: [number, number, '+' | '−'] }
export interface DanPic { herd: [Beast, number][] }
export interface Good { ten: string; gia: number; sl: number }
export interface ChoPic { goods: Good[]; pay?: number }
export interface CauPic { nums: (number | null)[] }
export interface BanhPic { cakes?: number; kids?: number; part?: [number, number] }
export interface GioPic { h: number; m: number }

export interface Topic {
  id: string; lead: string;
  rules: [Rule, Rule, Rule, Rule];
  titles: [string, string, string, string, string];
  one(level: number): Question;
}
/** Luật chung; mỗi chủ đề chỉ khác số giây vì có bài cần nghĩ lâu hơn. */
export const rules = (tb: number, hk: number, sk: number): Topic['rules'] => [
  { count: 6, seconds: 0, slips: 2 }, { count: 8, seconds: tb, slips: 2 }, { count: 10, seconds: hk, slips: 2 }, { count: 10, seconds: sk, slips: 1 },
];

const KEO: Topic = {
  id: 'keo-gau', lead: 'Tui kéo gàu giếng làng được', rules: rules(18, 13, 9),
  titles: ['Gàu còn tuột tay', 'Múc được lưng chum', 'Chum đã đầy', 'Tay kéo cừ nhất xóm', 'Thần tính giếng làng'],
  one(l) {
    const plus = Math.random() < 0.5;
    if (l === 0) {
      if (plus) { const a = int(1, 6), b = int(1, 10 - a); return num(`Sáng kéo ${a} gàu nước, chiều kéo ${b} gàu. Cả ngày mấy gàu?`, a + b, `${a} + ${b} = ${a + b}`, { dots: [a, b, '+'] }, [Math.abs(a - b)], '', 1); }
      const a = int(4, 10), b = int(1, a - 1); return num(`Trong chum có ${a} gáo nước, tưới rau hết ${b} gáo. Còn mấy gáo?`, a - b, `${a} − ${b} = ${a - b}`, { dots: [a, b, '−'] }, [a + b], '', 0);
    }
    if (l === 1) {
      if (plus) { const a = int(6, 38), b = int(4, 12); return num(`${a} + ${b} = ?`, a + b, `${a} + ${b} = ${a + b}`, {}, [a + b - 10, a + b + 10]); }
      const a = int(12, 50), b = int(3, 11); return num(`${a} − ${b} = ?`, a - b, `${a} − ${b} = ${a - b}`, {}, [a - b + 10, a + b]);
    }
    if (l === 2) {
      const a = int(16, 68), b = int(15, 98 - a > 15 ? 98 - a : 16), s = a + b, k = int(0, 2);
      if (k === 0) return num(`${a} + ${b} = ?`, s, `${a} + ${b} = ${s}`, {}, [s - 10, s + 10]);
      if (k === 1) return num(`${s} − ${b} = ?`, a, `${s} − ${b} = ${a}`, {}, [a + 10, a - 10]);
      return num(`Số nào cộng ${b} thì bằng ${s}?`, a, `${s} − ${b} = ${a}`, {}, [s + b, a + 10]);
    }
    const k = int(0, 2);
    if (k === 0) { const a = int(135, 680), b = int(115, 298), s = a + b; return num(`${a} + ${b} = ?`, s, `${a} + ${b} = ${s}`, {}, [s - 10, s + 100, s - 100]); }
    if (k === 1) { const a = int(120, 480), b = int(86, 290), s = a + b; return num(`${s} − ${b} = ?`, a, `${s} − ${b} = ${a}`, {}, [a + 10, a - 100, a + 100]); }
    const a = int(24, 88), b = int(24, 88), d = int(12, Math.min(60, a + b - 10)), s = a + b - d; return num(`${a} + ${b} − ${d} = ?`, s, `${a} + ${b} = ${a + b}, rồi trừ ${d} còn ${s}`, {}, [a + b + d, s + 10, s - 10]);
  },
};

export const TEN: Record<Beast, string> = { vit: 'vịt', ga: 'gà', trau: 'trâu', cho: 'chó' };
const DAN: Topic = {
  id: 'dem-dan', lead: 'Tui đếm đàn trên đồng đúng', rules: rules(20, 17, 16),
  titles: ['Đàn chạy lung tung', 'Biết đếm vịt rồi', 'Mục đồng nhanh mắt', 'Đếm chân không sót', 'Vừa gà vừa chó, đếm cái ra ngay'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.6) { const n = int(3, 10), k = one(['vit', 'ga'] as const); return num(`Trên đồng có mấy con ${TEN[k]}?`, n, `Đếm lại nhé: có ${n} con ${TEN[k]}.`, { herd: [[k, n]] }, [], '', 1); }
      const a = int(2, 5), b = int(1, 4); return num('Cả vịt và gà có mấy con?', a + b, `${a} vịt và ${b} gà là ${a + b} con.`, { herd: [['vit', a], ['ga', b]] }, [a, b], '', 1);
    }
    if (l === 1) {
      const k = int(0, 2), a = int(4, 8), b = int(1, a - 1);
      if (k === 0) return num('Vịt nhiều hơn gà mấy con?', a - b, `${a} vịt, ${b} gà, hơn nhau ${a - b} con.`, { herd: [['vit', a], ['ga', b]] }, [a + b, a], '', 0);
      if (k === 1) { const n = int(3, 9); return num(`Đàn gà này có tất cả mấy cái chân?`, n * 2, `${n} con, mỗi con 2 chân: ${n} × 2 = ${n * 2}.`, { herd: [['ga', n]] }, [n, n * 4]); }
      const n = int(2, 5); return num('Đàn trâu này có tất cả mấy cái chân?', n * 4, `${n} con, mỗi con 4 chân: ${n} × 4 = ${n * 4}.`, { herd: [['trau', n]] }, [n * 2, n]);
    }
    if (l === 2) {
      const a = int(2, 6), b = int(1, 4), big = one(['trau', 'cho'] as const), legs = a * 2 + b * 4, k = int(0, 2);
      if (k === 0) return num(`Đếm chân cả gà và ${TEN[big]}. Có mấy cái chân?`, legs, `${a} × 2 + ${b} × 4 = ${legs}.`, { herd: [['ga', a], [big, b]] }, [(a + b) * 2, (a + b) * 4, a + b]);
      if (k === 1) { const n = int(6, 15); return num(`Đếm được ${n * 2} cái chân vịt. Đàn vịt có mấy con?`, n, `${n * 2} chia 2 bằng ${n}.`, { herd: [['vit', 5]] }, [n * 2, n / 2]); }
      const n = int(4, 9); return num(`Đếm được ${n * 4} cái chân trâu. Đàn trâu có mấy con?`, n, `${n * 4} chia 4 bằng ${n}.`, { herd: [['trau', 3]] }, [n * 2, n * 4]);
    }
    if (Math.random() < 0.1) return num('Vừa gà vừa chó, ba mươi sáu con, một trăm chân chẵn. Có mấy con chó?', 14, 'Nếu cả 36 con là gà thì có 72 chân. Thừa 28 chân, mỗi chó hơn gà 2 chân, nên có 14 chó.', { herd: [['ga', 3], ['cho', 3]] }, [22, 18]);
    const n = int(5, 13), dogs = int(2, n - 2), legs = n * 2 + dogs * 2, askDogs = Math.random() < 0.6, r = askDogs ? dogs : n - dogs;
    return num(`Vừa gà vừa chó có ${n} con, đếm đủ ${legs} chân. Có mấy con ${askDogs ? 'chó' : 'gà'}?`, r, `Nếu cả ${n} con là gà thì có ${n * 2} chân. Thừa ${dogs * 2} chân, nên có ${dogs} chó và ${n - dogs} gà.`, { herd: [['ga', 3], ['cho', 2]] }, [n - r, r + 1, r - 1], '', 1);
  },
};

const HANG: [string, number][] = [['Bó rau', 5], ['Trứng gà', 4], ['Bắp ngô', 6], ['Bánh giò', 12], ['Cây mía', 10], ['Tò he', 15], ['Nải chuối', 18], ['Bánh đa', 7], ['Quả bưởi', 25], ['Cái nón', 45], ['Con cá', 38], ['Quạt nan', 20]];
const dong = (n: number) => `${n}.000đ`;
const money = (ask: string, n: number, why: string, pic: ChoPic, slips: number[] = []) => mix(ask, dong(n), near(n, slips, 1).map(dong), why, pic);
const goods = (max: number, k: number) => shuffle(HANG.filter(([, p]) => p <= max)).slice(0, k).map(([ten, gia]) => ({ ten, gia, sl: 1 }));
const CHO: Topic = {
  id: 'di-cho', lead: 'Tui đi chợ tính đúng', rules: rules(22, 18, 15),
  titles: ['Bà hàng phải tính lại', 'Mua rau không nhầm', 'Đi chợ giúp mẹ', 'Tính tiền thoăn thoắt', 'Trạng tính chợ quê'],
  one(l) {
    if (l === 0) { const [a, b] = goods(10, 2), s = a.gia + b.gia; return money(`Mua ${a.ten.toLowerCase()} và ${b.ten.toLowerCase()} hết bao nhiêu tiền?`, s, `${a.gia} + ${b.gia} = ${s}, là ${dong(s)}.`, { goods: [a, b] }, [Math.abs(a.gia - b.gia), a.gia]); }
    if (l === 1) {
      const [a, b] = goods(18, 2);
      if (Math.random() < 0.5) { const pay = a.gia < 10 ? 10 : 20, r = pay - a.gia; if (r > 0) return money(`Mua ${a.ten.toLowerCase()}, đưa ${dong(pay)}. Được thối lại bao nhiêu?`, r, `${pay} − ${a.gia} = ${r}, là ${dong(r)}.`, { goods: [a], pay }, [pay + a.gia, a.gia]); }
      const s = a.gia + b.gia, r = 50 - s; return money(`Mua cả hai món, đưa ${dong(50)}. Được thối lại bao nhiêu?`, r, `${a.gia} + ${b.gia} = ${s}. 50 − ${s} = ${r}, là ${dong(r)}.`, { goods: [a, b], pay: 50 }, [s, r + 10]);
    }
    if (l === 2) {
      const [a, b] = goods(15, 2); a.sl = int(3, 6); const s = a.gia * a.sl + b.gia;
      return money(`Mua ${a.sl} ${a.ten.toLowerCase()} và 1 ${b.ten.toLowerCase()} hết bao nhiêu?`, s, `${a.sl} × ${a.gia} = ${a.sl * a.gia}, thêm ${b.gia} là ${s}, tức ${dong(s)}.`, { goods: [a, b] }, [a.gia + b.gia, a.gia * a.sl, s + a.gia]);
    }
    if (Math.random() < 0.4) { const n = int(3, 5), g = int(3, 9), m = int(6, 9), r = g * m; return money(`Mua ${n} bắp ngô hết ${dong(n * g)}. Mua ${m} bắp như thế hết bao nhiêu?`, r, `Một bắp ${n * g} : ${n} = ${g}, nên ${m} bắp là ${r}, tức ${dong(r)}.`, { goods: [{ ten: 'Bắp ngô', gia: g, sl: n }] }, [n * g + m, r - g, r + g]); }
    const [a, b] = goods(15, 2); a.sl = int(2, 5); b.sl = int(2, 4); const s = a.gia * a.sl + b.gia * b.sl, pay = s < 100 ? 100 : 200, r = pay - s;
    return money(`Mua ${a.sl} ${a.ten.toLowerCase()} và ${b.sl} ${b.ten.toLowerCase()}, đưa ${dong(pay)}. Thối lại bao nhiêu?`, r, `${a.sl} × ${a.gia} + ${b.sl} × ${b.gia} = ${s}. ${pay} − ${s} = ${r}, là ${dong(r)}.`, { goods: [a, b], pay }, [s, r + 10, r - 10]);
  },
};

const seq = (all: number[], miss: number, rule: string, slips: number[] = []) =>
  num('Tấm ván còn thiếu ghi số mấy?', all[miss], rule, { nums: all.map((n, i) => (i === miss ? null : n)) }, slips);
const CAU: Topic = {
  id: 'cau-tre', lead: 'Tui qua cầu tre được', rules: rules(18, 16, 13),
  titles: ['Cầu tre lắt lẻo', 'Qua được cầu ngắn', 'Đi cầu vững chân', 'Chạy băng qua cầu', 'Đi cầu khỉ như trạng'],
  one(l) {
    if (l === 0) {
      const top = Math.random() < 0.5 ? 10 : 20, s = shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, 4), big = Math.random() < 0.5, r = big ? Math.max(...s) : Math.min(...s);
      return mix(`Bước lên tấm ván có số ${big ? 'lớn' : 'bé'} nhất. Số nào?`, String(r), s.map(String), `Trong bốn số, ${r} là số ${big ? 'lớn' : 'bé'} nhất.`, { nums: s });
    }
    if (l === 1) { const d = one([1, 2, 2, 5, 10]), a = int(0, 9) * (d >= 5 ? d : 1) + (d < 5 ? int(1, 20) : 0), s = [0, 1, 2, 3, 4].map((i) => a + i * d); return seq(s, one([3, 4]), `Mỗi tấm thêm ${d}.`); }
    if (l === 2) { const d = one([3, 4, 6, 7, 8, 9]), up = Math.random() < 0.55, a = int(2, 30), s = [0, 1, 2, 3, 4].map((i) => a + (up ? i : 4 - i) * d); return seq(s, one([1, 2, 3, 4]), `Mỗi tấm ${up ? 'thêm' : 'bớt'} ${d}.`, [a + d * 2 + 1]); }
    const k = int(0, 3);
    if (k === 0) { const a = int(2, 6), s = [1, 2, 4, 8, 16].map((m) => a * m); return seq(s, one([2, 3, 4]), 'Số sau gấp đôi số trước.'); }
    if (k === 1) { const a = int(1, 7), s = [0, 1, 2, 3, 4].map((i) => (a + i) ** 2); return seq(s, one([2, 3, 4]), `Là ${a} × ${a}, ${a + 1} × ${a + 1}, ${a + 2} × ${a + 2}…`); }
    if (k === 2) { const s = [int(1, 6), int(3, 9)]; while (s.length < 5) s.push(s[s.length - 1] + s[s.length - 2]); return seq(s, one([3, 4]), 'Mỗi số bằng hai số đứng trước cộng lại.'); }
    const p = int(5, 12), q = int(2, 4), a = int(10, 40), s = [a, a + p, a + p - q, a + p * 2 - q, a + p * 2 - q * 2]; return seq(s, one([3, 4]), `Thêm ${p}, rồi bớt ${q}, cứ thế lặp lại.`);
  },
};

const BANH: Topic = {
  id: 'chia-banh', lead: 'Tui chia bánh Tết đúng', rules: rules(18, 13, 14),
  titles: ['Bánh chia chưa đều', 'Chia đều cho bạn', 'Thuộc bảng nhân nhỏ', 'Bảng cửu chương trong tay', 'Chia bánh không sai một góc'],
  one(l) {
    if (l === 0) { const k = int(2, 4), n = int(1, 4); return num(`${k * n} cái bánh chia đều cho ${k} bạn. Mỗi bạn mấy cái?`, n, `${k} bạn, mỗi bạn ${n} cái, vừa hết ${k * n} cái.`, { cakes: k * n, kids: k }, [k * n, k], '', 1); }
    if (l < 3) {
      const a = l === 1 ? int(2, 5) : int(6, 9), b = int(l === 1 ? 2 : 3, 9), s = a * b, k = int(0, 2);
      if (k === 0) return num(`${a} × ${b} = ?`, s, `${a} × ${b} = ${s}`, { kids: Math.min(a, 5) }, [s + a, s - a, s + b, a + b]);
      if (k === 1) return num(`${s} : ${a} = ?`, b, `${a} × ${b} = ${s}, nên ${s} : ${a} = ${b}`, { kids: Math.min(a, 5) }, [b + 1, b - 1, a], '', 1);
      return num(`Gói ${a} mâm, mỗi mâm ${b} cái bánh. Có tất cả mấy cái?`, s, `${a} × ${b} = ${s}`, { kids: Math.min(a, 5) }, [a + b, s - b, s + a]);
    }
    const k = int(0, 3);
    if (k === 0) { const d = int(3, 6), t = int(2, d - 1), u = int(3, 9), n = d * u; return num(`${t}/${d} của ${n} cái bánh là mấy cái?`, t * u, `${n} : ${d} = ${u}, rồi ${u} × ${t} = ${t * u}`, { part: [t, d] }, [u, n - t, t * u + u], '', 1); }
    if (k === 1) { const b = int(6, 9), q = int(4, 11), r = int(1, b - 1), n = b * q + r; return num(`${n} cái bánh xếp vào hộp ${b} cái. Còn dư mấy cái?`, r, `${b} × ${q} = ${b * q}, còn dư ${r}`, { cakes: Math.min(n, 12) }, [q, b - r], '', 0); }
    if (k === 2) {
      const d = int(2, 5), t = int(1, d - 1), m = int(2, 4), ok = `${t * m}/${d * m}`, val = t / d;
      const bad = [`${t + m}/${d + m}`, `${t * m + 1}/${d * m}`, `${t}/${d * m}`, `${t * m}/${d * m + 1}`, `${t * m}/${d}`].filter((x) => { const [p, q] = x.split('/').map(Number); return Math.abs(p / q - val) > 1e-9 && p < q; });
      const more = ['1/7', '5/9', '3/11', '7/10'].filter((x) => { const [p, q] = x.split('/').map(Number); return Math.abs(p / q - val) > 1e-9; });
      return mix(`Phần bánh nào bằng ${t}/${d} cái?`, ok, [...bad, ...more], `Nhân cả trên và dưới với ${m}: ${t}/${d} = ${ok}`, { part: [t, d] });
    }
    const a = int(12, 25), b = int(3, 8), s = a * b; return num(`${a} × ${b} = ?`, s, `${a} × ${b} = ${s}`, { kids: 5 }, [s + 10, s - 10, s + b, s - a]);
  },
};

export const gio = (h: number, m: number) => { const H = ((h + Math.floor(m / 60) - 1 + 120) % 12) + 1, M = ((m % 60) + 60) % 60; return M ? `${H} giờ ${M}` : `${H} giờ`; };
const GIO: Topic = {
  id: 'ga-gay', lead: 'Tui xem giờ gà gáy đúng', rules: rules(18, 14, 15),
  titles: ['Dậy trễ mất rồi', 'Biết xem giờ chẵn', 'Đúng giờ tới lớp', 'Xem từng phút', 'Đồng hồ sống của xóm'],
  one(l) {
    const h = int(1, 12);
    if (l === 0) return mix('Gà gáy. Đồng hồ chỉ mấy giờ?', gio(h, 0), shuffle([1, -1, 2, 3, -2, 6]).map((d) => gio(h + d, 0)), `Kim ngắn chỉ số ${h}, kim dài chỉ số 12: ${gio(h, 0)}.`, { h, m: 0 });
    if (l === 1) { const m = one([0, 15, 30, 30, 45]); return mix('Đồng hồ chỉ mấy giờ?', gio(h, m), [gio(h + 1, m), gio(h, (m + 30) % 60), gio(h + 11, m), gio(h, (m + 15) % 60), gio(h + 2, m)], m ? `Kim dài chỉ số ${m / 5} là ${m} phút, kim ngắn đã qua số ${h}: ${gio(h, m)}.` : `Kim ngắn chỉ số ${h}, kim dài chỉ số 12: ${gio(h, 0)}.`, { h, m }); }
    if (l === 2) { const m = int(1, 11) * 5, swap = Math.round(m / 5) || 12; return mix('Đồng hồ chỉ mấy giờ?', gio(h, m), [gio(swap, (h * 5) % 60), gio(h + 1, m), gio(h, (m + 5) % 60), gio(h, (m + 55) % 60), gio(h + 11, m)], `Kim dài chỉ số ${m / 5} là ${m} phút: ${gio(h, m)}.`, { h, m }); }
    const m = int(0, 11) * 5, d = one([25, 35, 40, 45, 50, 55, 70, 80, 95]), back = Math.random() < 0.4, t = back ? m - d : m + d, ask = back ? `Đã đi bộ ${d} phút mới tới lớp lúc này. Hồi nãy ra khỏi nhà lúc mấy giờ?` : `Bây giờ ra khỏi nhà, đi ${d} phút thì tới lớp. Tới lúc mấy giờ?`;
    return mix(ask, gio(h, t), [gio(h, t + 60), gio(h, t - 60), gio(h, t + 10), gio(h, t - 10), gio(h, back ? m + d : m - d)], `${gio(h, m)} ${back ? 'lùi lại' : 'thêm'} ${d} phút là ${gio(h, t)}.`, { h, m });
  },
};

export const TOPICS: Topic[] = [KEO, DAN, CHO, CAU, BANH, GIO];

/** Lấy đủ câu, không hỏi trùng trong một lượt. */
export function makeTopic(t: Topic, level: number, count: number): Question[] {
  const out: Question[] = [], seen = new Set<string>();
  for (let tries = 0; out.length < count && tries < 400; tries++) {
    const q = t.one(level), key = q.ask + JSON.stringify(q.pic) + q.options[q.right];
    if (!seen.has(key)) { seen.add(key); out.push(q); }
  }
  return out;
}
