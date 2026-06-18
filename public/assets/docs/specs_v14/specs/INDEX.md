# Angry Spartan — Per-Asset Spec Files v14 Index

35 self-contained specs, one per asset pack. v14 keeps the v13 structure but tightens production packaging and integrates the first-batch review.

## What changed in v14

1. **Production PNGs are mandatory.** A GIF/contact sheet alone is not an asset pack.
2. **A01 updated:** supports both `spartan.png` 21-frame drop-in and `spartan_full.png` 74-frame grid (`37×2`, `97×134`).
3. **A05 updated:** accepted wolf path is `3960×140` strip18; optional full grid is `1100×840`; reject/delete `5720×140` strips.
4. **A11 updated:** minotaur is locked to accepted `440×400`, `6×6`, `2640×2400`, 36-frame grid.
5. **A12/A13 corrected:** Cyclops uses `520×480`; Ares uses `400×420`; optional full grids are separated from integration grids.
6. **B01 updated:** accepted five `2048×512` layers, but adds mountain-ridge polish and code-tint warning.
7. **Every file now includes the v14 package contract and market-search table requirement.**

## PART A — Characters / Creatures / Bosses

| file | asset | priority | v14 status |
|---|---|---:|---|
| `A01.md` | Lykos, Wolf of Sparta: full hero upgrade | P0 | updated from first batch |
| `A02.md` | Persian Swordsman: distinct common enemy | P0 | retained + v14 packaging |
| `A03.md` | Persian Archer: full ranged-enemy | P0 | retained + v14 packaging |
| `A04.md` | Persian Shieldbearer / Sparabara-style guard | P0 | retained + v14 packaging |
| `A05.md` | Taygetos Wolf: full quadruped redraw | P0 | updated; over-wide strip rejected |
| `A06.md` | Persian Brute: heavy club enemy | P1 | retained + v14 packaging |
| `A07.md` | Immortal Elite: ornate Persian tank | P1 | retained + v14 packaging |
| `A08.md` | Shade of the Slain: translucent mimic | P1 | retained + v14 packaging |
| `A09.md` | Ally Spartan / Brasidas pre-turn | P1 | retained + v14 packaging |
| `A10.md` | Brasidas the Betrayer: corrupted champion | P1 | retained + v14 packaging |
| `A11.md` | Minotaur boss: charge boss redraw | P1 | updated to accepted 440×400 6×6 |
| `A12.md` | Cyclops boss: ground-pound boss redraw | P1 | corrected to 520×480 |
| `A13.md` | Ares, God of War: final boss redraw | P1 | corrected to 400×420 |

## PART B — Environments / Tiles / Props

| file | asset | priority | v14 status |
|---|---|---:|---|
| `B01.md` | Dawn / Morning Hot Gates 5-layer parallax | P1 | updated from first batch |
| `B02.md` | Dusk March 5-layer parallax | P2 | retained + v14 packaging |
| `B03.md` | Field of Immortals 5-layer parallax | P2 | retained + v14 packaging |
| `B04.md` | The Wrath Behind 5-layer parallax | P2 | retained + v14 packaging |
| `B05.md` | Gates of Olympus 5-layer parallax | P2 | retained + v14 packaging |
| `B06.md` | Parallax detail elements | P2 | retained + v14 packaging |
| `B07.md` | Ground tile set: five acts | P2 | retained + v14 packaging |
| `B08.md` | Platform tile kit | P2 | retained + v14 packaging |
| `B09.md` | Race hurdle / rock-debris block | P2 | retained + v14 packaging |
| `B10.md` | Act props | P2 | retained + v14 packaging |
| `B11.md` | Race hazard wall and ember edge | P1 | retained + v14 packaging |
| `B12.md` | Checkpoint, gate, and arena marker | P2 | retained + v14 packaging |

## PART C — Projectiles / Items / VFX

| file | asset | priority |
|---|---|---:|
| `C01.md` | Arrow projectile and trail | P1 |
| `C02.md` | Held weapon and shield fallback | P2 |
| `C03.md` | Health orb pickup | P2 |
| `C04.md` | Core combat VFX | P1 |
| `C05.md` | Movement and player-state VFX | P2 |
| `C06.md` | Boss/environment VFX | P1 |

## PART D — HUD / UI / Menus

| file | asset | priority |
|---|---|---:|
| `D01.md` | HUD bar kit | P1 |
| `D02.md` | Key prompt icons | P2 |
| `D03.md` | HUD panels, toast, cursor, and menu small elements | P2 |
| `D04.md` | Title, menu buttons, difficulty icons, story card frame | P2 |

Grand scope remains **192 deliverables / 617 frames**. The 35 spec files are asset packs; many packs expand into multiple final files.
