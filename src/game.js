// Game state machine, input, HUD text and the fixed-step main loop. Modes: title, resort, testimony, confess, end.

import { AudioEngine } from "./audio.js";
import { Walker } from "./player.js";
import { CLUES, CONFESSION, DIALOGUE, HOTSPOTS, TESTIMONY } from "./story.js";
import { smoothstep } from "./world/primitives.js";
import { renderFrame } from "./stage.js";

const byId = (e) => document.getElementById(e);

for (let e = -8; e <= 8; e++)
  byId(`crest`).insertAdjacentHTML(
    `beforeend`,
    `<path d="M80 23V${e % 2 ? 11 : 3}" transform="rotate(${e * 10} 80 51)"/>`,
  );

{
  let e = document.createElement(`canvas`);
  e.width = e.height = 320;
  let t = e.getContext(`2d`),
    n = t.createImageData(320, 320);
  for (let e = 0; e < n.data.length; e += 4) {
    let t = Math.random() < 0.5 ? 0 : 255;
    n.data.set([t, t, t, 255], e);
  }
  (t.putImageData(n, 0, 0),
    document.body.style.setProperty(`--grain`, `url(` + e.toDataURL() + `)`));
}

const audio = new AudioEngine();

const heldKeys = new Set();

const captionEl = byId(`caption`);

const actionBtn = byId(`action`);

const asideBtn = byId(`aside`);

const choiceBtns = [actionBtn, asideBtn, byId(`opt3`), byId(`opt4`)];

const foundFacts = new Set();

const isTouch =
  matchMedia(`(pointer:coarse)`).matches || navigator.maxTouchPoints > 0;

const newWorldState = () => ({
  p: new Walker(),
  beat: -1,
  tear: 0,
  hide: -1,
  detail: false,
  shot: -1,
  elapsed: 0,
  wipe: 0,
});

const world = newWorldState();

// Game state. mode: title | resort | testimony | confess | end.
let mode = `title`;
let replayReadyAt = 0;

// Seconds left on the current caption line (negative once it has finished).
let lineTimer = 0;

// lineId of the caption on screen.
let currentLine = ``;

// Position in CONFESSION.
let confessionIndex = 0;

// Seconds the player has stood still; after 2.3 s the guide line shows a direction hint.
let idleTime = 0;

// Curtain-wipe timer (0 = no wipe running, 0.96 s total).
let wipe = 0;

// True once the aside has been taken in the current testimony beat.
let asideUsed = false;

// Where the current testimony stands: ask (choices open), wrong (her reply to a wrong clue is
// on screen), right (the Journalist's reply is on screen), pivot (her reaction plays).
let testPhase = `ask`;

// Wrong clues chosen in the current testimony; two or more make the guide line name a place.
let wrongCount = 0;

// This run's questioning, shown on the ending screen: wrong clues and side questions asked.
let wrongTotal = 0;

let asidesAsked = 0;

// Keyboard-highlighted choice in testimony (0-2 = clues, 3 = the joke question).
let choiceIndex = 0;

// x the walker is heading to after a tap or click, or undefined.
let walkTarget;

let hasMoved = false;

// True once the terrace close-up has shown its first line; the clue there is the second step.
let sceneSeen = false;

// True while the notebook panel is open.
let notesOpen = false;

const notesBtn = byId(`notes`);

const notebookEl = byId(`notebook`);

let locationLabel = ``;

const VALENTINA_X = 1285;

const stops = [...HOTSPOTS.map((e) => e.x), VALENTINA_X].sort((e, t) => e - t);

function setText(e, t) {
  e.textContent !== t && (e.textContent = t);
}

function say(e) {
  ((currentLine = e),
    (world.detail = e === `scene`),
    e === `scene` && (sceneSeen = true),
    HOTSPOTS.some((t) => t.fact === e) && foundFacts.add(e));
  let t = audio.say(e);
  ((lineTimer = t.duration),
    (captionEl.children[0].textContent = t.speaker),
    (captionEl.children[1].textContent = t.text),
    captionEl.classList.remove(`show`),
    captionEl.offsetWidth,
    captionEl.classList.add(`show`));
}

