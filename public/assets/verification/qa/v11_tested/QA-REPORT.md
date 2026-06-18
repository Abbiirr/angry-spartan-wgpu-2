# Angry Spartan Assets v11 — QA Report

Generated against the uploaded handoff `qa_sprite.py` contract. Drop-in strips must pass hard-edge alpha, walk/run scatter, and baseline gates. IoU is recorded only as diagnostic info.

## Drop-in strip results

| asset | size | cell | frames | hard-edge | walk specks | baseline spread | result |
|---|---:|---:|---:|---:|---:|---:|---|
| `spartan.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 0px | PASS |
| `swordsman.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 0px | PASS |
| `shieldbearer.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 0px | PASS |
| `shade.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 1px | PASS |
| `ally.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 0px | PASS |
| `brasidas.png` | 2037×134 | 97×134 | 21 | 0.0% | 0 | 0px | PASS |
| `archer.png` | 485×134 | 97×134 | 5 | 0.0% | 0 | 0px | PASS |
| `brute.png` | 960×139 | 160×139 | 6 | 0.0% | 0 | 0px | PASS |
| `immortal.png` | 760×136 | 190×136 | 4 | 0.0% | 0 | 0px | PASS |
| `wolf.png` | 3960×140 | 220×140 | 18 | 0.0% | 0 | 0px | PASS |

## Boss grid QC

| asset | size | cell/grid | hard-edge | grid specks | baseline spread | result |
|---|---:|---:|---:|---:|---:|---|
| `minotaur.png` | 2640×2000 | 440×400 / 6×5 | 0.0% | 0 | 0px | PASS |
| `cyclops.png` | 3120×2400 | 520×480 / 6×5 | 0.0% | 0 | 0px | PASS |
| `ares.png` | 2400×2100 | 400×420 / 6×5 | 0.0% | 0 | 0px | PASS |

Boss grids pass pixel/baseline QC but are not drop-in until the engine has grid slicing and `SPRITE_DEFS`/boss entries.
