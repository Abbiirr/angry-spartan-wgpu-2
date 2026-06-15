# 3 · Mechanics & Combat

Every player-facing system, with the exact tuning values from `src/config/GameConfig.ts`,
`src/entities/Player.ts`, and `src/systems/CombatSystem.ts`. All figures are **Normal
difficulty** unless noted; enemy-side scaling is in
[`02-game-design-overview.md` §2.6](02-game-design-overview.md).

> **World constants.** Logical view **910 × 512 px**. Gravity **981 px/s²**. Terminal fall
> velocity **1400 px/s**. Delta time capped at **1/30 s** (anti-tunnelling). The ground band
> top sits at **y = 452**.

![Combat in Act I](images/07-level1-combat.png)

---

## 3.1 The player — Lykos

| Property | Value |
|----------|------:|
| Body size (AABB) | 46 × 84 px |
| Move speed | **200 px/s** |
| Jump apex height | **150 px** (jump velocity = √(2·g·h) ≈ **542 px/s**) |
| Max health | **100** |
| Health regen | **+4 / s** (only when grounded, idle, not blocking/charging, and not in i-frames) |
| Max stamina | **20** |
| Stamina regen | **+6 / s** (whenever not charging) |
| Max rage | **20** |

The player is rendered from the `spartan.png` sprite sheet when available, otherwise from a
procedural `CharacterRig` (red body, gold trim, spear, shield, dark-red cape, gold crest). Pose
states: `idle, walk, run, jump, fall, light, heavy, block, dead`.

---

## 3.2 Movement

- **Left / right** at 200 px/s. Facing flips to match movement direction (but not while
  mid-attack — your swing commits to the direction you started it).
- **Jump** (grounded only): a single jump to a 150 px apex. No double-jump, no air control
  beyond the horizontal speed you already carry. You cannot jump while rooted (mid-heavy or
  blocking).
- **Gravity & landing** are resolved by the AABB `Body`: you land on top of the ground and
  platforms and are blocked horizontally by walls. Every level has invisible boundary walls at
  its left and right edges.

### Charge (sprint) — Left Shift
Held **while moving** and **with stamina remaining**, charge ramps your speed multiplier up over
time toward a cap, draining stamina; release (or run out, or stop) and it decays back down.

| | |
|---|---:|
| Speed ramp | multiplier climbs toward **3.0×** (i.e. up to **600 px/s**) |
| Stamina cost | **5 / s** while charging |
| Stamina regen when not charging | **6 / s** |
| Cannot charge while | rooted (mid-heavy or blocking) |

Charge is a **mobility tool** — close distance on archers, reposition out of a crowd, gain
ground in the race. (In the shipped build, charge does not add attack damage; the speed itself
is the payoff.) At high speed the player visibly shifts from the `walk` to the `run` pose.

---

## 3.3 Combat verbs

The whole fight is built on five inputs: **light**, **heavy**, **block**, **charge**, **rage**.

### Light attack — J
| | |
|---|---:|
| Damage | **5** (×5 = 25 under rage) |
| Hitbox | **100 × 50 px** in front of facing |
| Damage frame | lands at **0.12 s** into the swing |
| Total duration | **0.32 s** |
| Cooldown | **0.32 s** |
| Targets | **closest** enemy in range only |
| Movement | you can shuffle at **0.4× speed** during a light |

The bread-and-butter poke: fast, safe, lets you keep nudging position, and only ever hits one
target — the nearest. Use it to chip, to bait an enemy's wind-up, and to single out a priority
threat in a crowd.

### Heavy attack — K
| | |
|---|---:|
| Damage | **50** (×5 = 250 under rage) |
| Hitbox | **200 × 50 px** in front of facing |
| Wind-up (damage frame) | **0.5 s** |
| Total duration | **0.85 s** |
| Cooldown | **0.85 s** |
| Targets | **all** enemies in range |
| Movement | **rooted** — you cannot move or turn during the wind-up |

The hammer. Ten times the damage, a wide arc that clears clustered enemies, and the only thing
that **breaks a Shieldbearer's guard** — but you're locked in place for half a second of
telegraph, so it's a read, not a reflex. A landed heavy with at least one hit shakes the camera.

### Block — Left Ctrl
- Held **while grounded**, it negates incoming **melee** damage (and arrows, which the game
  treats as melee for blocking purposes). A blocked melee gives **0.12 s** of invulnerability
  and a blue "clang" spark + block SFX.
- You are **rooted** while blocking (no movement, no attacks).
- **It does not stop a Cyclops ground-pound** — the pound shockwave is dealt as non-melee
  (true to the Act IV line, *"there is no shield for this"*, the game has unblockable threats).

### Rage — Q (when full)
The signature comeback mechanic. Rage fills **from damage taken** and, once full, can be spent
for a brief overwhelming burst.