function startStory() {
  if (mode === `title` || mode === `end`) {
    try {
      audio.start();
    } catch {
      ((audio.ctx = void 0), (byId(`sound`).hidden = true));
    }
    ((audio.phase = 0),
      Object.assign(world, newWorldState()),
      (mode = `resort`),
      (idleTime = wipe = 0),
      (hasMoved = sceneSeen = false),
      (wrongTotal = asidesAsked = 0),
      (locationLabel = ``),
      closeNotes(),
      foundFacts.clear(),
      stopWalking(),
      (byId(`title`).hidden = byId(`ending`).hidden = true),
      (byId(`hud`).hidden = false),
      say(`intro`),
      refreshUi());
  }
}

// The first clue is the second step of the terrace close-up. A player who walked off after the
// first line has seen the scene but holds no clue: the spot then offers the railing directly.
const railingPending = () => sceneSeen && !foundFacts.has(HOTSPOTS[0].fact);

const clueWord = (n) => n + (n === 1 ? ` clue` : ` clues`);

// Notebook: every found clue with its full line; for a missing one only the place to look.
function renderNotes() {
  let found = foundFacts.size,
    total = HOTSPOTS.length,
    label = `Notebook ` + found + `/` + total;
  (setText(notesBtn, isTouch ? label : `N   ` + label),
    (notesBtn.ariaLabel = `Notebook, ` + found + ` of ` + clueWord(total) + ` found`),
    notesBtn.setAttribute(`aria-expanded`, String(notesOpen)));
  if (!notesOpen) return;
  let html = `<h3>Notebook</h3>`;
  for (let h of HOTSPOTS)
    html += foundFacts.has(h.fact)
      ? `<p><b>` +
        CLUES.find((c) => c.fact === h.fact).label +
        `</b>` +
        DIALOGUE.find((d) => d.lineId === h.fact).text +
        `</p>`
      : `<p class="open"><b>Not found yet</b>Look around ` +
        h.hint.replace(/^The /, `the `) +
        `.</p>`;
  html +=
    found === total
      ? `<p class="next">All three found. Valentina is at the espresso bar.</p>`
      : `<p class="next">Valentina will talk once you hold all three.</p>`;
  notebookEl.dataset.key !== html &&
    ((notebookEl.dataset.key = html), (notebookEl.innerHTML = html));
}

function closeNotes() {
  ((notesOpen = false), (notebookEl.hidden = true), renderNotes());
}

function toggleNotes() {
  if (notesOpen) return closeNotes();
  if (mode !== `resort` || wipe) return;
  (stopWalking(), (notesOpen = true), (notebookEl.hidden = false), renderNotes());
}

function stopWalking() {
  (heldKeys.clear(), (walkTarget = void 0));
}

function currentSpot() {
  let e = world.p.x;
  return Math.abs(e - 1370) < 165
    ? 3
    : HOTSPOTS.findIndex((t) => Math.abs(e - t.x) < 174);
}

function leaveShot() {
  ((world.shot = -1),
    (world.elapsed = idleTime = 0),
    captionEl.classList.remove(`show`),
    audio.interrupt());
}

function enterSpot(e) {
  (stopWalking(),
    e === 3 && foundFacts.size === HOTSPOTS.length
      ? (wipe = 0.001)
      : ((world.shot = e),
        (world.elapsed = 0),
        e === 3
          ? say(`val_brush`)
          : (say(e === 0 && !railingPending() ? `scene` : HOTSPOTS[e].fact),
            e === 1 && audio.ctx && audio.tone(794, 2.4, 0.083))));
}

function beginBeat() {
  (world.beat++,
    (world.elapsed = world.tear = 0),
    (world.shot = -1),
    (choiceIndex = 0),
    (asideUsed = false),
    (testPhase = `ask`),
    (wrongCount = 0),
    (audio.phase = world.beat + 1),
    (mode = `testimony`),
    say(TESTIMONY[world.beat].line));
}

