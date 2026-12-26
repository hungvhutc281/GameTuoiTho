// Mười trò toán đầu của đợt thêm sau: đếm, cộng trừ, so sánh, dãy số, nhân, thứ tự. Mười trò còn lại ở de-moi-2.ts.
// Hai mức đầu có giọng đọc thu sẵn cho bé chưa biết chữ, nên câu hỏi ở đó giữ nguyên lời, con số nằm trong hình.
import { mix, shuffle, type Question } from '../engine/quiz.ts';
import type { TenVat } from '../am/vat.ts';
import { int, num, one, rules, type Topic } from './topics.ts';

/** Câu có vài đáp án cố định, giữ đúng thứ tự cho bé quen chỗ. */
export const chon = (ask: string, options: readonly string[], right: string, why: string, pic?: unknown): Question => ({ ask, options: [...options], right: options.indexOf(right), why, pic });
export const hoa = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type Con = 'gagay' | 'gamai' | 'vit' | 'lon' | 'meo' | 'cho' | 'de' | 'trau' | 'ech';
export const CON: Record<Con, [ten: string, keu: string]> = { gagay: ['gà trống', 'Ò ó o'], gamai: ['gà mái', 'Cục tác'], vit: ['vịt', 'Cạp cạp'], lon: ['lợn', 'Ụt ịt'], meo: ['mèo', 'Meo meo'], cho: ['chó', 'Gâu gâu'], de: ['dê', 'Be be'], trau: ['trâu', 'Ụm bò'], ech: ['ếch', 'Ộp ộp'] };
const MOI_CON = Object.keys(CON) as Con[], KEU_NGAN: Con[] = ['vit', 'meo', 'cho', 'ech', 'lon', 'gamai', 'de'];
/** `chuoi`: các tiếng kêu theo thứ tự. `do`: đang đố con gì, nên không cho thấy mặt. */
export interface NghePic { chuoi: Con[]; cach: number; do?: boolean }
export interface LonPic { tong?: number; an: number; an2?: number }
export interface MeoPic { ca?: number; so?: string }
export interface SePic { co: number; bay?: number; toi?: number; cay?: boolean }
export interface TrungPic { chuc?: number; le?: number; so?: string }
export interface DePic { a: string; b: string; dau?: boolean }
export interface EchPic { la: (number | null)[]; o: number; gieng?: boolean }
export interface OngPic { hoa: number; moi: number; kieu: 'ong' | 'canh' | 'to' }
export interface TauPic { toa: Mau[]; be?: number; soToa?: boolean }
export interface XePic { co?: number; len?: number; xuong?: number; so?: boolean }

const NGHE: Topic = {
  id: 'nghe-dem', lead: 'Tui nghe tiếng đoán số đúng', rules: rules(16, 13, 11),
  titles: ['Tai còn lơ đãng', 'Nghe ra cả chuồng', 'Tai thính như thỏ', 'Nghe một lần nhớ liền', 'Thần tai của xóm'],
  one(l) {
    if (l === 0) { const con = one(MOI_CON), n = int(1, con === 'gagay' || con === 'trau' ? 3 : 5); return num('Nghe kỹ nhé. Có mấy tiếng kêu?', n, `Con ${CON[con][0]} kêu ${n} tiếng.`, { chuoi: Array(n).fill(con), cach: 0.5 }, [], '', 1); }
    if (l === 1) {
      if (Math.random() < 0.5) { const [con, ...sai] = shuffle(MOI_CON); return mix('Con gì vừa kêu sau bụi tre?', hoa(CON[con][0]), sai.map((x) => hoa(CON[x][0])), `Đó là tiếng con ${CON[con][0]}.`, { chuoi: [con], cach: 0.4, do: true }); }
      const con = one(KEU_NGAN), n = int(3, 7); return num('Nghe kỹ nhé. Có mấy tiếng kêu?', n, `Con ${CON[con][0]} kêu ${n} tiếng.`, { chuoi: Array(n).fill(con), cach: 0.32 }, [], '', 1);
    }
    const [a, b, d] = shuffle(KEU_NGAN), na = int(2, l === 2 ? 5 : 4), nb = int(1, l === 2 ? 4 : 3), k = int(0, 2);
    if (l === 2) {
      const pic: NghePic = { chuoi: shuffle([...Array<Con>(na).fill(a), ...Array<Con>(nb).fill(b)]), cach: 0.26 };
      if (k === 0) return num(`Nghe cả hai con. Riêng ${CON[a][0]} kêu mấy tiếng?`, na, `${hoa(CON[a][0])} ${na} tiếng, ${CON[b][0]} ${nb} tiếng.`, pic, [nb, na + nb], '', 0);
      if (k === 1 && na !== nb) return num(`${hoa(CON[na > nb ? a : b][0])} kêu nhiều hơn ${CON[na > nb ? b : a][0]} mấy tiếng?`, Math.abs(na - nb), `${hoa(CON[a][0])} ${na} tiếng, ${CON[b][0]} ${nb} tiếng, hơn nhau ${Math.abs(na - nb)}.`, pic, [na + nb, na], '', 0);
      return num('Cả hai con kêu tất cả mấy tiếng?', na + nb, `${hoa(CON[a][0])} ${na}, ${CON[b][0]} ${nb}, cộng lại là ${na + nb}.`, pic, [na, nb], '', 1);
    }
    if (k === 0) { const x = int(2, 5), y = int(3, 7), s = na * x + nb * y; return num(`${hoa(CON[a][0])} kêu một tiếng được ${x} điểm, ${CON[b][0]} kêu một tiếng được ${y} điểm. Được mấy điểm?`, s, `${na} × ${x} + ${nb} × ${y} = ${s}.`, { chuoi: shuffle([...Array<Con>(na).fill(a), ...Array<Con>(nb).fill(b)]), cach: 0.24 }, [na * y + nb * x, na + nb]); }
    const nd = int(1, 3), pic: NghePic = { chuoi: shuffle([...Array<Con>(na).fill(a), ...Array<Con>(nb).fill(b), ...Array<Con>(nd).fill(d)]), cach: 0.22 };
    if (k === 1) return num(`Nghe ba con. ${hoa(CON[a][0])} và ${CON[b][0]} kêu tất cả mấy tiếng?`, na + nb, `${hoa(CON[a][0])} ${na}, ${CON[b][0]} ${nb}, còn ${nd} tiếng là của ${CON[d][0]}.`, pic, [na + nb + nd, na + nd], '', 1);
    return num(`Nghe ba con. Riêng ${CON[b][0]} kêu mấy tiếng?`, nb, `${hoa(CON[b][0])} kêu ${nb} tiếng, trong tất cả ${na + nb + nd} tiếng.`, pic, [na, nd], '', 0);
  },
};

