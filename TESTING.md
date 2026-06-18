# Angry Spartan — Testing & Verification

> **Status: finalized 2026-06-18** (iteratively reviewed in agent-comms); phase-mapped to PLAN.md P0–P8.
> `npm run verify` is **green**; `check:visual` runs its source checks even when frames are absent (regenerate
> frames with `play-all` for the pixel/sky stage).

How we prove the game is *correctly made and actually fun* — by **playing it like a human and watching it
with our eyes**, not by pumping its update loop or trusting a debug hook. This document is the bar, and it is
**phase-mapped to [`PLAN.md`](PLAN.md) (P0–P8)** so implementers know which tests gate each phase.

A change is not "verified" until it has been driven by real input on a non-throttled target and confirmed with
captured visual evidence. Companion docs: [`PLAN.md`](PLAN.md), [`TODO.md`](TODO.md),
[`ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md`](ANGRY_SPARTAN_FULL_LEVEL_DESIGN_SCRIPT.md) §15 (acceptance tests).

---

## 0. First principle: play it, don't simulate it

The recurring trap on this project is "verifying" by calling `window.__GAME__`, `devKillAll`, teleport, or pumping
`services.scenes.update(dt)`. That proves **wiring**, not **play**. It cannot prove combat fairness, boss
readability, race timing, juice weight, visual clarity, or that a human can actually finish a level.

> **Driving must be real input. Judging must be real pixels.** Reading state to *assert outcomes* is fine.
> Driving the game *through* a hook — or claiming "play verified" from a hook-driven run — is not.

The existing harness (`scripts/play-all.mjs`) drives **real input *and* dev hooks** (`killAll`, `teleport`) to
cover scenarios fast. That is valuable for regression, but the open blocker (comms Entry 33) is a **no-hook**
controls-only clear. This doc keeps both, clearly separated.

---

## 1. The four verification layers (what each can/can't prove)

| Layer | Tooling | Proves | Does NOT prove |
|---|---|---|---|
| **L1 Static gates** | `npm run verify` (`build` → `check:static` → `check:visual`) | Compiles/types; static-host shape; coarse per-frame pixel sanity; source typos/doc-drift | Playability, fairness, feel |
| **L2 Dev spine (regression)** | `__GAME__`, `devKillAll`, teleport, `services.scenes.update` | Scene flow, data wiring, entity/boss presence, invariant violations | Playability, feel, visuals |
| **L3 Controls-only play** | Real keyboard (headed Playwright / `play-all` no-hook path) | A human-equivalent can move/fight/finish by input | Subjective feel (needs eyes) |
| **L4 Feel & visual playtest** | Headed play + screenshots + video + human judgment | Weight, readability, telegraphs, atmosphere, art, "is it fun" | (top of the pyramid) |

L1–L2 are fast safety nets. **L3 is the floor for "playable." L4 is the floor for "nicer/done."** Never report
"proper/built/fun" on L1–L2 alone.

---

## 2. Environment gotchas — neutralize before every real run

These have produced **phantom failures**. Skip this and you will chase ghosts.

### 2.1 Headless rAF throttle (the #1 enemy)
Pixi's ticker throttles to **~1 fps when the tab is not focused/visible** (headless or backgrounded). Real-time
key-driven play looks frozen; screenshots time out or capture a stale frame. Neutralize, in priority order:
1. **Run headed and focused** — Playwright `headless: false` + `page.bringToFront()`. Mandatory for L3/L4.
2. Keep a **single foreground tab**; never background it mid-run.
3. **Frame-advance waits**, not wall-clock sleeps: after input, wait until the render frame counter advances.
4. Update-pump via `__GAME__.services.scenes.update(dt)` is **L2 only** — never play or visual proof.

### 2.2 Stale Vite HMR cache (phantom bugs)
After many hot reloads, the running module can diverge from source, faking bugs. Before any real run:
**hard-restart `npm run dev`**, or — for final sign-off — verify against **`npm run preview`** (production build:
no HMR, **no `__GAME__` bridge**).