function advanceConfession() {
  ++confessionIndex === CONFESSION.length
    ? ((mode = `end`),
      setText(
        byId(`tally`).children[0],
        `Three stories broken  ·  ` +
          (wrongTotal ? wrongTotal + ` wrong ` + (wrongTotal === 1 ? `clue` : `clues`) : `no wrong clue`),
      ),
      setText(
        byId(`tally`).children[1],
        `Side questions asked  ·  ` + asidesAsked + ` of ` + TESTIMONY.length,
      ),
      (byId(`hud`).hidden = true),
      (byId(`ending`).hidden = false),
      (replayReadyAt = performance.now() + 1000),
      audio.interrupt())
    : say(CONFESSION[confessionIndex]);
}

const JOKE = CLUES.length;

const lastChoice = () => (asideUsed ? JOKE - 1 : JOKE);

function activate(e = choiceIndex) {
  if (!(wipe || world.tear)) {
    if (mode === `title`) return startStory();
    if (mode === `end`) return;
    if (mode === `confess`) advanceConfession();
    else if (mode === `testimony`) {
      let t = TESTIMONY[world.beat];
      if (testPhase !== `ask` || e > lastChoice()) return;
      if (e === JOKE)
        ((asideUsed = true), asidesAsked++, (choiceIndex = 0), say(t.evade));
      else if (CLUES[e].fact === t.fact) ((testPhase = `right`), say(t.reply));
      else ((testPhase = `wrong`), wrongCount++, wrongTotal++, say(t.wrong));
    } else
      world.shot === 0 && currentLine === `scene`
        ? say(HOTSPOTS[0].fact)
        : world.shot >= 0
          ? leaveShot()
          : currentSpot() >= 0 && enterSpot(currentSpot());
    refreshUi();
  }
}

const MOVE_KEYS = [`KeyA`, `ArrowLeft`, `KeyD`, `ArrowRight`];

const KEYS = [
  ...MOVE_KEYS,
  `ArrowUp`,
  `ArrowDown`,
  `Enter`,
  `Space`,
  `KeyE`,
  `Digit1`,
  `Digit2`,
  `Digit3`,
  `Digit4`,
  `Escape`,
  `KeyN`,
];

((window.onkeydown = (e) => {
  let t = e.code;
  if (!KEYS.includes(t)) return;
  if (
    (t === `Enter` || t === `Space`) &&
    e.target instanceof HTMLButtonElement &&
    e.target.matches(`:focus-visible`)
  )
    return;
  if (t === `KeyN`) return void (e.repeat || toggleNotes());
  if (notesOpen) {
    closeNotes();
    if (!MOVE_KEYS.includes(t)) return e.preventDefault();
  }
  if (t === `Escape` && world.shot >= 0) return leaveShot();
  e.preventDefault();
  if (e.repeat || wipe || world.tear) return;
  if (t.startsWith(`Digit`)) {
    let n = +t.slice(5) - 1;
    return mode === `testimony` && activate(n);
  }
  let step = [`KeyD`, `ArrowRight`, `ArrowDown`].includes(t)
    ? 1
    : [`KeyA`, `ArrowLeft`, `ArrowUp`].includes(t)
      ? -1
      : 0;
  if (step && mode === `testimony`)
    choiceIndex = Math.max(0, Math.min(lastChoice(), choiceIndex + step));
  else if (MOVE_KEYS.includes(t)) {
    if (mode === `resort`) {
      (world.shot >= 0 && leaveShot(), (walkTarget = void 0), heldKeys.add(t));
    }
  } else if (t !== `Escape` && !t.startsWith(`Arrow`)) activate();
}),
  (window.onkeyup = (e) => heldKeys.delete(e.code)),
  (window.onblur = stopWalking),
  document.addEventListener(`visibilitychange`, stopWalking));

const canvasEl = document.querySelector(`canvas`);

