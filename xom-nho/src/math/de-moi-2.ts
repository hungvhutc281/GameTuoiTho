// Mười trò toán sau của đợt thêm: hướng, hình, đo lường, giờ, lịch, quy luật, khả năng xảy ra.
import { mix, shuffle } from '../engine/quiz.ts';
import { MAU, chon, hoa, type Mau } from './de-moi.ts';
import { gio, int, num, one, rules, type Topic } from './topics.ts';

export type Huong = 'trai' | 'phai' | 'len' | 'xuong';
type O = [cot: number, hang: number];
/** Hàng 1 nằm dưới cùng, cột đầu là A. `ten` là có ghi tên hàng, tên cột. */
export interface XuongPic { cot: number; hang: number; cho: O; xuong?: O; ten?: boolean; lenh?: [Huong, number][]; da?: O[] }
export type Hinh = 'tron' | 'vuong' | 'tamgiac' | 'chunhat' | 'thoi' | 'ngugiac' | 'lucgiac' | 'batgiac';
/** `net`: một con diều to kẻ nét để đếm hình bên trong. */
export interface DieuPic { dieu?: { hinh: Hinh; mau: Mau }[]; net?: ['tia' | 'dai' | 'luoi' | 'cheo', number, number?] }
export interface SanPic { cot: number; hang: number; thieu?: number[]; mo?: boolean; do?: [number, number]; khuyet?: [number, number] }
export type QuaCan = 'dua' | 'mit' | 'cam';
export interface CanPic { trai: (QuaCan | number)[]; phai: (QuaCan | number)[]; lech: -1 | 0 | 1; kim?: number }
export interface VoiPic { binh: { nuoc: number; max: number; buoc: number; mau?: Mau }[]; voi?: boolean }
export interface NguaPic { ngua: { mau: Mau; cho: number }[]; doan?: number[]; thuoc?: boolean }
export interface CuPic { a: [number, number]; b?: [number, number] }
export interface LichPic { thu?: number; ngay: number | string; thang: number }
export type Den = 'sao' | 'ca' | 'keoquan' | 'trang';
export interface DenPic { day: (Den | null)[]; so?: (number | null)[] }
export interface BiPic { bi: [Mau, number][]; bang?: boolean }

const DI: Record<Huong, [ten: string, dx: number, dy: number]> = { trai: ['Sang trái', -1, 0], phai: ['Sang phải', 1, 0], len: ['Lên trên', 0, 1], xuong: ['Xuống dưới', 0, -1] };
const MOI_HUONG = Object.keys(DI) as Huong[], tenO = ([x, y]: O) => `Ô ${'ABCDEF'[x]}${y + 1}`, trong = ([x, y]: O, c: number, r: number) => x >= 0 && y >= 0 && x < c && y < r;
const toHop = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const XUONG: Topic = {
  id: 'cho-xuong', lead: 'Tui dắt chó con tìm xương đúng đường', rules: rules(17, 17, 16),
  titles: ['Chó con lạc đường', 'Đánh hơi thấy rồi', 'Dẫn đường rành rẽ', 'Thuộc hết lối xóm', 'Hoa tiêu của chó con'],
  one(l) {
    if (l === 0) {
      const g = one(MOI_HUONG), [ten, dx, dy] = DI[g], n = int(1, dx ? 4 : 2), cho: O = [dx > 0 ? int(0, 4 - n) : dx < 0 ? int(n, 4) : int(0, 4), dy > 0 ? int(0, 2 - n) : dy < 0 ? int(n, 2) : int(0, 2)], xuong: O = [cho[0] + dx * n, cho[1] + dy * n], pic: XuongPic = { cot: 5, hang: 3, cho, xuong };
      if (Math.random() < 0.6) return chon('Chó con phải chạy về phía nào mới tới khúc xương?', MOI_HUONG.map((x) => DI[x][0]), ten, `Khúc xương nằm ở phía đó: ${ten.toLowerCase()}.`, pic);
      return num('Mỗi bước đi được một ô. Chó con đi mấy bước thì tới khúc xương?', n, `Đếm từng ô một, được ${n} bước.`, pic, [n + 1], '', 1);
    }
    const cot = 5, hang = 4, o = (): O => [int(0, cot - 1), int(0, hang - 1)];
    if (l === 1) {
      const cho = o(); let xuong = o(); while (Math.abs(xuong[0] - cho[0]) < 1 || Math.abs(xuong[1] - cho[1]) < 1) xuong = o();
      if (Math.random() < 0.5) { const sai = new Set<string>(); while (sai.size < 5) { const p = o(); if (tenO(p) !== tenO(xuong)) sai.add(tenO(p)); } return mix('Khúc xương nằm ở ô nào?', tenO(xuong), [tenO(cho), ...sai], `Dóng thẳng xuống được chữ, dóng ngang sang được số: ${tenO(xuong)}.`, { cot, hang, cho, xuong, ten: true }); }
      const a = Math.abs(xuong[0] - cho[0]), b = Math.abs(xuong[1] - cho[1]); return num('Chỉ đi ngang, đi dọc theo ô. Đường ngắn nhất tới khúc xương là mấy bước?', a + b, `Đi ngang ${a} bước, đi dọc ${b} bước, là ${a + b} bước.`, { cot, hang, cho, xuong }, [Math.max(a, b), a + b + 2], '', 1);
    }
    if (l === 2 || Math.random() < 0.34) {
      for (;;) {
        const cho = o(), lenh: [Huong, number][] = []; let p = cho, ok = true, truoc: Huong | '' = '';
        for (let i = 0; i < (l === 2 ? 3 : 5); i++) { const g = one(MOI_HUONG.filter((x) => x !== truoc && (!truoc || DI[x][1] + DI[truoc][1] || DI[x][2] + DI[truoc][2]))), n = int(1, 3); p = [p[0] + DI[g][1] * n, p[1] + DI[g][2] * n]; ok &&= trong(p, cot, hang); lenh.push([g, n]); truoc = g; }
        if (!ok || tenO(p) === tenO(cho)) continue;
        const sai = shuffle([[p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1], [p[0] + 1, p[1] + 1], [p[0] - 1, p[1] - 1]] as O[]).filter((x) => trong(x, cot, hang)).map(tenO);
        return mix('Chó con chạy theo các mũi tên. Dừng lại ở ô nào?', tenO(p), sai, `Đi hết ${lenh.length} mũi tên thì dừng ở ${tenO(p).toLowerCase()}.`, { cot, hang, cho, ten: true, lenh });
      }
    }
    const a = int(2, 4), b = int(2, 3), tat = toHop(a + b, a), cho: O = [0, 0], xuong: O = [a, b], pic: XuongPic = { cot: a + 1, hang: b + 1, cho, xuong };
    if (Math.random() < 0.5) return num('Chó con chỉ được đi sang phải hoặc lên trên. Có mấy đường tới khúc xương?', tat, `Ghi số đường tới từng ô rồi cộng dồn hai ô bên trái và bên dưới, được ${tat}.`, pic, [a + b, a * b, tat - 1, tat + 2]);
    let d: O = [int(0, a), int(0, b)]; while (tenO(d) === tenO(cho) || tenO(d) === tenO(xuong)) d = [int(0, a), int(0, b)];
    const qua = toHop(d[0] + d[1], d[0]) * toHop(a - d[0] + b - d[1], a - d[0]); return num('Chỉ đi sang phải hoặc lên trên và phải tránh vũng nước. Có mấy đường tới khúc xương?', tat - qua, `Có ${tat} đường, bỏ ${qua} đường đi qua vũng nước, còn ${tat - qua}.`, { ...pic, da: [d] }, [tat, qua, tat - qua + 1]);
  },
};

