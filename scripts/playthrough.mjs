#!/usr/bin/env node
// Scripted Act I playthrough for Villa Solstice (headless Chromium, ?compat software renderer).
//
//   node scripts/playthrough.mjs [file.html] [--viewport desktop|mobile|all] [--shots dir]
//
// Default file: dist/index.html. Default viewport: all (1280x800 keyboard, 390x844 touch).
// Exit code 0 only if every step's expected caption/label appeared within its timeout.
//
// The expected texts below are an independent oracle copied from the committed reference
// build, so the same script can run against the old bundle and against the rebuilt file.

import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const JOURNALIST = 'The Journalist';
const VALENTINA = 'Contessa Valentina';

const LINES = {
  intro: [JOURNALIST, 'By four, Lorenzo Bellini had vanished from his locked conservatory. Dinner was still scheduled for six.'],
  scene: [JOURNALIST, 'An overturned espresso. A shattered monocle. And that pool of red? Only aperitif.'],
  wetPaint: [JOURNALIST, 'The painter finished at half past two. The terracotta on the rail is still wet.'],
  highTide: [JOURNALIST, 'Since a quarter past three, the only thing above water on the lower pier has been the bell.'],
  funicular: [JOURNALIST, 'Three o’clock. A snapped cable. The car hasn’t moved since.'],
  brush: [VALENTINA, 'You’re writing about Lorenzo? Take a turn about the grounds first, darling. I’ll be here.'],
  beat1: [VALENTINA, 'At half past three I took the funicular down. The guests upstairs had begun to sing.'],
  crowd: [VALENTINA, 'Just me, my hat and a very small dog. The dog got off first.'],
  cable: [VALENTINA, 'Well, yes. It was hanging there. Quite useless.'],
  beat2: [VALENTINA, 'I walked down the stone steps instead. I spent a perfectly dry half hour reading on the pier.'],
  tide: [VALENTINA, 'Oh, very well. The waves were coming over the steps.'],
  beat3: [VALENTINA, 'I sat by the pool. I certainly never touched Lorenzo’s balcony rail. Look at my gloves!'],
  paint: [VALENTINA, 'How very persistent that colour is.'],
  replyCable: [JOURNALIST, 'The cable snapped at three.'],
  replyTide: [JOURNALIST, 'The pier was underwater.'],
  replyPaint: [JOURNALIST, 'May I see your right glove?'],
  wrong1: [VALENTINA, 'Fascinating, darling. And what has that to do with the funicular?'],
  wrong2: [VALENTINA, 'Perhaps so. But I was speaking of the pier.'],
  wrong3: [VALENTINA, 'You do wander. We were admiring my gloves.'],
  glove: [JOURNALIST, 'There it was. The exact terracotta of Lorenzo’s balcony, on the silk of her right glove.'],
  confess: [VALENTINA, 'Very well. At a quarter to four I climbed onto Lorenzo’s balcony. I wanted a contract back.'],
  contract: [VALENTINA, 'He’d put my name on the plans for a singing fountain. A singing fountain, darling!'],
  missing: [VALENTINA, 'But the conservatory was already empty. The aperitif was still swirling on the floor.'],
  latch: [VALENTINA, 'Then I heard it. Beneath the espresso table, a hidden brass floor latch was slowly clicking shut.'],
};

// Same three clues, same order, in every testimony. Index 3 is the joke question.
const CLUE_LABELS = ['Wet paint on the balcony rail (2:30)', 'High tide over the pier (3:15)', 'Snapped funicular cable (3:00)'];
const CLUE = { paint: 0, tide: 1, cable: 2 };
const SLOTS = ['#action', '#aside', '#opt3', '#opt4'];

const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 800 }, touch: false },
  mobile: { viewport: { width: 390, height: 844 }, touch: true },
};

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const file = path.resolve(positional[0] ?? path.join(root, 'dist', 'index.html'));
const which = opt('--viewport', 'all');
const shotsDir = opt('--shots', null);

class StepError extends Error {}

