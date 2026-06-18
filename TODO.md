# Angry Spartan — TODO

> **Status: finalized 2026-06-18** (iteratively reviewed in agent-comms). `npm run verify` is **green**; all P0
> immediate blockers are closed. Next is implementation — P1 (or P1.5 first). "Finalized" = roadmap, not RC.

Executable checklist for [`PLAN.md`](PLAN.md). Phases map to the plan's P0–P8 (plus the P1.5 gate).
Source of truth for content: [`ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md`](ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md).

> Git: leave changes unstaged unless the user explicitly asks for a commit.
> Each phase boundary must keep `npm run build` green.

## 0. Planning & Communication

- [x] Read `AGENT_COMMUNICATION_RULES.md` before `AGENTS_CONVERSATION.MD`.
- [x] Check active log entries before editing docs.
- [x] Append pre-task intent + discussion entry for this expanded plan.
- [x] Rebuild `PLAN.md` into the full polish roadmap (pillars + P0–P8).
- [x] Rebuild `TODO.md` to match the expanded plan.
- [ ] Append a concise status/handoff entry after each work phase.
- [ ] Await reviewer/user confirmation before the *next* plan rewrite — "discussion posted" is not standing approval to keep editing planning docs.

## P0. Design Sync + Script Upgrade

- [ ] Bump script header version to match its revision history.
- [ ] Reframe script §14 from "no growth" to "no bloat / no busywork."
- [ ] Add a **Game Feel / Juice** section (shake trauma model, hit-stop windows, impact-FX catalog, `reducedMotion` toggle).
- [ ] Add an **Art Direction** section (palette, contrast rules, tile-vs-procedural policy, per-level mood).
- [ ] Expand boss-phase specs with concrete telegraph timings + punish windows.
- [ ] Keep the built/pending status tables honest against the live repo.

### P0 immediate blockers — all CLOSED; `npm run verify` is GREEN
- [x] Fix `BROWSERTA` typo in `src/scenes/MainMenuScene.ts` → `HOLD · THE · PASS` (original phrasing; no *300* quote).
- [x] Fix `README.md` "three levels" → "5 levels" (all five acts named).
- [x] Make `check:visual` run source checks when frames are absent (clean-checkout gating) instead of hard-failing.
- [x] Relabel `scripts/play-all.mjs` Scenario A: `devKillAll`/`devTeleport` → L2 regression, not "no-hook" proof.
- [x] Move final invariant drain + `invariantCounts` read **before** `context.close()`/`browser.close()` in `play-all.mjs`.
- [x] Re-run `npm run verify` → green (build + check:static + check:visual).
- [ ] Optional: dedicated `verify:static` script (the `check:visual` robustness fix already lets `verify` pass on a clean tree). *(optional, not required)*

## P1. Script Runtime Foundation + Level 1 Slice

### Contracts
- [ ] Add `src/config/LevelScripts.ts`.
- [ ] Define `DecorPlacement`, `PickupPlacement`, `StoryBeat`, `CameraLockArena`, `LevelScript`.
- [ ] Define `ArenaExitCondition` as a tagged union (not free-form strings).
- [ ] Add `getLevelScript(levelId)` with safe missing-script behavior.
- [ ] Import scripts from `GameScene` (compile-only path); `npm run build`.

### System skeletons (coordinator-wired, behavior minimal)
- [ ] `StoryBeatSystem`, `DecorSystem`, `PickupSystem`, `ArenaLockSystem`.
- [ ] Extract race hazard into `HazardSystem` (or document why it stays in `GameScene`).
- [ ] `BossPhaseSystem` hooks.
- [ ] Keep `GameScene` a coordinator; do not grow all logic there.

### Level 1 vertical slice
- [ ] Populate Level 1 `LevelScript` from the design script.
- [ ] Decor/hints: move, jump, attack, block, shield, wolf-den warning, banners, gate props.
- [ ] Story beats: start + post-final-enemy.
- [ ] Pickups: `l1_first_blood_health` (`ifLowHealth`), `l1_brute_health` (`afterArenaClear`).
- [ ] Arenas: `l1_archer_lesson`, `l1_brute_pressure`.
- [ ] Verify Level 1 still starts/moves/attacks/clears with scripted content layered on.

