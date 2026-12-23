# Villa Solstice

The Vanished Host: a browser Act I prototype (Three.js, no server).

**Play:** open `index.html` in a browser. It is the built, self-contained game (script, styles and fonts inline). Add `?compat` to force the software canvas renderer.

**Edit:** the game source is in `src/` (see the map in [docs/factory/FACTORY.md](docs/factory/FACTORY.md)). Story text is in `src/story.js`.

```sh
npm ci                  # Node 20+; installs the pinned three, vite and playwright-core
npm run build           # writes dist/index.html (self-contained)
npm run playthrough     # scripted Act I run on dist/index.html (desktop 1280x800 and mobile 390x844 touch)
./scripts/check.sh      # structure, licence notices and JavaScript syntax of index.html and dist/index.html
cp dist/index.html index.html   # publish the build as the playable reference
```

`npm run playthrough` needs a Chromium. It uses a Playwright-managed one if installed (`npx playwright-core install chromium`), otherwise system Google Chrome, or the binary in `PLAYTHROUGH_BROWSER_PATH`.

Clue sheet and open story findings: [docs/story/act1-clues.md](docs/story/act1-clues.md).

[Agent guide](AGENTS.md) · [Factory rules](docs/factory/FACTORY.md) · [Product](docs/product/PRODUCT.md) · [Go to market](docs/product/GTM.md)
