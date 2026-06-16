# v8 Review + Liveliness Pass

## Verdict: v8 fixed the real bug. The walk is now an actual walk.

I ran the same animation diagnostic on v8 and **independently verified the fix** (not just trusting the README's numbers):

| metric | v5 (broken) | v8 (fixed) | meaning |
|---|---|---|---|
| walk frame IoU | 0.611 | **0.792** | how much consecutive frames overlap — higher = smoother |
| AA % | 0 | 0 | still clean hard-edged pixel art ✓ |
| centroid drift | wandering | **stable (~47px every frame)** | character no longer teleports |

Watch `v5v8_walk.gif` (left v5, right v8) and `three_way_walk.gif`. The difference is unmistakable: in v5 the sword teleported between a low thrust and an upper diagonal and the shield inflated/deflated. In v8 the **sword and shield stay locked** while the legs alternate. It's a recognizable walk cycle now. They correctly read the diagnostic and rebuilt frames 1–5 from one master pose.

### What v8 still isn't
- **Stiff upper body.** Only the legs really move; torso/arms are near-frozen. Real walks have arm swing and torso counter-rotation. Still reads slightly robotic, but no longer *broken*.
- **5 frames is minimal.** Smooth walks are 8. Still a bit choppy.
- **Only the Spartan walk was fixed.** Other animations (attacks, jump) and other characters weren't re-registered — they likely have the same independent-pose problem. Bosses still need grid slicer work.

---

## Liveliness pass — what I could and couldn't add

You asked for more frames + "more livid." Here's the honest split of what's programmatically possible:

### ✅ What worked: bob + weighted timing (`v8_walk_bob.gif`, `v8_walk_final.mp4`)
I added a **1–2px vertical bob** synced to leg contact, plus **weighted frame timing** (contact frames held slightly longer). This adds bounce and weight — the character now feels like it has mass pushing off each step. This is the rightmost figure in `three_way_walk.gif`. It's a real liveliness gain with zero geometry damage, because timing and vertical offset don't require inventing new poses.

### ⚠️ What partly worked: frame interpolation (`v8_walk_10f.gif`)
I generated tween frames between the 5 keys (5→10 frames) using alpha-threshold morphing to keep edges hard. **The AA stayed at 0%** (edges preserved), and the legs move more smoothly — BUT the in-between frames sometimes **scramble the legs**, because automated tweening blends two leg positions into a malformed third one. The algorithm doesn't know what a leg *is*; it just blends silhouettes. So this version is smoother but has flicker artifacts in the lower body.

### ❌ The hard limit
I cannot add *genuine* new frames with correct new geometry — arm swing, torso rotation, a proper 8-frame leg cycle. That requires drawing poses that don't exist in the source, which is animation work, not processing. My bob/timing trick fakes liveliness through motion dynamics; it can't fake *new anatomy in motion*.

---

## Recommendation

- **Ship the v8 frames + the bob/timing technique** (`v8_walk_bob.gif` is the best safe version). It's a real walk with added weight, fully engine-compatible, 0% AA. The bob is trivial to reproduce in the engine: offset the sprite Y by `[0,-1,-2,-1,0]` px synced to the walk frame index — no new art needed.
- **Skip the interpolated 10-frame version** unless you hand-fix the leg artifacts in Aseprite. The tweens aren't clean enough to ship raw.
- **For true 8-frame smoothness + arm swing:** this is the same conclusion as before — PixelLab (rigged) or hand-animation in Aseprite. The v8 author clearly *can* produce registered frames now (they did it for the walk), so the path forward is: apply that same single-master-pose discipline to (a) more walk frames, (b) the attack/jump anims, (c) the other characters.

### Engine note on the bob
The bob is the cheapest liveliness win and belongs in code, not the sprite sheet. In your PixiJS update loop, when state == walking:
```
const bob = [0,-1,-2,-1,0][walkFrameIndex % 5];
sprite.y = baseY + bob;   // 1px units at sprite scale
```
This gives every walking character weight for free, without touching any PNG.

---

## Files
- `three_way_walk.gif` — v5 broken | v8 fixed | v8+bob (the whole story in one loop)
- `v5v8_walk.gif` — direct v5 vs v8 walk
- `v8_walk_bob.gif` — **recommended**: v8 + bob + weighted timing
- `v8_walk_final.mp4` — smooth looped playback of the recommended version
- `v8_walk_10f.gif` — interpolated 10-frame (smoother legs, has artifacts — needs hand cleanup)
- `v8_walk_slow.gif` — raw v8, slowed, no enhancement