| | |
|---|---:|
| Fill rate | **+ (damage taken ÷ 5)** rage per hit |
| Max | **20** (a "Q!" prompt appears on the HUD when full) |
| While active — damage dealt | **×5** |
| While active — damage taken | **×0.1** (you take 1/10th damage) |
| Drain while active | **5 / s** (lasts ~4 s from full) |
| Visual | the Spartan tints **red** for the duration |

Because rage is fuelled by *being hit*, the design rewards turning a beating into a counter:
soak a dangerous exchange, fill the meter, then pop rage to delete the very enemy (or boss
phase) that was punishing you. It is the primary tool for surviving the Immortal, the bosses,
and a swarm.

---

## 3.4 Combat resolution & i-frames

When the player's attack reaches its damage frame, `CombatSystem.resolve()` runs against the
live enemy list (`src/systems/CombatSystem.ts`):

- **Light** → finds all enemies overlapping the hitbox, damages **only the closest** to the
  player.
- **Heavy** → damages **every** enemy overlapping the hitbox.
- **Shield logic:** a Shieldbearer facing the attacker **blocks light attacks** (a clang, no
  damage); a **heavy breaks through** regardless of facing.
- **Feedback:** hits spray gold sparks (more on a heavy), shield-blocks spray blue sparks,
  enemy deaths spray red and shake the camera. SFX differ for light hit, heavy "stab", and
  shield clang.

**Player invulnerability:** after taking any hit the player gets **0.4 s** of i-frames
(`invulnerabilityTime`), preventing chain-stuns from a crowd. Blocking grants a shorter 0.12 s.

---

## 3.5 Resource interplay (why it's interesting)

The three meters are deliberately in tension:

- **Health** only regenerates when you fully disengage (grounded, not attacking, blocking, or
  charging, and out of i-frames). So healing means *not fighting* — a constant pull between
  pressing the advantage and backing off to recover.
- **Stamina** is spent only by charge and refills quickly — it's a short-term mobility budget,
  not a combat resource. Sprint to reposition, then let it refill while you fight.
- **Rage** inverts the usual risk: taking damage is normally pure loss, but it's the *only* way
  to charge rage. Skilled play banks a dangerous moment into a meter and cashes it as a ×5
  burst with near-immunity — the comeback engine of the whole game.

---

## 3.6 Pickups — health orbs

On death, every enemy has a **40% chance** to drop a **red health orb** (`HealthPickup`).

| | |
|---|---:|
| Drop chance | **40%** per kill |
| Heal on pickup | **+30 health** |
| Lifetime | **12 s** (bobs and glows; fades out in its last second) |

Orbs are the only in-stage healing beyond passive regen, so killing greedily near low health is
a viable gamble — but they despawn, so you can't bank them.

---

## 3.7 Projectiles — arrows

Archers fire **gravity-affected ballistic arrows** (`src/entities/Arrow.ts`):

- The shot **leads the target** — it aims at where the player is heading (0.38 s of lead on the
  player's velocity), so strafing predictably gets punished.
- Arrows arc under **half gravity**, so distance changes the trajectory; close archers shoot
  nearly flat, far ones lob.
- Arrow damage = the Archer's damage stat (**4**, ×1.6 on Hard). Arrows despawn on hitting the
  ground, leaving the level bounds, or after 6 s.
- Arrows **can be blocked** (they're treated as melee for the block check) — raising the shield
  toward an archer is a valid answer.

![Archer fire](images/08-archer-arrow.png)

---

## 3.8 Camera

A threshold-follow camera (`src/core/Camera.ts`, tuned in `GameConfig.ts`):

- Stays static until the player passes the **horizontal threshold (455 px,** half the view
  width**)**, then follows — so the level's left edge is never revealed.
- Smoothing via a **0.12 lerp** with a **40 px deadzone**, clamped to the level width.
- **Screen shake** punctuates impact: landed heavies (8 px), enemy deaths (5 px), boss specials
  and shockwaves (12 px), the player's own death (12 px), and being caught by the race wall
  (16 px).

---

## 3.9 Controls (reference)

| Action | Keys |
|--------|------|
| Move left / right | **A / D** or **← / →** |
| Jump | **Space** (or W) |
| Light attack | **J** |
| Heavy attack | **K** |
| Block | **Left/Right Ctrl** |
| Charge (sprint) | **Left/Right Shift** (while moving) |
| Rage (when full) | **Q** |
| Pause | **Esc** or P |
| Mute | **M** |
| Menu navigate / confirm | **↑ / ↓ / Enter** |

Full control & HUD presentation in
[`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md). The enemies these verbs are
tuned against are in [`04-bestiary-enemies-and-bosses.md`](04-bestiary-enemies-and-bosses.md).
