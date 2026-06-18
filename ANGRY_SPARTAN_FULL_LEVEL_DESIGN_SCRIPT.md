# Angry Spartan — Full Level Design Script

Version: 1.0  
Purpose: build-ready game design script for implementing, tuning, and reviewing every level of **Angry Spartan**.  
Target game: browser-native 2D side-scrolling combat platformer using TypeScript + PixiJS/WebGPU, AABB physics, local save, and data-driven levels.

---

## 0. Design Intent

**Angry Spartan** should feel like a compact mythic war march: a Spartan warrior survives the Hot Gates, loses trust in a false ally, crosses a cursed battlefield, outruns a collapsing mountain, and finally challenges Ares at the Gates of Olympus.

The game is not a pure historical simulator. It starts from Thermopylae-inspired Spartan-vs-Persian war imagery, then deliberately escalates into dark mythic fantasy: wolves, shades, Immortals, Minotaur, Cyclops, and Ares.

Core feel:

- Short, readable, brutal 2D combat levels.
- No bloated open world.
- Every level has one clear purpose.
- Every enemy placement must teach, test, twist, or climax a mechanic.
- Visuals should be readable first, beautiful second.
- The player should almost always understand why they died.
- The level should be buildable from config, not hardcoded one-off logic.

---

## 1. Current Game Baseline

Use the current repo structure and game contract as the implementation base.

### Existing Core Game

- Genre: 2D side-scrolling combat platformer.
- Theme: Spartan / Thermopylae / mythic war.
- Player controls:
  - `A/D`: move
  - `Space`: jump
  - `J`: light attack
  - `K`: heavy attack
  - `Left Ctrl`: block
  - `Left Shift`: charge
  - `Q`: rage
  - `Esc`: pause
  - `M`: mute
