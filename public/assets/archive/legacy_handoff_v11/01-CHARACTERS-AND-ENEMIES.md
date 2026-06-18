# Characters & Enemies — Per-Sheet Specs

All stats from `src/config/EnemyData.ts` / bestiary; all cell sizes & indices from `SPRITE_DEFS` (see `00-MASTER-SPEC.md` §2). **Normal difficulty.** Each entry gives the gameplay facts that should *read in the art*, the costume brief (for distinct silhouettes), the exact format, and the animation set.

**Global reminders:** feet on cell bottom, centered, 0% AA, upper-left light, master ramps, pass the §5 QA gate. Replacements must fill the **existing index slots** — don't reorder.

---

## PLAYER — Lykos, "the Wolf of Sparta"  · P0

The hero. Must read as **clearly heroic and distinct** from the Persian soldiers (this is the core of the `player_and_enemies_look_alike` issue).

| Field | Value |
|---|---|
| File | `spartan.png` (replace) |
| Cell | **97 × 134** (Path A strip — keep this size) |
| Frames | 21 (single row) |
| visualHeight | 116 · gameplay AABB 46 × 84 |
| Costume | **red body, gold trim, gold crest, dark-red cape, spear + round shield.** The crest (plume) and cape are the silhouette signature — make them bold. Wolf motif welcome (he's "the Wolf"). |
| Light source | upper-left |

**Anim set (fill these exact index slots):**
| anim | indices | frames | notes |
|---|---|---|---|
| idle | `[0]` | 1 (→ ideally 2-4) | breathing; if you add frames tell us to widen the slot |
| walk | `[1,2,3,4,5]` | 5 | **the critical one — pass leg QA.** Use the known-good v5 walk geometry as reference |
| jump | `[7,8,9,10]` | 4 | crouch → launch → rise → fall |
| light | ~`[11-13]` | 2-3 | quick spear poke, 100×50 hitbox, lands at 0.12s |
| heavy | ~`[14-17]` | 2-4 | big committed spear thrust, 200×50, 0.5s windup, **rooted** |
| block | `[18,19]` | 2 | shield raised, grounded |

Missing today: **run, hurt, dead** (fall back to walk/idle). Adding them is welcome — deliver as extra frames past 20 and tell us the indices; we'll widen the strip + `SPRITE_DEFS`. Under **rage**, engine tints him red (no art needed).

---

## SWORDSMAN — common Persian soldier · P0

The teaching enemy, most common foe. Currently a steel-blue **tint of the player** — must become its own design.

| Field | Value |
|---|---|
| File | `swordsman.png` |
| Cell | **97 × 134** (Path A) · visualHeight 110 |
| Stats | 100 HP · 3 dmg · 115 px/s · combat 70×70 |
| Costume | **steel-blue Persian:** soft Phrygian cap or light helm, tunic + trousers (not a kilt), short **sword** + small visual shield. Lighter, less armored, clearly "rank-and-file" vs. the hero. |

| anim | indices | frames | notes |
|---|---|---|---|
| idle | `[0]` | 1 | |
| walk | `[1,2,3,4,5]` | 5 | leg QA gate |
| attack | `[15,16]` | 2 | telegraphed sword swing, blockable |

---

## ARCHER — stationary ranged · P0

Stationary, huge engagement range, arcing leading arrows. **Note its walk frames differ:** `walk:[0,1,2]`, `attack:[0,1,2,3,4]` — a 5-frame draw-and-loose.

| Field | Value |
|---|---|
| File | `archer.png` |
| Cell | **97 × 134** (Path A) · current sheet 485×134 (5 frames) · visualHeight 112 |
| Stats | 100 HP · 4 dmg/arrow · **speed 0 (rooted)** · activates at 520px, fires across 520×320 |
| Costume | **green-tunic Persian archer:** soft cap, lighter build, **bow** prominent. Different green palette from the others so it's spottable at the far end of a stretch (it's usually perched far away). |