((canvasEl.onclick = (e) => {
  if (notesOpen) return closeNotes();
  if (wipe || world.tear) return;
  if (mode === `confess` || world.shot >= 0) return activate();
  if (mode !== `resort`) return;
  let t = e.clientX / innerWidth;
  if (currentSpot() >= 0 && Math.abs(t - 0.5) < 0.2) return activate();
  if (walkTarget !== void 0) return stopWalking();
  walkTarget =
    t > 0.5
      ? (stops.find((e) => e - world.p.x > 42) ?? 3150)
      : ([...stops].reverse().find((e) => world.p.x - e > 42) ?? 146);
}),
  (byId(`start`).onclick = startStory),
  // Replay only from the button, and not in the first second after the ending appears.
  (byId(`replay`).onclick = () => performance.now() >= replayReadyAt && startStory()),
  (notesBtn.onclick = () => {
    (notesBtn.blur(), toggleNotes());
  }),
  (notebookEl.onclick = closeNotes),
  (actionBtn.onclick = () => {
    (actionBtn.blur(), notesOpen && closeNotes(), activate(0));
  }),
  (asideBtn.onclick = () => {
    (asideBtn.blur(), activate(1));
  }),
  (choiceBtns[2].onclick = () => {
    (choiceBtns[2].blur(), activate(2));
  }),
  (choiceBtns[3].onclick = () => {
    (choiceBtns[3].blur(), activate(3));
  }),
  (byId(`sound`).onclick = () => {
    (audio.toggle(),
      byId(`waves`).setAttribute(
        `d`,
        audio.muted
          ? `M16 9L22 15M22 9L16 15`
          : `M15.5 9Q18 12 15.5 15 M18.5 6Q24 12 18.5 18`,
      ),
      (byId(`sound`).ariaLabel = audio.muted ? `Enable sound` : `Mute sound`));
  }),
  (byId(`full`).onclick = async () => {
    document.fullscreenElement
      ? await document.exitFullscreen()
      : document.documentElement.requestFullscreen &&
        (await document.documentElement.requestFullscreen());
  }),
  document.fullscreenEnabled || (byId(`full`).hidden = true));

function update(e) {
  if (mode === `title` || mode === `end`) return;
  if (((world.elapsed += e), (lineTimer -= e), wipe)) {
    ((wipe += e),
      (world.wipe = smoothstep(1 - Math.abs(wipe - 0.48) / 0.44)),
      wipe >= 0.48 && mode !== `confess` && mode !== `testimony`
        ? beginBeat()
        : wipe >= 0.48 &&
          world.tear > 0 &&
          ((mode = `confess`),
          (world.hide = world.elapsed = world.tear = 0),
          (world.beat = -1),
          (world.p = new Walker()),
          (audio.phase = 0),
          (confessionIndex = 0),
          say(CONFESSION[0])),
      wipe >= 0.96 && (wipe = 0));
    return;
  }
  if (mode === `testimony`) {
    if (lineTimer <= 0 && testPhase === `wrong`)
      ((testPhase = `ask`), say(TESTIMONY[world.beat].line));
    else if (lineTimer <= 0 && testPhase === `right`)
      ((testPhase = `pivot`),
        (world.tear = 0.001),
        audio.fx(`tear`),
        say(TESTIMONY[world.beat].pivot));
    world.tear > 0 &&
      (world.tear += e) > 3 &&
      lineTimer <= 0 &&
      (world.beat + 1 === TESTIMONY.length ? (wipe = 0.001) : beginBeat());
    return;
  }
  if (mode === `confess`) {
    world.hide = smoothstep((world.elapsed - 2.6) / 2);
    return;
  }
  if (world.shot >= 0) {
    (world.p.update(e, 0, () => {}),
      currentLine === `scene` && lineTimer <= 0 && say(HOTSPOTS[0].fact));
    return;
  }
  lineTimer <= 0 && captionEl.classList.remove(`show`);
  let t =
    Number(heldKeys.has(`KeyD`) || heldKeys.has(`ArrowRight`)) -
    Number(heldKeys.has(`KeyA`) || heldKeys.has(`ArrowLeft`));
  if (walkTarget !== void 0) {
    let e = walkTarget - world.p.x;
    Math.abs(e) < 11 ? (walkTarget = void 0) : (t = Math.sign(e));
  }
  (world.p.update(e, t, () => audio.fx(`step`)),
    Math.abs(world.p.vx) > 4
      ? ((idleTime = 0), (hasMoved = true))
      : (idleTime += e));
}

