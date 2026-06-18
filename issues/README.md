# Angry Spartan — playtest screenshots & issues

A full screen-by-screen pass of the game, driven in a real browser (Playwright),
plus the issues found along the way.

**Capture conditions:** dev build (`vite`), 1280×720 window, renderer reported as
**WebGL** (WebGPU fell back automatically in this headless Chromium),
`devicePixelRatio = 1`, audio muted. Bosses/elites were captured with the player
made temporarily invincible so the frame could be framed cleanly.

## Documented issues (image + .md, like the original)

| Issue | Severity | Files |
|-------|----------|-------|
| Home/menu screens are pixelated/blurry | Medium | `home_screen_is_pixelated.png` · `.md` |
| Enemy HP bars / ally labels float detached above characters | Medium–High | `enemy_health_bars_float_detached.png` · `.md` |
| "Morning" levels look like night, same as "dusk" | Low–Medium | `morning_level_looks_like_night.png` · `.md` |
| Player & human enemies look too alike in a melee | Low–Medium | `player_and_enemies_look_alike.png` · `.md` |

Checked and **ruled out**: the Cyclops boss "floating" — at rest it's grounded
(`bodyBottom = groundY`); the airborne frame was its *pound* leap attack.

## Resolution (all four fixed — 2026-06-17)

| Issue | Fix |
|-------|-----|
| Pixelated/blurry UI | `src/core/App.ts` now sizes the render buffer to the **on-screen pixel density** (`targetResolution()` = display scale × DPR, capped at 3) instead of a fixed 910×512 buffer that was CSS-upscaled. Vector titles/menus render crisp; re-applied on resize. |
| HP bars / ally label float detached | `src/entities/enemies/Enemy.ts` anchors the bar to the **collision-body top** (`-s.height-12`, ≈ the head) instead of the padded rig `visualHeight`; the bar is now a `Container` (also removing a `Graphics.addChild` Pixi-v8 deprecation), and **bosses hide the floating bar** in favour of the dedicated boss bar. Ally tag moved to `-98` in `src/entities/Ally.ts`. |
| "Morning" looks like night | `src/ui/LevelBackground.ts` gives morning a synthesized **dawn gradient sky + sun + green-tinted foliage** and skips the native moon-sky `pbg` plate (kept for dusk only) — morning and dusk now read as clearly different times of day. |
| Player & enemies look alike | `src/entities/Player.ts` adds a persistent **gold chevron above the head + under-foot glow** so the player stays readable in a crowded melee. |

Verified in-browser (Playwright harness `scripts/playtest.mjs`): full 5-level campaign
plays through to Victory with **zero console errors**; see updated screenshots.

## Gallery — every screen, enemy & character (`gallery/`)

| # | File | What it shows |
|---|------|----------------|
| 01 | `01-mainmenu.png` | Main menu (note the blur — see issue) |
| 02 | `02-how-to-play.png` | How-to-Play / controls overlay |
| 03 | `03-game-mode.png` | "Choose Your Fate" — Normal / Hard |
| 04 | `04-story-card.png` | Narrative story card (typewriter) |
| 05 | `05-level1-start.png` | Level 1 "The Hot Gates" (morning) + HUD |
| 06 | `06-combat-swordsman.png` | Player vs **Swordsman** |
| 07 | `07-archer-arrow.png` | **Archer** + arrow, **Wolf**, floating HP bars |
| 08 | `08-game-over.png` | "YOU DIED" game-over screen |
| 09 | `09-level2-dusk-ally.png` | Level 2 "Dusk March" + ally **Brasidas** |
| 10 | `10-betrayal.png` | After the betrayal — **Brasidas the Betrayer** (enemy) |
| 11 | `11-level3-shieldbearer-morning.png` | Level 3 "Field of Immortals" + **Shieldbearer** |
| 12 | `12-immortal-shade.png` | Elite **Immortal** + **Shade**, 3 floating HP bars |
| 13 | `13-minotaur-boss.png` | **Minotaur** boss + boss bar + **Brute** |
| 14 | `14-level4-race-hazard.png` | Level 4 "The Wrath Behind" — race + death-wall hazard |
| 15 | `15-cyclops-boss.png` | **Cyclops** boss + boss bar |
| 16 | `16-ares-boss.png` | **Ares, God of War** (final boss) + boss bar |
| 17 | `17-pause.png` | Pause overlay (Resume / Restart / Quit) |
| 18 | `18-victory-story.png` | Victory epilogue story card |
| 19 | `19-victory.png` | "VICTORY" end screen |
| 20 | `20-level-select.png` | Level Select |

### Roster coverage
Player ✓ · Ally (Brasidas) ✓ · Swordsman ✓ · Archer ✓ · Wolf ✓ · Shieldbearer ✓ ·
Brute ✓ · Immortal ✓ · Shade ✓ · Brasidas-betrayer ✓ · Minotaur (boss) ✓ ·
Cyclops (boss) ✓ · Ares (boss) ✓