const LON: Topic = {
  id: 'cho-lon', lead: 'Tui cho lợn ăn đủ phần', rules: rules(18, 15, 14),
  titles: ['Lợn còn kêu đói', 'Đếm đủ cả đàn', 'Máng nào cũng đầy', 'Chủ trại mát tay', 'Vua chăn nuôi của xóm'],
  one(l) {
    if (l === 0) { const tong = int(3, 9), an = int(1, tong - 1); return num('Biển ghi số lợn của cả đàn. Còn mấy con ở trong chuồng?', tong - an, `Cả đàn ${tong} con, ${an} con đang ăn, còn ${tong - an} con.`, { tong, an }, [tong + an, an], '', 0); }
    if (l === 1) {
      if (Math.random() < 0.5) { const tong = int(11, 18), an = int(3, 9); return num('Biển ghi số lợn của cả đàn. Còn mấy con ở trong chuồng?', tong - an, `Cả đàn ${tong} con, ${an} con đang ăn, còn ${tong - an} con.`, { tong, an }, [tong + an, an], '', 0); }
      const an = int(3, 6), an2 = int(3, 6); return num('Hai máng có tất cả mấy con lợn?', an + an2, `${an} cộng ${an2} bằng ${an + an2}.`, { an, an2 }, [an, an2], '', 1);
    }
    if (l === 2) {
      if (Math.random() < 0.5) { const t = one([50, 60, 80, 100, 100]), a = int(12, t - 11); return num(`Máng lợn cần đủ ${t} củ khoai, mới có ${a} củ. Thêm mấy củ nữa?`, t - a, `${t} − ${a} = ${t - a}.`, { an: 5 }, [t - a + 10, t - a - 10]); }
      const t = int(32, 90), a = int(11, t - 12); return num(`Hai chuồng có ${t} con lợn, chuồng bên trái ${a} con. Chuồng bên phải mấy con?`, t - a, `${t} − ${a} = ${t - a}.`, { an: 3, an2: 3 }, [t - a + 10, t + a]);
    }
    if (Math.random() < 0.5) { const a = int(12, 38), d = int(4, 15), c = int(11, 40), t = a + a + d + c; return num(`Ba chuồng có ${t} con lợn. Chuồng một ${a} con, chuồng hai hơn chuồng một ${d} con. Chuồng ba mấy con?`, c, `Chuồng hai ${a} + ${d} = ${a + d}. Chuồng ba ${t} − ${a} − ${a + d} = ${c}.`, { an: 4 }, [t - a - d, c + d, c + 10]); }
    const nho = int(14, 60), d = int(3, 20) * 2, S = nho * 2 + d; return num(`Hai chuồng có ${S} con lợn, chuồng to hơn chuồng nhỏ ${d} con. Chuồng to mấy con?`, nho + d, `(${S} + ${d}) : 2 = ${nho + d}.`, { an: 3, an2: 4 }, [nho, S / 2, S / 2 + d]);
  },
};

