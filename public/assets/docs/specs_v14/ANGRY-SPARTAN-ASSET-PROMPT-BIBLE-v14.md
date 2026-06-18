# Angry Spartan — Missing/Updated Asset Prompt Bible v14

This one-file bible combines the v14 contract and all 35 per-asset specs.



---

# 00 — v14 Production Packaging, QA, and Market-Search Contract

This contract applies to every Angry Spartan asset pack.

## Production file rule

A pack is not complete unless it contains production PNG files under the intended repo path. GIFs, previews, contact sheets, and review images are useful, but they are not game assets.

## Engine compatibility rule

- Current humanoids use single-row strips.
- Grid sheets require the grid-aware slicer.
- Any strip wider than 4096px is rejected.
- Every grid needs `cols`, `rows`, `fw`, `fh`, and a frame-index map.
- PixiJS texture frames render rectangular subregions, so wrong frame sizes or wrong row/column assumptions mis-slice sprites.

## QA rule

Animated assets must include dimension check, hard-alpha check, baseline check, no stray walk/run specks, numbered contact sheet, and 1× GIF human review. Environment assets must include layer dimensions and 3× seam-check previews.

## Market-search rule

Every prompt handoff must include a source/reference table:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Prefer CC0. Use CC BY with credit. Treat assets with redistribution or AI-use restrictions as reference only.

## Historical/style anchors

Persian enemies should use Achaemenid/Median cues: tunics, trousers, boots, soft caps/tiaras, wicker shields, quivers, bows, short swords, spears, rich robe/trim for elite units. Spartan/Greek assets should keep hoplite cues: crest, round shield, spear, cape/cloak, bronze/gold trim. Mythic bosses must be imposing, not chibi.


---

# Market / Reference Register v14

Use these as reference anchors in the per-asset specs. Verify license again before shipping.

| ID | Source | License / terms | Use |
|---|---|---|---|
| MR-ENV-01 | Ansimuz — Mountain Dusk Parallax Background | CC0; layered and looped | Primary parallax structure/reference; repaint to game mood. |
| MR-ENV-02 | Ansimuz — Parallax Forest | CC BY 4.0; free commercial use, credit appreciated | Treeline/foreground layer reference; credit if used. |
| MR-KENNEY-01 | Kenney assets | CC0/public-domain asset pages | Safe utility shapes, particles, UI references. |
| HIST-PERSIA-01 | Encyclopaedia Iranica — Army and Clothing entries | Reference source, not asset art | Persian costume and equipment cues. |
| RESTRICTED-CRAFTPIX | CraftPix/free-game-assets packs | Freebie license restrictions, including raw redistribution and AI-use concerns | Use only as visual reference unless legal handling is explicit. |

Market-search results must be written into each commission/spec response, not hidden in the master doc.


---

# Review — First Batch + Spec Update v14

## Input reviewed

Uploaded `files (3).zip` contained review/previews only:

```text
A01_walk.gif
A05_allframes.gif
A05_run.gif
A11_allframes.gif
A11_walk.gif
B01_dawn_preview.png
BATCH-REVIEW.md
batch5_review_animations.zip
```

It did **not** contain the production PNG sheets/layers. That is the main packaging gap fixed in v14.

## My review

| pack | verdict | spec update |
|---|---|---|
| A01 Lykos | Strong hero art direction; shield/wolf emblem/crest read well; walk looks stable. Need actual production sheets, not GIF only. | Require both `spartan.png` drop-in and `spartan_full.png` 74-frame grid with metadata. |
| A05 Wolf | Reads as a wolf at 1×: snout, ears, tail, back, four legs. Needs slightly thicker legs and more gallop overlap. | Keep 18-frame strip; reject 5720px strip; optional 26-frame grid. |
| A11 Minotaur | Much better proportions than earlier chibi version; torso/horns/club read well. Needs explicit phase map. | Lock to 440×400, 6×6, 36 frames and define telegraph/charge/recover indices. |
| B01 Dawn | Good morning read; foreground/combat lane usable. Mountains are a little geometric. | Keep 2048×512 layers; require softer irregular ridges and tint check. |

## Global spec fixes

```text
[ ] Every generated pack must include production PNGs in public/assets/img, not just previews.
[ ] Every grid sheet must include cols/rows/frame map metadata.
[ ] Every strip must stay ≤4096px wide.
[ ] Every pack must include market/reference table and license/source note.
[ ] First-batch duplicates and failed variants must be explicitly rejected in the spec.
```

## Remaining production status

The currently usable production asset pack remains the v11 tested set. The first batch appears promising, but because the uploaded archive only includes GIFs/previews, those first-batch assets cannot be merged as production PNGs yet.


---

# A01 — Lykos, Wolf of Sparta: full hero upgrade

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## A01 — Lykos, Wolf of Sparta: full hero upgrade pack

**v14 status from first batch:** A01 is a real art upgrade. The reviewed batch shipped a strong legacy strip and a full-state grid. The legacy strip is usable today; the full-state sheet is the long-term target once grid slicing and animation indices are wired.

**Priority:** P0.

## Required production outputs

```text
public/assets/img/spartan.png                    # Path A drop-in: 2037×134, 21 frames, 97×134 cells
public/assets/img/spartan_full.png               # Path B full sheet: 3589×268, 37 cols × 2 rows, 74 frames, 97×134 cells
metadata/spartan.json                            # legacy strip frame map
metadata/spartan_full.json                       # full 74-frame map, cols=37, rows=2
previews/spartan_contact_sheet_numbered.png
previews/spartan_walk.gif
previews/spartan_run.gif                         # full sheet only
previews/spartan_attack_block_hurt_death.gif     # full sheet only
qa/spartan_qa.json
source/spartan.aseprite
```

## Engine contract

Path A must preserve the current `spartan.png` strip exactly:

```text
cell: 97×134
sheet: 2037×134
frames: 21
layout: single horizontal strip
anchor: center x, feet at bottom edge
current important indices:
  idle: [0]
  walk: [1,2,3,4,5]
  jump/fall legacy: [7,8,9,10]
  heavy legacy: [12,13]
  light legacy: [15,16]
  block legacy: [18,19]
```

Path B full-state sheet:

```text
cell: 97×134
layout: grid
cols: 37
rows: 2
sheet: 3589×268
frames: 74
requires grid-aware slicer and updated SPRITE_DEFS
```

## First-batch review fixes baked into this spec

```text
[ ] Keep the wolf-emblem shield and stronger hero silhouette.
[ ] Keep the 4–5 step bronze/red/gold ramps and rim light.
[ ] Do not regress to the earlier flat 10-color Spartan.
[ ] Do not ship only A01_walk.gif; include the actual PNG sheets.
[ ] Eyeball every extended state, not only the walk loop.
```

## Full-state recommended frame map for `spartan_full.png`

```text
0–3     idle
4–11    walk
12–19   run
20–22   jump
23–24   fall
25–26   land
27–30   light_attack
31–36   heavy_attack
37–38   block
39–40   block_hit
41–42   hurt
43–48   death
49–52   victory
53–73   reserved / optional polish states; metadata must label every used and unused cell
```

If the artist wants the full 74 frames filled, use reserved frames for alternate light/heavy recoveries, spear flourish, cape settle, and menu idle. Do not leave opaque garbage in reserved cells.

## Market/reference research notes

| source type | useful for | reuse rule |
|---|---|---|
| Existing repo Spartan | exact silhouette, cell size, current animation timing | Use as structural base; this is first-party project art. |
| Greek hoplite historical references | helmet crest, round shield, spear, greaves, cloak | Use as visual reference, not as copied art. |
| Kenney CC0 UI/icons | not relevant for character body | Can be used for small symbols only, but not needed. |
| Soulslike/free knight packs | animation study only | Do not copy costumes; keep Greek/Spartan identity. |

## FULL PASTEABLE PROMPT

```text
Create the final production Lykos hero asset for Angry Spartan.

DELIVERABLES:
1. public/assets/img/spartan.png — 2037×134 px, 21 frames, 97×134 px cells, single horizontal strip, transparent PNG. This is the current-engine drop-in file.
2. public/assets/img/spartan_full.png — 3589×268 px, 37 columns × 2 rows, 74 frames, 97×134 px cells, transparent PNG. This is the future full-state sheet.
3. metadata JSON files for both sheets with cell size, layout, baseline, frame indices, palette, and notes.
4. 1× GIF previews for walk, run, attacks, block, hurt, death, and victory.
5. Numbered contact sheets and editable source file.

CHARACTER:
Lykos, the Wolf of Sparta. A heroic Spartan/hoplite warrior with a tall red-and-gold helmet crest, dark red cape, bronze armor, round bronze shield, spear, and short sword. Add a subtle wolf emblem scratched or painted onto the shield. He must look like the main character, stronger and more detailed than common enemies, but still match the current chunky Angry Spartan silhouette. Do not make him skinny.

STYLE:
Hard-edged pixel art. Transparent background. No anti-aliased sludge. One warm upper-left light source. Cooler lower-right shadows. 4–5 step ramps for red cloth, bronze shield, gold crest, skin, steel weapon, leather, and dark outline. Use selective outline and a thin rim light on lit edges. The shield must show rim, boss, scratches, and wolf emblem. The cape and kilt must have folds, not flat red blocks.

ANIMATION:
Build all frames from one locked master design using onion-skinning. Do not generate each frame independently. The helmet crest, shield size, spear length, cape clasp, and body proportions must remain identical across frames.

LEGACY STRIP FRAME RULES:
Frame 0 idle.
Frames 1–5 walk.
Frames 7–10 jump/fall legacy slots.
Frames 12–13 heavy attack legacy slots.
Frames 15–16 light attack legacy slots.
Frames 18–19 block legacy slots.
These frames must remain usable by the current engine.

FULL SHEET FRAME RULES:
0–3 idle.
4–11 walk.
12–19 run.
20–22 jump.
23–24 fall.
25–26 land.
27–30 light attack.
31–36 heavy attack.
37–38 block.
39–40 block_hit.
41–42 hurt.
43–48 death.
49–52 victory.
53–73 reserved or optional alternate combat/menu frames; label them clearly in metadata.

QA:
Feet/paw baseline locked. No baked vertical bob. 0 stray specks in walk/run. Hard alpha. Silhouette readable in black at 1×. Weapon and shield do not jump or resize. Watch GIFs at 1× before delivery.

NEGATIVE PROMPT:
smooth vector art, photorealism, 3D render, plastic shading, blurry edges, AI smudging, detached limbs, inconsistent shield size, inconsistent spear length, changing helmet crest, floating feet, vertical bob baked into sheet, skinny stick figure, Roman legionary, medieval knight, copied copyrighted game character, Blasphemous copy, Kratos copy, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] `spartan.png` is exactly 2037×134 and slices into 21 × 97×134 frames.
[ ] `spartan_full.png` is exactly 3589×268 with cols=37, rows=2, frames=74.
[ ] Actual PNG sheets are present; not only GIF previews.
[ ] Walk/run have no stray specks and no foot jitter.
[ ] Extended states are watched at 1× and not just mechanically QAed.
[ ] Metadata lists every frame range and reserved cells.
```

## Integration notes

Use `spartan.png` immediately as a drop-in. Do not wire `spartan_full.png` until the grid-aware slicer and new animation indices are added.


---

# A02 — Persian Swordsman: distinct common enemy

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A02 — Persian Swordsman: distinct common enemy pack

**Status:** v11 sheet exists mechanically, but the real fix is a distinct Persian silhouette.
**Priority:** P0.
**Engine target:** `97×134`, horizontal strip, existing slots first.

**Files:**

```text
public/assets/img/swordsman.png
metadata/swordsman_full.json
previews/swordsman_walk_attack.gif
```

**States:** idle 4, walk 6, attack 4, hurt 2, death 5. Preserve current-compatible frames: idle `[0]`, walk `[1–5]`, attack `[15,16]` where possible.

**Market reference:** HIST-PERSIA-01, HIST-PERSIA-02. Persian foot soldier can use short sword/acinaces, spear/bow heritage, wicker/crescent shield, tunic, trousers, boots, soft cap/tiara/Phrygian cap. MR-CHAR-01 only for readable animation staging.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Persian Swordsman enemy in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG, feet on bottom edge, character centered. First provide current-engine compatible frames so the enemy can use idle [0], walk [1–5], and attack [15,16]. Then add extra future frames after frame 20 for a complete animation set.

