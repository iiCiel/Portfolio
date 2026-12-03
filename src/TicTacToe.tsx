import { useRef, useState, type RefObject } from "react";
import { EMPTY, full, hisMove, place, winLine, type Board, type Mark } from "./ttt";

/* Tic-tac-toe on the whiteboard wall, against the analyst from the hero scene.
   The visitor writes X in marker blue. He puts a hand on his head and thinks it over (three dots
   come up above him), walks to the square he picked, turns to the wall, hops up to it and circles
   it in marker red (the same circle the board uses for a result), then goes back to his spot. The rules and how well he plays are in ttt.ts; this file is the board and his legs. */

type Phase = "you" | "him" | "won" | "lost" | "draw";

const NAMES = [
  "Top left",
  "Top middle",
  "Top right",
  "Middle left",
  "Centre",
  "Middle right",
  "Bottom left",
  "Bottom middle",
  "Bottom right",
];

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function settle(b: Board): Phase | null {
  const w = winLine(b);
  if (w) return b[w[0]] === "X" ? "won" : "lost";
  return full(b) ? "draw" : null;
}

/* ---------- The analyst's moves. `guy` is the box that travels, its child is the sprite. ---------- */

type Facing = "front" | "back" | "left" | "right" | "think";

function face(guy: HTMLElement, to: Facing, walking = false) {
  const body = guy.firstElementChild;
  if (!body) return;
  body.className = `analyst-body is-${to}${walking ? " is-walking" : ""}`;
}

async function glide(guy: HTMLElement, from: string, to: string, ms: number, easing: string) {
  const a = guy.animate([{ transform: from }, { transform: to }], { duration: ms, easing, fill: "forwards" });
  await a.finished;
  guy.style.transform = to;
  a.cancel();
}

/** Hand on his head, and the three dots come up over him one at a time. About a second. */
async function think(guy: HTMLElement | null) {
  if (!guy) return sleep(900);
  // If he is still walking in from the door, let him arrive first.
  await Promise.all(guy.getAnimations().map((a) => a.finished.catch(() => undefined)));
  guy.classList.add("is-playing");
  guy.style.transform = "none";
  await sleep(260); // the X is still being drawn
  face(guy, "think");
  guy.classList.add("is-thinking");
  await sleep(1050);
  guy.classList.remove("is-thinking");
  face(guy, "front");
}

/** Walk to the square, hop to its height, call `mark` at the top of the hop, come back. */
async function goMark(guy: HTMLElement | null, square: HTMLElement | null, mark: () => void) {
  if (!guy || !square || still()) {
    mark();
    return;
  }

  const g = guy.getBoundingClientRect();
  const s = square.getBoundingClientRect();
  const dx = Math.round(s.left + s.width / 2 - (g.left + g.width / 2));
  const head = g.top + g.height * 0.3;
  const up = Math.round(Math.max(0, head - (s.top + s.height / 2)) + g.height * 0.12);
  const pace = (g.width * 5.5) / 1000; // px per ms: about five and a half body widths a second
  const walk = Math.max(180, Math.abs(dx) / pace);
  const at = `translate(${dx}px, 0)`;
  const top = `translate(${dx}px, ${-up}px)`;

  face(guy, dx < 0 ? "left" : "right", true);
  await glide(guy, "translate(0, 0)", at, walk, "linear");
  face(guy, "back");
  await glide(guy, at, top, 150 + up, "cubic-bezier(0.2, 0.7, 0.3, 1)");
  mark();
  await sleep(340);
  await glide(guy, top, at, 120 + up * 0.8, "cubic-bezier(0.6, 0, 0.9, 0.4)");
  face(guy, dx < 0 ? "right" : "left", true);
  await glide(guy, at, "translate(0, 0)", walk, "linear");
  guy.style.transform = "none";
  face(guy, "front");
}

/** He hops twice when he wins and turns his back when he loses. */
async function react(guy: HTMLElement | null, phase: Phase) {
  if (!guy || still()) return;
  if (phase === "won") return face(guy, "back");
  if (phase !== "lost") return;
  const h = Math.round(guy.getBoundingClientRect().height * 0.22);
  const a = guy.animate(
    [0, -h, 0, -h, 0].map((y) => ({ transform: `translate(0, ${y}px)`, easing: "ease-out" })),
    { duration: 640 },
  );
  await a.finished;
}

/* ---------- The marks ---------- */