### 2.3 It's a `<canvas>` — DOM snapshots are useless
All state is drawn to one canvas. Use **canvas screenshots** (`page.screenshot()`), never DOM snapshots.

### 2.4 Animated & non-deterministic — don't pixel-diff gameplay
Golden-frame diffs are valid only for **near-static screens** (menu, mode select, victory, game-over, HUD). The
`check:visual` gate deliberately uses **coarse region/chroma sampling** (sky tint), not strict diffs. For dynamic
gameplay, capture at **scripted beats**, judge by eye against §8, and **record video** for set-pieces.

### 2.5 Renderer parity (WebGPU vs WebGL)
Prefer WebGPU, fall back to WebGL/Canvas. The current env reports `No available adapters` → **WebGL only**.
WebGPU must be verified separately on capable hardware; both paths must render levels identically. Record
`__GAME__.renderer` (dev) + a screenshot from each.

### 2.6 Audio is gesture-gated
Autoplay is blocked until the first gesture. Expect silence before the first key/click; assert SFX/music only
after a real input. Zero autoplay warnings after the first gesture.

---

## 3. Tooling & how to run

```bash
npm install
npm run dev          # vite dev server (scripts default to http://localhost:5174); has __GAME__ bridge — restart before real runs (§2.2)
npm run build        # tsc --noEmit + vite build → dist/
npm run check:static # static-host guard (no _worker.js/functions; size + count caps)
npm run check:visual # node scripts/check-frames.mjs — source checks always run; pixel/sky checks need ffmpeg + a prior play-all run
npm run verify       # build → check:static → check:visual
npm run preview      # serves the production build — NO __GAME__ bridge; final-proof target
```

### 3.1 Existing play + visual pipeline (use it; don't reinvent it)
- **`scripts/play-all.mjs`** — Playwright harness, 9 scenarios **A–I**: Normal Victory, Hard Mode, Death Run,
  Pause/Resume, Level Select, Mute, Save/Load, Ally Betrayal (L2), Race Finish (L4). Drives **real input + dev
  hooks**; writes per-scenario **video** + milestone **shots** + `summary.json` under
  `.playtest/scenarios/<name>/`. Harness `t` helpers: `boot, newGame, advanceStory, walk, jump, lightAttack,
  heavyAttack, block, rage, hardMode, goTo, killAll, teleport, fillRage, hurt, killSelf, mute, pause, levelSelect,
  save/load`. (Note: **Normal/Hard modes already exist** — scenario B.)
- **`scripts/play-live.mjs` / `scripts/play-full.mjs`** — live/full playthrough variants.
- **`scripts/check-frames.mjs`** (`check:visual`) — consumes `.playtest/scenarios/*/shots/*.png`: ffmpeg
  `signalstats` **sky-tint** checks (dusk L2/L4 must read pink, day L1/L3/L5 must read blue → catches wrong sky
  asset) + **source checks** (menu typos, README level-count drift). Exits non-zero (CI-wireable); writes
  `visual-checks.json`. Bug classes catalogued in `BUGS.md`.

> Gap to close (P7): `play-all` uses `killAll`/`teleport` — Scenario A's older "no dev hooks" label is inaccurate;
> treat it as **L2 regression**, not no-hook proof. The **no-hook** controls-only clear (§6) is the new bar.

### 3.2 Dev hooks (dev builds only; assert-only, never the driver for L3/L4)
`window.__GAME__` = `{ renderer, fps, state, invariants, invariantCounts, services }` where:
- `state` = active scene's `debugState()` (scene-specific: e.g. GameScene exposes player/enemies/score/level/paused).
- `invariants` = **drains** runtime invariant violations on read (delivered once); `invariantCounts` = cumulative.
- `services` = `{ app, input, audio, scenes, save, invariants }`. Update-pump path: `services.scenes.update(dt)`.
- Spine hooks: `GameScene.devKillAll()` and the teleport helper — reach via the active GameScene. **Label as L2.**

