# Angry Spartan — Art Improvement Plan (Blasphemous-tier)

Goal: move from flat 10-color placeholder pixel art to detailed, dramatically-lit, gothic pixel art in the spirit of *Blasphemous*, under a free + AI-assisted budget, without breaking the engine.
Companion to `01-asset-review.md`. Date: 2026-06-16.

---

## 0. Reality check first

Two honest constraints, so the plan is grounded:

- **This is a from-scratch art-direction change, not a polish pass.** Your current sprite is already clean pixel art (10 colors, hard edges) — it's just *flat*. Blasphemous-tier means deliberate shading ramps, committed lighting, selective outlines, and far higher detail density. You're rebuilding the rendering of each sprite, not filtering it.
- **Blasphemous-quality character art is the single most expensive thing in 2D game dev.** The Game Kitchen built it over years with dedicated pixel artists, drawing on Spanish religious painting (Goya, Zurbarán, Ribera, Murillo) and "purist" hand-pixeled detail with high frame counts. You will not match that solo; the realistic target is *"reads as the same family,"* not *"indistinguishable."*

What actually separates your sprite from that tier, in priority order:

1. **Palette depth per material** — 1 shade → a 4–5 step ramp. Highest leverage.
2. **A single committed light source** — pick one direction, shade everything to it.
3. **Hue-shifted ramps** — shadows cooler/less saturated, highlights warmer/more saturated.
4. **Selective outline (selout) + rim light** — break the dark outline where light hits; add a bright edge so the sprite pops off dark backgrounds.
5. **Resolution headroom / detail** — you're under-using the pixels you already have.

---

## 1. The proven technique stack

Grounded in standard pixel-art pedagogy (Pinnguaq, Pixel Grimoire / Pedro Medeiros, SLYNYRD, Pixel-Editor color theory). These are the concrete moves, each tied to a material on your Spartan.

### 1.1 Build value ramps, not flat fills
A **value ramp** is the set of shades for one surface from darkest shadow to brightest highlight. Standard guidance: **3 steps (shadow/base/highlight) minimum; 4–5 steps for 32px+ characters.** Your sprite is ~116px tall — comfortably in 4–5 step territory per material.

Per material on the Spartan:

| material | current | target ramp (5 steps: shadow2 → highlight) |
|---|---|---|
| crest/kilt red | `#6B0303`, `#B10303` | `#3A0A0A` · `#6B0303` · `#A01818` · `#C8342E` · `#E85A4A` |
| shield gold | `#DDBD4B`, `#F7D554`, `#F6F17C` | `#6E4A12` · `#A87A22` · `#DDBD4B` · `#F2D85A` · `#FFF0A0` |
| skin | `#F4B78D`, `#FFDAB4` | `#8A5238` · `#C07A52` · `#E8A878` · `#F4C8A0` · `#FFE4C4` |
| bronze blade | `#6F7376`, `#A5A9AC` | `#3A3E44` · `#5A5E66` · `#8A8E96` · `#B8BCC4` · `#E4E8F0` |

(These are starting ramps — tune by eye. The point is depth + a designed dark/mid/light spread, not the exact hexes.)

### 1.2 Commit to one light source
Pick **upper-left** (the most common default) *or* a dramatic **under-light** (very Blasphemous — candlelit cathedral mood). Then: surfaces facing the light get highlight steps; surfaces facing away get shadow steps; the transition follows the *form's curvature*, not a straight diagonal. Flat faces stay near-uniform; rounded faces (helmet dome, shield boss, biceps) get the full ramp.

### 1.3 Hue-shift the ramps
Don't just darken/lighten one hue. **Shadows → shift cooler and desaturate; highlights → shift warmer and saturate.** Warm light implies cool ambient shadow (sky-fill). This is what turns "dull and muddy" ramps into ones that feel lit. For a torchlit gothic scene, push shadows toward deep blue-violet, highlights toward orange-gold.

### 1.4 Selective outline + rim light
- **Selout:** the solid dark outline is *broken* where light strikes the edge, replaced with a lighter ramp color — softens silhouette, adds form.
- **Rim light:** a 1px bright (cool-white or torch-orange) edge on the lit side. This is the single trick that makes sprites *read against dark backgrounds* — essential for the Blasphemous look.
- **Avoid banding:** don't let several ramp pixels follow the same contour line, or the eye sees an unwanted "blur line." Stagger transitions.

### 1.5 Detail density (last)
Add rendered detail only after form reads: helmet ridge, shield boss + rim shading, muscle separation, kilt folds, blade fuller highlight. Restraint matters — Blasphemous is detailed but every sprite stays *readable in silhouette first*.

---

## 2. Visual proof-of-concept

`assets/shading_ramp_demo.png` (left = current flat shield, right = a crude 4-step hue-shifted gold ramp applied automatically to the shield only). Even this naive automated pass gives the right sprite visibly more roundness and form. A hand pass across *all* materials, with committed light + rim, is the actual target — this just demonstrates the direction with the lowest-effort change.

---

## 3. Sourcing strategy: free pack + AI (your chosen path)

The trap is **style incoherence** — hero from pack A, enemy from pack B, boss from AI = three art styles on screen = reads as broken. The discipline that prevents it:

> **Pick ONE free pack as the style anchor. It defines palette, outline convention, light direction, pixel density. Everything else — AI-generated or edited — is conformed to that anchor. You mix one pack + AI-made-to-match, never multiple packs.**