Character design:
A common Achaemenid/Persian infantry swordsman. He must not look like a recolored Spartan. Use a soft Persian cap/tiara or Phrygian-style cap, short tunic, patterned tight trousers, boots, belt, light scale/quilted armor details, and a short curved sword or acinaces. Optional small wicker crescent shield. Silhouette should read as fast common soldier: narrower than shieldbearer, less ornate than Immortal, lighter than brute.

Palette:
Steel-blue and muted teal cloth, bone trim, dark leather, bronze/gold small accents. Keep the game palette anchors but make him clearly enemy-coded and non-Spartan.

Animation:
- idle 4 frames: alert stance, sword low, cap/tunic still.
- walk 6 frames: cautious forward steps, no foot sliding, no leg specks.
- attack 4 frames: wind-up, slash, follow-through, recover. The slash must be readable at 1×.
- hurt 2 frames: recoils backward, weapon dips.
- death 5 frames: collapses sideways, no gore wall, readable silhouette.

Art rules:
Hard-edged pixel art, upper-left lighting, 4–5 material ramps, cool shadows, warm rim light. Keep the body approximately within the 97×134 cell; no cropped sword. Use one locked master design and animate from it.

Output extras:
metadata JSON, contact sheet, 1× dark-background preview, walk/attack/death GIF.

NEGATIVE PROMPT: Spartan helmet, red cape, round hoplite shield as the main silhouette, Roman armor, medieval knight armor, fantasy ninja, skinny stick limbs, per-frame drifting cap, sword changing length, floating feet, soft blur, watermark, text, logo.
```

**Acceptance checklist:**

```text
[ ] Reads as Persian, not Spartan tint.
[ ] Cap, trousers, tunic, sword shape remain consistent.
[ ] Walk frames have zero detached specks.
[ ] Frame 0 and attack frames match current engine expectations.
```

**Integration notes:** add `swordsman` texture to loader and set `texKey: 'swordsman'` instead of tinting `spartan`.

---



---

# A03 — Persian Archer: full ranged-enemy

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A03 — Persian Archer: full ranged-enemy pack

**Status:** existing `archer.png` is wired but only 5 frames.
**Priority:** P0.
**Engine target:** current `97×134`, 5-frame strip; over-deliver extended strip after current frames.

**Files:**

```text
public/assets/img/archer.png
metadata/archer_full.json
previews/archer_draw_loose.gif
```

**States:** idle 4, walk 3, draw 3, loose 2, hurt 2, death 5. Current attack behavior should map to nock → draw → hold → loose → recover.

**Market reference:** HIST-PERSIA-01 for bow/quiver/bowcase; HIST-PERSIA-02 for trousers/tunic/boots. MR-CHAR-02 for attack/hurt/death staging only, not direct art reuse.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Persian Archer enemy in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG. Keep the first five frames compatible with the current archer animation: frame 0 idle, frames 0–2 usable as walk, frames 0–4 usable as attack/nock/draw/hold/loose/recover. After frame 4, add extended future frames for complete animation.

Character design:
A light Persian archer, visibly different from swordsman and shieldbearer. Green/dark teal tunic, patterned trousers, boots, soft cap, bowcase/quiver/gorytos silhouette, recurved bow, small dagger at belt. Slimmer build, no big shield. The bow and quiver must read clearly at 1× scale.

Animation:
- idle 4: relaxed but alert, bow lowered.
- walk 3: short steps, bow held safely.
- draw 3: nock arrow, pull string, hold aim. The hold frame is the player telegraph.
- loose 2: release and recoil.
- hurt 2: flinch, bow dips.
- death 5: collapse with bow and quiver staying attached.

Art style:
Hard pixel art, no soft anti-aliasing, upper-left warm light, cool shadows, thin rim light. Use cloth folds on trousers and quiver detail, but keep combat readability.

Output extras:
metadata JSON with frame ranges, contact sheet, draw/loose GIF, 1× preview over both dawn and dusk backgrounds.

NEGATIVE PROMPT: Spartan shield, heavy armor, crossbow, modern bow, gun, floating arrow already baked into the arc, cropped bow, inconsistent bow length, detached hand, per-frame drift, smooth vector art, watermark, text.
```

**Acceptance checklist:**

```text
[ ] First 5 frames still usable by current archer animation.
[ ] Draw/hold/loose telegraph is obvious.
[ ] Bow/quiver do not teleport between frames.
[ ] Archer is readable over both morning and dusk backgrounds.
```

**Integration notes:** current asset is already wired; extended frames require `SPRITE_DEFS` update for draw/loose/hurt/death states.

---



---

# A04 — Persian Shieldbearer / Sparabara-style guard

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A04 — Persian Shieldbearer / Sparabara-style guard pack

**Status:** v11 exists, but needs stronger historical shield silhouette and complete states.
**Priority:** P0/P1.
**Engine target:** `97×134`, horizontal strip.

**Files:**

```text
public/assets/img/shieldbearer.png
metadata/shieldbearer_full.json
previews/shieldbearer_block_attack.gif
```

**States:** idle 4 shield raised, walk 6, attack 4, block 2, block_hit 2, jump 3, fall 2, hurt 2, death 5.

**Market reference:** HIST-PERSIA-01 says Persian infantry used wicker shields and crescent/rectangular shields; use that as the defining silhouette. MR-CHAR-01 only for animation coverage reference.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Persian Shieldbearer enemy in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG, feet on bottom edge. Current-compatible slots: idle [18] should be a shield-up pose; walk [1–5]; block [18,19]; attack [12,13]. Add extra frames after frame 20 for a full future animation set.

Character design:
A heavy Persian shieldbearer inspired by Sparabara-style defensive troops. Use a large wicker shield as the main silhouette: rectangular/tower shield or large crescent-wicker shield, not a Greek hoplon. Bronze/earth palette, patterned trousers visible under shield, soft cap or helmet, short sword or overhead chopping weapon. He must read as the enemy that blocks light attacks.

Animation:
- idle 4: shield planted/front-facing, guarded stance.
- walk 6: slow shield-forward march.
- attack 4: overhead chop from behind shield.
- block 2: shield braces visibly.
- block_hit 2: shield spark/recoil pose, body pushed back.
- jump 3 and fall 2: preserve shield silhouette.
- hurt 2: exposed side, shield tilted away.
- death 5: shield falls with body.

Art style:
Hard-edged pixel art, upper-left warm light. Draw wicker weave with a few readable pixel strokes, not noisy crosshatching. Bronze rim, cool shadows, warm rim highlights.

Output extras:
metadata JSON, block-hit GIF, attack GIF, contact sheet.

NEGATIVE PROMPT: Greek round shield as main shield, Spartan red cape, Roman scutum, medieval kite shield, modern riot shield, flat rectangle with no wicker detail, cropped shield, shield changing size frame-to-frame, detached feet, soft blur, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Silhouette is shield-first and non-Spartan.
[ ] Block and block_hit states are readable.
[ ] Wicker texture visible but not noisy.
[ ] Feet baseline stable.
```

**Integration notes:** add `shieldbearer` texture key and update enemy def from tinted `spartan`.

---



---

# A05 — Taygetos Wolf: full quadruped redraw

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## A05 — Taygetos Wolf: full quadruped redraw pack

**v14 status from first batch:** The good A05 wolf finally reads as a wolf. Keep the 18-frame strip. Delete/reject the duplicate 5720×140 strip; it exceeds the 4096px width limit and failed review.

**Priority:** P0.

## Required production outputs

```text
public/assets/img/wolf.png                         # Path A strip18: 3960×140, 18 frames, 220×140 cells
public/assets/img/wolf_full_grid.png               # Path B optional: 1100×840, 5 cols × 6 rows, 26 frames, 220×140 cells
metadata/wolf.json
metadata/wolf_full_grid.json
previews/wolf_run.gif
previews/wolf_all_states.gif
previews/wolf_contact_sheet_numbered.png
qa/wolf_qa.json
source/wolf.aseprite
```

## Rejection rule from first batch

```text
DO NOT SHIP: 5720×140 wolf strips.
Reason: 26 frames × 220 px = 5720 px, over the 4096px sheet-width cap.
Allowed alternatives:
  A. 18-frame strip = 3960×140, drop-in.
  B. 26-frame grid = 1100×840, needs grid-aware slicer.
```

## Animation maps

Path A `wolf.png` strip18:

```text
cell: 220×140
sheet: 3960×140
0–3     prowl / idle
4–11    run / gallop
12–14   leap / bite startup
15–17   bite / hurt / collapse-compatible combat slots
```

Path B `wolf_full_grid.png`:

```text
cell: 220×140
cols: 5
rows: 6
sheet: 1100×840
0–3     prowl
4–11    run
12–14   leap
15–16   land
17–19   bite
20–21   hurt
22–25   death
26–29   reserved transparent cells if present
```

## First-batch polish note

The reviewed wolf now reads correctly, but the next version should improve:

```text
[ ] Legs slightly thicker and more anatomical; avoid matchstick paws.
[ ] Add more shoulder/hip overlap in run.
[ ] Add small vertical gallop arc in the GIF only if the engine applies it; do not bake large baseline bob into frames.
[ ] Keep snout, ears, tail, arched back, and four-leg read visible at 1×.
```

## Market/reference research notes

| source type | useful for | reuse rule |
|---|---|---|
| Real wolf/gallop photo/video references | anatomy, gait timing, shoulder/hip compression | Use as observation reference only. |
| Open animal sprite sheets | gait study | Do not copy pixels unless license is verified CC0/permissive. |
| Existing v14 accepted wolf preview | silhouette target | Use as visual QA target; production PNG must be delivered separately. |

## FULL PASTEABLE PROMPT

```text
Create the final production Taygetos Wolf enemy asset for Angry Spartan.

DELIVERABLES:
1. public/assets/img/wolf.png — 3960×140 px, 18 frames, 220×140 px cells, single horizontal strip, transparent PNG. This is the current safe strip version under 4096 px wide.
2. Optional public/assets/img/wolf_full_grid.png — 1100×840 px, 5 columns × 6 rows, 26 frames, 220×140 px cells, transparent PNG. This needs grid-slicer support.
3. Metadata JSON for each sheet.
4. Run GIF, all-states GIF, numbered contact sheet, QA JSON, source file.

CREATURE:
A lean grey-brown mountain wolf from Taygetos. It must read unmistakably as a wolf at 1× scale: long snout, triangular ears, visible tail, arched back, narrow waist, strong shoulders, four clear legs, low predatory stance, sharp teeth only when biting. It is not a dog, not a grey blob, and not a cute pet.

STYLE:
Hard-edged pixel art. Transparent background. One upper-left warm light. Cool shadow under belly and legs. 4–5 grey/brown fur ramps. Clustered fur tufts, not noisy fuzz. Thin warm rim on ears/back/snout. Eyes and teeth use tiny high-contrast highlights only.

ANIMATION:
Use one locked wolf model and onion-skin every frame. The snout length, ear shape, tail length, torso height, and leg thickness must stay consistent. The run must be a real gallop with forelegs and hindlegs alternating. Add body overlap: shoulders compress forward, hips follow, tail counters movement. Legs should not be stick-thin; paws must stay attached.

STRIP18 FRAME MAP:
0–3 prowl/idle.
4–11 run/gallop.
12–14 leap or bite startup.
15–17 bite/hurt/death-compatible combat finish frames.

OPTIONAL FULL GRID FRAME MAP:
0–3 prowl.
4–11 run.
12–14 leap.
15–16 land.
17–19 bite.
20–21 hurt.
22–25 death.
Reserved cells transparent and labeled.

QA:
Hard alpha. No detached paw specks. Paw baseline stable. No 5720px strip. Run GIF must be watched at 1× and must read as a wolf before any polish is accepted.