### 3.3 Invariants as a free bug detector
`Player`, `Ally`, and `CombatSystem` record invariant violations into the `InvariantCollector`. **Every real run
(L2–L4) must end with zero drained `__GAME__.invariants`.** A nonempty drain is a bug, even if the frame looked fine.

---

## 4. How to "play like a human"

### 4.1 Input vocabulary (reuse `play-all`'s helpers)
Model holds with down→wait→up; taps for jump/attack. Codes (`src/config/Controls.ts`): `KeyA/KeyD` move,
`Space`/`KeyW` jump, `KeyJ` light, `KeyK` heavy, `ControlLeft` block, `ShiftLeft` charge, `KeyQ` rage,
`Escape` pause, `KeyM` mute, `Enter` confirm. Between actions, wait on rendered frames (§2.1.3).

### 4.2 Hybrid acceptance runs (the pragmatic L3 bar)
Drive **only** by real keyboard (no `killAll`/`teleport`). You **may read** `__GAME__.state`/`.invariants` (dev)
to assert outcomes. For final proof on `preview`, the bridge is gone — assert via canvas/visual + console.

### 4.3 The Level-1 autoplayer bot (no-hook clear — P7)
A small heuristic policy (not game AI): read `state.player` + nearest enemy → approach → attack in range →
`block` on enemy wind-up → back off when low → `rage` when full and pressured → emit **real keys**. Goal: clear
Level 1 with **no dev hooks**. Bot success = playability proof; bot failures = **tuning bugs** (spacing, telegraph,
cooldown) → file them.

### 4.4 Capture cadence (every real run)
Screenshot the canvas + record video at: load → first contact → connected hit → kill → checkpoint → boss intro →
**each boss phase** → death → level transition → victory. Reuse `.playtest/scenarios/<name>/{shots,video}` or
`shots/` for ad-hoc.

---

## 5. Phase → gating tests (P0–P8)

Each phase ships only when its gate is green. Sections referenced are below.

| Phase | Gating tests |
|---|---|
| **P0** Design sync | §13 source checks clean (`check:visual` source pass); no script/status contradictions |
| **P1** Script foundation + L1 slice | §7 Level-script systems rows; `build` green; L1 still §6-playable with scripted content layered on |
| **P1.5** Controls micro-smoke | **§6.0** — menu→story→L1→move/jump/attack→first enemy killed (no hooks) **or** failure captured |
| **P2** Game feel / juice | §8.1 juice rubric (incl. `reducedMotion` off-switch, hit-stop bounded, particle caps, no fps regression) + §3.3 zero invariants |
| **P3** Atmosphere / decor | §8.3 decor rubric; §7 story-beats-once / arena lock-unlock / pickup-conditions; `check:visual` sky tints |
| **P4** Boss depth | §8.2 boss rubric per boss/phase; §7 boss rows; FX cleanup (child count returns to baseline) |
| **P5** Art upgrade | §8.4 art rubric; renderer parity (§2.5); `check:static` size/count caps |
| **P6** Fun / cohesion | §9 per-level intent + set-piece; §11 difficulty targets met per playtest notes |
| **P7** Controls-only verification | **§6** full no-hook L1 clear (headed, on `preview`); known-issue fixes (§13) |
| **P8** Release candidate | §12 build/deploy; §14 Definition of Done all green |

---

## 6. Controls-only Level 1 — the floor for "playable"

### 6.0 P1.5 micro-smoke (minimal, runs early — before P2/P3)
Headed, dev restarted, **real keys only, no hooks**:
- [ ] Clean load → `Enter` menu → mode → `Enter` → story → `Enter` into **Level 1**.
- [ ] `walk('right')` → `state.player.x` increases; camera scrolls.
- [ ] `jump()` → player rises/falls; `grounded` resets on landing.
- [ ] `light()` near the first Swordsman → its HP drops; **kill it** → `score` +5.
- [ ] **Or** capture the exact failure (e.g. enemy not reachable, attack not registering) as a tuning bug.
- [ ] Zero drained `__GAME__.invariants`.

Passing this early protects every later polish pass. It does **not** need to clear the whole level.

