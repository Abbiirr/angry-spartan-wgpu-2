# "Morning" levels render as a moonlit night, indistinguishable from "dusk"

**Screenshot:** `morning_level_looks_like_night.png` (Level 1 — "The Hot Gates")
(compare gallery `05`=L1 morning, `11`=L3 morning, `16`=L5 morning vs `09`=L2 dusk)
**Severity:** Low–Medium (art/mood; affects setting & level identity)
**Where:** Levels 1, 3, 5 are configured `background: 'morning'`; levels 2, 4 are
`'dusk'`. On screen they all look like the same purple twilight with a moon.

## What you see
Level 1 is "The Hot Gates" — a dawn last-stand — but it renders as a **dark
purple night sky with a large moon**. Levels 3 and 5 (also "morning") look the
same. Put next to the actual "dusk" Level 2, there is almost no perceptible
difference: a player can't tell morning levels from dusk levels, and none of them
read as morning/daytime.

## Root cause
The intended morning sky color never shows because an **opaque** parallax layer
is drawn on top of it:

- `src/ui/LevelBackground.ts:25` — `skyColor = morning ? 0x8fb4d8 : 0x3a2b4d;`
  A light-blue sky is filled first (`:27`)…
- `src/ui/LevelBackground.ts:29-36` — …but then the `pbg` parallax layer (the
  ansimuz twilight art, which contains its own purple sky **and the moon**) is
  drawn as a full-screen `TilingSprite` over it, hiding `skyColor` completely.
- The only "morning" treatment that survives is a faint cool tint
  (`tint = 0xb9cdf0`, `:24`) on that same night art — not enough to change the
  mood. So "morning" = the dusk art with a slightly bluer cast.

## Suggested fix
Make the mood actually swap for morning levels — e.g. use a daytime/dawn `pbg`
art variant (or hide the night `pbg` and reveal the `skyColor` gradient), warm
the tint toward dawn, and drop/recolor the moon. At minimum, push the morning
tint far enough that morning and dusk are clearly distinct.

## Secondary observation (low confidence — probably intended art)
There is an angular notch/"bite" out of the moon in every parallax frame. It
tracks the moon exactly as the camera scrolls, so it's part of the `pbg` texture
(a cloud crossing the moon) rather than a rendering glitch. Noting it only
because it reads as a clipped sprite at first glance.
