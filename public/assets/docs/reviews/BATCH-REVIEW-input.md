# Review — Batch of 5 Asset Packs (A01, A05×2, A11, B01)

I extracted all 5, ran the QA gate on every shipped sheet, animated the key ones, and watched them. **Headline: 4 of the 5 are strong and largely ship-ready; the 5th is a stray duplicate to delete.** The three P0/P1 problems I'd flagged earlier — under-detailed player, blob wolf, chibi bosses — are all materially fixed here.

---

## Pack-by-pack

### ✅ A01 — Lykos (player) — **big upgrade, ship the full sheet (needs grid slicer)**
Two sheets shipped:
- `spartan.png` (2037×134, 21 frames) — the **legacy drop-in**, updated art, zero code.
- `spartan_full.png` (3589×268) — I initially misread this as a 2× upscale; it's **not**. It's a **74-frame grid (37 cols × 2 rows) at the correct 97×134 cell** — the full state expansion (idle/walk/run/jump/attacks/block/hurt/death/victory). Metadata is correct.

**QA: PASS** (0% AA, 0 walk specks, stable baseline). **Animated walk: clean and readable.**

The art is the win: the old player was the *least*-detailed sprite (20 colors, flat). This Lykos has a tall red crest, a round shield with a **wolf emblem** (on-theme), a real spear, cape, and proper bronze armor with 4–5 step ramps and rim light. It now looks like the hero. **Fixes the "player under-detailed" P0 critique.**

**What's needed:**
- The full 74-frame sheet **requires the grid slicer + a `cols=37` `SPRITE_DEFS` update** (Path B). The legacy strip drops in today if you want the art win without the code change yet.
- Verify the extended state frames (run/hurt/death/victory) animate cleanly once wired — I only watched the walk; the others need an eyeball at integration.

### ✅ A05 — Taygetos Wolf — **the blob is fixed; ship the strip18 version**
This pack correctly ships **two buildable variants** (honoring my 4096px correction):
- `wolf.png` (3960×140, **18-frame strip**, ≤4096) — **drop-in, zero code.** ← ship this.
- `wolf_full_grid.png` (1100×840, 26-frame grid) — full state plan, needs grid slicer.
- It also includes a `source/..._over_4096_do_not_ship.png` clearly marked. Good discipline.

**QA: both PASS** (0% AA, 0 run specks, stable baseline). **Animated run: reads unmistakably as a wolf** — defined snout, triangular ears, clear tail, arched back, four distinct legs, predatory stance, fur tufting. **The `reads-as-wolf-at-1×` gate passes.** This is a night-and-day fix of the worst v11 asset.

**Minor polish (not blocking):**
- Legs are slightly **stick-thin** and the gallop could use more vertical arc / overlap — the run is correct but a touch mechanical. P2 refinement.
- Otherwise ship-ready.

### ❌ A05 (the `__1_` duplicate) — **DELETE, do not use**
The second wolf zip ships `wolf.png` at **5720×140** — the exact over-4096px strip that **fails the WebGL texture limit** and that the corrected spec said not to ship. **QA: FAIL on every axis** (0.12% AA, 12 specks, 38px baseline drift). This is the rejected version. Discard this whole zip; the other A05 pack supersedes it.

### ✅ A11 — Minotaur (boss) — **de-chibi'd, genuinely menacing**
`minotaur.png` (2640×2400, **6×6 grid = 36 frames** at **440×400** — matches the v11 cell I corrected to). Unused trailing cells marked in metadata; slicer patch included.

**QA: PASS** (0% AA, 0 specks, stable baseline). **Animated: distinct poses across idle/walk/attack/special.**

The art fix is real: the v11 minotaur was a cute big-headed mascot. This one has **proper proportions** — muscular torso, real neck, broad shoulders, big curved horns, a massive club, bronze plating, battle stance. **Fixes the "bosses are chibi" P0 critique** for the minotaur.

**What's needed:**
- **Verify the special-move phase mapping** in-engine: the grid has telegraph/charge/recover frames per metadata, but confirm each phase reads as its gameplay beat (telegraph = clear wind-up, recover = exposed). From the frame strip they look present and distinct, but this needs the eyeball at integration.
- Needs the **grid slicer + new `SPRITE_DEFS` boss entry** (none exists yet) — same Path B work for all bosses.