### 6.1 Full no-hook Level 1 clear (P7 gate)
Headed, dev restarted (then repeat on `preview`), real keys only:

1. ★ Menu → mode → story → Level 1 (screenshot each).
2. ★ `walk('right')` past the camera threshold; no out-of-bounds gap.
3. ★ `jump()` onto the first platform; `grounded` resets.
4. ★ Swordsman: take one hit (`health` drops, `rage` +~dmg/5), `block` the next, `light()` to kill (+5). Screenshot hit + kill.
5. ★ Archer (x≈1300): block/jump 1–2 arrows, close, kill (+10).
6. ★ Cross checkpoint at **x=1500** → checkpoint saved.
7. ★ Wolf pack (235 px/s — must be fought, not outrun): clear.
8. ★ Shieldbearer: `light()` negated head-on; `heavy()` breaks guard.
9. ★ Brute + remaining spawns → all 10 enemies dead → auto-advance to **Level 2** (bg morning→dusk).
10. ★ Zero drained invariants; zero console errors.

**Until this passes once (and again on `preview`), the game is not "play verified."**

---

## 7. Feature / system test matrix

Each row: **action → expected (assert via `__GAME__.state` where available + canvas screenshot).**

### Renderer
- [ ] WebGPU-capable browser → `renderer === 'webgpu'`; WebGL fallback plays identically; visual parity; no secure-context errors.

### Movement & camera
- [ ] `D`/`A` move + flip facing; `Space` jump arc; `grounded` resets on landing.
- [ ] Camera follows after threshold (≈ width/2), clamps to bounds (no black border, no early enemy reveal).
- [ ] (P2 feel) coyote-time + jump-buffer forgiving; landing dust appears.

### Resources & HUD
- [ ] Idle → stamina/health regen to caps (`maxStamina 20`, `maxHealth 100`); no overflow.
- [ ] Hold `Shift` moving → faster; stamina drains ~5/s; release stops.
- [ ] Take a hit → health −dmg, rage +dmg/5; **0.4 s i-frames** prevent instant re-hit.
- [ ] HUD bars screen-fixed; legible at 910×512 and scaled.

### Combat
- [ ] `J` near a Swordsman → −5; only closest enemy hit.
- [ ] `K` amid 2+ enemies → all in 200×50 take −50 after ~0.5 s wind-up.
- [ ] `Ctrl` during a swing → no damage; block anim/SFX.
- [ ] `Q` at full rage → red tint, outgoing ~×5, incoming ~×0.1, full bar empties in ~4 s.

### Enemies & AI (assert vs `EnemyData.ts`)
- [ ] Activation ranges: swordsman 250 / archer 520 / brute 230 / immortal 340 / wolf 460 / shieldbearer 280 / shade 720.
- [ ] HP/dmg/score: swordsman 100/3/5 · archer 100/4/10 · brute 130/7/20 · immortal 500/50/50 · wolf 55/8/12 · shieldbearer 120/6/14 · shade 90/8/22.
- [ ] Wolf (235 px/s) cannot be outrun; shieldbearer negates frontal `light`; shade mimics + stays killable.
- [ ] Floating enemy bars track position; arrows arc under gravity; off-screen arrows destroyed (no leak over 30 s).

### Level-script systems (P1/P3 — new)
- [ ] Story beats fire **once** at their trigger X.
- [ ] Every decor ID resolves to a real asset **or** a procedural fallback (no invisible/zero-size props).
- [ ] Scripted pickups honor conditions (`always`/`ifLowHealth`/`afterArenaClear`/`bossPhaseReward`).
- [ ] Arena gates lock on enter, release on the tagged exit condition.

### Checkpoints & gating (script §15.1)
- [ ] **L2:** reaching x=1900 before betrayal saves nothing; after Brasidas dies it saves once.
- [ ] **L5:** checkpoint is x=1880 (before Cyclops); respawn outside Cyclops combat range.
- [ ] **L4 (race):** no mid-checkpoint (`99999`); death restarts at level start.

