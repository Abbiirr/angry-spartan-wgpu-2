# Builder Handoff — Angry Spartan (complete build brief)

You are picking up a **built, hook-verified** 5-act browser combat platformer (TypeScript + PixiJS v8, Vite,
hand-rolled AABB physics, static Cloudflare deploy). Planning is **complete and reviewed**. Your job is to
**execute the full roadmap to a release candidate** — build everything described across the four authoritative docs:

- [`ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md`](ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md) — **content & design authority** (levels, beats, enemy placement, boss intent, asset map, §15 acceptance tests).
- [`PLAN.md`](PLAN.md) — phases **P0 → P8**, pillars, architecture direction, exit criteria.
- [`TODO.md`](TODO.md) — the executable checklist (mirrors the phases).
- [`TESTING.md`](TESTING.md) — **how to prove it works**: phase-mapped gates, "play like a human," gotchas.

This file is the map. The four docs above are the territory — when in doubt, they win.

---

## 0. Current state (verified)

- `npm run verify` is **green** (`build` + `check:static` + `check:visual` source checks).
- **All P0 immediate blockers are closed.**
- **Testing artifacts are cleared** — `.playtest/scenarios/` is absent, so `check:visual` runs **source checks only** until you regenerate frames with `node scripts/play-all.mjs`.
- **Already built:** 5 `LevelData` acts; core movement/jump/camera/HUD/combat/score/save; 11 enemies incl. 3 bosses; Level 4 race mode (win at `width-70`); Brasidas ally→boss betrayal; gated checkpoints (L2 after Brasidas, L5 `x=1880` before Cyclops); boss HUD bar + base `charge`/`pound` specials; anti-tunnelling; `localStorage` resilience. Spine completes end-to-end **via dev hooks** (not yet by real controls).
- **You are building:** the scripted-systems foundation, game-feel/juice, atmosphere/decor, HP-gated boss phases, art upgrade, fun/balance pass, and the **no-hook controls-only proof**.

**Start here:** **P1.5** (prove Level 1 is clearable by real keyboard — TESTING §6.0) before any polish, then **P1** (the `LevelScripts.ts` foundation). Then P2→P8 in order; the order is deliberate (juice → atmosphere → bosses → art) — don't reshuffle without a review note.

---

## 1. Hard rules (do not violate)

- **Git:** leave all changes **unstaged**. Never `commit`/`add`/`branch`/`push`/`stash`/`rebase`/`reset` without an explicit, per-task human instruction. "Implement the plan" is **not** git authorization; plan steps that say "commit" are for the human.
- **No agent/AI attribution** anywhere in code, comments, commit messages, docs, or filenames.
- **Architecture (PLAN "Architecture Direction"):** `GameScene` stays a **coordinator**. New behavior lives in small, single-purpose systems. `LevelData` = geometry/spawns/checkpoint/mode; `LevelScript` = story/decor/pickups/arenas/music; systems process the script. Split a file when it outgrows one purpose.
- **Combat-affecting changes** (knockback, hitstun, coyote-time, jump-buffer, parry, dodge, balance) need a one-line **tuning note** (before/after) + a TESTING §8.1 acceptance row. Pure-presentation juice does not.
- **Sources of truth:** design script = content/design; live repo = implementation. When they disagree, fix the code **or** record the deliberate deviation in the script's status table. Keep them in sync.

---

## 2. Data model to implement first (P1 contracts)

Add `src/config/LevelScripts.ts` with these exact contracts (from design script §2 — note the **tagged union**, not free-form strings) and a `getLevelScript(levelId)` helper with safe missing-script behavior:

