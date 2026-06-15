# Angry Spartan — Game Design Documentation

> *"They made me a wolf. Now the whole pantheon is my hunting ground."*

This folder is the complete design bible for **Angry Spartan**, a browser-native 2D
side-scrolling combat platformer with a Greek-myth / *God of War* tone. The documents below
were written by **reading the shipped source** (`/src`) and **playing the game end-to-end**
through the in-browser debug bridge — every stat, coordinate, story line, and behaviour here
is taken from the actual build (PixiJS v8, TypeScript), not invented.

Tagline in-game: **"THIS · IS · BROWSERTA"** (a browser pun on *"This is Sparta!"*).

---

## The documents

| # | File | What's inside |
|---|------|---------------|
| 0 | **README.md** (this file) | Overview, the one-screen pitch, the screenshot gallery, the fact sheet |
| 1 | [`01-storyline-and-script.md`](01-storyline-and-script.md) | The full narrative arc and the **verbatim script** of every story card, plus characters and themes |
| 2 | [`02-game-design-overview.md`](02-game-design-overview.md) | Vision, design pillars, the core loop, scene/state flow, progression, difficulty, tech stack |
| 3 | [`03-mechanics-and-combat.md`](03-mechanics-and-combat.md) | Movement, the combat verbs, the health/stamina/rage/charge/block economy, physics, pickups, camera |
| 4 | [`04-bestiary-enemies-and-bosses.md`](04-bestiary-enemies-and-bosses.md) | Every enemy and boss: full stats, AI behaviour, design intent, and exactly where each one appears |
| 5 | [`05-level-design.md`](05-level-design.md) | Level-by-level breakdown: **every platform and every enemy spawn by coordinate**, checkpoints, set-pieces, pacing, ASCII maps |
| 6 | [`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md) | Controls, HUD, menus, the visual style (palette, fonts, parallax, particles), audio, and the save system |
| 7 | [`07-asset-requests.md`](07-asset-requests.md) | **Production art/audio brief** — every asset to create or redesign with explicit dimensions, frame counts, palettes, and priorities; cross-checks the [`../issues/`](../issues/) findings |

Images live in [`images/`](images/) and are referenced inline throughout the docs.
Open visual/UX issues found in playtesting live in [`../issues/`](../issues/).

---

## One-screen pitch

You are **Lykos**, "the Wolf of Sparta" — a champion who swore a blood-oath to the gods, was
spent like a coin in a war that turned out to be a god's game, and now walks from the mortal
battlefield up to Olympus to make the pantheon answer for it. Five hand-built stages take you
from the Hot Gates to the Gates of Olympus through **soldiers, wolves, immortals, a betrayer,
a Minotaur, a Cyclops, and finally Ares, the God of War himself.**

Combat is weighty and readable: a fast single-target **light** attack, a devastating but
self-rooting **heavy**, a **block**, a stamina-fuelled **charge**, and a **rage** mode that
turns the damage you've taken into a brief, screen-tinting power spike. Clear every enemy to
advance — except Act IV, which flips the genre into a one-way sprint away from a wall of
falling mountain.

It runs in any modern browser, is 100% static, and saves progress to `localStorage`.

---

## Screenshot gallery

| | |
|---|---|
| ![Main menu](images/01-main-menu.png) **Main menu** | ![How to play](images/02-how-to-play.png) **How to play** |
| ![Choose your fate](images/03-choose-fate.png) **Difficulty select** | ![Prologue](images/04-story-prologue.png) **Story card** |
| ![Level 1](images/06-level1-hot-gates.png) **Act I — The Hot Gates** | ![Combat](images/07-level1-combat.png) **Melee combat** |
| ![Archer](images/08-archer-arrow.png) **Archer & arrows** | ![Ally](images/09-level2-dusk-ally.png) **Act II — ally Brasidas** |
| ![Betrayal](images/10-betrayal.png) **The betrayal** | ![Immortal](images/11-level3-immortal-shade.png) **The Immortal** |
| ![Minotaur](images/13-minotaur-boss.png) **Boss: The Minotaur** | ![Race](images/14-level4-race-hazard.png) **Act IV — the race** |
| ![Cyclops](images/15-cyclops-boss.png) **Boss: The Cyclops** | ![Ares](images/16-ares-boss.png) **Final boss: Ares** |
| ![Pause](images/17-pause.png) **Pause** | ![Victory](images/19-victory.png) **Victory** |
| ![Game over](images/20-game-over.png) **Game over** | ![Level select](images/21-level-select.png) **Level select** |

---

## Fact sheet

| | |
|---|---|
| **Genre** | 2D side-scrolling combat platformer (+ one chase/race stage) |
| **Theme** | Greek myth / "300"-Spartan, *God of War*-toned revenge arc |
| **Engine** | PixiJS v8 (WebGPU-first, automatic WebGL/Canvas fallback) + hand-rolled AABB physics |
| **Language / build** | TypeScript, Vite; 100% static output |
| **Logical resolution** | 910 × 512, scaled to fit the window (aspect preserved) |
| **Levels** | 5 hand-authored stages (4 combat gauntlets + 1 race) |
| **Enemy roster** | 11 types — 7 rank-and-file + Brasidas (mini-boss) + 3 bosses |
| **Run length** | A focused single-sitting campaign; replay for score |
| **Persistence** | `localStorage` — high score, checkpoint, sound setting |
| **Difficulties** | Normal · Hard (enemies hit ×1.6, endure ×1.25) |
| **Controls** | Keyboard (A/D, Space, J, K, Ctrl, Shift, Q, Esc, M) |

See [`02-game-design-overview.md`](02-game-design-overview.md) for the full breakdown.
