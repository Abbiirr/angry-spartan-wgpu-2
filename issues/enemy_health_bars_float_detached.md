# Enemy health bars (and ally name labels) float detached, high above the characters

**Screenshot:** `enemy_health_bars_float_detached.png`
(see also gallery `07-archer-arrow.png`, `10-betrayal.png`, `13-minotaur-boss.png`)
**Severity:** Medium–High (very noticeable during every fight)
**Where:** All combat — any activated enemy.

## What you see
When enemies are engaged, their green HP bars appear **way above their heads**,
floating in open sky with a large empty gap between the bar and the sprite. In
the screenshot, three HP bars hover in the air at the top of the screen while the
soldiers they belong to stand on the ground far below — the bars read as
disconnected UI litter rather than "this enemy's health."

The friendly ally's **name label ("Brasidas")** has the same problem — it floats
well above the ally's head (gallery `09-level2-dusk-ally.png`).

## Root cause
The bar is offset by the full **`visualHeight`** of the rig, which is larger than
the sprite's actually-visible pixel height:

- `src/entities/enemies/Enemy.ts:151` — `const barY = -this.visualHeight - 14;`
  The bar is anchored at the view origin (the feet) and pushed up by
  `visualHeight + 14`.
- `visualHeight` comes from `SPRITE_DEFS[type].visualHeight`
  (`src/entities/enemies/Enemy.ts:132`), e.g. **110** for a swordsman whose
  collision body is only ~84 tall (`src/entities/SpriteCharacter.ts:35-39`).
- Sprite frames include transparent padding above the character, so the *drawn*
  head sits well below `-visualHeight`. The bar ends up floating ~40–80 px above
  the visible head, which at this zoom looks like it's hanging in the sky.

The bar fill is redrawn at the same `barY` (`Enemy.ts:446`), so the whole bar
group is lifted, not just mispositioned by a constant.

## Suggested fix
Tie `barY` to the **rendered head height**, not the full rig `visualHeight`:
- use the enemy's collision-body height (`s.height`) plus a small constant, or
- measure the rig's visible bounds and place the bar a few px above that.
Apply the same correction to the ally name-label offset in `src/entities/Ally.ts`.
