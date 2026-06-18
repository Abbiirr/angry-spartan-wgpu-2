# Environments & Backgrounds

Sources: `src/ui/LevelBackground.ts`, `Levels.ts`, theme. The game is a **side-scroller** with a **5-layer parallax** backdrop and **flat-colored platform solids** (platforms are currently drawn as tinted rectangles, not tiled art — opportunity for real tile art at P2).

**World geometry (fixed):** logical view **910 × 512**. Ground top at **y = 452**. Origin top-left, x→right, y→down. Levels are wide (3200–4600px). Camera follows after the player passes x ≈ 455.

---

## 1. Parallax backdrop sets · P1 (Dawn set) / P2 (per-act)

### Current state
All five acts share **one** 5-layer ansimuz/Luis-Zuno mountain set (CC0), re-tinted into two moods. This causes the `morning_level_looks_like_night` issue — the "morning" tint is too dark.

### Layer structure (must match the engine's scroll factors)
Deliver each backdrop as **5 horizontal layers**, each a wide PNG (seamless horizontal tile or wide enough to cover the level + parallax slack). The engine scrolls them by camera-X at these factors:

| Layer | Scroll factor | Content |
|---|---:|---|
| 1 — Far sky/background | **0.10** | sky gradient, sun/moon, distant haze |
| 2 — Far peaks | **0.20** | faint distant mountains |
| 3 — Mountains | **0.35** | mid mountains, the main range |
| 4 — Trees | **0.60** | tree line / nearer terrain |
| 5 — Foreground | **0.85** | closest silhouette band, ground-adjacent detail |

**Authoring rules for parallax layers:**
- **Seamless horizontal tiling** (left edge matches right edge) OR a single wide image ≥ level width × (1 + slack). Tiling is preferred (smaller files).
- **Height** ~512+ (logical view height) with extra at top/bottom for camera slack.
- **Transparent** where a layer should show the layers behind it (layers 2-5 have transparent sky regions).
- **No baked parallax offset** — layers are flat, the engine moves them.
- If a layer fails to load, the engine falls back to a flat sky — so keep layer 1 a usable standalone sky.

### Priority deliverable — **Dawn/Morning set** (P1)
A genuinely **bright dawn** 5-layer set for Levels 1, 3, 5 (replaces the too-dark tinted morning). Cool-but-luminous: pale gold sun low on the horizon, blue-pink sky gradient, mist in the valleys. This directly fixes `morning_level_looks_like_night`.

Palette anchor: lift the sky to a bright `#b9cdf0`-ish blue with warm dawn accents; keep mountains in cohesive bronze/steel so the parallax matches the sprite palette.

### Optional per-act backdrops (P2)
Five acts have distinct fiction; unique backdrops would sell them. In act order:

| Level | Act fiction | Backdrop brief |
|---|---|---|
| 1 — The Hot Gates | hold the pass | a narrow mountain **pass / gates**, dawn, Thermopylae-like cliffs |
| 2 — Dusk March | march at dusk, betrayal | **dusk** purple sky, marching column mood, darker |
| 3 — Field of Immortals | attrition vs. elites | a vast **battlefield/field**, morning, distant ranks |
| 4 — The Wrath Behind | race a death-wall | foreboding **dusk**, a literal collapsing mountain behind (ties to the hazard set-piece) |
| 5 — Gates of Olympus | storm Olympus | ascending toward **Olympus**, morning, grander/divine |

> Keep all backdrops in the shared 5-layer structure + scroll factors so no engine change is needed — only the art swaps per level (the level's `background` field already selects the set).

---

## 2. Platforms & ground tiles · P2

### Current state
Platforms are **flat tinted rectangles** (drawn with a lit top edge tinted to the level's mood). The ground is a full-width solid. No tile art.

### Opportunity
Replace the flat rectangles with **tiled platform/ground art** for texture and mood. If pursued:

| Asset | Spec |
|---|---|
| **Ground tile strip** | seamless horizontal tile, ~**64–128px** tall band that reads as the ground surface (rock/dirt/marble per act). Top edge must align to y = 452. Lit on top (light source upper-left). |
| **Platform tile** | a **9-slice** or simple 3-part (left cap / middle tile / right cap) so any platform width (`w` varies 150–220px) can be built. Cell height matches platform `h` (mostly 24px, some 20). Top edge lit. |
| **Hurdle blocks (Level 4)** | small solid blocks, ~36–42px wide, 56–74px tall (see `Levels.ts` race platforms). Rocky debris look (they're the "mountain's fall" hurdles). |

**Per-act surface variants (optional):** rock (Hot Gates), trodden earth (Dusk March), bone-strewn field (Field of Immortals), cracking stone (the race), marble/divine (Olympus).

> **Engine note:** platforms are currently colored `Graphics`. Using tile art means drawing sprites at platform rects instead of fills — a small renderer change, not a format issue. Deliver tiles as standalone PNGs; the team wires them to the platform geometry.

---

## 3. Set-piece: the race hazard (Level 4) · P1-P2

Level 4 is a **race** against **"the Mountain's Fall"** — a death-wall advancing at 178px/s after a 2.2s grace. The engine currently draws it as "a dark-red zone with a glowing orange leading edge and flickering embers."

**Art opportunity — animated hazard wall:**
| Element | Spec |
|---|---|
| Wall body | a tall (full view height 512+) **vertical band**, dark-red collapsing-mountain texture, scrolls with the hazard. Seamless vertically. |
| Leading edge | a glowing **orange/ember leading edge** — the player-readable "death line." Animated flicker (3-5 frames) or a shader-friendly gradient strip. |
| Embers/dust | particle-friendly ember sprites (small, see VFX doc) bursting off the edge. |

Keep it readable as **"this is death, stay left of it."**

---

## 4. Menu / title background · (exists)

`menubg.png` is already **1980 × 1080** (a red Spartan-phalanx background) and is fine per the asset audit. The main menu shows title **ANGRY SPARTAN** / subtitle **"THIS · IS · BROWSERTA"** over it (text is engine-rendered in Cinzel). No new art required unless a redesign is wanted (P2).

---

## Environment summary

| Asset | Priority | Format |
|---|---|---|
| **Dawn 5-layer parallax** (fixes morning bug) | **P1** | 5 seamless wide PNGs, scroll-factor layers |
| Race hazard wall set | P1-P2 | tall scrolling band + animated ember edge |
| Per-act parallax sets (×5) | P2 | 5-layer each, same structure |
| Ground/platform tiles | P2 | seamless tile + 3-part platform + hurdle blocks |
| Menu bg | done | 1980×1080 exists |

**Golden rule:** keep every backdrop in the **5-layer / fixed-scroll-factor** structure so the engine needs no change — only the art swaps per level.