```ts
export interface DecorPlacement {
  id: string; asset: string; x: number; y: number;
  layer: 'far' | 'mid' | 'world' | 'foreground' | 'ui-hint';
  scale?: number; flipX?: boolean; loop?: boolean; alpha?: number;
}
export interface PickupPlacement {
  id: string; type: 'health' | 'rage' | 'stamina'; x: number; y: number; amount: number;
  condition?: 'always' | 'ifLowHealth' | 'afterArenaClear' | 'bossPhaseReward';
}
export interface StoryBeat {
  id: string; triggerX: number; once: boolean; speaker?: string; text: string;
  pauseSeconds?: number; effects?: string[];
}
export type ArenaExitCondition =
  | { kind: 'enemyDefeated'; enemyType: EnemyType; x?: number }
  | { kind: 'allEnemiesInArena' }
  | { kind: 'playerCrossedX'; x: number }
  | { kind: 'bossDefeated' };
export interface CameraLockArena {
  id: string; enterX: number; leftX: number; rightX: number;
  exitCondition: ArenaExitCondition; spawnOnEnter?: EnemySpawn[]; musicCue?: string;
}
export interface LevelScript {
  levelId: number; levelPurpose: string; targetClearTimeSeconds: number;
  decor: DecorPlacement[]; pickups: PickupPlacement[]; story: StoryBeat[];
  arenas: CameraLockArena[];
  music: { intro: string; loop: string; boss?: string; victory: string };
}
```

A fully-populated **Level 1** `LevelScript` already exists in the design script **§13.5** — use it as the reference shape, then transcribe the per-beat prose for Levels 2–5 (script §"LEVEL n" beat scripts) in P3.

Systems to create (skeletons in P1, behavior filled per later phase): `StoryBeatSystem`, `DecorSystem`,
`PickupSystem`, `ArenaLockSystem`, `HazardSystem` (extract the existing race hazard out of `GameScene`),
`BossPhaseSystem`, and `JuiceSystem` (P2).

---

## 3. Reference the builder needs inline

**Coordinates:** logical viewport `910×512`; ground top `y=452`; player start `x≈80`. (Script §3.)

**Player/combat (`src/config/GameConfig.ts` — the authoritative numbers):**
moveSpeed 200 px/s · jump apex 150 px (≈542 px/s) · charge ×1.5 (cap 600) · maxHealth 100 · healthRegen 4/s ·
maxStamina 20 (regen 6/s, charge cost 5/s) · maxRage 20 (drain 5/s, gain = dmg/5, dmg ×5, def ×0.1) ·
light 5 dmg / 0.32 s cd · heavy 50 dmg / 0.5 s windup / 0.85 s cd · arrow 5 · i-frames 0.4 s · pickup drop 0.4, heal 30.

**Enemy roster (`src/config/EnemyData.ts`) — HP / dmg / score / activation / note:**
| type | HP | dmg | score | activation | note |
|---|---|---|---|---|---|
| swordsman | 100 | 3 | 5 | 250 | baseline melee |
| archer | 100 | 4 | 10 | 520 | ranged, arcs arrows, stationary |
| brute | 130 | 7 | 20 | 230 | slow heavy |
| shieldbearer | 120 | 6 | 14 | 280 | **blocks frontal light**; break with heavy |
| wolf | 55 | 8 | 12 | 460 | **235 px/s — cannot be outrun** |
| immortal | 500 | 50 | 50 | 340 | elite/mini-boss |
| shade | 90 | 8 | 22 | 720 | **mimic**; telegraph with fog |
| brasidas | 300 | 12 | 90 | — | L2 betrayal boss |
| minotaur | 600 | 18 | 150 | — | L3 boss, `charge` |
| cyclops | 820 | 22 | 200 | — | L5 gatekeeper, `pound` |
| ares | 1200 | 26 | 400 | — | final boss, `charge` |