NEGATIVE PROMPT:
dog-like cute pet, chibi wolf, grey blob, missing legs, detached paws, stick-thin legs, floating body, overly fluffy cartoon fur, magical glowing wolf, smooth airbrush, inconsistent tail length, cropped snout, per-frame anatomy drift, 5720px strip, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] `wolf.png` is exactly 3960×140, not 5720×140.
[ ] Optional full sheet is grid, not over-wide strip.
[ ] Run has 0 paw specks and reads as wolf at 1×.
[ ] Legs have enough thickness and overlap to avoid mechanical stick motion.
[ ] Metadata states exact frame ranges.
```

## Integration notes

`wolf.png` can be wired as a strip if the engine adds a wolf sprite def at 220×140 or a quadruped sprite path. `wolf_full_grid.png` requires grid slicing.


---

# A06 — Persian Brute: heavy club enemy

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A06 — Persian Brute: heavy club enemy pack

**Status:** existing `brute.png` is wired but needs stronger identity and hurt/death.
**Priority:** P1.
**Engine target:** `160×139`, horizontal strip.

**Files:**

```text
public/assets/img/brute.png
metadata/brute_full.json
previews/brute_slam.gif
```

**States:** idle 4, walk 6, attack 6, hurt 2, death 5.

**Market reference:** HIST-PERSIA-01 includes battle-axe use and heavy troops; use Persian clothing, not generic caveman. MR-CHAR-02 for big enemy animation staging.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Persian Brute enemy in Angry Spartan.

Engine format:
160×139 px cells, horizontal strip, transparent PNG, feet on bottom edge. Keep current first 6 frames usable as idle/walk/attack in the existing engine, then add extended future frames after frame 5.

Character design:
A broad, heavy Persian bruiser. Thick torso, heavy shoulders, fur/leather/cloth layers, patterned trousers, boots, belt, and a large club or battle-axe. He must look slower and heavier than the swordsman and archer. Not a caveman: retain Persian clothing cues such as tunic, cap/cloth headwrap, belt ornaments.

Animation:
- idle 4: heavy breathing, club resting.
- walk 6: slow lumbering steps, shoulder sway.
- attack 6: long windup, club lift, slam, dust implied, recovery. The windup must be readable so the player can dodge.
- hurt 2: stagger backward.
- death 5: heavy collapse.

Art style:
Hard pixel art, 4–5 material ramps, upper-left light, strong underside shadow, readable club highlights, no smooth blur.

Output extras:
metadata JSON, slam GIF, contact sheet, 1× preview.

NEGATIVE PROMPT: naked barbarian, caveman, modern wrestler, medieval knight, tiny club, skinny limbs, club teleporting between frames, foot sliding, cropped weapon, soft blur, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Heavy silhouette distinct from common enemies.
[ ] Attack windup/impact/recovery are readable.
[ ] Club does not pop or change length.
[ ] Existing six-frame behavior remains usable.
```

**Integration notes:** currently wired; extended frames require `SPRITE_DEFS` update.

---



---

# A07 — Immortal Elite: ornate Persian tank

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A07 — Immortal Elite: ornate Persian tank pack

**Status:** existing `immortal.png` is wired but not bulky/elite enough.
**Priority:** P1.
**Engine target:** `190×136`, horizontal strip.

**Files:**

```text
public/assets/img/immortal.png
metadata/immortal_full.json
previews/immortal_attack_jump.gif
```

**States:** idle 4, walk 4, attack 4, jump 3, fall 2, hurt 2, death 6.

**Market reference:** HIST-PERSIA-01 elite guard / variegated costume; HIST-PERSIA-02 tiara/diadem/headgear and patterned trousers/robes.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Immortal elite enemy in Angry Spartan.

Engine format:
190×136 px cells, horizontal strip, transparent PNG, feet on bottom edge. Keep the first four frames usable by the current engine as idle/walk/attack. Add future frames after frame 3 for jump, fall, hurt, and death.

Character design:
An elite Achaemenid/Persian Immortal guard. Taller and broader than the common swordsman. Dark ornate armor, purple/dark-blue cloak or cape, gold crest/diadem, soft tiara or helmet, patterned trousers, boots, spear and shield. He must read as elite/tank at 1× scale.

Animation:
- idle 4: controlled elite stance, spear/shield stable.
- walk 4: deliberate armored steps.
- attack 4: spear thrust or shield-spear combination.
- jump 3 and fall 2: heavy but capable.
- hurt 2: armor hit reaction.
- death 6: dramatic collapse, cloak settles.

Art style:
Hard-edged pixel art, ornate but readable. Use gold rim lights and purple cloth ramps. Do not over-noise the armor. Keep a strong black silhouette.

Output extras:
metadata JSON, contact sheet, walk/attack/death GIF, 1× preview.

NEGATIVE PROMPT: common soldier recolor, Spartan helmet, Roman legionary, medieval paladin, too skinny, chibi elite, cape changing shape randomly, spear changing length, soft blur, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Taller/bulkier than swordsman.
[ ] Purple/gold elite identity visible.
[ ] First four frames still compatible.
[ ] No spear/cape drift.
```

**Integration notes:** currently wired; extended states require `SPRITE_DEFS` update.

---



---

# A08 — Shade of the Slain: translucent mimic

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A08 — Shade of the Slain: translucent mimic pack

**Status:** v11 exists, but should be made into a proper ghost/mimic with flat alpha and future states.
**Priority:** P1.
**Engine target:** `97×134`, horizontal strip.

**Files:**

```text
public/assets/img/shade.png
metadata/shade_full.json
previews/shade_mimic.gif
```

**States:** idle 4, walk 5, jump 3, fall 2, attack 2, hurt 2, death/dissipate 4.

**Market reference:** MR-CHAR-02 for ghostly enemy staging; MR-VFX-01 for dissipate particles shape reference only.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Shade of the Slain enemy in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG. Use flat global translucency around 60% alpha for the whole opaque body area, not per-pixel blurry alpha gradients. Feet/bottom baseline fixed.

Character design:
A spectral violet echo of the player Spartan. It should resemble a haunted doppelgänger but not be a simple purple recolor. Tattered cape edges, hollow eye glow, broken crest, smoky lower cloth, ghostly spear/shield silhouettes. Readable as an enemy ghost at 1× scale.

Animation:
- idle 4: slow spectral breathing/flicker, body remains registered.
- walk 5: mirrors player walk, no drifting parts.
- jump 3 and fall 2: ghostly float but feet baseline still consistent per frame.
- attack 2: quick spectral slash/thrust.
- hurt 2: flicker/compress.
- death 4: dissipate upward into violet fragments.

Art style:
Hard pixel art with uniform flat alpha. Violet/blue shadow ramps, pale rim glow, no soft airbrush. Avoid per-pixel transparency sludge.

Output extras:
metadata JSON, contact sheet, 1× preview over dark background, dissipate GIF.

NEGATIVE PROMPT: opaque purple Spartan recolor, soft blurry ghost, per-pixel alpha haze, smoke covering silhouette, floating disconnected limbs, inconsistent alpha, cropped weapon, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Alpha is uniform/controlled, not muddy.
[ ] Looks like ghostly mimic, not simple tint.
[ ] Dissipate frames readable.
[ ] Walk/jump frames registered.
```

**Integration notes:** add `shade` texture key and remove baseTint dependency.

---



---

# A09 — Ally Spartan / Brasidas pre-turn

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A09 — Ally Spartan / Brasidas pre-turn pack

**Status:** v11 exists but needs friendly distinction and full states.
**Priority:** P1.
**Engine target:** `97×134`, horizontal strip.

**Files:**

```text
public/assets/img/ally.png
metadata/ally_full.json
previews/ally_attack.gif
```

**States:** idle 4, walk 6, attack 4, hurt 2, death 5.

**Market reference:** HIST-GREEK-01 for hoplite/Spartan silhouette, but distinguish from Lykos by blue/steel cape/crest and less heroic ornament.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for the Ally Spartan, Brasidas before betrayal, in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG, feet on bottom edge, centered. Preserve current-compatible idle/walk/attack slots where possible and add future hurt/death frames after frame 20.

Character design:
A friendly Spartan comrade. He should be visibly allied with the hero but not identical: blue/steel trim, shorter cape, different crest shape, plainer shield, disciplined hoplite stance. No red hero cape dominance. He must read as friendly in a chaotic fight.

Animation:
- idle 4: calm guard stance.
- walk 6: disciplined march.
- attack 4: spear/sword assist attack.
- hurt 2: ally flinch.
- death 5: controlled fall, tragic but not overdone.

Art style:
Hard pixel art, upper-left lighting, steel-blue and bronze palette, clear rim light, strong silhouette.

Output extras:
metadata JSON, contact sheet, walk/attack GIF, 1× preview beside Lykos.

NEGATIVE PROMPT: identical hero recolor, enemy Persian clothing, villain face, oversized red cape, stick figure, inconsistent shield/crest, soft blur, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Friendly Spartan identity visible.
[ ] Not confused with Lykos or Brasidas betrayer.
[ ] Attack/readability works at 1×.
```

**Integration notes:** add `ally` texture key and remove tint dependency.

---



---

# A10 — Brasidas the Betrayer: corrupted champion

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## A10 — Brasidas the Betrayer: corrupted champion pack

**Status:** v11 exists but needs corruption/champion identity and full states.
**Priority:** P1.
**Engine target:** `97×134`, horizontal strip; visualHeight 124 in current plan.

**Files:**

```text
public/assets/img/brasidas.png
metadata/brasidas_full.json
previews/brasidas_betrayer.gif
```

**States:** idle 4, walk 6, attack 4, jump 3, fall 2, hurt 2, death 6.

**Market reference:** HIST-GREEK-01 for Spartan base; MR-CHAR-02 for mini-boss attack/hurt/death pacing.

**FULL PASTEABLE PROMPT:**

```text
Create a production-ready pixel-art sprite sheet for Brasidas, the Betrayer, a corrupted Spartan champion mini-boss in Angry Spartan.

Engine format:
97×134 px cells, horizontal strip, transparent PNG, feet on bottom edge. Preserve compatible frames for idle, walk, jump, heavy, and attack; add extended states after frame 20.

Character design:
A corrupted version of the Ally Spartan. He should be larger/menacing but still fit the 97×134 cell. Blood-crimson/dark-maroon cloak, cracked bronze/gold armor, blackened shield, betrayal sigil on shield or cape, sharper crest, harsher face/eyes. He must not look like a Persian enemy; he is a fallen Spartan.

Animation:
- idle 4: threatening champion stance.
- walk 6: heavier, purposeful steps.
- attack 4: strong slash/thrust with champion force.
- jump 3 and fall 2: aggressive leap.
- hurt 2: stagger but remain dangerous.
- death 6: dramatic collapse, betrayal sigil visible.

Art style:
Hard pixel art, upper-left light plus subtle crimson shadow accents. Rich red/bronze ramps, cool shadows, rim light. Keep silhouette distinct from Lykos and Ally.

Output extras:
metadata JSON, contact sheet, attack/death GIF, comparison preview with Lykos and Ally.

NEGATIVE PROMPT: simple red recolor, Persian clothing, modern villain armor, too tall for cell, cropped cape, weapon teleporting, soft blur, watermark, text.
```

**Acceptance checklist:**

```text
[ ] Clearly reads as corrupted Ally.
[ ] Distinct from Lykos at 1×.
[ ] Jump/attack frames registered.
```

**Integration notes:** add `brasidas` texture key and remove tint dependency.

---



---

# A11 — Minotaur boss: charge boss redraw

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## A11 — Minotaur boss: charge boss redraw pack

**v14 status from first batch:** The new Minotaur solved the chibi/mascot problem. Keep the 440×400 cell and 6×6 grid from the accepted first batch; do not revert to the smaller 320×280 draft.

**Priority:** P1.

## Required production outputs

```text
public/assets/img/minotaur.png                 # 2640×2400, 6×6 grid, 36 frames, 440×400 cells
metadata/minotaur_boss.json
previews/minotaur_contact_sheet_numbered.png
previews/minotaur_walk.gif
previews/minotaur_charge_phases.gif             # telegraph → charge → recover
previews/minotaur_attack_hurt_death.gif
qa/minotaur_qa.json
source/minotaur.aseprite
```

## Engine target

```text
cell: 440×400
cols: 6
rows: 6
sheet: 2640×2400
frames: 36
render path: grid-aware SpriteCharacter / boss sprite def
```

## Required frame map

```text
0–3     idle
4–9     walk
10–13   basic_attack
14–17   special_telegraph   # clear dodge cue: rear back / hoof scrape / horn lowering
18–21   special_charge      # forward barrel / club trailing / horns leading
22–25   special_recover     # overshoot, exposed, punish window
26–27   hurt
28–33   death
34–35   reserved transparent or clearly marked unused cells
```

## First-batch review fixes baked in

```text
[ ] Keep adult/heavy proportions: broad shoulders, real neck, muscular torso, large horns.
[ ] Do not make him squat, cute, mascot-like, or chibi.
[ ] Keep bronze plating and massive club readable.
[ ] Verify phase intent in GIF, not only static contact sheet.
[ ] Recover frames must look vulnerable/exposed.
```

## Market/reference research notes

| source type | useful for | reuse rule |
|---|---|---|
| Greek Minotaur mythology art | bull head, horns, labyrinth/monster identity | Visual reference only. |
| Real bull anatomy | neck, shoulder mass, horn direction | Observation reference only. |
| Existing accepted A11 preview | proportion target | Use as QA target; production PNG must be delivered. |

## FULL PASTEABLE PROMPT

```text
Create the final production Minotaur boss sprite sheet for Angry Spartan.

