# 5 · Level Design

The complete layout of all five stages — **every platform and every enemy spawn by exact
coordinate** — plus checkpoints, set-pieces, ASCII maps, and the design reasoning for *where
each element comes in*. Source: `src/config/Levels.ts`. Enemy stats are in
[`04-bestiary-enemies-and-bosses.md`](04-bestiary-enemies-and-bosses.md).

---

## 5.0 How levels are built

Every level is pure data: a `LevelData` record (id, name, background, width, ground line,
platforms, spawns, checkpoint, player start, plus optional ally/betrayal/race fields).
`levelSolids()` then wraps each level with the **common collision geometry**:

- **Ground:** a full-width solid whose top is at **y = `groundY` (452)** for every level.
- **Boundary walls:** invisible 60 px-thick walls just past the left edge (x = −60) and at the
  right edge (x = `width`), tall enough that nothing escapes the play space.
- **Platforms:** the per-level elevated solids listed below (you land on top; they're drawn with
  a lit top edge tinted to the level's mood).

**Reading the coordinates.** Origin is top-left; **x grows rightward, y grows downward.** A
platform `{x, y, w, h}` has its top-left at `(x, y)`. Since the ground top is y = 452, a
platform at `y = 300` floats ~150 px above the ground; smaller y = higher up. The camera starts
following once the player passes x ≈ 455 (half the view).

**Backgrounds.** Two moods reuse the same 5-layer parallax mountain art: **`morning`** (cool
blue tint, bright sky — Levels 1, 3, 5) and **`dusk`** (native purple, dark sky — Levels 2, 4).
Detail in [`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md).

**Win/lose.** Combat stages clear when every spawn is dead; the race stage clears at
x ≥ width − 70; death (health 0, or being caught by the race wall) → Game Over.

---

## 5.1 Level 1 — The Hot Gates  ·  Act I

> *"Hold the pass. Let none through."*

| | |
|---|---|
| Background | morning | 
| Width | **3200 px** |
| Player start | x = 80 |
| Checkpoint | x = **1500** |
| Mode | combat (clear all 10) |

![Act I — The Hot Gates](images/06-level1-hot-gates.png)

**Platforms (6)**

| # | x | y | w | h | Role |
|--:|---:|---:|--:|--:|------|
| 1 | 520 | 360 | 180 | 24 | low step by the first swordsman |
| 2 | 760 | 300 | 160 | 24 | higher vantage near the 2nd swordsman |
| 3 | 1180 | 350 | 200 | 24 | platform to break the archer's line at x1300 |
| 4 | 1700 | 330 | 180 | 24 | ledge over the post-checkpoint swordsman |
| 5 | 2050 | 300 | 160 | 24 | high perch above the shieldbearer |
| 6 | 2480 | 360 | 220 | 24 | broad step into the brute/finale stretch |

**Enemy spawns (10), left → right**

| Order | x | Enemy |
|------:|---:|-------|
| 1 | 620 | Swordsman |
| 2 | 900 | Swordsman |
| 3 | 1300 | Archer |
| 4 | 1560 | Wolf |
| 5 | 1620 | Wolf |
| 6 | 1850 | Swordsman |
| 7 | 2100 | Shieldbearer |
| 8 | 2350 | Brute |
| 9 | 2600 | Swordsman |
| 10 | 2950 | Archer |

**Schematic**
```
x:  0     520   760    1180   1300  1500    1700  2050   2350   2600  2950   3200
    |-----[P1]--[P2]----[P3]---ARCH--CKPT----[P4]--[P5]---BRUTE--SWD---ARCH----|
  START   SWD       SWD          WOLFx2            SWD  SHIELD            (end)
   (80)  (620)     (900)        (1560/1620)       (1850)(2100)
```

**Design notes — the tutorial gauntlet.** Act I introduces the entire rank-and-file roster
**one threat at a time, in difficulty order**, so the player learns each verb before they're
combined:
- Two lone **swordsmen** first — pure approach/read/strike practice with the safest enemy.
- An **archer** at 1300, right by platform 3, so the player first meets ranged pressure with a
  piece of terrain to break line of sight or take the high ground.
- A **wolf pair** (1560/1620) placed **right at the checkpoint (1500)** — the first "you can't
  outrun this, turn and fight" moment, cushioned by the safety of a just-saved checkpoint.
- A **shieldbearer** (2100) on the high half — teaches "heavy breaks the guard."
- A **brute** (2350) — teaches "don't trade with heavy hitters."
- It closes with a swordsman + a parting **archer** so you finish under fire. The platforms
  consistently sit *just before or above* the ranged/elite threats, signposting their use.

---

## 5.2 Level 2 — Dusk March  ·  Act II

> *"Trust the man beside you… They never met Brasidas."*

| | |
|---|---|
| Background | dusk |
| Width | **3800 px** |
| Player start | x = 80 |
| Checkpoint | x = **1900** |
| Ally | **Brasidas** spawns at x = 200 |
| Betrayal trigger | crossing x = **1750** |
| Mode | combat (clear all 13 + Brasidas) |

![Act II — fighting alongside Brasidas](images/09-level2-dusk-ally.png)

**Platforms (8)**

| # | x | y | w | h |
|--:|---:|---:|--:|--:|
| 1 | 460 | 350 | 170 | 24 |
| 2 | 720 | 300 | 150 | 24 |
| 3 | 980 | 250 | 150 | 24 |
| 4 | 1400 | 330 | 200 | 24 |
| 5 | 1820 | 300 | 160 | 24 |
| 6 | 2200 | 350 | 180 | 24 |
| 7 | 2700 | 300 | 160 | 24 |
| 8 | 3100 | 340 | 220 | 24 |

Platforms 2–3 climb in a **staircase (y 300 → 250)** near the start — the highest reachable
ground in the early game, a vantage to fight the opening trio from while the ally engages below.

**Enemy spawns (13), left → right**

| Order | x | Enemy | Note |
|------:|---:|-------|------|
| 1 | 520 | Swordsman | |
| 2 | 780 | Shieldbearer | |
| 3 | 1050 | Archer | |
| 4 | 1300 | Wolf | **3-wolf pack** |
| 5 | 1360 | Wolf | |
| 6 | 1420 | Wolf | |
| 7 | 1700 | Brute | last fight *with* the ally |
| — | **1750** | — | **★ BETRAYAL line** |
| 8 | 1980 | Archer | first fight *after* the turn |
| 9 | 2300 | Shieldbearer | |
| 10 | 2550 | Swordsman | |
| 11 | 2850 | Brute | |
| 12 | 3150 | Archer | |
| 13 | 3450 | Shieldbearer | |
| ★ | 1750 | **Brasidas** (300 HP) | spawned at the betrayal |

**Schematic**
```
x: 0   200    520  780 1050  1300-1420   1700|1750     1980 2300 2550 2850 3150 3450  3800
   |--ALLY--[P1][P2/P3]------WOLF x3------BRUTE|BETRAY---ARCH-SHLD-SWD-BRUTE-ARCH-SHLD---|
 START  Brasidas SWD SHLD ARCH          (1700)|(1750)        CKPT(1900)              (end)
  (80)  (fights                                 ↳ Brasidas turns → 300HP mini-boss
         beside                                   "The god promised me your glory, Lykos."
         you)
```

**Design notes — give an ally, take it away.** The level is split exactly at the betrayal:
- **Before x = 1750 (with the ally):** the front half is deliberately *dense* — a shieldbearer,
  an archer, and a brutal **three-wolf pack** — but **Brasidas fights it with you**, so it feels
  survivable and builds trust in him. The early staircase platforms give you the high ground
  while he soaks the floor.
- **At x = 1750 (just before the 1900 checkpoint):** Brasidas converts to a **300-HP mini-boss**
  and you immediately face the back half **alone**. The checkpoint sits *after* the betrayal
  line so a death replays the betrayal fight, not the whole level.
- **After the turn:** archers, shieldbearers, brutes — the same enemy types as the front half,
  but now without help *and* while dodging Brasidas. The symmetry is the point: the level proves
  how much the ally was carrying.

---

## 5.3 Level 3 — Field of Immortals  ·  Act III

> *"Through them, then. Through all of them."*

| | |
|---|---|
| Background | morning |
| Width | **4400 px** |
| Player start | x = 80 |
| Checkpoint | x = **2200** |
| Mode | combat (clear all 16 — ends on the Minotaur) |

![Act III — the Immortals and Shades](images/11-level3-immortal-shade.png)
![Boss — the Minotaur](images/12-level3-morning.png)

**Platforms (9)**

| # | x | y | w | h |
|--:|---:|---:|--:|--:|
| 1 | 500 | 340 | 180 | 24 |
| 2 | 820 | 290 | 160 | 24 |
| 3 | 1200 | 330 | 180 | 24 |
| 4 | 1600 | 280 | 160 | 24 |
| 5 | 2000 | 340 | 200 | 24 |
| 6 | 2500 | 300 | 180 | 24 |
| 7 | 2950 | 340 | 180 | 24 |
| 8 | 3450 | 300 | 200 | 24 |
| 9 | 3900 | 350 | 220 | 24 |

**Enemy spawns (16), left → right**

| Order | x | Enemy | Note |
|------:|---:|-------|------|
| 1 | 560 | Shieldbearer | |
| 2 | 950 | Archer | |
| 3 | 1200 | Wolf | pair |
| 4 | 1260 | Wolf | |
| 5 | 1500 | Brute | |
| 6 | 1850 | Archer | |
| 7 | 2150 | Shieldbearer | by checkpoint (2200) |
| 8 | 2400 | Swordsman | |
| 9 | 2750 | **Immortal** | the elite wall |
| 10 | 3000 | **Shade** | mimic |
| 11 | 3200 | Archer | |
| 12 | 3450 | Wolf | pair |
| 13 | 3510 | Wolf | |
| 14 | 3680 | **Shade** | mimic |
| 15 | 3750 | Brute | |
| 16 | 4180 | **★ The Minotaur (boss)** | 600 HP |

**Schematic**
```
x:0  560  950 1200 1500 1850 2150|2200 2400 2750  3000 3200 3450 3680 3750    4180   4400
  |-SHLD-ARCH-WLF2-BRT-ARCH-SHLD|CKPT-SWD-IMMORTAL-SHD-ARCH-WLF2-SHD--BRT----MINOTAUR--|
 START   ───── mortal gauntlet ─────|──── more-than-mortal half ────────────── BOSS ───
  (80)                            (2200)  ↑first Immortal  ↑first Shade           ★
```

**Design notes — escalation to the first boss.** The longest combat stage, structured as a
**two-half escalation around the checkpoint**:
- **Front half (→ 2200):** a tough but *mortal* gauntlet — shieldbearer, archer, wolves, brute —
  reusing Act I/II vocabulary at higher density to warm the player up.
- **Back half (2200 →):** the reveal that the enemy is no longer mortal. The **Immortal** (2750)
  is the spike — a 500 HP / 50 dmg wall that demands blocks, heavies, and rage. Then the **Shades**
  (3000, 3680) introduce the mimic mechanic, sandwiched with wolf packs and a brute to keep the
  pressure mixed. It all funnels into the **Minotaur** (4180), whose charge special tests the
  spacing the stage has been drilling. The platforms (notably the high P4 at y = 280) give places
  to reset and bank rage between elite fights.

---

## 5.4 Level 4 — The Wrath Behind  ·  Act IV  (RACE)

> *"There is no shield for this — only my legs. RUN."*

| | |
|---|---|
| Background | dusk |
| Width | **4600 px** |
| Player start | x = 80 |
| Checkpoint | **none** (set to 99999 — one continuous sprint) |
| Mode | **race** — outrun the hazard to x ≥ 4530 |
| Hazard | **"the Mountain's Fall"** — a death-wall advancing at **178 px/s** |
| Grace period | wall holds for **2.2 s** at the start before it begins to advance |

![Act IV — outrunning the death-wall](images/14-level4-race-hazard.png)

**Platforms (12)** — these are mostly **low hurdle blocks on the ground** to jump over, plus two
elevated ledges. (Ground top = 452, so a block at y = 394 stands 58 px tall.)

| # | x | y | w | h | Type |
|--:|---:|---:|--:|--:|------|
| 1 | 700 | 394 | 36 | 58 | hurdle |
| 2 | 1080 | 382 | 36 | 70 | hurdle (tall) |
| 3 | 1130 | 320 | 150 | 20 | **ledge** (high line over the hurdle) |
| 4 | 1500 | 396 | 36 | 56 | hurdle |
| 5 | 1850 | 380 | 40 | 72 | hurdle (tall) |
| 6 | 2250 | 394 | 36 | 58 | hurdle |
| 7 | 2300 | 330 | 160 | 20 | **ledge** |
| 8 | 2700 | 386 | 40 | 66 | hurdle |
| 9 | 3120 | 394 | 36 | 58 | hurdle |
| 10 | 3520 | 378 | 42 | 74 | hurdle (tall) |
| 11 | 3900 | 392 | 38 | 60 | hurdle |
| 12 | 4200 | 396 | 36 | 56 | hurdle |

**Enemy spawns (3)** — roaming ambush wolves, not a gauntlet:

| x | Enemy |
|---:|-------|
| 1300 | Wolf |
| 2400 | Wolf |
| 3400 | Wolf |

**Schematic**
```
WALL► (death-wall, +178px/s after 2.2s grace)
x:0    700  1080/1130 1300  1500 1850  2250/2300 2400 2700 3120 3400 3520 3900 4200  4530  4600
  |-----|H|--|H|/[ledge]-WLF--|H|--|H|--|H|/[ledge]-WLF-|H|-|H|-WLF-|H|-|H|-|H|-----GOAL--|
 START  ──────────── hurdle the blocks, dodge the wolves, never stop ──────────────►  ESCAPED
  (80)                                                                        "You outran the
                                                                              mountain's wrath."
```

**Design notes — the genre flip.** Act IV deliberately removes combat as the answer. The
player moves at **200 px/s**, the wall at **178** — so you *can* stay ahead, but **only if you
never stop**. Every design element exists to threaten your momentum:
- **Hurdle blocks** force well-timed jumps; clip one and you bleed the speed margin.
- The two **ledges** (P3, P7) offer an optional high line — risk a climb for a cleaner run.
- The **three wolves** (1300/2400/3400) are the cruelest touch: a wolf is *faster than you*, so
  it can latch on and stall you just long enough for the wall to close. They can't be ignored
  and can't be outrun — you have to slip them while moving.
- **No checkpoint:** the whole 4600 px is one unbroken sprint; a catch means restarting the
  stage. The 2.2 s grace at the start gives a clean launch. The RAGE bar is usually full here
  (Act III filled it), and the HUD swaps "enemies left" for a stark **`RUN →`**.

---

## 5.5 Level 5 — The Gates of Olympus  ·  Act V

> *"Let Olympus answer for what it spent."*

| | |
|---|---|
| Background | morning |
| Width | **4400 px** |
| Player start | x = 80 |
| Checkpoint | x = **2100** |
| Mode | combat (clear all 9 — Cyclops mid, Ares finale) |

![Boss — the Cyclops gatekeeper](images/15-cyclops-boss.png)
![Final boss — Ares, God of War](images/16-ares-boss.png)

**Platforms (7)**

| # | x | y | w | h |
|--:|---:|---:|--:|--:|
| 1 | 520 | 340 | 180 | 24 |
| 2 | 900 | 300 | 160 | 24 |
| 3 | 1300 | 340 | 180 | 24 |
| 4 | 1800 | 300 | 180 | 24 |
| 5 | 2400 | 330 | 200 | 24 |
| 6 | 3000 | 300 | 180 | 24 |
| 7 | 3600 | 340 | 200 | 24 |

**Enemy spawns (9), left → right**

| Order | x | Enemy | Note |
|------:|---:|-------|------|
| 1 | 560 | Shieldbearer | |
| 2 | 900 | Archer | |
| 3 | 1200 | **Shade** | |
| 4 | 1550 | **Immortal** | first elite |
| 5 | 2050 | **★ The Cyclops (boss)** | 820 HP — gatekeeper, by checkpoint (2100) |
| 6 | 2600 | Archer | |
| 7 | 2850 | **Shade** | |
| 8 | 3200 | **Immortal** | second elite |
| 9 | 4050 | **★ Ares, God of War (boss)** | 1200 HP — finale |

**Schematic**
```
x:0   560  900 1200  1550    2050|2100   2600 2850  3200       4050      4400
  |--SHLD-ARCH-SHD--IMMORTAL-CYCLOPS|CKPT-ARCH-SHD--IMMORTAL---ARES------|
 START  ── elite approach ──  ★BOSS |     ── elite approach ──  ★FINAL    
  (80)                       (gate) (2100)                      (God of War)
```

**Design notes — the boss rush finale.** Act V is a victory-lap-difficulty gauntlet that
stacks every elite and **two gods**, structured as **two boss approaches mirrored around the
checkpoint:**
- **Gate approach (→ 2050):** a shieldbearer, archer, Shade, and **Immortal** soften you up into
  the **Cyclops** — an *unblockable* ground-pounder right at the checkpoint, so it functions as a
  literal gate you must pass (and a checkpoint mercy if it kills you).
- **Throne approach (2100 →):** the same elite quality again — archer, Shade, **second Immortal** —
  feeding into **Ares** at 4050. With only 9 spawns the stage leans entirely on *quality*: two
  Immortals plus a 820-HP and a 1200-HP boss is the hardest concentration in the game. Clearing
  Ares ends the campaign → Epilogue → Victory.

---

## 5.6 Campaign-wide layout summary

| Level | Stage | Width | Platforms | Spawns | Checkpoint | Background | Set-piece |
|------:|-------|------:|----------:|-------:|-----------:|-----------|-----------|
| 1 | The Hot Gates | 3200 | 6 | 10 | 1500 | morning | tutorial gauntlet |
| 2 | Dusk March | 3800 | 8 | 13 (+1) | 1900 | dusk | **ally → betrayal** at 1750 |
| 3 | Field of Immortals | 4400 | 9 | 16 | 2200 | morning | Immortals/Shades → **Minotaur** |
| 4 | The Wrath Behind | 4600 | 12 (hurdles) | 3 | none | dusk | **race** vs. death-wall |
| 5 | The Gates of Olympus | 4400 | 7 | 9 | 2100 | morning | **Cyclops** → **Ares** |

Recurring design grammar across all five:
- **Platforms cluster near ranged/elite threats** as vantage and line-of-sight breaks (combat
  stages) or become **hurdles** when the stage is a race.
- **Checkpoints sit just before the hardest beat** of each stage (the betrayal, the elite half,
  the boss gate) so failure replays the spike, not the warm-up — except the race, which is
  intentionally checkpoint-free.
- **Difficulty climbs by quality, not just count** — spawn totals fall toward the finale even as
  the strongest enemy's HP nearly triples (Minotaur 600 → Cyclops 820 → Ares 1200).

Back to: [`README.md`](README.md) · UI/art/audio details:
[`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md).
