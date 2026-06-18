// Playwright play-test harness for Angry Spartan.
// Drives the dev server (window.__GAME__ debug bridge) like a real player:
// navigates menus, plays, captures screenshots, asserts state, collects console errors.
//
// Usage:  node scripts/playtest.mjs [scenario] [url]
//   scenario: smoke | playthrough | levels | issues   (default: smoke)

import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', '.playtest');
mkdirSync(OUT, { recursive: true });

const SCENARIO = process.argv[2] ?? 'smoke';
const URL = process.argv[3] ?? 'http://localhost:5173/';

const log = (...a) => console.log(...a);
const errors = [];
const warnings = [];

async function run() {
  const browser = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

  page.on('console', (msg) => {
    const t = msg.type();
    if (t !== 'error' && t !== 'warning') return;
    const loc = msg.location();
    const where = loc?.url ? ` @ ${loc.url.split('/').pop()}:${loc.lineNumber}` : '';
    Promise.all(msg.args().map((a) => a.jsonValue().catch(() => '<obj>')))
      .then((args) => {
        const body = args.length ? args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ') : msg.text();
        const text = `[${t}] ${body}${where}`;
        (t === 'error' ? errors : warnings).push(text);
      })
      .catch(() => (t === 'error' ? errors : warnings).push(`[${t}] ${msg.text()}${where}`));
  });
  page.on('pageerror', (err) => errors.push(`[pageerror] ${err.message}`));

  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  // Wait for the game bridge.
  await page.waitForFunction(() => !!window.__GAME__, null, { timeout: 20000 });
  await page.waitForTimeout(800);

  const ctx = { page };
  const helpers = makeHelpers(page);

  try {
    if (SCENARIO === 'smoke') await smoke(helpers);
    else if (SCENARIO === 'playthrough') await playthrough(helpers);
    else if (SCENARIO === 'levels') await levels(helpers);
    else if (SCENARIO === 'issues') await issues(helpers);
    else if (SCENARIO === 'verify') await verify(helpers);
    else throw new Error(`unknown scenario ${SCENARIO}`);
  } catch (e) {
    log('SCENARIO ERROR:', e.message);
    await helpers.shot('zz-error');
  }

  log('\n==== CONSOLE ERRORS (' + errors.length + ') ====');
  errors.slice(0, 40).forEach((e) => log(e));
  log('==== CONSOLE WARNINGS (' + warnings.length + ') ====');
  warnings.slice(0, 20).forEach((w) => log(w));

  await browser.close();
}

function makeHelpers(page) {
  const state = () => page.evaluate(() => window.__GAME__.state);
  const meta = () =>
    page.evaluate(() => ({ renderer: window.__GAME__.renderer, fps: window.__GAME__.fps }));
  const shot = async (name) => {
    const p = join(OUT, `${name}.png`);
    await page.screenshot({ path: p });
    log(`  📸 ${name}.png`);
  };
  const tap = async (code, ms = 220) => {
    await page.keyboard.press(code);
    await page.waitForTimeout(ms);
  };
  const hold = async (code, ms) => {
    await page.keyboard.down(code);
    await page.waitForTimeout(ms);
    await page.keyboard.up(code);
  };
  const holdMany = async (codes, ms) => {
    for (const c of codes) await page.keyboard.down(c);
    await page.waitForTimeout(ms);
    for (const c of codes) await page.keyboard.up(c);
  };
  const sceneOf = async () => (await state()).scene;
  const waitScene = async (name, timeout = 6000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      if ((await sceneOf()) === name) return true;
      await page.waitForTimeout(120);
    }
    return false;
  };
  // Tap Enter through one or more story cards; stop as soon as we leave 'story'
  // (so we don't accidentally activate the Victory/Play-Again menu).
  const advanceStoryTo = async (_target, maxTaps = 16) => {
    for (let i = 0; i < maxTaps; i++) {
      if ((await sceneOf()) !== 'story') break;
      await tap('Enter', 260);
    }
    return await sceneOf();
  };
  const waitUntil = async (pred, timeout = 15000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try {
        if (pred(await state())) return true;
      } catch { /* ignore transient eval errors during scene swaps */ }
      await page.waitForTimeout(150);
    }
    return false;
  };
  const evalGame = (fn, ...args) => page.evaluate(fn, ...args);
  return { page, state, meta, shot, tap, hold, holdMany, sceneOf, waitScene, waitUntil, advanceStoryTo, evalGame };
}

// ---- Scenarios ----

