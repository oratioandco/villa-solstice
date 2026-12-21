# Villa Solstice factory
Standard: https://github.com/oratioandco/studio-factory/blob/main/README.md.

## Repo map
- index.html: self-contained, bundled browser prototype, including script, styles and fonts.
- README.md: current starting point; editable upstream source and build toolchain are not present in this repository.
- scripts/check.py: HTML structure and embedded JavaScript syntax check; no network calls.

## Loop and checks
Issue → isolated branch/worktree → `./scripts/check.sh` → PR with Closes #n → human merge. Requires Python 3 and Node.js. The check validates the artifact, not gameplay. Open index.html in a browser and complete Act I, replay, mute and fullscreen before a playable change is accepted.
Acer handles browser/docs work; Apple-specific checks get on:mac for the MacBook Pro. Hosted CI is not configured; the Acer runs the same check and records the commit/result in the PR.

## Rules
Preserve the playable artifact. Recover editable source and its lockfile/build command before making large gameplay changes; do not treat minified bundled code as the source architecture. Keep font and Three.js licence notices. Never deploy Pages, announce, spend, sign or submit without Tobias's approval. Never claim a browser or device test that was not run.
