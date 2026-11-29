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

**Motion: two moments, nothing else**
- On load the analyst walks in to the desk (the game's own walk cycle) and turns
  to face the visitor.
- Play Cyber Office grows the monitor into a full-window game (`<dialog>` plus an
  iframe of the live game, same origin). Below 960px wide, on touch, or in a short
  window the same link just opens the game.
- Both are off with reduced motion.

**Don't add:** gradients, glows, blur, rounded cards, icon libraries, a second
accent colour, fade-in-on-scroll, uppercase tracked labels, or art that isn't from
the game.

**Facts.** Every line of copy comes from Soliman's master resume notes or the
project repos (`src/content.ts`, `src/projects.ts`). Don't add numbers, employers
or certs that aren't in those.