async function smoke(h) {
  const m = await h.meta();
  const s = await h.state();
  log('SMOKE — renderer:', m.renderer, 'fps:', m.fps, 'scene:', s.scene);
  log('state:', JSON.stringify(s));
  await h.shot('01-menu');
  // sample fps over time
  await h.page.waitForTimeout(2000);
  log('fps after 2s:', (await h.meta()).fps);
}

// Navigate Main Menu -> New Game -> Normal -> (story) -> Level 1.
async function startLevel1(h) {
  await h.shot('01-menu');
  await h.tap('Enter'); // New Game (index 0)
  await h.waitScene('game-mode');
  await h.shot('02-choose-fate');
  await h.tap('Enter'); // Normal (index 0)
  // Two story cards: INTRO + Act I
  await h.advanceStoryTo('game', 16);
}

async function playthrough(h) {
  await startLevel1(h);
  if ((await h.sceneOf()) !== 'game') throw new Error('did not reach game scene');
  await h.page.waitForTimeout(600);
  log('LEVEL1 state:', JSON.stringify(await h.state()));
  await h.shot('03-level1-start');

  // Move right, jump.
  await h.hold('KeyD', 1200);
  await h.tap('Space', 400);
  await h.hold('KeyD', 800);
  await h.shot('04-level1-move');
  log('after move:', JSON.stringify((await h.state()).player));

  // Attack: approach first enemy and swing.
  await h.hold('KeyD', 600);
  await h.tap('KeyJ', 300);
  await h.tap('KeyJ', 300);
  await h.tap('KeyK', 600);
  await h.shot('05-level1-combat');
  log('combat state:', JSON.stringify(await h.state()));

  // Use dev hooks to clear each level and verify the full advance pipeline 1→5→victory.
  for (let guard = 0; guard < 7; guard++) {
    const before = await h.state();
    if (before.scene !== 'game') {
      log('   not in game, scene=', before.scene);
      break;
    }
    log(`--- clearing level ${before.level} (${before.levelName}) enemies=${before.enemies} race=${before.race}`);
    await h.shot(`lvl${before.level}-pre`);
    if (before.race) {
      await h.evalGame(() => window.__GAME__.services.scenes.active.devTeleport(window.__GAME__.state.levelWidth - 40));
    } else {
      await h.evalGame(() => window.__GAME__.services.scenes.active.devKillAll());
    }
    // Poll until the scene leaves 'game' (outcome timer runs on the capped game clock,
    // which is slow under software rendering — so wait on the state, not the wall clock).
    const left = await h.waitUntil((s) => s.scene !== 'game', 30000);
    const sc = await h.sceneOf();
    log(`   cleared -> scene=${sc} (waited=${left})`);
    if (sc === 'story') await h.advanceStoryTo('game', 20).catch(() => {});
    else if (sc === 'victory') {
      await h.page.waitForTimeout(500);
      await h.shot('zz-victory');
      log('VICTORY reached. state:', JSON.stringify(await h.state()));
      return;
    } else {
      log('   unexpected scene:', sc, JSON.stringify(await h.state()));
      return;
    }
  }
  log('END playthrough at scene', await h.sceneOf());
}

async function levels(h) {
  // Capture each level start screen via Level Select.
  await h.shot('01-menu');
  // Level Select is index 2 on main menu (New Game, Continue(disabled→skipped), Level Select)
  // move down twice; disabled Continue is skipped by MenuList.move
  await h.tap('ArrowDown');
  await h.tap('ArrowDown');
  await h.tap('Enter');
  await h.waitScene('level-select');
  await h.shot('02-level-select');
}

async function issues(h) {
  // Specifically capture the screens called out in issues/: menu (pixelation),
  // a combat frame (health bars + player/enemy lookalike), morning vs dusk.
  await startLevel1(h);
  await h.page.waitForTimeout(400);
  await h.shot('issue-morning-level1');
  // Walk into the first swordsman to activate + show floating HP bar.
  await h.hold('KeyD', 2600);
  await h.page.waitForTimeout(300);
  await h.shot('issue-combat-healthbars');
  log('issue state:', JSON.stringify((await h.state()).enemyDetail));
}

// Drive to the next combat level via dev hooks (robust to the slow software clock).
async function clearToNextGame(h) {
  await h.evalGame(() => window.__GAME__.services.scenes.active.devKillAll());
  await h.waitUntil((s) => s.scene !== 'game', 35000);
  if ((await h.sceneOf()) === 'story') await h.advanceStoryTo('game', 20).catch(() => {});
  await h.page.waitForTimeout(300);
}
const tp = (h, x) =>
  h.evalGame((xx) => window.__GAME__.services.scenes.active.devTeleport(xx), x);