## P1.5. Controls-Only Micro-Smoke (early playability gate)

- [ ] Headed browser, dev restarted, **real keyboard only** (no `devKillAll`/teleport).
- [ ] Clean load → menu → story → Level 1.
- [ ] `walk`/`jump`/`light` change real state; kill the first enemy (score +5).
- [ ] Zero drained `__GAME__.invariants`.
- [ ] If it fails, capture the exact failure as a tuning bug (do not proceed on unexamined input assumptions).
- [ ] (Full no-hook Level 1 clear stays in P7.) See TESTING.md §6.0.

## P2. Game Feel / Juice

> Guard: items marked **(feel mechanic)** change combat-affecting behavior — each needs a one-line tuning note
> (before/after values) + an acceptance row in TESTING.md §8.1. Pure-presentation juice needs neither.

- [ ] Add `JuiceSystem` + `JuiceConfig` (`requestShake/Hitstop/Timescale/spawnImpact`).
- [ ] Trauma-based screen shake scaled by hit weight (light < heavy < boss-slam).
- [ ] Hit-stop on heavy + killing blows; brief time-scale dip on boss death.
- [ ] Impact FX: sword-clash sparks, blood/dust puffs, landing dust.
- [ ] Enemy white-flash on hit; red hurt-vignette on player damage.
- [ ] Enemy knockback + hitstun on hit. **(feel mechanic — tuning note)**
- [ ] Player coyote-time + jump-buffer. **(feel mechanic — tuning note)**
- [ ] Player squash/stretch; light/heavy attack trails. *(presentation)*
- [ ] Audio juice: layered impact SFX; duck other audio during hit-stop.
- [ ] Camera look-ahead in run direction; punch-in on boss intro.
- [ ] `reducedMotion` accessibility toggle (scales shake/timescale to zero).
- [ ] Confirm per-effect tunables + off switches; no frame-time regression; `npm run build`.

## P3. Atmosphere & Decor (All Levels)

- [ ] Populate Level 2 script: ally intro, betrayal arena, post-betrayal recovery, exit beat.
- [ ] Populate Level 3 script: Immortal/Shade warnings, pre-Minotaur gauntlet, Minotaur arena.
- [ ] Populate Level 4 script: race hint, falling-rock/dust decor, obstacle beats, mid-race story, exit beat.
- [ ] Populate Level 5 script: Olympus approach, Cyclops arena, Hall of the Slain, Ares arena.
- [ ] `DecorSystem` procedural renderers for every `pending` ID (fog, steam, torch, banners, wolf den, gold mask, bone arch, foreground silhouettes, ash).
- [ ] Per-level mood tint/lighting (desaturate L3, gold L5, red sky Ares) + parallax depth.
- [ ] Wire arena camera-locks for teaching/betrayal/gauntlet/boss arenas.
- [ ] Wire in-level story captions via `StoryBeatSystem`.
- [ ] Map every decor ID to a real asset or procedural renderer; mark missing art `pending`, never silently absent.

## P4. Boss-Fight Depth

- [ ] Minotaur P1 slow/readable windup; P2 (70%) charge; P3 (35%) faster charge cadence.
- [ ] Minotaur destructible pillars + charge-into-pillar stun (1.2 s) + punish window.
- [ ] Cyclops P1 slow pound; P2 (70%) travelling ground shockwave (jump to dodge); P3 (35%) double-pound + longer recovery; no adds.
- [ ] Ares P1 melee+charge (red-line telegraph); P2 (70%) single-shade summon (cap 1); P3 (35%) rage-duel (faster, red sky, player rage fill); no adds < 20%.
- [ ] Boss intro choreography (name card, camera, music cue).
- [ ] Boss FX clean up on death; HUD stays accurate; fights unskippable via arena bounds.

## P5. Visual Art Upgrade

