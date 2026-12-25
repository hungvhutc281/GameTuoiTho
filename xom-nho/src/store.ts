// Tiến trình lưu ngay trên máy người chơi, không gửi đi đâu.
import type { KY_VAT, Part } from './content.ts';

type Four = [number, number, number, number];
export interface Save {
  /** Kỷ lục theo tên trò. */
  bests: Record<string, number>;
  /** Số lần chơi và số lần thắng ở từng mức, khóa là "choi/tat-lon". */
  tries: Record<string, Four>;
  wins: Record<string, Four>;
  muted: boolean;
  madeForReal: Record<string, boolean>;
  /** Độ nới tay ở mức Siêu khó, xem ease(). */
  ease: Record<string, number>;
}

const KEY = 'xom-nho-v2';
const empty = (): Save => ({ bests: {}, tries: {}, wins: {}, muted: false, madeForReal: {}, ease: {} });

function read(): Save {
  try {
    const old = JSON.parse(localStorage.getItem('xom-nho-v1') ?? '{}'); // bản trước khi chia bốn mức
    const s = { ...empty(), muted: !!old.muted, madeForReal: old.madeForReal ?? {} };
    return { ...s, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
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
  if (level === 3 && part !== 'choi') save.ease[part] = Math.min(1.9, Math.max(0.15, ease(part) * (won ? 0.88 : 1.0228)));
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