// Visual + state verification of the fixed issues and every set-piece.
async function verify(h) {
  const step = async (name, fn) => {
    try { await fn(); } catch (e) { log(`  ! ${name} failed: ${e.message}`); }
  };

  await startLevel1(h);
  if ((await h.sceneOf()) !== 'game') throw new Error('did not reach level 1');

  // ISSUE #2 — health bar sits on the enemy's head (teleport beside the swordsman @640).
  await step('healthbar', async () => {
    await tp(h, 560);
    await h.waitUntil((s) => (s.enemyDetail || []).some((e) => e.activated), 12000);
    await h.shot('v1-morning-healthbar');
    log('  activated enemies:', JSON.stringify((await h.state()).enemyDetail.filter((e) => e.activated)));
  });

  // ISSUE #4 — combat readability (player chevron vs enemy).
  await step('combat', async () => {
    for (let i = 0; i < 8; i++) await h.tap('KeyJ', 160);
    await h.shot('v2-combat');
  });

  // Rage tint (mechanic + visual).
  await step('rage', async () => {
    await h.evalGame(() => window.__GAME__.services.scenes.active.devFillRage());
    await h.tap('KeyQ', 200);
    log('  rage player:', JSON.stringify((await h.state()).player));
    await h.shot('v3-rage');
  });

  // Level 2 — dusk + ally label (ISSUE #3 contrast, ISSUE #2 ally tag).
  await step('level2-dusk', async () => {
    await clearToNextGame(h);
    const s = await h.state();
    log(`  level2 scene=${s.scene} name=${s.levelName} allies=${s.allies}`);
    await h.shot('v4-level2-dusk-ally');
  });

  // Betrayal trigger.
  await step('betrayal', async () => {
    await tp(h, 1760);
    await h.waitUntil((s) => s.betrayed, 12000);
    log('  betrayed:', (await h.state()).betrayed, 'allies:', (await h.state()).allies);
    await h.shot('v5-betrayal');
  });

  // Level 3 — Minotaur boss (boss bar shows; no floating boss HP bar).
  await step('minotaur', async () => {
    await clearToNextGame(h);
    log('  level3:', (await h.state()).levelName);
    await tp(h, 4040);
    await h.waitUntil((s) => (s.enemyDetail || []).some((e) => e.type === 'minotaur' && e.activated), 12000);
    await h.shot('v6-minotaur-boss');
    log('  minotaur:', JSON.stringify((await h.state()).enemyDetail.filter((e) => e.type === 'minotaur')));
  });

  // Level 4 — race stage (dusk hazard wall + RUN→ HUD).
  await step('race', async () => {
    await clearToNextGame(h);
    const s = await h.state();
    log(`  level4 race=${s.race} name=${s.levelName} hazardX=${s.hazardX}`);
    await h.shot('v7-level4-race');
  });

  // Level 5 — bosses, then Victory.
  await step('level5', async () => {
    await tp(h, (await h.state()).levelWidth - 40); // finish the race
    await h.waitUntil((s) => s.scene !== 'game', 35000);
    if ((await h.sceneOf()) === 'story') await h.advanceStoryTo('game', 20).catch(() => {});
    await h.page.waitForTimeout(300);
    const s = await h.state();
    log(`  level5 scene=${s.scene} name=${s.levelName}`);
    await h.shot('v8-level5');
    // Activate the Cyclops (mid, x~2050).
    await tp(h, 1980);
    await h.waitUntil((st) => (st.enemyDetail || []).some((e) => e.type === 'cyclops' && e.activated), 12000).catch(() => {});
    await h.shot('v9-cyclops');
  });

  // Finish: clear remaining levels to Victory.
  await step('victory', async () => {
    for (let i = 0; i < 3; i++) {
      if ((await h.sceneOf()) !== 'game') break;
      await h.evalGame(() => window.__GAME__.services.scenes.active.devKillAll());
      await h.waitUntil((s) => s.scene !== 'game', 35000);
      const sc = await h.sceneOf();
      if (sc === 'victory') break;
      if (sc === 'story') await h.advanceStoryTo('game', 6).catch(() => {});
      // advanceStoryTo stops at 'game'; if epilogue->victory, detect:
      if ((await h.sceneOf()) === 'victory') break;
    }
    log('  final scene:', await h.sceneOf(), JSON.stringify(await h.state()));
    await h.shot('v10-final');
  });
}

run().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
