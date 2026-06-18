# Production Checklist & QA Script

The build order, and the **runnable QA gate** every character sheet must pass before delivery. This operationalizes the hard lessons from the asset-review thread (shattered legs, unregistered frames, the v8-broken-base trap).

---

## 1. Build order

Make assets in priority order. Within each, do the **hero/most-visible first** so the style key is set before the rest conform to it.

### P0 — blocking (player confusion + hero)
1. **Player (spartan)** — the style key. Get it through QA first; everything else matches its craft level.
2. **Swordsman** — most common enemy, currently a player-clone.
3. **Archer** — constant ranged presence, distinct green.
4. **Shieldbearer** — distinct bronze, shield-up idle.
5. **Wolf** — quadruped, constant in packs.

> P0 done = the player can tell hero from enemies at a glance. That's the `player_and_enemies_look_alike` fix and the single biggest perceived-quality jump.

### P1 — depth + bosses + the morning bug
6. Shade, 7. Ally, 8. Brasidas, 9. Brute, 10. Immortal.
11–13. **Minotaur, Cyclops, Ares** (grid sheets + the Path-B slicer change + new `SPRITE_DEFS`).
14. **Dawn parallax set** (fixes `morning_level_looks_like_night`).
15. Arrow, player bar kit, enemy HP bar, core hit/death VFX.

### P2 — polish
Per-act parallax sets, ground/platform tiles, race-hazard art, health orb, full VFX set, boss bar frame, held weapons, menu redesign.

---

## 2. Per-sheet delivery package

Each character sheet ships with:
1. **PNG** — exact cell size, single-row strip (Path A) or grid (Path B), 32-bit RGBA, transparent bg.
2. **QA report** — the script below, run, all gates green (or documented exceptions for ghosts/quadrupeds).
3. **Frame-count note** — per-anim frame counts + index mapping, so `SPRITE_DEFS` can be set/updated.
4. **Preview GIF** — the strip played at intended fps on a dark background, for motion eyeball.

---

## 3. The QA gate (run on every character sheet)

> **Calibration note — read this.** These thresholds are tuned against the **proven-good** reference (the v5 spartan walk: passed) and the **proven-broken** one (the v8 spartan walk: failed). Two things were learned the hard way and are baked in here:
> - **The discriminator is stray "specks" (scatter/melt), not blob count and NOT frame-overlap (IoU).** The broken walk actually had *fewer* moving pixels (higher IoU) because its legs barely shifted — so an IoU floor would wrongly reject the *good* walk, whose legs honestly stride far apart. **Do not gate on IoU.** It is reported as info only.
> - **Blob count alone is not reliable** either (a shield or weapon dipping into the leg region is a legitimate separate blob). The robust signal is **number of tiny stray specks** across the sheet.

A sheet is **not done** until it passes Gates 1, 2, 4 **and** a human eyeballs the preview GIF for pose validity (the one thing no metric catches). Run: `python3 qa_sprite.py sheet.png <fw> <fh> "<walk_indices>"`.

```python
#!/usr/bin/env python3
# qa_sprite.py — animation QA gate for Angry Spartan sprite sheets
# usage: python3 qa_sprite.py spartan.png 97 134 "1,2,3,4,5"
# deps:  pip install pillow numpy scipy
import sys, numpy as np
from PIL import Image
from scipy import ndimage

path, fw, fh = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
walk = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else []
im = Image.open(path).convert("RGBA")
ncols = im.size[0] // fw
frames = [np.array(im.crop((i*fw, 0, (i+1)*fw, fh))) for i in range(ncols)]
A = lambda a: a[:, :, 3]

# GATE 1 — hard edges (≤0.2% semi-transparent). Proves pixel art, not a soft scale.
al = np.array(im)[:, :, 3]
aa = 100 * ((al > 10) & (al < 245)).sum() / max(1, (al > 10).sum())
g1 = aa <= 0.2
print(f"[{'PASS' if g1 else 'FAIL'}] Hard-edge: {aa:.2f}% semi-transparent (≤0.2)")

# GATE 2 — scatter/melt in the WALK frames (where the leg-shatter defect lives).
# Scoped to walk indices: attack/jump frames legitimately separate weapon/blade elements.
# Calibration: v5(good walk)=0 specks PASS, v8(broken walk)=4 specks FAIL.
scope = walk if walk else list(range(ncols))
specks_total = 0; per = {}
for i in scope:
    m = A(frames[i]) > 180
    lbl, n = ndimage.label(m)
    sizes = ndimage.sum(m, lbl, range(1, n+1))
    s = sum(1 for z in sizes if 3 < z < 25)
    per[i] = s; specks_total += s
g2 = specks_total == 0
print(f"[{'PASS' if g2 else 'FAIL'}] Scatter/melt (walk {scope}): {specks_total} stray specks "
      f"(0 required){'  in '+str([i for i,s in per.items() if s]) if specks_total else ''}")

# GATE 4 — baseline: feet-Y identical (±1px) across frames. Catches vertical bob/jitter.
feet = [int(np.where(A(a) > 180)[0].max()) for a in frames if (A(a) > 180).any()]
spread = max(feet) - min(feet)
g4 = spread <= 1
print(f"[{'PASS' if g4 else 'FAIL'}] Baseline: feet-Y spread {spread}px (≤1)")

# INFO ONLY — walk IoU. NOT a gate (broken sheets can score higher). For eyeballing.
if len(walk) >= 2:
    ious = []
    for k in range(len(walk)-1):
        ma, mb = A(frames[walk[k]]) > 180, A(frames[walk[k+1]]) > 180
        ious.append((ma & mb).sum() / max(1, (ma | mb).sum()))
    print(f"[info] walk IoU pairs {[round(x,2) for x in ious]} "
          f"(NOT a pass/fail signal — low can be a wide honest stride)")

print("\nRESULT:", "PASS — now eyeball the GIF for pose validity ✅"
      if (g1 and g2 and g4) else "FAIL — fix geometry before detailing ❌")
```