### Race mode (L4, §15.2)
- [ ] Win at `x ≥ width − 70` → `won`; `ESCAPED` banner; advance to L5.
- [ ] Wolves skippable; ~2.2 s grace before the hazard advances; idling at start → caught/killed after grace.

### Menus, pause, persistence
- [ ] Arrow keys + `Enter` navigate Main↔LevelSelect↔GameMode; **disabled rows never selectable** via keys *or* hover (§13).
- [ ] `Esc` pause: enemy `x` unchanged across paused seconds; resume continues.
- [ ] High score persists across reload; checkpoint reload → **Continue** resumes `{level,x,health}`; blocked `localStorage` → no crash.

### Performance & cleanup
- [ ] ~60 fps (≥55 desktop) over ~5 s of combat; no dip during heavy juice FX.
- [ ] Boss/race/particle FX capped + cleaned (scene child count returns to baseline after a boss dies / leaving an FX zone).

---

## 8. Visual rubrics (the "nicer" tracks) — judge by eye, attach to comms

### 8.1 Game feel / juice (P2) — note: knockback, hitstun, coyote-time, jump-buffer are **feel mechanics** (they affect balance; each needs a tuning note + a row here)
- [ ] Heavy-hit frame: visible shake + enemy white-flash + impact sparks/dust + knockback.
- [ ] Hit-stop: heavy/kill briefly freezes frames (bounded duration; capture two frames showing the hold).
- [ ] Player damage: red hurt-vignette.
- [ ] Boss death: brief slow-mo / time-scale dip.
- [ ] `reducedMotion` ON removes shake/timescale (capture ON vs OFF); game still fully playable.
- [ ] Juice never hides the player silhouette; no fps regression; particles capped.

### 8.2 Boss depth (P4) — telegraph readability is the point
- [ ] Minotaur: charge wind-up readable; charge into a **destructible pillar** breaks it → visible stun pose + punish window.
- [ ] Cyclops: at 70% HP a **ground shockwave travels** and a **jump clears it**; eye-glow tell; no adds.
- [ ] Ares: phase 2 spawns **exactly one** Shade; phase 3 = red sky + faster combo; **no adds below 20% HP**.
- [ ] Boss intro (name card + camera) plays; HUD name + ratio correct; FX fully cleaned on death.

### 8.3 Atmosphere / decor (P3)
- [ ] Every scripted decor ID renders (asset or procedural) on the correct layer.
- [ ] Fog/steam alpha present but does **not** hide the player silhouette.
- [ ] Mood tint correct: L3 desaturated, L5 gold, Ares red — and `check:visual` sky-tint passes (dusk pink / day blue).
- [ ] Arena gates lock/unlock; story captions fire once.

### 8.4 Visual art upgrade (P5)
- [ ] Tile ground/platforms/obstacles render with no seams/z-order errors (before/after screenshots).
- [ ] Enemies contrast against background at every level.
- [ ] HUD/UI restyle legible at 910×512 and scaled; menu/victory polish reads intentional.

---

## 9. Per-level human playtest scripts (play it, feel it, watch it)

Play each level **headed**, by hand or bot, and record the observations. A level passes only when its intent lands
*and* its set-piece is memorable. Reuse `play-all` scenarios A/H/I for full/betrayal/race coverage.

- **L1 Hot Gates (teach):** does hint pacing teach move→jump→attack→block→shield→wolves without a menu? First archer readable/blockable? Wolf pack on flat ground? Shieldbearer un-mashable head-on? Feel: clean, fair, building.
- **L2 Dusk March (betrayal):** ally helps but doesn't play for you; the betrayal reads as a *moment*; can't trigger mid-air/mid-combo; checkpoint only after he dies; recovery pickup after. **Video the betrayal.**
- **L3 Field of Immortals (myth):** Immortal isolated to learn; Shade telegraphed by fog; pre-boss gauntlet not a 4-enemy dogpile; Minotaur arena wide enough; pillar stun readable. **Video the Minotaur.**
- **L4 The Wrath Behind (race):** win = reach end (not kill wolves); hazard delay understandable; obstacles visible against dust; shake never ruins jump reads; quick restart. **Video a full run.**
- **L5 Gates of Olympus (test):** checkpoint before Cyclops; Cyclops huge/slow/no-adds; Hall of the Slain not an unfair gang; Ares phases readable + shade cap holds + final phase intense not cheap; victory only after Ares + FX clear. **Video Cyclops + Ares + victory.**

