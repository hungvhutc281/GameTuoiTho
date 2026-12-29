// Tiến trình lưu ngay trên máy người chơi. Chỉ tên, tuổi nhân vật chính và món vừa mở được gửi tới sổ khách, xem so-khach.ts.
import type { MauDieu } from './art/dieu-ve.ts';
import type { KY_VAT, Part } from './content.ts';

type Four = [number, number, number, number];
/** Bốn thanh âm lượng: cả app, tiếng động khi chơi, nhạc và tiếng nền, giọng đọc. */
export type Thanh = 'tong' | 'dong' | 'nhac' | 'giong';
/** Mức lúc mới vào. Tiếng động và nhạc chừa chỗ để ai thích to hơn thì kéo lên. */
export const AM_GOC: Record<Thanh, number> = { tong: 100, dong: 70, nhac: 70, giong: 100 };
/** Một người chơi thật, tự nhập ở bảng hỏi tên, xem ho-ten.ts. */
export interface HoTen { ten: string; tuoi: number }
export interface Save {
  /** Người đầu là nhân vật chính, sau đó là các bạn cùng chơi. `null` là bạn để trống tên. */
  nguoi: (HoTen | null)[];
  /** Mã ngẫu nhiên của máy này trong sổ khách. */
  ma?: string;
  /** Đã bấm nhận tên ở bảng có dòng nói rõ tên, tuổi được gửi đi. Chưa bấm thì không gửi tên. */
  daBao?: boolean;
  /** Kỷ lục theo tên trò. */
  bests: Record<string, number>;
  /** Số lần chơi và số lần thắng ở từng mức, khóa là "choi/tat-lon". */
  tries: Record<string, Four>;
  wins: Record<string, Four>;
  /** Mức của từng thanh âm lượng, từ 0 đến 100, và thanh nào đang tắt. */
  am: Record<Thanh, number>;
  tat: Partial<Record<Thanh, boolean>>;
  madeForReal: Record<string, boolean>;
  /** Độ nới tay ở mức Siêu khó, xem ease(). */
  ease: Record<string, number>;
  /** Trang đang đọc dở của từng chuyện. */
  doc: Record<string, number>;
  /** Trò đã xem cách chơi rồi thì lần sau vào thẳng bảng chọn mức. */
  xem: Record<string, boolean>;
  /** Tập ảnh tuổi thơ của trò Đốt đống rơm: 1 là đã chụp cảnh đó, 2 là nhặt được cả kỷ vật. */
  anh9x?: Record<string, 1 | 2>;
  /** Sổ kỷ niệm: những sự kiện ven đường làng đã dừng lại xem, xem dao/kho-su-kien.ts. */
  kyNiem?: Record<string, 1>;
  /** Con diều sáo từng bạn đã làm, xem games/xuong-dieu.ts. */
  dieu?: (MauDieu | null)[];
  /** Kiểu chơi và mức đã thắng, khóa là "choi/ban-bi/1/3". */
  kieu: Record<string, boolean>;
}

const KEY = 'xom-nho-v2';
const empty = (): Save => ({ nguoi: [], bests: {}, tries: {}, wins: {}, am: { ...AM_GOC }, tat: {}, madeForReal: {}, ease: {}, doc: {}, xem: {}, kieu: {} });

function read(): Save {
  try {
    const old = JSON.parse(localStorage.getItem('xom-nho-v1') ?? '{}'); // bản trước khi chia bốn mức
    const { muted = old.muted, nhac, ...moi } = JSON.parse(localStorage.getItem(KEY) ?? '{}'); // trước khi có thanh kéo thì chỉ có hai nút tắt bật
    return { ...empty(), madeForReal: old.madeForReal ?? {}, tat: { tong: !!muted, nhac: nhac === false }, ...moi };
  } catch {
    return empty(); // trình duyệt chặn lưu trữ: vẫn chơi được, chỉ không nhớ
  }
}

export const save: Save = read();

export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* xem read() */ }
}

export function record(part: Part, id: string, level: number, won: boolean) {
  const key = `${part}/${id}`;
  (save.tries[key] ??= [0, 0, 0, 0])[level]++;
  if (won) (save.wins[key] ??= [0, 0, 0, 0])[level]++;
  if (level === 3 && part !== 'choi' && part !== 'tho') save.ease[part] = Math.min(1.9, Math.max(0.15, ease(part) * (won ? 0.88 : 1.0228)));
  persist();
}

/**
 * Mức Siêu khó tự chỉnh theo từng người: thắng thì lần sau gắt hơn 12%, thua thì nới 2,28%.
 * Hai bước này bù nhau đúng khi thắng 15% (0,88^0,15 x 1,0228^0,85 = 1), nên chơi nhiều lần
 * tỷ lệ thắng của ai cũng về quanh 15%. Nhân vào thời gian hoặc độ rộng cho phép.
 * Dùng chung cho cả thể loại, để giỏi chuyện này thì sang chuyện khác vẫn gặp đúng sức.
 * Trò chơi dân gian không dùng tới: mục tiêu của từng trò đã canh sẵn bằng người chơi mô phỏng.
 */
export const ease = (part: Part) => save.ease[part] ?? 1;

export const wonAt = (part: Part, id: string, level: number) => (save.wins[`${part}/${id}`]?.[level] ?? 0) > 0;
export const wonAny = (part: Part, id: string) => [0, 1, 2, 3].some((l) => wonAt(part, id, l));

/** Đã đủ trò chơi, đồ chơi và chuyện của một kỷ vật. */
export const hasKeep = (k: (typeof KY_VAT)[number]) => wonAny('choi', k.choi) && wonAny('lam', k.lam) && wonAny('chuyen', k.chuyen);

/** Tổng số lần chơi và thắng của một mức, tính trên mọi món. */
export function tally(level: number) {
  const sum = (r: Record<string, Four>) => Object.values(r).reduce((n, v) => n + v[level], 0);
  return { tries: sum(save.tries), wins: sum(save.wins) };
}
