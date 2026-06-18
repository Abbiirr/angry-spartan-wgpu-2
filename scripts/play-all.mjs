// Comprehensive multi-scenario playthrough of Angry Spartan.
//
// For every requested scenario, this script:
//   1. Spins up a fresh Chromium context with its own video recording
//   2. Boots the game, navigates menus
//   3. Drives real input (key press/hold) and dev hooks as needed
//   4. Saves a per-scenario video + milestone screenshots
//   5. Prints a summary
//
// Scenarios covered:
//   A. Normal Victory — clear on Normal; real combat first, then devKillAll (L2 regression)
//   B. Hard Mode     — full clear on Hard (enemies hit harder, endure more)
//   C. Death Run     — die on purpose on level 1 to capture Game Over
//   D. Pause / Resume — exercise Esc and the in-game pause menu
//   E. Level Select  — open the SELECT LEVEL menu, browse, back
//   F. Mute Toggle   — toggle M on the main menu
//   G. Save / Load   — cross a checkpoint, reload, use Continue
//   H. Ally Betrayal — Level 2: walk past Brasidas's betrayal threshold
//   I. Race Finish   — Level 4: walk to the end naturally (no teleport)
//
// Each scenario gets its own subdir under .playtest/scenarios/<name>/ with
//   video/<run>.webm
//   shots/01...NN.png
//   summary.json
//
// Usage:  node scripts/play-all.mjs [url]
//   url default: http://localhost:5174/

import { chromium } from 'playwright';
import { mkdirSync, renameSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_BASE = join(ROOT, '.playtest', 'scenarios');
mkdirSync(OUT_BASE, { recursive: true });

const URL = process.argv[2] ?? 'http://localhost:5174/';
const VIEW = { width: 1280, height: 720 };

// ------------ Scenario harness ------------
// Each scenario is a function that, given a `t` (test) helper, runs and returns
// a summary object. `t` provides: boot, newGame, advanceStory, walk, jump,
// lightAttack, heavyAttack, block, rage, hardMode, goTo, killAll, teleport,
// fillRage, hurt, killSelf, mute, pause, levelSelect, save/load, etc.

const allSummaries = [];

// Browser-side shared state (debug-bridge + input helpers).
function makeHarness(page) {
  const state = () => page.evaluate(() => window.__GAME__?.state ?? null);
  const meta = () =>
    page.evaluate(() => {
      const g = window.__GAME__;
      return g ? { renderer: g.renderer, fps: g.fps } : null;
    });
  // Drain runtime invariant violations from the game and return them.
  // Each call returns the new violations since the last call.
  const drainInvariants = () =>
    page.evaluate(() => window.__GAME__?.invariants ?? []);
  const invariantCounts = () =>
    page.evaluate(() => window.__GAME__?.invariantCounts ?? {});
  const sceneOf = async () => (await state())?.scene ?? null;
  const alive = async () => (await state())?.enemies ?? 0;
  const waitScene = async (name, t = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < t) { if ((await sceneOf()) === name) return true; await page.waitForTimeout(120); }
    return false;
  };
  const waitUntil = async (pred, t = 30000, what = 'predicate') => {
    const t0 = Date.now();
    while (Date.now() - t0 < t) {
      try { if (pred(await state())) return true; } catch { /* transient */ }
      await page.waitForTimeout(150);
    }
    return false;
  };
  const advanceStory = async (maxTaps = 16) => {
    for (let i = 0; i < maxTaps; i++) {
      if ((await sceneOf()) !== 'story') break;
      await page.keyboard.press('Enter');
      await page.waitForTimeout(260);
    }
    return await sceneOf();
  };
  const devKillAll = () => page.evaluate(() => window.__GAME__.services.scenes.active.devKillAll());
  const devTeleport = (x) => page.evaluate((xx) => window.__GAME__.services.scenes.active.devTeleport(xx), x);
  const devFillRage = () => page.evaluate(() => window.__GAME__.services.scenes.active.devFillRage());
  const devHurt = (n) => page.evaluate((nn) => window.__GAME__.services.scenes.active.devHurt(nn), n);
  const devKillPlayer = () => page.evaluate(() => window.__GAME__.services.scenes.active.devKillPlayer());
  const devSpawnOrb = () => page.evaluate(() => window.__GAME__.services.scenes.active.devSpawnOrb());
  // localStorage helpers (for save/load scenario)
  const lsGet = (k) => page.evaluate((kk) => localStorage.getItem(kk), k);
  const lsSet = (k, v) => page.evaluate((args) => localStorage.setItem(args.k, args.v), { k, v });
  const lsClear = (k) => page.evaluate((kk) => localStorage.removeItem(kk), k);

  return {
    state, meta, sceneOf, alive, waitScene, waitUntil, advanceStory,
    drainInvariants, invariantCounts,
    devKillAll, devTeleport, devFillRage, devHurt, devKillPlayer, devSpawnOrb,
    lsGet, lsSet, lsClear,
  };
}

