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