function Stroke({ m, ghost = false }: { m: Mark; ghost?: boolean }) {
  return (
    <svg className={`ttt-mark ${ghost ? "ttt-ghost" : `ttt-${m.toLowerCase()}`}`} viewBox="0 0 40 40" aria-hidden="true">
      {m === "X" ? (
        <>
          <path d="M7 7 L33 33" pathLength={1} />
          <path d="M33 7 L7 33" pathLength={1} />
        </>
      ) : (
        <path d="M21 4 C31 4 37 12 36 21 C35 31 28 37 19 36 C10 35 3 28 4 19 C5 10 12 3 24 6" pathLength={1} />
      )}
    </svg>
  );
}

function WinLine({ cells, m }: { cells: readonly [number, number, number]; m: Mark }) {
  const at = (i: number) => [(i % 3) + 0.5, Math.floor(i / 3) + 0.5];
  const [x1, y1] = at(cells[0]);
  const [x2, y2] = at(cells[2]);
  // run a little past the outer squares, the way a struck line does
  const ex = (x2 - x1) * 0.16;
  const ey = (y2 - y1) * 0.16;
  return (
    <svg className={`ttt-win ttt-${m.toLowerCase()}`} viewBox="0 0 3 3" aria-hidden="true">
      <path d={`M${x1 - ex} ${y1 - ey} L${x2 + ex} ${y2 + ey}`} pathLength={1} />
    </svg>
  );
}

/* ---------- The board ---------- */

export function TicTacToe({ actor }: { actor: RefObject<HTMLDivElement | null> }) {
  const [board, setBoard] = useState<Board>(EMPTY);
  const [phase, setPhase] = useState<Phase>("you");
  const [tally, setTally] = useState({ you: 0, him: 0, games: 0 });
  const squares = useRef<(HTMLButtonElement | null)[]>([]);
  const game = useRef(0); // goes up on every new game, so a move still in the air from the last one is dropped
  const endedAt = useRef(0);

  const over = phase === "won" || phase === "lost" || phase === "draw";
  const line = over ? winLine(board) : null;

  function finish(p: Phase) {
    endedAt.current = Date.now();
    setPhase(p);
    setTally((t) => ({ you: t.you + (p === "won" ? 1 : 0), him: t.him + (p === "lost" ? 1 : 0), games: t.games + 1 }));
    void react(actor.current, p);
  }

  function again() {
    actor.current?.classList.remove("is-thinking");
    game.current += 1;
    setBoard(EMPTY);
    setPhase("you");
    if (actor.current) face(actor.current, "front");
  }

  async function choose(i: number) {
    // A click on the finished board starts the next game, but not the second half of a double click on the last square.
    if (over) return Date.now() - endedAt.current > 900 ? again() : undefined;
    if (phase !== "you" || board[i]) return;
    const mine = place(board, i, "X");
    setBoard(mine);
    const done = settle(mine);
    if (done) return finish(done);

    setPhase("him");
    const id = game.current;
    const j = hisMove(mine);
    await think(actor.current);
    if (id !== game.current) return;
    await goMark(actor.current, squares.current[j], () => {
      if (id === game.current) setBoard(place(mine, j, "O"));
    });
    if (id !== game.current) return;
    const then = settle(place(mine, j, "O"));
    if (then) finish(then);
    else setPhase("you");
  }

  const say =
    phase === "him"
      ? "His move."
      : phase === "won"
        ? "You win."
        : phase === "lost"
          ? "He wins."
          : phase === "draw"
            ? "A draw."
            : board.some(Boolean) || tally.games > 0
              ? "Your move."
              : "Your move. You are X.";

  return (
    <div className="ttt" data-phase={phase}>
      <p className="ttt-say">
        <span aria-live="polite">{say}</span>
        {over && (
          <button type="button" className="ttt-again" onClick={again}>
            Play again
          </button>
        )}
      </p>
      <div className="ttt-board" role="group" aria-label="Tic-tac-toe against the analyst. You are X, he is O.">
        {board.map((c, i) => (
          <button
            key={i}
            type="button"
            className="ttt-cell"
            ref={(el) => {
              squares.current[i] = el;
            }}
            onClick={() => void choose(i)}
            aria-label={`${NAMES[i]}: ${c === "X" ? "your X" : c === "O" ? "his O" : "empty"}`}
            aria-disabled={phase === "him" || (!over && c !== null)}
          >
            {c ? <Stroke m={c} /> : <Stroke m="X" ghost />}
          </button>
        ))}
        {line && <WinLine cells={line} m={board[line[0]] as Mark} />}
      </div>
      {tally.games > 0 && (
        <p className="ttt-score">
          <span>You {tally.you}</span>
          <span>Him {tally.him}</span>
        </p>
      )}
    </div>
  );
}
