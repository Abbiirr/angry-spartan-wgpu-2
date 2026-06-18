# Angry Spartan — Asset Pack Review

Repo: `Abbiirr/angry-spartan-wgpu-2` · PixiJS v8 + TypeScript · single-row strip slicer
Reviewed packs: `angry_spartan_humanoid_assets_pack.zip`, `angry_spartan_varied_persian_monster_assets_pack.zip`
Date: 2026-06-16

---

## TL;DR

**The art is a faithful re-pack of your own Spartan. The packaging is incompatible with the engine. Do not drop these into `public/assets/img/`.** Two independent problems block them: (1) the sheets are multi-row grids, your slicer reads one row; (2) the cell sizes are a different coordinate system (~2× linear) and not integer multiples of your frame size. Separately, the *style* request (Blasphemous-tier) is a from-scratch art-direction change, not a polish pass — covered in `02-art-improvement-plan.md`.

---

## 1. Engine contract (ground truth)

`src/entities/SpriteCharacter.ts` slices every frame from **row 0 only**:

```ts
new Texture({ source: base.source, frame: new Rectangle(i * def.fw, 0, def.fw, def.fh) })
//                                                              ^ y hardcoded to 0
```

It cannot descend into row 2+. Frame size and animation indices are fixed per character in `SPRITE_DEFS`:

| def | texKey | fw × fh | sample anims |
|---|---|---|---|
| player | spartan | 97 × 134 | walk `[1..5]`, jump `[7..10]`, block `[18,19]` |
| swordsman/shieldbearer/shade/ally/brasidas | spartan (tinted) | 97 × 134 | reuse player frames |
| archer | archer | 97 × 134 | walk `[0,1,2]`, attack `[0..4]` |
| brute | brute | 160 × 139 | walk/attack `[0..5]` |
| immortal | immortal | 190 × 136 | walk/attack `[0..3]` |

Assets currently in the repo confirm this is a **horizontal strip** contract:

| repo file | actual size | implied frames @ fw |
|---|---|---|
| spartan.png | 2037 × 134 | 21 (2037 ÷ 97, exact) |
| archer.png | 485 × 134 | 5 |
| brute.png | 960 × 139 | 6 |
| immortal.png | 760 × 136 | 4 |

## 2. What the packs ship instead

Internally the packs are *consistent* — every PNG's real dimensions match its manifest `cell × grid` exactly (verified all 9, zero mismatches). But the contract is wrong on three axes:

**(a) Multi-row grids vs. single-row strip.** Sheets are 6×6, 6×3, 5×4, etc. The pack's own manifest admits it: *"the current slicer reads a single horizontal strip and needs the planned grid-slicer generalization."* It was shipped knowing it doesn't fit.

**(b) Cell size mismatch (the deeper problem).**

| character | engine cell | pack cell | ratio |
|---|---|---|---|
| spartan | 97 × 134 | 192 × 272 | 1.98 × 2.03 |
| brute | 160 × 139 | 320 × 280 | 2.00 × 2.01 |
| immortal | 190 × 136 | 320 × 320 | 1.68 × 2.35 |

Not integer multiples, so you cannot fix this by doubling `fw`/`fh` — the grid won't line up. Fed to the current slicer, frame 0 reads a 97×134 box out of the *top-left corner* of a 192×272 cell (clipped quarter-sprite), and `i * fw` walks across cell boundaries into adjacent frames.

**(c) Frame indexing disagrees.** Even with a grid slicer, `player.walk = [1,2,3,4,5]` assumes the 21-frame strip order. The new `spartan_meta.json` defines a 36-frame 6×6 layout with different ordering — index `[15,16]` ("light attack") points at unrelated frames. Nothing animates correctly without rewriting every `anims` array.

## 3. Second pack (Persian monsters)

Same structural issues (grid sheets, oversized cells), **plus** brand-new bosses — minotaur, cyclops, ares — that have **no `SPRITE_DEFS` entry at all**. Even with a perfect grid slicer they would never be referenced. Adding them is net-new engine + config work, not a drop-in.

## 4. Art-quality nitpicks (as requested, pixel-level)

Credit where due — this *is* clean pixel art at source, not the "smooth raster" I first claimed. Frame 0 measures **10 opaque colors, 0.2% anti-aliased edge pixels**. Hard-edged, tight palette. The problem is craft, not format:

- **Flat fills, ~1 shade per material.** Kilt = one red, shield = one gold. No form modeling. This is the single biggest gap vs. Blasphemous (which runs 4–5 shades per material). See `02-art-improvement-plan.md`.
- **No committed light source.** Lit flatly from the front; nothing reads as round.
- **Uniform-ish dark edges, no rim light.** Sprite won't pop off a dark background — exactly the Blasphemous look you want.
- **Upscaled previews mislead.** The 192×272 pack cells are the *same* art interpolated up ~2×; softer edges, no new detail, ~4× texture memory (1152×1632 = 1.88M px vs 2037×134 = 0.27M px) for zero visual gain at your render height (`visualHeight` ≈ 116px).
- **Wasteful cell fill.** In the new spartan frame-0 cell, content occupies only 97×163 px inside a 192×272 box (~34% fill) — grid sized for the largest action frame, idle floats in dead space.
- **Blade is a flat 2px grey line, no edge highlight; shield rim has 1px banding.** Same in your current asset, so not a regression — but both are on the fix list.

## 5. Recommendation

**Reject both packs as drop-ins.** Two viable paths, in order of risk:

1. **Keep your strip contract, upgrade craft in place (recommended).** Re-shade your *existing* 97×134 strips with proper ramps. Zero engine changes, zero index rewrites, zero asset-soup risk. Detailed in `02-art-improvement-plan.md`.
2. **Generalize the slicer to grids.** Only if you commit to also: re-measuring `fw/fh/visualHeight` per sheet, rewriting all 9 `anims` arrays against each `*_meta.json`, and adding `SPRITE_DEFS` entries for the new bosses. Minimal slicer change below — necessary but **not** sufficient:

```ts
// add `cols?: number` to SpriteCharDef, then:
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Appendix — current 10-color Spartan palette (frame 0)

| hex | role (inferred) | px |
|---|---|---|
| `#B10303` | kilt / crest red (base) | 467 |
| `#DDBD4B` | shield gold (base) | 418 |
| `#FFDAB4` | skin highlight | 338 |
| `#F7D554` | shield gold (light) | 298 |
| `#6B0303` | red shadow | 286 |
| `#F6F17C` | gold highlight | 208 |
| `#F4B78D` | skin mid | 198 |
| `#A5A9AC` | blade light | 92 |
| `#6F7376` | blade shadow | 71 |
| `#3A2534` | outline / darkest | 50 |

Note the structure already implied: red, gold, skin, and blade each have a base + one or two steps. The upgrade is to deepen each of these into a deliberate 4–5 step ramp with a consistent light direction — see the next doc.