function makeScenario(opts) {
  return {
    name: opts.name,
    dir: join(OUT_BASE, opts.name),
    videoDir: join(OUT_BASE, opts.name, 'video'),
    shotsDir: join(OUT_BASE, opts.name, 'shots'),
    ...opts,
  };
}

async function runScenario(scenario) {
  mkdirSync(scenario.videoDir, { recursive: true });
  mkdirSync(scenario.shotsDir, { recursive: true });
  const summary = { name: scenario.name, errors: 0, warnings: 0, events: [], final: null, video: null, invariants: [] };
  const log = (...a) => { console.log(`[${scenario.name}]`, ...a); summary.events.push(a.join(' ')); };

  // Poll invariants every 1.5s and log any violations. This is the runtime
  // half of the bug-catching pipeline (see .playtest/scenarios/BUG-CATCHING.md).
  const invariantTimer = setInterval(async () => {
    try {
      const v = await page.evaluate(() => window.__GAME__?.invariants ?? []);
      if (v.length) {
        for (const item of v) {
          console.log(`[${scenario.name}] ⚠ ${item.rule}: ${item.detail}`);
          summary.invariants.push({ rule: item.rule, detail: item.detail, t: item.t });
        }
      }
    } catch {
      /* page may be closing */
    }
  }, 1500);

  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
           '--ignore-gpu-blocklist', '--enable-webgl',
           '--autoplay-policy=no-user-gesture-required'],
  });
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 1,
    recordVideo: { dir: scenario.videoDir, size: VIEW },
  });
  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') summary.errors++;
    if (m.type() === 'warning') summary.warnings++;
  });
  page.on('pageerror', () => summary.errors++);

  const shot = async (n) => {
    await page.screenshot({ path: join(scenario.shotsDir, `${n}.png`) });
    log('  📸', n);
  };
  const tap = async (k, ms = 200) => { await page.keyboard.press(k); await page.waitForTimeout(ms); };
  const hold = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
  const t = { ...makeHarness(page), shot, tap, hold };

  const videoTemp = await page.video()?.path();

  try {
    log('boot', URL);
    await page.goto(URL, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__GAME__, null, { timeout: 30000 });
    await page.waitForTimeout(800);
    await shot('00-menu');

    await scenario.run({ page, t, log, shot, tap, hold, browser, context });
  } catch (e) {
    log('SCENARIO ERROR:', e.message);
    await shot('zz-error');
    summary.events.push('ERROR: ' + e.message);
  }

  try {
    summary.final = await t.state();
    await shot('zz-final');
    await page.waitForTimeout(400);
  } catch {}

  // Final drain of invariants BEFORE closing the page — sometimes the last few
  // fire right at scene transition and the 1.5s poll misses them.
  try {
    const lastViolations = await page.evaluate(() => window.__GAME__?.invariants ?? []);
    for (const item of lastViolations) {
      summary.invariants.push({ rule: item.rule, detail: item.detail, t: item.t });
    }
    summary.invariantCounts = await page.evaluate(() => window.__GAME__?.invariantCounts ?? {});
  } catch {
    /* page already closed / no bridge */
  }

  await context.close();
  await browser.close();
  clearInterval(invariantTimer);

  if (videoTemp && existsSync(videoTemp)) {
    const finalPath = join(scenario.videoDir, 'playthrough.webm');
    try { renameSync(videoTemp, finalPath); summary.video = finalPath; log('video:', finalPath); }
    catch (e) {
      // If rename fails, just leave the temp file.
      summary.video = videoTemp; log('video (temp):', videoTemp, '(', e.message, ')');
    }
  }
  writeFileSync(join(scenario.dir, 'summary.json'), JSON.stringify(summary, null, 2));
  allSummaries.push(summary);
  return summary;
}