### ✅ B01 — Dawn Parallax — **fully fixes the morning-looks-like-night bug**
Five layers, each **2048×512**, matching the spec exactly. **QA: seamless tiling verified** (left-right edge diff = 0.0), correct dims, layers separated.

**Flattened gameplay preview is great:** bright blue-pink dawn sky, pale gold low sun, layered bronze/steel mountains, pine treeline, foreground with a red Spartan banner + broken shields/spears. **Combat lane at the bottom is clean and readable.** This is exactly the morning-bug fix.

**One minor art note (not blocking):**
- The main-mountain layer has **baked diagonal ridge highlights** that read as harsh straight streaks — the mountains look a bit geometric/origami-folded up close. Softening those ridgelines (more irregular, less ruler-straight) would make them read as rock rather than facets. P2 polish.
- Wire as a new `dawn/` parallax set for Levels 1/3/5. **Also still worth checking the `LevelBackground.ts` morning tint** — per the correction, the bug was partly code; with this brighter art the tint may need re-neutralizing so it doesn't re-darken these layers.

---

## QA summary table

| pack | sheet | dims | QA | animated verdict |
|---|---|---|---|---|
| A01 | spartan (legacy) | 2037×134 | ✅ PASS | clean walk |
| A01 | spartan_full | 3589×268 (74-frame grid) | ✅ PASS | clean walk; needs grid slicer |
| A05 | wolf (strip18) | 3960×140 | ✅ PASS | **reads as wolf** ✓ |
| A05 | wolf_full_grid | 1100×840 | ✅ PASS | full states; needs grid slicer |
| A05 `__1_` | wolf | 5720×140 | ❌ **FAIL** | over-4096, **delete** |
| A11 | minotaur | 2640×2400 (36-frame grid) | ✅ PASS | **de-chibi'd** ✓; verify phases |
| B01 | dawn ×5 layers | 2048×512 each | ✅ PASS | **fixes morning bug** ✓ |

---

## What needs updating / fixing
1. **Delete the `A05_..._(1)` duplicate** (5720px wolf) — it's the broken over-limit version.
2. **A05 wolf legs** — slightly stick-thin, gallop arc could improve. P2.
3. **B01 mountain ridgelines** — soften the straight diagonal highlight streaks. P2.
4. **B01 + code** — re-check the morning tint in `LevelBackground.ts` so it doesn't re-darken the new bright art.

## What remains (integration + verification)
1. **Grid slicer + `SPRITE_DEFS`** — A01 full sheet (cols=37), A05 grid (cols=5), A11 minotaur (cols=6) all need the one-line Path-B slicer and their defs. The legacy A01 strip and A05 strip18 drop in **today** with zero code.
2. **Boss `SPRITE_DEFS` entries** — none exist yet; the minotaur needs one created (texKey, 440×400, cols=6, anim index arrays mapping telegraph/charge/recover).
3. **Eyeball the extended states in-engine** — A01 run/hurt/death/victory and the minotaur special phases passed mechanical QA but need a human watch once playing (the gate can't judge pose intent).

## What's still missing from the broader plan (unchanged)
These 5 packs cover: player ✓, wolf ✓, minotaur ✓, dawn parallax ✓. Still outstanding from the 35-spec set: **A02–A04, A06–A10** (the other enemies' redraws/states), **A12–A13** (cyclops + Ares de-chibi), **B02–B12** (other parallax, tiles, props, race wall), **all of C** (projectiles/VFX/items), **all of D** (HUD/UI/menus). Roughly **4 of 35 packs delivered** — but they're the highest-priority P0/P1 ones, and they landed well.

---

## Bottom line
This batch is a clear success. The three things that made the game "look unreal" — flat player, blob wolf, mascot bosses — are concretely fixed in A01/A05/A11, and B01 fixes the morning bug. Every shipped sheet except the stray duplicate passes QA. The remaining work is (a) trivial cleanup (delete the dupe, two P2 art polishes) and (b) engine integration (grid slicer + defs), then continue down the spec list for the rest of the roster.