const LUAT_CHAN = 'Số chẵn có chữ số cuối là 0, 2, 4, 6, 8.', LUAT_LE = 'Số lẻ có chữ số cuối là 1, 3, 5, 7, 9.';
const MEO: Topic = {
  id: 'meo-ca', lead: 'Tui xếp cá cho mèo đúng đôi', rules: rules(14, 14, 13),
  titles: ['Mèo ăn mất cá rồi', 'Xếp cá đúng đôi', 'Chẵn lẻ rành mạch', 'Nhìn là biết chẵn lẻ', 'Quản kho cá của mèo'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.55) { const n = int(1, 6); return num('Mèo xếp cá thành từng đôi. Có mấy đôi cá?', n, `Hai con là một đôi. Có ${n} đôi.`, { ca: n * 2 }, [n * 2], '', 1); }
      const n = int(3, 11); return chon('Xếp cá thành từng đôi. Có con nào bị lẻ ra không?', ['Có, lẻ một con', 'Không, vừa đủ đôi'], n % 2 ? 'Có, lẻ một con' : 'Không, vừa đủ đôi', n % 2 ? `${n} là số lẻ, nên thừa một con.` : `${n} là số chẵn, nên vừa đủ đôi.`, { ca: n });
    }
    if (l === 1) {
      const chan = Math.random() < 0.5, r = int(1, 29) * 2 + (chan ? 0 : 1), sai = shuffle(Array.from({ length: 30 }, (_, i) => i * 2 + (chan ? 1 : 0))).slice(0, 3);
      return mix(chan ? 'Con cá nào mang số chẵn?' : 'Con cá nào mang số lẻ?', String(r), sai.map(String), chan ? LUAT_CHAN : LUAT_LE, { ca: 4 });
    }
    const k = int(0, 2);
    if (l === 2) {
      if (k === 0) { const a = int(6, 95), chan = Math.random() < 0.5, r = a + ((a % 2 === 0) === chan ? 2 : 1); return num(`Số ${chan ? 'chẵn' : 'lẻ'} đứng ngay sau số ${a} là số nào?`, r, chan ? LUAT_CHAN : LUAT_LE, { so: String(a) }, [a + 1, a + 2, a + 3]); }
      if (k === 1) { const a = int(3, 40), b = a + int(8, 19), le = Math.random() < 0.5; let n = 0; for (let i = a; i <= b; i++) if ((i % 2 === 1) === le) n++; return num(`Từ ${a} tới ${b} có mấy số ${le ? 'lẻ' : 'chẵn'}?`, n, `Đếm cả hai đầu, cứ hai số thì có một số ${le ? 'lẻ' : 'chẵn'}.`, { so: `${a}…${b}` }, [n + 1, n - 1, b - a]); }
      const n = int(11, 49); return num(`${n * 2} con cá xếp được mấy đôi?`, n, `${n * 2} : 2 = ${n}.`, { ca: 8 }, [n * 4, n + 10]);
    }
    if (k === 0) { const le = Math.random() < 0.5, ds: string[] = []; let r = ''; while (ds.length < 3 || !r) { const x = int(12, 79), y = int(12, 79), p = one(['+', '×']), v = p === '+' ? x + y : x * y, s = `${x} ${p} ${y}`; if ((v % 2 === 1) === le) r ||= s; else if (ds.length < 3) ds.push(s); } return mix(`Phép tính nào ra số ${le ? 'lẻ' : 'chẵn'}?`, r, ds, 'Chỉ cần tính chữ số cuối là biết chẵn hay lẻ.', { so: '?' }); }
    if (k === 1) { const a = int(5, 40) * 2 + 1, s = a * 3 + 6; return num(`Ba số lẻ liền nhau cộng lại bằng ${s}. Số bé nhất là số nào?`, a, `Số ở giữa là ${s} : 3 = ${a + 2}, nên số bé nhất là ${a}.`, { so: String(s) }, [a + 2, a + 4, a - 2]); }
    const a = int(10, 60), b = a + int(31, 79); let n = 0; for (let i = a; i <= b; i++) if (i % 2 === 0) n++; return num(`Từ ${a} tới ${b} có mấy số chẵn?`, n, `Từ ${a + (a % 2)} tới ${b - (b % 2)}, cứ cách 2: (${b - (b % 2)} − ${a + (a % 2)}) : 2 + 1 = ${n}.`, { so: `${a}…${b}` }, [n + 1, n - 1, b - a]);
  },
};