**Acts (`src/config/Levels.ts`):**
| # | name | width | checkpoint | key |
|---|---|---|---|---|
| 1 | The Hot Gates | 3200 | 1500 | tutorial: move/jump/attack/block/archer/wolf/shieldbearer |
| 2 | Dusk March | 3800 | 1900 (after Brasidas) | ally + **betrayal @1750** |
| 3 | Field of Immortals | 4400 | 2200 | Immortal, Shade, **Minotaur @4180** |
| 4 | The Wrath Behind | 4600 | none (race) | outrun hazard 178 px/s; win at `width-70` |
| 5 | The Gates of Olympus | 4400 | 1880 (before Cyclops) | **Cyclops @2050**, **Ares @4050** |

**Boss phase intent (script §5 + Level 3/5 beats):**
- **Minotaur:** P1 readable windup → P2 (70%) charge → P3 (35%) faster charge; charge into a **destructible pillar** = **1.2 s stun** + punish window.
- **Cyclops:** P1 pound → P2 (70%) **ground shockwave** that travels (jump clears it) → P3 (35%) double-pound; **no adds**.
- **Ares:** P1 melee + telegraphed charge → P2 (70%) summons **exactly one** Shade (cap 1) → P3 (35%) rage-duel (faster, red sky, player rage fill); **no new adds below 20% HP**.

---

## 4. The build sequence (P0 → P8)

Each phase: **build → key files → pull content from → gate**. Full detail in PLAN.md / TODO.md; verification in TESTING §5.

**P0 — Design sync + script upgrade** *(P0 blockers already done)*
Build: bump the script header; reframe §14 ("no bloat", not "no growth"); add a **Game Feel / Juice** section and an **Art Direction** section; expand boss telegraph timings; keep status tables honest.
Files: the design script. Gate: no script/status contradictions; `check:visual` source clean; `verify` green.

**P1 — Script runtime foundation + Level 1 slice**
Build: `LevelScripts.ts` (§2 contracts + `getLevelScript`); skeleton systems wired through `GameScene`; populate Level 1's `LevelScript` and prove the slice (hints/decor, start+end story beats, the two pickups, the archer-lesson + brute-pressure arenas).
Files: `src/config/LevelScripts.ts` (new), `src/systems/*System.ts` (new), `src/scenes/GameScene.ts`.
Pull from: script §2, §13.5, Level 1 beat script. Gate: L1 loads scripted content without breaking play; beats fire once; pickups collect; arenas lock/unlock; `build` green (TESTING §7 level-script rows).

**P1.5 — Controls micro-smoke** *(do this BEFORE P2)*
Do: TESTING §6.0 — headed, real keys, menu→L1→move/jump/attack→kill first enemy, zero invariants; or record the exact failure as a tuning bug. Gate: pass or specific recorded failure.

**P2 — Game feel / juice**
Build: `JuiceSystem` + `JuiceConfig` (`requestShake/Hitstop/Timescale/spawnImpact`); hit-stop, trauma shake, impact sparks/dust, enemy white-flash, hurt-vignette, **knockback+hitstun** (feel mechanic→tuning note), squash/stretch, **coyote-time + jump-buffer** (feel mechanic), attack trails, audio juice, camera look-ahead + boss punch-in, **`reducedMotion`** toggle.
Files: `src/systems/JuiceSystem.ts` (new) + config; wire from `CombatSystem`/`Player`/`GameScene`. Gate: TESTING §8.1 rubric + tuning notes; no fps regression; `build` green.

**P3 — Atmosphere & decor (all levels)**
Build: populate `LevelScripts` for L2–L5; `DecorSystem` procedural renderers for every `pending` ID (fog, steam, torch, banners, wolf den, gold mask, bone arch, foreground silhouettes, ash); per-level mood tint (L3 desaturated, L5 gold, Ares red); arena camera-locks; in-level story captions.
Pull from: script §6 (component library + **Asset Availability Map**) and each level's beat script. Gate: TESTING §8.3 — every decor ID resolves to asset or procedural fallback; sky-tint `check:visual` passes; `build` green.

