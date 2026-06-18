# Bosses — Grid-Sheet Specs

The three bosses are **giant** sprites with **special-move animation cycles** (telegraph → act → recover). They exceed safe single-strip width, so they use **Path B grid sheets** (`cols × rows`, index left→right/top→bottom from 0) and require the one-line slicer change in `00-MASTER-SPEC.md` §2. **None has a `SPRITE_DEFS` entry yet** — each needs one created.

Currently bosses are drawn **procedurally** (`CharacterRig` with swappable bull/cyclops/human heads) — there is no boss art at all. These specs replace that.

**The special-move cycle is the gameplay spine.** Every boss attack runs telegraph → act → recover (`updateSpecial()` in `Enemy.ts`), and the **recover** phase is when the boss is stationary and vulnerable — the window the whole fight is built on. The art must make each phase **legible**:
- **telegraph** = unmistakable wind-up pose (the player's cue to dodge/block)
- **act** = the committed attack
- **recover** = visibly exposed/off-balance (the punish window)

**Boss HP bar** is engine UI (red bar, bottom-center, with name) — no art needed for it.

**Format reminders:** PNG RGBA, 0% AA, feet on cell bottom, centered, master ramps, single committed light (if you chose a dramatic under-light for bosses, all three obey it). Width ≤ 4096px.

---

## THE MINOTAUR — Act III boss · "charge" archetype

| Field | Value |
|---|---|
| File | `minotaur.png` |
| Stats | 600 HP · 18 dmg · 105 px/s · ~150px tall |
| Special | **Charge:** telegraph ~0.6s (plant, rear back) → barrel forward at 560px/s, dmg ×1.4 + heavy knockback → recover ~1s (stop, exposed). Cooldown ~4s. |
| Costume | **bull-headed** procedural giant — horns are the silhouette signature. Heavy, muscular, bestial. Bronze/brown + dark. |
| Appears | Level 3, far end (x ≈ 4180) |

**Suggested cell & grid:** cell **~320 × 280**, grid **6 cols × 5 rows = 30 frames** → sheet **1920 × 1400** (well under 4096). Adjust cell to fit the art; keep width ≤ 4096.

**Anim set (tell us final per-anim counts so we write the `SPRITE_DEFS`):**
| anim | frames (suggest) | notes |
|---|---|---|
| idle | 2-4 | heavy breathing, pawing |
| walk | 4-6 | lumbering; **leg QA — no shatter** (judge by eye for a giant, but no melt/scatter) |
| attack (basic) | 3-4 | a swing/gore between charges |
| **special_telegraph** | 3-4 | rear back, lower horns — clear "I'm about to charge" |
| **special_act** | 3-4 | head-down barrel forward |
| **special_recover** | 3-4 | overshoot, stagger, **exposed** |
| hurt | 1-2 | |
| dead | 3-5 | collapse |

---

## THE CYCLOPS — Act V gatekeeper · "ground-pound" archetype

| Field | Value |
|---|---|
| File | `cyclops.png` |
| Stats | 820 HP · 22 dmg · **66 px/s (slow)** · ~196px tall (tallest in game) |
| Special | **Ground-pound:** telegraph ~0.55s → leap then slam → on landing, if player grounded within 175px, **unblockable** full dmg + **shockwave** (camera shake, dust bursts L/R). Recover ~1s. Cooldown ~4.5s. |
| Costume | towering **single-eyed** giant — the one central eye is the signature. Slow, massive, stone-fleshed. **Needs real surface detail** (the earlier version was a flat grey blob — give it cracked-stone/muscle texture, see note). |
| Appears | Level 5, midpoint (x ≈ 2050) |

**Suggested cell & grid:** cell **~360 × 400** (it's the tallest), grid **6 × 5 = 30** → sheet **2160 × 2000** (under 4096).

| anim | frames (suggest) | notes |
|---|---|---|
| idle | 2-4 | slow sway |
| walk | 4-6 | very slow, heavy footfalls |
| attack (basic) | 3-4 | club/fist swipe |
| **special_telegraph** | 3-4 | crouch, raise arms — "pound incoming" |
| **special_act** | 3-5 | leap → slam (the slam frame is the dangerous moment) |
| **special_recover** | 3-4 | hands planted, **exposed** |
| hurt / dead | 1-2 / 3-5 | |

> **Detail note (from review):** the cyclops is the asset most at risk of reading as a featureless blob because it's a big single-color mass. Push **cracked-stone hatching, a shaded brow over the eye, muscle separation, and a rim-lit dome.** Restraint elsewhere, but this one needs internal texture or it looks unfinished even when correctly shaded.

---

## ARES, GOD OF WAR — final boss · "charge" archetype

| Field | Value |
|---|---|
| File | `ares.png` |
| Stats | **1200 HP** (1500 Hard) · 26 dmg · 150 px/s |
| Special | **Charge** (same archetype as Minotaur: telegraph ~0.6s → 560px/s barrel, dmg ×1.4 + knockback → recover ~1s). |
| Costume | **gold-helmed, dark-red cape, gold shield** — a god of war. The most ornate, imposing figure in the game; the visual payoff of the whole revenge arc. Should out-detail every other sprite. |
| Appears | Level 5, far end (x ≈ 4050) — defeating him → Epilogue → Victory |

**Suggested cell & grid:** cell **~340 × 360**, grid **6 × 5 = 30** → sheet **2040 × 1800**.

| anim | frames (suggest) | notes |
|---|---|---|
| idle | 2-4 | imposing ready stance, cape motion |
| walk | 4-6 | confident, weighty |
| attack (basic) | 3-4 | spear/sword strike between charges |
| **special_telegraph** | 3-4 | rear back — clear charge tell |
| **special_act** | 3-4 | charge forward |
| **special_recover** | 3-4 | overshoot, **exposed** |
| hurt | 1-2 | |
| dead | 4-6 | the death of a god — make it a moment |

> **Proportion note (from review):** earlier boss art skewed **chibi/squat** (big head, stubby limbs), which read as "cute brawler," not "gothic threat." For all three bosses, favor **taller, heavier, more imposing** proportions. Ares especially must look like a god, not a mascot.

---

## Boss summary

| Boss | Suggested cell | Grid | Sheet px | Special | Signature |
|---|---|---|---|---|---|
| Minotaur | ~320×280 | 6×5 | 1920×1400 | charge | horns / bull head |
| Cyclops | ~360×400 | 6×5 | 2160×2000 | ground-pound | one eye, stone texture |
| Ares | ~340×360 | 6×5 | 2040×1800 | charge | gold helm, red cape, shield |

**Engine work each boss needs (beyond art):**
1. Path-B grid slicer change (one-line, shared by all three).
2. A new `SPRITE_DEFS` entry: `texKey`, `fw/fh` (your final cell), `cols`, `visualHeight` (to gameplay height ~150/196/…), and the anim index arrays mapping to telegraph/act/recover.
3. Wire the texture in `src/core/Assets.ts`.