And whatever you pick must conform to the **engine contract** (`01-asset-review.md` §1): fixed-size **single-row horizontal strips**, transparent background, consistent baseline. Most itch.io character packs ship as strips or as individual frames you can pack into one trivially.

### 3.1 Free / cheap anchor candidates (itch.io)

The exact thing you want — *Greek hoplites in gothic-pixel style, free* — effectively does not exist. So a pack gives you the **style and animation coherence**; you recolor/edit toward "Greek/Persian," or AI-generate the antiquity-specific pieces matched to it.

| asset | price | role | note |
|---|---|---|---|
| Fantasy Knight (aamatniekss) | free | **hero anchor** | most-used free soulslike hero; clean animated strips |
| NightBorne Warrior | free | enemy anchor | dark-fantasy animated enemy that pairs with the above |
| Necromancer (CreativeKind) | free | caster enemy | free animated caster |
| Easy Tileset — Darksouls/Blasphemous Style (Notokapixel) | ~$1 | **environment** | the most literally-Blasphemous-styled result; sets level mood |
| 2D Soulslike Knight | ~$5 | alt hero | fully animated Dark-Souls-style knight |
| Dark Fantasy Platformer Assets (F. Calchera) | ~$3 | enemies/props | metroidvania dark-fantasy pack |

> Verify each license before shipping (most are CC0 or permissive-with-credit, but confirm per asset). Your repo already uses CC0 ansimuz parallax — keep that discipline.

### 3.2 Where AI fits — and where it breaks

The 2026 tool landscape (Retro Diffusion, PixelLab, Sprite AI, plus Aseprite as the manual standard):

- **Retro Diffusion** — pixel-specialist; hard grid alignment, palette restriction (16/32-color), fixed grid sizes, **Aseprite extension** for in-editor generate+edit. Best fit for matching a fixed palette.
- **PixelLab** — strongest for animation/skeleton rigging and **reference-image-consistent directional views**; can take your sprite as a style reference.
- **Sprite AI** — generates at exact engine sizes (16–128px), exports sheets; generous-ish free tier.
- **Aseprite** ($20) — the manual cleanup standard. **You will need this regardless of pipeline.**

**The hard limit:** AI pixel tools are good at *single static frames* and bad at *animation coherence*. Your real requirement is a 21-frame strip where the plume, buckles, and proportions stay pixel-identical frame to frame. Current models **drift** between frames — invisible in a static preview, glaring in motion. So:

- ✅ Use AI for: single hero/boss *concept* frames, idle poses, palette-ramp suggestions (img2img from your sprite as reference).
- ❌ Don't use AI for: the in-between animation frames. Either reuse the anchor pack's animations on your edited character, or hand-animate.
- 🔧 Always hand-clean AI output to the anchor palette in Aseprite. AI output is never palette-clean.

**Division of labor that stays coherent:** anchor pack = coherent animation · AI = concepts & single frames · you (Aseprite) = palette discipline + cleanup.

---

## 4. Recommended path for *this* repo

Given the engine already works with single-row strips and you have a working hoplite silhouette, the **lowest-risk, highest-coherence** move is **not** to swap in a foreign pack:

> **Re-render your existing `spartan.png` strip in place** — same 97×134 cells, same frame order, same `anims` indices — upgrading only the *craft* (§1: ramps, light, selout, rim). This sidesteps both the engine-compatibility problem (§1 of the review) *and* the asset-soup problem entirely. You keep your exact Spartan design and animation.

Use the free pack as a **visual reference for the target craft level**, and AI/Retro Diffusion as a **ramp-and-detail assist on individual frames**, cleaned in Aseprite.

---

## 5. Execution checklist

1. [ ] Install **Aseprite**; open the current `spartan.png` strip.
2. [ ] Lock a **master palette**: build the 4–5 step ramps from §1.1 (extend, don't replace, the existing 10 colors). Save as an Aseprite palette.
3. [ ] Choose light direction (upper-left **or** dramatic under-light) and write it down — every sprite obeys it.
4. [ ] Re-shade **frame 0 (idle)** fully: ramps + selout + rim light. This is your style key.
5. [ ] Review at 1× on a dark background. Does it pop? Does the silhouette read? Iterate before touching other frames.
6. [ ] Propagate the new shading across the remaining 20 frames, keeping silhouette/anim intact.
7. [ ] (Optional) Retro Diffusion img2img per frame, *constrained to the master palette*, then hand-fix in Aseprite. Reject any frame that drifts.
8. [ ] Re-export as a single-row strip at the **same dimensions** — drops into the engine with zero code change.
9. [ ] Repeat for archer / brute / immortal, conforming each to the same master ramps + light.
10. [ ] Only after the hero family is coherent, consider adding new enemies from the anchor pack (recolored to your palette) — never as-is.

---

## Sources

Technique: Pinnguaq "Core Techniques" (ramps, selout, banding, dithering); Pedro Medeiros / Pixel Grimoire (basic shading, hue-shift color theory); SLYNYRD "Light and Shadow"; Pixel-Editor "Color Theory for Pixel Art" (ramp step counts, hue shifting). Tooling: Mage Blog & Sprite-AI "Best Pixel Art Generators 2026"; Retro Diffusion docs; PixelLab. Aesthetic: The Game Kitchen interviews & coverage on Blasphemous art direction (Hollywood Reporter "purist approach," Creative Bloq, art-analysis pieces) — Spanish religious-painting influence, high frame counts, gothic detail.
