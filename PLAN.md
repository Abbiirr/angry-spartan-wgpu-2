# Angry Spartan — Implementation Plan

A detailed, phase-by-phase plan to build a **browser-native reimplementation** of the game at `/home/bs01763/projects/game/angry_spartan_spl` — using it as the **reference** for genre, controls, assets, feel, and core mechanics (**not a hard C++/SFML port**, not a feature-for-feature clone) — implementing the features in [`FEATURES.md`](FEATURES.md) on the approved stack in [`TECH_STACK_DEPLOYMENT_CLOUDFLARE.md`](TECH_STACK_DEPLOYMENT_CLOUDFLARE.md). Execution checklist: [`TODO.md`](TODO.md); verification: [`TESTING.md`](TESTING.md).

---

## 1. Target architecture

**Stack:** TypeScript + **PixiJS v8** (WebGPU renderer via `preference:'webgpu'`, automatic WebGL→Canvas fallback) + **hand-rolled AABB physics** + Vite (stable) + `localStorage` → static `dist/` → Cloudflare Workers Static Assets / Pages. Zero server code (preserves the free static-hosting model).

> **PixiJS is renderer-only.** Unlike Phaser, Pixi does not bundle scenes, input, audio, or physics. We build those as small, explicit modules. This is deliberate — it's the price of a real **WebGPU** renderer (Phaser 4 has none yet) and it mirrors the original repo's PixiJS approach.

**Folder structure**
```
angry_spartan_wgpu/
├─ index.html               # #game mount, fit CSS
├─ vite.config.ts           # base: './'
├─ wrangler.jsonc           # assets.directory: "./dist" (compatibility_date = deploy date)
├─ tsconfig.json            # strict
├─ .nvmrc                   # 22
├─ public/assets/           # sprites, atlases, audio, fonts (adapted from the reference)
│   └─ manifest.json        # Pixi Assets bundles (per-level lazy loading)
├─ scripts/check-static.mjs # CI guard: no functions/_worker.js; file sizes/counts
└─ src/
   ├─ main.ts               # await app.init({ preference:'webgpu' }); start SceneManager
   ├─ core/
   │   ├─ App.ts            # Pixi Application wrapper + resize/scale
   │   ├─ SceneManager.ts   # push/replace scenes (swap root Containers)
   │   ├─ Scene.ts          # base Scene: enter()/exit()/update(dt)
   │   ├─ InputManager.ts   # keydown/keyup → action state (Controls map)
   │   ├─ AudioManager.ts   # @pixi/sound: music + SFX, unlock on first input
   │   ├─ Assets.ts         # Pixi Assets bundles / per-level loading
   │   └─ Camera.ts         # translate the world Container (threshold + deadzone + bounds)
   ├─ physics/
   │   ├─ AABB.ts           # rect overlap + push-resolution + side (modeled on Collider::CheckCollision2)
   │   └─ Body.ts           # position, velocity, gravity, grounded flag, integrate(dt)
   ├─ config/
   │   ├─ GameConfig.ts     # resolution 910×512, gravity 981, fps target
   │   ├─ Controls.ts       # key bindings (FEATURES §11)
   │   ├─ EnemyData.ts      # data-driven enemy stats (FEATURES §3 table)
   │   └─ Levels.ts         # per-level platforms/walls/boundaries + enemy placements
   ├─ scenes/
   │   ├─ BootScene.ts      ├─ PreloadScene.ts
   │   ├─ MainMenuScene.ts  ├─ LevelSelectScene.ts ├─ GameModeScene.ts
   │   ├─ GameScene.ts      # world Container, camera, spawns, win check
   │   ├─ HUDScene.ts       # overlay Container (health/rage/stamina/score) — not camera-moved
   │   ├─ PauseScene.ts     └─ GameOverScene.ts (+ VictoryScene)
   ├─ entities/
   │   ├─ Player.ts         # Body + AnimatedSprite; movement, attacks, resources
   │   ├─ enemies/Enemy.ts (base) + Swordsman/Archer/Brute/Immortal.ts
   │   ├─ Arrow.ts          └─ HealthPickup.ts
   ├─ systems/
   │   ├─ CombatSystem.ts   # attack hitboxes player↔enemy; block; damage; SFX
   │   └─ SaveSystem.ts     # localStorage checkpoints + highscore
   └─ ui/Bar.ts             # reusable frame+fill bar (Pixi Sprite/Graphics)
```