async function launch() {
  const custom = process.env.PLAYTHROUGH_BROWSER_PATH;
  if (custom) return chromium.launch({ headless: true, executablePath: custom });
  try {
    return await chromium.launch({ headless: true });
  } catch {
    // No Playwright-managed Chromium installed: fall back to a system Google Chrome.
    return chromium.launch({ headless: true, channel: 'chrome' });
  }
}

async function run(name, browser) {
  const { viewport, touch } = VIEWPORTS[name];
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const t0 = Date.now();
  const log = (msg) => console.log(`  [${name} ${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s] ${msg}`);

  const caption = () => page.evaluate(() => {
    const el = document.getElementById('caption');
    return { speaker: el.children[0].textContent, text: el.children[1].textContent, shown: el.classList.contains('show') };
  });

  async function expectCaption(step, [speaker, text], timeout = 20000) {
    const deadline = Date.now() + timeout;
    let last = null;
    while (Date.now() < deadline) {
      last = await caption();
      if (last.speaker === speaker && last.text === text) return;
      await page.waitForTimeout(100);
    }
    throw new StepError(`${step}: expected caption "${text}" by ${speaker}, last caption was "${last?.text}" by ${last?.speaker}`);
  }

  const buttons = () => page.evaluate(() => ['action', 'aside', 'opt3', 'opt4'].map((id) => {
    const b = document.getElementById(id);
    return b.hidden ? null : b.textContent.replace(/^\s*(E|1|2|3|4)\s+/, '').trim();
  }));

  async function waitButton(step, label, timeout = 20000) {
    const deadline = Date.now() + timeout;
    let last = [];
    while (Date.now() < deadline) {
      last = await buttons();
      const idx = last.indexOf(label);
      if (idx >= 0) return idx;
      await page.waitForTimeout(80);
    }
    throw new StepError(`${step}: expected button "${label}" within ${timeout / 1000}s, buttons were ${JSON.stringify(last)}`);
  }

  async function press(step, label) {
    const idx = await waitButton(step, label);
    await page.locator(SLOTS[idx]).click();
    log(`${step}: pressed "${label}"`);
  }

  // Walk toward a button label. Desktop holds an arrow key; touch taps the screen edge.
  async function walkTo(step, label, dir) {
    const deadline = Date.now() + 90000;
    const key = dir > 0 ? 'ArrowRight' : 'ArrowLeft';
    if (!touch) await page.keyboard.down(key);
    try {
      while (Date.now() < deadline) {
        if ((await buttons()).includes(label)) return;
        if (touch) await page.touchscreen.tap(dir > 0 ? viewport.width * 0.9 : viewport.width * 0.1, viewport.height * 0.5);
        await page.waitForTimeout(touch ? 250 : 60);
      }
    } finally {
      if (!touch) await page.keyboard.up(key);
    }
    throw new StepError(`${step}: never reached the spot with button "${label}" within 90s (buttons: ${JSON.stringify(await buttons())})`);
  }

  async function shot(label) {
    if (!shotsDir) return;
    mkdirSync(shotsDir, { recursive: true });
    await page.screenshot({ path: path.join(shotsDir, `${name}-${label}.png`) });
  }

  try {
    await page.goto(`${pathToFileURL(file).href}?compat`);
    await page.waitForSelector('#start');
    const title = await page.evaluate(() => ({
      h1: document.querySelector('h1').textContent,
      sub: document.querySelector('#title .sub').textContent,
      start: document.getElementById('start').textContent.trim(),
    }));
    if (title.h1 !== 'Villa Solstice' || title.sub !== 'The Vanished Host' || title.start !== 'Begin Story') {
      throw new StepError(`title: unexpected title screen ${JSON.stringify(title)}`);
    }
    await page.waitForTimeout(1500);
    await shot('1-title');
    log('title screen ok');

    await page.locator('#start').click();
    await expectCaption('intro', LINES.intro);
    log('intro caption ok');

    // Mute toggle: label flips and flips back.
    const label = () => page.getAttribute('#sound', 'aria-label');
    if ((await label()) !== 'Mute sound') throw new StepError(`mute: expected "Mute sound", got "${await label()}"`);
    await page.locator('#sound').click();
    if ((await label()) !== 'Enable sound') throw new StepError(`mute: expected "Enable sound" after click, got "${await label()}"`);
    await page.locator('#sound').click();
    if ((await label()) !== 'Mute sound') throw new StepError(`mute: expected "Mute sound" after second click, got "${await label()}"`);
    log('mute toggle ok');

    // Notebook: the count is always on screen while walking; the panel lists what is found and where to look.
    const notes = () => page.evaluate(() => {
      const b = document.getElementById('notes'), p = document.getElementById('notebook');
      return { hidden: b.hidden, label: b.textContent.replace(/^\s*N\s+/, '').trim(), open: !p.hidden, text: p.hidden ? '' : p.textContent };
    });
    const guideText = async () => (await page.evaluate(() => document.getElementById('guide').textContent)).replace(/\s+/g, ' ').trim();
    async function expectNotes(step, label) {
      const deadline = Date.now() + 5000;
      let n;
      while (Date.now() < deadline) {
        n = await notes();
        if (!n.hidden && n.label === label) return;
        await page.waitForTimeout(80);
      }
      throw new StepError(`${step}: expected the notebook control to read "${label}", got ${JSON.stringify(n)}`);
    }
    async function expectGuide(step, text) {
      const deadline = Date.now() + 5000;
      let g;
      while (Date.now() < deadline) {
        g = await guideText();
        if (g === text) return;
        await page.waitForTimeout(80);
      }
      throw new StepError(`${step}: expected the guide line "${text}", got "${g}"`);
    }
    const toggleNotes = () => (touch ? page.locator('#notes').tap() : page.keyboard.press('KeyN'));

    // What a first-time player does before the testimony: walks off the balcony close-up too early,
    // meets Valentina with clues missing, and opens the notebook to see what is left.
    async function firstTimerDetour() {
      await expectNotes('start', 'Notebook 0/3');
      await walkTo('hotspot 1 (terrace)', 'Examine the balcony', 1);
      await press('hotspot 1', 'Examine the balcony');
      await expectCaption('hotspot 1 scene', LINES.scene);
      await page.waitForTimeout(2500); // let the close-up camera settle for the screenshot
      await shot('2-hotspot');
      // Leave before the railing (Escape; an arrow key does the same). No clue yet.
      await page.keyboard.press('Escape');
      const b = await waitButton('hotspot 1 left early', 'Look at the railing');
      if ((await caption()).shown) throw new StepError('hotspot 1 left early: the close-up caption should be gone after Escape');
      await expectNotes('hotspot 1 left early', 'Notebook 0/3');
      await page.waitForTimeout(600);
      await shot('2b-railing-pending');
      // One step back to the clue: no second pass through the scene line.
      await page.locator(SLOTS[b]).click();
      await expectCaption('hotspot 1 wet paint in one step', LINES.wetPaint, 3000);
      await expectGuide('hotspot 1 noted', 'Noted · 1 of 3 clues in your notebook');
      await expectNotes('hotspot 1 noted', 'Notebook 1/3');
      await press('hotspot 1', 'Return to the terrace');
      log('balcony left early: "Look at the railing" gives the clue in one step');

      // Valentina with two clues missing: she brushes the player off and the guide line says how many are left.
      await walkTo('valentina early', 'Meet Contessa Valentina', 1);
      await press('valentina early', 'Meet Contessa Valentina');
      await expectCaption('valentina early', LINES.brush);
      await expectGuide('valentina early', '2 clues still to find · 1 of 3 in your notebook');
      await toggleNotes();
      const n = await notes();
      const want = [CLUE_LABELS[CLUE.paint], LINES.wetPaint[1], 'Look around the lower cove.', 'Look around the funicular station.', 'Valentina will talk once you hold all three.'];
      const spoil = [CLUE_LABELS[CLUE.tide], CLUE_LABELS[CLUE.cable], LINES.highTide[1], LINES.funicular[1], 'Look around the conservatory balcony.'];
      if (!n.open || want.some((t) => !n.text.includes(t)) || spoil.some((t) => n.text.includes(t))) {
        throw new StepError(`notebook: expected the found clue with its line and only places for the rest, got ${JSON.stringify(n)}`);
      }
      const boxes = await page.evaluate(() => {
        const rect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
        return {
          panel: rect(document.getElementById('notebook')),
          below: [document.getElementById('caption'), ...['action', 'aside', 'opt3', 'opt4'].map((id) => document.getElementById(id)).filter((x) => !x.hidden)].map(rect),
          button: rect(document.getElementById('notes')), w: innerWidth, h: innerHeight,
        };
      });
      const p = boxes.panel;
      if (p.top < 0 || p.left < 0 || p.right > boxes.w || p.bottom > boxes.h) throw new StepError(`notebook: panel outside the viewport ${JSON.stringify(p)}`);
      if (boxes.below.some((r) => r.top < p.bottom)) throw new StepError(`notebook: panel covers the caption or a choice ${JSON.stringify(boxes)}`);
      if (boxes.button.left < 0 || boxes.button.right > boxes.w || (touch && boxes.button.bottom - boxes.button.top < 44)) throw new StepError(`notebook: control too small or off screen ${JSON.stringify(boxes.button)}`);
      await page.waitForTimeout(700);
      await shot('2c-notebook');
      if (touch) await page.locator('#notebook').tap(); else await page.keyboard.press('KeyN');
      if ((await notes()).open) throw new StepError('notebook: still open after closing it');
      await expectCaption('valentina early: caption kept while the notebook was open', LINES.brush, 500);
      await press('valentina early', 'Return to the terrace');
      log('notebook: count, found clue, places for the missing ones, layout ok');
    }

    async function toFirstTestimony({ terraceDone = false } = {}) {
      if (!terraceDone) {
        await expectNotes('start', 'Notebook 0/3');
        await walkTo('hotspot 1 (terrace)', 'Examine the balcony', 1);
        await press('hotspot 1', 'Examine the balcony');
        await expectCaption('hotspot 1 scene', LINES.scene);
        await press('hotspot 1', 'Look at the railing');
        await expectCaption('hotspot 1 wet paint', LINES.wetPaint);
        await press('hotspot 1', 'Return to the terrace');
      }

      await walkTo('hotspot 2 (pool deck)', 'Look over the sea wall', 1);
      await press('hotspot 2', 'Look over the sea wall');
      await expectCaption('hotspot 2 high tide', LINES.highTide);
      await press('hotspot 2', 'Return to the terrace');

      await walkTo('hotspot 3 (funicular)', 'Read the station notice', 1);
      await press('hotspot 3', 'Read the station notice');
      await expectCaption('hotspot 3 funicular', LINES.funicular);
      await expectGuide('hotspot 3 noted', 'Noted · 3 of 3 clues in your notebook');
      await press('hotspot 3', 'Return to the terrace');
      await expectNotes('all found', 'Notebook 3/3');

      // Valentina, all three facts known: the button must offer questioning, not just a greeting.
      await walkTo('valentina', 'Question Valentina', -1);
      await press('valentina', 'Question Valentina');
    }

    const guide = () => page.evaluate(() => document.getElementById('guide').textContent);
    const joke = (b) => b.filter((x, i) => i === 3 && x).length;

    // The three clues are the same, in the same order, in every testimony; the joke is marked apart.
    async function expectChoices(step, jokeLabel) {
      const b = await waitButton(step, CLUE_LABELS[0]);
      const now = await buttons();
      if (b !== 0 || now.slice(0, 3).join('|') !== CLUE_LABELS.join('|')) {
        throw new StepError(`${step}: expected the three clues in order, buttons were ${JSON.stringify(now)}`);
      }
      if (now[3] !== jokeLabel) throw new StepError(`${step}: expected joke "${jokeLabel}", got ${JSON.stringify(now[3])}`);
      const classes = await page.evaluate(() => ['action', 'aside', 'opt3', 'opt4'].map((id) => document.getElementById(id).className));
      if (!classes[3].includes('joke') || classes.slice(0, 3).some((c) => c.includes('joke'))) {
        throw new StepError(`${step}: the joke must look different from the clues, classes were ${JSON.stringify(classes)}`);
      }
    }

    // Layout: every visible choice and the caption fit on screen without overlap; touch targets >= 44 px.
    async function expectLayout(step) {
      const boxes = await page.evaluate(() => {
        const rect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height }; };
        return {
          caption: rect(document.getElementById('caption')),
          buttons: ['action', 'aside', 'opt3', 'opt4'].map(document.getElementById.bind(document)).filter((b) => !b.hidden).map(rect),
          w: innerWidth, h: innerHeight,
        };
      });
      const all = [boxes.caption, ...boxes.buttons];
      for (const r of all) {
        if (r.top < 0 || r.bottom > boxes.h || r.left < 0 || r.right > boxes.w) throw new StepError(`${step}: element outside the viewport ${JSON.stringify(r)}`);
      }
      const sorted = all.filter((r) => r.h > 0).sort((p, q) => p.top - q.top || p.left - q.left);
      for (let i = 1; i < sorted.length; i++) {
        const p = sorted[i - 1], q = sorted[i];
        const overlaps = q.top < p.bottom - 1 && q.left < p.right - 1 && p.left < q.right - 1;
        if (overlaps) throw new StepError(`${step}: choices/caption overlap ${JSON.stringify([p, q])}`);
      }
      if (touch && boxes.buttons.some((r) => r.h < 44)) throw new StepError(`${step}: a touch choice is under 44 px high ${JSON.stringify(boxes.buttons.map((r) => r.h))}`);
      log(`${step}: layout ok (${boxes.buttons.length} choices, caption ${Math.round(boxes.caption.h)} px)`);
    }

    async function wrongThenAsk(step, clue, wrongLine, aliasLine, shotLabel) {
      await press(step, CLUE_LABELS[clue]);
      await expectCaption(`${step} wrong reply`, wrongLine);
      if (shotLabel) {
        await page.waitForTimeout(700); // caption fade-in done; her reply lasts 3.4 s
        await expectCaption(`${step} wrong reply still on screen`, wrongLine, 500);
        await shot(shotLabel);
      }
      await expectCaption(`${step} testimony again`, aliasLine);
      await expectChoices(`${step} choices again`, await page.evaluate(() => document.getElementById('opt4').textContent.replace(/^\s*4\s+/, '').trim()));
    }

    await firstTimerDetour();
    await toFirstTestimony({ terraceDone: true });

    // Beat 1: two wrong choices (guide line), the joke once, then the cable.
    await expectCaption('beat 1 alibi', LINES.beat1);
    await page.waitForTimeout(1800); // curtain wipe finishes before the screenshot
    await expectChoices('beat 1', 'Was it crowded?');
    if (!(await notes()).hidden) throw new StepError('beat 1: the notebook control belongs to the walk, not the testimony');
    await expectLayout('beat 1');
    await shot('3-testimony');
    if (await guide()) throw new StepError(`beat 1: no guide line expected before a wrong choice, got "${await guide()}"`);
    await wrongThenAsk('beat 1 wrong 1', CLUE.paint, LINES.wrong1, LINES.beat1, '3b-wrong-answer');
    if (await guide()) throw new StepError(`beat 1: no guide line expected after one wrong choice, got "${await guide()}"`);
    await wrongThenAsk('beat 1 wrong 2', CLUE.tide, LINES.wrong1, LINES.beat1);
    const hint = await guide();
    if (hint !== 'Think back to the funicular station') throw new StepError(`beat 1: expected the guide line after two wrong choices, got "${hint}"`);
    await expectLayout('beat 1 with guide line');
    await page.waitForTimeout(700); // caption fade-in done
    await shot('3c-guide-line');
    await press('beat 1 joke', 'Was it crowded?');
    await expectCaption('beat 1 aside reply', LINES.crowd);
    const after = await buttons();
    if (after.slice(0, 3).join('|') !== CLUE_LABELS.join('|') || after[3] !== null) {
      throw new StepError(`beat 1: after the joke the three clues should remain and the joke go, buttons were ${JSON.stringify(after)}`);
    }
    await press('beat 1 cable', CLUE_LABELS[CLUE.cable]);
    await expectCaption('beat 1 reply', LINES.replyCable);
    await expectCaption('beat 1 pivot', LINES.cable);

    // Beat 2: one wrong choice (keyboard digit on desktop), then the tide (arrow keys and Enter on desktop).
    await expectCaption('beat 2 alibi', LINES.beat2, 30000);
    await expectChoices('beat 2', 'What were you reading?');
    if (!touch) {
      await page.keyboard.press('Digit3');
      await expectCaption('beat 2 wrong reply (key 3)', LINES.wrong2);
      await expectCaption('beat 2 testimony again', LINES.beat2);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(150); // the highlight is drawn on the next frame
      const sel = await page.evaluate(() => ['action', 'aside', 'opt3', 'opt4'].findIndex((id) => document.getElementById(id).classList.contains('selected')));
      if (sel !== 1) throw new StepError(`beat 2: ArrowRight should highlight the second choice, highlight is ${sel}`);
      await page.keyboard.press('Enter');
    } else {
      await wrongThenAsk('beat 2 wrong', CLUE.cable, LINES.wrong2, LINES.beat2);
      await press('beat 2 tide', CLUE_LABELS[CLUE.tide]);
    }
    await expectCaption('beat 2 reply', LINES.replyTide);
    await expectCaption('beat 2 pivot', LINES.tide);

    // Beat 3: one wrong choice, then the paint.
    await expectCaption('beat 3 alibi', LINES.beat3, 30000);
    await expectChoices('beat 3', 'Did you see Lorenzo?');
    if (!touch) {
      // The highlight must stay clearly visible on the joke question too (it is dimmer and dashed when idle).
      const look = () => page.evaluate(() => {
        const b = document.getElementById('opt4'), c = getComputedStyle(b);
        return { selected: b.classList.contains('selected'), color: c.color, border: c.borderBottomStyle };
      });
      const idle = await look();
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(150);
      const sel = await look();
      const clue = await page.evaluate(() => getComputedStyle(document.getElementById('opt3')).color);
      if (!sel.selected || sel.color !== 'rgb(255, 255, 255)' || sel.color === idle.color || sel.border !== 'solid') {
        throw new StepError(`beat 3: the highlighted joke question must be white with a solid underline, idle ${JSON.stringify(idle)}, selected ${JSON.stringify(sel)} (clue colour ${clue})`);
      }
      await shot('3d-joke-highlighted');
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
      log('joke highlight visible with arrow keys');
    }
    await wrongThenAsk('beat 3 wrong', CLUE.tide, LINES.wrong3, LINES.beat3);
    await press('beat 3 paint', CLUE_LABELS[CLUE.paint]);
    await expectCaption('beat 3 reply', LINES.replyPaint);
    await expectCaption('beat 3 pivot', LINES.paint);

    // Confession: it must wait for "Continue" and never move on by itself.
    await expectCaption('confession: glove', LINES.glove, 30000);
    await page.waitForTimeout(12000);
    await expectCaption('confession: glove still on screen after 12 s', LINES.glove, 500);
    for (const [step, line] of [['confess', LINES.confess], ['contract', LINES.contract], ['missing', LINES.missing], ['latch', LINES.latch]]) {
      await press(`confession ${step}`, 'Continue');
      await expectCaption(`confession: ${step}`, line);
    }
    await page.waitForTimeout(3000);
    await expectCaption('confession: last line still on screen after 3 s', LINES.latch, 500);
    await press('confession end', 'Continue');

    await page.waitForSelector('#ending:not([hidden])', { timeout: 15000 }).catch(() => {
      throw new StepError('ending: "Act I Complete" screen did not appear after the last confession line');
    });
    const ending = await page.evaluate(() => ({
      sub: document.querySelector('#ending .sub').textContent,
      h2: document.querySelector('#ending h2').textContent,
    }));
    if (ending.sub !== 'Act I Complete') throw new StepError(`ending: expected "Act I Complete", got "${ending.sub}"`);
    // This run: four wrong clues (two in the first testimony, one each in the others) and one side question.
    const tally = () => page.evaluate(() => [...document.getElementById('tally').children].map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
    const firstTally = await tally();
    if (firstTally[0] !== 'Three stories broken · 4 wrong clues' || firstTally[1] !== 'Side questions asked · 1 of 3') {
      throw new StepError(`ending: expected the tally for 4 wrong clues and 1 side question, got ${JSON.stringify(firstTally)}`);
    }
    const endBoxes = await page.evaluate(() => ['#ending .sub', '#ending h2', '#tally', '#replay'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { q, top: r.top, bottom: r.bottom, left: r.left, right: r.right }; }).concat({ q: 'viewport', top: 0, bottom: innerHeight, left: 0, right: innerWidth }));
    const vp = endBoxes.pop();
    for (let i = 0; i < endBoxes.length; i++) {
      const r = endBoxes[i];
      if (r.top < 0 || r.bottom > vp.bottom || r.left < 0 || r.right > vp.right) throw new StepError(`ending: ${r.q} outside the viewport ${JSON.stringify(r)}`);
      if (i && r.top < endBoxes[i - 1].bottom - 1) throw new StepError(`ending: ${r.q} overlaps ${endBoxes[i - 1].q} ${JSON.stringify([endBoxes[i - 1], r])}`);
    }
    log(`ending tally ok (${firstTally.join(' / ')})`);
    await page.waitForTimeout(800);
    await shot('4-ending');
    log(`ending ok ("${ending.sub}" / "${ending.h2.replace(/\s+/g, ' ')}")`);

    // Replay returns to the intro caption with a fresh state (first hotspot not yet found).
    await page.locator('#replay').click();
    await expectCaption('replay intro', LINES.intro);
    const hudHidden = await page.evaluate(() => document.getElementById('hud').hidden);
    if (hudHidden) throw new StepError('replay: HUD still hidden after Replay Act I');
    log('replay back at intro caption ok');

    // Failure case: a player who only presses E from the first testimony must not reach the ending.
    await toFirstTestimony();
    await expectCaption('failure case: beat 1 alibi', LINES.beat1);
    const spam = Date.now() + 30000;
    while (Date.now() < spam) {
      await page.keyboard.press('KeyE');
      await page.waitForTimeout(150);
    }
    const stuck = await page.evaluate(() => ({ ending: !document.getElementById('ending').hidden, loc: document.getElementById('loc').textContent }));
    if (stuck.ending || stuck.loc !== 'The descent') throw new StepError(`failure case: E-only play must stay in the first testimony, got ${JSON.stringify(stuck)}`);
    log('E-only for 30 s: still in the first testimony, no ending');

    // Finish this second run with the right clues and no side question: the tally counts this run only.
    await press('second run cable', CLUE_LABELS[CLUE.cable]);
    await expectCaption('second run beat 1 reply', LINES.replyCable, 30000);
    await expectCaption('second run beat 2 alibi', LINES.beat2, 30000);
    await press('second run tide', CLUE_LABELS[CLUE.tide]);
    await expectCaption('second run beat 3 alibi', LINES.beat3, 30000);
    await press('second run paint', CLUE_LABELS[CLUE.paint]);
    await expectCaption('second run glove', LINES.glove, 30000);
    // Failure case: a player who presses once too often on the confession must stay on the ending.
    // Desktop: Space every 0.3 s, 10 presses in all (5 advance the confession, 5 land on the ending).
    // Touch: tap the picture where the replay button will appear, then tap that point again within 0.3 s.
    const replayPoint = endBoxes.find((b) => b.q === '#replay');
    const px = (replayPoint.left + replayPoint.right) / 2, py = (replayPoint.top + replayPoint.bottom) / 2;
    for (let i = 0; i < (touch ? 6 : 10); i++) {
      if (touch) await page.touchscreen.tap(px, py); else await page.keyboard.press('Space');
      await page.waitForTimeout(300);
    }
    await page.waitForSelector('#ending:not([hidden])', { timeout: 15000 }).catch(() => {
      throw new StepError('second run: the ending did not appear');
    });
    if (!touch) for (const k of ['KeyE', 'Enter', 'Digit1', 'Space']) { await page.keyboard.press(k); await page.waitForTimeout(100); }
    const secondTally = await tally();
    const wrongs = /^Three stories broken · (\d+) wrong clues?$/.exec(secondTally[0]);
    if (!wrongs || +wrongs[1] < 1 || secondTally[1] !== 'Side questions asked · 0 of 3') {
      throw new StepError(`second run: expected a fresh tally (E-only wrong clues, 0 of 3 side questions), got ${JSON.stringify(secondTally)}`);
    }
    log(`second run tally starts fresh (${secondTally.join(' / ')})`);

    // The ending stayed on screen through the extra presses; the replay button needs a deliberate press.
    const staysOn = await page.evaluate(() => ({ ending: !document.getElementById('ending').hidden, focus: document.activeElement && document.activeElement.id }));
    if (!staysOn.ending || staysOn.focus === 'replay') throw new StepError(`ending must stay on screen and not focus the button by itself, got ${JSON.stringify(staysOn)}`);
    log('ending stayed on screen after extra presses, button not focused');
    await page.waitForTimeout(1100);
    if (touch) {
      await page.touchscreen.tap(px, py);
    } else {
      let focused = false;
      for (let i = 0; i < 4 && !focused; i++) {
        await page.keyboard.press('Tab');
        focused = await page.evaluate(() => document.activeElement && document.activeElement.id === 'replay');
      }
      if (!focused) throw new StepError('replay: Tab did not reach the replay button');
      const outline = await page.evaluate(() => getComputedStyle(document.getElementById('replay')).outlineStyle);
      if (outline === 'none') throw new StepError('replay: no visible focus ring on the replay button');
      await page.keyboard.press('Enter');
    }
    await expectCaption('second replay intro', LINES.intro);
    const clean = await page.evaluate(() => ({ ending: !document.getElementById('ending').hidden }));
    if (clean.ending) throw new StepError('replay: ending still visible after replay');
    log('replay by Tab+Enter / tap after the 1 s lock ok');

    if (errors.length) throw new StepError(`page errors: ${errors.slice(0, 3).join(' | ')}`);
    log('PASS');
    return true;
  } catch (e) {
    log(`FAIL ${e instanceof StepError ? e.message : e.stack}`);
    if (errors.length) log(`page errors: ${errors.slice(0, 3).join(' | ')}`);
    try {
      if (shotsDir) await shot('failure');
    } catch {}
    return false;
  } finally {
    await context.close();
  }
}

if (!existsSync(file)) {
  console.error(`File not found: ${file}. Run "npm run build" first or pass a path.`);
  process.exit(2);
}
const names = which === 'all' ? Object.keys(VIEWPORTS) : [which];
if (names.some((n) => !VIEWPORTS[n])) {
  console.error(`Unknown --viewport "${which}" (use desktop, mobile or all)`);
  process.exit(2);
}
console.log(`Playthrough: ${path.relative(process.cwd(), file) || file}`);
const browser = await launch();
let ok = true;
for (const n of names) ok = (await run(n, browser)) && ok;
await browser.close();
console.log(ok ? 'PLAYTHROUGH PASSED' : 'PLAYTHROUGH FAILED');
process.exit(ok ? 0 : 1);