const SE: Topic = {
  id: 'chim-se', lead: 'Tui đếm chim sẻ sân đình đúng', rules: rules(17, 16, 15),
  titles: ['Chim bay mất rồi', 'Đếm kịp đàn sẻ', 'Mắt tinh như chim', 'Tính nhanh hơn chim bay', 'Bạn thân của đàn sẻ'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.5) { const co = int(3, 9), bay = int(1, Math.min(5, co - 1)); return num('Chim sẻ bay đi rồi. Trên dây còn mấy con?', co - bay, `${co} bớt ${bay} còn ${co - bay}.`, { co, bay }, [co, co + bay], '', 0); }
      const co = int(1, 5), toi = int(1, 4); return num('Chim sẻ bay tới thêm. Trên dây có mấy con?', co + toi, `${co} thêm ${toi} là ${co + toi}.`, { co, toi }, [co, toi], '', 1);
    }
    if (l === 1) {
      const co = int(8, 17);
      if (Math.random() < 0.5) { const bay = int(3, 7); return num('Đàn chim trong cây vừa bay đi bớt. Trong cây còn mấy con?', co - bay, `${co} bớt ${bay} còn ${co - bay}.`, { co, bay, cay: true }, [co + bay, co - bay + 10], '', 0); }
      const toi = int(3, 7); return num('Có thêm chim bay vào cây. Trong cây có mấy con?', co + toi, `${co} thêm ${toi} là ${co + toi}.`, { co, toi, cay: true }, [co - toi, co + toi - 10]);
    }
    const a = int(24, 70), b = int(8, 22), d = int(6, 25), s = a - b + d;
    if (l === 2) return num(`Mái đình có ${a} con chim sẻ. ${b} con bay đi, rồi ${d} con bay về. Bây giờ có mấy con?`, s, `${a} − ${b} + ${d} = ${s}.`, { co: 7 }, [a - b, a + b - d, s + 10]);
    if (Math.random() < 0.6) return num(`${b} con chim bay đi, rồi ${d} con bay về, giờ trên mái có ${s} con. Lúc đầu có mấy con?`, a, `Tính ngược lại: ${s} − ${d} + ${b} = ${a}.`, { co: 7 }, [s - b + d, s + b + d, a + 10]);
    const n = int(8, 25), k = int(2, 6); return num(`Trên cây có ${n * 2 + k * 2} con chim. Nếu ${k} con từ cành trên bay xuống cành dưới thì hai cành bằng nhau. Cành trên có mấy con?`, n + k * 2, `Khi bằng nhau mỗi cành ${n + k} con. Cành trên có ${n + k} + ${k} = ${n + k * 2} con.`, { co: 8 }, [n + k, n, n + k * 2 + 2]);
  },
};

const TRUNG: Topic = {
  id: 'nhat-trung', lead: 'Tui nhặt trứng xếp đúng vỉ', rules: rules(16, 14, 13),
  titles: ['Vỡ mất mấy quả', 'Đếm chục đếm lẻ', 'Xếp trứng gọn gàng', 'Thuộc hàng trăm hàng chục', 'Thủ kho trứng của xóm'],
  one(l) {
    if (l === 0) { const c = int(1, 3), d = int(1, 9), n = c * 10 + d; return num('Mỗi vỉ có một chục quả. Có tất cả mấy quả trứng?', n, `${c} chục và ${d} quả lẻ là ${n} quả.`, { chuc: c, le: d }, [c + d, n + 10, n - 10], '', 1); }
    if (l === 1) {
      const c = int(3, 9), d = one([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== c)), n = c * 10 + d, k = int(0, 2);
      if (k === 0) return num('Số trứng ghi trên biển có mấy chục?', c, `Chữ số đứng trước là hàng chục: ${n} có ${c} chục.`, { so: String(n) }, [d, c + d], '', 0);
      if (k === 1) return num('Số trứng ghi trên biển, xếp đủ chục rồi thì lẻ mấy quả?', d, `Chữ số đứng sau là hàng đơn vị: ${n} lẻ ${d} quả.`, { so: String(n) }, [c, c + d], '', 0);
      const c2 = int(4, 6); return num('Mỗi vỉ có một chục quả. Có tất cả mấy quả trứng?', c2 * 10 + d, `${c2} chục và ${d} quả lẻ là ${c2 * 10 + d} quả.`, { chuc: c2, le: d }, [c2 + d, d * 10 + c2], '', 1);
    }
    const t = int(1, 9), c = int(1, 9), d = int(1, 9), n = t * 100 + c * 10 + d, k = int(0, 2);
    if (l === 2) {
      if (k === 0) return num(`${t} trăm, ${c} chục và ${d} đơn vị là số nào?`, n, `${t}00 + ${c}0 + ${d} = ${n}.`, { chuc: 3, le: 5 }, [t * 100 + d * 10 + c, t + c + d, c * 100 + t * 10 + d]);
      if (k === 1 && c !== t && c !== d) return mix(`Chữ số ${c} trong số ${n} có giá trị bao nhiêu?`, String(c * 10), [String(c), String(c * 100), String(c * 10 + d), String(t * 100)], `Chữ số ${c} đứng ở hàng chục, nên có giá trị ${c * 10}.`, { so: String(n) });
      const g = int(12, 96); return num(`${g} quả trứng xếp vào vỉ một chục. Xếp được mấy vỉ đầy?`, Math.floor(g / 10), `${g} có ${Math.floor(g / 10)} chục và lẻ ${g % 10} quả.`, { so: String(g) }, [Math.floor(g / 10) + 1, g % 10], '', 0);
    }
    if (k === 0) { const s = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), lon = Math.random() < 0.5, all = [...new Set([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].filter(([i]) => s[i]).map(([i, j, m]) => s[i] * 100 + s[j] * 10 + s[m]))].sort((x, y) => x - y), r = lon ? all[all.length - 1] : all[0]; return mix(`Từ ba chữ số ${s.join(', ')}, số ${lon ? 'lớn' : 'bé'} nhất có ba chữ số khác nhau là số nào?`, String(r), shuffle(all).map(String), `${lon ? 'Chữ số lớn nhất' : 'Chữ số bé nhất khác 0'} phải đứng ở hàng trăm: ${r}.`, { so: '???' }); }
    if (k === 1) { const x = int(1, 8) * 100 + one([int(4, 46), int(54, 97)]), r = Math.round(x / 100) * 100; return num(`Số ${x} gần với số tròn trăm nào nhất?`, r, `${x} cách ${r} có ${Math.abs(x - r)}, gần hơn cả.`, { so: String(x) }, [r + 100, r - 100, Math.round(x / 10) * 10]); }
    const big = int(112, 989); return num(`Số ${big} có tất cả mấy chục?`, Math.floor(big / 10), `${big} : 10 = ${Math.floor(big / 10)}, dư ${big % 10}.`, { so: String(big) }, [Math.floor(big / 10) % 10, Math.floor(big / 100), big]);
  },
};

