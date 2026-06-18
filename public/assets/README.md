# Angry Spartan Assets

Runtime assets are kept at stable public URLs under `public/assets/`.

```text
audio/                         # runtime music and SFX
fonts/                         # runtime web fonts
img/
  backgrounds/                 # menu, level backdrops, parallax layers
  characters/                  # active character sheets and legacy idle strips
  items/                       # pickups
  projectiles/                 # projectile sprites
  ui/                          # HUD/menu UI art
  weapons/                     # standalone weapon art

archive/                       # old handoffs, preview-only packs, nested bundles
docs/                          # v14 specs, manifest, reviews
verification/                  # QA reports and preview evidence
```

Current game code loads from `img/backgrounds`, `img/backgrounds/parallax`,
`img/characters`, and `img/items`. Keep those paths in sync with
`src/core/Assets.ts`.

The archived first batch contains GIFs/previews and review evidence, not a
drop-in replacement for the current game assets. Use `docs/specs_v14/specs/` or
`docs/specs_v14/ANGRY-SPARTAN-ASSET-PROMPT-BIBLE-v14.md` to generate the next
production batch.