export const TEN_HINH: Record<Hinh, [ten: string, canh: number]> = { tron: ['hình tròn', 0], vuong: ['hình vuông', 4], tamgiac: ['hình tam giác', 3], chunhat: ['hình chữ nhật', 4], thoi: ['hình thoi', 4], ngugiac: ['hình năm cạnh', 5], lucgiac: ['hình sáu cạnh', 6], batgiac: ['hình tám cạnh', 8] };
/** Hình vuông cũng là hình chữ nhật, nên hỏi hình này thì không bày hình kia ra cho lẫn. */
const HINH_DE: Hinh[] = ['tron', 'vuong', 'tamgiac', 'chunhat'], MOI_MAU = Object.keys(MAU) as Mau[], hoaMau = (m: Mau) => `Diều ${m}`;
const DIEU: Topic = {
  id: 'dieu-hinh', lead: 'Tui thả diều đúng hình', rules: rules(16, 16, 16),
  titles: ['Diều còn vướng cây', 'Diều đã lên cao', 'Nhìn hình không lẫn', 'Mắt đếm hình siêu nhanh', 'Vua hình học trên trời'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.65) { const i = int(0, 3), m = shuffle(MOI_MAU); let h = shuffle(HINH_DE); if (h[i] === 'chunhat') h = h.map((x) => (x === 'vuong' ? 'lucgiac' : x)); return mix(`Con diều nào là ${TEN_HINH[h[i]][0]}?`, hoaMau(m[i]), [0, 1, 2, 3].filter((x) => x !== i).map((x) => hoaMau(m[x])), `Diều ${m[i]} là ${TEN_HINH[h[i]][0]}.`, { dieu: h.map((hinh, j) => ({ hinh, mau: m[j] })) }); }
      const h = one(HINH_DE), ten = (x: Hinh) => hoa(TEN_HINH[x][0]); return mix('Con diều này là hình gì?', ten(h), (h === 'vuong' ? ['tron', 'tamgiac', 'lucgiac'] as Hinh[] : HINH_DE.filter((x) => x !== h)).map(ten), `Đây là ${TEN_HINH[h][0]}.`, { dieu: [{ hinh: h, mau: one(MOI_MAU) }] });
    }
    if (l === 1) {
      if (Math.random() < 0.5) { const h = one<Hinh>(['tamgiac', 'vuong', 'thoi', 'ngugiac', 'lucgiac', 'batgiac']), n = TEN_HINH[h][1]; return num('Con diều này có mấy cạnh?', n, `Đếm từng cạnh một, được ${n} cạnh.`, { dieu: [{ hinh: h, mau: one(MOI_MAU) }] }, [], '', 3); }
      const h = one(HINH_DE), n = int(1, 4), khac = Array.from({ length: 7 - n }, () => one(HINH_DE.filter((x) => x !== h && !(h === 'chunhat' && x === 'vuong')))), ds = shuffle([...Array<Hinh>(n).fill(h), ...khac]); return num(`Có mấy con diều ${TEN_HINH[h][0]}?`, n, `Có ${n} con diều ${TEN_HINH[h][0]}.`, { dieu: ds.map((hinh) => ({ hinh, mau: one(MOI_MAU) })) }, [], '', 1);
    }
    const k = int(0, 2);
    if (l === 2) {
      if (k === 0) { const n = int(2, 4), s = (n * (n + 1)) / 2; return num('Trên con diều có tất cả mấy hình tam giác?', s, `Có ${n} tam giác nhỏ, ghép các tam giác liền nhau nữa thì được ${s}.`, { net: ['tia', n] }, [n, n + 1, s - 1], '', 1); }
      if (k === 1) { const n = int(2, 4), s = (n * (n + 1)) / 2; return num('Trên con diều có tất cả mấy hình chữ nhật?', s, `Có ${n} ô nhỏ, ghép các ô liền nhau nữa thì được ${s}.`, { net: ['dai', n] }, [n, n + 1, s - 1], '', 1); }
      const h = shuffle<Hinh>(['tamgiac', 'vuong', 'ngugiac', 'lucgiac', 'batgiac']).slice(0, 3), s = h.reduce((a, x) => a + TEN_HINH[x][1], 0), m = shuffle(MOI_MAU); return num('Ba con diều có tất cả mấy cạnh?', s, `${h.map((x) => TEN_HINH[x][1]).join(' + ')} = ${s}.`, { dieu: h.map((hinh, i) => ({ hinh, mau: m[i] })) }, [s - 1, s + 1, s + 2]);
    }
    if (k === 0) { const n = int(2, 4), s = (n * (n + 1) * (2 * n + 1)) / 6; return num('Trên con diều có tất cả mấy hình vuông, kể cả to và nhỏ?', s, `${Array.from({ length: n }, (_, i) => (n - i) * (n - i)).join(' + ')} = ${s}.`, { net: ['luoi', n, n] }, [n * n, n * n + 1, s - 1]); }
    if (k === 1) { const n = int(5, 8), s = (n * (n - 3)) / 2; return num(`Hình ${n} cạnh có mấy đường chéo?`, s, `Mỗi đỉnh nối được ${n - 3} đường chéo, mỗi đường tính hai lần: ${n} × ${n - 3} : 2 = ${s}.`, { net: ['cheo', n] }, [n * (n - 3), n, s + 1, s + n]); }
    if (Math.random() < 0.5) { const x = int(4, 11) * 10, y = int(2, Math.min(11, 17 - x / 10)) * 5, r = 180 - x - y; return num(`Con diều hình tam giác có hai góc ${x}° và ${y}°. Góc thứ ba mấy độ?`, r, `Ba góc cộng lại bằng 180°: 180 − ${x} − ${y} = ${r}°.`, { dieu: [{ hinh: 'tamgiac', mau: one(MOI_MAU) }] }, [r + 10, r - 10, 180 - x, x + y], '°'); }
    const a = int(2, 4), b = int(2, 3), s = ((a * (a + 1)) / 2) * ((b * (b + 1)) / 2); return num('Trên con diều có tất cả mấy hình chữ nhật, kể cả hình vuông?', s, `Chọn hai cạnh dọc có ${(a * (a + 1)) / 2} cách, hai cạnh ngang có ${(b * (b + 1)) / 2} cách, nhân lại được ${s}.`, { net: ['luoi', a, b] }, [a * b, a * b + 1, s - 2, s + 3]);
  },
};

