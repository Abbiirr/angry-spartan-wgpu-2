# 2 · Game Design Overview

The high-level design of **Angry Spartan**: what it's trying to be, the pillars that hold it up,
the moment-to-moment loop, how the player flows between screens, how progress is saved, and the
technology underneath. Detailed numbers live in the mechanics, bestiary, and level docs.

---

## 2.1 Vision

A **browser-native, instant-play 2D combat platformer** that delivers a compact, *God of
War*-flavoured Spartan revenge campaign. It should feel weighty and deliberate in melee, read
clearly at a glance, escalate from mortal soldiers to gods, and run smoothly in any modern
browser with zero install and progress that survives a refresh.

It is **inspired by** an older C++/SFML student game of the same theme (see `FEATURES.md`) but
is a fresh browser-native build — matching the feel and core mechanics, not cloning the code.

## 2.2 Design pillars

1. **Readable, weighty melee.** Two attack verbs with a clean risk/reward split: a fast,
   safe, single-target **light**; a huge, slow, self-rooting, multi-target **heavy**. Every
   attack and enemy strike has a visible wind-up so fights are about reading and timing, not
   button-mashing.
2. **A resource economy you actively manage.** Health regenerates only when you stop fighting;
   **stamina** gates your sprint (charge); **rage** is a comeback meter that *fills from damage
   taken* and converts a bad moment into a brief, devastating power spike. The three pull
   against each other.
3. **Escalating mythic threat.** The opposition climbs a clear ladder — soldiers → wolves →
   shield walls → immortals → a betrayer → a Minotaur → a Cyclops → the God of War — so every
   act introduces something the previous one didn't have an answer for.
4. **Story told through play.** Narrative beats are mechanical beats. The ally you're told to
   trust becomes a boss; the act where you're told "there is no shield for this" takes your
   shield away and makes you run. (See [`01-storyline-and-script.md`](01-storyline-and-script.md).)
5. **Frictionless and persistent.** Logical 910×512 scaled to any window, keyboard-only,
   checkpoints + high score in `localStorage`, audio that respects autoplay rules, a Hard mode
   for replay.

## 2.3 The core loop

```
        ┌─────────────────────────────────────────────┐
        │  Read the field (enemy types, ranges, gaps)   │
        │             ↓                                 │
        │  Approach / use platforms for vantage         │
        │             ↓                                 │
        │  Engage: light to chip & stagger,             │
        │          heavy to break shields & crowds,     │
        │          block to absorb, charge to reposition│
        │             ↓                                 │
        │  Take a hit → rage fills → spend rage for a   │
        │             burst → back off → health regens  │
        │             ↓                                 │
        │  Grab dropped health orbs, cross checkpoint   │
        │             ↓                                 │
        │  Clear all enemies → level advances           │
        └─────────────────────────────────────────────┘
```

The macro loop is **clear a stage → watch a story card → fight a harder stage**, with one act
(IV) swapping "clear all enemies" for "reach the far edge before the wall catches you."

**Win condition (combat stages):** defeat every spawned enemy (`aliveCount() == 0`).
**Win condition (race stage):** reach `x ≥ levelWidth − 70`.
**Lose condition (all stages):** player health reaches 0 (in the race, being caught by the
wall deals lethal damage).

## 2.4 Scene & state flow

Scenes are managed by `SceneManager`; each is a self-contained `Scene` (`src/scenes/`). The flow:

```
Boot → Preload ─────────────────────────────► Main Menu
                                                  │
            ┌─────────────────┬──────────────┬────┴───────────┬─────────────┐
        New Game          Continue        Level Select     How to Play     Sound
            │                 │                │                │             │
     Choose Your Fate   load checkpoint   pick a level     overlay        toggle+
     (Normal / Hard)    → Game (resume)   → Story → Game   (toggle)       re-enter
            │
      Story: Prologue → Story: Act I → ── GAME (Level 1)
                                              │  clear all enemies
                                              ▼
                              Story: Act II → GAME (Level 2)
                                              │ … (repeats per level) …
                                              ▼
                              Story: Act V  → GAME (Level 5)
                                              │  final boss falls
                                              ▼
                         Story: Epilogue → VICTORY ──► Main Menu / Play Again

   Any GAME ──(Esc)──► Pause (Resume / Restart Level / Quit to Menu)
   Any GAME ──(death)► Game Over (Retry Level / Quit to Menu)
```

- **Main Menu** (`MainMenuScene`): New Game, Continue *(enabled only if a checkpoint exists)*,
  Level Select, How to Play, Sound on/off. Shows the persisted high score.