const DAU = ['>', '<', '='] as const, HAI_DE = ['Dê đen', 'Dê trắng', 'Bằng nhau'] as const;
const DE: Topic = {
  id: 'de-qua-cau', lead: 'Tui phân xử hai chú dê đúng', rules: rules(12, 13, 13),
  titles: ['Hai dê vẫn húc nhau', 'Phân được hơn kém', 'Trọng tài trên cầu', 'So số trong chớp mắt', 'Quan tòa của xóm dê'],
  one(l) {
    const so = (a: string | number, b: string | number, x: number, y: number, why: string) => chon('Điền dấu nào vào giữa hai chú dê?', DAU, x > y ? '>' : x < y ? '<' : '=', why, { a: String(a), b: String(b), dau: true });
    if (l === 0) { const a = int(0, 10), b = Math.random() < 0.12 ? a : int(0, 10), lon = Math.random() < 0.65, hon = lon ? a > b : a < b; return chon(`Chú dê nào mang số ${lon ? 'lớn' : 'bé'} hơn?`, HAI_DE, a === b ? 'Bằng nhau' : hon ? 'Dê đen' : 'Dê trắng', a === b ? `Hai chú cùng mang số ${a}.` : `${Math.max(a, b)} lớn hơn ${Math.min(a, b)}.`, { a: String(a), b: String(b) }); }
    if (l === 1) { const k = Math.random(), a = int(11, 99), b = k < 0.12 ? a : k < 0.5 ? (a % 10) * 10 + Math.floor(a / 10) : a + int(-12, 12); return so(a, b, a, b, 'Dấu bé, dấu lớn luôn há miệng về phía số lớn hơn.'); }
    if (l === 2) {
      const a = int(12, 50), b = int(8, 40), p = int(-3, 3), c = int(5, 30);
      return Math.random() < 0.5 ? so(`${a} + ${b}`, a + b + p, a + b, a + b + p, `${a} + ${b} = ${a + b}.`) : so(`${a} + ${b}`, `${a + b + p + c} − ${c}`, a + b, a + b + p, `${a} + ${b} = ${a + b}, còn ${a + b + p + c} − ${c} = ${a + b + p}.`);
    }
    const k = int(0, 2);
    if (k === 0) { const a = int(6, 9), b = int(6, 12), c = int(3, 9), d = Math.max(2, Math.round((a * b) / c) + int(-1, 1)); return so(`${a} × ${b}`, `${c} × ${d}`, a * b, c * d, `${a} × ${b} = ${a * b}, còn ${c} × ${d} = ${c * d}.`); }
    if (k === 1) { const t = int(1, 4), a = t + int(1, 6), b = Math.random() < 0.7 ? a + one([1, 2, 3]) : a; return so(`${t}/${a}`, `${t}/${b}`, t / a, t / b, a === b ? 'Hai phân số giống hệt nhau.' : 'Cùng tử số thì mẫu số càng lớn, phần càng bé.'); }
    const m = int(2, 9), cm = one([int(1, 9) * 10, int(11, 99)]), v = m * 100 + cm, y = v + one([-90, -9, 0, 9, 90]); return so(`${m} m ${cm} cm`, `${y} cm`, v, y, `${m} m ${cm} cm = ${v} cm.`);
  },
};

