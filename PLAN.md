# Angry Spartan — Implementation Plan

> **Status: finalized 2026-06-18** (roadmap finalized — implementation not yet started; not RC-approved).
> Iteratively reviewed in agent-comms; structural feedback applied. `npm run verify` is **green**
> (build + `check:static` + `check:visual` source checks). All P0 immediate blockers are closed.

This plan **extends** the earlier five-act release-candidate plan (it does not replace a lost document — the
release-candidate scope is folded in below). It keeps that spine (wire the scripted systems, prove playability,
harden, ship) and grows it into a full polish roadmap: make the game *feel* punchy, *read* clearly, *look*
authored, and *play* fair across a cohesive mythic-war fantasy — then prove it with a real controls-only playthrough.

Source of truth for content and intent: [`ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md`](ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md).
Executable checklist: [`TODO.md`](TODO.md). Verification base: [`TESTING.md`](TESTING.md).

## Current Target

**Game:** Angry Spartan — a compact-but-deep 2D side-scrolling Spartan combat platformer.
**Runtime:** browser-native static app.
**Stack:** TypeScript, PixiJS v8 (WebGPU preference, WebGL/Canvas fallback), hand-rolled AABB physics, Vite, localStorage saves.
**Deployment:** static `dist/` on Cloudflare (Workers Static Assets or Pages), no Worker runtime.
**Content:** five acts —

1. The Hot Gates — teach movement, jump, attack, block, archer/wolf/shieldbearer basics.
2. Dusk March — ally support, Brasidas betrayal, post-betrayal combat.
3. Field of Immortals — Immortal, Shade, cursed battlefield, Minotaur boss.
4. The Wrath Behind — race/chase level, no enemy-clear requirement.
5. The Gates of Olympus — Cyclops gatekeeper and Ares final boss.

## Design Pillars

These are the lens for every task below. If a change does not serve one of these, it is bloat.

1. **Readable brutality** — juice amplifies clarity; it never hides the fight.
2. **Teach → test → twist → climax** — keep the script §4 pacing discipline in every level.
3. **Authored, not empty** — decor, story beats, and arena framing make space feel intentional.
4. **Memorable peaks** — the betrayal, the race, and each boss are set-pieces, not filler.
5. **Fair difficulty** — telegraphs over surprise; the player always understands why they died.
6. **Config-driven content, behavior in small systems** — `GameScene` stays a coordinator.
7. **Cohesion** — art, audio, narrative, and mechanics reinforce one mythic-war fantasy.

## Design Authority

The level-design script is the source of truth for level purpose, pacing, story beats, enemy placement,
checkpoints, scripted decor/pickups/arenas/music, race rules, boss-phase intent, and acceptance tests.
The live repo is the source of truth for what is actually implemented. When script and code disagree,
either update the code to match the script or update the script's status table with the deliberate
deviation. This plan adds two new script sections to maintain: **Game Feel / Juice** and **Art Direction**.

## Current Implementation Status

**Built and verified:**

- Static Vite/PixiJS app: menu / mode / story / game / victory / game-over scenes.
- Five `LevelData` entries; core movement, jump, camera, HUD, combat, score, random-drop pickups, pause, save/checkpoint/high score.
- 11 enemies incl. 3 bosses (swordsman, archer, brute, immortal, wolf, shieldbearer, shade, brasidas, minotaur, cyclops, ares).
- Level 4 race mode (hazard wall + position-based win at `width - 70`).
- Brasidas ally→boss betrayal conversion; Level 2 checkpoint gated on `brasidasDefeated`.
- Level 5 checkpoint moved before Cyclops at `x = 1880`.
- Boss HUD bar; base boss specials (`charge`, `pound`) + a `shockwave` shake/dust signal.
- Anti-tunneling sub-stepping; `localStorage` try/catch resilience.
- Full 5-act spine completes end-to-end (verified via dev hooks / update-pump).

**Pending — script systems (foundation):**

- `src/config/LevelScripts.ts` (typed contracts + populated data for all five levels).
- `StoryBeatSystem`, `DecorSystem`, scripted `PickupSystem`, `ArenaLockSystem`, `HazardSystem` extraction, `BossPhaseSystem`.

