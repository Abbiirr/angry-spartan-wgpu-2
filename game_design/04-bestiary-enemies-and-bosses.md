# 4 · Bestiary — Enemies & Bosses

Every hostile in **Angry Spartan**, with full stats (from `src/config/EnemyData.ts`), AI
behaviour (from `src/entities/enemies/Enemy.ts`), design intent, and **exactly where each
appears**. All numbers are **Normal difficulty**; Hard multiplies enemy **damage ×1.6** and
**health ×1.25**.

**Shared enemy rules.** Every enemy: stands frozen until the player enters its **activation
range**, then faces the player; carries a **floating health bar** (green → amber → red) shown
once activated; obeys gravity and platform collision; awards **score** on death; and on death
has a **40% chance to drop a +30 health orb**. Most enemies walk toward the player and attack
when in **combat range** (with a telegraphed wind-up); several can **jump** to chase onto
platforms or over ledges.

---

## 4.1 Quick-reference table

| Enemy | HP | Dmg | Score | Activation | Combat range (W×H) | Speed | Special trait |
|-------|---:|----:|------:|-----------:|-------------------:|------:|---------------|
| **Swordsman** | 100 | 3 | 5 | 250 | 70 × 70 | 115 | basic melee (visual shield) |
| **Archer** | 100 | 4 | 10 | 520 | 520 × 320 | 0 (stationary) | ballistic, leading arrows |
| **Brute** | 130 | 7 | 20 | 230 | 90 × 100 | 78 | slow heavy club |
| **Shieldbearer** | 120 | 6 | 14 | 280 | 78 × 80 | 92 | **blocks light from the front** |
| **Taygetos Wolf** | 55 | 8 | 12 | 460 | 76 × 70 | **235** | faster than you; can't be outrun |
| **Immortal** | **500** | **50** | 50 | 340 | 120 × 60 | 95 | elite tank, jumps, huge damage |
| **Shade of the Slain** | 90 | 8 | 22 | 720 | 96 × 90 | 205 | **mimic**; always hunts; translucent |
| **Brasidas, the Betrayer** | 300 | 12 | 90 | 900 | 100 × 90 | 175 | Act II turncoat mini-boss |
| **The Minotaur** *(boss)* | 600 | 18 | 150 | 760 | 120 × 110 | 105 | **charge** special; bull head |
| **The Cyclops** *(boss)* | 820 | 22 | 200 | 760 | 140 × 120 | 66 | **ground-pound** special; one eye |
| **Ares, God of War** *(boss)* | **1200** | 26 | 400 | 900 | 120 × 110 | 150 | **charge** special; final boss |

`Activation` and ranges are in pixels; speed in px/s. Attack wind-ups range from a snappy
0.18 s (Shade) to a heavy 0.55 s (Cyclops).

---

## 4.2 Rank-and-file enemies

### Swordsman
The teaching enemy and the most common foe. 100 HP, a piddling 3 damage, short reach, moderate
speed. Visually a steel-blue Persian soldier (tinted sprite). Walks in, telegraphs, swings;
fully blockable. **Design intent:** the safe sparring partner that introduces the approach →
read → strike rhythm. **Appears:** Levels 1, 2, 3 (the backbone of every gauntlet).

### Archer
A stationary ranged threat with a *huge* engagement range (activates at 520 px, fires across a
520 × 320 box). Arrows are gravity-arced and **lead the player's movement**, so they punish
predictable strafing. 100 HP, 4 damage per arrow. **Design intent:** the spacing problem — it
forces you to close distance (charge), break line of sight behind terrain, block the shot, or
take chip damage. Pairs nastily with melee enemies that pin you in the open. **Appears:** every
combat level, often perched at the far end of a stretch.

### Brute
A slow (78 px/s) but tanky (130 HP) bruiser with a club, 7 damage, a wide 90 × 100 strike.
**Design intent:** the first "don't just facetank" enemy — its damage and reach make trading
blows expensive, rewarding heavies during its long recovery. **Appears:** Levels 1, 2, 3 (mid
and late).

### Shieldbearer
The first enemy that **counters a verb**: it **blocks light attacks from the front** — your J
pings off its shield (clang, no damage). 120 HP, 6 damage, can jump to chase. **Design intent:**
teaches that **heavy attacks break guards**; you either bait it out of facing, flank it, or
commit a rooted heavy. **Appears:** Levels 1, 2, 3, 5.

### Taygetos Wolf
A 55-HP glass cannon that moves at **235 px/s — faster than the player's 200**. It does 8
damage with a quick 0.22 s wind-up, hunts from far (460 px), and jumps. Crucially, **you cannot
outrun it** (noted right in the data: *"faster than the player — must be fought, not outrun"*).
**Design intent:** the panic enemy — usually spawned in **packs** to swarm; you must turn and
fight, ideally with a wide heavy. **Appears:** Levels 1 (pair), 2 (a three-wolf pack), 3
(pairs), and as roaming ambushers in the Act IV race.

### Shade of the Slain
A translucent purple **doppelganger** (90 HP) that **mimics the player**: when you jump, it
jumps; when you attack, it strikes a beat behind. It always hunts (720 px activation), matches
your speed (205 px/s), and has the fastest wind-up in the roster (0.18 s). **Design intent:**
turns your own tempo against you — spamming inputs makes the Shade mirror them into a punish;
deliberate, broken-rhythm play beats it. **Appears:** Levels 3 and 5 (the "field of the dead"
acts).