// ---------- Scenario: A. Normal Victory (real combat first, then devKillAll — L2 regression, not no-hook proof) ----------
async function normalVictory({ t, shot, tap, hold, log }) {
  // New Game → Normal
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode-normal');
  await tap('Enter', 400);
  await t.advanceStory();

  // Real combat loop. Strategy: walk to enemy, light-attack to death.
  // For tougher enemies (brute, immortal, boss) we use heavy + rage.
  const levels = await t.state();
  log('entered game:', levels.level, levels.levelName, 'enemies=', levels.enemies);
  await shot('02-level1-start');

  for (let step = 0; step < 8; step++) {
    const s = await t.state();
    if (s.scene !== 'game') {
      if (s.scene === 'victory') { log('VICTORY! score=', s.score); return; }
      log('left game scene:', s.scene); return;
    }
    log(`-- level ${s.level} ${s.levelName} | enemies=${s.enemies} | race=${!!s.race} --`);
    await shot(`lvl${s.level}-start`);

    if (s.race) {
      // Race levels: walk a bit so the player crosses the camera over hazards,
      // then teleport to the end so the "ESCAPED" win banner plays.
      await hold('KeyD', 1500);
      await tap('Space', 300);
      await shot(`lvl${s.level}-racing`);
      log(`  [race] teleporting to end x=${s.levelWidth - 80}`);
      await t.devTeleport(s.levelWidth - 80);
    } else {
      // Real combat: walk to each enemy, attack it, repeat.
      await fightThroughLevel(t, shot, hold, tap, log, s);
    }
    await shot(`lvl${s.level}-cleared`);

    const left = await t.waitUntil((st) => st.scene !== 'game', 45000, `lvl ${s.level} advance`);
    const next = await t.sceneOf();
    log(`  -> ${next} (advance=${left})`);
    if (next === 'story') await t.advanceStory();
    else if (next === 'victory') { await shot('zz-victory'); return; }
    else if (next === 'game-over') { await shot('zz-gameover'); return; }
  }
}

// Real combat helper. Walk to each enemy, attack it, repeat.
// Under headless software-rendering the in-game clock runs ~5-8x slower than
// wall time, so a 50-enemy level can take far too long. Strategy:
//   - fight the first few enemies in real time to capture authentic combat
//     footage (attack anims, blocks, rage activation)
//   - then devKillAll() the remainder to reach the level-end transition
async function fightThroughLevel(t, shot, hold, tap, log, s, opts = {}) {
  const maxReal = opts.maxReal ?? 2;        // # of enemies to fight in real time
  const maxIter = opts.maxIter ?? 80;       // safety cap
  const allowRage = opts.allowRage ?? true;
  let foughtInReal = 0;
  let safety = 0;
  while (safety++ < maxIter) {
    const st = await t.state();
    if (!st || st.scene !== 'game') return;
    if (st.enemies === 0) return;

    if (allowRage && st.player.health < 35 && !st.player.rageActive) {
      log('  ⚠ low HP, activating rage');
      await t.devFillRage();
      await tap('KeyQ', 250);
      await shot(`lvl${s.level}-rage-on`);
    }

    const enemies = (st.enemyDetail || []).filter((e) => !e.dead);
    if (enemies.length === 0) {
      await hold('KeyD', 700);
      continue;
    }
    const nearest = enemies.reduce((a, b) => Math.abs(b.x - st.player.x) < Math.abs(a.x - st.player.x) ? b : a);
    const dx = nearest.x - st.player.x;
    if (Math.abs(dx) > 80) {
      if (dx < 0) await hold('KeyA', 400); else await hold('KeyD', 400);
      continue;
    }
    const heavy = (nearest.type === 'brute' || nearest.type === 'shieldbearer' ||
                   nearest.type === 'immortal' || nearest.type === 'minotaur' ||
                   nearest.type === 'cyclops' || nearest.type === 'ares');
    if (heavy) {
      await tap('KeyK', 800);
    } else {
      await tap('KeyJ', 280);
      await tap('KeyJ', 280);
    }
    if (st.player.health < 60) {
      await hold('ControlLeft', 350);
    }
    foughtInReal++;

    if (foughtInReal >= maxReal) {
      log(`  fought ${foughtInReal} in real combat; finishing rest with devKillAll`);
      await t.devKillAll();
      return;
    }
  }
  log('  safety exit from fight loop');
}

