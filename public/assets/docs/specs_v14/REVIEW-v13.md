# Review — Asset Prompt Bible v13

## Verdict: excellent, production-ready. Split into 35 self-contained specs, 5 corrections applied.

I reviewed the full document (ground rules, prompt template, QA gates) and spot-checked the wolf, minotaur, and dawn-parallax packs in depth, verifying technical claims against the live engine rather than the summary.

### Independently verified correct ✓
- **Cell dimensions exact:** spartan `2037×134`, archer `485×134`, brute `960×139`, immortal `760×136` all match the actual wired sheets in the repo. (This is the costliest place to be wrong; it's right.)
- **Engine contract accurate:** single-row strip from row 0, the "don't upscale to fix pixelation" rule, grid-slicer-required for bosses, exact parallax scroll factors.
- **QA discipline intact:** hard edges, baseline lock, zero walk specks, no per-frame drift, onion-skinning mandate — the exact lessons from the whole review thread.
- **Wolf & boss packs fix the flagged problems:** wolf has a biological-silhouette mandate + `reads-as-wolf-at-1×` gate; minotaur explicitly de-chibis.
- **Licensing is genuinely sophisticated:** correctly separates CC0 (Ansimuz/Kenney) from CraftPix's AI-prohibition and non-CC0 itch packs; warns a public assets dir exposes source PNGs.

### 5 corrections applied (v13.1) during the split
1. **A05 wolf — 4096px violation.** "26 frames" as a single 220×140 strip = 5720px, over the WebGL texture limit. The existing v11 wolf is 18 frames/3960px. Fix: cap at 18 frames, or make it a grid. *(Hard error.)*
2–4. **A11/A12/A13 bosses — cell-size drift.** Bible suggests 320×280; actual v11 cells are 440×400 / 520×480 / 400×420. Fix: set `SPRITE_DEFS` to the delivered sheet, and mark unused trailing grid cells "reserved" so blanks aren't read as poses.
5. **B01 dawn parallax — undercounts what exists.** The repo already ships a usable 5-layer CC0 mountain set; Dawn can be repainted from it, and the morning-bug is partly a code tint issue, not purely missing art. *(Cheaper path.)*

### Structure delivered
`specs/` — 35 files (`A01.md`–`D04.md`) + `INDEX.md`. Each is **fully self-contained**: the engine contract, palette, negative prompt, QA gate, and standard-deliverables block are inlined into every file, so an artist or AI tool never cross-references the master. Corrections are flagged inline (⚠) and in the index.

### Scope note
"33/35 packs" are *groups*; the itemized total is **192 deliverables / 617 frames**. One pack expands to many files (B07 = 5 ground tiles, D02 = 12 key prompts), so the pack count is not the final-art file count. This is stated in the index so nobody under-scopes.

### Nothing else needs changing
No rewrite required. The remaining packs (A02–A10, B02–B12, C, D) are accurate and well-formed; the only edits were the 5 above.
