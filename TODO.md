# Angry Spartan — Build Checklist

Step-by-step, checkable tasks to execute [`PLAN.md`](PLAN.md) and satisfy [`FEATURES.md`](FEATURES.md). This is a **browser-native reimplementation** using `/home/bs01763/projects/game/angry_spartan_spl` as the reference for genre, controls, assets, feel, and core mechanics — **not a hard C++/SFML port**. Quoted constants are reference starting points to tune, not exact-clone requirements.

> Git: leave changes unstaged; commit only on explicit instruction.

## Non-goals (constraints, not tasks)
- No server runtime, SSR, Pages Functions, or `_worker.js`.
- No multiplayer / accounts / leaderboard / remote save.
- No Emscripten / SFML-in-browser / WASM / Dawn C++ port.
- No shipping Windows DLLs or `.vcxproj`/build artifacts into `public/assets`.

## Phase 0 — Scaffold
- [ ] `npm create vite@latest` → vanilla **TypeScript** template in this dir.
- [ ] Add deps: `pixi.js@^8`, `@pixi/sound`; devDeps: `vite` (stable), `wrangler` (latest stable), `typescript`. **No Phaser.**
- [ ] `vite.config.ts` with `base: './'`; `tsconfig.json` strict.
- [ ] `.nvmrc` = `22`; `package.json` scripts: `dev`, `build`, `preview`, `check:static`.
- [ ] `wrangler.jsonc`: `name`, `compatibility_date` (placeholder), `assets.directory: "./dist"`, **no** Worker script.
- [ ] `index.html` shell with `#game` container + fit CSS.
- [ ] `scripts/check-static.mjs`: reject `functions/`/`_worker.js`/SSR; assert each `dist/` file < 25 MiB and count < 20,000.
- [ ] **Verify:** `npm run dev` shows blank Pixi canvas; `app.renderer.type` logs `webgpu` on a supporting browser (else `webgl`), no console errors.

## Phase 1 — Core: app, loop, managers, assets
- [ ] `core/App.ts`: `await app.init({ preference:'webgpu', width:910, height:512, ... })`; resize/scale to window, keep aspect; expose `app.renderer.type`.
- [ ] Dev-only `window.__GAME__` debug bridge (renderer, player state, enemies, score, level, paused, gameOver); strip in prod.
- [ ] `core/SceneManager.ts` + `Scene.ts`: scene stack; `update(dt)` from Pixi `Ticker`, cap dt at 1/30.
- [ ] `core/InputManager.ts`: `keydown/keyup` → action state via `config/Controls.ts`.
- [ ] `core/Assets.ts`: Pixi `Assets.init({ manifest })`; per-level bundles for lazy loading.
- [ ] **Asset pipeline:** copy `images/ sounds/ Fonts/` from clone → `public/assets/`; convert images→WebP; keep menu music `.ogg`; build `Spritesheet` atlas JSON; verify frame sizes (player ~97×134, Brute 160×139, Immortal 190×136).
- [ ] Scenes (stubs): `BootScene`, `PreloadScene` (progress bar), `MainMenuScene`.
- [ ] **Verify:** Boot→Preload→Menu renders background + title.

## Phase 2 — Player, physics, camera
- [ ] `physics/AABB.ts` (overlap + push-resolution + side) and `physics/Body.ts` (velocity, gravity 981, grounded, integrate).
- [ ] `entities/Player.ts` (`Body` + `AnimatedSprite`); `config/Controls.ts` key map.
- [ ] Left/right @200 px/s (A/D); jump (Space) to ~150 px apex; `grounded` from AABB landing.
- [ ] Facing flip; player animations (idle/walk/run/jump).
- [ ] `core/Camera.ts`: translate world `Container`, threshold + deadzone + level bounds (fix border glitch).
- [ ] **Verify:** walk/jump/land on platforms; camera follows within bounds.

## Phase 3 — Resources & HUD
- [ ] Player `health` (normalize `maxHealth=100`), `stamina` (max 20), `rage` (max 20) + regen rules.
- [ ] `HUDScene` overlay `Container` (not camera-moved); `ui/Bar.ts` frame+fill bars; score `Text`.
- [ ] Wire player→HUD via shared store/events.
- [ ] **Verify:** bars deplete/refill and clamp; HUD does not scroll.

