# Angry Spartan — Complete Asset Production Handoff

**Audience:** whoever produces the remaining art (human pixel artist, or AI-assisted pipeline + Aseprite cleanup).
**Status of this doc:** ground-truth, cross-checked against the live engine source (`src/entities/SpriteCharacter.ts`, `src/core/Assets.ts`, `src/config/EnemyData.ts`, `Levels.ts`, `theme.ts`) and the five game-design docs. It supersedes the older `game_design/07-asset-requests.md` where they conflict (that doc proposed a 2× grid format that the current engine does **not** read — see §2).

This is split across companion files:
- **`00-MASTER-SPEC.md`** (this file) — engine contract, art direction, animation QA gates.
- **`01-CHARACTERS-AND-ENEMIES.md`** — per-character sheets with exact frame counts/indices.
- **`02-BOSSES.md`** — the three giant grid-sheet bosses.
- **`03-ENVIRONMENTS-BACKGROUNDS.md`** — parallax sets, tiles, props per act.
- **`04-PROJECTILES-VFX-UI.md`** — arrows, orbs, weapons, HUD, particles.
- **`05-PRODUCTION-CHECKLIST.md`** — the build order + the QA script every sheet must pass.

---

## 1. The non-negotiable lesson from this review thread

Before any new art: **the entire pain of the last several iterations was animation, not color.** Read this or repeat it.

1. **Frames must be registered.** A walk is *one body* whose legs alternate, drawn over a ghost of the previous frame (onion-skinning). Frames generated independently (per-frame AI) drift — the weapon teleports, the shield resizes, **legs shatter into disconnected fragments**. That shattering is the "melted/twisted legs" defect. It is invisible in a static preview and glaring in motion.
2. **There is a hard QA gate for it** (§5 here, full script in `05-PRODUCTION-CHECKLIST.md`): the sheet must be hard-edged, every configured walk/run scope must have **0 stray specks**, and the visible baseline must stay consistent. **Do not gate on IoU**; the good walk can have lower IoU because it actually strides, while broken frames can score higher because they barely move.
3. **Never build a new version on a broken base.** Multiple rounds re-detailed broken walk frames and shipped them looking nicer but still shattered. If a walk fails the QA gate, fix the *geometry* first, then detail.
4. **Hard-edged pixel art only.** 0% anti-aliased (semi-transparent) edge pixels. Interpolated/scaled tweens reintroduce soft alpha — don't ship them.

---

## 2. Engine contract — what the code ACTUALLY reads today

`SpriteCharacter.ts` (the live slicer) reads frames like this:

```ts
new Texture({ source: base.source, frame: new Rectangle(i * def.fw, 0, def.fw, def.fh) })
//                                                              ^ y is HARDCODED to 0
```

**Implications, today, with zero code changes:**
- **Single horizontal strip only.** Row 0. The slicer cannot descend into a second row. Multi-row grid sheets do **not** work until someone adds the one-line grid generalization (below).
- **Frame size is per-character** (`fw × fh`), fixed in `SPRITE_DEFS`. New art for an existing character **must match its exact cell size** or every frame mis-slices.
- **Anchor is `(0.5, 1)`** — horizontally centered, **feet on the bottom edge** of the cell. The cell bottom aligns to the ground line. Keep the foot baseline identical across all frames (no vertical bob baked in — bob lives in engine code if wanted).
- **`visualHeight`** scales the sprite at render (`visualScale = visualHeight / fh`). Listed per character.
- **Tint** (`baseTint`) is multiplicative; several enemies are currently the *same* `spartan` sheet recolored (this is the "everyone looks alike" issue — §`01` fixes it with distinct sheets).

### Current exact cell sizes & frame indices (authoritative, from code)

| def | texKey | fw × fh | visualHeight | anims (frame indices) |
|---|---|---|---|---|
| **player** | spartan | 97 × 134 | 116 | idle `[0]` · walk `[1-5]` · jump `[7-10]` · light `[12-13]`* · heavy `[?]`* · block `[18,19]` |
| **swordsman** | swordsman | 97 × 134 | 110 | idle `[0]` · walk `[1-5]` · attack `[15,16]` |
| **shieldbearer** | shieldbearer | 97 × 134 | 112 | idle `[18]` (shield up) · walk `[1-5]` · block `[18,19]` · attack `[12,13]` |
| **shade** | shade | 97 × 134 | 116 | idle `[0]` · walk `[1-5]` · jump `[7-10]` · attack `[15,16]` |
| **ally** | ally | 97 × 134 | 116 | idle `[0]` · walk `[1-5]` · attack `[15,16]` |
| **brasidas** | brasidas | 97 × 134 | 124 (champion) | idle `[0]` · walk `[1-5]` · jump `[7-10]` · attack `[15,16]` |
| **archer** | archer | 97 × 134 | 112 | idle `[0]` · walk `[0,1,2]` · attack `[0,1,2,3,4]` |
| **brute** | brute | 160 × 139 | 128 | idle `[0]` · walk `[0-5]` · attack `[0-5]` |
| **immortal** | immortal | 190 × 136 | 150 | idle `[0]` · walk `[0-3]` · attack `[0-3]` |