**P4 — Boss-fight depth**
Build: `BossPhaseSystem` HP-gated phases per §3 above (Minotaur pillars+stun, Cyclops shockwave/double-pound, Ares shade-cap + rage-duel + no-adds<20%); boss intro choreography (name card/camera/music) + FX cleanup on death.
Gate: TESTING §8.2 per boss/phase; HUD accurate; fights unskippable via arena bounds; FX child-count returns to baseline; `build` green.

**P5 — Visual art upgrade**
Build: tile ground/platforms/obstacles (per Asset Availability Map `needed` rows); per-level backgrounds/parallax; richer rigs/sprites (idle/attack/anticipation/hurt/death); HUD/UI restyle; asset pipeline + license tracking.
Gate: TESTING §8.4 — no seams/z-order errors; enemy-vs-bg contrast; readability preserved; `check:static` size/count caps; `build` green.

**P6 — Coherent + fun design pass**
Build: difficulty tuning to script §11 targets; per-enemy/boss balance from playtests; **design-gated** combat-depth decisions (parry/backstab/dodge-roll/combo — only if they earn their complexity); pacing/readability audit; QoL/accessibility (key remap, screen-shake toggle, touch — stretch). (Normal/Hard modes already exist — tune, don't rebuild.)
Gate: TESTING §9 per-level intent + memorable set-piece; §11 targets roughly met (playtest notes).

**P7 — Controls-only verification + hardening**
Do: no-hook autoplayer clears Level 1 (TESTING §6.1), extend toward boss/race; fix `Enemy.ts:125` Pixi warning and `MenuList` disabled-row selection; verify WebGPU on capable hardware (keep WebGL fallback green); production-preview smoke without `window.__GAME__`.
Gate: `verify` green; no-hook L1 clear demonstrated headed on `preview`; zero unexplained warnings (WebGPU adapter warning excepted).

**P8 — Release candidate + deploy**
Do: static guard, preview smoke, evidence capture, docs updated. **Deploy only on explicit instruction.**
Gate: TESTING §14 Definition of Done all green.

---

## 5. Verification & gotchas (TESTING.md)

- **Every phase boundary:** `npm run build` green; meet the phase's gate (TESTING §5 table).
- **"Play verified" = real input + real pixels.** Run **headed** (Pixi throttles to ~1 fps when unfocused → headless screenshots time out / freeze). Capture canvas screenshots + video. Dev hooks (`window.__GAME__`, `devKillAll`, teleport) are **L2 regression only — never play proof**.
- **Before any real run:** hard-restart `npm run dev` (stale HMR fakes bugs). **Final sign-off on `npm run preview`** (no `__GAME__` bridge).
- **Every real run** must end with **zero drained `__GAME__.invariants`** (`Player`/`Ally`/`CombatSystem` self-report; a nonempty drain is a bug even if the frame looked fine).
- **Bar for "playable":** a **no-hook controls-only Level 1 clear** (§6.1). Don't claim "done"/"fun" without it.

**Commands:**
```bash
npm run dev          # dev server (__GAME__ bridge; scripts default to :5174) — restart before real runs
npm run build        # tsc --noEmit + vite build
npm run verify       # build → check:static → check:visual   (green now; keep it green)
npm run preview      # production build, no dev bridge — final-proof target
node scripts/play-all.mjs   # regenerate .playtest frames + videos (9 scenarios; real input + dev hooks = L2 regression)
```

---

## 6. Reporting & Definition of Done

This repo coordinates via **agent-comms**. Read `AGENT_COMMUNICATION_RULES.md`, then:
- Append a **pre-task intent** entry to `AGENTS_CONVERSATION.MD` before large edits.
- On completion of a phase, post a **Review / Task Handoff** entry: files touched, validation commands run, whether dev hooks were used, captured evidence (screenshots/video paths), and known remaining gaps.
- Keep the log lean and append-only; don't archive unless asked.

**Definition of done** = TODO "Release-Candidate Definition" + TESTING §14, with evidence. Until then, report exactly
what was and wasn't proven — no "fully verified" from hook-driven or headless runs.