const SAN: Topic = {
  id: 'lat-san', lead: 'Tui lát sân đình đủ gạch', rules: rules(18, 16, 15),
  titles: ['Sân còn thủng lỗ chỗ', 'Lát được một góc', 'Thợ lát mát tay', 'Đo đâu trúng đó', 'Thợ cả của làng'],
  one(l) {
    if (l === 0) {
      const cot = int(3, 5), hang = int(2, 3), n = int(1, Math.min(6, cot * hang - 2)), o = shuffle(Array.from({ length: cot * hang }, (_, i) => i));
      if (Math.random() < 0.6) return num('Sân còn thiếu mấy viên gạch?', n, `Đếm từng ô trống, được ${n} viên.`, { cot, hang, thieu: o.slice(0, n) }, [], '', 1);
      const co = int(3, Math.min(9, cot * hang)); return num('Bác thợ đã lát được mấy viên gạch?', co, `Đếm từng viên đã lát, được ${co} viên.`, { cot, hang, thieu: Array.from({ length: cot * hang - co }, (_, i) => co + i) }, [cot * hang], '', 1);
    }
    if (l === 1) {
      const cot = int(3, 6), hang = int(2, 5), s = cot * hang;
      if (Math.random() < 0.65) return num('Hàng nào cũng có số gạch bằng nhau. Cả sân có mấy viên gạch?', s, `${hang} hàng, mỗi hàng ${cot} viên: ${hang} × ${cot} = ${s}.`, { cot, hang }, [cot + hang, s + cot, s - cot]);
      const xong = int(1, hang - 1); return num('Còn mấy viên gạch nữa thì lát kín sân?', (hang - xong) * cot, `Còn ${hang - xong} hàng, mỗi hàng ${cot} viên, là ${(hang - xong) * cot} viên.`, { cot, hang, thieu: Array.from({ length: (hang - xong) * cot }, (_, i) => xong * cot + i) }, [s, xong * cot], '', 1);
    }
    const a = int(5, 14), b = int(3, a - 1), pic: SanPic = { cot: Math.min(8, a), hang: Math.min(5, b), do: [a, b] };
    if (l === 2) return Math.random() < 0.5
      ? num(`Sân dài ${a} m, rộng ${b} m. Đi một vòng quanh sân là mấy mét?`, (a + b) * 2, `(${a} + ${b}) × 2 = ${(a + b) * 2} m.`, pic, [a + b, a * b, a * 2 + b], ' m')
      : num(`Sân dài ${a} m, rộng ${b} m. Diện tích sân là mấy mét vuông?`, a * b, `${a} × ${b} = ${a * b} m².`, pic, [(a + b) * 2, a + b, a * b + a], ' m²');
    const k = int(0, 3);
    if (k === 0) { const c = int(6, 15); return num(`Sân hình vuông có chu vi ${c * 4} m. Diện tích sân là mấy mét vuông?`, c * c, `Cạnh ${c * 4} : 4 = ${c} m, diện tích ${c} × ${c} = ${c * c} m².`, { cot: 4, hang: 4, mo: true }, [c * 4, c * 8, c * c + c], ' m²'); }
    if (k === 1) { const x = int(2, Math.max(2, a - 3)), y = int(1, b - 1), s = a * b - x * y; return num(`Sân ${a} m × ${b} m, khoét một góc ${x} m × ${y} m làm bồn hoa. Phần còn lại mấy mét vuông?`, s, `${a} × ${b} − ${x} × ${y} = ${a * b} − ${x * y} = ${s} m².`, { ...pic, khuyet: [x, y] }, [a * b, a * b + x * y, s - x], ' m²'); }
    if (k === 2) { const s = a * b; return num(`Sân rộng ${b} m, diện tích ${s} m². Đi một vòng quanh sân là mấy mét?`, (a + b) * 2, `Dài ${s} : ${b} = ${a} m, chu vi (${a} + ${b}) × 2 = ${(a + b) * 2} m.`, { cot: Math.min(8, a), hang: Math.min(5, b), mo: true }, [a + b, s - b, (a + b) * 2 + 4], ' m'); }
    const x = int(4, 9), y = int(2, Math.min(6, x - 1)); return num(`Sân dài ${x} m, rộng ${y} m, lát gạch vuông cạnh 50 cm. Cần mấy viên gạch?`, x * y * 4, `Mỗi mét vuông cần 4 viên: ${x} × ${y} × 4 = ${x * y * 4}.`, { cot: Math.min(8, x), hang: Math.min(5, y), do: [x, y] }, [x * y * 2, x * y, x * y * 4 + 8]);
  },
};

/** Tách số cân thành các quả cân 5, 2, 1. */
const quaCan = (n: number) => { const r: number[] = []; for (const q of [10, 5, 2, 1]) while (n >= q && r.length < 6) { r.push(q); n -= q; } return r; };
const TEN_QUA = ['Quả dưa', 'Quả mít', 'Nặng bằng nhau'] as const;
const CAN: Topic = {
  id: 'can-dua', lead: 'Tui cân dưa ngoài chợ không sai', rules: rules(17, 16, 16),
  titles: ['Cân còn lệch', 'Cân đã thăng bằng', 'Bán hàng thật thà', 'Nhấc lên là biết mấy cân', 'Tay cân vàng của chợ'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.5) { const e = one([-1, -1, 1, 1, 0] as const); return chon('Nhìn cân xem quả nào nặng hơn?', TEN_QUA, e < 0 ? TEN_QUA[0] : e > 0 ? TEN_QUA[1] : TEN_QUA[2], e ? 'Bên nào nặng hơn thì trĩu xuống thấp hơn.' : 'Hai bên ngang nhau là nặng bằng nhau.', { trai: ['dua'], phai: ['mit'], lech: e }); }
      const n = int(1, 6); return num('Mỗi quả cân nặng một ki-lô-gam. Quả dưa nặng mấy ki-lô-gam?', n, `Cân thăng bằng, bên kia có ${n} quả cân, nên quả dưa nặng ${n} ki-lô-gam.`, { trai: ['dua'], phai: Array(n).fill(1), lech: 0 }, [], ' kg', 1);
    }
    if (l === 1) {
      if (Math.random() < 0.45) { const n = int(1, 9); return num('Kim đồng hồ cân chỉ mấy ki-lô-gam?', n, `Kim chỉ vào số ${n}, là ${n} ki-lô-gam.`, { trai: ['dua'], phai: [], lech: 0, kim: n }, [], ' kg', 1); }
      const n = int(4, 19); return num('Cân đang thăng bằng. Quả dưa nặng mấy ki-lô-gam?', n, `Cộng các quả cân lại: ${quaCan(n).join(' + ')} = ${n}.`.replace(/: \d+ = /, ': '), { trai: ['dua'], phai: quaCan(n), lech: 0 }, [quaCan(n).length], ' kg', 1);
    }
    const k = int(0, 2);
    if (l === 2) {
      if (k === 0) { const them = int(1, 5), d = int(3, 14); return num('Cân đang thăng bằng. Quả dưa nặng mấy ki-lô-gam?', d, `${d + them} − ${them} = ${d} kg.`, { trai: ['dua', ...quaCan(them)], phai: quaCan(d + them), lech: 0 }, [d + them, d + them * 2], ' kg', 1); }
      if (k === 1) { const n = int(2, 5), d = int(2, 8); return num(`${n} quả dưa nặng bằng nhau, tất cả ${n * d} kg. Mỗi quả nặng mấy ki-lô-gam?`, d, `${n * d} : ${n} = ${d} kg.`, { trai: ['dua', 'dua'], phai: [10, 5], lech: 0 }, [n * d - n, d + n], ' kg', 1); }
      const g = int(1, 4) * 1000 + int(1, 9) * 100; return num(`Quả mít nặng ${Math.floor(g / 1000)} kg ${g % 1000} g. Đổi ra gam là bao nhiêu?`, g, `1 kg = 1000 g, nên được ${g} g.`, { trai: ['mit'], phai: [2, 1], lech: 0 }, [Math.floor(g / 1000) * 100 + g % 1000, g + 1000, Math.floor(g / 10), g + 100], ' g');
    }
    if (k === 0) { const a = int(2, 5), b = int(2, 5); return num(`Một quả mít nặng bằng ${a} quả dưa, một quả dưa nặng bằng ${b} quả cam. Hai quả mít nặng bằng mấy quả cam?`, a * b * 2, `Một quả mít bằng ${a} × ${b} = ${a * b} quả cam, hai quả là ${a * b * 2}.`, { trai: ['mit'], phai: ['dua', 'dua', 'dua'], lech: 0 }, [a * b, a + b, a * b + 2]); }
    if (k === 1) { const d = int(3, 9), m = int(d + 2, 18), S = d + m, T = 2 * d + m; return num(`Dưa và mít nặng ${S} kg. Hai quả dưa như thế và quả mít nặng ${T} kg. Quả mít nặng mấy ki-lô-gam?`, m, `Thêm một quả dưa thì nặng thêm ${T - S} kg, nên mít nặng ${S} − ${d} = ${m} kg.`, { trai: ['dua', 'mit'], phai: quaCan(S), lech: 0 }, [d, S - 2 * d > 0 ? S - 2 * d : S, m + 2], ' kg'); }
    const n = one([3, 9, 9, 8, 7, 27, 20, 12]), r = Math.ceil(Math.log(n) / Math.log(3) - 1e-9); return num(`Có ${n} quả cam giống hệt nhau, chỉ một quả nặng hơn. Dùng cân hai đĩa, cần ít nhất mấy lần cân để chắc chắn tìm ra?`, r, `Chia làm ba phần gần bằng nhau, mỗi lần cân bỏ được hai phần, nên cần ${r} lần.`, { trai: ['cam', 'cam', 'cam'], phai: ['cam', 'cam', 'cam'], lech: 1 }, [r + 1, r + 2, n - 1, Math.floor(n / 2)], '', 1);
  },
};

