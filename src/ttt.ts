/* Tic-tac-toe rules and how the analyst plays. No DOM in here.
   He takes a win when he has one and blocks a row of two, so he never looks careless. Past that he
   plays the best move about two times in three and anything open the rest of the time, which leaves
   room to beat him with a fork. */

export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = readonly Cell[];

export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const EMPTY: Board = [null, null, null, null, null, null, null, null, null];

/** The three winning cells, or null. */
export function winLine(b: Board): readonly [number, number, number] | null {
  return LINES.find(([a, c, d]) => b[a] !== null && b[a] === b[c] && b[a] === b[d]) ?? null;
}

export const full = (b: Board) => b.every((c) => c !== null);
export const open = (b: Board) => b.flatMap((c, i) => (c === null ? [i] : []));
export const place = (b: Board, i: number, m: Mark): Board => b.map((c, j) => (j === i ? m : c));

/** The cell that completes a line for `m` this turn, if there is one. */
function finishes(b: Board, m: Mark): number | null {
  for (const i of open(b)) if (winLine(place(b, i, m))) return i;
  return null;
}

/* Minimax from O's side: +1 he wins, 0 draw, -1 he loses. Sooner wins and later losses score better. */
const seen = new Map<string, number>();
function score(b: Board, turn: Mark, depth: number): number {
  const key = b.map((c) => c ?? "-").join("") + turn;
  const known = seen.get(key);
  if (known !== undefined) return known;
  const w = winLine(b);
  let s: number;
  if (w) s = b[w[0]] === "O" ? 10 - depth : depth - 10;
  else if (full(b)) s = 0;
  else {
    const next = turn === "O" ? "X" : "O";
    const scores = open(b).map((i) => score(place(b, i, turn), next, depth + 1));
    s = turn === "O" ? Math.max(...scores) : Math.min(...scores);
  }
  seen.set(key, s);
  return s;
}

export function bestMoves(b: Board): number[] {
  const scored = open(b).map((i) => ({ i, s: score(place(b, i, "O"), "X", 1) }));
  const top = Math.max(...scored.map((x) => x.s));
  return scored.filter((x) => x.s === top).map((x) => x.i);
}

/** Where he puts his O. `rnd` is Math.random unless a test passes its own. */
export function hisMove(b: Board, rnd: () => number = Math.random): number {
  const pick = (xs: number[]) => xs[Math.floor(rnd() * xs.length)];
  const win = finishes(b, "O");
  if (win !== null) return win;
  const block = finishes(b, "X");
  if (block !== null) return block;
  return rnd() < 0.66 ? pick(bestMoves(b)) : pick(open(b));
}
