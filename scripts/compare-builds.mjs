#!/usr/bin/env node
// Frame-exact comparison of two builds of Villa Solstice (for example the committed reference and
// a rebuilt dist/index.html). Both files are driven with the same scripted input on a virtual clock
// (requestAnimationFrame stepped by hand, Math.random seeded), then screenshots are compared byte
// for byte at fixed checkpoints.
//
//   node scripts/compare-builds.mjs <reference.html> <candidate.html> [--out dir]
//
// Exit code 0 only if every checkpoint is pixel-identical.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const outDir = outIdx >= 0 ? args[outIdx + 1] : null;
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out');
if (files.length !== 2) {
  console.error('usage: node scripts/compare-builds.mjs <reference.html> <candidate.html> [--out dir]');
  process.exit(2);
}

const FRAME_MS = 1000 / 60;

async function launch() {
  const custom = process.env.PLAYTHROUGH_BROWSER_PATH;
  if (custom) return chromium.launch({ headless: true, executablePath: custom });
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return chromium.launch({ headless: true, channel: 'chrome' });
  }
}

const VIRTUAL_CLOCK = () => {
  let now = 0;
  let queue = [];
  window.requestAnimationFrame = (cb) => queue.push(cb);
  window.__frames = (n) => {
    for (let i = 0; i < n; i++) {
      now += 1000 / 60;
      const q = queue;
      queue = [];
      for (const cb of q) cb(now);
    }
  };
  let seed = 12345;
  Math.random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
};

async function capture(browser, file) {
  const context = await browser.newContext({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(VIRTUAL_CLOCK);
  const shots = [];
  const snap = async (name) => {
    await page.evaluate(() => window.__frames(2));
    const buf = await page.screenshot({ animations: 'disabled' });
    shots.push({ name, buf });
  };
  const frames = (n) => page.evaluate((k) => window.__frames(k), n);
  await page.goto(`${pathToFileURL(path.resolve(file)).href}?compat`);
  await page.waitForSelector('#start');
  await frames(90);
  await snap('title');
  await page.locator('#start').click();
  await frames(240);
  await snap('intro, start of terrace');
  await page.keyboard.down('ArrowRight');
  await frames(330);
  await page.keyboard.up('ArrowRight');
  await frames(240);
  await snap('walking, near first hotspot');
  await page.keyboard.press('KeyE');
  await frames(400);
  await snap('hotspot 1 close-up');
  await page.keyboard.press('Escape');
  await frames(120);
  await page.keyboard.down('ArrowRight');
  await frames(880);
  await page.keyboard.up('ArrowRight');
  await frames(240);
  await snap('walking, pool deck');
  await page.keyboard.press('KeyE');
  await frames(400);
  await snap('hotspot 2 close-up');
  await context.close();
  return shots;
}

const browser = await launch();
const [ref, cand] = [await capture(browser, files[0]), await capture(browser, files[1])];
await browser.close();

if (outDir) mkdirSync(outDir, { recursive: true });
let identical = true;
for (let i = 0; i < ref.length; i++) {
  const same = createHash('sha256').update(ref[i].buf).digest('hex') === createHash('sha256').update(cand[i].buf).digest('hex');
  identical &&= same;
  console.log(`${same ? 'IDENTICAL' : 'DIFFERENT'}  ${ref[i].name}`);
  if (outDir) {
    const slug = ref[i].name.replace(/[^a-z0-9]+/gi, '-');
    writeFileSync(path.join(outDir, `${i}-${slug}-reference.png`), ref[i].buf);
    writeFileSync(path.join(outDir, `${i}-${slug}-candidate.png`), cand[i].buf);
  }
}
console.log(identical ? 'BUILDS MATCH' : 'BUILDS DIFFER');
process.exit(identical ? 0 : 1);