- **Choose Your Fate** (`GameModeScene`): difficulty pick — *"Normal — a worthy battle"* /
  *"Hard — for Spartans only."*
- **Story** (`StoryScene`): the narrative cards (see doc 1).
- **Game** (`GameScene`): the playable stage — owns the player, enemies, allies, projectiles,
  pickups, camera, HUD, banners, pause, and the win/lose pipeline.
- **Game Over** (`GameOverScene`): "YOU DIED", score + high score, Retry Level / Quit.
- **Victory** (`VictoryScene`): "VICTORY", final score, new-high-score star, Play Again / Menu.
- **Level Select** (`LevelSelectScene`): jump straight into any of the five stages (clears the
  current checkpoint first).

![Difficulty select](images/03-choose-fate.png)
![Level select](images/21-level-select.png)

## 2.5 Progression & saving

State persists in `localStorage` via `SaveSystem` (`src/systems/SaveSystem.ts`), keys defined in
`GameConfig.ts`:

| Key | Stores |
|-----|--------|
| `angry_spartan_highscore` | Best score ever (shown on menu, Game Over, Victory) |
| `angry_spartan_checkpoint` | `{ level, x, health, score }` — resume point |
| `angry_spartan_settings` | `{ muted }` — sound preference |

- A checkpoint is written when the player **crosses the level's `checkpointX`** (mid-stage),
  **and** automatically at the **start of each new level** when a stage is cleared — so
  "Continue" always resumes at worst from the last level's beginning with full health.
- **New Game** and **Level Select** clear the checkpoint (fresh run).
- **Victory** clears the checkpoint and commits the high score.
- Score carries across levels within a run; dying sends you to Game Over with the score banked,
  and "Retry Level" restarts the failed stage from the score you entered it with.

## 2.6 Difficulty

Two modes, chosen at New Game (`src/config/Session.ts`). They scale enemies only — the player's
kit is identical:

| Mode | Enemy damage | Enemy health |
|------|-------------|--------------|
| **Normal** — "a worthy battle" | ×1.0 | ×1.0 |
| **Hard** — "for Spartans only" | ×1.6 | ×1.25 |

On Hard, an Immortal's 50 damage becomes 80, and the Ares fight's 1200 HP becomes 1500 — the
margin for greedy heavies and missed blocks shrinks sharply.

## 2.7 Pacing across the campaign

Difficulty climbs on two axes — **enemy count** (breadth) and **enemy quality** (the strongest
thing in the stage). Count actually dips at the finale because the *quality* spikes hard:

| Level | Stage | Spawned enemies | Hardest threat (HP / dmg) | New this level |
|------:|-------|----------------:|---------------------------|----------------|
| 1 | The Hot Gates | 10 | Brute (130 / 7) | swordsman, archer, wolf, shieldbearer, brute |
| 2 | Dusk March | 13 (+ Brasidas on betrayal) | **Brasidas** (300 / 12) | **ally**, **betrayal**, 3-wolf pack |
| 3 | Field of Immortals | 16 | **Minotaur** boss (600 / 18) | Immortal, Shade, **first boss** |
| 4 | The Wrath Behind | 3 (race) | the death-wall (instant) | **race mode**, hurdles |
| 5 | The Gates of Olympus | 9 | **Ares** boss (1200 / 26) | **Cyclops** boss, **Ares** |

Full layouts in [`05-level-design.md`](05-level-design.md).

## 2.8 Technology

- **Engine:** PixiJS v8 — **WebGPU-first** renderer with automatic **WebGL/Canvas** fallback.
  (Verified in-session: falls back cleanly to WebGL at a steady 60 fps.)
- **Physics:** a small hand-rolled **AABB** module — overlap test + push-resolution, plus a
  dynamic `Body` with gravity and grounded detection (`src/physics/`). Delta time is capped at
  `1/30 s` to prevent tunnelling.
- **Language / tooling:** TypeScript + Vite. Output is 100% static (no server runtime),
  deployable free to Cloudflare Workers Static Assets.
- **Rendering scale:** a fixed logical canvas of **910 × 512** scaled to fit the window with
  aspect preserved.
- **Audio:** `@pixi/sound`, lazily initialised on first user gesture (autoplay-policy safe).
- **Dev bridge:** in dev builds, `window.__GAME__` exposes the renderer name, FPS, a live
  `state` snapshot, and the service container — used to play-test and verify every figure in
  these docs. Stripped from production by a build-time guard.

Next: the mechanics that make the loop feel the way it does →
[`03-mechanics-and-combat.md`](03-mechanics-and-combat.md).