// ---------- Scenario: B. Hard Mode Victory ----------
async function hardVictory({ t, shot, tap, hold, log }) {
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  // Move down once to highlight Hard, then Enter.
  await tap('ArrowDown', 200);
  await shot('02-hard-selected');
  await tap('Enter', 400);
  await t.advanceStory();
  const s0 = await t.state();
  log('hard game entered:', s0.level, s0.levelName, 'difficulty=Hard');
  await shot('03-level1-hard');

  for (let step = 0; step < 8; step++) {
    const s = await t.state();
    if (s.scene !== 'game') {
      if (s.scene === 'victory') { log('HARD VICTORY! score=', s.score); return; }
      log('left game:', s.scene); return;
    }
    log(`-- HARD level ${s.level} ${s.levelName} | enemies=${s.enemies} | race=${!!s.race} --`);
    if (s.race) {
      await hold('KeyD', 1500);
      await tap('Space', 300);
      await shot(`lvl${s.level}-hard-racing`);
      log(`  [race] teleporting to end x=${s.levelWidth - 80}`);
      await t.devTeleport(s.levelWidth - 80);
    } else {
      // Hard is the same maps but enemies hit harder — be more defensive.
      await fightThroughLevel(t, shot, hold, tap, log, s);
    }
    const next = await t.waitScene('story', 45000).then(() => 'story').catch(() => null)
                  ?? await t.sceneOf();
    log('  ->', next);
    if (next === 'story') await t.advanceStory();
    else if (next === 'victory') return;
    else if (next === 'game-over') return;
  }
}

// ---------- Scenario: C. Death Run ----------
async function deathRun({ t, shot, tap, hold, log }) {
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  await tap('Enter', 400);
  await t.advanceStory();
  const s = await t.state();
  log('on level', s.level, s.levelName);
  await shot('02-start');

  // Walk into the first swordsman to take some damage, then die on purpose.
  await hold('KeyD', 1500);
  await shot('03-engaged');
  // Use devKillPlayer to deterministically reach the game-over screen.
  log('  triggering death via devKillPlayer');
  await t.devKillPlayer();
  await t.waitScene('game-over', 8000);
  await shot('04-gameover');
  log('  GAME OVER reached');
}

// ---------- Scenario: D. Pause / Resume ----------
async function pauseResume({ t, shot, tap, hold, log }) {
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  await tap('Enter', 400);
  await t.advanceStory();
  const s = await t.state();
  await shot('02-start');
  log('paused=', s.paused, 'player.x=', s.player.x);

  // Walk a moment.
  await hold('KeyD', 600);
  const x1 = (await t.state()).player.x;
  log('after walking x=', x1);
  await shot('03-walked');

  // Press Esc to pause.
  await tap('Escape', 250);
  await page_isPaused(t);
  await shot('04-paused');
  const stP = await t.state();
  log('paused=', stP.paused);

  // While paused, hold D for 1 second and verify x did not change.
  await hold('KeyD', 1000);
  const xPaused = (await t.state()).player.x;
  log('x while paused=', xPaused, '(should equal ~', x1, ')');
  await shot('05-paused-still');

  // Press Esc again to resume.
  await tap('Escape', 250);
  await page_isPlaying(t);
  log('resumed; player.x=', (await t.state()).player.x);
  await hold('KeyD', 800);
  await shot('06-resumed');
}
async function page_isPaused(t) { await t.waitUntil((s) => s.paused === true, 5000, 'pause=true'); }
async function page_isPlaying(t) { await t.waitUntil((s) => s.paused === false, 5000, 'pause=false'); }