const BA_MAU: Mau[] = ['đỏ', 'vàng', 'xanh dương'], tenBinh = (m: Mau) => `Bình ${m}`;
const VOI: Topic = {
  id: 'voi-tam', lead: 'Tui đong nước cho voi con tắm', rules: rules(16, 16, 16),
  titles: ['Voi con chưa ướt lưng', 'Voi con được tắm rồi', 'Đong nước không sánh', 'Đong đâu trúng đó', 'Quản tượng tí hon'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.5) { const n = int(1, 9); return num('Nước trong bình tới vạch mấy lít?', n, `Mặt nước ngang vạch số ${n}, là ${n} lít.`, { binh: [{ nuoc: n, max: 10, buoc: 1 }] }, [], ' lít', 1); }
      const v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); while (Math.min(Math.abs(v[0] - v[1]), Math.abs(v[1] - v[2]), Math.abs(v[0] - v[2])) < 2) v.splice(0, 3, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3));
      const nhieu = Math.random() < 0.6, i = v.indexOf(nhieu ? Math.max(...v) : Math.min(...v)); return chon(`Voi con thích bình ${nhieu ? 'nhiều' : 'ít'} nước nhất. Đó là bình nào?`, BA_MAU.map(tenBinh), tenBinh(BA_MAU[i]), `Nước trong bình ${BA_MAU[i]} ${nhieu ? 'cao' : 'thấp'} nhất.`, { binh: v.map((nuoc, j) => ({ nuoc, max: 10, buoc: 0, mau: BA_MAU[j] })) });
    }
    if (l === 1) {
      const k = int(0, 2);
      if (k === 0) { const b = one([2, 5]), n = b * int(1, 9); return num('Nước trong bình tới vạch mấy lít?', n, `Mỗi vạch cách nhau ${b} lít, đếm lên được ${n} lít.`, { binh: [{ nuoc: n, max: b * 10, buoc: b }] }, [n / b, n + b, n - b], ' lít', 1); }
      const a = int(3, 9), b = int(2, a - 1);
      return k === 1 ? num('Hai bình có tất cả mấy lít nước?', a + b, `${a} cộng ${b} là ${a + b} lít.`, { binh: [{ nuoc: a, max: 10, buoc: 1 }, { nuoc: b, max: 10, buoc: 1 }] }, [a - b], ' lít', 1)
        : num('Bình bên trái nhiều hơn bình bên phải mấy lít?', a - b, `${a} bớt ${b} còn ${a - b} lít.`, { binh: [{ nuoc: a, max: 10, buoc: 1 }, { nuoc: b, max: 10, buoc: 1 }] }, [a + b, a], ' lít', 1);
    }
    const k = int(0, 2), pic: VoiPic = { binh: [{ nuoc: 7, max: 10, buoc: 1 }], voi: true };
    if (l === 2) {
      if (k === 0) { const a = int(6, 19), b = int(3, 6); return num(`Voi con mỗi lần tắm hết ${a} lít nước. ${b} lần tắm hết mấy lít?`, a * b, `${a} × ${b} = ${a * b} lít.`, pic, [a + b, a * b + a, a * b - a], ' lít'); }
      if (k === 1) { const x = one([3, 4, 5, 6, 8]), n = int(6, 12); return num(`Bể có ${x * n} lít nước, mỗi xô múc ${x} lít. Múc mấy xô thì cạn bể?`, n, `${x * n} : ${x} = ${n} xô.`, pic, [n + 1, n - 1, n + x], '', 1); }
      const a = int(1, 6), b = int(1, 9) * 100; return num(`Voi uống ${a} lít ${b} ml nước. Đổi ra mi-li-lít là bao nhiêu?`, a * 1000 + b, `1 lít = 1000 ml, nên được ${a * 1000 + b} ml.`, pic, [a * 100 + b, a * 1000 + b / 10, a * 10000 + b], ' ml');
    }
    if (k === 0) { const v = int(8, 18), r = int(2, v - 4), t = int(5, 12); return num(`Mỗi phút vòi chảy vào bể ${v} lít, voi hút ra ${r} lít. Bể ${(v - r) * t} lít đang cạn thì mấy phút đầy?`, t, `Mỗi phút thêm ${v} − ${r} = ${v - r} lít, ${(v - r) * t} : ${v - r} = ${t} phút.`, pic, [t + 2, t - 1, Math.round(((v - r) * t) / v)], ' phút'); }
    if (k === 1) { const [a, b, t] = one([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [20, 30, 12], [5, 20, 4], [12, 24, 8], [10, 40, 8], [9, 18, 6]] as const); return num(`Vòi một chảy ${a} giờ thì đầy bể, vòi hai chảy ${b} giờ mới đầy. Mở cả hai vòi thì mấy giờ đầy bể?`, t, `Mỗi giờ hai vòi chảy được 1/${a} + 1/${b} = 1/${t} bể, nên ${t} giờ thì đầy.`, pic, [a + b, (a + b) / 2, b - a, t + 1], ' giờ', 1); }
    const [a, b] = one([[3, 5], [4, 7], [5, 8], [3, 8], [5, 7]] as const), x = int(1, 3), y = int(1, 3), s = a * x + b * y; return num(`Can to ${b} lít, can nhỏ ${a} lít. Đổ ${y} can to và ${x} can nhỏ vào bể, rồi voi uống ${Math.min(s - 1, a + 1)} lít. Trong bể còn mấy lít?`, s - Math.min(s - 1, a + 1), `${b} × ${y} + ${a} × ${x} − ${Math.min(s - 1, a + 1)} = ${s - Math.min(s - 1, a + 1)} lít.`, pic, [s, a * y + b * x, s - a], ' lít');
  },
};

