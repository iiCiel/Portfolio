# Soliman Alktaifan · Portfolio

Live: https://iiciel.github.io/Portfolio/

React 19 + Vite, plain CSS in `src/index.css`. Content lives in `src/content.ts` and `src/projects.ts`; screenshots in `assets/img/` (WebP, full and `-sm` sizes); the pixel sprites in `assets/sprites/` are exported from Cyber Office.

Play Cyber Office opens the live game in place. To point it at a local build of the game instead, set `VITE_GAME_URL` (for example `VITE_GAME_URL=/cyber-office/ npm run build`).

```
npm install
npm run dev
npm run build && npm run preview
```

Pushing to `master` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.
Design decisions: `DESIGN.md`.
