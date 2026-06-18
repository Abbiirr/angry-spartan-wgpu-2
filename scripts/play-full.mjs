// Full end-to-end playthrough of Angry Spartan with Playwright video recording.
// Uses the dev-only hooks (devKillAll / devTeleport / devFillRage) to drive the
// game deterministically: clears combat levels instantly, teleports to finish
// races, etc. — so the run reliably hits Victory within a few minutes.
//
// Output:
//   .playtest/playing/*.png  — milestone screenshots
//   .playtest/video/*.webm   — recorded video of the entire run
//
// Usage:  node scripts/play-full.mjs [url]
//   url default: http://localhost:5174/

import { chromium } from 'playwright';
import { mkdirSync, renameSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_SHOTS = join(ROOT, '.playtest', 'playing');
const OUT_VIDEO = join(ROOT, '.playtest', 'video');
mkdirSync(OUT_SHOTS, { recursive: true });
mkdirSync(OUT_VIDEO, { recursive: true });

const URL = process.argv[2] ?? 'http://localhost:5174/';
const VIEW = { width: 1280, height: 720 };

const log = (...a) => console.log(...a);
const errors = [];
const warnings = [];

async function main() {
  const browser = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      // allow autoplay so menu music doesn't pause our recording
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 1,
    recordVideo: {
      dir: OUT_VIDEO,
      size: VIEW,
    },
  });
  const page = await context.newPage();

  // Console error / warning capture.
  page.on('console', (m) => {
    const t = m.type();
    if (t !== 'error' && t !== 'warning') return;
    const loc = m.location();
    const where = loc?.url ? ` @ ${loc.url.split('/').pop()}:${loc.lineNumber}` : '';
    Promise.all(m.args().map((a) => a.jsonValue().catch(() => '<obj>')))
      .then((args) => {
        const body = args.length
          ? args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')
          : m.text();
        (t === 'error' ? errors : warnings).push(`[${t}] ${body}${where}`);
      })
      .catch(() => (t === 'error' ? errors : warnings).push(`[${t}] ${m.text()}${where}`));
  });
  page.on('pageerror', (err) => errors.push(`[pageerror] ${err.message}`));

  // Helpers ----------------------------------------------------------------
  const state = () => page.evaluate(() => window.__GAME__?.state ?? null);
  const meta = () =>
    page.evaluate(() => {
      const g = window.__GAME__;
      return g ? { renderer: g.renderer, fps: g.fps } : null;
    });
  const shot = async (n) => {
    const p = join(OUT_SHOTS, `${n}.png`);
    await page.screenshot({ path: p });
    log(`    📸 ${n}.png`);
  };
  const tap = async (code, ms = 200) => {
    await page.keyboard.press(code);
    await page.waitForTimeout(ms);
  };
  const hold = async (code, ms) => {
    await page.keyboard.down(code);
    await page.waitForTimeout(ms);
    await page.keyboard.up(code);
  };
  const sceneOf = async () => (await state())?.scene ?? null;
  const waitScene = async (name, t = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < t) {
      if ((await sceneOf()) === name) return true;
      await page.waitForTimeout(120);
    }
    return false;
  };
  const waitUntil = async (pred, t = 30000, what = 'predicate') => {
    const t0 = Date.now();
    while (Date.now() - t0 < t) {
      try {
        if (pred(await state())) return true;
      } catch {
        /* transient scene-swap eval errors */
      }
      await page.waitForTimeout(150);
    }
    log(`  ! waitUntil(${what}) timed out after ${t}ms`);
    return false;
  };
  // Tap Enter until we leave the 'story' scene.
  const advanceStory = async (maxTaps = 16) => {
    for (let i = 0; i < maxTaps; i++) {
      if ((await sceneOf()) !== 'story') break;
      await tap('Enter', 260);
    }
    return await sceneOf();
  };
  const devKillAll = () => page.evaluate(() => window.__GAME__.services.scenes.active.devKillAll());
  const devTeleport = (x) =>
    page.evaluate((xx) => window.__GAME__.services.scenes.active.devTeleport(xx), x);
  const devFillRage = () => page.evaluate(() => window.__GAME__.services.scenes.active.devFillRage());

  // Capture the page's video file path (Playwright generates a temp name).
  const videoRelPath = await page.video()?.path();
  log('Video temp path:', videoRelPath ?? '(none)');

  // -----------------------------------------------------------------------
  // BOOT + MENU
  // -----------------------------------------------------------------------
  log(`\n=== Booting ${URL} ===`);
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__GAME__, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  log('  renderer:', (await meta())?.renderer, 'fps:', (await meta())?.fps);
  log('  state:', JSON.stringify(await state()));
  await shot('00-menu');

  // Wake audio (it usually waits for a user gesture — Enter doubles as one).
  await tap('Enter', 400);
  await waitScene('game-mode');
  await shot('01-game-mode');

  // Choose Normal.
  await tap('Enter', 400);
  await advanceStory();
  // After story we should be on level 1 game.
  if ((await sceneOf()) !== 'game') {
    log('  ! did not reach game scene, currently:', await sceneOf());
    throw new Error('startup failed');
  }
  await page.waitForTimeout(500);
  await shot('02-level1-intro');

  // -----------------------------------------------------------------------
  // LEVEL LOOP
  // -----------------------------------------------------------------------
  const cleared = [];
  for (let step = 0; step < 8; step++) {
    const s = await state();
    if (s.scene !== 'game') {
      log(`  not in game (scene=${s.scene}) — leaving loop`);
      break;
    }
    const lvl = s.level;
    const name = s.levelName;
    const width = s.levelWidth;
    const enemies = s.enemies;
    const isRace = !!s.race;
    log(`\n--- Level ${lvl}: ${name} | width=${width} | enemies=${enemies} | race=${isRace} ---`);

    // A short "playing" montage: walk forward, jump, look at an enemy.
    await page.waitForTimeout(300);
    await hold('KeyD', 600);
    await tap('Space', 250);
    await hold('KeyD', 600);
    await shot(`lvl${lvl}-a-walk`);

    if (isRace) {
      // Race levels: teleport near the end so the camera + finishing logic
      // get to play out naturally (we don't actually want to die to the wall).
      log(`  [race] teleporting near end (x=${width - 40})`);
      await devTeleport(width - 40);
    } else {
      // Combat levels: instantly clear all enemies so the level transition
      // pipeline runs the same way a real clear would.
      log(`  [combat] devKillAll()`);
      await devKillAll();
    }
    await shot(`lvl${lvl}-b-cleared`);

    // Wait for the scene to leave 'game' (advance / story / victory).
    const left = await waitUntil((st) => st.scene !== 'game', 35000, `level ${lvl} advance`);
    const next = await sceneOf();
    log(`  -> next scene: ${next} (advance took: ${left})`);
    cleared.push({ level: lvl, name, next });

    if (next === 'story') {
      await advanceStory();
    } else if (next === 'victory') {
      await page.waitForTimeout(600);
      await shot('zz-victory');
      log('  🏆 VICTORY reached');
      break;
    } else if (next === 'game-over') {
      await page.waitForTimeout(600);
      await shot('zz-gameover');
      log('  ☠️  GAME OVER');
      break;
    } else if (next === 'level-select' || next === 'main-menu') {
      await shot(`zz-${next}`);
      log('  returned to:', next);
      break;
    } else if (next === 'game') {
      // New level loaded.
      await page.waitForTimeout(500);
      await shot(`lvl${lvl + 1}-intro`);
    }
  }

  // -----------------------------------------------------------------------
  // FINAL SCREENSHOT + REPORT
  // -----------------------------------------------------------------------
  log('\n=== Final state ===');
  log(JSON.stringify(await state()));
  log('renderer:', JSON.stringify(await meta()));
  await shot('zz-final');

  // Drain the renderer briefly so the recording picks up the final frame.
  await page.waitForTimeout(800);

  // Close context first — that finalizes the video file.
  await context.close();
  await browser.close();

  // Rename the temp video file to a friendlier name.
  if (videoRelPath && existsSync(videoRelPath)) {
    const finalPath = join(OUT_VIDEO, 'angry-spartan-full-playthrough.webm');
    try {
      renameSync(videoRelPath, finalPath);
      log(`\n✅ Video saved: ${finalPath}`);
    } catch (e) {
      log(`  ! could not rename video (${e.message}); left as: ${videoRelPath}`);
    }
  } else {
    log('  ! no video file was produced');
  }

  log(`\n=== Summary ===`);
  log(`Levels cleared: ${cleared.length}`);
  cleared.forEach((c) => log(`  ✓ Level ${c.level}: ${c.name} -> ${c.next}`));
  log(`Console errors: ${errors.length}`);
  errors.slice(0, 20).forEach((e) => log(`  ! ${e}`));
  log(`Console warnings: ${warnings.length}`);
  warnings.slice(0, 10).forEach((w) => log(`  ? ${w}`));
  log(`Screenshots dir: ${OUT_SHOTS}`);
  log(`Video dir:       ${OUT_VIDEO}`);
}

main().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