DELIVERABLES:
public/assets/img/minotaur.png — 2640×2400 px, transparent PNG, 6 columns × 6 rows, 36 frames, 440×400 px cells.
metadata/minotaur_boss.json with cols=6, rows=6, cell size, frame ranges, baseline, palette, and reserved cells.
Numbered contact sheet and GIFs for walk, basic attack, charge telegraph/charge/recover, hurt, death.

BOSS DESIGN:
A terrifying adult Minotaur war-beast. Bull head, huge curved horns, muscular torso, broad shoulders, thick neck, powerful legs, bronze armor plates, leather straps, massive wooden/bronze club. He must look heavy and dangerous, not cute, not squat, not chibi. The horns and torso must be readable at 1×.

STYLE:
Hard-edged dark-fantasy pixel art. Transparent background. Upper-left warm light. Cool lower-right shadows. 4–5 step ramps for brown hide, bronze armor, horn bone, leather, club wood, dark outline. Selective outline and rim light. Add battle scars, chipped horn pixels, metal scratches, and dusty feet, but keep silhouette readable.

FRAME MAP:
0–3 idle: heavy breathing, club weight, bull head motion.
4–9 walk: heavy steps with weight; no foot sliding.
10–13 basic_attack: club wind-up, swing, impact, recover.
14–17 special_telegraph: obvious warning pose, lowers horns, hoof scrape, dust starts.
18–21 special_charge: body barrels forward, horns leading, club trailing.
22–25 special_recover: overshoots and is exposed; head/shoulder low, punish window clear.
26–27 hurt: recoil from hit.
28–33 death: collapse with weight, not a tiny fall.
34–35 reserved transparent or clearly labeled unused.

QA:
Hard alpha. Baseline stable. No detached weapon/limb specks. Every special phase must be recognizable in a GIF: telegraph is the dodge cue, charge is the danger, recover is the vulnerable window. Do not include empty opaque garbage in reserved cells.

NEGATIVE PROMPT:
chibi minotaur, cute mascot, small toddler proportions, giant head tiny body, smooth 3D render, vector art, blurry edges, soft airbrush, inconsistent horn size, club changing size, floating feet, flat grey/brown blob, copied copyrighted monster, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] `minotaur.png` is exactly 2640×2400, 6×6, 440×400 cells.
[ ] Frame map is present in metadata.
[ ] Telegraph/charge/recover phases are GIF-verified.
[ ] Recover frames look exposed/vulnerable.
[ ] No chibi proportions.
```

## Integration notes

Needs grid-aware slicer and a new boss sprite definition. Do not wire as a single-row strip.


---

# A12 — Cyclops boss: ground-pound boss redraw

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## A12 — Cyclops boss: ground-pound boss redraw pack

**v14 correction:** Use the real large boss cell size from the existing boss art path: **520×480** cells. The older 360×400 draft is rejected because it drifts away from the delivered boss scale.

**Priority:** P1.

## Required production outputs

```text
public/assets/img/cyclops.png                  # preferred integration sheet: 3120×2400, 6×5 grid, 30 frames, 520×480 cells
public/assets/img/cyclops_full.png             # optional full sheet: 3120×2880, 6×6 grid, 36 frames, 520×480 cells
metadata/cyclops_boss.json
previews/cyclops_ground_pound_phases.gif
previews/cyclops_contact_sheet_numbered.png
qa/cyclops_qa.json
source/cyclops.aseprite
```

## Engine target

```text
cell: 520×480
cols: 6
integration rows: 5
integration sheet: 3120×2400
optional rows: 6
optional full sheet: 3120×2880
render path: grid-aware SpriteCharacter / boss sprite def
```

## Integration frame map for 30-frame sheet

```text
0–3     idle
4–9     walk
10–13   basic_attack
14–17   special_telegraph   # crouch, arms raised, eye flares
18–22   special_pound       # leap/lift → slam → shockwave origin
23–26   special_recover     # hands planted, exposed central eye
27–28   hurt
29       death key / collapse start OR reserved if full sheet is used
```

For a complete death animation, use the optional 36-frame full sheet:

```text
29–34 death
35 reserved
```

## FULL PASTEABLE PROMPT

```text
Create the final production Cyclops boss sprite sheet for Angry Spartan.

DELIVERABLES:
1. public/assets/img/cyclops.png — 3120×2400 px, transparent PNG, 6 columns × 5 rows, 30 frames, 520×480 px cells.
2. Optional public/assets/img/cyclops_full.png — 3120×2880 px, transparent PNG, 6 columns × 6 rows, 36 frames, 520×480 px cells, with full death frames.
3. Metadata JSON listing cell size, grid, frame ranges, baseline, and reserved cells.
4. GIF previews for walk, basic attack, ground-pound telegraph/pound/recover, hurt, death.

BOSS DESIGN:
A towering ancient Cyclops. One huge central eye, heavy brow, cracked stone-grey skin, mountain-like shoulders, rough scars, stone texture, dust, and a massive two-handed maul or stone fists. He must look taller and heavier than the Minotaur in screen presence, not squat and not chibi. The single eye must read at 1×.

STYLE:
Hard-edged pixel art. Transparent background. Upper-left warm light, cool stone shadows. 4–5 step ramps for stone skin, eye, maul, leather straps, dust, and dark outline. Add irregular cracks and chipped stone clusters; avoid noisy static.

FRAME MAP:
0–3 idle: heavy breathing, eye blink/scan.
4–9 walk: slow giant weighted steps.
10–13 basic_attack: maul or fist swing.
14–17 special_telegraph: crouch, arms up, eye flare, obvious warning.
18–22 special_pound: lift/leap/slam, shockwave origin clear.
23–26 special_recover: hands planted, exposed eye/face low, vulnerable punish window.
27–28 hurt: eye-hit recoil.
29–34 death if using full sheet; otherwise frame 29 is collapse key or reserved.

QA:
Hard alpha. Baseline stable. No grey blob silhouette. Eye readable. Special phases must read in GIF. Recover must look vulnerable. Reserved cells transparent/labeled.

NEGATIVE PROMPT:
chibi cyclops, cute ogre, grey blob, two eyes, tiny body giant head, smooth 3D render, vector art, soft blur, inconsistent eye size, weapon teleporting, floating feet, noisy random cracks, copied copyrighted monster, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] Uses 520×480 cells, not 360×400.
[ ] Integration sheet is 3120×2400 or optional full sheet is 3120×2880.
[ ] Eye and ground-pound phases read at 1×.
[ ] Recover is a clear punish window.
```

## Integration notes

Needs grid-aware slicer and a Cyclops boss sprite def. If only the 30-frame sheet is delivered, keep death simple or use procedural fade; if full sheet is delivered, wire the full death range.


---

# A13 — Ares, God of War: final boss redraw

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## A13 — Ares, God of War: final boss redraw pack

**v14 correction:** Use the actual large Ares cell size: **400×420**. Ares must be the tallest/most ornate humanoid presence and must not look like a gold recolor of Lykos.

**Priority:** P1.

## Required production outputs

```text
public/assets/img/ares.png                      # preferred integration sheet: 2400×2100, 6×5 grid, 30 frames, 400×420 cells
public/assets/img/ares_full.png                 # optional full sheet: 2400×2520, 6×6 grid, 36 frames, 400×420 cells
metadata/ares_boss.json
previews/ares_charge_phases.gif
previews/ares_contact_sheet_numbered.png
qa/ares_qa.json
source/ares.aseprite
```

## Engine target

```text
cell: 400×420
cols: 6
integration rows: 5
integration sheet: 2400×2100
optional rows: 6
optional full sheet: 2400×2520
render path: grid-aware SpriteCharacter / boss sprite def
```

## Integration frame map

```text
0–3     idle
4–9     walk
10–13   basic_attack
14–17   special_telegraph
18–21   special_charge
22–25   special_recover
26–27   hurt
28–29   death key / collapse start OR reserved if full sheet is used
```

Optional full sheet:

```text
28–35   death_of_a_god
```

## FULL PASTEABLE PROMPT

```text
Create the final production Ares, God of War boss sprite sheet for Angry Spartan.

DELIVERABLES:
1. public/assets/img/ares.png — 2400×2100 px, transparent PNG, 6 columns × 5 rows, 30 frames, 400×420 px cells.
2. Optional public/assets/img/ares_full.png — 2400×2520 px, transparent PNG, 6 columns × 6 rows, 36 frames, 400×420 px cells, with full death-of-a-god animation.
3. Metadata JSON listing cell size, grid, frame ranges, baseline, and reserved cells.
4. GIF previews for walk, basic attack, charge telegraph/charge/recover, hurt, death.

BOSS DESIGN:
Ares, God of War. He must be divine, tall, menacing, and ornate — not a recolored Spartan. Gold war helm, dark red cape, heavy godlike armor, bronze/gold shield or spectral war aura, long spear/sword, blackened metal undersuit, burning red/gold accents. His silhouette must be more imposing than Lykos: taller crest, broader cape, larger shoulder shapes, divine glow controlled to pixel-art edges.

STYLE:
Hard-edged dark fantasy pixel art. Transparent background. Upper-left warm gold light with cooler crimson-violet shadows. 4–5 step ramps for gold metal, dark red cape, blackened steel, bronze shield, weapon, and outline. Use selective outline and rim light. Ornate but readable.

FRAME MAP:
0–3 idle: godlike stillness, cape slow movement.
4–9 walk: deliberate advancing steps, heavy presence.
10–13 basic_attack: weapon swing/thrust.
14–17 special_telegraph: clear charge warning, shield/weapon pulls back, cape/aura gathers.
18–21 special_charge: forward divine rush, weapon leading.
22–25 special_recover: overshoot, exposed, cape/armor open, punish window.
26–27 hurt: brief recoil, divine sparks.
28–35 death_of_a_god if using full sheet: armor cracks, red-gold light collapses, cape falls. If using 30-frame sheet, 28–29 are death key/collapse start or reserved.

QA:
Hard alpha. No soft glow blur. Ares must not be a Lykos recolor. Charge phases must be readable in GIF. Recover must look vulnerable. Reserved cells transparent/labeled.

NEGATIVE PROMPT:
recolored Spartan, ordinary soldier, chibi god, Roman centurion, medieval paladin, smooth 3D render, vector art, giant soft glow, blurry aura, inconsistent cape size, inconsistent weapon length, floating feet, copied copyrighted god/character, Kratos copy, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] Uses 400×420 cells.
[ ] Ares silhouette is distinct from Lykos.
[ ] Charge telegraph/charge/recover reads at 1×.
[ ] Optional death-of-a-god frames are metadata-mapped if present.
```

## Integration notes

Needs grid-aware slicer and Ares boss sprite def. Keep glow pixel-clean; do not rely on alpha-smudged aura inside the sheet.


---

# B01 — Dawn / Morning Hot Gates 5-layer parallax

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## B01 — Dawn / Morning Hot Gates 5-layer parallax pack

**v14 status from first batch:** The generated Dawn set is successful and fixes the morning-readability problem. Keep the five 2048×512 layers. The next spec revision only needs two improvements: soften overly straight mountain ridge highlights and ensure the code tint does not re-darken the new art.

**Priority:** P1.

## Required production outputs

```text
public/assets/img/parallax/dawn/dawn_01_sky.png
public/assets/img/parallax/dawn/dawn_02_far_peaks.png
public/assets/img/parallax/dawn/dawn_03_main_mountains.png
public/assets/img/parallax/dawn/dawn_04_treeline.png
public/assets/img/parallax/dawn/dawn_05_foreground.png
metadata/dawn_parallax.json
previews/dawn_flattened_gameplay_910x512.png
previews/dawn_layers_3x_seam_check.png
qa/dawn_seam_report.json
source/dawn_parallax.aseprite or source/dawn_parallax.psd
```

## Engine target

```text
layer count: 5
layer dims: 2048×512 each
scroll factors: 0.10 / 0.20 / 0.35 / 0.60 / 0.85
layer 1: opaque
layers 2–5: transparent above content
use for: Acts 1, 3, 5 morning levels
```

## First-batch review fixes baked in

```text
[ ] Keep bright blue-pink dawn sky and pale gold low sun.
[ ] Keep readable combat lane.
[ ] Soften/irregularize straight diagonal mountain ridge highlights; avoid origami/ruler-straight rock facets.
[ ] Keep seam diff effectively zero.
[ ] Check LevelBackground morning tint so it does not re-darken the new art.
[ ] Submit layers, not only B01_dawn_preview.png.
```

## Market/reference research notes

| candidate/source | license | useful for | reuse plan | risk/verdict |
|---|---|---|---|---|
| Ansimuz Mountain Dusk Parallax | CC0 | layered/seamless mountain parallax structure | Safe structural base; repaint from dusk to dawn | Best primary anchor; do not keep dusk/moon mood. |
| Ansimuz Parallax Forest | CC BY 4.0 / free commercial use with credit appreciated | treeline and layer separation | Secondary reference; credit if used | Forest can look generic; repaint to Greek mountain pass. |
| Kenney Background Elements Redux | CC0 | simple sun/cloud/bird utility shapes | Optional small elements, heavily repainted | Style is cleaner/vector-like; do not dominate. |
| CraftPix/free-game-assets mountain packs | restrictive freebie license | mood/composition study | Visual reference only | Do not place raw/modified files in public/assets/img; do not feed into AI workflows. |
```

