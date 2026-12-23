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
  intro: [JOURNALIST, 'At four, Lorenzo Bellini disappeared from his locked conservatory. Dinner was still scheduled for six.'],
  scene: [JOURNALIST, 'An overturned espresso. A shattered monocle. And that pool of red? Only aperitif.'],
  wetPaint: [JOURNALIST, 'The painter finished at half past two. The terracotta on the rail is still wet.'],
  highTide: [JOURNALIST, 'Since a quarter past three, the only thing above water on the lower pier has been the bell.'],
  funicular: [JOURNALIST, 'Three o’clock. A snapped cable. The car hasn’t moved since.'],
  beat1: [VALENTINA, 'At half past three I took the funicular down. The guests upstairs had begun to sing.'],
  crowd: [VALENTINA, 'Just me, my hat and a very small dog. The dog got off first.'],
  cable: [VALENTINA, 'Well, yes. It was hanging there. Quite useless.'],
  beat2: [VALENTINA, 'I walked down the stone steps instead. I spent a perfectly dry half hour reading on the pier.'],
  tide: [VALENTINA, 'Oh, very well. The waves were coming over the steps.'],
  beat3: [VALENTINA, 'I sat by the pool. I certainly never touched Lorenzo’s balcony rail. Look at my gloves!'],
  paint: [VALENTINA, 'How very persistent that colour is.'],
  glove: [JOURNALIST, 'There it was. The exact terracotta of Lorenzo’s balcony, on the silk of her right glove.'],
  confess: [VALENTINA, 'Very well. At a quarter to four I climbed onto Lorenzo’s balcony. I wanted a contract back.'],
  contract: [VALENTINA, 'He’d put my name on the plans for a singing fountain. A singing fountain, darling!'],
  missing: [VALENTINA, 'But the conservatory was already empty. The aperitif was still swirling on the floor.'],
  latch: [VALENTINA, 'Then I heard it. Beneath the espresso table, a hidden brass floor latch was slowly clicking shut.'],
};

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

  const buttons = () => page.evaluate(() => ['action', 'aside'].map((id) => {
    const b = document.getElementById(id);
    return b.hidden ? null : b.textContent.replace(/^\s*(E|1|2)\s+/, '').trim();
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
    await page.locator(idx === 0 ? '#action' : '#aside').click();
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

    // Three hotspots, in the order a player meets them.
    await walkTo('hotspot 1 (terrace)', 'Examine the balcony', 1);
    await press('hotspot 1', 'Examine the balcony');
    await expectCaption('hotspot 1 scene', LINES.scene);
    await page.waitForTimeout(2500); // let the close-up camera settle for the screenshot
    await shot('2-hotspot');
    await press('hotspot 1', 'Look at the railing');
    await expectCaption('hotspot 1 wet paint', LINES.wetPaint);
    await press('hotspot 1', 'Return to the terrace');

    await walkTo('hotspot 2 (pool deck)', 'Look over the sea wall', 1);
    await press('hotspot 2', 'Look over the sea wall');
    await expectCaption('hotspot 2 high tide', LINES.highTide);
    await press('hotspot 2', 'Return to the terrace');

    await walkTo('hotspot 3 (funicular)', 'Read the station notice', 1);
    await press('hotspot 3', 'Read the station notice');
    await expectCaption('hotspot 3 funicular', LINES.funicular);
    await press('hotspot 3', 'Return to the terrace');

    // Valentina, all three facts known: the button must offer questioning, not just a greeting.
    await walkTo('valentina', 'Question Valentina', -1);
    await press('valentina', 'Question Valentina');

    // Beat 1: aside once, then contradiction.
    await expectCaption('beat 1 alibi', LINES.beat1);
    await page.waitForTimeout(1800); // curtain wipe finishes before the screenshot
    await shot('3-testimony');
    const aside1 = await waitButton('beat 1 aside', 'Was it crowded?');
    await page.locator(aside1 === 0 ? '#action' : '#aside').click();
    await expectCaption('beat 1 aside reply', LINES.crowd);
    const after = await buttons();
    if (after.filter(Boolean).length !== 1 || after.indexOf('The cable snapped at three.') < 0) {
      throw new StepError(`beat 1: after the aside only the contradiction should remain, buttons were ${JSON.stringify(after)}`);
    }
    await press('beat 1 contradiction', 'The cable snapped at three.');
    await expectCaption('beat 1 pivot', LINES.cable);

    // Beat 2 and 3: contradiction only (the aside stays unused).
    await expectCaption('beat 2 alibi', LINES.beat2, 30000);
    await press('beat 2 contradiction', 'The pier was underwater.');
    await expectCaption('beat 2 pivot', LINES.tide);

    await expectCaption('beat 3 alibi', LINES.beat3, 30000);
    await press('beat 3 contradiction', 'May I see your right glove?');
    await expectCaption('beat 3 pivot', LINES.paint);

    // Confession.
    await expectCaption('confession: glove', LINES.glove, 30000);
    for (const [step, line] of [['confess', LINES.confess], ['contract', LINES.contract], ['missing', LINES.missing], ['latch', LINES.latch]]) {
      await press(`confession ${step}`, 'Continue');
      await expectCaption(`confession: ${step}`, line);
    }
    await press('confession end', 'Continue');

    await page.waitForSelector('#ending:not([hidden])', { timeout: 15000 }).catch(() => {
      throw new StepError('ending: "Act I Complete" screen did not appear after the last confession line');
    });
    const ending = await page.evaluate(() => ({
      sub: document.querySelector('#ending .sub').textContent,
      h2: document.querySelector('#ending h2').textContent,
    }));
    if (ending.sub !== 'Act I Complete') throw new StepError(`ending: expected "Act I Complete", got "${ending.sub}"`);
    await page.waitForTimeout(800);
    await shot('4-ending');
    log(`ending ok ("${ending.sub}" / "${ending.h2.replace(/\s+/g, ' ')}")`);

    // Replay returns to the intro caption with a fresh state (first hotspot not yet found).
    await page.locator('#replay').click();
    await expectCaption('replay intro', LINES.intro);
    const hudHidden = await page.evaluate(() => document.getElementById('hud').hidden);
    if (hudHidden) throw new StepError('replay: HUD still hidden after Replay Act I');
    log('replay back at intro caption ok');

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
