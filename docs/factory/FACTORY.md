# Villa Solstice factory
Standard: https://github.com/oratioandco/studio-factory/blob/main/README.md.

## Repo map
- src/: editable game source, built with Vite. `index.html` (markup and licence notices), `styles.css` (fonts in `fonts/`), `main.js`.
  - `game.js`: state machine, input, HUD, fixed-step loop. `stage.js`: renderer, camera, lights, `renderFrame`. `story.js`: all story data. `audio.js`, `player.js`.
  - `world/`: scene builders (primitives, props, figures, resort, beats). `render/software-renderer.js`: `?compat` canvas renderer.
- index.html: the built, self-contained playable reference (a copy of `dist/index.html`). Rebuild it, never edit it by hand.
- dist/: build output, gitignored.
- scripts/check.py: structure, licence notice and JavaScript syntax check of `index.html` and `dist/index.html`; no network calls.
- scripts/playthrough.mjs: scripted Act I playthrough (Playwright, headless Chromium, `?compat`).
- scripts/compare-builds.mjs: frame-exact comparison of two builds on a virtual clock.
- docs/story/act1-clues.md: clue sheet, timeline and open story findings.
- docs/playthrough/: screenshots from the last playthrough of the built file.

## Loop and checks
Issue → isolated branch/worktree → `npm ci && npm run build && ./scripts/check.sh && npm run playthrough` → `cp dist/index.html index.html` → PR with Closes #n → human merge. Requires Python 3, Node.js 20+ and a Chromium or Chrome for the playthrough (about 2 to 4 minutes on a laptop with the software renderer).
`./scripts/check.sh` validates the artifacts; `npm run playthrough` proves Act I can be completed from title to "Act I Complete" and replayed. Still manual: WebGL rendering on a real GPU, audio you can hear, fullscreen, real touch hardware. Hosted CI is not configured; the Acer runs the same commands and records the commit/result in the PR.

## Rules
Keep the root `index.html` equal to a fresh `npm run build` of `src/`. Keep font and Three.js licence notices (they live at the end of `src/index.html`). Three.js is a pinned npm dependency. Never deploy Pages, announce, spend, sign or submit without Tobias's approval. Never claim a browser or device test that was not run.