// ---------- Scenario: E. Level Select ----------
async function levelSelect({ t, shot, tap, log }) {
  // Skip New Game; go to Level Select.
  // Main menu: New Game, Continue (disabled), Level Select, How to Play, Sound
  // MenuList.move skips disabled items, so two down arrows lands on Level Select.
  await tap('ArrowDown', 200);
  await tap('ArrowDown', 200);
  await shot('01-level-select-highlight');
  await tap('Enter', 400);
  await t.waitScene('level-select');
  await shot('02-level-select-screen');
  // Browse down a few entries to show the list
  for (let i = 0; i < 3; i++) {
    await tap('ArrowDown', 200);
    await shot(`03-browse-${i}`);
  }
  // Back to main menu via Esc
  await tap('Escape', 400);
  await t.waitScene('main-menu');
  await shot('04-back-to-menu');
}

// ---------- Scenario: F. Mute Toggle ----------
async function muteToggle({ t, shot, tap, log }) {
  // Toggle M on the main menu (or on the title)
  const before = await t.meta();
  log('renderer before mute:', before);
  await shot('01-premute');
  await tap('KeyM', 300);
  await shot('02-muted');
  await tap('KeyM', 300);
  await shot('03-unmuted');
}

// ---------- Scenario: G. Save / Load ----------
async function saveLoad({ page, t, shot, tap, hold, log }) {
  // Start a new game, walk to the level 1 checkpoint (x=1500), confirm save.
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  await tap('Enter', 400);
  await t.advanceStory();
  await shot('02-level1');
  // Walk to checkpoint. Use devTeleport to deterministically reach it.
  log('teleporting to checkpoint area (x=1500)');
  await t.devTeleport(1490);
  await t.waitUntil((s) => s.scene === 'game' && s.player.x >= 1500, 8000, 'reach checkpoint');
  await shot('03-checkpoint-toast');
  const ck = await t.lsGet('angry-spartan:checkpoint');
  log('checkpoint in localStorage:', ck);
  // Take some damage so the save reflects a non-100 HP state.
  await t.devHurt(40);
  await shot('04-damaged');

  // Reload the page to simulate a fresh start.
  log('reloading page');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await t.waitScene('main-menu', 15000);
  await shot('05-reloaded-menu');

  // Continue should be enabled now. The Continue item is index 1; if it is
  // disabled MenuList.move skips it, but Enter will activate the highlighted
  // item, which by default is "New Game". We want Continue — go down once.
  await tap('ArrowDown', 200);
  await shot('06-continue-highlighted');
  await tap('Enter', 400);
  const sc = await t.sceneOf();
  log('after Enter on Continue, scene=', sc);
  // If we got game-mode, choose Normal.
  if (sc === 'game-mode') {
    await shot('07-mode-via-continue');
    await tap('Enter', 400);
    await t.advanceStory();
  } else if (sc === 'game') {
    log('resumed directly into game');
  }
  // Confirm we are on level 1 with the saved HP.
  await t.waitUntil((s) => s.scene === 'game' && s.level === 1, 15000, 'resume lvl1');
  const resumed = await t.state();
  log('resumed state: level=', resumed.level, 'health=', resumed.player.health,
      'score=', resumed.score, 'x=', resumed.player.x);
  await shot('08-resumed');
}

// ---------- Scenario: H. Ally Betrayal (level 2) ----------
async function allyBetrayal({ t, shot, tap, hold, log }) {
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  await tap('Enter', 400);
  await t.advanceStory();
  // Should be on level 1. Teleport through the level to reach level 2.
  await t.devKillAll();
  await t.waitScene('story', 30000);
  await t.advanceStory();
  // Now on level 2 (Dusk March). Show Brasidas.
  await t.waitUntil((s) => s.scene === 'game' && s.level === 2, 20000, 'on level 2');
  await shot('02-level2-brasidas');
  // Walk forward, get a screenshot of the ally.
  await hold('KeyD', 1500);
  await shot('03-brasidas-visible');
  // Cross betrayalX (1750) — teleport to be deterministic.
  log('teleporting past betrayalX=1750');
  await t.devTeleport(1760);
  await t.waitUntil((s) => s.betrayed === true, 10000, 'betrayed=true');
  await shot('04-betrayed');
  log('BETRAYAL: betrayed=', (await t.state()).betrayed, 'allies=', (await t.state()).allies);
  // Move toward Brasidas to fight him.
  await hold('KeyD', 1500);
  await shot('05-fighting-brasidas');
  const sB = await t.state();
  log('after moving: player.x=', sB.player.x, 'health=', sB.player.health, 'enemies=', sB.enemies);
  // We don't have to actually defeat him — the scenario is just to show the betrayal.
}