## FULL PASTEABLE PROMPT

```text
Create the final production Dawn / Morning Hot Gates parallax background set for Angry Spartan.

DELIVERABLES:
Five separate PNG layers, each exactly 2048×512 px, RGBA:
1. public/assets/img/parallax/dawn/dawn_01_sky.png
2. public/assets/img/parallax/dawn/dawn_02_far_peaks.png
3. public/assets/img/parallax/dawn/dawn_03_main_mountains.png
4. public/assets/img/parallax/dawn/dawn_04_treeline.png
5. public/assets/img/parallax/dawn/dawn_05_foreground.png
Also deliver metadata/dawn_parallax.json, a 3× seam-check preview, a flattened 910×512 gameplay preview, QA seam report, and editable source file.

SCENE:
A bright dawn at the Hot Gates / Thermopylae. Bronze-age Sparta entering myth. Pale gold sunrise, blue-pink sky, valley mist, bronze and steel mountain faces, sparse Mediterranean mountain vegetation, broken shields and spears near the foreground. It must clearly fix the game issue where morning looks dark/night-like.

LAYER RULES:
Layer 1 sky, scroll 0.10: opaque blue-pink dawn gradient, pale gold low sun, soft haze.
Layer 2 far peaks, scroll 0.20: transparent above peaks, faint distant mountains, mist, low contrast.
Layer 3 main mountains, scroll 0.35: transparent above mountains, bronze/steel Thermopylae mountain pass. Ridge highlights must be irregular and natural, not ruler-straight diagonal origami facets.
Layer 4 treeline, scroll 0.60: transparent above treeline, sparse pines/olive shrubs, ridges, tiny banners/spears.
Layer 5 foreground, scroll 0.85: transparent above foreground, dark rocks, cracked earth, grass tufts, broken round shields, discarded spears, dust. Keep combat lane clean.

STYLE:
Detailed hard-edged pixel art. No smooth illustration. Upper-left low sun lighting. Warm highlights, cool steel shadows. Banded/dithered sky is allowed; no blurry gradients. Use the game palette anchors: #b9cdf0 sky, #f0d878 bright gold, #c9a227 gold, #8a6d3b bronze, #9aa3ad steel, #e8e0cf haze, #0a0a0c darkest silhouette, #b3202a small Spartan red accents.

SEAMLESS REQUIREMENT:
Every layer must tile horizontally. The seam at x=0/2048 must have no vertical line, no color jump, no cut mountain ridge, and no cut tree/rock unless it continues exactly on the opposite edge. Provide a 3× tiled preview.

ENGINE READABILITY:
Characters fight mostly in the bottom lane. Do not put noisy high-contrast details behind the player/enemies. The flattened 910×512 preview must show strong morning readability without hiding characters, arrows, health bars, or hit sparks.

NEGATIVE PROMPT:
night scene, moon, purple dusk, generic green forest, tropical jungle, sci-fi ruins, smooth vector illustration, photorealistic mountains, blurry background, non-seamless edges, single flattened image only, harsh ruler-straight mountain highlight lines, characters, enemies, UI, watermark, text, logo.
```

## Acceptance checklist

```text
[ ] All 5 production layer PNGs are present, not only a preview.
[ ] Every layer is exactly 2048×512.
[ ] Layer 1 opaque; layers 2–5 transparent above art.
[ ] 3× seam preview shows no seam.
[ ] Mountain ridges are natural/irregular, not straight geometric streaks.
[ ] Flattened gameplay preview reads as morning.
[ ] Code note added: neutralize/re-check morning tint in LevelBackground.ts.
```

## Integration notes

Wire as a new `dawn` parallax set for Acts 1/3/5. Also review the existing morning tint; art can be correct and still become too dark if the code tint remains aggressive.


---

# B02 — Dusk March 5-layer parallax

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B02 — Dusk March 5-layer parallax pack

**Status:** optional P2, missing distinct Act II background.
**Priority:** P2.
**Files:** `dusk_01_sky.png` through `dusk_05_foreground.png`, `2048×512` each.

**Market reference:** MR-ENV-01 can be reused structurally because it already suits dusk; repaint into Spartan/Persian march setting.

**FULL PASTEABLE PROMPT:**

```text
Create a five-layer seamless pixel-art parallax background set for Angry Spartan Act II: Dusk March.

Output five PNG layers, each 2048×512 px, RGBA, seamless horizontal loop:
1. dusk_01_sky.png — opaque purple-orange dusk sky, low fading sun, no moon dominance.
2. dusk_02_far_peaks.png — far muted mountain silhouettes.
3. dusk_03_main_mountains.png — dusky pass and distant ridges.
4. dusk_04_treeline.png — marching-camp silhouettes, sparse trees, tents far back.
5. dusk_05_foreground.png — dry rocks, Persian banners, camp debris, extinguished torches, trampled dirt.

Scene mood:
A tense twilight march after battle. Purple dusk, bronze dust, Persian army presence hinted by distant banners and camp shapes. This must not be a copy of the morning set with a color filter; composition and props should be unique.

Style:
Hard-edged pixel art, warm horizon light, cool purple shadows, readable combat lane. Use the Angry Spartan palette with restrained reds/golds.

Output extras:
3× seam-check previews and 910×512 gameplay flatten.

NEGATIVE PROMPT: bright morning, moonlit gothic castle, generic forest, smooth digital painting, sci-fi, blurry gradients, non-seamless edges, characters, UI, watermark, text.
```

**Acceptance checklist:** seamless, distinct from Dawn, readable lower third, five true layers.

**Integration notes:** map to Act II / dusk mood if per-act backgrounds are added.

---



---

# B03 — Field of Immortals 5-layer parallax

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B03 — Field of Immortals 5-layer parallax pack

**Status:** missing P2 Act III environment.
**Priority:** P2.

**Files:** `immortals_01_sky.png` through `immortals_05_foreground.png`, `2048×512` each.

**Market reference:** MR-ENV-01 for mountains, MR-ENV-03 for battlefield props density. Historical enemy palette from HIST-PERSIA-01/02.

**FULL PASTEABLE PROMPT:**

```text
Create a five-layer seamless pixel-art parallax background set for Angry Spartan Act III: Field of Immortals.

Output five PNG layers, each 2048×512 px, RGBA, seamless horizontal loop:
1. immortals_01_sky.png — opaque dusty late-afternoon sky with bronze haze.
2. immortals_02_far_peaks.png — distant pale battlefield hills.
3. immortals_03_main_mountains.png — main ridge and battlefield slopes with ruined standards.
4. immortals_04_treeline.png — broken Persian formations, dead trees, spear rows, distant shields.
5. immortals_05_foreground.png — bone piles, broken weapons, cracked earth, fallen banners, ravens perched on debris.

Scene mood:
A battlefield after a brutal clash with Persian Immortals. It should feel ancient, dusty, and dangerous, but not visually noisy behind the player.

Style:
Hard-edged pixel art, upper-left light, bronze dust, cool shadows, strong silhouette. Keep gore minimal/stylized; use bones, broken weapons, and standards more than blood.

Output extras:
3× seam previews, flattened gameplay preview, separate optional ravens detail sprites if useful.

NEGATIVE PROMPT: modern battlefield, guns, tanks, high gore, smooth painting, photorealism, anime background, non-seamless edges, characters fighting in the background, watermark, text.
```

**Acceptance checklist:** battlefield identity clear, tileable, not too noisy, layers separate.

**Integration notes:** map to Act III if per-act background key is added.

---



---

# B04 — The Wrath Behind 5-layer parallax

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B04 — The Wrath Behind 5-layer parallax pack

**Status:** missing P2/P1 if race hazard needs context.
**Priority:** P2, but pairs with race hazard.

**Files:** `wrath_01_sky.png` through `wrath_05_foreground.png`, `2048×512` each.

**Market reference:** MR-ENV-01 mountain layering; MR-VFX-01 for ember/dust shapes reference.

**FULL PASTEABLE PROMPT:**

```text
Create a five-layer seamless pixel-art parallax background set for Angry Spartan Act IV: The Wrath Behind.

Output five PNG layers, each 2048×512 px, RGBA, seamless horizontal loop:
1. wrath_01_sky.png — opaque smoky dusk sky, ash haze, orange cracks on horizon.
2. wrath_02_far_peaks.png — distant collapsing mountains, ash clouds.
3. wrath_03_main_mountains.png — unstable cliffs, falling-rock silhouettes, cracked ridges.
4. wrath_04_treeline.png — broken trees, dust clouds, boulders, debris trails.
5. wrath_05_foreground.png — cracked running ground, loose stones, glowing fissures, scattered rock chunks.

Scene mood:
A mountain collapsing behind the player during the race/hazard level. It must communicate urgency without hiding the player or hurdle blocks.

Style:
Hard-edged pixel art, dark red-brown shadows, orange ember highlights, dusty silhouettes. Keep foreground combat lane readable.

Output extras:
3× seam previews, flattened gameplay preview, separate optional falling-rock props.

NEGATIVE PROMPT: lava platformer cliché, sci-fi explosion, smooth smoke painting, fully black foreground, unreadable clutter, non-seamless edges, characters, UI, watermark, text.
```

**Acceptance checklist:** danger mood clear, not overly noisy, pairs with hazard wall, seamless.

**Integration notes:** use with race hazard wall in Act IV.

---



---

# B05 — Gates of Olympus 5-layer parallax

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B05 — Gates of Olympus 5-layer parallax pack

**Status:** missing P2 final-act environment.
**Priority:** P2.

**Files:** `olympus_01_sky.png` through `olympus_05_foreground.png`, `2048×512` each.

**Market reference:** MR-ENV-03 for ruins/props density, MR-UI-01 for divine-gold ornament shapes if needed.

**FULL PASTEABLE PROMPT:**

```text
Create a five-layer seamless pixel-art parallax background set for Angry Spartan Act V: Gates of Olympus.

Output five PNG layers, each 2048×512 px, RGBA, seamless horizontal loop:
1. olympus_01_sky.png — opaque divine sky, pale gold clouds, high-altitude blue.
2. olympus_02_far_peaks.png — distant Olympus peaks, cloud sea.
3. olympus_03_main_mountains.png — marble cliffs, ruined stairways, divine gate silhouette.
4. olympus_04_treeline.png — marble columns, braziers, statues, broken temples in midground.
5. olympus_05_foreground.png — cracked marble floor edge, gold fragments, fallen columns, ritual marks.

Scene mood:
Final approach to Olympus. Mythic, solemn, bright-gold divine atmosphere, but still dangerous. Ares will fight here, so the background must not steal the red/gold boss silhouette.

Style:
Hard-edged pixel art, high-detail marble and gold accents, cool blue shadows, warm divine rim light. Keep combat lane clean.

Output extras:
3× seam previews, flattened gameplay preview, optional separate braziers/statue props.

NEGATIVE PROMPT: heaven cartoon clouds, sci-fi temple, smooth digital painting, neon fantasy, overly white background washing out characters, non-seamless edges, UI, watermark, text.
```

