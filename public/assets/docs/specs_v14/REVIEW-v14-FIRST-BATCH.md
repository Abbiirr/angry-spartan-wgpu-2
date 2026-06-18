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