---

## 10. Acceptance tests (cross-reference)

Execute design-script **§15** tables as written, recording pass/fail + evidence: §15.1 checkpoints · §15.2 race ·
§15.3 arena locks · §15.4 boss phases · §15.5 decor/asset coverage · §15.6 persistence · §15.7 rendering. Each maps
to a §7 row; the script is the spec, this file is the method.

---

## 11. Evidence & reporting

A run only counts if it produced **artifacts**: canvas screenshots + video (`.playtest/scenarios/<name>/` or
`shots/`); console log (errors vs known-env warnings vs unexplained — keep them distinct); `renderer` + `fps`;
drained `__GAME__.invariants` (must be empty); whether driving was **real keys or hooks**; target (dev restarted
or `preview`). Report into `AGENTS_CONVERSATION.MD` as a Review entry. "Play verified" requires **real keys +
captured visual evidence + a non-throttled target**.

---

## 12. Build & deploy verification

- [ ] `npm run verify` passes (build + static guard + visual checks). `check:visual`'s **source** checks (typos / README level-count) run with or without frames, so `verify` is green on a clean tree; its **pixel/sky** stage additionally needs ffmpeg + a prior `play-all` run (frames under `.playtest/scenarios/`). Regenerate with `play-all` to exercise the pixel stage; a `verify:static` (build + `check:static`) split is optional.
- [ ] `npm run preview` plays identically — re-run §6 (no-hook L1) + §9 set-pieces against it; zero console errors; no `__GAME__` dependence.
- [ ] After deploy: live HTTPS URL passes §5/§6.0 smoke + §6.1 L1 clear; set/update Cloudflare `compatibility_date`.
- [ ] Deploy only on explicit instruction.

---

## 13. Regression spine & known-issue guards

Keep as **fast L2 checks**, labelled spine-only (never play proof) — reuse `play-all` scenarios:
- [ ] L1→L2; L2 betrayal (allies 1→0, hostile brasidas 300 HP); L3 Minotaur + boss bar; L4 race hazard + exit; L5 Cyclops + Ares + Victory; high-score persistence; Save/Load Continue.

Known issues to re-check every build until fixed (PLAN P7):
- [ ] **`Enemy.ts:125` Pixi warning** — fix or document minimal repro + why benign.
- [ ] **`MenuList.setIndex`** accepts disabled rows via `pointerover` (`MenuList.ts:51`) and direct selection — must resolve to the first enabled row.
- [ ] `check:visual` source checks stay clean (menu typos, README level-count drift).
- [ ] Re-run §5 smoke + §6.0 micro-smoke after any change to physics, combat, or scene flow.

---

## 14. Definition of Done (sign-off gates)

Verified — not just built — only when **all** hold, with evidence:

- [ ] §6.0 micro-smoke green on dev **and** `preview` (build/deploy checks in §12).
- [ ] §6.1 no-hook Level 1 clear demonstrated headed, with screenshots, on `preview`, zero console errors, zero invariants.
- [ ] Full five-act spine completes (L2 regression acceptable for the non-L1 spine, but each boss/race also has one headed captured human/bot run).
- [ ] §8 visual rubrics pass for every shipped polish track (juice, bosses, atmosphere, art).
- [ ] §9 per-level intent + set-piece confirmed by a human playtest with video.
- [ ] WebGPU verified on capable hardware; WebGL fallback verified; visual parity confirmed.
- [ ] Design-script §15 tables recorded pass; `npm run verify` green.
- [ ] All non-environment console warnings fixed or documented.
- [ ] Difficulty roughly matches script §11 targets per playtest notes.

Until then: report exactly what was and wasn't proven. No "fully verified" from hook-driven or headless runs.