### Reading the result
- **Gate 2 fails (stray specks) → GEOMETRY problem (scatter/melt).** Re-pose the frame with onion-skinning. **Do not** filter/declutter to force a pass — decluttering removes specks cosmetically but cannot fix the underlying shattered/independent-frame geometry, and the pose will still read wrong in motion. (Decluttering is only acceptable as a final touch-up on an *already-clean* sheet.)
- **Gate 1 fails →** art was scaled/interpolated (soft alpha). Re-export hard-edged. Shade: use flat global alpha, not per-pixel.
- **Gate 4 fails →** the character bobs in the sheet; align feet to the same bottom row. (Intentional bob belongs in engine code.)
- **All gates pass but the GIF looks wrong** (legs scissor too wide, weapon jumps) → that's the **human gate**. Metrics can't judge whether a *pose* is anatomically valid; you have to watch it. Drop/redraw the offending frame.

### Documented exceptions
- **Shade:** Gate 1 — uses flat ~60% global alpha (crisp edges, uniform transparency). Still must be hard-edged (no gradient).
- **Wolf:** Gate 2 — a quadruped legitimately separates into more blobs; judge by eye + silhouette readability; fail only on genuine scatter/melt, not honest leg separation.

---

## 4. The root-cause rule (read before generating ANY animation)

The whole review thread converged on one rule:

> **Animate from a single locked master pose, with onion-skinning. Never generate frames independently. Never build a new version on top of broken frames.**

Concretely:
1. Draw/lock **frame 0** (the canonical character — proportions, plume, shield, weapon all fixed).
2. Animate every other frame **over a ghost of the previous frame** so the body stays the same body.
3. Run the QA gate. If it fails, the geometry is wrong — fix the poses, don't filter.
4. Only after geometry passes, apply the **craft layer** (ramps, light, rim — `00-MASTER-SPEC.md` §3).

**Tooling that supports this:** Aseprite (onion-skin, the manual standard — required regardless), or PixelLab (rigged/skeletal AI that animates *one* character rather than redrawing each frame). Per-frame image generators (generic Retro-Diffusion-style img2img per frame) are fine for **single static concepts** but **fail at animation coherence** — that's the exact source of the shattered-leg defect.

---

## 5. Quick reference — what passes, what doesn't

| Symptom | Gate | Cause | Fix |
|---|---|---|---|
| legs in pieces / "melted" | 2 | independent-frame generation | re-pose with onion-skin |
| weapon/shield teleports between frames | 3 | unregistered frames | animate from one master |
| sprite looks blurry/soft | 1 | scaled or interpolated | re-export hard-edged |
| character bobs up/down | 4 | inconsistent baseline | align feet to bottom row |
| ghost looks like a smudge | 1 | per-pixel soft alpha | flat global alpha |
| nice art but still shatters | 2 | detailed a broken base | fix geometry first, then detail |

---

## 6. Engine integration (after art passes QA)

1. Drop PNG in `public/assets/img/`.
2. Register the texture in `src/core/Assets.ts`.
3. Update/create the `SPRITE_DEFS` entry in `src/entities/SpriteCharacter.ts`: `texKey`, `fw`, `fh`, `visualHeight`, anim index arrays (+ `cols` for Path-B grid sheets).
4. **Bosses only:** add the one-line grid slicer (`00-MASTER-SPEC.md` §2) — shared by all three.
5. Smoke-test in-engine: spawn the character, watch idle→walk→attack, confirm it sits on the ground (baseline) and reads against the level backdrop.