const tenNgua = (m: Mau) => `Ngựa áo ${m}`, THU = ['thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư'];
const NGUA: Topic = {
  id: 'ngua-dua', lead: 'Tui đoán đúng chú ngựa về đích', rules: rules(17, 17, 17),
  titles: ['Ngựa còn gặm cỏ', 'Ngựa đã chạy đà', 'Phi nước kiệu', 'Phi nước đại', 'Kỵ sĩ của đường làng'],
  one(l) {
    const m = shuffle(MOI_MAU).slice(0, 4);
    if (l === 0) {
      const cho = shuffle([0.16, 0.38, 0.6, 0.82]), xep = m.map((mau, i) => ({ mau, cho: cho[i] })), thu = [...xep].sort((a, b) => b.cho - a.cho).map((x) => x.mau), k = int(0, 3);
      const cau = k === 0 ? 'Con ngựa nào đang chạy đầu tiên?' : k === 3 ? 'Con ngựa nào đang chạy sau cùng?' : `Con ngựa nào đang chạy ${THU[k]}?`; return mix(cau, tenNgua(thu[k]), thu.filter((x) => x !== thu[k]).map(tenNgua), `Ngựa áo ${thu[k]} chạy ${k === 3 ? 'sau cùng' : THU[k]}.`, { ngua: xep });
    }
    if (l === 1) {
      const a = int(2, 9), b = int(2, 9), k = int(0, 2), ng = [{ mau: m[0], cho: 0.1 }];
      if (k === 0) return num('Ngựa chạy hết cả hai đoạn đường là mấy ki-lô-mét?', a + b, `${a} cộng ${b} là ${a + b} ki-lô-mét.`, { ngua: ng, doan: [a, b] }, [Math.abs(a - b), a], ' km', 1);
      if (k === 1 && a !== b) return num('Hai đoạn đường dài hơn nhau mấy ki-lô-mét?', Math.abs(a - b), `${Math.max(a, b)} bớt ${Math.min(a, b)} còn ${Math.abs(a - b)} ki-lô-mét.`, { ngua: ng, doan: [a, b] }, [a + b, Math.max(a, b)], ' km', 1);
      const x = int(3, 9), y = int(0, x - 2); return num('Nhìn cọc số xem ngựa chạy trước hơn ngựa chạy sau mấy cọc?', x - y, `Từ cọc ${y} tới cọc ${x} là ${x - y} cọc.`, { ngua: [{ mau: m[0], cho: x / 10 }, { mau: m[1], cho: y / 10 }], thuoc: true }, [x + y, x], '', 1);
    }
    const v = int(8, 24), t = int(2, 6), k = int(0, 2), pic: NguaPic = { ngua: [{ mau: m[0], cho: 0.62 }, { mau: m[1], cho: 0.3 }] };
    if (l === 2) {
      if (k === 0) return num(`Ngựa chạy mỗi giờ ${v} km. Chạy ${t} giờ được mấy ki-lô-mét?`, v * t, `${v} × ${t} = ${v * t} km.`, pic, [v + t, v * t + v, v * t - v], ' km');
      if (k === 1) return num(`Ngựa chạy ${v * t} km hết ${t} giờ. Mỗi giờ chạy được mấy ki-lô-mét?`, v, `${v * t} : ${t} = ${v} km.`, pic, [v + t, v * t - t, v + 2], ' km');
      const km = int(1, 8), me = int(1, 9) * 100; return num(`Đường đua dài ${km} km ${me} m. Đổi ra mét là bao nhiêu?`, km * 1000 + me, `1 km = 1000 m, nên được ${km * 1000 + me} m.`, pic, [km * 100 + me, km * 1000 + me / 10, km * 10000 + me], ' m');
    }
    const u = v + int(3, 9);
    if (k === 0) return num(`Hai ngựa cách nhau ${(u + v) * t} km, chạy lại gần nhau, mỗi giờ ${u} km và ${v} km. Mấy giờ thì gặp?`, t, `Mỗi giờ gần thêm ${u} + ${v} = ${u + v} km, ${(u + v) * t} : ${u + v} = ${t} giờ.`, pic, [t + 1, t - 1, t + 2, t + 3], ' giờ', 1);
    if (k === 1) return num(`Ngựa trước cách ngựa sau ${(u - v) * t} km. Ngựa sau chạy ${u} km một giờ, ngựa trước ${v} km một giờ. Mấy giờ thì đuổi kịp?`, t, `Mỗi giờ gần thêm ${u} − ${v} = ${u - v} km, ${(u - v) * t} : ${u - v} = ${t} giờ.`, pic, [t + 1, t - 1, t + 2, t + 3], ' giờ', 1);
    const w = one([12, 18, 24, 30, 36]), ph = one([10, 20, 30, 40, 50]); return num(`Ngựa chạy mỗi giờ ${w} km. Chạy ${ph} phút được mấy ki-lô-mét?`, (w * ph) / 60, `Mỗi 10 phút chạy ${w / 6} km, ${ph} phút chạy ${(w * ph) / 60} km.`, pic, [(w * ph) / 10, w - ph / 10, (w * ph) / 60 + 2, w / 6], ' km', 1);
  },
};