const bcnn = (a: number, b: number) => { let x = Math.max(a, b); while (x % a || x % b) x++; return x; };
const ECH: Topic = {
  id: 'ech-nhay', lead: 'Tui giúp ếch nhảy đúng lá sen', rules: rules(15, 15, 15),
  titles: ['Ếch rơi tõm xuống ao', 'Nhảy đúng lá rồi', 'Ếch con nhanh chân', 'Nhảy cách không trượt', 'Ếch vương của ao làng'],
  one(l) {
    if (l === 0) {
      const la = Array.from({ length: 8 }, (_, i) => i + 1), lui = Math.random() < 0.35, b = int(1, 4), o = lui ? int(b, 7) : int(0, 7 - b), r = la[lui ? o - b : o + b];
      return num(lui ? `Chú ếch lùi lại ${b} lá. Về tới lá số mấy?` : `Chú ếch nhảy tới ${b} lá nữa. Tới lá số mấy?`, r, lui ? `Lùi ${b} lá từ lá số ${la[o]} là về lá số ${r}.` : `Từ lá số ${la[o]} đếm thêm ${b} là lá số ${r}.`, { la, o }, [la[o], r + 1, r - 1], '', 1);
    }
    if (l === 1) { const d = one([2, 2, 5, 10, 3]), a = d * int(d === 10 ? 0 : 1, d === 2 ? 8 : 4), la: (number | null)[] = [0, 1, 2, 3].map((i) => a + i * d), r = a + 4 * d; return num(`Chú ếch nhảy cách ${d} số một. Lá có dấu hỏi là số mấy?`, r, `Mỗi lần nhảy thêm ${d}.`, { la: [...la, null], o: 3 }, [r + 1, r - 1, r + d]); }
    if (l === 2) {
      const a = int(3, 30), d = int(3, 9), n = int(3, 7), lui = Math.random() < 0.4, s = lui ? a + d * n : a, r = lui ? a : a + d * n;
      return num(`Chú ếch ở lá số ${s}, mỗi lần nhảy ${lui ? 'lùi' : 'tới'} ${d} số. Nhảy ${n} lần thì tới số mấy?`, r, `${n} × ${d} = ${n * d}, ${s} ${lui ? '−' : '+'} ${n * d} = ${r}.`, { la: [s, null, null, null], o: 0 }, [r + d, r - d, s + d + n]);
    }
    const k = int(0, 2);
    if (k === 0) { const len = int(3, 5), tut = int(1, len - 1), n = int(3, 7), sau = (len - tut) * (n - 1) + len; return num(`Giếng sâu ${sau} m. Ban ngày ếch leo lên ${len} m, ban đêm tụt xuống ${tut} m. Ngày thứ mấy ếch lên tới miệng giếng?`, n, `Ngày cuối leo ${len} m là tới, nên trước đó cần (${sau} − ${len}) : ${len - tut} = ${n - 1} ngày. Vậy là ngày thứ ${n}.`, { la: [], o: 0, gieng: true }, [Math.ceil(sau / (len - tut)), Math.ceil(sau / len), n + 1]); }
    if (k === 1) { const [a, b] = shuffle([2, 3, 4, 5, 6, 8, 9, 10]).slice(0, 2), r = bcnn(a, b); return num(`Hai chú ếch cùng nhảy từ số 0. Một chú nhảy cách ${a}, một chú nhảy cách ${b}. Lá đầu tiên cả hai cùng đáp là số mấy?`, r, `${r} là số bé nhất chia hết cho cả ${a} và ${b}.`, { la: [0, null, null, null], o: 0 }, [a * b, a + b, r + a, r * 2]); }
    const d = int(6, 14), n = int(6, 13), a = int(5, 40); return num(`Chú ếch từ lá số ${a} nhảy tới lá số ${a + d * n}, mỗi lần ${d} số. Phải nhảy mấy lần?`, n, `(${a + d * n} − ${a}) : ${d} = ${n}.`, { la: [a, null, null, a + d * n], o: 0 }, [n + 1, n - 1, n + 2], '', 1);
  },
};

const ONG: Topic = {
  id: 'ong-hoa', lead: 'Tui giúp ong lấy đủ mật', rules: rules(17, 13, 14),
  titles: ['Ong còn bay lạc', 'Mật đầy một giọt', 'Thuộc bảng nhân nhỏ', 'Nhân nhanh như ong bay', 'Ong chúa môn toán'],
  one(l) {
    if (l === 0) { const k = int(2, 4), n = int(2, k === 4 ? 3 : 5); return num(`Bông hoa nào cũng có ${k} con ong. Có tất cả mấy con ong?`, n * k, `${n} bông, mỗi bông ${k} con, là ${n * k} con.`, { hoa: n, moi: k, kieu: 'ong' }, [n + k, n, n * k + k], '', 1); }
    if (l === 1) { const k = int(3, 6), n = int(2, 6); return num('Bông nào cũng có số cánh như nhau. Có tất cả mấy cánh hoa?', n * k, `${n} bông, mỗi bông ${k} cánh: ${n} × ${k} = ${n * k}.`, { hoa: n, moi: k, kieu: 'canh' }, [n + k, n * k + k, n * k - k]); }
    if (l === 2) {
      const a = int(3, 9), b = int(6, 9), s = a * b, k = int(0, 2);
      if (k === 0) return num(`${a} tổ ong, mỗi tổ ${b} con. Có tất cả mấy con ong?`, s, `${a} × ${b} = ${s}.`, { hoa: Math.min(a, 5), moi: 0, kieu: 'to' }, [s + b, s - b, a + b]);
      if (k === 1) return num(`${s} con ong đậu đều trên ${a} bông hoa. Mỗi bông mấy con?`, b, `${s} : ${a} = ${b}.`, { hoa: Math.min(a, 5), moi: 0, kieu: 'ong' }, [b + 1, b - 1, a], '', 1);
      return num(`Đàn ong có ${a * 6} cái chân. Đàn ong có mấy con?`, a, `Mỗi con ong có 6 chân: ${a * 6} : 6 = ${a}.`, { hoa: 3, moi: 1, kieu: 'ong' }, [a * 3, a + 2, a * 6], '', 1);
    }
    const a = int(12, 25), b = int(3, 8), d = int(11, 48), s = a * b, k = int(0, 2);
    if (k === 0 && s > d) return num(`${a} bông hoa, mỗi bông ${b} con ong, rồi ${d} con bay về tổ. Trên hoa còn mấy con?`, s - d, `${a} × ${b} = ${s}, ${s} − ${d} = ${s - d}.`, { hoa: 5, moi: 1, kieu: 'ong' }, [s + d, s - d + 10, s - d - b]);
    if (k === 1) { const x = int(6, 9), y = int(4, 9); return num(`Vườn có ${x} luống, mỗi luống ${y} bông, mỗi bông 5 cánh. Có tất cả mấy cánh hoa?`, x * y * 5, `${x} × ${y} = ${x * y} bông, ${x * y} × 5 = ${x * y * 5} cánh.`, { hoa: 5, moi: 5, kieu: 'canh' }, [x * y, x * y * 5 + 10, (x + y) * 5]); }
    return num(`${a} × ${b} + ${d} = ?`, s + d, `${a} × ${b} = ${s}, thêm ${d} là ${s + d}.`, { hoa: 4, moi: 1, kieu: 'ong' }, [a * (b + d) > 400 ? s + d + 20 : a * (b + d), s + d + 10, s - d]);
  },
};

