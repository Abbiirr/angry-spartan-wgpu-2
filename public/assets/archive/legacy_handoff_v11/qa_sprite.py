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

# GATE 1 — hard edges (<=0.2% semi-transparent). Proves pixel art, not a soft scale.
al = np.array(im)[:, :, 3]
aa = 100 * ((al > 10) & (al < 245)).sum() / max(1, (al > 10).sum())
g1 = aa <= 0.2
print(f"[{'PASS' if g1 else 'FAIL'}] Hard-edge: {aa:.2f}% semi-transparent (<=0.2)")

# GATE 2 — scatter/melt in the WALK frames (where the leg-shatter defect lives).
# Scoped to walk indices: attack/jump frames legitimately separate weapon/blade elements.
scope = walk if walk else list(range(ncols))
specks_total = 0; per = {}
for i in scope:
    m = A(frames[i]) > 180
    lbl, n = ndimage.label(m)
    sizes = ndimage.sum(m, lbl, range(1, n+1))
    s = sum(1 for z in sizes if 3 < z < 25)
    per[i] = s; specks_total += s
g2 = specks_total == 0
print(f"[{'PASS' if g2 else 'FAIL'}] Scatter/melt (walk frames {scope}): {specks_total} stray specks (0 required)"
      + (f"  in frames:{[i for i,s in per.items() if s]}" if specks_total else ""))

# GATE 4 — baseline: feet-Y identical (+-1px) across frames.
feet = [int(np.where(A(a) > 180)[0].max()) for a in frames if (A(a) > 180).any()]
spread = max(feet) - min(feet)
g4 = spread <= 1
print(f"[{'PASS' if g4 else 'FAIL'}] Baseline: feet-Y spread {spread}px (<=1)")

# INFO ONLY — walk IoU. NOT a gate.
if len(walk) >= 2:
    ious = []
    for k in range(len(walk)-1):
        ma, mb = A(frames[walk[k]]) > 180, A(frames[walk[k+1]]) > 180
        ious.append((ma & mb).sum() / max(1, (ma | mb).sum()))
    print(f"[info] walk IoU pairs {[round(x,2) for x in ious]} (NOT pass/fail; low can be a wide honest stride)")

print("\nRESULT:", "PASS — now eyeball the GIF for pose validity"
      if (g1 and g2 and g4) else "FAIL — fix geometry before detailing")