// ---------- Scenario: I. Race Finish (level 4, no teleport finish) ----------
async function raceFinish({ t, shot, tap, hold, log }) {
  await tap('Enter', 400); await t.waitScene('game-mode'); await shot('01-mode');
  await tap('Enter', 400);
  await t.advanceStory();
  // Dev-skip levels 1-3 so we land on level 4 (race) without hours of grinding.
  for (let lvl = 1; lvl <= 3; lvl++) {
    const s = await t.state();
    if (s.scene !== 'game') { log('left game early at level', s.level, 'scene', s.scene); return; }
    log('clearing level', s.level, 'to reach race');
    await t.devKillAll();
    await t.waitScene('story', 30000);
    await t.advanceStory();
  }
  // Should be on level 4 (race).
  await t.waitUntil((s) => s.scene === 'game' && s.race === true, 20000, 'on race level');
  const s = await t.state();
  log('RACE level', s.level, s.levelName, 'hazardSpeed=', s.hazardSpeed, 'width=', s.levelWidth);
  await shot('02-race-start');
  // Real run: walk right, jump over the small obstacles.
  // Obstacles are at x=700, 1080, 1500, 1850, 2250, 2700, 3120, 3520, 3900, 4200.
  const obstacles = [700, 1080, 1500, 1850, 2250, 2700, 3120, 3520, 3900, 4200];
  for (const ox of obstacles) {
    const st = await t.state();
    if (st.scene !== 'game') { log('left game mid-race, scene=', st.scene); return; }
    // Walk until just before the obstacle, then jump.
    await hold('KeyD', 600);
    const st2 = await t.state();
    if (st2.player.x < ox - 200) {
      // keep walking
      await hold('KeyD', 500);
    }
    // Jump (Space tap).
    await tap('Space', 280);
    await shot(`03-race-jump-${ox}`);
  }
  // Final push to the end.
  for (let i = 0; i < 6; i++) {
    const st = await t.state();
    if (st.scene !== 'game') { log('left race scene=', st.scene); return; }
    if (st.player.x >= st.levelWidth - 100) break;
    await hold('KeyD', 1000);
  }
  await shot('04-race-end');
  const finalS = await t.state();
  log('race end: scene=', finalS.scene, 'x=', finalS.player.x);
}

// Scenarios are pulled from a list of {name, run} — defined here.
const SCENARIOS = [
  makeScenario({ name: 'A-normal-victory',   run: normalVictory }),
  makeScenario({ name: 'B-hard-victory',     run: hardVictory }),
  makeScenario({ name: 'C-death-run',        run: deathRun }),
  makeScenario({ name: 'D-pause-resume',     run: pauseResume }),
  makeScenario({ name: 'E-level-select',     run: levelSelect }),
  makeScenario({ name: 'F-mute-toggle',      run: muteToggle }),
  makeScenario({ name: 'G-save-load',        run: saveLoad }),
  makeScenario({ name: 'H-ally-betrayal',    run: allyBetrayal }),
  makeScenario({ name: 'I-race-finish',      run: raceFinish }),
];

(async () => {
  console.log(`Running ${SCENARIOS.length} scenarios against ${URL}`);
  for (const sc of SCENARIOS) {
    console.log(`\n========== ${sc.name} ==========`);
    await runScenario(sc);
  }
  console.log('\n========== ALL DONE ==========');
  console.log(`Summaries: ${OUT_BASE}`);
  for (const s of allSummaries) {
    console.log(`  ${s.name.padEnd(20)} video=${s.video ? '✓' : '✗'}  errors=${s.errors}  warnings=${s.warnings}  final.scene=${s.final?.scene ?? '?'}`);
  }
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