export type Mau = 'đỏ' | 'vàng' | 'xanh lá' | 'xanh dương' | 'tím';
export const MAU: Record<Mau, string> = { 'đỏ': '#c23a24', 'vàng': '#f6c343', 'xanh lá': '#4f9d4a', 'xanh dương': '#3f86c4', 'tím': '#7a5ba6' };
const MOI_MAU = Object.keys(MAU) as Mau[], THU_TU = ['thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm'];
const TAU: Topic = {
  id: 'tau-hoa', lead: 'Tui tìm đúng toa tàu', rules: rules(16, 15, 14),
  titles: ['Lỡ mất chuyến tàu', 'Tìm đúng toa rồi', 'Soát vé nhanh nhẹn', 'Trưởng tàu nhí', 'Trưởng ga của xóm'],
  one(l) {
    const toa = shuffle(MOI_MAU), i = int(0, 4), m = toa[i], ten = (x: Mau) => `Màu ${x}`;
    if (l === 0) return Math.random() < 0.55
      ? mix(`Đếm từ đầu tàu, toa ${THU_TU[i]} màu gì?`, ten(m), toa.filter((x) => x !== m).map(ten), `Toa ${THU_TU[i]} màu ${m}.`, { toa })
      : mix(`Đếm từ đầu tàu, toa màu ${m} đứng thứ mấy?`, hoa(THU_TU[i]), THU_TU.filter((_, j) => j !== i).map(hoa), `Toa màu ${m} đứng ${THU_TU[i]}.`, { toa });
    if (l === 1) {
      if (Math.random() < 0.6) { const sau = i === 0 || (i < 4 && Math.random() < 0.5), r = toa[sau ? i + 1 : i - 1]; return mix(`Toa nào đứng ngay ${sau ? 'sau' : 'trước'} toa màu ${m}?`, ten(r), toa.filter((x) => x !== r && x !== m).map(ten), `Ngay ${sau ? 'sau' : 'trước'} toa màu ${m} là toa màu ${r}.`, { toa }); }
      const j = one([0, 1, 2, 3, 4].filter((x) => x !== i)), n = Math.abs(i - j) - 1, [a, b] = [m, toa[j]].sort((x, y) => MOI_MAU.indexOf(x) - MOI_MAU.indexOf(y)); return num(`Có mấy toa đứng giữa toa màu ${a} và toa màu ${b}?`, n, `Chỉ đếm những toa nằm giữa, có ${n} toa.`, { toa }, [n + 1, n + 2], '', 0);
    }
    if (l === 2) {
      const n = int(9, 18), a = int(3, n - 2), k = int(0, 2);
      if (k === 0) return num(`Tàu có ${n} toa. Toa của bé đứng thứ ${a} tính từ đầu tàu. Tính từ cuối tàu thì đứng thứ mấy?`, n - a + 1, `${n} − ${a} + 1 = ${n - a + 1}.`, { toa, be: 2 }, [n - a, n - a + 2, a], '', 1);
      if (k === 1) return num(`Trước toa của bé có ${a} toa, sau có ${n - a} toa. Tàu có tất cả mấy toa?`, n + 1, `${a} + ${n - a} + 1 toa của bé = ${n + 1}.`, { toa, be: 2 }, [n, n + 2]);
      const x = int(3, 9), d = int(3, 8); return num(`Có mấy toa đứng giữa toa số ${x} và toa số ${x + d}?`, d - 1, `${x + d} − ${x} − 1 = ${d - 1}.`, { toa }, [d, d + 1], '', 0);
    }
    const k = int(0, 2);
    if (k === 0) { const a = int(6, 19), b = int(6, 19); return num(`Toa của bé đứng thứ ${a} từ đầu tàu, cũng là thứ ${b} từ cuối tàu. Tàu có mấy toa?`, a + b - 1, `${a} + ${b} − 1 = ${a + b - 1}, vì toa của bé bị đếm hai lần.`, { toa, be: 2 }, [a + b, a + b + 1, a + b - 2]); }
    if (k === 1) { const n = int(6, 14), d = one([10, 12, 15]); return num(`Tàu có ${n} toa, mỗi toa dài ${d} m, hai toa liền nhau cách 1 m. Đoàn toa dài mấy mét?`, n * d + n - 1, `${n} × ${d} = ${n * d}, thêm ${n - 1} khoảng hở là ${n * d + n - 1} m.`, { toa }, [n * d, n * d + n, n * d + n + 1], ' m'); }
    const c = one([5, 10, 20]), n = int(7, 16); return num(`Dọc đường tàu dài ${c * n} m, cứ ${c} m trồng một cây, trồng cả hai đầu. Trồng được mấy cây?`, n + 1, `${c * n} : ${c} = ${n} khoảng, trồng cả hai đầu nên có ${n + 1} cây.`, { toa }, [n, n + 2, n - 1]);
  },
};

