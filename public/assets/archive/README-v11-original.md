# Angry Spartan Assets v11 — Tested Drop-in Pack

This pack merges the uploaded handoff with repaired assets that pass the handoff animation QA gate.

## Drop-in assets
These are engine-safe single-row strips under `public/assets/img/`:

- spartan.png — 2037×134, 21 × 97×134
- swordsman.png — 2037×134, 21 × 97×134
- shieldbearer.png — 2037×134, 21 × 97×134
- shade.png — 2037×134, 21 × 97×134; alpha is now hard 0/255 so it passes pixel QA
- ally.png — 2037×134, 21 × 97×134
- brasidas.png — 2037×134, 21 × 97×134
- archer.png — 485×134, 5 × 97×134
- brute.png — 960×139, 6 × 160×139
- immortal.png — 760×136, 4 × 190×136
- wolf.png — 3960×140, 18 × 220×140

## Boss grids
The boss PNGs are included but still require engine integration:

- minotaur.png — 2640×2000, 6×5 grid, 440×400 cells
- cyclops.png — 3120×2400, 6×5 grid, 520×480 cells
- ares.png — 2400×2100, 6×5 grid, 400×420 cells

## QA
See `qa/QA-REPORT.md` and `qa/qa_report.json`.

Run the exact uploaded handoff gate, for example:

```bash
python3 handoff/qa_sprite.py public/assets/img/spartan.png 97 134 "1,2,3,4,5"
```

All drop-in strips pass hard-edge, walk/run scatter, and baseline gates.
