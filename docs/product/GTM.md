# Villa Solstice: go to market

## Venture stages

| Stage | What happens | Exit criterion | Status |
|---|---|---|---|
| Prototype | Recover source and preserve current Act I | Reproducible build produces a playable reference | met (#4 merged): `npm ci && npm run build` reproduces the committed `index.html` byte for byte |
| Validate | Observe an invited playthrough | Completion, confusion and desire to continue recorded | not started |
| MVP | Choose the next story slice from evidence | Clear audience and milestone approved by Tobias | not started |
| Launch | Decide distribution and commercial offer | Rights, device checks, support and explicit release approval | not started |

## Channels and pricing
Undecided. No promotion, outreach, hosting change or new analytics introduced by onboarding.

## Store and legal
Bundled HTML contains font and Three.js notices; preserve them. Full asset provenance still needs an audit before commercial release. No store target, price or rights clearance is claimed.

## Operations
Acer browser/docs work; on:mac for Apple checks. `./scripts/check.sh` checks static structure, licence notices and JavaScript syntax. `npm run playthrough` scripts a full Act I run (desktop and touch viewports, software renderer); GPU rendering, audible audio and real devices stay manual gates. Source is recovered in `src/`; the two story findings in `docs/story/act1-clues.md` are settled (#5); the next step is an invited playthrough (Validate), which has not happened.