function refreshUi() {
  let e = world.p.x,
    t = currentSpot(),
    n = world.beat,
    labels = [``, ``, ``, ``],
    r = ``,
    a = ``,
    o = HOTSPOTS.filter((t) => t.start <= e).pop() ?? HOTSPOTS[0],
    s =
      mode === `confess`
        ? `The Confession`
        : n >= 0
          ? TESTIMONY[n].name
          : o.name;
  if (
    (locationLabel !== s &&
      ((locationLabel = s),
      setText(byId(`loc`), s),
      byId(`loc`)
        .getAnimations()
        .forEach((e) => e.cancel()),
      byId(`loc`).animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { opacity: 1, offset: 0.72 },
          { opacity: 0 },
        ],
        3600,
      )),
    mode === `confess`)
  )
    r = `Continue`;
  else if (n >= 0) {
    labels = [...CLUES.map((c) => c.label), asideUsed ? `` : TESTIMONY[n].aside];
    if (wrongCount >= 2) {
      let h = HOTSPOTS.find((s) => s.fact === TESTIMONY[n].fact).hint;
      a = `Think back to ` + h.replace(/^The /, `the `);
    }
  } else if (world.shot >= 0) {
    r =
      currentLine === `scene` ? `Look at the railing` : `Return to the terrace`;
    let found = foundFacts.size,
      total = HOTSPOTS.length;
    if (world.shot === 3)
      a = clueWord(total - found) + ` still to find  ·  ` + found + ` of ` + total + ` in your notebook`;
    else if (currentLine !== `scene`)
      a = `Noted  ·  ` + found + ` of ` + clueWord(total) + ` in your notebook`;
  } else if (
    (t === 3
      ? (r =
          foundFacts.size === HOTSPOTS.length
            ? `Question Valentina`
            : `Meet Contessa Valentina`)
      : t >= 0 &&
        (r = t === 0 && railingPending() ? `Look at the railing` : HOTSPOTS[t].action),
    !hasMoved)
  )
    a = isTouch
      ? `Tap either side to stroll`
      : `Walk with ← and →  ·  Or click either side`;
  else if (idleTime > 2.3 || (!r && foundFacts.size === HOTSPOTS.length)) {
    let t = HOTSPOTS.find((e) => !foundFacts.has(e.fact)),
      n = (t?.x ?? VALENTINA_X) - e;
    if (Math.abs(n) > 174) {
      let e = t?.hint ?? `Valentina at the espresso bar`;
      a = n < 0 ? `←  ` + e : e + `  →`;
    }
  }
  setText(byId(`guide`), a);
  ((notesBtn.hidden = mode !== `resort` || !!wipe),
    notesOpen && notesBtn.hidden ? closeNotes() : renderNotes());
  mode === `testimony` || (labels[0] = r);
  for (let [e, t] of choiceBtns.entries()) {
    let n = labels[e],
      busy = mode === `testimony` && testPhase !== `ask`;
    ((t.hidden = !n || !!wipe || (mode === `testimony` && !!world.tear)),
      t.classList.toggle(`selected`, mode === `testimony` && choiceIndex === e && !isTouch),
      t.classList.toggle(`wait`, busy),
      t.classList.toggle(`joke`, mode === `testimony` && e === JOKE),
      setText(
        t,
        !isTouch && n
          ? (mode === `testimony` ? e + 1 + `   ` : `E   `) + n
          : n,
      ));
  }
}

let lastTime = 0;

let accumulator = 0;

let simTime = 0;

function frame(e) {
  ((accumulator += Math.max(0, Math.min(0.1, (e - lastTime) * 0.001))),
    (lastTime = e));
  let t = 1 / 120;
  for (; accumulator >= t;) (update(t), (simTime += t), (accumulator -= t));
  (mode !== `title` && mode !== `end` && refreshUi(),
    renderFrame(
      world,
      mode,
      innerWidth,
      innerHeight,
      simTime + accumulator,
      accumulator / t,
    ),
    requestAnimationFrame(frame));
}

requestAnimationFrame(frame);