const phutChu = (p: number) => (p < 60 ? `${p} phút` : p % 60 ? `${Math.floor(p / 60)} giờ ${p % 60} phút` : `${p / 60} giờ`);
const CU: Topic = {
  id: 'cu-dem', lead: 'Tui canh giờ cho cú mèo đúng', rules: rules(18, 16, 16),
  titles: ['Cú mèo ngủ gật', 'Cú thức được nửa đêm', 'Canh giờ không sót', 'Thức trắng vẫn tính đúng', 'Bạn canh đêm của cú'],
  one(l) {
    if (l === 0) {
      if (Math.random() < 0.5) { const h = int(1, 11), n = int(1, Math.min(5, 12 - h)); return num('Cú mèo thức từ giờ bên trái tới giờ bên phải. Cú thức mấy tiếng?', n, `Từ ${h} giờ tới ${h + n} giờ là ${n} tiếng.`, { a: [h, 0], b: [h + n, 0] }, [h, h + n], ' tiếng', 1); }
      const h = int(1, 11), sau = Math.random() < 0.6 || h < 2; const r = sau ? h + 1 : h - 1; return mix(sau ? 'Một tiếng nữa cú mèo đi ngủ. Lúc đó là mấy giờ?' : 'Cú mèo dậy trước giờ này một tiếng. Lúc đó là mấy giờ?', gio(r, 0), [gio(h, 0), gio(sau ? h - 1 : h + 1, 0), gio(r + 2, 0), gio(r + 6, 0)], `${gio(h, 0)} ${sau ? 'thêm' : 'bớt'} một tiếng là ${gio(r, 0)}.`, { a: [h, 0] });
    }
    if (l === 1) {
      const h = int(1, 9), p = one([30, 30, 60, 90, 90, 120, 150]), m0 = one([0, 0, 30]), cuoi = h * 60 + m0 + p; return mix('Từ giờ bên trái tới giờ bên phải là bao lâu?', phutChu(p), shuffle([p + 30, p - 30, p + 60, p + 90]).filter((x) => x > 0).map(phutChu), `Từ ${gio(h, m0)} tới ${gio(Math.floor(cuoi / 60), cuoi % 60)} là ${phutChu(p)}.`, { a: [h, m0], b: [Math.floor(cuoi / 60), cuoi % 60] });
    }
    const k = int(0, 2);
    if (l === 2) {
      if (k === 0) { const a = int(7, 11), b = int(1, 6); return num(`Cú gác từ ${a} giờ tối tới ${b} giờ sáng. Cú gác mấy tiếng?`, 12 - a + b, `Tới nửa đêm là ${12 - a} tiếng, thêm ${b} tiếng nữa là ${12 - a + b}.`, { a: [a, 0], b: [b, 0] }, [Math.abs(a - b), a + b, 12 - a + b + 2], ' tiếng', 1); }
      const h = int(1, 10), m = one([5, 10, 15, 20, 25, 35, 40, 45, 50]), p = one([15, 20, 25, 35, 40, 45, 50, 55, 70]), c = m + p;
      if (k === 1) return mix(`Lúc này là ${gio(h, m)}. ${p} phút nữa cú gọi bạn, lúc đó là mấy giờ?`, gio(h, c), [gio(h, c + 10), gio(h + 1, c), gio(h, c - 10), gio(h, c + 5)], `${m} + ${p} = ${c} phút, nên là ${gio(h, c)}.`, { a: [h, m] });
      return mix('Từ giờ bên trái tới giờ bên phải là bao lâu?', phutChu(p), shuffle([p + 10, p - 10, p + 5, p + 60, p - 5]).map(phutChu), `Từ ${gio(h, m)} tới ${gio(h, c)} là ${phutChu(p)}.`, { a: [h, m], b: [h + Math.floor(c / 60), c % 60] });
    }
    if (k === 0) { const h = int(4, 10), giay = one([1, 2, 3, 5]) * (h - 1), n = int(h + 1, 12); return num(`Đồng hồ đánh ${h} tiếng hết ${giay} giây. Đánh ${n} tiếng thì hết mấy giây?`, (giay / (h - 1)) * (n - 1), `${h} tiếng có ${h - 1} khoảng nghỉ, mỗi khoảng ${giay / (h - 1)} giây. ${n} tiếng có ${n - 1} khoảng.`, { a: [n, 0] }, [(giay / (h - 1)) * n, giay + n - h, Math.round((giay / h) * n)], ' giây'); }
    if (k === 1) { const n = one([2, 3, 4, 5, 6, 10]), h = int(2, 11), p = n * h; return mix(`Đồng hồ mỗi giờ chạy nhanh ${n} phút, chỉnh đúng lúc nửa đêm. Khi nó chỉ ${gio(h, p)} thì giờ đúng là mấy giờ?`, gio(h, 0), [gio(h, p * 2), gio(h, -p), gio(h, n), gio(h, p - n)], `Sau ${h} giờ nó nhanh ${h} × ${n} = ${p} phút, nên giờ đúng là ${gio(h, 0)}.`, { a: [h + Math.floor(p / 60), p % 60] }); }
    const h = int(1, 12), nua = Math.random() < 0.5, g = Math.abs((h % 12) * 30 + (nua ? 15 - 180 : 0)), r = Math.min(g, 360 - g); return num(`Lúc ${nua ? `${h} giờ 30` : `${h} giờ`}, góc nhỏ giữa hai kim đồng hồ là mấy độ?`, r, `Mỗi số cách nhau 30 độ${nua ? ', kim giờ đi thêm 15 độ' : ''}, nên góc là ${r} độ.`, { a: [h, nua ? 30 : 0] }, [r + 15, r - 15, r + 30, r - 30], '°');
  },
};