---

## 4.3 The elite — Immortal

The mini-boss-tier wall of the mid-game and the enemy the **How to Play** screen warns about
("*Beware the Immortal*"). **500 HP** and a colossal **50 damage** per hit — half your health
bar in one strike on Normal, 80 on Hard. Dark-armoured with a purple cape and gold crest; can
jump to chase. **Design intent:** the first foe that demands the full kit — block its telegraph,
punish with heavies, and bank rage to survive (or delete) it. It marks the threshold where the
opposition stops being merely mortal. **Appears:** Level 3 (one, mid-stage) and Level 5 (two,
flanking the run to Ares).

![The Immortal towering over the ranks](images/11-level3-immortal-shade.png)

---

## 4.4 The traitor — Brasidas

Not in the spawn lists: **Brasidas begins the level as your friendly ally** (`src/entities/Ally.ts`),
fighting hostiles beside you, name-tagged in blue. When you cross **x = 1750** in Act II the
ally is destroyed and **respawned as the `brasidas` enemy** — 300 HP, 12 damage, 175 px/s, can
jump — with the banner *"The god promised me your glory, Lykos."* He is the hardest non-boss in
the game and the act's true climax. **Design intent:** the betrayal theme made mechanical — the
game earns your reliance on him through a hard early stretch, then converts that trust into the
fight. **Appears:** Level 2 only, triggered by position (see
[`05-level-design.md`](05-level-design.md)).

![Brasidas turns — the betrayal](images/10-betrayal.png)

---

## 4.5 Bosses

Bosses show a dedicated **red boss health bar** across the bottom-centre of the screen with
their name, and use **signature special moves** driven by a telegraph → act → recover cycle
(`updateSpecial()` in `Enemy.ts`). The **recover** phase leaves them stationary and vulnerable —
the window the whole fight is built around.

### Two special-move archetypes

**Charge** (Minotaur, Ares):
1. **Telegraph ~0.6 s** — plants, rears into a heavy pose (your cue to get clear or ready a
   block).
2. **Act** — barrels forward at **560 px/s**, dealing **damage ×1.4** with heavy knockback
   (launches the player up and away) on contact; ends on hitting a wall or after ~1 s.
3. **Recover ~1 s** — stops, exposed. Cooldown then ~4 s before it can charge again.

**Ground-pound** (Cyclops):
1. **Telegraph ~0.55 s.**
2. **Act** — leaps, then slams down; on landing, if the player is grounded within **175 px** it
   deals full damage **(unblockable — not treated as melee)** plus a **shockwave** (camera
   shake, dust bursts left and right).
3. **Recover ~1 s.** Cooldown ~4.5 s.

A special only triggers when the boss is grounded, not mid-attack, within ~560 px, and off
cooldown — so spacing controls how often you face it.

### The Minotaur — Act III boss
600 HP, 18 damage, a **bull-headed** procedural giant ~150 px tall, **charge** special. The
first true boss, guarding the end of the Field of Immortals after a long attrition gauntlet.
**Design intent:** test everything Act III taught (spacing, heavies, rage banking) against a
single charging bruiser whose recovery windows you must earn. **Appears:** Level 3, far end (x ≈ 4180).

![Boss — the Minotaur](images/13-minotaur-boss.png)

### The Cyclops — Act V gatekeeper
820 HP, 22 damage, a towering **single-eyed** giant ~196 px tall, slow (66 px/s), **ground-pound**
special. Keeper of the gate to Olympus, planted mid-stage. **Design intent:** an unblockable
threat that forces *movement* as defence — you can't shield the pound, you have to not be under
it — right before the finale. **Appears:** Level 5, midpoint (x ≈ 2050).

![Boss — the Cyclops](images/15-cyclops-boss.png)

### Ares, God of War — final boss
**1200 HP** (1500 on Hard), 26 damage, 150 px/s, **charge** special, gold-helmed with a
dark-red cape and gold shield. The unseen god finally embodied; the payoff of the revenge arc.
**Design intent:** the endurance test and thematic climax — fast, hard-hitting, and so tanky
that you'll cycle through multiple rage banks and every health orb to bring him down. Defeating
him triggers the Epilogue and Victory. **Appears:** Level 5, far end (x ≈ 4050).

![Final boss — Ares](images/16-ares-boss.png)

---

## 4.6 Where each enemy appears (campaign matrix)

| Enemy | Lv 1 | Lv 2 | Lv 3 | Lv 4 (race) | Lv 5 |
|-------|:----:|:----:|:----:|:----:|:----:|
| Swordsman | ●●● | ●● | ● | | |
| Archer | ●● | ●●● | ●● | | ●● |
| Brute | ● | ●● | ●● | | |
| Shieldbearer | ● | ●●● | ●● | | ● |
| Wolf | ●● | ●●● | ●●●● | ●●● | |
| Immortal | | | ● | | ●● |
| Shade | | | ●● | | ●● |
| Brasidas | | ★ betrayal | | | |
| Minotaur (boss) | | | ★ | | |
| Cyclops (boss) | | | | | ★ |
| Ares (boss) | | | | | ★ |

(● = each instance; ★ = boss/scripted.) Exact coordinates for every spawn are in
[`05-level-design.md`](05-level-design.md).