- Main game loop: clear enemies to advance, except race-style levels.
- Rendering: PixiJS v8, **WebGPU-first** with automatic WebGL→Canvas fallback. The project explicitly sets `preference: 'webgpu'`; note that Pixi v8.1.0 made WebGL the default because of cross-browser WebGPU inconsistencies, so we opt back in. Both paths must be verified — see `TECH_STACK_DEPLOYMENT_CLOUDFLARE.md` §WebGPU reality check and [PixiJS renderers docs](https://pixijs.com/8.x/guides/components/renderers).
- Physics: hand-rolled AABB with gravity and static platforms.
- Saves: localStorage checkpoints/high score.

### Existing LevelData Model

Current config uses this shape:

```ts
interface EnemySpawn {
  type: EnemyType;
  x: number;
  y?: number;
}

interface LevelData {
  id: number;
  name: string;
  background: 'morning' | 'dusk';
  width: number;
  groundY: number;
  platforms: Rect[];
  spawns: EnemySpawn[];
  checkpointX: number;
  playerStartX: number;
  ally?: { x: number; name?: string };
  betrayalX?: number;
  mode?: 'combat' | 'race';
  hazardSpeed?: number;
  hazardName?: string;
}
```

### Player and Combat Spec (sourced from `src/config/GameConfig.ts`)

This is the authoritative reference for every number referenced elsewhere in this document. If a level note says "the heavy attack does X," it is measured against these values.

```ts
// View
VIEW = { width: 910, height: 512 }

// Physics
gravity          = 981      // px/s²
dtCap            = 1/30     // cap to avoid tunneling
terminalVelocity = 1400     // px/s

// Player movement
moveSpeed         = 200     // px/s base walk
chargeMultiplier  = 1.5     // ramp while charging
chargeMaxSpeed    = 600     // px/s cap while charging
jumpHeight        = 150     // px apex → jumpVelocity = sqrt(2 * g * h) ≈ 542 px/s
width, height     = 46 × 84

// Health / stamina / rage
maxHealth         = 100
healthRegen       = 4 / s   // when idle, not blocking/charging
maxStamina        = 20
staminaRegen      = 6 / s   // when not charging
chargeStaminaCost = 5 / s   // while charging
maxRage           = 20
rageGainDivisor   = 5       // rage += damageTaken / 5
rageDrain         = 5 / s   // while active
rageDamageMultiplier  = 5
rageDefenseMultiplier = 0.1

// Combat
light  = { damage:  5, rangeW: 100, rangeH: 50, cooldown: 0.32 }
heavy  = { damage: 50, rangeW: 200, rangeH: 50, windup: 0.5, cooldown: 0.85 }
chargeDamageMultiplier = 1.5
arrowDamage            = 5
invulnerabilityTime     = 0.4  // i-frames after a hit

// Camera
threshold = width / 2  // camera follows only after this X
deadzone  = 40
lerp      = 0.12

// Pickups (random drop)
dropChance = 0.4   // chance a killed enemy drops a health orb
healAmount = 30
lifetime   = 12    // seconds before despawn
```

**Design implications baked into those numbers** (level designers should not fight them):

- `light.cooldown = 0.32 s` means 3 light attacks per second. The `heavy.windup = 0.5 s` is intentional: heavy must feel weighty, not mashable.
- `invulnerabilityTime = 0.4 s` is short. Traps and burst combos (Brute + Swordsman, Wolf pack) will chew through the player's HP if the player does not space. The script's level pacing assumes this.
- `rageDamageMultiplier = 5` makes a full rage bar (20) effectively 100 bonus damage on the next swing. Treat rage as a panic button, not a sustained mode: `rageDrain = 5 / s` empties a full bar in 4 s.
- `PICKUP.dropChance = 0.4` is the **only** healing source that is not on the script's hand-placed `PickupPlacement` list. The hand-placed pickups (scripted pre-boss orbs, after-arena heals, `ifLowHealth` safety heals) are additive, not a replacement.

### Existing Enemy Types

Use the current enemy roster:

- `swordsman`
- `archer`
- `brute`
- `immortal`
- `wolf`
- `shieldbearer`
- `shade`
- `brasidas`
- `minotaur`
- `cyclops`
- `ares`

---

## 2. Recommended Additions to LevelData

The existing level data is enough for platforms and enemies, but a builder needs more scriptable placement. Add a separate `LevelScripts.ts` file instead of bloating `Levels.ts`.

```ts
export interface DecorPlacement {
  id: string;
  asset: string;
  x: number;
  y: number;
  layer: 'far' | 'mid' | 'world' | 'foreground' | 'ui-hint';
  scale?: number;
  flipX?: boolean;
  loop?: boolean;
  alpha?: number;
}

export interface PickupPlacement {
  id: string;
  type: 'health' | 'rage' | 'stamina';
  x: number;
  y: number;
  amount: number;
  condition?: 'always' | 'ifLowHealth' | 'afterArenaClear' | 'bossPhaseReward';
}

export interface StoryBeat {
  id: string;
  triggerX: number;
  once: boolean;
  speaker?: string;
  text: string;
  pauseSeconds?: number;
  effects?: string[];
}

export interface CameraLockArena {
  id: string;
  enterX: number;
  leftX: number;
  rightX: number;
  exitCondition: ArenaExitCondition;
  spawnOnEnter?: EnemySpawn[];
  musicCue?: string;
}

/**
 * Tagged union — *not* free-form strings. The previous draft used
 * `enemyDefeated:archer@1300` and `allEnemiesDefeatedInArena:l3_pre_minotaur_gauntlet`
 * with no defined parser. The grammar below is the only one an implementation
 * is allowed to accept. Keep it small.
 */
export type ArenaExitCondition =
  | { kind: 'enemyDefeated'; enemyType: EnemyType; x?: number } // x is a hint for the matching spawned instance; the runtime falls back to "any living instance of enemyType" if x is omitted
  | { kind: 'allEnemiesInArena' }
  | { kind: 'playerCrossedX'; x: number }                       // escape-condition for race / trap-clearance gates
  | { kind: 'bossDefeated' };                                   // any active boss in the arena is dead

export interface LevelScript {
  levelId: number;
  levelPurpose: string;
  targetClearTimeSeconds: number;
  decor: DecorPlacement[];
  pickups: PickupPlacement[];
  story: StoryBeat[];
  arenas: CameraLockArena[];
  music: {
    intro: string;
    loop: string;
    boss?: string;
    victory: string;
  };
}
```

Do **not** implement all script behavior inside `GameScene.ts`. `GameScene` should load `LevelData` + `LevelScript`, then pass script pieces to small systems:

- `StoryBeatSystem`
- `PickupSystem`
- `ArenaLockSystem`
- `DecorSystem`
- `HazardSystem` for race levels
- `BossPhaseSystem`

---

## 3. Coordinate and Layout Rules

Use these fixed coordinate conventions:

- Logical viewport: `910 x 512`.
- Ground top Y: `452`.
- Platform rects use top-left origin: `{ x, y, w, h }`.
- Enemy `x` means enemy body start/stand position. If `y` omitted, spawn on ground.
- Player starts near `x = 80`.
- Camera should not reveal enemies too early unless intentionally framed.
- Do not spawn an enemy directly at the exact edge of the first camera view unless it is a tutorial enemy.
- Place teaching props and tutorial signs on the **world layer**, not UI, so they feel physical.
- Keep all important enemies and hazards visually separated from background with strong contrast.

Recommended vertical placement:

- Ground enemy standing Y: auto-resolve to ground.
- Health pickup on ground: `y = 410`.
- Health pickup on platform: platform `y - 40`.
- Banner / tall prop: `y = 250–360` depending asset height.
- Steam/fire/smoke: usually `y = 390–450`.
- Foreground rock silhouettes: `y = 430–512`, alpha 0.55–0.75.

---

## 4. Global Level Pacing Framework

Every normal combat level should follow this structure:

1. **Introduce** — safe movement, visual landmark, first enemy or mechanic with low pressure.
2. **Develop** — combine the mechanic with platforming or a second enemy type.
3. **Twist** — force a different response: shield, archer pressure, betrayal, mimic, boss, or race.
4. **Resolve** — one readable final encounter, then a clear exit/win beat.

For this game, do not make levels long and empty. Use compact encounter islands separated by short breathing spaces.

Recommended rhythm:

```text
Safe entrance -> single readable fight -> platform pressure -> mixed fight -> checkpoint -> hard mixed fight -> boss/finale -> exit
```

Each level should contain:

- 1 clear teaching moment.
- 1 checkpoint, except the race level.
- 1 visual landmark visible before the final section.
- 1 short story beat at start.
- 1 short story beat at end.
- 0–2 optional pickups.
- No random enemy placement.

---

## 5. Enemy Placement Grammar

### Swordsman

Purpose: baseline melee soldier.

Use:

- First enemy in the game.
- Paired with archer or shieldbearer later.
- Good for showing attack timing.

Do not use:

- As a boss substitute.
- In large groups where bodies overlap and become unreadable.

Placement rule:

```text
Solo: open ground, 200–300 px from player approach.
Pair: one swordsman in front, one ranged/support enemy behind.
```

### Archer

Purpose: ranged pressure and movement forcing.

Use:

- On or near raised platforms.
- Behind low barricades.
- To force block, jump, or rushdown.

Do not use:

- Before the player has learned basic melee.
- With too many fast enemies in the same first encounter.

Placement rule:

```text
Place 300–520 px ahead of player path.
Give at least one dodge/jump path.
Never place archer directly behind foreground clutter.
```

### Brute

Purpose: slow heavy punishment.

Use:

- After the player understands light/heavy attacks.
- As a pressure wall in a medium arena.
- Paired with wolves only after checkpoint.

Placement rule:

```text
Give 350–500 px arena width.
Place a small recovery space before and after.
```

### Shieldbearer

Purpose: teaches heavy attack, back attack, or block-counter.

Use:

- First appears after swordsman/archer basics.
- Pair with archer to force movement decisions.

Placement rule:

```text
Place shieldbearer on ground.
Do not put first shieldbearer on a tiny platform.
```

### Wolf

Purpose: fast panic enemy.

Use:

- Packs of 2–3.
- Flat ground or very simple ledges.
- Ambush after a short quiet stretch.

Placement rule:

```text
Spawn wolves 50–80 px apart.
Use dust/den prop 100 px before pack.
```

### Immortal

Purpose: elite Persian enemy / mini-boss.

Use:

- First time alone or with one weak support enemy.
- Later paired with shade or archer.

Placement rule:

```text
First Immortal should have a visual warning: gold mask, banner, body pile, or music sting.
```

### Shade

Purpose: mythic mimic / pressure enemy.

Use:

- After betrayal or curse reveal.
- With purple fog, echoes, low visibility effect.
- Never first in a level.

Placement rule:

```text
Shade should appear after a story beat or environmental cue.
Use only 1 shade in the first shade encounter.
```

### Brasidas

Purpose: ally betrayal boss.

Use:

- Starts as friendly ally in Level 2.
- Converts to hostile at betrayal trigger.
- Should be fought in a locked arena.

Placement rule:

```text
Do not checkpoint before Brasidas is defeated.
Do not let player skip the betrayal trigger.
```

### Minotaur

Purpose: Level 3 boss.

Use:

- Wide arena.
- Charge attack.
- Stun moment after hitting pillar/wall.

Placement rule:

```text
Arena width: minimum 500 px.
Give two destructible pillar props for charge readability.
```

### Cyclops

Purpose: Level 5 first boss / gatekeeper.

Use:

- Slow, huge, stomp/pound attack.
- Needs vertical camera framing and dust shockwave.

Placement rule:

```text
Do not spawn smaller enemies during first Cyclops phase.
```

### Ares

Purpose: final boss.

Use:

- Fast boss with charge and jump ability.
- Phase changes by health threshold.
- Summons should be limited to prevent chaos.

Placement rule:

```text
At most 1 shade summon active at once.
At most 1 extra archer/support enemy during final boss.
Final boss arena should have no cheap offscreen attacks.
```

---

## 6. Component / Asset Placement Library

Use this as the common dictionary for level builders and artists.

### Ground and Platform Components

| Component ID | Use | Placement Rule |
|---|---|---|
| `stone_ground_band` | Main walkable ground | Auto spans level width from `groundY` down |
| `broken_marble_platform_180` | Normal platform | Use for 160–220 px platforms |
| `broken_marble_platform_220` | Wider platform | Use near arenas and recovery areas |
| `low_rubble_block` | Race obstacle / cover | Height 56–74 px, top at groundY - h |
| `phocian_wall_chunk` | Hot Gates wall fragment | Use in Level 1 and final of Level 1 |
| `olympus_stair_slab` | Final level platform | Use Level 5 only |

### Foreground Decor

| Component ID | Use | Placement Rule |
|---|---|---|
| `fg_black_rock_left` | Depth silhouette | Foreground, low alpha, never cover enemies |
| `fg_spear_cluster` | Warfield foreground | Use before/after combat arenas |
| `fg_broken_shield_pile` | Battle aftermath | Use every level except race sparingly |
| `fg_blood_streak_small` | Combat aftermath | Keep subtle, avoid clutter |
| `fg_ash_particles` | Mythic/cursed levels | Loop in Levels 3–5 |

### Midground Decor

| Component ID | Use | Placement Rule |
|---|---|---|
| `spartan_banner_red` | Safe zone / checkpoint identity | Place near start/checkpoint |
| `persian_banner_gold` | Enemy territory | Place before shieldbearer/Immortal sections |
| `hot_spring_steam` | Hot Gates identity | Level 1 only, looping |
| `dusk_torch_pair` | Dusk March readability | Level 2, around platforms and betrayal |
| `wolf_den_dark` | Wolf warning | 80–140 px before wolf pack |
| `purple_fog_patch` | Shade warning | Before shade spawn or mimic arena |
| `gold_mask_standard` | Immortal warning | Before Immortal encounter |
| `bone_arch` | Minotaur arena | Level 3 boss entrance |
| `falling_rock_dust` | Race hazard | Level 4, looping FX |
| `olympus_gate_far` | Final destination | Level 5, far/mid layer, visible near end |

### Asset Availability Map

Every Component ID in §6 must resolve to one of: a real PNG in `public/assets/img/`, a parallax layer in `public/assets/img/backgrounds/parallax/`, or an explicit `procedural` (drawn at runtime by `DecorSystem` from primitives). This table was verified against the current repo state. Anything marked `pending` must be created before the level that uses it ships.

| Component ID | Asset path | Status |
|---|---|---|
| `stone_ground_band` | drawn procedurally in `GameScene.drawTerrain()` — fill `0x342a1f` + 10 px top crust + 4 px grass/scrub line (green for `morning`, dusk-purple for `dusk`) + 2 px vertical crack every 70 px | procedural (and the canonical path) |
| `stone_ground_band` (tile-replacement) | `public/assets/img/backgrounds/parallax/parallax-mountain-mountains.png` (sliced and repeated as a 256-px-tile ground band) | **needed** — the ground is currently a flat-colored band; a real tile improves readability and matches the parallax art direction |
| `broken_marble_platform_180` / `…_220` | drawn procedurally in `GameScene.drawTerrain()` — rounded rect `0x5a4632` + 4 px top crust + 2 px stroke | procedural (and the canonical path) |
| `broken_marble_platform_*` (tile-replacement) | `public/assets/img/backgrounds/parallax/parallax-mountain-montain-far.png` (sliced) OR a dedicated `img/tiles/marble_platform_180.png` and `…_220.png` | **needed** — the flat top crust reads as "block" but not as "broken Greek marble"; a real tile (with cracks and a chipped edge) is the right level of fidelity |
| `low_rubble_block` | drawn procedurally (race obstacles) | procedural |
| `low_rubble_block` (tile-replacement) | `public/assets/img/tiles/rubble_block_56.png` (and `_58`, `_66`, `_70`, `_72`, `_74` variants matching race obstacles in §4) | **needed** — race obstacles are currently flat brown rects; they need a chipped-rock silhouette to read as "jump over this" against the dust wall |
| `phocian_wall_chunk` | — | pending (use a tint of `stone_ground_band` or source from `img/backgrounds/parallax/parallax-mountain-mountains.png`) |
| `olympus_stair_slab` | — | pending (procedural marble slab acceptable) |
| `fg_black_rock_left` | `public/assets/img/backgrounds/parallax/parallax-mountain-foreground-trees.png` (silhouette reused) | available |
| `fg_spear_cluster` | `public/assets/img/weapons/spear.png` (instanced) | available |
| `fg_broken_shield_pile` | — | pending (procedural cluster of rounded rects) |
| `fg_blood_streak_small` | — | pending (semi-transparent red rect with noise) |
| `fg_ash_particles` | driven by `Particles` system (L3–L5) | procedural |
| `spartan_banner_red` | — | pending (procedural: red rect + spear) |
| `persian_banner_gold` | — | pending (procedural: gold rect + spear) |
| `hot_spring_steam` | — | pending (procedural particle loop) |
| `dusk_torch_pair` | — | pending (procedural flame flicker) |
| `wolf_den_dark` | — | pending (dark blob + claw marks) |
| `purple_fog_patch` | — | pending (semi-transparent radial gradient) |
| `gold_mask_standard` | — | pending (small gold mask on pole) |
| `bone_arch` | — | pending (procedural bone arch) |
| `falling_rock_dust` | drawn by hazard system on L4 (`falling_rock_dust` FX) | procedural |
| `olympus_gate_far` | `public/assets/img/backgrounds/parallax/parallax-mountain-mountains.png` (re-used as far layer) | available |

**Character sprites actually shipped (for placement references and enemy portraits in UI):**

| Path | Use |
|---|---|
| `public/assets/img/characters/spartan.png` | Player / Ally rig fallback |
| `public/assets/img/characters/archer.png` | Archer enemy |
| `public/assets/img/characters/brute.png`, `brute_idle.png` | Brute enemy |
| `public/assets/img/characters/immortal.png`, `immortal_idle.png` | Immortal enemy |
| `public/assets/img/items/red-orb.png` | HealthPickup |
| `public/assets/img/projectiles/arrow.png` | Archer arrow |
| `public/assets/img/weapons/spear.png` | Player charge / weapon FX |
| `public/assets/img/backgrounds/morningBG.jpeg`, `DUSK.png`, `menubg.png` | Backgrounds per level |
| `public/assets/img/backgrounds/parallax/*.png` | Mountain parallax layers (5 files) |

**Rule for future level work:** before adding a `DecorPlacement` that references a `pending` component, either source the asset, write the procedural fallback, or remove the placement. Do not let the level ship referencing a missing asset.

### UI Hint Components

Use diegetic hints on stones, banners, or shield carvings. Do not overdo floating UI.

| Component ID | Text | Trigger |
|---|---|---|
| `hint_move` | `A/D: Move` | Level 1, x 150 |
| `hint_jump` | `Space: Jump` | Level 1, x 450 |
| `hint_attack` | `J: Light / K: Heavy` | Level 1, before first swordsman |
| `hint_block` | `Ctrl: Block` | Level 1, before first archer |
| `hint_shield` | `Heavy attacks break guarded enemies` | Level 1, before first shieldbearer |
| `hint_race` | `Run. Fighting is optional.` | Level 4, x 260 |
| `hint_rage` | `Q: Rage when full` | Level 5, before Ares |

---

## 7. Story Spine

### Opening Premise

The player is the last standing Spartan runner sent across the Hot Gates to warn the rear line. The pass is under assault, the mountain path has rumors of betrayal, and Persian scouts are already inside the defensive line.

### Level Arc

| Level | Story Function | Gameplay Function |
|---|---|---|
| 1. The Hot Gates | Hold the pass and prove the warrior | Teach controls, baseline combat, first enemy types |
| 2. Dusk March | Ally betrayal | Introduce ally, shieldbearer pressure, Brasidas boss |
| 3. Field of Immortals | War becomes mythic curse | Introduce Immortal, Shade, Minotaur boss |
| 4. The Wrath Behind | Escape impossible terrain | Race level, movement mastery, no checkpoint |
| 5. The Gates of Olympus | Face source of war | Final test, Cyclops, Ares boss |

### Tone Rules

- Text should be short.
- No long cutscenes.
- Story should be delivered through level state, props, enemy reveal, and 1–2 line captions.
- Avoid direct quotes or visual cloning from the film *300*.
- Use original phrasing.
- Keep the protagonist mostly silent.

---

# LEVEL 1 — THE HOT GATES

## Level Summary

**Purpose:** teach movement, jump, light/heavy attack, block, archer pressure, wolf pressure, shieldbearer counter, and basic level completion.  
**Mood:** harsh morning at a narrow pass, steam, bronze, broken shields, Persian scouts pushing through.  
**Background:** `morning`  
**Width:** `3200`  
**GroundY:** `452`  
**Player start:** `x = 80`  
**Checkpoint:** `x = 1500`  
**Win condition:** all enemies defeated, then fade to Level 2.

## Existing Platform Data

```ts
platforms: [
  { x: 520,  y: 360, w: 180, h: 24 },
  { x: 760,  y: 300, w: 160, h: 24 },
  { x: 1180, y: 350, w: 200, h: 24 },
  { x: 1700, y: 330, w: 180, h: 24 },
  { x: 2050, y: 300, w: 160, h: 24 },
  { x: 2480, y: 360, w: 220, h: 24 },
]
```

## Existing Enemy Data

```ts
spawns: [
  { type: 'swordsman',    x: 620  },
  { type: 'swordsman',    x: 900  },
  { type: 'archer',       x: 1300 },
  { type: 'wolf',         x: 1560 },
  { type: 'wolf',         x: 1620 },
  { type: 'swordsman',    x: 1850 },
  { type: 'shieldbearer', x: 2100 },
  { type: 'brute',        x: 2350 },
  { type: 'swordsman',    x: 2600 },
  { type: 'archer',       x: 2950 },
]
```

## Level 1 Beat Script

### Beat 1 — Oath Gate

**Range:** `x = 0–420`  
**Purpose:** safe movement and mood.

Layout:

- Player starts at `x = 80`.
- No enemies before `x = 600`.
- Place broken Spartan shields around `x = 120–280`.
- Place `hot_spring_steam` loops at `x = 260`, `x = 360`.
- Place `hint_move` at `x = 150, y = 400`.
- Place `hint_jump` at `x = 430, y = 400`.
- Camera should stay calm. No shake.

Story text on level start:

```text
Narrator: Dawn breaks over the Hot Gates. Hold the pass. Leave no scout alive.
```

Builder note:

- This opening should not punish the player.
- Let them run and jump before combat starts.

### Beat 2 — First Blood

**Range:** `x = 420–760`  
**Purpose:** first melee enemy.

Placement:

- Platform: `{ x: 520, y: 360, w: 180, h: 24 }`
- Enemy: `swordsman` at `x = 620`
- Hint: `hint_attack` at `x = 500, y = 400`
- Decor: broken spear at `x = 585`, Persian small shield at `x = 650`.

Encounter script:

- Swordsman should activate when player reaches roughly `x = 370–430`.
- Enemy should approach slowly and clearly.
- No second enemy should join until this one is handled or the player advances far enough.

Optional pickup:

```ts
{ id: 'l1_first_blood_health', type: 'health', x: 700, y: 410, amount: 20, condition: 'ifLowHealth' }
```

### Beat 3 — High Path

**Range:** `x = 760–1100`  
**Purpose:** jump + attack while moving.

Placement:

- Platform: `{ x: 760, y: 300, w: 160, h: 24 }`
- Enemy: `swordsman` at `x = 900`
- Decor: `spartan_banner_red` behind platform at `x = 780, y = 260`.

Encounter script:

- Player can fight on ground or use platform.
- Do not lock camera here.
- Teach that vertical positioning matters but do not require perfect platforming.

### Beat 4 — Arrow Lesson

**Range:** `x = 1100–1450`  
**Purpose:** introduce archer pressure and block.

Placement:

- Platform: `{ x: 1180, y: 350, w: 200, h: 24 }`
- Enemy: `archer` at `x = 1300`
- Hint: `hint_block` at `x = 1120, y = 400`
- Decor: low Persian barricade at `x = 1250, y = 420`.

Arena:

```ts
{
  id: 'l1_archer_lesson',
  enterX: 1110,
  leftX: 1080,
  rightX: 1460,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'archer', x: 1300 }
}
```

Behavior:

- Archer fires a visible arrow arc.
- First shot should be delayed enough for player to see the enemy.
- Block should be viable.
- Jump-rush should also be viable.

### Beat 5 — Checkpoint and Wolf Pack

**Range:** `x = 1450–1680`  
**Purpose:** first checkpoint, then fast enemy pressure.

Placement:

- Checkpoint at `x = 1500`.
- Enemies:
  - `wolf` at `x = 1560`
  - `wolf` at `x = 1620`
- Decor: `wolf_den_dark` at `x = 1480, y = 415`.
- Decor: claw scratches on stone at `x = 1520`.

Story trigger at checkpoint:

```text
Narrator: The pass breathes steam. Something faster than men hunts through it.
```

Behavior:

- Wolves should activate together.
- Wolves are fast but low-health.
- Keep the fight on flat ground.

### Beat 6 — Bronze Wall

**Range:** `x = 1680–2180`  
**Purpose:** introduce shieldbearer and heavy-attack requirement.

Placement:

- Platforms:
  - `{ x: 1700, y: 330, w: 180, h: 24 }`
  - `{ x: 2050, y: 300, w: 160, h: 24 }`
- Enemies:
  - `swordsman` at `x = 1850`
  - `shieldbearer` at `x = 2100`
- Hint: `hint_shield` at `x = 1980, y = 400`.
- Decor: `persian_banner_gold` at `x = 2040, y = 260`.

Behavior:

- Player first meets swordsman, then shieldbearer.
- Shieldbearer should block light attacks from front.
- Heavy attack should be the clean solution.

### Beat 7 — Brute Pressure

**Range:** `x = 2260–2700`  
**Purpose:** slow heavy enemy with supporting swordsman.

Placement:

- Platform: `{ x: 2480, y: 360, w: 220, h: 24 }`
- Enemies:
  - `brute` at `x = 2350`
  - `swordsman` at `x = 2600`
- Optional health pickup after brute:

```ts
{ id: 'l1_brute_health', type: 'health', x: 2460, y: 410, amount: 25, condition: 'afterArenaClear' }
```

Behavior:

- Brute should be slow and readable.
- Swordsman should not activate too early; avoid overlapping both attacks immediately.
- Camera can lock from `x = 2260` to `x = 2720` until brute is dead.

### Beat 8 — Gate Captain

**Range:** `x = 2850–3200`  
**Purpose:** final archer pressure and exit.

Placement:

- Enemy: `archer` at `x = 2950`
- Decor: `phocian_wall_chunk` from `x = 3000–3160`.
- Decor: burning arrow props at `x = 2860`, `x = 3030`.
- Exit banner at `x = 3120`.

Story on final enemy defeated:

```text
Narrator: The Hot Gates hold. But smoke rises from the mountain path.
```

Transition:

- Fade to dusk.
- Load Level 2.

## Level 1 QA Checklist

- Player learns all basic controls without a menu tutorial.
- First archer is readable and blockable.
- First wolf pack is not placed on a platform.
- Shieldbearer cannot be brute-forced only with light attacks from front.
- Checkpoint restores after wolf section, not before player learns too little.
- Final archer cannot shoot from offscreen without warning.

---

# LEVEL 2 — DUSK MARCH

## Level Summary

**Purpose:** introduce ally support, stronger mixed enemy encounters, then betrayal boss.  
**Mood:** dusk, torches, suspicion, long shadows, false safety.  
**Background:** `dusk`  
**Width:** `3800`  
**GroundY:** `452`  
**Player start:** `x = 80`  
**Ally:** Brasidas at `x = 200`  
**Betrayal trigger:** `x = 1750`  
**Checkpoint:** current config `x = 1900`, but recommended activation should happen only after Brasidas is defeated.

## Existing Platform Data

```ts
platforms: [
  { x: 460,  y: 350, w: 170, h: 24 },
  { x: 720,  y: 300, w: 150, h: 24 },
  { x: 980,  y: 250, w: 150, h: 24 },
  { x: 1400, y: 330, w: 200, h: 24 },
  { x: 1820, y: 300, w: 160, h: 24 },
  { x: 2200, y: 350, w: 180, h: 24 },
  { x: 2700, y: 300, w: 160, h: 24 },
  { x: 3100, y: 340, w: 220, h: 24 },
]
```

## Existing Enemy Data

```ts
spawns: [
  { type: 'swordsman',    x: 520  },
  { type: 'shieldbearer', x: 780  },
  { type: 'archer',       x: 1050 },
  { type: 'wolf',         x: 1300 },
  { type: 'wolf',         x: 1360 },
  { type: 'wolf',         x: 1420 },
  { type: 'brute',        x: 1700 },
  { type: 'archer',       x: 1980 },
  { type: 'shieldbearer', x: 2300 },
  { type: 'swordsman',    x: 2550 },
  { type: 'brute',        x: 2850 },
  { type: 'archer',       x: 3150 },
  { type: 'shieldbearer', x: 3450 },
]
```

## Special Rule: Brasidas Ally

At level start, Brasidas is friendly.

Friendly behavior:

- Follows player at a small distance.
- Attacks nearby enemy if enemy is already active.
- Does not kill all enemies for the player.
- Damage output should be useful but not dominant.

Betrayal behavior:

- At `betrayalX = 1750`, freeze player input for 1.0–1.5 seconds.
- Turn Brasidas to face player.
- Apply red tint or cloak change.
- Spawn or convert Brasidas into `type: 'brasidas'`.
- Lock arena until he is defeated.
- Then allow checkpoint activation.

Recommended fix:

```text
Checkpoint at x=1900 should not save until `brasidasDefeated === true`.
Otherwise a player may respawn inside/after the betrayal sequence incorrectly.
```

## Level 2 Beat Script

### Beat 1 — False Brother

**Range:** `x = 0–420`  
**Purpose:** introduce ally and unease.

Placement:

- Player at `x = 80`.
- Brasidas at `x = 200`.
- Decor: `dusk_torch_pair` at `x = 180, y = 370`.
- Decor: half-buried Persian arrow at `x = 300`.

Story text:

```text
Brasidas: You are late. The rear path is not safe.
Narrator: At dusk, every shield casts the shape of a knife.
```

Behavior:

- Brasidas should walk with the player.
- No enemies until the first platform section.
- Let player see ally attack once in the first fight.

### Beat 2 — Two Against the Line

**Range:** `x = 430–900`  
**Purpose:** player + ally mixed fight.

Placement:

- Platforms:
  - `{ x: 460, y: 350, w: 170, h: 24 }`
  - `{ x: 720, y: 300, w: 150, h: 24 }`
- Enemies:
  - `swordsman` at `x = 520`
  - `shieldbearer` at `x = 780`
- Decor: Persian broken standard at `x = 760`.

Behavior:

- Swordsman activates first.
- Shieldbearer activates slightly later.
- Brasidas may occupy one enemy but should not trivialize shieldbearer.

### Beat 3 — High Archer

**Range:** `x = 930–1180`  
**Purpose:** force player to climb under archer pressure.

Placement:

- Platform: `{ x: 980, y: 250, w: 150, h: 24 }`
- Enemy: `archer` at `x = 1050`
- Decor: torch at platform base.

Behavior:

- Archer should be visible before firing.
- Player can block or rush using the platform.
- Brasidas should not path perfectly to the archer; player must solve it.

### Beat 4 — Wolf Ambush

**Range:** `x = 1220–1480`  
**Purpose:** sudden speed pressure with ally support.

Placement:

- Platform: `{ x: 1400, y: 330, w: 200, h: 24 }`
- Enemies:
  - `wolf` at `x = 1300`
  - `wolf` at `x = 1360`
  - `wolf` at `x = 1420`
- Decor: `wolf_den_dark` at `x = 1220`.
- Decor: purple dusk fog at `x = 1380`.

Behavior:

- Wolves activate as a pack.
- Brasidas should shout or perform one useful strike.
- Player should still need to block/attack.

Story trigger after wolves die:

```text
Brasidas: They smell blood before it spills.
```

### Beat 5 — The Betrayal

**Range:** `x = 1600–1950`  
**Purpose:** twist ally into boss.

Placement:

- Enemy before betrayal: `brute` at `x = 1700`
- Betrayal trigger: `x = 1750`
- Platform: `{ x: 1820, y: 300, w: 160, h: 24 }`
- Arena lock:

```ts
{
  id: 'l2_brasidas_betrayal',
  enterX: 1710,
  leftX: 1550,
  rightX: 1980,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'brasidas' },
  spawnOnEnter: [
    { type: 'brasidas', x: 1780 }
  ],
  musicCue: 'betrayal_boss'
}
```

Important implementation detail:

- The existing `brute` at `x = 1700` should either:
  - be defeated before Brasidas turns, or
  - be killed/knocked away by Brasidas in the betrayal cutscene.

Do **not** let the player fight brute + Brasidas + archer at once on first play. That will feel unfair.

Betrayal cutscene:

```text
Brasidas: The pass was sold before dawn.
Brasidas: A dead Spartan cannot warn the rear line.
```

Cutscene actions:

1. Player reaches `x = 1750`.
2. Controls freeze for 1.2 seconds.
3. Camera centers between player and Brasidas.
4. Dusk tint deepens.
5. Brasidas steps away from the player.
6. Red cloak/trim appears.
7. Boss health bar appears: `Brasidas, the Betrayer`.
8. Arena locks.
9. Fight begins.

Boss behavior:

- Fast melee.
- Can jump.
- Short cooldown.
- Player should use block, heavy, and spacing.
- Do not summon adds.

After boss defeat:

```text
Narrator: Trust dies quietly. The march continues.
```

Then activate checkpoint at `x = 1900`.

### Beat 6 — After the Knife

**Range:** `x = 1950–2400`  
**Purpose:** fight alone after betrayal.

Placement:

- Enemy: `archer` at `x = 1980`
- Platform: `{ x: 2200, y: 350, w: 180, h: 24 }`
- Enemy: `shieldbearer` at `x = 2300`
- Pickup:

```ts
{ id: 'l2_after_betrayal_health', type: 'health', x: 2010, y: 410, amount: 30, condition: 'afterArenaClear' }
```

Behavior:

- Give player a recovery pickup after Brasidas.
- Archer must not start firing during the final moments of the Brasidas fight.

### Beat 7 — No More Allies

**Range:** `x = 2450–2920`  
**Purpose:** mixed mid-hard fight.

Placement:

- Enemies:
  - `swordsman` at `x = 2550`
  - `brute` at `x = 2850`
- Platform: `{ x: 2700, y: 300, w: 160, h: 24 }`
- Decor: broken red cloak scrap at `x = 2580`.

Behavior:

- Swordsman pulls player forward.
- Brute punishes greed.
- Platform gives player retreat and spacing option.

### Beat 8 — Dusk Exit

**Range:** `x = 3050–3800`  
**Purpose:** final shield + archer test.

Placement:

- Platform: `{ x: 3100, y: 340, w: 220, h: 24 }`
- Enemies:
  - `archer` at `x = 3150`
  - `shieldbearer` at `x = 3450`
- Decor: exit torch gate at `x = 3700`.

Story on final enemy defeated:

```text
Narrator: The dusk road opens into a field where the dead still stand.
```

Transition:

- Fade from dusk to pale morning/ash.
- Load Level 3.

## Level 2 QA Checklist

- Brasidas helps but does not play the game for the player.
- Betrayal cannot trigger while player is midair over a pit/edge or being comboed.
- Checkpoint only activates after Brasidas is defeated.
- Brasidas boss has no adds.
- Post-betrayal health recovery exists.
- The final archer/shieldbearer fight is readable and not offscreen.

---

# LEVEL 3 — FIELD OF IMMORTALS

## Level Summary

**Purpose:** convert war into mythic horror; introduce Immortal, Shade, and Minotaur boss.  
**Mood:** pale battlefield, dead banners, gold masks, cursed smoke.  
**Background:** `morning` but should be visually colder/desaturated than Level 1 if possible.  
**Width:** `4400`  
**GroundY:** `452`  
**Player start:** `x = 80`  
**Checkpoint:** `x = 2200`  
**Boss:** Minotaur at `x = 4180`.

## Existing Platform Data

```ts
platforms: [
  { x: 500,  y: 340, w: 180, h: 24 },
  { x: 820,  y: 290, w: 160, h: 24 },
  { x: 1200, y: 330, w: 180, h: 24 },
  { x: 1600, y: 280, w: 160, h: 24 },
  { x: 2000, y: 340, w: 200, h: 24 },
  { x: 2500, y: 300, w: 180, h: 24 },
  { x: 2950, y: 340, w: 180, h: 24 },
  { x: 3450, y: 300, w: 200, h: 24 },
  { x: 3900, y: 350, w: 220, h: 24 },
]
```

## Existing Enemy Data

```ts
spawns: [
  { type: 'shieldbearer', x: 560  },
  { type: 'archer',       x: 950  },
  { type: 'wolf',         x: 1200 },
  { type: 'wolf',         x: 1260 },
  { type: 'brute',        x: 1500 },
  { type: 'archer',       x: 1850 },
  { type: 'shieldbearer', x: 2150 },
  { type: 'swordsman',    x: 2400 },
  { type: 'immortal',     x: 2750 },
  { type: 'shade',        x: 3000 },
  { type: 'archer',       x: 3200 },
  { type: 'wolf',         x: 3450 },
  { type: 'wolf',         x: 3510 },
  { type: 'shade',        x: 3680 },
  { type: 'brute',        x: 3750 },
  { type: 'minotaur',     x: 4180 },
]
```

## Level 3 Beat Script

### Beat 1 — Field of Shields

**Range:** `x = 0–460`  
**Purpose:** uneasy quiet before advanced combat.

Placement:

- No enemies.
- Decor: rows of broken shields at `x = 160, 260, 360`.
- Decor: distant Persian banners in mid layer.
- Decor: ash particles, subtle.

Story text:

```text
Narrator: Morning returns, but the field does not. The fallen have not finished fighting.
```

### Beat 2 — Guarded Approach

**Range:** `x = 500–1050`  
**Purpose:** shieldbearer + archer combo.

Placement:

- Platforms:
  - `{ x: 500, y: 340, w: 180, h: 24 }`
  - `{ x: 820, y: 290, w: 160, h: 24 }`
- Enemies:
  - `shieldbearer` at `x = 560`
  - `archer` at `x = 950`
- Decor: `persian_banner_gold` at `x = 900`.

Behavior:

- Shieldbearer blocks player rush.
- Archer punishes staying passive.
- This is a clean test of Level 1 + 2 lessons.

### Beat 3 — Teeth and Iron

**Range:** `x = 1120–1620`  
**Purpose:** wolf pack into brute pressure.

Placement:

- Platform: `{ x: 1200, y: 330, w: 180, h: 24 }`
- Platform: `{ x: 1600, y: 280, w: 160, h: 24 }`
- Enemies:
  - `wolf` at `x = 1200`
  - `wolf` at `x = 1260`
  - `brute` at `x = 1500`
- Decor: wolf den at `x = 1120`.
- Decor: cracked stone altar at `x = 1530`.

Behavior:

- Wolves activate first.
- Brute activates after player advances or wolves are engaged.
- Player should not be immediately body-blocked by all three.

### Beat 4 — Checkpoint Under Fire

**Range:** `x = 1700–2260`  
**Purpose:** pressure before checkpoint.

Placement:

- Platform: `{ x: 2000, y: 340, w: 200, h: 24 }`
- Enemies:
  - `archer` at `x = 1850`
  - `shieldbearer` at `x = 2150`
- Checkpoint: `x = 2200`
- Pickup:

```ts
{ id: 'l3_checkpoint_health', type: 'health', x: 2230, y: 410, amount: 25, condition: 'ifLowHealth' }
```

Story trigger at checkpoint:

```text
Narrator: Gold masks watch from the smoke.
```

Behavior:

- The checkpoint should be earned after this fight.
- If checkpoint is reached before shieldbearer dies, allow save but respawn with enemies reset ahead, not behind player.

### Beat 5 — First Immortal

**Range:** `x = 2300–2850`  
**Purpose:** introduce elite Immortal.

Placement:

- Platform: `{ x: 2500, y: 300, w: 180, h: 24 }`
- Enemies:
  - `swordsman` at `x = 2400`
  - `immortal` at `x = 2750`
- Decor:
  - `gold_mask_standard` at `x = 2580, y = 390`
  - dead Spartan body silhouette at `x = 2680`

Story trigger before Immortal:

```text
Narrator: The Immortals do not rush. They wait for fear to arrive first.
```

Arena:

```ts
{
  id: 'l3_first_immortal',
  enterX: 2520,
  leftX: 2320,
  rightX: 2920,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'immortal', x: 2750 },
  musicCue: 'elite_encounter'
}
```

Behavior:

- Swordsman should die before or early during Immortal fight.
- Do not add archer pressure in the first Immortal fight.
- Immortal should feel durable, not cheap.

### Beat 6 — Shade Mirror

**Range:** `x = 2920–3350`  
**Purpose:** introduce Shade mimic.

Placement:

- Platform: `{ x: 2950, y: 340, w: 180, h: 24 }`
- Enemies:
  - `shade` at `x = 3000`
  - `archer` at `x = 3200`
- Decor: `purple_fog_patch` at `x = 2920–3100`.

Story trigger:

```text
Narrator: The field remembers every strike you made.
```

Behavior:

- Shade appears first, archer activates after a short delay or when player moves past `x = 3120`.
- Purple fog should visibly warn the player.
- Shade should mimic pressure but remain killable.

### Beat 7 — Cursed Collapse

**Range:** `x = 3400–3820`  
**Purpose:** hard mixed enemy encounter before boss.

Placement:

- Platform: `{ x: 3450, y: 300, w: 200, h: 24 }`
- Enemies:
  - `wolf` at `x = 3450`
  - `wolf` at `x = 3510`
  - `shade` at `x = 3680`
  - `brute` at `x = 3750`
- Decor: bone piles and broken pillars from `x = 3550–3800`.

Arena:

```ts
{
  id: 'l3_pre_minotaur_gauntlet',
  enterX: 3400,
  leftX: 3360,
  rightX: 3860,
  exitCondition: { kind: 'allEnemiesInArena' }
}
```

Behavior:

- Wolves activate first.
- Shade activates second.
- Brute activates last or starts slow.
- This is a stamina/rage management test.

### Beat 8 — Minotaur Arena

**Range:** `x = 3960–4400`  
**Purpose:** boss fight.

Placement:

- Platform: `{ x: 3900, y: 350, w: 220, h: 24 }`
- Boss: `minotaur` at `x = 4180`
- Decor:
  - `bone_arch` at `x = 3980`
  - destructible pillar at `x = 4080`
  - destructible pillar at `x = 4300`
  - foreground bones at `x = 4150–4380`
- Pickup before arena:

```ts
{ id: 'l3_pre_minotaur_health', type: 'health', x: 3970, y: 410, amount: 35, condition: 'always' }
```

Arena lock:

```ts
{
  id: 'l3_minotaur_boss',
  enterX: 3990,
  leftX: 3960,
  rightX: 4380,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'minotaur' },
  musicCue: 'boss_minotaur'
}
```

Boss behavior:

- Phase 1: slow attacks, obvious windup.
- Phase 2 at 70% HP: charge attack begins.
- Phase 3 at 35% HP: faster charge cooldown, more dust FX.
- If Minotaur charges into a destructible pillar, stun for 1.2 seconds.
- Player can punish during stun.

Story trigger on boss start:

```text
Narrator: Not all beasts were born beasts. Some were made by war.
```

Story on boss death:

```text
Narrator: The beast falls. The mountain answers.
```

Transition:

- Camera shake.
- Falling rocks begin.
- Fade into Level 4 race.

## Level 3 QA Checklist

- First Immortal is isolated enough to learn.
- First Shade is visually telegraphed.
- Pre-boss gauntlet does not overlap four enemies instantly.
- Minotaur arena has enough width for charge dodging.
- Pillar stun is readable.
- Post-boss transition clearly explains why the next level is a race.

---

# LEVEL 4 — THE WRATH BEHIND

## Level Summary

**Purpose:** pure movement mastery and pressure release after heavy combat.  
**Mood:** dusk collapse, falling rocks, dust, mountain chasing from behind.  
**Background:** `dusk`  
**Width:** `4600`  
**GroundY:** `452`  
**Player start:** `x = 80`  
**Checkpoint:** none  
**Mode:** `race`  
**Hazard name:** `the Mountain’s Fall`  
**Hazard speed:** `178 px/s`  
**Win condition:** reach the exit, not kill every enemy.

## Existing Platform / Obstacle Data

```ts
platforms: [
  { x: 700,  y: GROUND_Y - 58, w: 36, h: 58 },
  { x: 1080, y: GROUND_Y - 70, w: 36, h: 70 },
  { x: 1130, y: 320,          w: 150, h: 20 },
  { x: 1500, y: GROUND_Y - 56, w: 36, h: 56 },
  { x: 1850, y: GROUND_Y - 72, w: 40, h: 72 },
  { x: 2250, y: GROUND_Y - 58, w: 36, h: 58 },
  { x: 2300, y: 330,          w: 160, h: 20 },
  { x: 2700, y: GROUND_Y - 66, w: 40, h: 66 },
  { x: 3120, y: GROUND_Y - 58, w: 36, h: 58 },
  { x: 3520, y: GROUND_Y - 74, w: 42, h: 74 },
  { x: 3900, y: GROUND_Y - 60, w: 38, h: 60 },
  { x: 4200, y: GROUND_Y - 56, w: 36, h: 56 },
]
```

## Existing Enemy Data

```ts
spawns: [
  { type: 'wolf', x: 1300 },
  { type: 'wolf', x: 2400 },
  { type: 'wolf', x: 3400 },
]
```

## Race Rules

- Player wins by reaching `x >= 4480`.
- Enemy clearing is optional.
- Wolves are speed bumps, not required kills.
- Mountain hazard starts behind player after a short delay.
- If hazard reaches player body, player dies instantly or takes fatal crush damage.
- No checkpoint. The level is short and should be replayable.
- No long dialogue after the hazard starts.

Recommended hazard behavior:

```ts
const hazardStartX = -220;
const hazardDelaySeconds = 1.25;
const hazardSpeed = 178;
const deathMargin = 40;

// After delay:
hazardX += hazardSpeed * dt;
if (player.x < hazardX + deathMargin) killPlayer('crushed');
```

Visual behavior:

- Draw a dark dust wall behind player.
- Add falling rock particles at top of screen.
- Add camera shake every time hazard passes a big obstacle.
- Keep player silhouette readable.

## Level 4 Beat Script

### Beat 1 — The Mountain Moves

**Range:** `x = 0–500`  
**Purpose:** explain race without stopping player.

Placement:

- Decor: falling rocks at `x = 0–500`.
- Hint: `hint_race` at `x = 260, y = 390`.
- No enemies.
- No obstacles before `x = 700`.

Story text at start:

```text
Narrator: The mountain breaks behind you. Run. Do not look back.
```

Behavior:

- Give player 1.25 seconds before hazard starts.
- First 500 px should be sprint-only.

### Beat 2 — First Hurdle

**Range:** `x = 650–760`  
**Purpose:** teach jump timing under pressure.

Obstacle:

```ts
{ x: 700, y: GROUND_Y - 58, w: 36, h: 58 }
```

Behavior:

- This obstacle should be forgiving.
- If player clips it, allow recovery unless hazard is already close.

### Beat 3 — Broken Step and Wolf

**Range:** `x = 1000–1350`  
**Purpose:** first combined obstacle + optional enemy.

Placement:

- Obstacle: `{ x: 1080, y: GROUND_Y - 70, w: 36, h: 70 }`
- Platform: `{ x: 1130, y: 320, w: 150, h: 20 }`
- Enemy: `wolf` at `x = 1300`

Behavior:

- Player can jump obstacle and ignore wolf.
- Wolf should lunge but not pin the player forever.
- Killing the wolf is allowed but risky.

### Beat 4 — Rubble Rhythm

**Range:** `x = 1450–1900`  
**Purpose:** movement cadence.

Obstacles:

```ts
{ x: 1500, y: GROUND_Y - 56, w: 36, h: 56 }
{ x: 1850, y: GROUND_Y - 72, w: 40, h: 72 }
```

Behavior:

- Two jumps with different heights.
- No enemy here. Let the player recover rhythm.

### Beat 5 — Ledge Sprint

**Range:** `x = 2200–2480`  
**Purpose:** vertical option during race.

Placement:

- Obstacle: `{ x: 2250, y: GROUND_Y - 58, w: 36, h: 58 }`
- Platform: `{ x: 2300, y: 330, w: 160, h: 20 }`
- Enemy: `wolf` at `x = 2400`

Behavior:

- Player can jump onto ledge to bypass wolf angle.
- Wolf should punish panic, not require fighting.

### Beat 6 — Long Collapse

**Range:** `x = 2650–3600`  
**Purpose:** endurance section.

Placement:

- Obstacle: `{ x: 2700, y: GROUND_Y - 66, w: 40, h: 66 }`
- Obstacle: `{ x: 3120, y: GROUND_Y - 58, w: 36, h: 58 }`
- Enemy: `wolf` at `x = 3400`
- Obstacle: `{ x: 3520, y: GROUND_Y - 74, w: 42, h: 74 }`

Story mid-trigger at `x = 3000`:

```text
Narrator: Stone does not chase. This is something older.
```

Behavior:

- Increase camera shake subtly.
- Do not obscure the obstacle silhouettes.
- Wolf should appear after a readable dust warning.

### Beat 7 — Final Sprint

**Range:** `x = 3850–4480`  
**Purpose:** final race mastery.

Placement:

- Obstacle: `{ x: 3900, y: GROUND_Y - 60, w: 38, h: 60 }`
- Obstacle: `{ x: 4200, y: GROUND_Y - 56, w: 36, h: 56 }`
- Exit gate: `x = 4480`
- Decor: bright Olympus light in far background.

Behavior:

- Remove enemies in this final section.
- Player should focus entirely on sprint/jump.
- Hazard should be close enough to feel dangerous but not require frame-perfect play.

Story on exit:

```text
Narrator: Behind you, the road becomes a grave. Ahead, the sky opens like a wound.
```

Transition:

- Fade to white/gold.
- Load Level 5.

## Level 4 QA Checklist

- Win condition is reaching the end, not killing wolves.
- Hazard delay is long enough to understand movement.
- Obstacles are visible against dust.
- No checkpoint.
- Full level should be short enough that restarting is not annoying.
- No unavoidable wolf pinning.
- Camera shake must not ruin jump readability.

---

# LEVEL 5 — THE GATES OF OLYMPUS

## Level Summary

**Purpose:** final mastery test; Cyclops gatekeeper; Ares final boss.  
**Mood:** mythic dawn/gold, broken stairs, god-war atmosphere.  
**Background:** `morning` but with Olympus/gold overlays if possible.  
**Width:** `4400`  
**GroundY:** `452`  
**Player start:** `x = 80`  
**Checkpoint:** current config `x = 2100`, but recommended checkpoint behavior should avoid saving inside Cyclops damage.  
**Bosses:** Cyclops at `x = 2050`, Ares at `x = 4050`.

## Existing Platform Data

```ts
platforms: [
  { x: 520,  y: 340, w: 180, h: 24 },
  { x: 900,  y: 300, w: 160, h: 24 },
  { x: 1300, y: 340, w: 180, h: 24 },
  { x: 1800, y: 300, w: 180, h: 24 },
  { x: 2400, y: 330, w: 200, h: 24 },
  { x: 3000, y: 300, w: 180, h: 24 },
  { x: 3600, y: 340, w: 200, h: 24 },
]
```

## Existing Enemy Data

```ts
spawns: [
  { type: 'shieldbearer', x: 560  },
  { type: 'archer',       x: 900  },
  { type: 'shade',        x: 1200 },
  { type: 'immortal',     x: 1550 },
  { type: 'cyclops',      x: 2050 },
  { type: 'archer',       x: 2600 },
  { type: 'shade',        x: 2850 },
  { type: 'immortal',     x: 3200 },
  { type: 'ares',         x: 4050 },
]
```

## Checkpoint Warning

Current checkpoint is `x = 2100`, which is almost exactly inside the Cyclops encounter.

Recommended fix:

Option A — move checkpoint:

```ts
checkpointX: 1880
```

Option B — keep config but gate activation:

```text
Only activate checkpoint after Cyclops is defeated, then respawn player at x = 2220.
```

Preferred: **Option A**. A checkpoint before the Cyclops is clearer.

## Level 5 Beat Script

### Beat 1 — Silent Stairs

**Range:** `x = 0–480`  
**Purpose:** final calm before gauntlet.

Placement:

- No enemies.
- Decor:
  - `olympus_gate_far` visible in far background.
  - broken marble stairs at `x = 160–420`.
  - old Spartan spear planted at `x = 260`.

Story text:

```text
Narrator: No army waits here. Only the one who taught men to worship war.
```

### Beat 2 — Last Soldiers

**Range:** `x = 500–1050`  
**Purpose:** final test of shieldbearer + archer basics.

Placement:

- Platforms:
  - `{ x: 520, y: 340, w: 180, h: 24 }`
  - `{ x: 900, y: 300, w: 160, h: 24 }`
- Enemies:
  - `shieldbearer` at `x = 560`
  - `archer` at `x = 900`
- Decor: gold marble fragments, Persian banner torn in half.

Behavior:

- No tutorial text.
- This encounter checks player memory.

### Beat 3 — Mirror and Mask

**Range:** `x = 1150–1650`  
**Purpose:** shade + Immortal mastery.

Placement:

- Platform: `{ x: 1300, y: 340, w: 180, h: 24 }`
- Enemies:
  - `shade` at `x = 1200`
  - `immortal` at `x = 1550`
- Decor:
  - `purple_fog_patch` at `x = 1140–1280`
  - `gold_mask_standard` at `x = 1500`

Behavior:

- Shade activates first.
- Immortal activates after player advances or Shade is damaged.
- Keep this difficult but not boss-level.

### Beat 4 — Cyclops Gatekeeper

**Range:** `x = 1850–2250`  
**Purpose:** first final-level boss.

Placement:

- Platform: `{ x: 1800, y: 300, w: 180, h: 24 }`
- Boss: `cyclops` at `x = 2050`
- Recommended checkpoint: `x = 1880`
- Decor:
  - giant broken door frame at `x = 1980`
  - cracked marble under Cyclops feet
  - foreground stone hands/statues

Arena:

```ts
{
  id: 'l5_cyclops_gatekeeper',
  enterX: 1880,
  leftX: 1820,
  rightX: 2320,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'cyclops' },
  musicCue: 'boss_cyclops'
}
```

Story trigger on boss start:

```text
Narrator: The gate has an eye. It has been watching you climb.
```

Boss behavior:

- Phase 1: slow pound attack with ground dust circle.
- Phase 2 at 70% HP: shockwave travels left/right along ground.
- Phase 3 at 35% HP: double pound, longer recovery.
- No adds during the Cyclops fight.
- Cyclops should feel huge and slow, not fast and unfair.

After Cyclops death:

```text
Narrator: The gate opens. The war does not end.
```

Optional reward:

```ts
{ id: 'l5_after_cyclops_health', type: 'health', x: 2320, y: 410, amount: 40, condition: 'afterArenaClear' }
```

### Beat 5 — Hall of the Slain

**Range:** `x = 2400–3300`  
**Purpose:** final non-boss gauntlet.

Placement:

- Platforms:
  - `{ x: 2400, y: 330, w: 200, h: 24 }`
  - `{ x: 3000, y: 300, w: 180, h: 24 }`
- Enemies:
  - `archer` at `x = 2600`
  - `shade` at `x = 2850`
  - `immortal` at `x = 3200`
- Decor:
  - ghost silhouettes in background
  - ash/gold particles
  - broken god statue at `x = 3050`

Behavior:

- Archer activates first.
- Shade appears in fog after player crosses `x = 2750`.
- Immortal acts as final gate before Ares.
- Do not allow all three to attack at the exact same moment unless the player rushes deeply forward.

### Beat 6 — Ares Arena

**Range:** `x = 3600–4400`  
**Purpose:** final boss.

Placement:

- Platform: `{ x: 3600, y: 340, w: 200, h: 24 }`
- Boss: `ares` at `x = 4050`
- Decor:
  - `olympus_gate_far` now close/large at `x = 3900–4400`
  - red sky overlay
  - war banners torn upward as if by wind
  - glowing floor cracks at `x = 3960–4200`
- Pickup before arena:

```ts
{ id: 'l5_pre_ares_health', type: 'health', x: 3660, y: 410, amount: 35, condition: 'ifLowHealth' }
```

Arena lock:

```ts
{
  id: 'l5_ares_final',
  enterX: 3720,
  leftX: 3660,
  rightX: 4380,
  exitCondition: { kind: 'enemyDefeated', enemyType: 'ares' },
  musicCue: 'boss_ares_final'
}
```

Story trigger on arena entry:

```text
Ares: You climbed over men, beasts, and brothers.
Ares: Good. Now show me what my war has made.
```

Boss phases:

#### Phase 1 — Spear of War

HP: `100%–70%`

Behavior:

- Standard fast melee.
- Charge attack with red line telegraph.
- Player can block normal attacks but not full charge unless stamina is high.

#### Phase 2 — The Dead Answer

HP: `70%–35%`

Behavior:

- Ares summons one `shade` at a time.
- Shade cap: one active.
- If shade is alive, Ares uses fewer charges.
- Kill shade for rage/stamina reward.

Story line at phase change:

```text
Ares: Every fallen blade still belongs to me.
```

#### Phase 3 — Rage Duel

HP: `<35%`

Behavior:

- Ares becomes faster.
- Player rage meter should fill once when phase starts if it is below 50%.
- Sky turns red.
- Ares uses short charge + melee combo.
- No new adds after final 20% HP.

Story line at final phase:

```text
Narrator: Rage answers rage. Only one will remain standing.
```

Death / victory:

```text
Ares: War does not die.
Narrator: No. But today, it bleeds.
```

Victory scene:

- Player stands before gate.
- Player plants spear into ground.
- Rage tint fades.
- Distant dawn returns.
- Show final score and high score.
- Button: `Return to Menu`.

## Level 5 QA Checklist

- Checkpoint does not trap player inside Cyclops damage.
- Cyclops has no adds.
- Ares arena cannot be skipped.
- Shade summon cap works.
- Final phase is intense but readable.
- Victory appears only after Ares is defeated and all boss effects are cleared.

---

# 8. Full LevelData Reference

The intended final level list is five levels:

```ts
export const LEVELS: LevelData[] = [
  {
    id: 1,
    name: 'The Hot Gates',
    background: 'morning',
    width: 3200,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1500,
    platforms: [
      { x: 520, y: 360, w: 180, h: 24 },
      { x: 760, y: 300, w: 160, h: 24 },
      { x: 1180, y: 350, w: 200, h: 24 },
      { x: 1700, y: 330, w: 180, h: 24 },
      { x: 2050, y: 300, w: 160, h: 24 },
      { x: 2480, y: 360, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'swordsman', x: 620 },
      { type: 'swordsman', x: 900 },
      { type: 'archer', x: 1300 },
      { type: 'wolf', x: 1560 },
      { type: 'wolf', x: 1620 },
      { type: 'swordsman', x: 1850 },
      { type: 'shieldbearer', x: 2100 },
      { type: 'brute', x: 2350 },
      { type: 'swordsman', x: 2600 },
      { type: 'archer', x: 2950 },
    ],
  },
  {
    id: 2,
    name: 'Dusk March',
    background: 'dusk',
    width: 3800,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1900,
    ally: { x: 200, name: 'Brasidas' },
    betrayalX: 1750,
    platforms: [
      { x: 460, y: 350, w: 170, h: 24 },
      { x: 720, y: 300, w: 150, h: 24 },
      { x: 980, y: 250, w: 150, h: 24 },
      { x: 1400, y: 330, w: 200, h: 24 },
      { x: 1820, y: 300, w: 160, h: 24 },
      { x: 2200, y: 350, w: 180, h: 24 },
      { x: 2700, y: 300, w: 160, h: 24 },
      { x: 3100, y: 340, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'swordsman', x: 520 },
      { type: 'shieldbearer', x: 780 },
      { type: 'archer', x: 1050 },
      { type: 'wolf', x: 1300 },
      { type: 'wolf', x: 1360 },
      { type: 'wolf', x: 1420 },
      { type: 'brute', x: 1700 },
      { type: 'archer', x: 1980 },
      { type: 'shieldbearer', x: 2300 },
      { type: 'swordsman', x: 2550 },
      { type: 'brute', x: 2850 },
      { type: 'archer', x: 3150 },
      { type: 'shieldbearer', x: 3450 },
    ],
  },
  {
    id: 3,
    name: 'Field of Immortals',
    background: 'morning',
    width: 4400,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 2200,
    platforms: [
      { x: 500, y: 340, w: 180, h: 24 },
      { x: 820, y: 290, w: 160, h: 24 },
      { x: 1200, y: 330, w: 180, h: 24 },
      { x: 1600, y: 280, w: 160, h: 24 },
      { x: 2000, y: 340, w: 200, h: 24 },
      { x: 2500, y: 300, w: 180, h: 24 },
      { x: 2950, y: 340, w: 180, h: 24 },
      { x: 3450, y: 300, w: 200, h: 24 },
      { x: 3900, y: 350, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'shieldbearer', x: 560 },
      { type: 'archer', x: 950 },
      { type: 'wolf', x: 1200 },
      { type: 'wolf', x: 1260 },
      { type: 'brute', x: 1500 },
      { type: 'archer', x: 1850 },
      { type: 'shieldbearer', x: 2150 },
      { type: 'swordsman', x: 2400 },
      { type: 'immortal', x: 2750 },
      { type: 'shade', x: 3000 },
      { type: 'archer', x: 3200 },
      { type: 'wolf', x: 3450 },
      { type: 'wolf', x: 3510 },
      { type: 'shade', x: 3680 },
      { type: 'brute', x: 3750 },
      { type: 'minotaur', x: 4180 },
    ],
  },
  {
    id: 4,
    name: 'The Wrath Behind',
    background: 'dusk',
    width: 4600,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 99999,
    mode: 'race',
    hazardSpeed: 178,
    hazardName: 'the Mountain’s Fall',
    platforms: [
      { x: 700, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 1080, y: GROUND_Y - 70, w: 36, h: 70 },
      { x: 1130, y: 320, w: 150, h: 20 },
      { x: 1500, y: GROUND_Y - 56, w: 36, h: 56 },
      { x: 1850, y: GROUND_Y - 72, w: 40, h: 72 },
      { x: 2250, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 2300, y: 330, w: 160, h: 20 },
      { x: 2700, y: GROUND_Y - 66, w: 40, h: 66 },
      { x: 3120, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 3520, y: GROUND_Y - 74, w: 42, h: 74 },
      { x: 3900, y: GROUND_Y - 60, w: 38, h: 60 },
      { x: 4200, y: GROUND_Y - 56, w: 36, h: 56 },
    ],
    spawns: [
      { type: 'wolf', x: 1300 },
      { type: 'wolf', x: 2400 },
      { type: 'wolf', x: 3400 },
    ],
  },
  {
    id: 5,
    name: 'The Gates of Olympus',
    background: 'morning',
    width: 4400,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1880, // recommended instead of 2100
    platforms: [
      { x: 520, y: 340, w: 180, h: 24 },
      { x: 900, y: 300, w: 160, h: 24 },
      { x: 1300, y: 340, w: 180, h: 24 },
      { x: 1800, y: 300, w: 180, h: 24 },
      { x: 2400, y: 330, w: 200, h: 24 },
      { x: 3000, y: 300, w: 180, h: 24 },
      { x: 3600, y: 340, w: 200, h: 24 },
    ],
    spawns: [
      { type: 'shieldbearer', x: 560 },
      { type: 'archer', x: 900 },
      { type: 'shade', x: 1200 },
      { type: 'immortal', x: 1550 },
      { type: 'cyclops', x: 2050 },
      { type: 'archer', x: 2600 },
      { type: 'shade', x: 2850 },
      { type: 'immortal', x: 3200 },
      { type: 'ares', x: 4050 },
    ],
  },
];
```

---

# 9. Implementation Handoff Notes

## Minimum New Files

Add these files:

```text
src/config/LevelScripts.ts
src/systems/StoryBeatSystem.ts
src/systems/ArenaLockSystem.ts
src/systems/HazardSystem.ts
src/systems/BossPhaseSystem.ts
src/systems/DecorSystem.ts
```

## Existing Files to Update

```text
src/config/Levels.ts
src/scenes/GameScene.ts
src/entities/enemies/Enemy.ts
src/entities/enemies/Boss behavior if split exists
src/ui/HUD.ts or HUDScene.ts
src/systems/SaveSystem.ts
```

## Required Behavior Changes

| # | Change | Status (as of this revision) |
|---|---|---|
| 1 | Add race win condition for Level 4: `player.x >= level.width - 70` (shipped uses `- 70`, not `- 150`; either works) | **Built** — `GameScene.simulate()` checks `isRace` and triggers `outcome = 'won'` at `centerX >= width - 70` |
| 2 | Do not require all enemies dead in race mode | **Built** — race branch wins on position; the kill-all branch is only taken in combat mode |
| 3 | Add betrayal conversion for Level 2 | **Built** — `GameScene.betray()` converts the Ally into an `Enemy('brasidas')` at `betrayalX` |
| 4 | Gate Level 2 checkpoint until Brasidas is defeated | **Built** — `GameScene` tracks `brasidasDefeated`; L2 checkpoint saves only when true |
| 5 | Move Level 5 checkpoint to `x = 1880` | **Built** — `Levels.ts:188` now `checkpointX: 1880` |
| 6 | Add boss health bars | **Built** — `HUD.setBoss()` shows top-center bar for `brasidas`, `minotaur`, `cyclops`, `ares` |
| 7 | Add arena locks for major scripted fights | **Pending** — `ArenaLockSystem` not implemented; no `CameraLockArena` runtime |
| 8 | Add clear visual warning before Shade, Immortal, Minotaur, Cyclops, and Ares | **Partial** — Immortal has a `gold_mask_standard` decor; Shade has `purple_fog_patch` decor (pending in §6); Minotaur has `bone_arch` (pending); Cyclops / Ares have no dedicated pre-fight warning yet |

**Reference implementations already present (kept here as patterns for items still pending):**

```ts
// Race win condition (GameScene.simulate)
if (this.isRace) {
  if (this.player.body.centerX >= this.level.width - 70) {
    this.outcome = 'won';
    this.showBanner('ESCAPED', "You outran the mountain's wrath.");
  }
}

// Betrayal conversion (GameScene.betray)
this.betrayed = true;
const brasidas = new Enemy('brasidas', bx, this.level.groundY);
brasidas.activated = true;
this.world.addChildAt(brasidas.view, /* on top of corpses */);
this.enemies.push(brasidas);

// L2 checkpoint gate (GameScene.simulate)
const l2BrasidasGate = this.level.id !== 2 || this.brasidasDefeated;
if (!this.checkpointSaved && l2BrasidasGate && this.player.body.centerX >= this.level.checkpointX) { /* save */ }
```

---

# 10. Music and Sound Direction

| Situation | Music/SFX Direction |
|---|---|
| Main Menu | Low war drum, distant wind |
| Level 1 | Morning drums, bronze hits, arrows, steam hiss |
| Level 2 | Dusk strings/drone, betrayal sting |
| Brasidas boss | Faster drum + low metallic pulse |
| Level 3 | Ash wind, distorted battlefield ambience |
| Minotaur | Heavy drum, horn/snort, charge rumble |
| Level 4 | No melody, only chase percussion + falling rock |
| Level 5 | Gold/war theme, choir-like pad if available |
| Ares | Final boss percussion, red phase intensity |
| Victory | Sparse dawn theme, no triumphant bloat |

Rules:

- Do not make music louder than attack/block feedback.
- Race level must prioritize jump/impact SFX readability.
- Boss telegraphs need distinct sound cues.

---

# 11. Difficulty Targets

| Level | Target First-Clear Time | Target Experienced Time | Expected Death Risk |
|---|---:|---:|---|
| 1. The Hot Gates | 3.5–5 min | 2.5–3.5 min | Low-medium |
| 2. Dusk March | 5–7 min | 3.5–5 min | Medium |
| 3. Field of Immortals | 6–8 min | 4.5–6 min | Medium-high |
| 4. The Wrath Behind | 1.5–2.5 min | 1–1.5 min | Medium-high, fast restart |
| 5. The Gates of Olympus | 7–10 min | 5–7 min | High |

Balance expectations:

- Level 1 should be completable by a new player after 1–2 attempts.
- Level 2 betrayal may kill the player once, but must feel fair afterward.
- Level 3 Minotaur should be harder than Brasidas but easier than Ares.
- Level 4 should be short enough that restarts do not feel punishing.
- Level 5 should be the highest difficulty, but avoid cheap offscreen hits.

---

# 12. Playtest Checklist for the Whole Game

## Readability

- Can player always see their character?
- Can player distinguish foreground decor from solid platforms?
- Are enemies visible before they attack?
- Are boss telegraphs visible in dust/fog?
- Are arrows visible against background?

## Combat Fairness

- Does the first enemy of each type give enough learning time?
- Does any enemy attack from offscreen?
- Do multiple enemy bodies overlap so much that hitboxes become unreadable?
- Are wolves frustrating or exciting?
- Does block work reliably?
- Does heavy attack justify its windup?

## Progression

- Level 1 teaches all basics.
- Level 2 teaches trust then betrayal.
- Level 3 escalates into myth.
- Level 4 breaks the rhythm with a chase.
- Level 5 tests everything.

## Checkpoints

- Level 1 checkpoint after first archer / before wolf pressure.
- Level 2 checkpoint after Brasidas defeat.
- Level 3 checkpoint before Immortal/Shade escalation.
- Level 4 no checkpoint.
- Level 5 checkpoint before Cyclops, not inside Cyclops.

## Performance

- Particle loops should be capped.
- Race dust wall should not create unbounded sprites.
- Boss effects should clean up after death.
- Story triggers should be one-shot.
- Arena gates should unlock reliably.

---

# 13. Final Build Order (with staleness pass)

This list is now annotated against the current repo. "Built" means the behavior already exists in `src/`. "Pending" means it has not been started.

| # | Task | Status |
|---|---|---|
| 1 | Update `Levels.ts` with Level 5 checkpoint fix (`x = 1880`) | **Built** |
| 2 | Add `LevelScripts.ts` with story, decor, pickups, arenas | **Pending** (interface is defined in §2; no populated example until §13.5 below is filled in) |
| 3 | Implement `StoryBeatSystem` with text overlay and one-shot triggers | **Partial** — `StoryScene.ts` handles the pre-level story card, but in-level beat-by-beat text (e.g. Brasidas speaking during the betrayal) is not wired |
| 4 | Implement `ArenaLockSystem` with left/right invisible gates | **Pending** — no `ArenaLockSystem` exists; the `CameraLockArena` interface in §2 is the contract |
| 5 | Implement Level 2 Brasidas betrayal | **Built** — `GameScene.betray()` |
| 6 | Implement Level 4 race hazard and race win condition | **Built** — `GameScene` hazard wall + `width - 70` win |
| 7 | Implement boss health bars and phase hooks | **Built (bars)** / **Pending (HP-gated phases)** — bars are wired; the three-phase specs for Ares/Cyclops/Minotaur are not yet implemented |
| 8 | Implement Minotaur charge/pillar stun | **Partial** — `Enemy.ts` `special: 'charge'` runs; the destructible-pillar stun is not implemented |
| 9 | Implement Cyclops pound/shockwave | **Partial** — `Enemy.ts` `special: 'pound'` runs; the HP-gated shockwave at 70% is not implemented |
| 10 | Implement Ares phases and shade summon cap | **Pending** — no HP gates, no shade summon |
| 11 | Add decor placements per level | **Pending** — see §6 Asset Availability Map; many decor IDs are `procedural` or `pending` |
| 12 | Run full playtest pass level by level | **Ready to start** — §15 acceptance tests below are the bar |
| 13 | Tune enemy activation ranges and checkpoint behavior | **Built (activation)** / **Built (L2 + L5 checkpoints)** — see §9.6 items 4 and 5 |
| 14 | Final polish: camera shake, particles, music cues, victory scene | **Partial** — camera shake + particles + victory scene exist; music cues are not yet wired per-arena (see §10) |

## 13.5 Next Concrete Step — Populated `LevelScripts.ts` (Level 1)

To stop the §2 interface being aspirational, here is the L1 entry in the actual config shape. Other levels should mirror this layout when their prose is transcribed.

```ts
import type { LevelScript } from './LevelScripts';

export const LEVEL_1_SCRIPT: LevelScript = {
  levelId: 1,
  levelPurpose: 'Teach movement, jump, light/heavy attack, block, archer pressure, and wolf/shieldbearer basics.',
  targetClearTimeSeconds: 240, // 4 min first-clear target

  decor: [
    { id: 'l1_steam_a', asset: 'hot_spring_steam', x: 260, y: 430, layer: 'mid', loop: true },
    { id: 'l1_steam_b', asset: 'hot_spring_steam', x: 360, y: 430, layer: 'mid', loop: true },
    { id: 'l1_wolf_den', asset: 'wolf_den_dark', x: 1480, y: 415, layer: 'world' },
    { id: 'l1_persian_banner', asset: 'persian_banner_gold', x: 2040, y: 260, layer: 'mid' },
    { id: 'l1_spartan_banner', asset: 'spartan_banner_red', x: 780, y: 260, layer: 'mid' },
    { id: 'l1_wall_chunk', asset: 'phocian_wall_chunk', x: 3000, y: 380, layer: 'world' },
  ],

  pickups: [
    { id: 'l1_first_blood_health', type: 'health', x: 700, y: 410, amount: 20, condition: 'ifLowHealth' },
    { id: 'l1_brute_health',       type: 'health', x: 2460, y: 410, amount: 25, condition: 'afterArenaClear' },
  ],

  story: [
    {
      id: 'l1_intro',
      triggerX: 0,
      once: true,
      speaker: 'Narrator',
      text: 'Dawn breaks over the Hot Gates. Hold the pass. Leave no scout alive.',
    },
    {
      id: 'l1_wolf_warning',
      triggerX: 1500,
      once: true,
      speaker: 'Narrator',
      text: 'The pass breathes steam. Something faster than men hunts through it.',
    },
    {
      id: 'l1_outro',
      triggerX: 3120,
      once: true,
      speaker: 'Narrator',
      text: 'The Hot Gates hold. But smoke rises from the mountain path.',
      pauseSeconds: 1.5,
    },
  ],

  arenas: [
    {
      id: 'l1_archer_lesson',
      enterX: 1110,
      leftX: 1080,
      rightX: 1460,
      exitCondition: { kind: 'enemyDefeated', enemyType: 'archer', x: 1300 },
    },
    {
      id: 'l1_brute_pressure',
      enterX: 2260,
      leftX: 2260,
      rightX: 2720,
      exitCondition: { kind: 'enemyDefeated', enemyType: 'brute' },
    },
  ],

  music: {
    intro: 'level1_intro',
    loop: 'level1_loop',
    victory: 'level_clear',
  },
};
```

Levels 2–5 should follow the same shape. When the full `LEVEL_SCRIPTS` array is written, the L1 entry above is the reference pattern.

---

---

# 14. Final Notes for Any Builder

This game should not become larger than its core promise. The player is not here to manage inventory, grind XP, craft items, or read pages of lore. The game is a clean sequence of violent, readable 2D encounters.

The most important build decisions are:

- Keep combat readable.
- Keep levels short.
- Keep each level’s purpose obvious.
- Keep scripted moments config-driven.
- Do not add mechanics that require UI explanation unless the level itself teaches them.
- Do not let art hide gameplay.
- Do not let story slow down replay.

The final game should feel like a five-level mythic war gauntlet:

```text
Hold the pass.
Lose the ally.
Cross the cursed field.
Outrun the mountain.
Kill the god of war.
```

---

# 15. Acceptance Tests

These are the testable pass/fail criteria for the script. Each item is a single observation a tester (or an automated harness) can record. They are grouped by the thing they protect.

## 15.1 Checkpoint Gating

| ID | Test | Pass criterion |
|---|---|---|
| AC-CKPT-L2-01 | Reach `x = 1900` on Level 2 **without** triggering Brasidas's betrayal | No checkpoint is saved; `localStorage[angry_spartan_checkpoint]` is unchanged |
| AC-CKPT-L2-02 | Trigger betrayal, defeat Brasidas, then reach `x = 1900` | Checkpoint saves exactly once; `x = 1900`; health and score captured |
| AC-CKPT-L5-01 | Die in Cyclops arena on Level 5 | Reload triggers respawn at the checkpoint (`x = 1880`), **outside** Cyclops's combat range (`combatRangeW = 140`) |
| AC-CKPT-L5-02 | Reach `x = 2400` on Level 5 | `localStorage[angry_spartan_checkpoint].x === 1880` (the in-arena X is not saved; the gate `x = 1880` is) |
| AC-CKPT-RACE-01 | Die at `x = 3000` on Level 4 | Reload starts at the level start (`x = 80`), not at `x = 3000` (race has no mid-checkpoint by design: `checkpointX: 99999`) |

## 15.2 Race Win Condition

| ID | Test | Pass criterion |
|---|---|---|
| AC-RACE-WIN-01 | Player reaches `x >= level.width - 70` on Level 4 | `outcome = 'won'` triggers within 1 frame; banner `ESCAPED` shown; advance() routes to Level 5 |
| AC-RACE-LIVES-01 | Wolves at `x = 2400` and `x = 3400` are skipped entirely on a winning run | Level 4 completes; wolves are not required to die |
| AC-RACE-HAZARD-01 | Player idles at `x = 0` after grace period | Hazard reaches player within `(700 / 178) ≈ 3.93 s`; player dies |
| AC-RACE-GRACE-01 | First 2.2 s of Level 4 (current grace period) | Hazard does not move regardless of player position |

## 15.3 Arena Lock Release

| ID | Test | Pass criterion |
|---|---|---|
| AC-ARENA-L1-01 | Enter `l1_archer_lesson` (`x = 1110`); defeat archer at `x = 1300` | `ArenaLockSystem` removes left/right gates; camera resumes free follow |
| AC-ARENA-L2-01 | Cross `betrayalX = 1750` | `GameScene.betray()` runs; arena locks until `brasidasDefeated === true` |
| AC-ARENA-L3-01 | Enter `l3_minotaur_boss` | Camera locks between `leftX = 3960` and `rightX = 4380`; player cannot walk back into the gauntlet |
| AC-ARENA-L3-02 | Defeat Minotaur | Gates release on the **next frame** after `enemyDefeated:minotaur` is satisfied |

## 15.4 Boss Phase Transitions

| ID | Test | Pass criterion |
|---|---|---|
| AC-BOSS-MINO-01 | Hit Minotaur with a pillar during charge | Stun lasts `1.2 s` exactly; pose reads `recover`; charge is cancelled |
| AC-BOSS-CYC-01 | Cyclops HP crosses 70% | Shockwave begins travelling along ground; distinct from the pre-70% pound |
| AC-BOSS-ARES-01 | Ares HP crosses 70% | At most one Shade is on the field at any time; killing the Shade satisfies a brief `cooldown` before the next summon |
| AC-BOSS-ARES-02 | Ares HP crosses 35% | Phase 3 behavior (faster charge + melee combo) is observable; no further Shade summons after final 20% |
| AC-BOSS-BAR-01 | Any of `brasidas`, `minotaur`, `cyclops`, `ares` is alive and activated | HUD top-center bar is visible with correct name + ratio |

## 15.5 Decor and Asset Coverage

| ID | Test | Pass criterion |
|---|---|---|
| AC-DECOR-01 | Open Level 1 in DevTools | Every `DecorPlacement` in §13.5 resolves to either a real file from §6's Asset Availability Map or an explicit `procedural` fallback — zero `pending` references on a shipped level |
| AC-DECOR-02 | Reach Minotaur arena entrance (`x = 3980`) | `bone_arch` is visible (procedural or asset) — if `pending`, this is a blocking bug |
| AC-DECOR-03 | Walk through `purple_fog_patch` on L3 | Fog alpha is ≥ 0.4 and does not cover the player's silhouette |

## 15.6 Persistence

| ID | Test | Pass criterion |
|---|---|---|
| AC-SAVE-01 | Reach checkpoint; close tab; reload | `localStorage[angry_spartan_checkpoint]` round-trips with `level`, `x`, `health`, `score` intact |
| AC-SAVE-02 | Beat Level 5 | `localStorage[angry_spartan_highscore]` is updated iff the new score is greater than the previous high score |
| AC-SAVE-03 | Trigger `Esc → Quit to Menu` mid-level | No checkpoint is created from a `Quit`; the last saved checkpoint remains valid |

## 15.7 Rendering Pipeline

| ID | Test | Pass criterion |
|---|---|---|
| AC-RENDER-01 | Load the game in Chrome stable | `app.renderer.type === 'webgpu'` |
| AC-RENDER-02 | Disable WebGPU in `chrome://flags` and reload | `app.renderer.type === 'webgl'`; game still playable end-to-end |
| AC-RENDER-03 | Force `preference: 'webgl'` in `main.ts` | Game still playable; both paths produce identical level output |

---

# 16. Revision History

| Version | Date | Notes |
|---|---|---|
| 1.0 | original | Initial script |
| 1.1 | this revision | Tightened WebGPU wording (§1); replaced free-form `exitCondition` strings with a tagged union (§2); added Player and Combat Spec (§1); added Asset Availability Map (§6); added Acceptance Tests (§15); populated §13.5 with a real Level 1 `LevelScript` example; applied code fixes for L2 checkpoint gating and L5 checkpoint position; fixed `dares` → `ares`; marked §9 and §13 with built / pending status |
