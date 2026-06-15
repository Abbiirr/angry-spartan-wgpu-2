# Angry Spartan — Testing & Verification Plan

How I will actually **play the game and verify it is correctly made** — not just that it compiles. Covers the tooling I drive the browser with, a feature-by-feature test matrix mapped to [`FEATURES.md`](FEATURES.md), scripted playthroughs, and explicit pass/fail acceptance criteria. Each [`PLAN.md`](PLAN.md) phase "Verify" step has a matching scenario here.

---

## 1. How I run and observe the game

**Launch (dev):**
```bash
npm install
npm run dev          # Vite serves at http://localhost:5173
```
**Launch (production parity):**
```bash
npm run build && npm run check:static && npm run preview
```

**How I drive and observe it:**
1. **Browser automation (primary):** I use the Playwright browser tools to `navigate` to the dev URL, take a **snapshot** + **screenshot**, read **console messages** (must be error-free), **press keys** (A/D/Space/J/K/Q/Ctrl/Shift/Esc/arrows/Enter) to play, and `evaluate` JavaScript against the running page to read game state.
2. **State introspection hook:** the build exposes a tiny debug bridge in dev only — `window.__GAME__` returning `{ renderer:'webgpu'|'webgl'|'canvas', fps, scene, player:{health,stamina,rage,x,y,facing,grounded}, enemies:count, score, highScore, level, paused, gameOver }`. I read it via `browser_evaluate` to assert exact values rather than eyeballing. (Stripped from production builds.)
3. **Visual checks:** screenshots before/after each action to confirm sprites, HUD bars, backgrounds, and menus render (catch invisible/zero-size sprites that state alone won't reveal).
4. **Performance:** `evaluate` reads the Pixi ticker FPS (`app.ticker.FPS`, surfaced via `window.__GAME__.fps`); I sample over ~5 s of play and require a stable ~60 (≥ 55) on desktop.

If browser automation is unavailable in the environment, I fall back to launching the dev server and manually performing the same scripted steps, using the on-screen HUD and console for the same assertions.

---

## 2. Smoke test (must pass before anything else)
- [ ] App loads at the dev URL; **zero** console errors/warnings (ignore benign Vite HMR notices).
- [ ] Canvas mounts at logical 910×512, scaled to the viewport, aspect preserved.
- [ ] Main menu renders: background image + title + selectable items.
- [ ] `__GAME__.fps` (Pixi ticker FPS) ≥ 55 on the menu.

## 3. Feature test matrix
Each row: **action → expected (assert via state + screenshot)**.

### Renderer (WebGPU + fallback)
- [ ] On a WebGPU-capable browser, `__GAME__.renderer === 'webgpu'`.
- [ ] Force-disable WebGPU (flag off / non-WebGPU browser) → renderer falls back to `webgl` (or `canvas`) and the game still loads and plays identically.
- [ ] No WebGPU / secure-context errors in the console on either path.

### Player movement & camera
- [ ] Press **D** → `player.x` increases, walk animation plays, faces right; **A** → decreases, faces left.
- [ ] Press **Space** on ground → `player.y` rises then falls; `grounded` true again on landing on a platform.
- [ ] Walk right past camera threshold → camera scrolls; camera never shows outside level bounds (no black border / no out-of-view player near edges).

### Resources & HUD
- [ ] Idle a few seconds → stamina/health regen up to caps (no overflow past max).
- [ ] Hold **LShift** while moving → speed visibly higher, stamina drains ~5/s; releasing stops drain.
- [ ] Take a hit → health bar shrinks by the enemy's damage; rage bar grows by `damage/5`.
- [ ] HUD bars stay fixed on screen (do **not** scroll with the world).

### Combat
- [ ] **J** near a Swordsman → enemy health −5, light-attack anim + SFX; only the closest enemy is hit.
- [ ] **K** amid 2+ enemies → all in 200×50 range take −50 after ~0.5 s wind-up.
- [ ] Hold **LCtrl** while a melee enemy attacks → player health unchanged; block anim + SFX.
- [ ] **Q** at full rage → red tint, outgoing damage ~×5, incoming ~×0.1, rage drains ~5/s and ends.

### Enemies & AI
- [ ] Approach a frozen enemy → it activates only within its activation range (Swordsman 250 / Archer 500 / Brute 200 / Immortal 300) and moves toward the player (Archer stays put).
- [ ] Each type deals its damage (3/4/7/50) and dies at its health (100/100/100/500), awarding score (5/10/20/50).
- [ ] Enemy health bars float above each enemy and track position.

### Projectiles
- [ ] Stand in Archer range → arrows arc (gravity) toward the player; a hit deals 5 (blockable).
- [ ] Walk away → off-screen arrows are destroyed; scene child/arrow count returns to baseline (no leak over 30 s).

### Levels & progression
- [ ] Kill all enemies in level 1 → transition to level 2 (background changes morning→dusk); then level 3; after level 3 → Victory screen.
- [ ] Each level's platforms/walls/boundaries block correctly; player cannot leave the level horizontally or fall through ground.

### Pickups, score, high score
- [ ] Kill enemies until a **health orb** drops → walking over it restores health; orb disappears.
- [ ] Score text increments by the correct reward per kill.
- [ ] Reach a high score → reload page → high score persists (read `localStorage`).

### Checkpoints & save/load
- [ ] Cross a checkpoint → reload → choose **Load Game** → resume at saved `{level, x, health}`.

### Menus & states
- [ ] Arrow keys move the menu selection; **Enter** activates; Main↔LevelSelect↔GameMode navigation works.
- [ ] **Esc** in-game toggles Pause: world updates freeze (enemy `x` unchanged across paused seconds), and resume continues.
- [ ] Reduce player health to 0 → **Game Over** screen → return to Main Menu.

### Audio
- [ ] Menu music plays after first user input; stops when gameplay starts.
- [ ] Light attack / block / enemy stab SFX fire on their events; no browser autoplay error in console.

## 4. Scripted full playthrough (acceptance run)
I perform this end-to-end via browser automation and capture screenshots at each ★:

1. ★ Load → Main Menu → select **Start / Level 1**.
2. ★ Move right, jump a gap, land on a platform.
3. ★ Engage first Swordsman: take 1 hit (watch health/rage), block the next, then light-attack to kill → score +5.
4. ★ Reach the Archer: dodge/block 1–2 arrows, close in, kill → score +10.
5. ★ Heavy-attack a Brute group; pick up a dropped health orb.
6. ★ Build rage, activate **Q**, finish the Immortal under rage.
7. ★ Clear level 1 → confirm auto-advance to level 2 (dusk bg).
8. ★ On level 2, intentionally die → confirm **Game Over** → return to menu.
9. ★ Re-enter, cross a checkpoint, reload, **Load Game** → confirm resume.
10. ★ Confirm high score persisted across the reload.

A run that completes steps 1–7 with correct state at every assertion = the game is **playable and correct** for the core loop.

## 5. Build & deploy verification
- [ ] `npm run build` succeeds; `dist/` contains only static assets.
- [ ] `npm run check:static` passes (no `functions/`/`_worker.js`; every file < 25 MiB; < 20,000 files).
- [ ] `npm run preview` plays identically to dev (run the §4 playthrough against the preview server).
- [ ] After deploy, the live Cloudflare URL loads over HTTPS and passes the §2 smoke test + §4 steps 1–7.

## 6. Cross-environment checks
- [ ] **Chrome, Firefox, Safari** desktop: smoke test + playthrough steps 1–4.
- [ ] **One mobile browser** (iOS Safari or Android Chrome): loads, renders, FPS acceptable. (Touch controls are out of scope unless added in Polish — note keyboard-only if so.)
- [ ] First user gesture unlocks audio on each browser.
- [ ] Renderer is `webgpu` where supported and falls back to `webgl`/`canvas` otherwise — verified on at least one of each.

## 7. Pass/fail definition ("correctly made")
**PASS** when: smoke test green; every `[Core]` feature row passes; playthrough steps 1–7 succeed with correct asserted state; no console errors; FPS ≥ 55 desktop; production build runs from `dist/` and the deployed URL is playable; high score + save/load persist.
**FAIL / not done** if any `[Core]` row fails, the playthrough cannot reach level 2, there are console errors, or the static build/deploy doesn't run.

## 8. Regression guardrails
- [ ] Keep a short list of fixed bugs (e.g., camera border glitch, arrow leak, audio autoplay) and re-check them each build.
- [ ] Re-run §2 smoke + §4 steps 1–4 after any change to physics, combat, or scene flow.