export const TEN_THU = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const thu = (i: number) => TEN_THU[((i % 7) + 7) % 7], SO_NGAY = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], CON_GIAP = ['Tý, con chuột', 'Sửu, con trâu', 'Dần, con hổ', 'Mão, con mèo', 'Thìn, con rồng', 'Tỵ, con rắn', 'Ngọ, con ngựa', 'Mùi, con dê', 'Thân, con khỉ', 'Dậu, con gà', 'Tuất, con chó', 'Hợi, con lợn'];
const LICH: Topic = {
  id: 'boc-lich', lead: 'Tui đếm đúng ngày tới Tết', rules: rules(17, 17, 17),
  titles: ['Bóc nhầm mấy tờ', 'Nhớ thứ nhớ ngày', 'Tính lịch rành rẽ', 'Cuốn lịch biết đi', 'Người giữ lịch của làng'],
  one(l) {
    const t = int(0, 6), thang = int(1, 12), ngay = int(1, 27), khac = (r: number) => shuffle([1, 2, 3, 4, 5, 6]).map((d) => thu(r + d));
    if (l === 0) {
      const k = int(0, 2);
      if (k === 2) return num('Nhìn tờ lịch. Ngày mai là ngày mấy?', ngay + 1, `Ngày ${ngay} rồi tới ngày ${ngay + 1}.`, { thu: t, ngay, thang }, [ngay, ngay - 1], '', 1);
      return k ? mix('Nhìn tờ lịch. Ngày mai là thứ mấy?', thu(t + 1), [thu(t - 1), ...khac(t + 1)], `Sau ${thu(t).toLowerCase()} là ${thu(t + 1).toLowerCase()}.`, { thu: t, ngay, thang }) : mix('Nhìn tờ lịch. Hôm qua là thứ mấy?', thu(t - 1), [thu(t + 1), ...khac(t - 1)], `Trước ${thu(t).toLowerCase()} là ${thu(t - 1).toLowerCase()}.`, { thu: t, ngay, thang });
    }
    if (l === 1) {
      const k = int(0, 2);
      if (k === 0) { const n = int(2, 4); return mix(`Nhìn tờ lịch. ${['Hai', 'Ba', 'Bốn'][n - 2]} ngày nữa là thứ mấy?`, thu(t + n), [thu(t + n - 1), thu(t + n + 1), ...khac(t + n)], `Đếm tiếp từ ${thu(t).toLowerCase()}, được ${thu(t + n).toLowerCase()}.`, { thu: t, ngay, thang }); }
      if (k === 1) { const n = int(1, 20); return num('Nhìn tờ lịch. Đúng một tuần nữa là ngày mấy?', n + 7, `Một tuần có 7 ngày: ${n} cộng 7 là ${n + 7}.`, { thu: t, ngay: n, thang }, [n + 6, n + 8, n + 5], '', 1); }
      const th = one([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), d = SO_NGAY[th - 1]; return chon('Tháng trên tờ lịch có mấy ngày?', ['28 ngày', '30 ngày', '31 ngày'], `${d} ngày`, `Tháng ${th} có ${d} ngày.`, { ngay: '?', thang: th });
    }
    const k = int(0, 2);
    if (l === 2) {
      if (k === 0) { const a = int(1, 9), d = int(8, 20); return mix(`Hôm nay là ngày ${a}. Ngày ${a + d} cùng tháng là thứ mấy?`, thu(t + d), [thu(t + d + 1), thu(t + d - 1), ...khac(t + d)], `Cách ${d} ngày, là ${Math.floor(d / 7)} tuần${d % 7 ? ` và ${d % 7} ngày` : ''}, nên là ${thu(t + d).toLowerCase()}.`, { thu: t, ngay: a, thang }); }
      if (k === 1) { const w = int(2, 8), d = int(1, 6); return num(`Còn ${w} tuần ${d} ngày nữa là Tết. Đó là mấy ngày?`, w * 7 + d, `${w} × 7 + ${d} = ${w * 7 + d} ngày.`, { thu: t, ngay, thang }, [w * 7, w + d, w * 7 - d], ' ngày'); }
      const th = one([1, 3, 4, 5, 6, 7, 8, 9, 10, 11]), a = int(15, 28), b = int(2, 20), r = SO_NGAY[th - 1] - a + b; return num(`Từ ngày ${a} tháng ${th} tới ngày ${b} tháng ${th + 1} là mấy ngày?`, r, `Hết tháng ${th} còn ${SO_NGAY[th - 1] - a} ngày, thêm ${b} ngày là ${r}.`, { ngay: a, thang: th }, [r + 1, r - 1, r + 2], ' ngày');
    }
    if (k === 0) { const d = int(30, 160); return mix(`Hôm nay là ${thu(t).toLowerCase()}. ${d} ngày nữa là thứ mấy?`, thu(t + d), [thu(t + d + 1), thu(t + d - 1), ...khac(t + d)], `${d} : 7 dư ${d % 7}, đếm thêm ${d % 7} ngày là ${thu(t + d).toLowerCase()}.`, { thu: t, ngay, thang }); }
    if (k === 1) { const n = int(1950, 2080), g = (n - 4) % 12; return mix(`Năm 2026 là năm Ngọ, con ngựa. Năm ${n} là năm con gì?`, CON_GIAP[g], shuffle([1, 2, 3, 6, 9, 10, 11]).map((d) => CON_GIAP[(g + d) % 12]), `Cứ 12 năm lại quay về con giáp cũ, nên năm ${n} là năm ${CON_GIAP[g]}.`, { ngay: '?', thang: 1 }); }
    const a = int(1, 28), th = int(3, 9), th2 = th + int(2, 3), b = int(1, 28); let r = SO_NGAY[th - 1] - a + b; for (let i = th; i < th2 - 1; i++) r += SO_NGAY[i]; return num(`Từ ngày ${a} tháng ${th} tới ngày ${b} tháng ${th2} là mấy ngày?`, r, `Cộng số ngày còn lại của tháng ${th}, các tháng ở giữa và ${b} ngày của tháng ${th2}, được ${r}.`, { ngay: a, thang: th }, [r + 1, r - 1, r + 2], ' ngày');
  },
};

export const TEN_DEN: Record<Den, string> = { sao: 'Đèn ông sao', ca: 'Đèn cá chép', keoquan: 'Đèn kéo quân', trang: 'Đèn mặt trăng' };
const MOI_DEN = Object.keys(TEN_DEN) as Den[];
const DEN: Topic = {
  id: 'ruoc-den', lead: 'Tui xếp đèn rước Trung thu đúng', rules: rules(15, 16, 16),
  titles: ['Đèn còn chưa thắp', 'Đoàn rước vào hàng', 'Nhìn ra quy luật', 'Đoán trước được đèn', 'Trưởng đoàn rước đèn'],
  one(l) {
    const [a, b, d, e] = shuffle(MOI_DEN), hoi = (cau: string, r: Den, why: string, day: (Den | null)[]) => mix(cau, TEN_DEN[r], MOI_DEN.filter((x) => x !== r).map((x) => TEN_DEN[x]), why, { day });
    if (l === 0) { const mau = one([[a, b], [a, a, b], [a, b, b], [a, b, d]]), n = mau.length < 3 ? int(4, 5) : 6, day = Array.from({ length: n }, (_, i) => mau[i % mau.length]), r = mau[n % mau.length]; return hoi('Đèn nào đến lượt đi tiếp theo?', r, `Các đèn cứ lặp lại, nên tới lượt ${TEN_DEN[r].toLowerCase()}.`, [...day, null]); }
    if (l === 1) { const mau = one([[a, b, d], [a, a, b, d], [a, b, b, d], [a, b, d, e], [a, a, b, b]]), day: (Den | null)[] = Array.from({ length: 8 }, (_, i) => mau[i % mau.length]), cho = int(2, 6), r = day[cho]!; day[cho] = null; return hoi('Chỗ có dấu hỏi là đèn nào?', r, `Nhìn các đèn lặp lại thì thấy thiếu ${TEN_DEN[r].toLowerCase()}.`, day); }
    const na = int(1, 3), nb = int(1, 3), nd = int(1, 2), ck = na + nb + nd, vong = [...Array<Den>(na).fill(a), ...Array<Den>(nb).fill(b), ...Array<Den>(nd).fill(d)], day = Array.from({ length: 8 }, (_, i) => vong[i % ck]), k = int(0, 2);
    if (l === 2) {
      if (k < 2) { const n = int(14, 45); return hoi(`Đoàn rước đi mãi theo quy luật này. Đèn thứ ${n} là đèn nào?`, vong[(n - 1) % ck], `Cứ ${ck} đèn thì lặp lại. ${n} : ${ck} dư ${n % ck}, nên giống đèn thứ ${n % ck || ck}.`, day); }
      const x = int(2, 9), q = int(3, 8), so = [0, 1, 2, 3].map((i) => x + i * q + (i * (i - 1)) / 2), r = x + 4 * q + 6; return num('Số tiếp theo trên hàng đèn là số nào?', r, `Mỗi lần cộng thêm nhiều hơn lần trước 1: ${so.slice(1).map((v, i) => v - so[i]).join(', ')}, rồi ${q + 3}.`, { day: [a, a, a, a, null], so: [...so, null] }, [r - 1, so[3] + q, r + 2]);
    }
    if (k === 0) { const n = int(5, 9) * ck + int(1, ck - 1), r = Math.floor(n / ck) * na + Math.min(na, n % ck); return num(`Đoàn rước có ${n} đèn theo quy luật này. Có mấy ${TEN_DEN[a].toLowerCase()}?`, r, `${n} : ${ck} = ${Math.floor(n / ck)} dư ${n % ck}. Mỗi vòng ${na} đèn, vòng cuối thêm ${Math.min(na, n % ck)}, được ${r}.`, { day }, [Math.floor(n / ck) * na, r + na, r - 1]); }
    const x = int(1, 6), y = int(2, 7);
    if (k === 1) { const so = [x, y]; while (so.length < 5) so.push(so[so.length - 1] + so[so.length - 2]); const r = so[4] + so[3]; return num('Số tiếp theo trên hàng đèn là số nào?', r, `Mỗi số bằng tổng hai số đứng trước: ${so[3]} + ${so[4]} = ${r}.`, { day: [a, a, a, a, a, null], so: [...so, null] }, [so[4] * 2 - so[3], r + 1, r - 2]); }
    const nh = int(2, 3), c = int(1, 4), so = [x]; while (so.length < 4) so.push(so[so.length - 1] * nh + c); const r = so[3] * nh + c; return num('Số tiếp theo trên hàng đèn là số nào?', r, `Mỗi số gấp ${nh} lần số trước rồi thêm ${c}: ${so[3]} × ${nh} + ${c} = ${r}.`, { day: [b, b, b, b, null], so: [...so, null] }, [so[3] * nh, r + c, so[3] * 2 - so[2]]);
  },
};

const tenBi = (m: Mau) => `Màu ${m}`, KHA_NANG = ['Chắc chắn được', 'Có thể được', 'Không thể được'] as const;
const phanSo = (t: number, m: number) => { let a = t, b = m; while (b) [a, b] = [b, a % b]; return `${t / a}/${m / a}`; };
const BOC: Topic = {
  id: 'boc-bi', lead: 'Tui đoán trúng màu bi trong túi', rules: rules(15, 16, 16),
  titles: ['Bốc hú họa', 'Đoán được vài viên', 'Biết đường mà đoán', 'Tính trước khi bốc', 'Nhà tiên tri bi ve'],
  one(l) {
    const m = shuffle(MOI_MAU);
    if (l === 0) {
      if (Math.random() < 0.6) { const n = shuffle([int(5, 7), int(1, 3), int(1, 3)]), i = n.indexOf(Math.max(...n)); return mix('Nhắm mắt bốc một viên bi. Dễ trúng màu nào nhất?', tenBi(m[i]), [0, 1, 2, 3].filter((x) => x !== i).map((x) => tenBi(m[x])), `Bi màu ${m[i]} nhiều nhất nên dễ trúng nhất.`, { bi: n.map((v, j) => [m[j], v]) }); }
      const n = [int(2, 4), int(2, 4), int(1, 3)]; return mix('Trong túi không có bi màu nào?', tenBi(m[3]), [0, 1, 2].map((x) => tenBi(m[x])), `Tìm khắp túi không thấy viên nào màu ${m[3]}.`, { bi: n.map((v, j) => [m[j], v]) });
    }
    if (l === 1) {
      const k = int(0, 2);
      if (k === 0) { const loai = int(0, 2), bi: [Mau, number][] = loai === 0 ? [[m[0], int(4, 8)]] : loai === 1 ? [[m[0], int(1, 4)], [m[1], int(2, 5)]] : [[m[1], int(2, 4)], [m[2], int(2, 4)]]; return chon(`Bốc một viên bi. Có được bi màu ${m[0]} không?`, KHA_NANG, KHA_NANG[loai], loai === 0 ? 'Trong túi chỉ có một màu đó nên chắc chắn được.' : loai === 1 ? 'Trong túi có màu đó và cả màu khác nên có thể được.' : 'Trong túi không có màu đó nên không thể được.', { bi }); }
      const n = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4), bi = n.map((v, j) => [m[j], v] as [Mau, number]);
      if (k === 1) { const i = int(0, 3); return num(`Nhìn bảng ghi. Có mấy viên bi màu ${m[i]}?`, n[i], `Cột màu ${m[i]} cao tới số ${n[i]}.`, { bi, bang: true }, n.filter((_, j) => j !== i), '', 1); }
      const nhieu = Math.random() < 0.5, i = n.indexOf(nhieu ? Math.max(...n) : Math.min(...n)); return mix(`Nhìn bảng ghi. Bi màu nào ${nhieu ? 'nhiều' : 'ít'} nhất?`, tenBi(m[i]), [0, 1, 2, 3].filter((x) => x !== i).map((x) => tenBi(m[x])), `Cột màu ${m[i]} ${nhieu ? 'cao' : 'thấp'} nhất.`, { bi, bang: true });
    }
    const k = int(0, 2), n = [int(2, 6), int(2, 6), int(1, 5)], s = n[0] + n[1] + n[2], bi = n.map((v, j) => [m[j], v] as [Mau, number]);
    if (l === 2) {
      if (k === 0) return mix(`Bốc một viên bi. Khả năng trúng màu ${m[0]} là mấy phần?`, phanSo(n[0], s), [phanSo(n[0], s - n[0]), phanSo(n[1], s), phanSo(n[2], s), phanSo(n[0] + 1, s), `1/${s}`, `1/${n[0] + 1}`], `Có ${n[0]} viên màu ${m[0]} trong ${s} viên, là ${phanSo(n[0], s)}.`, { bi });
      const v = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4), bang = v.map((x, j) => [m[j], x] as [Mau, number]), t = v[0] + v[1] + v[2] + v[3];
      if (k === 1) return num('Nhìn bảng ghi. Có tất cả mấy viên bi?', t, `${v.join(' + ')} = ${t}.`, { bi: bang, bang: true }, [t - v[0], t + 2]);
      const [x, y] = v[0] > v[1] ? [0, 1] : [1, 0]; return num(`Bi màu ${m[x]} nhiều hơn bi màu ${m[y]} mấy viên?`, v[x] - v[y], `${v[x]} − ${v[y]} = ${v[x] - v[y]}.`, { bi: bang, bang: true }, [v[x] + v[y], v[x]], '', 1);
    }
    if (k === 0) { const mm = int(2, 3), it = Math.min(...n) >= mm, r = it ? 3 * (mm - 1) + 1 : n.reduce((a, x) => a + Math.min(x, mm - 1), 0) + 1; return num(`Nhắm mắt bốc, ít nhất mấy viên thì chắc chắn có ${mm} viên cùng màu?`, r, `Xui nhất là mỗi màu mới được ${mm - 1} viên, bốc thêm một viên nữa là đủ: ${r}.`, { bi }, [mm, r + 1, r - 1, s], '', 1); }
    if (k === 1) { const c = int(1, n[0]), r = n[1] + n[2] + c; return num(`Nhắm mắt bốc, ít nhất mấy viên thì chắc chắn có ${c} viên màu ${m[0]}?`, r, `Xui nhất là bốc hết ${n[1] + n[2]} viên màu khác trước, rồi mới tới ${c} viên: ${r}.`, { bi }, [c, r + 1, r - 1, s], '', 1); }
    const a = int(3, 6), b = int(2, 5), d = int(2, 4); return num(`Có ${a} viên bi đỏ, ${b} viên vàng, ${d} viên xanh, viên nào cũng khác nhau. Chọn mỗi màu một viên thì có mấy cách?`, a * b * d, `${a} × ${b} × ${d} = ${a * b * d} cách.`, { bi: [['đỏ', a], ['vàng', b], ['xanh dương', d]] }, [a + b + d, a * b + d, a * b * d + a, a * b]);
  },
};

export const DE_2: Topic[] = [XUONG, DIEU, SAN, CAN, VOI, NGUA, CU, LICH, DEN, BOC];