**Acceptance checklist:** Olympus identity clear, Ares remains readable, seamless layers, no white washout.

**Integration notes:** map to Act V / final boss arena.

---



---

# B06 — Parallax detail elements

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B06 — Parallax detail elements pack

**Status:** missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/parallax/details/sun.png
public/assets/img/parallax/details/moon.png
public/assets/img/parallax/details/cloud_01.png
public/assets/img/parallax/details/cloud_02.png
public/assets/img/parallax/details/cloud_03.png
public/assets/img/parallax/details/bird_flock.png
```

**Market reference:** MR-ENV-01 and MR-ENV-02 for clouds/sun placement; Kenney can be shape reference but repaint.

**FULL PASTEABLE PROMPT:**

```text
Create a small pixel-art parallax detail-element pack for Angry Spartan backgrounds.

Output transparent PNG files:
- sun.png, 128×128, pale gold dawn sun with pixel-dithered edge.
- moon.png, 128×128, muted bone moon for dusk, not too bright.
- cloud_01.png, cloud_02.png, cloud_03.png, each 256×96, soft but pixel-banded clouds/haze shapes.
- bird_flock.png, 128×64, tiny dark bird silhouettes in 2–3 clusters.

Style:
Hard-edged pixel art with controlled dithering. Match the background palette. These must be subtle parallax accents, not gameplay objects.

Output extras:
A preview showing elements placed on dawn/dusk backgrounds.

NEGATIVE PROMPT: photorealistic clouds, smooth blur, giant birds, cartoon sun face, UI icon style, watermark, text.
```

**Acceptance checklist:** transparent, subtle, usable over backgrounds, no attention steal.

**Integration notes:** optional decorative layer; can be baked into parallax layers or spawned as separate sprites.

---



---

# B07 — Ground tile set: five acts

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B07 — Ground tile set pack: five acts

**Status:** missing; current ground is flat vector rectangle.
**Priority:** P2.

**Files:**

```text
public/assets/img/tiles/act1_ground.png
public/assets/img/tiles/act2_ground.png
public/assets/img/tiles/act3_ground.png
public/assets/img/tiles/act4_ground.png
public/assets/img/tiles/act5_ground.png
```

**Dimensions:** each seamless horizontal ground band `1024×128`, top 24 px visually important; top aligns to ground y=452.

**Market reference:** MR-TILE-01 for modular tile thinking; MR-ENV-03 for gothic stone/prop style.

**FULL PASTEABLE PROMPT:**

```text
Create five seamless pixel-art ground-band tiles for Angry Spartan, one per act.

Output five transparent/opaque PNG ground bands, each 1024×128 px, horizontally seamless. The top edge is the walkable surface and must align clearly with gameplay ground y=452. The bottom can fade into darker soil/stone but should not be transparent unless specified.

Files:
- act1_ground.png: Hot Gates rock/earth, dry stone, sparse grass, bronze dust.
- act2_ground.png: dusk march dirt, trampled soil, small camp debris.
- act3_ground.png: battlefield dirt/bone fragments, broken weapons, dusty earth.
- act4_ground.png: cracked collapsing rock, glowing fissure hints, loose stones.
- act5_ground.png: cracked marble/stone, gold chips, divine ruin fragments.

Style:
Hard-edged pixel art, readable top collision line, no noisy clutter. Use upper-left light and cool underside shadows. Each band must tile with no seam.

Output extras:
3× tiled seam preview and gameplay mock preview.

NEGATIVE PROMPT: platformer grassland generic, neon lava everywhere, modern road, photorealistic dirt texture, blurry noise, non-seamless edge, UI, watermark, text.
```

**Acceptance checklist:** seamless, top edge readable, act themes distinct, not too noisy.

**Integration notes:** draw as sprites instead of `Graphics` fills.

---



---

# B08 — Platform tile kit: caps/middles/edges for five acts

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B08 — Platform tile kit: caps/middles/edges for five acts

**Status:** missing; current platforms are flat rectangles.
**Priority:** P2.

**Files:** 15 main platform tiles plus 20 edge/corner caps.

```text
public/assets/img/tiles/act1_platform_left.png
public/assets/img/tiles/act1_platform_mid.png
public/assets/img/tiles/act1_platform_right.png
... repeat for acts 2–5
public/assets/img/tiles/act1_corner_tl.png etc.
```

**Dimensions:** 32×24 or 64×24 modular cells; keep middle tile horizontally repeatable.

**Market reference:** MR-TILE-01 for modular platform format; MR-ENV-03 for detail style.

**FULL PASTEABLE PROMPT:**

```text
Create a modular pixel-art platform tile kit for Angry Spartan.

Output per act:
- left cap, middle repeat tile, right cap; each 64×24 px.
- four corner/detail caps per act; each 32×24 px.
Total: 35 PNG files.

Act themes:
1. Hot Gates: dry rock slab, bronze dust, small grass.
2. Dusk March: dark soil/wood support, camp debris.
3. Field of Immortals: battlefield stone, bone chips, broken metal.
4. Wrath Behind: cracked rock, ember fissure details.
5. Olympus: marble slab, gold cracks, divine ruin marks.

Style:
Hard-edged pixel art, clean collision silhouette, top surface readable, underside darker. Middle tile must repeat horizontally without seam. Do not add tall props that would confuse collision.

Output extras:
Preview platforms at widths 150, 180, and 220 px using left/mid/right assembly.

NEGATIVE PROMPT: giant decorative props blocking platform read, non-repeatable middle tile, smooth vector tiles, photorealistic texture, neon clutter, UI text, watermark.
```

**Acceptance checklist:** middle tile repeats, collision top readable, act variants distinct.

**Integration notes:** platform renderer should use left/mid/right based on platform rect width.

---



---

# B09 — Race hurdle / rock-debris block

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B09 — Race hurdle / rock-debris block pack

**Status:** missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/tiles/race_hurdle_01.png ... race_hurdle_06.png
```

**Dimensions:** each roughly 36–42 px wide, 56–74 px tall.

**Market reference:** MR-ENV-03 for debris props; MR-TILE-01 for pixel platform object readability.

**FULL PASTEABLE PROMPT:**

```text
Create six pixel-art race hurdle / rock-debris obstacle sprites for Angry Spartan Act IV.

Output six transparent PNGs:
- race_hurdle_01.png through race_hurdle_06.png
Each should be roughly 36–42 px wide and 56–74 px tall. The bottom sits on the ground. These are collision obstacles in the race level.

Design:
Cracked mountain debris, fallen rock slabs, broken column chunks, splintered shields, and sharp stones. Use Act IV collapsing-mountain palette: dark rock, bronze dust, muted orange fissure highlights. Each variant must have a distinct silhouette so repeated obstacles do not look copied.

Style:
Hard pixel art, upper-left light, strong silhouette, readable at speed. No tiny noisy details.

Output extras:
A 1× contact sheet and gameplay mock with the player jumping over them.

NEGATIVE PROMPT: generic wooden hurdle, modern traffic barrier, spikes too thin to read, neon lava block, smooth 3D rock, blurry texture, cropped base, watermark, text.
```

**Acceptance checklist:** six distinct silhouettes, correct size range, readable collision base.

**Integration notes:** replace Level 4 hurdle rectangles with sprites.

---



---

# B10 — Act props: decorative non-collision set dressing

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B10 — Act props pack: decorative non-collision set dressing

**Status:** missing.
**Priority:** P2.

**Files:** 38 prop sheets / ~46 frames; grouped by act.

**Market reference:** MR-ENV-03 as prop density/style reference; MR-TILE-01 for simple object silhouettes.

**FULL PASTEABLE PROMPT:**

```text
Create a decorative non-collision prop pack for Angry Spartan, split by act.

Output transparent PNG props. Keep each prop readable at 1× and sized for a 910×512 game view. Props are decorative only and should not look like collision objects unless explicitly marked.

Act 1 — Hot Gates, 8 props:
rocks, broken round shields, spears stuck in ground, torn Spartan banner, skulls, dry grass clump, small cairn, cracked bronze helmet.

Act 2 — Dusk March, 8 props / 10 frames:
campfire 3-frame loop, tents, march banners, fallen corpses as stylized silhouettes, torch 2-frame loop, supply crate, spear rack, extinguished coals.

Act 3 — Field of Immortals, 8 props:
bone piles, broken Persian wicker shields, snapped spears, dead standards, ravens, helmet fragments, arrow bundles, cracked battlefield marker.

Act 4 — The Wrath Behind, 6 props / 8 frames:
falling rock 2-frame variant, ground cracks, dust mound, debris pile, ember crack, collapsing cliff shard.

Act 5 — Gates of Olympus, 8 props / 12 frames:
marble columns, broken statue heads, braziers 3-frame loop, divine statue fragment, gold-inlaid ruin, marble steps, cracked altar, cloud-lit stone arch piece.

Style:
Hard-edged pixel art, upper-left light, same palette family as backgrounds. Do not over-saturate. No prop should hide player/enemy silhouettes.

Output extras:
A per-act prop contact sheet and a mock placement sheet for each act.

NEGATIVE PROMPT: modern props, sci-fi crates, photorealistic objects, gore-heavy corpses, too much blood, smooth vector art, UI icons, watermark, text.
```

**Acceptance checklist:** act identity clear, props not collision-confusing, animated props loop cleanly.

**Integration notes:** decorative renderer or simple sprite placement list required.

---



---

# B11 — Race hazard wall and ember edge

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B11 — Race hazard wall and ember edge pack

**Status:** missing; current hazard is vector dark-red zone + flicker.
**Priority:** P1/P2.

**Files:**

```text
public/assets/img/hazards/race_hazard_wall.png
public/assets/img/hazards/race_hazard_edge.png
public/assets/img/hazards/race_ember_particles.png
```

**Dimensions:** wall `256×512` seamless vertical; edge strip `64×512` with 5 frames as horizontal strip or separate frames; particles 4 small frames.

**Market reference:** MR-VFX-01 for ember/particle shapes; B04 environment mood.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art race hazard wall pack for Angry Spartan Act IV.

Output:
1. race_hazard_wall.png — 256×512 px, seamless vertically, dark-red collapsing mountain/dust wall texture.
2. race_hazard_edge.png — animated leading edge, 5 frames, each 64×512 px, horizontal strip, transparent background. Bright orange ember edge, sharp readable death boundary.
3. race_ember_particles.png — 4 small ember particle frames, each 24×24 px, horizontal strip.

Design:
This is the death line chasing the player. It must read as “stay left of it / death hazard” instantly. Use dark red-brown smoke, jagged collapsing rock silhouettes, glowing orange-hot leading edge, flying embers.

Style:
Hard-edged pixel art with controlled glow. Keep the leading edge bright enough to read, but do not wash out the scene.

Output extras:
An animated GIF showing the edge loop and a gameplay mock with player, obstacles, and hazard.

NEGATIVE PROMPT: flat red rectangle, lava waterfall cliché, smooth smoke painting, full-screen explosion, unreadable noisy wall, soft blur, watermark, text.
```

**Acceptance checklist:** leading edge readable, loops vertically/animates cleanly, not too bright.

**Integration notes:** replace vector hazard fill/edge with sprites, retain collision logic.

---



---

# B12 — Checkpoint, gate, and arena marker

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## B12 — Checkpoint, gate, and arena marker pack

**Status:** missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/markers/checkpoint_idle.png
public/assets/img/markers/checkpoint_activated.png
public/assets/img/markers/level_gate.png
public/assets/img/markers/boss_arena_left.png
public/assets/img/markers/boss_arena_right.png
```

**Market reference:** MR-ENV-03 for gothic props; HIST-GREEK-01 for Spartan banners/shields.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art marker pack for Angry Spartan levels.

Output transparent PNGs:
- checkpoint_idle.png, 64×96: unlit Spartan banner/stone marker.
- checkpoint_activated.png, 64×96: same marker activated with gold light and red cloth movement.
- level_gate.png, 160×160: ancient stone/bronze gate marker.
- boss_arena_left.png, 96×192: left arena boundary pillar/banner.
- boss_arena_right.png, 96×192: right arena boundary pillar/banner.

Design:
Bronze-age Spartan/Greece materials: stone, bronze, red cloth, gold trim. Boss arena markers should look ceremonial and threatening, not UI signs.

Style:
Hard pixel art, upper-left light, clean silhouettes, transparent background.

Output extras:
1× preview with player scale and per-act recolor variants if possible.