**Pending — polish tracks (this plan's extension):**

- Game feel: a `JuiceSystem` (screen shake, hit-stop, impact FX, damage flash, squash/stretch, attack trails, audio juice).
- Boss depth: HP-gated phases — Minotaur pillar-stun, Cyclops travelling shockwave, Ares phases + shade cap.
- Atmosphere: procedural/asset decor, per-level mood tint, fog/steam/ash, arena framing, in-level captions.
- Art upgrade: tile ground/platforms/obstacles, per-level backgrounds, richer rigs/animation, HUD restyle.
- Fun/cohesion: difficulty tuning per §11, combat-depth decisions, QoL/accessibility.

**Pending — verification/hardening (open review items, comms Entry 33):**

- Controls-only Level 1 clear (no dev hooks).
- `Enemy.ts:125` Pixi warning — identify and fix or document as benign.
- `MenuList` accepts disabled rows via `setIndex`/pointerover — fix.
- WebGPU verified on capable hardware; WebGL fallback kept green.

## Architecture Direction

`GameScene` is the coordinator, not the home of every scripted behavior. Desired runtime shape:

```text
LevelData      -> geometry, enemy spawns, checkpoint, base mode
LevelScript    -> story, decor, pickups, arenas, music, scripted intent
GameScene      -> lifecycle, orchestration, entity list, camera, outcome transitions
Small systems  -> script processing + behavior-specific state (one purpose each)
```

Systems and their single purpose:

- `StoryBeatSystem` — trigger-X one-shot captions: speaker, text, optional pause/effects.
- `DecorSystem` — build decor from real assets or procedural draw specs, with layer ordering (far/mid/world/foreground/ui-hint).
- `PickupSystem` — deterministic + conditional pickups (`always`, `ifLowHealth`, `afterArenaClear`, `bossPhaseReward`).
- `ArenaLockSystem` — install/remove invisible left/right gates + optional camera lock, keyed by tagged `ArenaExitCondition`.
- `HazardSystem` — race hazard state, visuals, delay, speed, catch/death, shake/falling-rock FX.
- `BossPhaseSystem` — watch boss HP thresholds, emit phase events, apply phase behavior without hardcoding each fight.
- `JuiceSystem` (new) — central game-feel bus: `requestShake(trauma)`, `requestHitstop(ms)`, `requestTimescale(scale, ms)`, `spawnImpact(x, y, kind)`. Other systems call it; it owns no gameplay rules. A `reducedMotion` flag scales shake/timescale to zero for accessibility.

Keep each system independently testable and small. When a file grows past its one purpose, split it.

## Implementation Phases

Each phase is a vertical slice with explicit exit criteria. `npm run build` must pass at every phase boundary.

### P0 — Design sync + script upgrade

- Bump the script header to match its revision history; reframe §14 from "no growth" to "no bloat."
- Add a **Game Feel / Juice** section (shake trauma model, hit-stop windows, impact-FX catalog, accessibility toggle).
- Add an **Art Direction** section (palette, contrast rules, tile vs procedural policy, per-level mood).
- Expand boss-phase specs with concrete telegraph timings and punish windows.
- Keep the built/pending status tables honest.
- **Verify blockers — DONE:** the `BROWSERTA` typo (`MainMenuScene.ts`) and the README "three levels" drift are
  fixed; `check:visual` source checks pass and `npm run verify` is green.
- **P0 cleanup — DONE:** `play-all.mjs` Scenario A is relabelled (it uses `devKillAll` → L2 regression, not
  no-hook proof) and its final invariant drain/`invariantCounts` read now runs **before** `context.close()`.
- `check:visual` now runs its source checks even with no frames (the pixel/sky stage is skipped with a warning),
  so `npm run verify` is green on a clean tree; regenerate `.playtest/scenarios` via `play-all` for the pixel
  stage. A dedicated `verify:static` (`build` + `check:static`) is therefore **optional**, not required.

Exit: script is the single source of truth for all five polish tracks; no contradictions with live status;
`npm run verify` is green.

### P1 — Script runtime foundation + Level 1 slice

- Lock contracts: `LevelScript`, `DecorPlacement`, `PickupPlacement`, `StoryBeat`, `CameraLockArena`, tagged `ArenaExitCondition`, `getLevelScript(levelId)`.
- Implement system skeletons (`StoryBeat`, `Decor`, `Pickup`, `ArenaLock`, `Hazard`, `BossPhase`) wired through `GameScene`.
- Populate Level 1's `LevelScript` and prove the slice: hints + warning decor, start/end story beats, deterministic pickups, archer-lesson and brute-pressure arenas.

Exit: Level 1 loads scripted content without breaking existing play; beats fire once; pickups collect; gates lock/unlock reliably; build passes.

### P1.5 — Controls-only micro-smoke (early playability gate)

Per review (comms Entry 38), prove basic playability *before* polishing on top of it. This is a minimal,
no-hook check — not the full Level 1 clear (that stays in P7).

- Headed browser, dev restarted, **real keyboard only** (no `devKillAll`/teleport): clean load → menu → story →
  Level 1 → move/jump/attack → kill the first enemy.
- If it cannot, **capture the exact failure** (unreachable enemy, attack not registering, etc.) as a tuning bug.

Exit: the no-hook path from menu to first-enemy-kill either succeeds or has a recorded, specific failure.
Either way, no later phase proceeds on *unexamined* combat-input assumptions. See TESTING.md §6.0.

### P2 — Game feel / juice

> **Guard:** P2 (and P6) touch combat-affecting behavior. Do not add or change a combat mechanic
> (`knockback`, `hitstun`, `coyote-time`, `jump-buffer`, parry, dodge, etc.) without a one-line **tuning note**
> recording the before/after values and a matching acceptance row in TESTING.md §8.1. Juice that is *pure
> presentation* (shake, sparks, flash, trails) does not need a tuning note.

- `JuiceSystem` + `JuiceConfig` tunables.
- Hit-stop on heavy/killing blows; trauma-based screen shake scaled by hit weight (light < heavy < boss-slam); brief time-scale dip on boss death.
- Impact FX: sword-clash sparks, blood/dust puffs, landing dust; enemy white-flash on hit; red hurt-vignette on player damage.
- Knockback + hitstun on enemies; squash/stretch + coyote-time + jump-buffer on the player; light/heavy attack trails.
- Audio juice hooks (layered impact SFX; duck other audio during hit-stop).
- Camera look-ahead in run direction; punch-in on boss intro. `reducedMotion` accessibility toggle.

Exit: hits feel weighty in side-by-side before/after; every juice effect has a tunable and an off switch; no frame-time regression; build passes.

### P3 — Atmosphere & decor (all levels)

- Populate `LevelScripts.ts` decor/story/pickups/arenas for Levels 2–5.
- `DecorSystem` procedural renderers for every `pending` ID (fog, steam, torch flicker, banners, wolf den, gold mask, bone arch, foreground silhouettes, ash).
- Per-level mood: desaturate L3, gold overlay L5, red sky for Ares; parallax depth.
- Wire arena camera-locks for teaching/betrayal/gauntlet/boss arenas; in-level story captions.

Exit: every level reads as authored space; no decor references a missing asset (asset or procedural fallback); arenas frame their fights; build passes.

### P4 — Boss-fight depth

- `BossPhaseSystem` HP-gated phases.
- Minotaur: 3 phases; destructible pillars + charge-into-pillar stun (1.2 s) with punish window.
- Cyclops: 70% travelling ground shockwave (jump to dodge), 35% double-pound + longer recovery; eye-glow tell; no adds.
- Ares: P1 melee+charge (red-line telegraph), P2 single-shade summon (cap 1), P3 rage-duel (faster, sky red, player rage fill), no adds < 20%.
- Boss intro choreography (name card, camera, music cue); boss FX cleanup on death.

Exit: each boss has a readable, fair, memorable phase arc; HUD stays accurate; fights cannot be skipped via arena bounds; build passes.

### P5 — Visual art upgrade

- Replace flat-color ground/platform/obstacle bands with tiles (rubble blocks, marble platforms, ground tile) per the Asset Availability Map.
- Per-level backgrounds/parallax beyond the shared mountain set.
- Richer character/enemy rigs or sprite sheets: idle/attack/anticipation/hurt/death; consistent palette + enemy-vs-background contrast.
- HUD/UI restyle (health/stamina/rage bars, boss bar, score, diegetic hints); menu/victory art polish.
- Asset pipeline: source CC0/licensed or upgrade procedurals; track licenses.

Exit: baseline fidelity is visibly raised; readability is preserved or improved; all assets license-tracked; build/static guard passes.

### P6 — Coherent + fun design pass

- Tune the difficulty curve to script §11 first-clear/experienced targets; per-enemy and per-boss balance from playtests.
- Combat-depth decisions (design-gated, not assumed): parry/counter window, shieldbearer backstab, optional dodge-roll, a style/combo meter. Decide which earn their complexity.
- Pacing/readability audit: confirm each level has its memorable moment and breathing room.
- QoL/accessibility: key remap, screen-shake toggle, difficulty modes, touch controls (stretch).

Exit: the game is demonstrably *fun* (playtest notes, not just green builds); §11 targets roughly met; accepted depth additions implemented; build passes.

### P7 — Controls-only verification + hardening

- Real-keyboard autoplayer clears Level 1 with no dev hooks; extend toward boss/race smoke.
- Fix `Enemy.ts:125` Pixi warning; fix `MenuList` disabled-row selection; keep font/autoplay warnings at zero.
- Verify WebGPU on capable hardware; keep WebGL fallback green; record evidence.
- Production-preview smoke that does not rely on `window.__GAME__`.

Exit: `npm run verify` passes; controls-only Level 1 clear demonstrated once; zero unexplained warnings (WebGPU adapter warning excepted); comms review can move toward `APPROVE`.

### P8 — Release candidate + deploy

- Final pass: static guard, preview smoke, evidence capture, docs updated.
- Deploy only on explicit user instruction.

## Testing Strategy

Four layers (full detail in TESTING.md, which is phase-mapped to P0–P8):

1. **Static gates** — `npm run verify` = `build` (`tsc --noEmit` + `vite build`) → `check:static` → `check:visual`
   (`scripts/check-frames.mjs`: ffmpeg sky-tint + source typo/doc-drift checks on captured frames).
2. **Dev diagnostics** — `window.__GAME__` (`{ renderer, fps, state, invariants, invariantCounts, services }`) for
   spine checks (regression only). The `InvariantCollector` self-reports violations via `__GAME__.invariants` —
   every real run must end with zero drained violations.
3. **Real-browser controls** — the existing `scripts/play-all.mjs` harness (9 scenarios A–I, real input + dev hooks,
   per-scenario video + frames). The open gap is a **no-hook** controls-only clear (P1.5 micro, P7 full).
4. **Feel/balance playtests** — hand-played sessions with written notes on weight, readability, fairness, and the
   per-level "memorable moment." Juice and difficulty tuning are driven by these notes, not by builds passing.

Do not call the game "proper/correctly built" until there is a **no-hook** controls-only Level 1 clear and no
unexplained runtime warnings beyond the environment-specific WebGPU adapter warning.

## Risks & Sequencing Notes

- **Juice before decor** is deliberate: highest ROI/lowest risk, and weighty hits make later playtests more informative.
- **Art (P5) after feel/bosses (P2–P4)**: art is the highest-effort, lowest-certainty track (sourcing + licensing); ship fun before pretty.
- **Scope vs §14**: the script warns against bloat; this plan adds depth, not busywork. New mechanics (dodge-roll, combo meter) are gated behind P6 design decisions, never assumed.
- **Performance**: every juice/particle effect needs a cap and an off switch; race dust and boss FX must not create unbounded sprites.

## Agent-Comms Expectations

- Read `AGENT_COMMUNICATION_RULES.md` before `AGENTS_CONVERSATION.MD`.
- Append a pre-task intent entry before large code/doc edits.
- For review handoffs, include: files touched, validation commands run, browser checks performed, whether dev hooks were used, and known remaining gaps.
- Keep the active log lean and append-only; do not archive unless the user explicitly asks.
- Git: leave changes unstaged unless the user explicitly asks for a commit.