| anim | indices | frames | notes |
|---|---|---|---|
| idle | `[0]` | 1 | bow lowered |
| walk | `[0,1,2]` | 3 | minimal (it's nearly stationary) |
| attack | `[0,1,2,3,4]` | 5 | **nock → draw → hold → loose → recover.** The "hold" frame is the telegraph the player reads |

> The arrow itself is a **separate projectile asset** — see `04-PROJECTILES-VFX-UI.md`. Don't draw the arrow into the archer's frames except as the nocked arrow during draw.

---

## SHIELDBEARER — guard-breaker · P0/P1

First enemy that counters a verb: **blocks light attacks from the front.** Idle pose is **shield raised** (`idle:[18]`), so the resting state visibly shows the guard.

| Field | Value |
|---|---|
| File | `shieldbearer.png` |
| Cell | **97 × 134** (Path A) · visualHeight 112 |
| Stats | 120 HP · 6 dmg · 92 px/s · can jump · combat 78×80 |
| Costume | **bronze, heavier:** large **round shield** front-and-center (the gameplay-readable feature — it's what your light pings off), helm, spear/short sword. Bulkier silhouette than the swordsman. |

| anim | indices | frames | notes |
|---|---|---|---|
| idle | `[18]` | 1 | **shield raised** (shares the block frame) |
| walk | `[1,2,3,4,5]` | 5 | leg QA gate; shield stays up |
| block | `[18,19]` | 2 | guard |
| attack | `[12,13]` | 2 | **overhead chop** (drops guard to swing — the opening) |

---

## TAYGETOS WOLF — fast quadruped · P0

A bespoke **quadruped** (engine has a `WolfRig`; art would replace/supplement it). 55 HP glass cannon, **faster than the player (235 vs 200)** — "must be fought, not outrun." Often in packs.

| Field | Value |
|---|---|
| File | `wolf.png` (new) |
| Cell | suggest **~220 × 140** (matches existing wolf asset width) · confirm visualHeight ~70-ish to gameplay |
| Stats | 55 HP · 8 dmg · **235 px/s** · 0.22s wind-up · activates 460px · jumps · combat 76×70 |
| Costume | lean grey/brown wolf, **Taygetos** mountain beast. Aggressive low stance. Readable as fast/dangerous. |
| Format | **Path A strip if frame count ≤ ~40** (≤4096px at this cell); else Path B grid. |

| anim | frames (suggest) | notes |
|---|---|---|
| idle/prowl | 2-4 | low ready stance |
| run | **6-8** | the signature — a fast, fluid gallop; this is the most-seen wolf anim, make it smooth |
| leap | 2-3 | jump to chase |
| bite | 2-3 | quick snap, 0.22s wind-up |
| hurt/dead | 1-2 each | |

> Quadruped walk QA: leg-blob count will legitimately be higher (4 legs can separate). Judge by *eye + silhouette readability*, not the strict 1-blob rule that applies to bipeds. The real failure to catch is **scatter/melt**, not honest leg separation.

---

## BRUTE — slow heavy · P1

Slow tank with a club. Different cell size already (**160 × 139**).

| Field | Value |
|---|---|
| File | `brute.png` |
| Cell | **160 × 139** (Path A) · visualHeight 128 |
| Stats | 130 HP · 7 dmg · 78 px/s · combat 90×100 |
| Costume | big, broad Persian bruiser, heavy **club**, minimal armor but lots of mass. Wide, lumbering silhouette. |

| anim | indices | frames |
|---|---|---|
| idle | `[0]` | 1 |
| walk | `[0,1,2,3,4,5]` | 6 (lumbering) |
| attack | `[0,1,2,3,4,5]` | 6 (slow club raise → slam, long recovery) |

---

## IMMORTAL — elite tank · P1

The mid-game wall the How-to-Play warns about. 500 HP / **50 dmg** (half your bar). Larger cell (**190 × 136**), tallest non-boss (visualHeight 150).

| Field | Value |
|---|---|
| File | `immortal.png` |
| Cell | **190 × 136** (Path A) · visualHeight 150 |
| Stats | 500 HP · 50 dmg · 95 px/s · jumps · combat 120×60 |
| Costume | **dark-armored, purple cape, gold crest.** Imposing, ornate — visibly elite/"more than mortal." The darkest, richest of the humanoids. |

| anim | indices | frames |
|---|---|---|
| idle | `[0]` | 1 |
| walk | `[0,1,2,3]` | 4 |
| attack | `[0,1,2,3]` | 4 (heavy, telegraphed — it's a huge hit) |

---

## SHADE OF THE SLAIN — translucent mimic · P1

A translucent purple **doppelganger** that mimics the player (jumps when you jump, strikes a beat behind). Fastest wind-up (0.18s).

| Field | Value |
|---|---|
| File | `shade.png` |
| Cell | **97 × 134** (Path A) · visualHeight 116 |
| Stats | 90 HP · 8 dmg · 205 px/s · always hunts (720px) · combat 96×90 |
| Costume | a **ghostly echo of the player's silhouette** (it mimics him) — purple/violet, **uniformly translucent (~60% flat alpha, NOT per-pixel gradient)**, wispy lower edge acceptable as design. |

| anim | indices | frames | notes |
|---|---|---|---|
| idle | `[0]` | 1 | |
| walk | `[1,2,3,4,5]` | 5 | wispy legs OK; judge by eye |
| jump | `[7,8,9,10]` | 4 | mirrors player |
| attack | `[15,16]` | 2 | a beat-behind strike |

> **Translucency note:** use a flat global alpha for the ghost look. The earlier "shade" sheet that scored 35% anti-aliased (per-pixel soft alpha) is the **wrong** way — it reads as a blurry smudge. Hard pixel edges + uniform partial alpha = crisp ghost.

---

## ALLY (pre-betrayal Brasidas) · P1

Brasidas fighting *beside* you in Act II before the turn. Name-tagged blue in engine.

| Field | Value |
|---|---|
| File | `ally.png` |
| Cell | **97 × 134** (Path A) · visualHeight 116 |
| Costume | a Spartan **comrade** — similar build to the hero but distinct (different crest color/cape) so he reads as an ally, not a copy. Heroic, trustworthy silhouette (the betrayal lands harder if he looked like a friend). |

| anim | indices | frames |
|---|---|---|
| idle | `[0]` | 1 |
| walk | `[1,2,3,4,5]` | 5 |
| attack | `[15,16]` | 2 |

---

## BRASIDAS, THE BETRAYER (post-turn) · P1

The Act II turncoat mini-boss. Hardest non-boss. Slightly larger (visualHeight 124 — "a champion").

| Field | Value |
|---|---|
| File | `brasidas.png` |
| Cell | **97 × 134** (Path A) · visualHeight 124 |
| Stats | 300 HP · 12 dmg · 175 px/s · jumps · combat 100×90 |
| Costume | the ally **turned** — same character but now menacing: darker palette, a mark of betrayal (e.g. a different crest/sigil), more aggressive stance. Should read as "the friend, corrupted." |

| anim | indices | frames |
|---|---|---|
| idle | `[0]` | 1 |
| walk | `[1,2,3,4,5]` | 5 |
| jump | `[7,8,9,10]` | 4 |
| attack | `[15,16]` | 2 |

---

## Summary table

| Sheet | Cell | Path | visualHeight | Priority | Key distinct feature |
|---|---|---|---|---|---|
| spartan (player) | 97×134 | A | 116 | P0 | red+gold, crest+cape, spear+shield |
| swordsman | 97×134 | A | 110 | P0 | steel-blue, Phrygian cap, sword |
| archer | 97×134 | A | 112 | P0 | green, bow, far-perched |
| shieldbearer | 97×134 | A | 112 | P0/P1 | bronze, big round shield, shield-up idle |
| wolf | ~220×140 | A/B | ~70 | P0 | grey quadruped, fast gallop |
| brute | 160×139 | A | 128 | P1 | broad, club, lumbering |
| immortal | 190×136 | A | 150 | P1 | dark armor, purple cape, gold crest |
| shade | 97×134 | A | 116 | P1 | translucent purple player-echo |
| ally | 97×134 | A | 116 | P1 | Spartan comrade |
| brasidas | 97×134 | A | 124 | P1 | corrupted ally, champion-size |