## 1.5 Non-goals (explicitly out of scope)
- **No hard port:** no Emscripten / SFML-in-browser / WASM / Dawn C++ track. This is a clean TypeScript rewrite; SPL is reference only.
- **No server runtime:** no Pages Functions, `_worker.js`, SSR, or edge logic (preserves the free static model).
- **No multiplayer / accounts / leaderboard / remote save** — all state is local (`localStorage`).
- **No Windows artifacts** (DLLs, `.vcxproj`, `.sln`, `x64/`) carried into `public/assets`.
- **Not a feature-for-feature behavioral clone** — match the *feel* and core mechanics; tune constants for the web.

## 2. Physics decision
The original uses **AABB collision with push-resolution + gravity** (`Collider::CheckCollision2`, `Collider.cpp:105-142`; gravity `981`, `Spartan.cpp:175`). We reimplement this as a tiny `physics/` module: each `Body` integrates `velocity += gravity*dt`, moves, then resolves against static platform rects, reporting the collision side (so landing sets `grounded`, walls stop horizontal motion). No third-party physics engine — this is lighter than Matter/Arcade and closely matches the original's feel. **Evidence it works:** AABB sweep-and-resolve is the standard technique for SFML/Pixi platformers and is essentially what the source already does.

## 3. Phase 0 — Project scaffold
- `npm create vite@latest` (vanilla-ts); add `pixi.js@^8`, `@pixi/sound`; devDeps: `vite` (stable), `wrangler` (latest stable), `typescript`.
- `vite.config.ts` `base: './'`; strict `tsconfig`; `.nvmrc` = 22.
- `wrangler.jsonc` (`assets.directory:"./dist"`, no Worker); `index.html` with `#game` + fit CSS.
- `scripts/check-static.mjs`: fail on `functions/`/`_worker.js`/SSR; assert each `dist/` file < 25 MiB and count < 20,000.
- `package.json` scripts: `dev/build/preview/check:static`.
- **Exit check:** `npm run dev` shows an empty Pixi canvas; `app.renderer.type` logs `webgpu` on a supporting browser (else `webgl`).

## 4. Phase 1 — Core: app, renderer, loop, scene/input/asset managers
- `core/App.ts`: `await app.init({ preference:'webgpu', width:910, height:512, ... })`; resize/scale to window preserving aspect.
- Expose `app.renderer.type` for verification; dev-only `window.__GAME__` debug bridge (stripped in prod).
- `core/SceneManager.ts` + `Scene.ts`: scene stack; `update(dt)` driven by Pixi `Ticker` (dt in ms→s, cap at 1/30 like `Main.cpp:16-17`).
- `core/InputManager.ts`: `keydown/keyup` → action booleans via `Controls.ts`.
- `core/Assets.ts`: Pixi `Assets.init({ manifest })`; per-level bundles for lazy loading.
- **Asset pipeline:** copy `images/ sounds/ Fonts/` from the clone → `public/assets/`; convert images → **WebP**; keep menu music `.ogg`; build `Spritesheet` atlas JSON for multi-action sheets (player `allspriteofspartan.png`; verify frame sizes — player ≈97×134 `Spartan.h:121`, Brute 160×139, Immortal 190×136). Map frame ranges → named animations (FEATURES §2.1).
- **Exit check:** Boot→Preload (progress bar)→MainMenu renders with background + title.

