# Player and human enemies are hard to tell apart in a melee

**Screenshot:** `player_and_enemies_look_alike.png` (player vs. swordsman)
(see also gallery `07-archer-arrow.png` — a crowded fight)
**Severity:** Low–Medium (readability / game feel; subjective)
**Where:** Combat against the human roster — swordsman and shieldbearer especially.

## What you see
The player Spartan and the swordsman/shieldbearer enemies share the same
silhouette and palette: **gold/bronze armor, red kilt, round shield, short
sword.** When several are clustered and swinging (e.g. gallery `07`), it takes a
moment to find "which one is me." The only reliable differentiators are the
player's red cape/crest and the enemies' slightly greener skin — both easy to
lose in a busy frame.

## Why it happens
Both sides are drawn from similar sprite definitions with the same armour/kilt
colours:
- player: `src/entities/SpriteCharacter.ts:21-25`
- swordsman / shieldbearer: `SPRITE_DEFS` in the same file, plus the gold/red
  rig presets in `src/entities/enemies/Enemy.ts:36-41`.
There's no strong, constant friend/foe cue (outline, team tint, ground marker).

## Suggested fix
Add a persistent player tell that survives a chaotic frame, e.g.:
- a subtle player-only outline or under-foot glow/marker,
- shift the enemy palette further from the player's (cooler/darker armour), or
- a small "you" chevron above the player.

This is the lowest-confidence item in this folder — it's a readability judgement,
not a defect. Flagging because it showed up repeatedly while playtesting fights.