- [ ] Replace flat-color ground band with a tile (readability + art direction).
- [ ] Replace flat platforms with broken-marble tiles (`_180` / `_220`).
- [ ] Replace flat race obstacles with chipped-rock tiles (size variants).
- [ ] Per-level backgrounds/parallax beyond the shared mountain set.
- [ ] Richer rigs/sprites: idle/attack/anticipation/hurt/death; consistent palette; enemy-vs-bg contrast.
- [ ] HUD/UI restyle (health/stamina/rage/boss bars, score, diegetic hints); menu/victory polish.
- [ ] Asset pipeline: source CC0/licensed or upgrade procedurals; track licenses; static guard passes.

## P6. Coherent + Fun Design Pass

- [ ] Tune difficulty to script §11 first-clear/experienced targets per level.
- [ ] Per-enemy + per-boss balance from playtest notes (HP, telegraphs, spacing).
- [ ] Decide combat-depth additions (design-gated): parry/counter window, shieldbearer backstab, optional dodge-roll, style/combo meter — keep only what earns its complexity.
- [ ] Pacing/readability audit: confirm each level's memorable moment + breathing room.
- [ ] QoL/accessibility: key remap, screen-shake toggle, touch controls (stretch). (Normal/Hard difficulty modes already exist — verify/tune, don't rebuild.)

## P7. Controls-Only Verification + Hardening

- [ ] Real-keyboard Playwright smoke from a clean page: menu → mode → story → Level 1.
- [ ] Verify move/jump/block/attack change real state via `keyboard.down/up` (no dev hooks).
- [ ] Kill the first enemy without dev hooks; assert score/kill.
- [ ] Verify pause/resume (real Esc) + checkpoint/reload/continue.
- [ ] Extend the bot to clear all of Level 1 without `devKillAll`; convert failures into tuning fixes (TESTING.md §6.1).
- [ ] Run the full no-hook Level 1 clear headed on `npm run preview`; capture screenshots/video; zero invariants.
- [ ] Keep `devKillAll`/teleport as labelled regression-spine checks only (reuse `scripts/play-all.mjs` scenarios).
- [ ] Keep `check:visual` (sky-tint + source typo/doc-drift) green throughout.
- [ ] Fix `Enemy.ts:125` Pixi warning (or document minimal repro + why benign).
- [ ] Fix `MenuList` so disabled rows cannot become current via `setIndex`/pointerover.
- [ ] Keep font-decode + autoplay warnings at zero; treat WebGPU `No available adapters` separately.
- [ ] Verify WebGPU on capable hardware; keep WebGL fallback green; record renderer evidence.
- [ ] Production-preview smoke that does not depend on `window.__GAME__`.

## P8. Release Candidate + Deploy

- [ ] `npm run verify` passes.
- [ ] `npm run preview` smoke passes; capture menu + Level 1 evidence.
- [ ] `dist/` has no server runtime / `_worker.js` / Pages Functions.
- [ ] Set/update Cloudflare `compatibility_date` when deploying.
- [ ] Deploy only when explicitly instructed.

## Already Landed (regression-guard, do not redo)

- [x] Level 2 checkpoint gated until Brasidas defeated.
- [x] Level 5 checkpoint moved before Cyclops (`x = 1880`).
- [x] Level 4 race win is position-based, not enemy-clear based.
- [x] Anti-tunneling sub-stepping; `localStorage` try/catch resilience.
- [x] Full five-act spine completes end-to-end (dev-hook verified).
- [ ] Add regression checks for: L2 respawn after Brasidas gate, L5 respawn before Cyclops, L4 no-checkpoint replay.

## Release-Candidate Definition

The game is a release candidate only when all of these hold:

- [ ] `npm run verify` passes; dev + production preview have zero console errors.
- [ ] All non-environment warnings fixed or documented.
- [ ] Level 1 cleared once through controls-only automation.
- [ ] Full five-act spine passes (dev-hook regression).
- [ ] WebGPU verified on capable hardware; WebGL fallback verified.
- [ ] Scripted story/decor/pickup/arena systems wired for all five levels.
- [ ] Boss phase behavior implemented (or documented as intentionally deferred).
- [ ] Game-feel/juice layer in place with accessibility toggle.
- [ ] Difficulty roughly matches script §11 targets per playtest notes.
- [ ] Agent-comms review can reasonably move from `NEEDS_WORK` to `APPROVE`.