const XE: Topic = {
  id: 'xe-khach', lead: 'Tui xếp khách lên xe đúng', rules: rules(17, 16, 15),
  titles: ['Xe chạy sót khách', 'Đếm đủ khách rồi', 'Lơ xe nhanh nhẹn', 'Xếp xe không thừa ai', 'Bác tài giỏi toán nhất'],
  one(l) {
    if (l === 0) { const co = int(1, 5), len = int(1, 4); return num('Khách ở bến lên xe hết. Trên xe có mấy người?', co + len, `${co} người thêm ${len} người là ${co + len} người.`, { co, len }, [co, len], '', 1); }
    if (l === 1) { const co = int(6, 14), xuong = int(2, 5), len = int(1, 6); return num('Xe tới bến, có người xuống, có người lên. Trên xe có mấy người?', co - xuong + len, `${co} bớt ${xuong} còn ${co - xuong}, thêm ${len} là ${co - xuong + len}.`, { co, len, xuong, so: true }, [co + len, co - xuong, co + xuong - len], '', 0); }
    if (l === 2) {
      const cho_ = one([4, 5, 6, 7, 8, 9]), q = int(3, 9), r = int(1, cho_ - 1), n = cho_ * q + r;
      if (Math.random() < 0.5) return num(`${n} người về quê, mỗi xe chở ${cho_} người. Xếp đầy các xe rồi thì thừa mấy người?`, r, `${n} : ${cho_} = ${q}, dư ${r}.`, { co: 5, len: 3 }, [q, cho_ - r, r + 1], '', 0);
      const a = int(30, 48), b = int(5, 15), d = int(4, 16), e = int(3, 12); return num(`Xe có ${a} người. Bến một xuống ${b}, lên ${d}. Bến hai xuống ${e}. Trên xe còn mấy người?`, a - b + d - e, `${a} − ${b} + ${d} − ${e} = ${a - b + d - e}.`, { co: 5, len: 2 }, [a - b - d - e, a - b + d, a + b - d - e], '', 0);
    }
    const k = int(0, 2);
    if (k === 0) { const c = one([16, 24, 29, 30, 45]), n = c * int(2, 5) + int(1, c - 1), r = Math.ceil(n / c); return num(`${n} người về quê ăn Tết, mỗi xe ${c} chỗ. Cần ít nhất mấy xe?`, r, `${n} : ${c} = ${r - 1}, còn dư ${n % c} người, nên phải thêm một xe là ${r}.`, { co: 5, len: 4 }, [r - 1, r + 1], '', 1); }
    if (k === 1) { const v = int(3, 9) * 10, a = int(2, 5), b = int(1, 4), s = a * v + (b * v) / 2; return num(`Vé người lớn ${v} nghìn, trẻ em nửa vé. Nhà bé có ${a} người lớn và ${b} trẻ em. Hết mấy nghìn đồng?`, s, `${a} × ${v} + ${b} × ${v / 2} = ${s}.`, { co: 4, len: 3 }, [(a + b) * v, a * v, s + v / 2]); }
    const a = int(10, 20), b = int(3, 8), s = a * 2 - b; return num(`Xe có ${a} người. Bến một số khách tăng gấp đôi, bến hai xuống ${b} người. Trên xe có mấy người?`, s, `${a} × 2 − ${b} = ${s}.`, { co: 5, len: 4 }, [a + 2 - b, a - b, s + b]);
  },
};

/** Tiếng thật tải sẵn cho trò nghe đếm. */
export const TIENG_CON: Record<Con, TenVat> = { gagay: 'gagay', gamai: 'gamai', vit: 'vit', lon: 'lon', meo: 'meo', cho: 'cho', de: 'de', trau: 'trau', ech: 'ech' };
export const DE_1: Topic[] = [NGHE, LON, SE, MEO, TRUNG, DE, ECH, TAU, XE, ONG];

