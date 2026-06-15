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
