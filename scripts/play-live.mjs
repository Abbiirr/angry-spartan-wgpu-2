// One-off play test: drive level 1 with real inputs and report state at each step.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'home', 'bs01763', 'projects', 'game', 'angry_spartan_wgpu', '.playtest');
mkdirSync(OUT, { recursive: true });

const URL = 'http://localhost:5174/';
const log = (...a) => console.log(...a);
const errors = [];

async function run() {
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
           '--ignore-gpu-blocklist', '--enable-webgl'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));

  const out = '/home/bs01763/projects/game/angry_spartan_wgpu/.playtest';
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__GAME__, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const state = () => page.evaluate(() => window.__GAME__.state);
  const meta  = () => page.evaluate(() => ({ renderer: window.__GAME__.renderer, fps: window.__GAME__.fps }));
  const shot = async (n) => { await page.screenshot({ path: join(out, n + '.png') }); log('  shot', n); };
  const tap  = async (k, ms = 200) => { await page.keyboard.press(k); await page.waitForTimeout(ms); };
  const hold = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
  const sceneOf = async () => (await state()).scene;
  const waitScene = async (name, t = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < t) { if ((await sceneOf()) === name) return true; await page.waitForTimeout(120); }
    return false;
  };
  const advanceStory = async () => {
    for (let i = 0; i < 16; i++) {
      if ((await sceneOf()) !== 'story') break;
      await tap('Enter', 260);
    }
  };

  log('initial:', JSON.stringify(await state()), 'meta:', JSON.stringify(await meta()));
  await shot('00-menu');

  // Start a game.
  await tap('Enter', 400);
  await waitScene('game-mode');
  await shot('01-game-mode');
  log('at game-mode:', JSON.stringify(await state()));

  await tap('Enter', 400);
  await advanceStory();
  log('after story:', JSON.stringify(await state()));

  // Should be in 'game' now (level 1).
  if ((await sceneOf()) !== 'game') { log('FAILED to reach game scene'); await browser.close(); return; }
  await page.waitForTimeout(500);
  await shot('02-level1-start');
  log('level1 entry:', JSON.stringify(await state()));

  // Move right.
  const p0 = (await state()).player;
  await hold('KeyD', 1200);
  const p1 = (await state()).player;
  log('after D hold 1.2s: x', p0.x, '->', p1.x, 'facing', p1.facing);
  await shot('03-after-D');

  // Jump.
  const pj0 = (await state()).player;
  await hold('Space', 250);
  const pj1 = (await state()).player;
  log('after Space tap: y', pj0.y, '->', pj1.y, 'grounded', pj1.grounded);
  await shot('04-after-jump');

  // Walk to first swordsman (x=640) and attack.
  await hold('KeyD', 1500);
  const p2 = (await state()).player;
  log('walk to first enemy: x=', p2.x, 'enemyDetail=', JSON.stringify((await state()).enemyDetail?.slice(0, 3)));
  await shot('05-near-swordsman');

  // Light attack.
  for (let i = 0; i < 4; i++) await tap('KeyJ', 220);
  await page.waitForTimeout(300);
  const p3 = (await state()).player;
  log('after J x4: player=', JSON.stringify(p3));
  log('enemyDetail after light attack:', JSON.stringify((await state()).enemyDetail?.slice(0, 3)));
  await shot('06-after-J');

  // Heavy attack.
  for (let i = 0; i < 2; i++) await tap('KeyK', 700);
  const p4 = (await state()).player;
  log('after K x2: player=', JSON.stringify(p4));
  log('enemyDetail after heavy:', JSON.stringify((await state()).enemyDetail?.slice(0, 3)));
  await shot('07-after-K');

  // Block.
  await hold('ControlLeft', 600);
  log('after block hold: player=', JSON.stringify((await state()).player));
  await shot('08-block');

  // Try rage.
  await page.evaluate(() => window.__GAME__.services.scenes.active.devFillRage());
  await page.waitForTimeout(200);
  log('after devFillRage: player=', JSON.stringify((await state()).player));
  await tap('KeyQ', 200);
  log('after Q: player=', JSON.stringify((await state()).player));
  await shot('09-rage');

  // Final state.
  log('FINAL state:', JSON.stringify(await state()));
  log('FINAL meta:', JSON.stringify(await meta()));
  log('CONSOLE ERRORS:', errors.length);
  errors.forEach((e) => log(' !', e));
  await browser.close();
}
run().catch((e) => { console.error('FATAL', e); process.exit(1); });