## 5. Phase 2 — Player, physics, camera, animation
- `entities/Player.ts`: `Body` + `AnimatedSprite`. Left/right @200 px/s (A/D), jump (Space) to ~150 px apex with g=981 (`velocity.y=-sqrt(2*981*150)`), `grounded` from AABB landing.
- Facing flip; animation state machine (idle/walk/run/jump/light/heavy/block) swapping `AnimatedSprite` textures.
- `core/Camera.ts`: translate the world `Container` so the player stays centered **after** the threshold (`minCameraX≈457.865`, `Game.h:59`), clamped to level bounds (fixes the original's documented border glitch).
- **Exit check:** player walks, jumps, lands on platforms; camera follows within bounds; HUD (added next) stays fixed.

## 6. Phase 3 — Resources + HUD
- Player `health`, `stamina` (max 20), `rage` (max 20) with regen rules (FEATURES §2.2).
- **Balance normalization:** set player `maxHealth = 100` (single coherent value; resolves the original 5000-vs-100 inconsistency), keep enemy damage 3/4/7/50; record in `GameConfig.ts`.
- `HUDScene`: overlay `Container` (added to stage, **not** the camera-moved world); `ui/Bar.ts` frame+fill bars + score `Text`. Reads player state via a shared store/events.
- **Exit check:** bars deplete/refill and clamp; HUD does not scroll with the world.

## 7. Phase 4 — Combat
- Inputs: J light (dmg 5, range 100×50, closest enemy), K heavy (dmg 50, range 200×50, all-in-range, 0.5 s wind-up), LControl block, LShift charge (×1.5→cap 600, −5 stamina/s), Q rage (×5 dmg, ×0.1 taken, −5/s, red tint via `sprite.tint`).
- `systems/CombatSystem.ts`: on the active attack frame build a hitbox rect in front of the player, AABB-test against the enemy list, apply damage, play SFX. Block flag nullifies incoming melee damage + block SFX. (Adapts `Combat.cpp` ranges `241-262`.)
- **Exit check:** light/heavy hit + kill a dummy; block prevents damage; rage/charge modify values.

## 8. Phase 5 — Enemies + AI + spawning
- `config/EnemyData.ts`: one row per type (health/damage/score/activation/combat range/canMove/speed/sprite) from FEATURES §3.
- Base `entities/enemies/Enemy.ts`: `Body` + gravity + platform collision; floating health bar; activation (freeze until player within range, `AbstractEnemy.cpp:98-102`); approach; attack-in-range (melee blockable); death → score += reward + chance to drop `HealthPickup` (`AbstractEnemy.cpp:111-119`).
- Subclasses: Swordsman, Brute, Immortal (melee), Archer (ranged, `canMove=false`, fires Arrow).
- Spawn from `Levels.ts` placements (adapt `Enemies.cpp:57-88`).
- **Exit check:** each type activates, approaches/attacks, takes damage, dies, awards score.

## 9. Phase 6 — Projectiles
- `entities/Arrow.ts`: `Body` with gravity; Archer computes a ballistic velocity toward the player (`Combat.cpp:387-415`); collide with player → dmg 5 (blockable); destroy off-screen or on hit.
- **Exit check:** arrows arc at the player; off-screen arrows are removed (stage child count returns to baseline — no leak).

## 10. Phase 7 — Levels & progression
- `config/Levels.ts`: 3 levels — platform rects, walls, boundary walls, background key, enemy placements (adapted & scaled from `Platforms.cpp` + `Enemies.cpp`).
- Static platform bodies per level; parallax/repeating background (morning L1/L3 `morningBG`, dusk L2 `DUSK`) via tiled Pixi sprites.
- **Win:** when the enemy list is empty (`Game.cpp:191-198`) → fade → next level; after L3 → VictoryScene.
- **Exit check:** clearing all enemies advances 1→2→3→victory; backgrounds change.

## 11. Phase 8 — Pickups, score, high score
- `entities/HealthPickup.ts`: spawn at enemy death (drop probability); overlap with player restores health; despawn after timeout.
- Score increments per kill (5/10/20/50); **high score persisted** via `SaveSystem` (`localStorage['angry_spartan_highscore']`, replaces `Highscore.txt`).
- **Exit check:** orb heals; score rises; high score survives reload.

## 12. Phase 9 — Checkpoints + save/load
- `systems/SaveSystem.ts`: checkpoint stores `{level, x, health}` in `localStorage` (replaces `Test.txt`/`Checkpoint.*`); menu "Load Game" resumes. Origin-scoped (documented in FEATURES §7 / TECH_STACK).
- **Exit check:** pass a checkpoint → reload → Load → resume saved state.

## 13. Phase 10 — Menus & state flow
- Scenes: MainMenu, LevelSelect, GameMode, Pause (Esc toggles; suspends `GameScene.update`), GameOver (on `health<=0`, single check replacing the original two-bool logic). Keyboard nav (↑/↓/Enter); shared menu bg.
- **Exit check:** full navigation loop; pause freezes the world; game over → menu.

## 14. Phase 11 — Audio
- `core/AudioManager.ts` (`@pixi/sound`): unlock on first input; menu music loop (stop on gameplay); SFX light attack / block-hit / enemy stab; volume + mute.
- **Exit check:** music on menu, stops in-game; SFX fire; no autoplay warning.

## 15. Phase 12 — Polish, build, deploy
- Camera/jump feel tuning; optional hit particles / screen-shake `[Polish]`.
- `npm run build` → `npm run check:static` → `npm run preview` smoke test.
- Deploy `npx wrangler deploy` (set real `compatibility_date`) or Pages; verify live URL over HTTPS (WebGPU active; fallback intact).
- **Exit check:** static `dist/` runs; deployed URL playable end-to-end (full TESTING.md matrix, both renderer paths).

## 16. Original (SFML) → web (Pixi) mapping
| Concept | Original | Web (PixiJS v8) |
|---|---|---|
| Render | SFML `RenderWindow` | Pixi `Application` (WebGPU→WebGL→Canvas) |
| Resolution | 910×512 (`Game.h:56-57`) | logical 910×512, scale-to-fit |
| Game loop / dt | `sf::Clock`, cap 1/30 (`Main.cpp`) | Pixi `Ticker`, cap 1/30 |
| Gravity | 981 (`Spartan.cpp:175`) | `Body` gravity 981 |
| AABB push collision | `Collider::CheckCollision2` | `physics/AABB.ts` |
| Camera (`sf::View` + threshold) | `Game.cpp:56-70` | translate world `Container` + deadzone + bounds |
| Sprite-sheet anims | manual rects (`Animation.cpp`) | Pixi `Spritesheet` + `AnimatedSprite` |
| Audio (SFML) | `SoundBuffer`/`Sound`/`Music` | `@pixi/sound` |
| Saves (`Test.txt`,`Highscore.txt`) | filesystem | `localStorage` |
| Score text (TTF) | `sf::Text` | Pixi `Text` (WebFont/bitmap) |

## 17. Sequencing, risks, evidence
- **Critical path:** Phase 0→1→2→3→4→5 = playable vertical slice (move/fight one enemy with HUD). 6→10 complete the game; 11–12 polish/ship. Build order = `TODO.md` order; each phase's Exit check maps to a `TESTING.md` scenario.
- **Risks & mitigations:**
  - *Renderer-only scaffolding* (Pixi has no scenes/input/audio/physics) → mitigated by the small `core/`+`physics/` modules above; each is well-understood and tested in isolation.
  - *WebGPU coverage* (~71% mobile) → mitigated by Pixi's automatic WebGL→Canvas fallback (`preference:'webgpu'`); TESTING.md verifies both paths.
  - *Sprite-sheet frame sizes* need verification before animations look right → budget time to inspect each sheet; quoted sizes in §4 are starting points.
  - *Asset sizes vs 25 MiB cap* → WebP + atlas + per-level lazy-load via Pixi `Assets` bundles.
  - *Balance after health normalization* → tune in playtests (TESTING §4).
- **Evidence this works:** (a) PixiJS v8 ships a production WebGPU renderer with automatic fallback (Pixi docs/changelog); (b) the original already implements the AABB+gravity platforming we're drawing on; (c) the feature set and constants in FEATURES.md are extracted directly from the source with file:line citations.