NEGATIVE PROMPT: modern checkpoint flag, neon signs, text labels, sci-fi gate, smooth vector icons, watermark.
```

**Acceptance checklist:** scale works beside player, activated state obvious, no text dependence.

**Integration notes:** optional gameplay/state marker rendering.

---



---

# C01 — Arrow projectile and trail

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C01 — Arrow projectile and trail pack

**Status:** current arrow is vector-drawn; orphaned `arrow.png` is oversized.
**Priority:** P1.

**Files:**

```text
public/assets/img/projectiles/arrow.png
public/assets/img/projectiles/arrow_trail.png
```

**Dimensions:** `arrow.png` about `48×12`; optional trail `48×12` or `64×16`.

**Market reference:** HIST-PERSIA-01 for bow/arrows; MR-ICON-01 only for arrow icon silhouette reference.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art projectile arrow pack for Angry Spartan.

Output transparent PNGs:
- arrow.png: 48×12 px, points exactly to +X/right at 0 degrees. The engine will rotate it along the projectile arc.
- arrow_trail.png: optional 64×16 px, transparent, subtle motion trail pointing +X.

Design:
Ancient Persian arrow: dark wooden shaft, small bronze/steel tip, red/bone fletching, 1px dark outline so it reads over both dawn and dusk backgrounds. No baked arc. No multiple arrows in the same file unless as clearly separated frames.

Style:
Hard pixel art, high contrast, no glow except tiny tip highlight.

Output extras:
Preview arrow over dawn, dusk, battlefield, and Olympus backgrounds.

NEGATIVE PROMPT: modern arrow icon, crossbow bolt, bullet, missile, huge spear-sized arrow, curved trajectory baked into image, soft glow trail, blur, watermark, text.
```

**Acceptance checklist:** 48×12-ish, points right, readable over all backgrounds, no arc baked in.

**Integration notes:** replace `Arrow.ts` vector draw with sprite rotated by velocity.

---



---

# C02 — Held weapon and shield fallback

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C02 — Held weapon and shield fallback pack

**Status:** orphaned `spear.png` exists but unused/oversized; procedural rigs draw weapons.
**Priority:** P2.

**Files:**

```text
public/assets/img/weapons/spear.png
public/assets/img/weapons/sword.png
public/assets/img/weapons/bow.png
public/assets/img/weapons/club.png
public/assets/img/weapons/round_gold_shield.png
public/assets/img/weapons/bronze_shield.png
```

**Dimensions:** each grip-anchored, transparent, points +X where applicable; shields centered.

**Market reference:** HIST-GREEK-01 for spear/shield, HIST-PERSIA-01 for bow/sword/wicker shield.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art held weapon and shield fallback pack for Angry Spartan procedural rigs.

Output transparent PNGs:
- spear.png, 96×16, points +X, grip anchor near x=24.
- sword.png, 64×20, points +X, bronze/steel blade and dark handle.
- bow.png, 64×96, vertical recurved bow, Persian style, transparent.
- club.png, 96×32, heavy wooden club/maul, points +X.
- round_gold_shield.png, 64×64, bronze/gold Spartan round shield with boss/rim.
- bronze_shield.png, 64×64, darker bronze/wood/wicker shield variant.

Style:
Hard-edged pixel art, upper-left light, 1px dark outline, 4-step material ramps. These are fallback weapons; main character sheets already include weapons in-frame.

Output extras:
Anchor-point guide image showing grip points.

NEGATIVE PROMPT: modern firearms, giant fantasy swords, sci-fi weapons, smooth vector icons, photoreal metal, cropped handles, inconsistent scale, watermark, text.
```

**Acceptance checklist:** each asset has correct anchor, transparent, pixel-clean, scale sensible.

**Integration notes:** optional fallback for `CharacterRig`; not needed for sprite-sheet characters.

---



---

# C03 — Health orb pickup

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C03 — Health orb pickup pack

**Status:** `red-orb.png` exists but huge/unused; `HealthPickup.ts` draws vector orb.
**Priority:** P2/P1 if game-feel pass.

**Files:**

```text
public/assets/img/items/health_orb.png
```

**Dimensions:** 6-frame horizontal strip, `32×32` cells; total `192×32`.

**Market reference:** MR-VFX-01 for glow/pulse; MR-ICON-01 for heart/orb silhouette reference if needed.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art health pickup orb sprite strip for Angry Spartan.

Output one transparent PNG horizontal strip:
health_orb.png — 6 frames, each 32×32 px, total 192×32 px.

Design:
A glowing health orb pickup that restores health. Use clear healing readability. Recommended: red core to preserve current red-orb concept, with a small green healing glint or gold rim so it does not look like damage. Round orb, 1px rim, inner shine, small pulse/bob loop.

Animation:
6-frame loop: small pulse, highlight shift, slight vertical sparkle inside the cell but keep the orb centered. Do not move the baseline outside the cell.

Style:
Hard pixel art with controlled glow. Transparent background. Use #e23b46, #d03b2c, #f0d878, optional #4caf50 healing accent.

Output extras:
GIF loop and 1× preview over dark and bright backgrounds.

NEGATIVE PROMPT: huge 600×600 orb, smooth radial gradient, blurry glow cloud, coin, fireball, blood drop, text, icon-only flat vector, watermark.
```

**Acceptance checklist:** 6 frames, 32×32 cells, readable as pickup, loops cleanly.

**Integration notes:** wire existing `Tex.orb` or new `health_orb` into `HealthPickup.ts`.

---



---

# C04 — Core combat VFX

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C04 — Core combat VFX pack

**Status:** particles are code-drawn colored squares.
**Priority:** P1/P2.

**Files:**

```text
public/assets/img/vfx/light_hit_spark.png
public/assets/img/vfx/heavy_hit_impact.png
public/assets/img/vfx/block_clang.png
public/assets/img/vfx/death_burst.png
```

**Dimensions:** small strips, cells `64×64` recommended.

**Market reference:** MR-VFX-01 for burst layouts; Game-icons only for shape inspiration, not direct art.

**FULL PASTEABLE PROMPT:**

```text
Create a core combat VFX pixel-art strip pack for Angry Spartan.

Output transparent PNG horizontal strips:
- light_hit_spark.png: 4 frames, 64×64 cells, gold spark burst (#f0d878).
- heavy_hit_impact.png: 5 frames, 80×80 cells, larger gold/bronze impact with brief shock shape.
- block_clang.png: 4 frames, 64×64 cells, blue shield-clang flash (#3fa7d6) with small metal shards.
- death_burst.png: 5 frames, 80×80 cells, red burst (#e23b46) stylized, not gore-heavy.

Style:
Hard pixel art, bright core on transparent, additive-look without soft blur. Use star/spark clusters, shrinking fragments, no random square noise. Each strip should read when played for 100–160 ms.

Output extras:
GIF previews over dark, dawn, and Olympus backgrounds.

NEGATIVE PROMPT: smooth particle blur, smoke cloud only, realistic blood spray, giant explosion, soft radial gradient, white blob flash, watermark, text.
```

**Acceptance checklist:** readable in 4–5 frames, no massive glow, transparent, no square-noise look.

**Integration notes:** `Particles.ts` should play texture strips instead of square particles.

---



---

# C05 — Movement and player-state VFX

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C05 — Movement and player-state VFX pack

**Status:** missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/vfx/rage_aura.png
public/assets/img/vfx/charge_dust.png
public/assets/img/vfx/landing_dust.png
public/assets/img/vfx/orb_pickup_sparkle.png
```

**Dimensions:** cells `64×64` or `96×96` depending on effect.

**Market reference:** MR-VFX-01 for particle silhouettes; preserve game palette.

**FULL PASTEABLE PROMPT:**

```text
Create a player movement/state VFX pixel-art strip pack for Angry Spartan.

Output transparent PNG strips:
- rage_aura.png: 4-frame loop, 96×128 cells, orange/red aura that can overlay the player during rage.
- charge_dust.png: 4 frames, 64×32 cells, low ground dust trailing behind sprint/charge.
- landing_dust.png: 3 frames, 64×32 cells, short dust puff on landing.
- orb_pickup_sparkle.png: 4 frames, 64×64 cells, gold/green/red sparkle when health orb is collected.

Style:
Hard pixel art, controlled brightness, transparent background. Aura should not obscure the hero silhouette. Dust should stay low and horizontal.

Output extras:
GIF previews and overlay mock on Lykos.

NEGATIVE PROMPT: full-screen glow, smoke covering character, realistic dust simulation, blurry particles, neon sci-fi aura, watermark, text.
```

**Acceptance checklist:** subtle, readable, does not hide character, loops cleanly.

**Integration notes:** optional VFX hooks in player/rage/landing/pickup events.

---



---

# C06 — Boss/environment VFX

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## C06 — Boss/environment VFX pack

**Status:** missing.
**Priority:** P1/P2.

**Files:**

```text
public/assets/img/vfx/cyclops_shockwave.png
public/assets/img/vfx/race_embers.png
public/assets/img/vfx/arrow_impact.png
```

**Dimensions:** shockwave `128×64` cells × 6; embers `32×32` cells × 4; arrow impact `48×48` cells × 3.

**Market reference:** MR-VFX-01 for particles; B04 race mood for ember palette.

**FULL PASTEABLE PROMPT:**

```text
Create a boss/environment VFX pixel-art strip pack for Angry Spartan.

Output transparent PNG strips:
- cyclops_shockwave.png: 6 frames, 128×64 cells, brown/bronze dust plume and ground shockwave spreading from impact point.
- race_embers.png: 4 frames, 32×32 cells, orange embers for the race hazard wall.
- arrow_impact.png: 3 frames, 48×48 cells, tiny wood/metal hit spark when arrow hits.

Style:
Hard pixel art, bright cores and dust clusters. Keep shockwave low to the ground. No soft smoke. Use #8a6d3b, #ff7a18, #f0d878, #0a0a0c.

Output extras:
GIF previews over relevant backgrounds.

NEGATIVE PROMPT: giant explosion, smooth blur, realistic smoke sim, full-screen dust, unrelated magic circles, watermark, text.
```

**Acceptance checklist:** event-specific, short loops, transparent, low visual clutter.

**Integration notes:** trigger from Cyclops special, race hazard, and arrow hit events.

---



---

# D01 — HUD bar kit

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## D01 — HUD bar kit pack

**Status:** orphaned bar PNGs are mismatched; HUD currently draws vector bars.
**Priority:** P1.

**Files:**

```text
public/assets/img/ui/hp_bar_frame.png
public/assets/img/ui/hp_bar_fill.png
public/assets/img/ui/stamina_bar_frame.png
public/assets/img/ui/stamina_bar_fill.png
public/assets/img/ui/rage_bar_frame.png
public/assets/img/ui/rage_bar_fill.png
public/assets/img/ui/rage_bar_active_overlay.png
public/assets/img/ui/enemy_hp_frame.png
public/assets/img/ui/enemy_hp_fill.png
public/assets/img/ui/boss_bar_frame.png
public/assets/img/ui/boss_bar_fill.png
public/assets/img/ui/q_prompt.png
```

**Dimensions:** player bars ~`200×24`; enemy HP `40×6`; boss bar `600×28`.

**Market reference:** MR-UI-01 for RPG frame/panel structure; MR-ICON-01 for simple prompt shape; repaint to game palette.

**FULL PASTEABLE PROMPT:**

```text
Create a coherent pixel-art HUD bar kit for Angry Spartan.

Output transparent PNGs:
- hp_bar_frame.png / hp_bar_fill.png: 200×24, bronze/gold frame, HP fill green with red low-health variant or gradient-ready fill.
- stamina_bar_frame.png / stamina_bar_fill.png: 200×24, matching frame, blue fill.
- rage_bar_frame.png / rage_bar_fill.png / rage_bar_active_overlay.png: 200×24, orange/red fill, active glow overlay.
- enemy_hp_frame.png / enemy_hp_fill.png: 40×6, tiny readable floating enemy HP bar.
- boss_bar_frame.png / boss_bar_fill.png: 600×28, ornate final-boss-ready gold/bronze frame.
- q_prompt.png: 32×32 or 48×32, readable key prompt frame for rage activation.

Style:
Bronze-age UI, gold/bronze edges, dark inner backing, hard pixel art, no smooth vector. All bars must feel like one kit. Use 9-slice-friendly frames: corners, straight repeatable edges, clear fill area.

Output extras:
HUD mock at 910×512 showing HP/STA/RAGE, enemy bar, and boss bar together.

