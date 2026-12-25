// Luật ô ăn quan, tách riêng để thử tự động.
// Ô 0-4: người chơi dưới, ô 5: quan bên phải, ô 6-10: người chơi trên, ô 11: quan bên trái.
export type Side = 0 | 1;
export type Dir = 1 | -1;
export interface State { dan: number[]; quan: boolean[]; score: [number, number]; turn: Side; moves: number }
export interface Move { cell: number; dir: Dir }
export type Ev =
  | { t: 'vay' } // hết quân bên mình: bỏ 5 dân ra rải
  | { t: 'boc'; cell: number }
  | { t: 'rai'; cell: number }
  | { t: 'an'; cell: number; diem: number }
  | { t: 'gom'; diem: [number, number] };

const QUAN = 10, MAX_MOVES = 120;
export const isQuan = (i: number) => i === 5 || i === 11;
const next = (i: number, d: Dir) => (i + d + 12) % 12;
const empty = (s: State, i: number) => s.dan[i] === 0 && !s.quan[i];
const own = (side: Side) => (side === 0 ? [0, 1, 2, 3, 4] : [6, 7, 8, 9, 10]);

export const start = (turn: Side = 0): State => ({
  dan: Array.from({ length: 12 }, (_, i) => (isQuan(i) ? 0 : 5)),
  quan: Array.from({ length: 12 }, (_, i) => isQuan(i)),
  score: [0, 0], turn, moves: 0,
});
export const copy = (s: State): State => ({ dan: s.dan.slice(), quan: s.quan.slice(), score: [s.score[0], s.score[1]], turn: s.turn, moves: s.moves });
export const isOver = (s: State) => empty(s, 5) && empty(s, 11);

export function legal(s: State): Move[] {
  const out: Move[] = [];
  for (const cell of own(s.turn)) if (s.dan[cell] > 0) out.push({ cell, dir: 1 }, { cell, dir: -1 });
  return out;
}

/** Đi một nước: đổi thẳng `s`, ghi từng bước vào `ev` để màn hình diễn lại. */
export function apply(s: State, m: Move, ev?: Ev[]) {
  const me = s.turn;
  let i = m.cell, hand = s.dan[i];
  s.dan[i] = 0;
  ev?.push({ t: 'boc', cell: i });
  for (let guard = 0; guard < 400; guard++) {
    while (hand > 0) { i = next(i, m.dir); s.dan[i]++; hand--; ev?.push({ t: 'rai', cell: i }); }
    let n = next(i, m.dir);
    if (!empty(s, n)) {
      if (isQuan(n)) break;
      i = n; hand = s.dan[i]; s.dan[i] = 0; ev?.push({ t: 'boc', cell: i });
      continue;
    }
    while (empty(s, n)) {
      const prey = next(n, m.dir);
      if (empty(s, prey)) break;
      const diem = s.dan[prey] + (s.quan[prey] ? QUAN : 0);
      s.dan[prey] = 0; s.quan[prey] = false; s.score[me] += diem;
      ev?.push({ t: 'an', cell: prey, diem });
      n = next(prey, m.dir);
    }
    break;
  }
  s.moves++;
  s.turn = me === 0 ? 1 : 0;
  if (isOver(s) || s.moves >= MAX_MOVES) finish(s, ev);
  else if (own(s.turn).every((c) => s.dan[c] === 0)) {
    for (const c of own(s.turn)) s.dan[c] = 1;
    s.score[s.turn] -= 5;
    ev?.push({ t: 'vay' });
  }
}

/** Hết quan, tàn dân, thu quân, kéo về. */
function finish(s: State, ev?: Ev[]) {
  const got: [number, number] = [0, 0];
  for (const side of [0, 1] as const) for (const c of own(side)) { got[side] += s.dan[c]; s.dan[c] = 0; }
  // Chỉ xảy ra khi ván kéo quá dài: mỗi bên giữ ô quan bên tay phải mình.
  for (const [side, c] of [[0, 5], [1, 11]] as const) { got[side] += s.dan[c] + (s.quan[c] ? QUAN : 0); s.dan[c] = 0; s.quan[c] = false; }
  s.score[0] += got[0]; s.score[1] += got[1];
  ev?.push({ t: 'gom', diem: got });
}

const value = (s: State, me: Side) => {
  const you = me === 0 ? 1 : 0;
  let side = 0;
  for (const c of own(me)) side += s.dan[c];
  for (const c of own(you)) side -= s.dan[c];
  return s.score[me] - s.score[you] + side * 0.15;
};

function search(s: State, me: Side, depth: number, a: number, b: number): number {
  if (depth === 0 || isOver(s) || s.moves >= MAX_MOVES) return value(s, me);
  const mine = s.turn === me;
  for (const m of legal(s)) {
    const t = copy(s); apply(t, m);
    const v = search(t, me, depth - 1, a, b);
    if (mine) a = Math.max(a, v); else b = Math.min(b, v);
    if (a >= b) break;
  }
  return mine ? a : b;
}

/** Chọn nước đi: nhìn trước `depth` nước, và có `slip` phần trăm số lần đi đại. */
export function think(s: State, depth: number, slip = 0): Move {
  const all = legal(s), me = s.turn;
  if (Math.random() < slip) return all[Math.floor(Math.random() * all.length)];
  let best = all[0], top = -1e9;
  for (const m of all) {
    const t = copy(s); apply(t, m);
    const v = search(t, me, depth - 1, -1e9, 1e9) + Math.random() * 0.01;
    if (v > top) { top = v; best = m; }
  }
  return best;
}
