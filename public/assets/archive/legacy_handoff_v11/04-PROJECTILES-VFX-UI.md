# Projectiles, VFX, Weapons & UI

Sources: `src/systems/CombatSystem.ts`, `Particles.ts`, `HUD.ts`, `theme.ts`. Most of these are currently **code-drawn `Graphics`** or **orphaned PNGs on disk** that need replacing/wiring. All use the canonical palette (`00-MASTER-SPEC.md` §3).

---

## 1. Projectiles

### Arrow (archer) · P1
The archer fires **gravity-arced, leading** arrows (treated as melee for blocking). Currently code-drawn; an orphaned `arrow.png` (1505×531) exists but is oversized/unused.

| Field | Value |
|---|---|
| File | `arrow.png` (replace) |
| Size | small — suggest **~48 × 12px** source (a single arrow, pointing right; engine rotates it to the arc angle) |
| Look | bronze/wood shaft, fletching, steel tip. Readable at speed against both bright and dark backdrops — give it a 1px dark outline or rim so it doesn't vanish. |
| Frames | 1 (static; engine rotates it along its velocity vector). Optionally a 2-3 frame **trail/whoosh** variant. |
| Anchor | center, pointing **+x** (right) at 0° so rotation math is clean. |

> Don't bake the arc into the art — the engine arcs and rotates it. One clean rightward arrow is all that's needed.

### (Player has no projectile)
The player is melee-only (spear + shield). No player projectile asset needed.

---

## 2. Weapons (held) · P2

Weapons are currently part of the procedural rig / code. If sprites are wanted as separate held items (for the `CharacterRig` fallback path), deliver each pointing **+x**, anchored at the grip:

| Weapon | Used by | Brief |
|---|---|---|
| Spear | player, some Persians | long shaft, bronze tip; the hero's signature |
| Sword | swordsman | short steel blade |
| Bow | archer | recurve, bronze/wood (the nocked arrow is the projectile) |
| Club | brute | heavy wooden/bronze bludgeon |
| Round shield | player, shieldbearer | the gameplay-readable guard — gold (player) / bronze (shieldbearer) |

Orphaned `spear.png` (850×850) exists — likely re-usable/resizable. These are **P2** (the sprite-sheet characters already include their weapons in-frame; weapon sprites only matter for the procedural rig path).

---

## 3. Health orb / pickup · P2

On death, enemies have a **40% chance to drop a +30 health orb**. Currently code-drawn; orphaned `red-orb.png` (600×600) exists.

| Field | Value |
|---|---|
| File | `red-orb.png` (replace) or new `health_orb.png` |
| Size | small — suggest **~32 × 32px** |
| Look | a glowing **red/green health orb** (green reads as "heal" most clearly; red ties to the bestiary's "+30 health" wording — pick one and be consistent). Soft inner glow, 1px rim. |
| Frames | a **4-6 frame** pulse/bob loop is ideal (it's a pickup, should attract the eye). |

---

## 4. VFX / particles · P1-P2

The engine spawns particles (`Particles.ts`) on combat events. Currently code-drawn sparks; small sprite sheets would upgrade them. Each is a tiny **additive-friendly** sprite (bright on transparent), a few frames:

| Event | Current | Sprite brief |
|---|---|---|
| **Light hit** | gold sparks | small **gold spark** burst, 3-4 frames |
| **Heavy hit** | more gold sparks + shake | bigger **gold spark/impact**, 4-5 frames |
| **Shield clang** (block) | blue sparks | **blue clang** spark, 3-4 frames |
| **Death** | red burst | **red burst**, 4-6 frames |
| **Cyclops shockwave** | brown dust L/R | **brown dust** plume, 4-6 frames, ground-level |
| **Race embers** | flickering embers | small **orange ember** particles, 2-4 frames |

**Format:** each as a small strip (e.g. 5 frames of ~32–64px), additive look (bright core, transparent edge). Colors from palette: gold `#f0d878`, rage/ember `#ff7a18`, blue `#3fa7d6`, red `#e23b46`, dust = bronze `#8a6d3b` desaturated.

> Corpses rotate+fade over ~1.1s (engine-handled, no art). Screen shake is code. These VFX are **enhancements** — the game works without them — so **P1-P2**.

---

## 5. HUD / UI kit · P1-P2

The HUD is a fixed screen-space overlay (`HUD.ts`). Bars are currently code-drawn `Graphics`; several orphaned bar PNGs exist on disk (`HealthBarFill.png` 54×6, `HealthBarFrame.png` 60×10, `rageFill.png` 1200×1200, `rageFrame.png` 1800×1800, `staminaBar.png` 1045×145) — inconsistent sizes, need a coherent kit.

### Player bar kit (top-left) · P1
Three stacked bars: **HP** (green→red <30%), **STA** stamina (blue), **RAGE** (orange→bright-red when active, with a **"Q!"** prompt when full).

Deliver a **consistent bar kit** — for each bar a **frame** (empty container) + **fill** (the colored bar), designed as **9-slice or simple 2-part** so the engine scales fill to current value:

| Bar | Frame | Fill color | Note |
|---|---|---|---|
| HP | bronze/gold frame | green `#4caf50` / red `#d03b2c` <30% | |
| STA | matching frame | blue `#3fa7d6` | |
| RAGE | matching frame | orange `#ff7a18` / bright-red when active | "Q!" prompt is engine text |

**Make all three the same height/style** (the current orphans are wildly different sizes). Suggest ~**200×24px** logical each; author crisp.

### Enemy floating health bar · P1
Each activated enemy carries a small floating bar above its head (green→amber→red). Currently code-drawn. A tiny **bar sprite** (frame + fill, ~**40×6px**) would replace it.

> **Note (`enemy_health_bars_float_detached` issue):** the *detachment* is a **code** Y-offset bug, not an art problem — but adopting a proper bar sprite is the moment to also fix the offset. Flag to engineering.

### Boss health bar (bottom-center) · P2
Wide red bar + boss name (THE MINOTAUR / THE CYCLOPS / ARES, GOD OF WAR). Engine-drawn; a styled **frame sprite** (ornate, gold-edged, ~**600×28px**) would elevate boss fights. Name text stays engine (Cinzel).

---

## 6. Fonts (exist, no art)
**Cinzel** (titles) + **EB Garamond** (body) are bundled OFL fonts loaded via FontFace. No art needed.

---

## Projectiles/VFX/UI summary

| Asset | Priority | Format |
|---|---|---|
| Arrow | P1 | ~48×12 static, points +x |
| Health orb | P2 | ~32×32, 4-6 frame pulse |
| Hit/clang/death/dust/ember VFX | P1-P2 | small additive strips, 3-6 frames |
| Player bar kit (HP/STA/RAGE) | P1 | consistent frame+fill, 9-slice, ~200×24 each |
| Enemy floating HP bar | P1 | ~40×6 frame+fill (+ code offset fix) |
| Boss bar frame | P2 | ornate ~600×28 |
| Weapons (held) | P2 | per-weapon, points +x, grip-anchored |

**Cross-cutting:** everything uses the canonical palette so UI, VFX, and sprites read as one game. Additive VFX = bright core on transparent. Bars = 9-slice so the engine scales fill to value.