NEGATIVE PROMPT: modern flat UI, mobile glossy buttons, sci-fi HUD, inconsistent bar heights, massive glow, soft gradients, text baked into bars except Q prompt, watermark.
```

**Acceptance checklist:** coherent kit, scaling-friendly, enemy bar readable, no mismatched heights.

**Integration notes:** update `Bar.ts` / HUD drawing and fix enemy HP y-offset when wiring.

---



---

# D02 — Key prompt icons

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## D02 — Key prompt icons pack

**Status:** missing.
**Priority:** P2.

**Files:** 12 icons: `key_A.png`, `key_D.png`, `key_W.png`, `key_J.png`, `key_K.png`, `key_Ctrl.png`, `key_Shift.png`, `key_Q.png`, `key_Esc.png`, `key_Enter.png`, `key_Space.png`, `key_M.png`.

**Dimensions:** `32×32` for most; `64×32` for Space/Enter/Shift/Ctrl.

**Market reference:** MR-UI-02 (Kenney Input Prompts, CC0, 64×64, keyboard/mouse/controller glyphs) is the best base/reference.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art keyboard prompt icon pack for Angry Spartan.

Output transparent PNG files:
A, D, W, J, K, Ctrl, Shift, Q, Esc, Enter, Space, M.

Sizes:
- Single keys: 32×32 px.
- Wide keys: Ctrl, Shift, Enter, Space: 64×32 px.

Design:
Bronze/dark stone keycaps with gold rim, bone/cream glyphs, subtle dark inner shadow. Must be readable at 1× on the HUD. Keep text/glyph centered. Use consistent padding.

Style:
Hard pixel art, no soft vector. UI must match the HUD bar kit.

Output extras:
A contact sheet showing all icons on dark, dawn, and pause-menu backgrounds.

NEGATIVE PROMPT: Windows keyboard screenshot, modern glass keyboard, glossy mobile button, illegible letters, inconsistent padding, soft blur, watermark.
```

**Acceptance checklist:** all labels readable, sizes consistent, matches HUD style.

**Integration notes:** can replace text prompts or support input tutorial overlays.

---



---

# D03 — HUD panels, toast, cursor, and menu small elements

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## D03 — HUD panels, toast, cursor, and menu small elements pack

**Status:** missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/ui/score_panel.png
public/assets/img/ui/level_panel.png
public/assets/img/ui/menu_caret.png
public/assets/img/ui/toast_backing.png
public/assets/img/ui/banner_backing.png
```

**Market reference:** MR-UI-01 for frame structure; MR-ICON-01 for simple caret/banner shapes.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art HUD panel and small UI elements pack for Angry Spartan.

Output transparent PNGs:
- score_panel.png: 180×40, small bronze/dark panel for score.
- level_panel.png: 220×40, matching panel for act/level label.
- menu_caret.png: 24×24, gold spearhead/triangle caret.
- toast_backing.png: 360×56, 9-slice-friendly message backing.
- banner_backing.png: 480×80, red cloth/gold trim banner for major notifications.

Design:
Ancient bronze/gold UI with dark backing and red cloth accents. Keep text areas empty; fonts are rendered by engine.

Style:
Hard pixel art, consistent 1px/2px outlines, upper-left highlights, no modern glossy UI.

Output extras:
Mock screen at 910×512 showing panels with placeholder engine text.

NEGATIVE PROMPT: baked text, modern flat UI, sci-fi panels, excessive ornament blocking readability, smooth vector, watermark.
```

**Acceptance checklist:** text-safe, 9-slice-friendly where needed, visually coherent with bars.

**Integration notes:** wire into HUD/menu scenes as sprites under engine text.

---



---

# D04 — Title, menu buttons, difficulty icons, story card frame

> **Self-contained spec.** Everything an artist or AI tool needs is in this file. Part of the Angry Spartan asset set; the master index is `INDEX.md`.

---

## Engine contract (must obey)

The live character slicer reads a **single horizontal strip from row 0 only** (`y` hardcoded to 0). Cell size is fixed per character. Anchor = horizontally centered, **feet on the cell's bottom edge**. Do **not** upscale humanoid cell sizes to "fix pixelation" — that's a renderer issue, not a slicing license.

| Asset family | Cell | Format | Notes |
|---|---:|---|---|
| Spartan-family humanoids | `97×134` | strip | spartan, swordsman, shieldbearer, shade, ally, brasidas |
| Archer | `97×134` | strip | wired; redraw/extend |
| Brute | `160×139` | strip | wired; redraw/extend |
| Immortal | `190×136` | strip | wired; redraw/extend |
| Wolf | `220×140` | strip **or grid** | see per-pack note re: 4096px limit |
| Bosses | grid `cols×rows` | grid | **needs grid-aware slicer + new `SPRITE_DEFS`** |
| Parallax | 5 layers | seamless PNG | scroll factors `0.10 / 0.20 / 0.35 / 0.60 / 0.85` |

**Hard limit: any single sheet must be ≤ 4096 px wide (WebGL texture cap).** A strip that would exceed this must become a grid sheet.

**Path A (zero code):** single-row strip at the exact cell size above → drop-in.
**Path B (one-line change):** grid sheet (index left→right/top→bottom from 0) needs:
```ts
const cols = def.cols ?? Math.floor(base.source.width / def.fw);
frame: new Rectangle((i % cols) * def.fw, Math.floor(i / cols) * def.fh, def.fw, def.fh)
```

## Art direction

Bronze-age Sparta vs. Persia escalating into myth. Dark-fantasy, high-contrast, **silhouette-first** hand-pixel craft with real form modeling. Not a copy of any existing game.

Canonical palette: gold `#c9a227` · bright gold `#f0d878` · red `#b3202a` · bright red `#e23b46` · bronze `#8a6d3b` · bone `#e8e0cf` · steel `#9aa3ad` · dark/outline `#0a0a0c` · HP green `#4caf50` · HP red `#d03b2c` · stamina blue `#3fa7d6` · rage orange `#ff7a18`.

Every sprite: RGBA, transparent bg, **no baked drop shadow**, **hard pixel edges** (no AA sludge; Shade-ghosts use *flat uniform* alpha only), one committed **upper-left** light (cooler lower-right shadow), **4–5 step value ramps** per material, hue-shifted shadows/highlights, selective outline + 1px rim light on the lit edge, **feet baseline locked** across frames. **Animate from one locked master pose with onion-skinning — never generate each frame independently** (that causes the shattered-leg / drift defect).

## Standard deliverables (animated packs)
```text
public/assets/img/<asset>.png
metadata/<asset>.json      # cell, layout, frames, baseline, animations{}, palette[], notes
previews/<asset>_contact_sheet.png   # WITH frame numbers
previews/<asset>_animation.gif       # watched by a human at 1x
previews/<asset>_1x_dark_bg.png
source/<asset>.aseprite
```

## Universal negative prompt (append to every generation)
```text
NEGATIVE PROMPT: smooth vector art, photorealism, 3D render, plastic shading, airbrushed gradients, blurry edges, AI smudging, JPEG artifacts, random noise, detached limbs, inconsistent weapon size, changing face/helmet between frames, floating feet, vertical bob baked into frames, off-center anchor, cropped weapons, excessive glow, non-transparent character background, watermark, text, logo, modern firearms, modern clothing, sci-fi armor, Roman legionary costume, medieval European plate armor unless specified, copied copyrighted game character, Blasphemous character copy, Kratos copy.
```

## QA gate (a pack is NOT done until it passes)
**Animated:** correct cell size · transparent bg · hard-edge alpha (≤0.2% semi-transparent) · baseline locked ±1px · **zero stray specks in walk/run frames** · no weapon/shield/head/cape size drift · contact sheet has frame numbers · **GIF watched by a human at 1×** (catches pose validity — the one thing metrics miss) · metadata lists all frame ranges · license/source noted if a market asset was used.
Run `qa_sprite.py <sheet.png> <fw> <fh> "<walk_indices>"` (in the handoff bundle).
**Environment:** all layer files exist · correct dims · **seamless tiling verified with 3× preview** · lower combat lane readable · layers separated (not a flattened image) · no raw-source-art license problem.
**UI:** text areas empty unless text is the asset · 9-slice-friendly where it scales · pixel-clean at 1× · same palette/outline as HUD bars · readable over menu + gameplay.

## Licensing note
For AI generation, do **not** feed assets whose license forbids AI use/training (e.g. CraftPix, some itch packs). Safe direct sources are **CC0** (Ansimuz CC0 packs, Kenney CC0) and self-generated/repainted art. A public `public/assets/img/` exposes source PNGs — don't redistribute restricted source art there.

## v14 production addendum — mandatory for every generated pack

The first reviewed generation batch proved that the prompt structure is mostly working, but the spec must be stricter about **packaging, production files, and integration variants**.

### Required output package
Every submitted asset pack must contain actual production PNGs, not only GIFs or preview sheets:

```text
public/assets/img/...               # final game PNGs in the exact intended repo path
metadata/<asset>.json               # exact dimensions, cell size, layout, frame ranges, baseline, palette count, notes
previews/<asset>_contact_sheet.png   # 1× contact sheet with frame numbers
previews/<asset>_animation.gif       # 1× GIF for each important loop/state
qa/<asset>_qa.json                   # hard-alpha, baseline, speck, seam, and dimension checks
qa/<asset>_qa.md                     # human-readable QA summary
source/<asset>.aseprite              # preferred editable source; .psd accepted for environment art
LICENSE-SOURCES.md                   # all external references/base assets and exact license notes
```

### Rejection conditions
Reject the pack if any of these happen:

```text
[ ] Only GIFs/previews are delivered but the production PNG sheet/layers are missing.
[ ] A strip sheet is wider than 4096 px.
[ ] A grid sheet has no `cols`, `rows`, and frame-index metadata.
[ ] Animation GIF passes visually only because it is scaled or blurred; it must be watched at 1×.
[ ] The source uses restricted raw assets in public/assets/img without clear license permission.
[ ] CraftPix or other no-AI-use assets are used as AI input/training/reference-upload material.
[ ] A character changes costume/weapon proportions between frames.
```

### Market-search table required inside every future prompt handoff
Each asset pack must include a small market/reference table before the prompt:

```text
candidate/source | license | dimensions/format | useful for | reuse plan | risk | verdict
```

Use CC0 directly where possible. Use CC BY only with credit. Treat restricted packs as **visual reference only**, not as source PNGs in the public repo.


---

## D04 — Title, menu buttons, difficulty icons, story card frame pack

**Status:** menu background exists and is good; UI elements missing.
**Priority:** P2.

**Files:**

```text
public/assets/img/ui/title_logo.png
public/assets/img/ui/menu_button_normal.png
public/assets/img/ui/menu_button_selected.png
public/assets/img/ui/difficulty_normal_icon.png
public/assets/img/ui/difficulty_hard_icon.png
public/assets/img/ui/story_card_frame.png
```

**Market reference:** MR-UI-01 for button structure; MR-ENV-03 for gothic ornament density. Fonts already bundled; do not bake long text.

**FULL PASTEABLE PROMPT:**

```text
Create a pixel-art menu UI pack for Angry Spartan.

Output transparent PNGs:
- title_logo.png: 640×180, stylized Angry Spartan title treatment, red/gold/bronze, readable at title screen scale.
- menu_button_normal.png: 320×64, bronze/dark button frame, text area empty.
- menu_button_selected.png: 320×64, selected/hover version with gold rim and subtle red cloth highlight, text area empty.
- difficulty_normal_icon.png: 64×64, Spartan shield/spear normal icon.
- difficulty_hard_icon.png: 64×64, cracked shield/red flame hard icon.
- story_card_frame.png: 720×360, parchment/stone/bronze frame for story text cards, center empty for engine text.

Design:
Ancient Spartan dark fantasy UI. Gold trim, dark bronze, red cloth accents, bone parchment center where needed. Do not bake menu text except title_logo. Buttons must support engine-rendered text.

Style:
Hard pixel art, upper-left light, strong outlines, no glossy mobile UI. Title can be more ornate but still readable.

Output extras:
Mock title screen using existing menubg.png, normal/selected button preview, story-card preview with fake placeholder text.

NEGATIVE PROMPT: modern sans-serif app UI, sci-fi buttons, copied game logo, illegible title, baked button labels, smooth vector gradients, watermark.
```

**Acceptance checklist:** button text areas clean, title readable, story frame supports text, menu matches HUD.

**Integration notes:** menu background stays; these layer on top.

---
