# Design: the office

The page is set inside Cyber Office, the game at the top of it. Nothing here is a
generic theme: the colours, the type, the furniture and the whiteboard marks are
the game's own, taken from its source (`cyber-office: src/scenes/TitleScene.js`,
`src/art/`).

**Why.** The strongest thing Soliman has made is a game about the job he is
applying for. So the portfolio opens on that game's desk, lets a visitor play it
without leaving, and uses its world for everything else. The two looks this
category always ships (the dark neon hacker terminal, and the cream paper
"case file" this page used to be) are both avoided.

**The three grounds**
- Whiteboard `--board` with marker blue `--blue` headings: the reading sections.
- Carpet `--carpet` (the game's floor tile, at 3x): the facts band and the footer.
- Dusk `--dusk` with paper text and the teal hard shadow: the game's title screen,
  used for the Cyber Office section, Contact and the game window.

**Type**
- VT323, the game's in-world font, for every heading, label and date.
- Atkinson Hyperlegible Next for reading text. It is drawn so that 0/O and 1/l/I
  can't be mistaken for each other, which is the same problem phishing analysis
  is about.

**One accent: amber `--amber`.** In the game it is the lanyard and the magnet on
"today". Here it is the Play button, the badge strap and the magnet beside anything
still going on. Nothing else is amber.

**Whiteboard marks keep the game's meaning**
- Yellow magnet: current (jobs "to now", certs in progress).
- Green tick: done (certs earned).
- Red marker, circled: a result (competition placings), the way the game circles a grade.
- Links are marker blue and turn marker red under the pointer, as rota rows do.

**Pixels**
- Sprites are exported from the game at native size and scaled by whole numbers
  only (`--u`: 3px in section heads, 6px in the hero and contact scenes) with
  `image-rendering: pixelated`. Never scale one by a fraction.
- No border-radius. Buttons and the badge get stepped corners from four
  zero-blur shadows. The one curve on the page is the red marker circle.
- Section heads carry a piece of office furniture as their marker
  (desk, rack, coffee machine, meeting table, bookshelf).

**Motion: three moments, nothing else**
- On load the analyst walks in to the desk (the game's own walk cycle) and turns
  to face the visitor.
- Play Cyber Office grows the monitor into a full-window game (`<dialog>` plus an
  iframe of the live game, same origin). Below 960px wide, on touch, or in a short
  window the same link just opens the game.
- The game on the wall (below): he only moves when the visitor has made a move.
- All three are off with reduced motion (the O then just appears).

**Tic-tac-toe on the wall** (`src/TicTacToe.tsx`, rules in `src/ttt.ts`; asked for
by Soliman, 2026-12-02: "I can place X and then he will move and he will place the O")
- It is drawn in marker on the whiteboard wall like everything else: the visitor's X
  in marker blue, his O the red circle a result gets, a struck line through three.
- After each X he thinks for a second (a hand on his head and three dots in a boxy
  bubble), walks to the square, turns to the wall, hops to its height, circles it and
  walks back. He turns his back when he loses and hops twice when he wins.
- The grid hangs so its bottom row is at his head height. Three layouts, all in CSS
  (the code measures where the square is, so it doesn't care):
  - 80rem and wider: the grid is on the right of the wall at his scale (a square is
    about as wide as he is, up to as tall), the desk sits left of it and he stands
    between the two. Soliman, on a wide screen: "he is much larger than the X and O
    game ... move them to the left a bit and make it larger and make it on the right".
    The row runs past the page's right margin into the spare wall, so on a big screen
    the monitor keeps its size; on a laptop it is narrower than it used to be. The
    plant is left out here to give that width to the monitor.
  - 64rem to 80rem: no room for that, so the grid stays small at the bottom of the
    text column, just left of where he stands.
  - One column: on the wall above the left end of the monitor, and he stands on top
    of the monitor.
- He takes a win, blocks a row of two, and otherwise plays the best move two times in
  three: a visitor who sets up a fork can beat him. Don't make him perfect.
- The thinking pose is the one frame not exported from the game: frame 10 of
  `assets/sprites/player.png`, redrawn from the front frame with the same palette.

**Don't add:** gradients, glows, blur, rounded cards, icon libraries, a second
accent colour, fade-in-on-scroll, uppercase tracked labels, or art that isn't from
the game.

**Facts.** Every line of copy comes from Soliman's master resume notes or the
project repos (`src/content.ts`, `src/projects.ts`). Don't add numbers, employers
or certs that aren't in those.