## Phase 4 — Combat
- [ ] Light (J): dmg 5, range 100×50, closest enemy.
- [ ] Heavy (K): dmg 50, range 200×50, all-in-range, 0.5 s wind-up.
- [ ] Block (LCtrl): nullifies melee damage; block SFX.
- [ ] Charge (LShift while moving): ×1.5→cap 600, −5 stamina/s.
- [ ] Rage (Q at full): dmg ×5, taken ×0.1, drain 5/s, red `tint`.
- [ ] `systems/CombatSystem.ts`: attack hitbox rect → AABB-test vs enemies → damage + SFX.
- [ ] **Verify:** light/heavy hit + kill dummy; block stops damage; rage/charge modify values.

## Phase 5 — Enemies & AI
- [ ] `config/EnemyData.ts` stats table (Swordsman/Archer/Brute/Immortal).
- [ ] Base `entities/enemies/Enemy.ts`: `Body` + platform collision, floating health bar, activation range, approach, attack-in-range (melee blockable), death→score+drop chance.
- [ ] Subclasses: `Swordsman`, `Brute`, `Immortal` (melee), `Archer` (ranged, stationary).
- [ ] Spawn from level placements.
- [ ] **Verify:** each type activates, approaches/attacks, takes damage, dies, awards score.

## Phase 6 — Projectiles
- [ ] `entities/Arrow.ts`: `Body` w/ gravity; Archer fires ballistic arc at player; dmg 5 (blockable); destroy off-screen/on hit.
- [ ] **Verify:** arrows arc at player; off-screen arrows removed (stage child count returns to baseline).

## Phase 7 — Levels & progression
- [ ] `config/Levels.ts`: 3 levels — platforms, walls, boundary walls, bg key, enemy placements (reference `Platforms.cpp` + `Enemies.cpp`, tuned for web).
- [ ] Static platform bodies + parallax/repeating background (morning L1/L3, dusk L2).
- [ ] Win when enemy list empty → fade → next level; after L3 → Victory.
- [ ] **Verify:** clear enemies → advance 1→2→3→victory; bg changes.

## Phase 8 — Pickups, score, high score
- [ ] `entities/HealthPickup.ts`: drop on enemy death (probability); overlap heals; despawn timeout.
- [ ] Score increments per kill (5/10/20/50).
- [ ] `systems/SaveSystem.ts`: high score in `localStorage`.
- [ ] **Verify:** orb heals; score rises; high score survives reload.

## Phase 9 — Checkpoints & save/load
- [ ] Checkpoint stores `{level, x, health}` in `localStorage`.
- [ ] Menu "Load Game" resumes from checkpoint.
- [ ] **Verify:** pass checkpoint → reload → Load → resume saved state.

## Phase 10 — Menus & states
- [ ] MainMenu, LevelSelect, GameMode, Pause (Esc toggles + suspends GameScene), GameOver (`health<=0`).
- [ ] Keyboard nav (↑/↓/Enter); shared menu bg.
- [ ] **Verify:** full nav loop; pause freezes world; game over → menu.

## Phase 11 — Audio
- [ ] `core/AudioManager.ts` (`@pixi/sound`): unlock on first input; menu music loop (stop in-game); SFX (light/block/stab); mute toggle.
- [ ] **Verify:** music on menu, stops in-game; SFX fire; no autoplay warning.

## Phase 12 — Polish, build, deploy
- [ ] Camera/jump feel tuning; optional hit particles/screen-shake.
- [ ] `npm run build` → `npm run check:static` → `npm run preview` smoke test.
- [ ] Set real `compatibility_date`; `npx wrangler deploy` (or Pages); verify live URL over HTTPS.
- [ ] **Verify:** static `dist/` runs; deployed URL playable end-to-end (run full TESTING.md matrix, both renderer paths).

## Cross-cutting / done criteria
- [ ] No console errors on any scene.
- [ ] `app.renderer.type === 'webgpu'` on a WebGPU browser; **WebGL/Canvas fallback verified** on a non-WebGPU run.
- [ ] PixiJS + `@pixi/sound` pinned to exact versions; Wrangler pinned.
- [ ] Tested on Chrome, Firefox, Safari desktop + one mobile.
- [ ] All `[Core]` features in FEATURES.md pass TESTING.md; `[Secondary]` pass; `[Polish]` optional.
- [ ] `npm run build` clean; verified via `npm run preview`.