\* Player light/heavy indices: the strip has 21 frames; attack poses live in the 11-20 range. Confirm against `src/entities/SpriteCharacter.ts` `player` block before finalizing — these are the slots new art must fill.

**Two production paths — pick per asset:**

- **Path A (safe, zero code):** deliver **single-row strips** at the **exact existing cell size** above, frame order matching the indices above. Drop-in. *Use this for the player and all current humanoids.*
- **Path B (needs a 1-line engine change):** for **bosses** and any **>~25-frame** set, deliver **grid sheets** (`cols × rows`, index left→right/top→bottom from 0), and add to the slicer:
  ```ts
  const cols = def.cols ?? Math.floor(base.source.width / def.fw);
  frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
  ```
  **Sheet width must stay ≤ 4096 px (WebGL texture limit).** A 30-frame boss as a single strip would exceed this — that is *why* bosses use grids.

> **Recommendation:** keep the player + humanoids on **Path A** (don't change a working contract for the hero). Use **Path B** only for the three bosses and the wolf if its frame count is high. This is the opposite of what the old `07-asset-requests.md` proposed (it wanted everything at 2× grids); that proposal predates the engine reality and the animation-quality work and should not be followed wholesale.

### On the "2× authoring" question
The old doc says author at 2× because of the `home_screen_is_pixelated` issue. That issue is a **renderer** fix (render at device resolution), not an asset format. **Do not upscale existing-character cell sizes** — `spartan` art must stay 97×134 or it mis-slices. If/when the renderer is fixed and the team chooses to move the whole roster to larger cells, that is a coordinated migration (new cell sizes in `SPRITE_DEFS` + re-cut every sheet), not something to do per-asset. For now: **author crisp at the native cell size.**

---

## 3. Art direction — the target look

**Theme:** bronze-age Sparta vs. Persia, escalating into myth (Minotaur → Cyclops → Ares). Reference craft target: *Blasphemous*-tier — detailed, dramatically lit, hard-edged pixel art that reads in silhouette. Realistic expectation: "reads as the same family as Blasphemous," not "indistinguishable from it" (that took a studio years).

**Canonical palette (use these exact hexes — they match `src/ui/theme.ts`, so art and UI cohere):**

| role | hex |
|---|---|
| gold | `#c9a227` |
| bright gold | `#f0d878` |
| red | `#b3202a` |
| bright red | `#e23b46` |
| bronze | `#8a6d3b` |
| bone (off-white) | `#e8e0cf` |
| steel | `#9aa3ad` |
| dark/outline | `#0a0a0c` |
| HP green | `#4caf50` |
| HP red | `#d03b2c` |
| stamina blue | `#3fa7d6` |
| rage orange | `#ff7a18` |

**The five craft rules** (these are what separate the current flat sprites from the target — apply to every sprite):

1. **Value ramps, not flat fills.** Each material gets a **4–5 step ramp** (shadow2 → shadow1 → base → light1 → light2). Build them once in Aseprite as a saved palette; reuse across the whole roster for cohesion.
2. **One committed light source.** Pick **upper-left** (default) consistently across *every* sprite — mixed lighting is the #1 amateur tell. (For boss arenas you may justify a dramatic under-light; if so, every boss obeys it.)
3. **Hue-shift the ramps.** Shadows shift cooler + desaturate; highlights shift warmer + saturate. Torchlit myth mood = blue-violet shadows, orange-gold highlights.
4. **Selective outline + rim light.** Break the dark outline where light grazes an edge; add a 1px warm rim on the lit side. This is what makes a sprite pop off the dark backgrounds — essential here.
5. **Silhouette first.** Every character must be identifiable as a black shape. This is also the QA gate (§5) — readable silhouette = clean connected blobs.

**Distinct-silhouette mandate (fixes `player_and_enemies_look_alike`):** the player and the Persian enemies currently share one tinted sheet. Each must become a **distinct design**, not a recolor — different headgear, weapon, stance, build (see `01-CHARACTERS-AND-ENEMIES.md` for each one's costume brief).

---

## 4. Sprite authoring rules (every sheet)

- **PNG, 32-bit RGBA**, fully transparent background. **No baked drop-shadow.**
- **One character per sheet.** Equal-size cells.
- **Feet on the cell's bottom edge, character horizontally centered.** Identical foot baseline every frame.
- **0% anti-aliasing** — hard edges, no semi-transparent fringe. (Exception: a deliberately translucent character like the **Shade** uses a *flat* global alpha, e.g. ~60%, applied uniformly — not per-pixel soft gradients. Gradient alpha fails the AA gate and looks like a smudge in-engine.)
- **Color budget:** keep each sheet to a tight palette (the roster shares the master ramps). The clean reference humanoid sits around 80–95 opaque colors per frame — plenty for detail without becoming noisy.
- **Headroom:** a few px above the tallest pose is fine; keep dead space below the feet at ~0.

### Canonical frame order (so indices line up)
For **new** sheets where you control the order, lay frames in this order and tell us the per-anim counts; we set `SPRITE_DEFS` indices to match:
```
idle, walk, run, jump, fall, light, heavy, attack(generic), block, hurt, dead,
   [bosses add:] special_telegraph, special_act, special_recover
```
For **replacements of existing sheets** (player, current enemies), you must instead **match the existing index slots** in the table in §2 — those indices are already wired into `SPRITE_DEFS`. Don't reorder; fill the exact slots.

---

## 5. The animation QA gate (run on EVERY sheet before delivery)

A sheet is **not done** until it passes. The runnable script is in `05-PRODUCTION-CHECKLIST.md`; thresholds below are **calibrated against the proven-good vs proven-broken reference walks** (see that doc's calibration note — the short version: the real defect signal is *stray scatter*, not blob count, and **IoU is NOT a quality gate** because the broken walk scored higher on it).

| Gate | Rule | Why |
|---|---|---|
| **Hard-edge** | ≤ 0.2% semi-transparent (10<α<245) pixels | proves it's pixel art, not a soft scale |
| **Scatter/melt** | **0 stray specks** in the configured walk/run frames | the actual shatter/melt signal (good=0, broken=4); attack/blade frames can legitimately separate, so the production script scopes this gate to the animation under test |
| **Baseline** | feet-Y identical (±1px) across all frames | catches vertical bob/jitter |
| **Human eyeball** | watch the preview GIF: legs don't scissor unnaturally, weapon/shield don't jump | the one thing no metric catches — pose *validity* |

> IoU (frame overlap) is reported **for info only**, never pass/fail: a wide honest stride legitimately scores low, and a barely-moving broken walk scores high.

If scatter/melt fails, it's a **geometry** problem — re-pose the frame (onion-skin), do **not** filter it clean (filtering forces the metric green but the pose still reads broken in motion).

---

## 6. Build order (P0 → P2)

Full rationale in `05-PRODUCTION-CHECKLIST.md`. Summary:

- **P0 (gameplay-blocking distinctness + hero):** player redesign; distinct swordsman, shieldbearer, archer, wolf. These are on screen constantly and currently confuse the player.
- **P1 (depth & bosses):** shade, ally, Brasidas, brute, immortal; the three boss grid-sheets; the Dawn/Morning parallax set (fixes `morning_level_looks_like_night`).
- **P2 (polish):** per-act unique backdrops, environment props/tiles, projectile/orb/weapon art to replace code-drawn `Graphics`, HUD bar kit.

---

## 7. Deliverable format per asset

For each sheet, deliver:
1. The **PNG** at the exact spec'd cell size, single-row strip (Path A) or grid (Path B).
2. A **filled QA report** (the four gates above, pass/fail per frame).
3. The **per-anim frame counts** (e.g. "walk = 6 frames, indices 0-5 of the walk block") so `SPRITE_DEFS` can be updated.
4. A short **animated preview GIF** (the strip played at the intended fps on a dark background) so motion can be eyeballed.

Hand the PNG into `public/assets/img/`, register in `src/core/Assets.ts`, update the matching `SPRITE_DEFS` entry (cell size + anim indices). Bosses additionally need the Path-B slicer change and a new `SPRITE_DEFS` boss entry (none exist yet).
