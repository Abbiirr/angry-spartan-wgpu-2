# 7 · Asset Requests — what to make, exactly

The complete, numbers-first list of every asset **Angry Spartan** needs: brand-new art,
redesigns of existing art, and the orphaned files already on disk that need wiring-in or
replacing. Built by cross-checking the four documented issues in [`../issues/`](../issues/)
against the real asset pipeline in code (`src/core/Assets.ts`, `src/entities/SpriteCharacter.ts`,
`src/entities/CharacterRig.ts`, `src/ui/LevelBackground.ts`, `src/core/AudioManager.ts`) and the
on-disk inventory in `public/assets/`.

> **How to use this doc.** Each request is a row with explicit pixel dimensions, frame counts,
> palette, file path, and priority. Make them in **priority order** (P0 → P1 → P2). When a sheet
> is done, drop it in `public/assets/img/`, register it in `src/core/Assets.ts`, and update the
> matching entry in `SPRITE_DEFS` (frame size + anim frame indices) — see §7.2.

---

## 7.0 Current state in one paragraph

Five thematically distinct acts currently share **two** mountain backdrops (the same 5-layer
ansimuz parallax, tinted "morning" or "dusk"). **Six** humanoids (player, swordsman,
shieldbearer, shade, ally, Brasidas) are the **same `spartan.png` sheet recolored by a tint** —
which is why the player and enemies are hard to tell apart. Three bosses (Minotaur, Cyclops,
Ares) and the Wolf are **drawn procedurally in code** (no art at all). The HUD bars, arrows,
health orbs and weapons are also **code-drawn `Graphics`**, while a pile of unused art
(`HealthBarFrame.png`, `rageFill.png`, `arrow.png`, `red-orb.png`, `morningBG.jpeg`, …) sits
orphaned on disk. So: lots to make, and lots already half-there.

---

## 7.1 How the four issues map to assets

| Issue (`../issues/…`) | Fix is… | Asset action in this doc |
|---|---|---|
| `home_screen_is_pixelated` | **mostly code** (render at device resolution, not a fixed 910×512 buffer) | Author **all** art at **2× on-screen size** (§7.2 global rule) so it has detail to show once the renderer is fixed. `menubg.png` is already 1980×1080 — fine. |
| `enemy_health_bars_float_detached` | **code** (bar Y-offset) | Adopt the orphaned **HUD bar kit** + a proper **enemy HP-bar sprite** (§7.6). The offset still needs the code fix regardless. |
| `morning_level_looks_like_night` | **asset + code** | **New "Dawn/Morning" 5-layer parallax set** (§7.5, P1). Optionally per-act backdrops (P2). |
| `player_and_enemies_look_alike` | **asset** | **Dedicated, visually distinct sheets** for swordsman / shieldbearer / shade / ally / Brasidas, split off the shared `spartan.png` (§7.4, P0/P1). |

---

## 7.2 Global authoring rules (read once, applies to every sprite)

**Format & geometry**
- **PNG, 32-bit RGBA**, fully transparent background. No baked drop-shadow.
- **One character per sheet.** Frames are equal-size cells.
- **Anchor / baseline:** character is **horizontally centered** in the cell and its **feet sit on
  the bottom edge** of the cell (the engine anchors at `(0.5, 1)` and aligns the cell bottom to
  the ground). Keep the foot baseline identical across every frame so the character doesn't bob.
- **2× rule:** author at **2× the on-screen (logical) size**. The game's logical space is
  **910×512**; on a 1080p screen that's upscaled ~2.1×, so 1× art goes soft (this is the
  `home_screen_is_pixelated` issue). Every "frame size" below is already the **2× source size**.
- **Trim:** keep dead space below the feet to ~0 (or note it so we set `footTrim`). Headroom of a
  few px above the tallest pose is fine.

**Sheet layout — IMPORTANT pipeline note.** The current slicer
(`SpriteCharacter.ts:157`) reads a **single horizontal strip** (`frame = i*fw, 0, fw, fh`). For
the larger animation sets below we want **grid sheets** (`cols × rows`). That is a **one-line
generalization** we'll make: `col = i % cols`, `row = floor(i / cols)`. So: **deliver grid
sheets** with the `cols × rows` given per row below, frame index counting **left→right,
top→bottom starting at 0**. Keep sheet width **≤ 4096 px** (WebGL safe).

**Canonical frame order** (so indices line up with `SPRITE_DEFS`; omit anims a character doesn't
use, keep the remaining order):

```
idle, walk, run, jump, fall, light, heavy, attack(generic), block, hurt, dead, 
special_telegraph, special_act, special_recover     ← (bosses only)
```

**Palette (from `src/ui/theme.ts` — use these exact hexes for UI/trim coherence):**
gold `#c9a227`, bright-gold `#f0d878`, red `#b3202a`, bright-red `#e23b46`, bronze `#8a6d3b`,
bone `#e8e0cf`, steel `#9aa3ad`, dark `#0a0a0c`; bars HP-green `#4caf50`, HP-red `#d03b2c`,
stamina-blue `#3fa7d6`, rage-orange `#ff7a18`.

---

## 7.3 Player character — REDESIGN (P0)

The hero **Lykos, "the Wolf of Sparta"** — red-caped, gold-crested, **spear + round shield**.
Currently `spartan.png` (2037×134, 21 frames of 97×134) with **no hurt/dead/run** frames (they
fall back to idle/jump). Redesign for crispness (2×) and a full anim set, and to look clearly
**heroic and distinct** from the enemy soldiers (issue `player_and_enemies_look_alike`).

| Field | Value |
|---|---|
| File | `public/assets/img/spartan.png` (replace) |
| Frame cell (2×) | **192 × 272** px |
| Body AABB (gameplay) | 46 × 84 (visualHeight 116) |
| Grid | **6 cols × 6 rows** (36 frames) → sheet **1152 × 1632** |
| Anims (frames) | idle 4 · walk 6 · run 6 · jump 2 · fall 2 · light 3 · heavy 4 · block 2 · hurt 2 · dead 5 |
| Look | red body, gold trim, dark-red cape (`#8c1c24`), gold crest (`#c9a227`), bronze shield, spear |
| Priority | **P0** |

---

## 7.4 Enemy & ally sheets

All six humanoids below currently **reuse `spartan.png` with a tint**. Give each its **own
silhouette** so friend/foe and enemy types read instantly. Frame cells are 2× source.

| # | Character | Status | File (`…/img/`) | Frame cell (2×) | Body AABB / visH | Grid → sheet px | Anims (frames) | Look / palette | Prio |
|--|--|--|--|--|--|--|--|--|--|
| 1 | **Swordsman** | **NEW** (was tint `#8893a6`) | `swordsman.png` | 192×272 | 40×80 / 110 | 6×3 (18) → 1152×816 | idle 2 · walk 6 · attack 4 · hurt 2 · dead 4 | steel-blue **Persian** soldier, scale armor, wicker/crescent shield, scimitar | **P0** |
| 2 | **Shieldbearer** | **NEW** (was tint `#b5793f`) | `shieldbearer.png` | 200×280 (wide shield) | 44×84 / 112 | 5×4 (20) → 1000×1120 | idle 2 · walk 6 · block 2 · attack(overhead) 4 · hurt 2 · dead 4 | heavy **bronze**, big front round shield, short sword; read "blocks light" | **P0** |
| 3 | **Shade of the Slain** | **NEW** (was tint `#6a4fb0`, α0.8) | `shade.png` | 192×272 | 46×84 / 116 | 6×3 (17→18) → 1152×816 | idle 2 · walk 6 · attack 3 · hurt 2 · dead(dissipate) 4 | translucent **spectral violet** doppelgänger, tattered, hollow eyes; keep ~0.8 alpha | **P1** |
| 4 | **Ally Spartan** (Brasidas pre-turn) | NEW (was tint `#9fc2e8`) | `ally.png` | 192×272 | 46×84 / 116 | 6×2 (11→12) → 1152×544 | idle 2 · walk 6 · attack 3 | a Spartan in **blue/steel** trim — clearly "on your side" | P1 |
| 5 | **Brasidas, the Betrayer** | **NEW** (was tint `#7a1f1f`) | `brasidas.png` | 220×300 (champion) | 46×88 / 124 | 6×4 (23→24) → 1320×1200 | idle 2 · walk 6 · light 3 · heavy 4 · jump 2 · hurt 2 · dead 4 | corrupted **blood-crimson** champion, ornate, larger than rank-and-file | P1 |
| 6 | **Archer** | **EXPAND/REDESIGN** (5 frames now) | `archer.png` | 192×272 | 40×82 / 112 | 5×3 (15) → 960×816 | idle 2 · walk 3 · draw 3 · release 2 · hurt 2 · dead 3 | green-clad Persian archer, recurve bow, quiver; clear **draw→release** read | **P1** |
| 7 | **Brute** | **EXPAND/REDESIGN** (6 frames now) | `brute.png` | 320×280 (wide club) | 58×92 / 128 | 5×4 (20) → 1600×1120 | idle 2 · walk 6 · windup 3 · slam 3 · hurt 2 · dead 4 | hulking club bruiser, fur/leather, brown `#6e3b2a`; telegraph the slow swing | P1 |
| 8 | **Immortal** (elite) | **REDESIGN** (4 frames, upscaled) | `immortal.png` | 320×320 (taller) | 64×104 / 150 | 6×3 (18) → 1920×960 | idle 2 · walk 4 · attack 4 · jump 2 · hurt 2 · dead 4 | dark-armored elite `#2a2440`, **purple cape, gold crest**, spear+shield, imposing | **P1** |

> After delivery: register each new `texKey` in `Assets.ts` `IMAGES`, add a `SPRITE_DEFS` entry
> (or remove the `baseTint`), and the entity automatically switches from tinted/procedural to the
> real sheet (`SpriteCharacter.available()` gates it).

---

## 7.5 Bosses & the Wolf — NEW art to replace procedural rigs (P1)

These four are **100% code-drawn today** (`CharacterRig` / `WolfRig`). Real sheets are the single
biggest visual upgrade. Bosses are big → use grid sheets, width ≤ 4096.

| # | Character | File | Frame cell (2×) | Body AABB / visH | Grid → sheet px | Anims (frames) | Look | Prio |
|--|--|--|--|--|--|--|--|--|
| 9 | **Taygetos Wolf** | `wolf.png` | 220×140 (quadruped) | 56×38 / 58 | 6×3 (18) → 1320×420 | idle 2 · run 6 · leap 2 · bite 3 · hurt 2 · dead 3 | grey wolf `#6f6f78`, lean, fast; reads as a pack predator | **P1** |
| 10 | **The Minotaur** (boss) | `minotaur.png` | 440×400 | 72×150 / 172 | 6×5 (27→30) → 2640×2000 | idle 2 · walk 6 · attack 4 · **charge_telegraph 3 · charge_run 3 · recover 2** · hurt 2 · dead 5 | bull-headed brown giant, horns, great club; **charge** special | **P1** |
| 11 | **The Cyclops** (boss) | `cyclops.png` | 520×480 | 92×196 / 214 | 6×5 (27→30) → 3120×2400 | idle 2 · walk 6 · attack 4 · **pound_telegraph 3 · leap 3 · slam+recover 2** · hurt 2 · dead 5 | single huge eye, stone-grey `#6b6552`, two-handed maul; **ground-pound** special | **P1** |
| 12 | **Ares, God of War** (final boss) | `ares.png` | 400×420 | 60×168 / 184 | 6×5 (27→30) → 2400×2100 | idle 2 · walk 6 · attack 4 · **charge_telegraph 3 · charge_run 3 · recover 2** · hurt 2 · dead 5 | gold-helmed war-god, **dark-red cape `#4a0d0d`, gold shield/trim**; menacing | **P1** |

> **Boss special-move frames are required**, not optional — the telegraph→act→recover cycle is
> the core of every boss fight (`updateSpecial()` in `Enemy.ts`). The **recover** frames are the
> "hit me now" window; make them visually exposed/vulnerable.

---

## 7.6 Backgrounds & parallax

The engine (`LevelBackground.ts`) draws **5 tiling layers**, each scaled so its height = 512 and
scrolled at a fixed factor. Layers **must tile seamlessly left↔right**. Current art is **160 px
tall** (upscaled 3.2× — the soft pixel look). Two style choices:
- **Pixel-art (match current):** keep height **~160–180 px** (nearest-neighbor).
- **HD (recommended, kills the upscale blur):** author at **height 540 px** (≥512 logical, 2×).

**Layer set spec (one "set" = 5 files):**

| Layer (`texKey`) | Scroll | Width (HD / pixel) | Height | Notes |
|---|--:|--|--:|--|
| sky+sun/moon (`pbg`) | 0.10 | 1024 / 272 | 540/160 | contains the celestial body + sky gradient |
| far peaks (`pfar`) | 0.20 | 1024 / 272 | 540/160 | hazy silhouettes |
| mountains (`pmount`) | 0.35 | 1536 / 544 | 540/160 | main ridgeline |
| trees (`ptrees`) | 0.60 | 1536 / 544 | 540/160 | mid treeline |
| foreground (`pfg`) | 0.85 | 1536 / 544 | 540/160 | near trees/ground fringe |

| # | Background set | Status | Prio | Notes |
|--|--|--|--|--|
| 13 | **Dawn / Morning set** (5 layers) | **NEW** — fixes `morning_level_looks_like_night` | **P1** | warm gold/rose dawn sky, a **rising SUN (not a moon)**, brighter haze. Used by Levels 1/3/5. Files e.g. `parallax/dawn-*.png`. |
| 14 | Dusk set (5 layers) | KEEP (current ansimuz) | — | already shipping; optionally re-cut to HD 540px to match the dawn set. |
| 15 | **Per-act themed sets** (5 × 5 layers = 25 files) | NEW (stretch) | **P2** | give each act its own place instead of "mountains again": L1 **coastal cliffs + sea** (Hot Gates), L2 **forest treeline** (Dusk March), L3 **battlefield of the dead** (Field of Immortals), L4 **collapsing mountain + fire** (The Wrath Behind), L5 **marble + clouds + sky** (Gates of Olympus). |

> The orphaned `morningBG.jpeg` (402×320) and `DUSK.png` (1202×320) are **loaded but never drawn**
> — too small to be sky backdrops. Either retire them or fold into the new sets (§7.10).

---

## 7.7 Set-pieces & FX

| # | Asset | Status | File | Size (2×) | Spec | Prio |
|--|--|--|--|--|--|--|
| 16 | **Race death-wall** ("the Mountain's Fall") | NEW (now `Graphics`) | `hazard-wall.png` (+ optional `hazard-edge-strip.png`) | wall **300 × 560**, edge strip **96 × 560 × 4 frames** = 384×560 | dark-red rolling stone/fire body (tileable vertically) + bright animated orange leading edge with embers | P2 |
| 17 | **Particle dab textures** (optional) | NEW (now `Graphics`) | `fx/spark.png`, `fx/dust.png` | 16×16 each | soft round dab; tinted in code (gold hit, blue clang, red death, brown dust) | P2 |

---

## 7.8 Projectiles & pickups

| # | Asset | Status | File | Size (2×) | Spec | Prio |
|--|--|--|--|--|--|--|
| 18 | **Arrow** | REDESIGN orphan (`arrow.png` is 1505×531, unused; arrow is `Graphics`) | `arrow.png` | **48 × 12** | side-on arrow, fletching + bronze head, pointing +x; engine flips for direction | P1 |
| 19 | **Health orb** | REDESIGN orphan (`red-orb.png` 600×600, loaded-but-unused; orb is `Graphics`) | `red-orb.png` | **48 × 48** (+ optional 4-frame pulse → 192×48) | glowing red `#d0241f` orb with bright core, soft halo | P1 |

> Weapons (spear/sword/club/bow) are **part of each character sheet** — no separate weapon files
> needed. The orphan `spear.png` (850×850) can be retired.

---

## 7.9 HUD & UI kit

The HUD (`HUD.ts`, `Bar.ts`) draws plain rectangles. A textured kit makes it feel finished and
lets us fix the enemy-bar issue with real art. Deliver **frame + fill pairs** (or 9-slice) at 2×.

| # | Element | File | On-screen px | Source (2×) | Spec | Prio |
|--|--|--|--|--|--|--|
| 20 | HP bar (frame+fill) | `ui/hp-frame.png`, `ui/hp-fill.png` | 220×20 | 440×40 | green fill `#4caf50` → red `#d03b2c` <30%; bronze frame | P1 |
| 21 | Stamina bar | `ui/sta-frame.png`,`ui/sta-fill.png` | 160×12 | 320×24 | blue `#3fa7d6` | P1 |
| 22 | Rage bar | `ui/rage-frame.png`,`ui/rage-fill.png` | 160×12 | 320×24 | orange `#ff7a18`, bright-red when active | P1 |
| 23 | **Enemy floating HP bar** | `ui/enemy-hp.png` (frame+fill) | 36×6 | 72×12 | tiny green→amber→red; pairs with the **code fix** to the bar offset (issue 2) | P1 |
| 24 | Boss bar (frame+fill+caps) | `ui/boss-frame.png`,`ui/boss-fill.png` | 400×16 | 800×32 | wide red `#e23b46`, ornate end-caps | P1 |
| 25 | "Q!" rage-ready badge | `ui/q-prompt.png` | 24×24 | 48×48 | gold/red key-prompt glyph | P2 |
| 26 | Menu caret ▸ | `ui/caret.png` | 20×20 | 40×40 | gold selection arrow | P2 |
| 27 | HUD panel backing | `ui/hud-panel.png` | 250×92 (9-slice) | 9-slice tile | optional carved-stone/bronze frame behind the bars | P2 |

> Orphans to replace/retire here: `HealthBarFrame.png` (60×10), `HealthBarFill.png` (54×6),
> `rageFrame.png` (1800×1800!), `rageFill.png` (1200×1200), `staminaBar.png` (1045×145) — wrong
> sizes and unused; supersede with this kit (§7.10).

---

## 7.10 Menu & screen art

| # | Asset | Status | File | Size | Prio |
|--|--|--|--|--|--|
| 28 | Main-menu background | KEEP | `menubg.png` (1980×1080) | already hi-res — good | — |
| 29 | Story-card backdrops (per beat) | NEW (now tinted `menubg`) | `story/prologue.png` … `story/epilogue.png` (**7**: prologue, A1–A5, epilogue) | **1820 × 1024** each | P2 |
| 30 | Victory screen art | NEW | `screens/victory.png` | 1820×1024 | P2 |
| 31 | Game-Over art | NEW | `screens/gameover.png` | 1820×1024 | P2 |
| 32 | Level-select thumbnails | NEW | `levelselect/1.png`…`5.png` (**5**) | 480 × 270 each | P2 |
| 33 | Favicon / app icons | NEW (now inline SVG) | `favicon.png`, `icon-180.png`, `icon-512.png` | 32 / 180 / 512 sq | P2 |

**Fonts:** Cinzel (titles) + EB Garamond (body) already ship in `public/assets/fonts/` — **no
request**.

---

## 7.11 Audio

Formats: **SFX** = WAV PCM-16, 44.1 kHz, **mono**, normalized to ~−3 dBFS, <2 s, target <150 KB.
**Music** = OGG Vorbis (~q5), 44.1 kHz, **stereo**, seamless loop, target <2.5 MB.

**Music** — only the menu loop exists (*"Last March of Heroes"*, `menu-music.ogg`). Gameplay is
intentionally silent today, but tense layers would help:

| # | Track | Status | File | Prio |
|--|--|--|--|--|
| 34 | Menu theme | HAVE | `audio/menu-music.ogg` | — |
| 35 | Combat / level loop | NEW | `audio/combat.ogg` | P2 |
| 36 | Boss theme | NEW | `audio/boss.ogg` | P2 |
| 37 | Final-boss (Ares) theme | NEW | `audio/ares.ogg` | P2 |
| 38 | Race theme (Act IV) | NEW | `audio/race.ogg` | P2 |
| 39 | Victory fanfare / Defeat sting (one-shots) | NEW | `audio/victory.ogg`, `audio/defeat.ogg` | P2 |

**SFX** — 3 exist (`light-attack.wav`, `block-hit.wav`, `stab.wav`). Requested **~22 more**:

| Group | Files (count) | Prio |
|--|--|--|
| Combat | heavy-windup, heavy-hit, sword-clash, player-hurt, player-death, enemy-hurt, enemy-death **(7)** | **P1** |
| Movement | jump, land, footstep-a, footstep-b **(4)** | P2 |
| Ranged/defense | arrow-release, arrow-hit, arrow-block (have shield-clang) **(3)** | P1 |
| Abilities/pickups | health-pickup, rage-activate, rage-loop **(3)** | P1 |
| Bosses | boss-charge, boss-pound/slam, boss-roar **(3)** | P1 |
| Moments | betrayal-sting, checkpoint-chime, level-clear, race-rumble (loop) **(4)** | P2 |
| UI | ui-move, ui-confirm, ui-back **(3)** | P2 |

---

## 7.12 Orphaned-asset audit (already on disk in `public/assets/img/`)

| File | Dimensions | Status now | Action |
|--|--|--|--|
| `spartan.png` | 2037×134 | USED (6 tinted entities) | **Redesign** (§7.3) + split out enemies (§7.4) |
| `archer.png` | 485×134 | USED (5 frames) | **Expand/redesign** (§7.4 #6) |
| `brute.png` | 960×139 | USED (6 frames) | **Expand/redesign** (§7.4 #7) |
| `immortal.png` | 760×136 | USED (4 frames) | **Redesign** taller (§7.4 #8) |
| `menubg.png` | 1980×1080 | USED | keep |
| parallax/*.png | 272/544 × 160 | USED (dusk + tinted morning) | keep dusk; **add dawn set** (§7.6) |
| `morningBG.jpeg` | 402×320 | **loaded, never drawn** | retire or fold into dawn set |
| `DUSK.png` | 1202×320 | **loaded, never drawn** | retire or fold into dusk set |
| `red-orb.png` | 600×600 | **loaded, never drawn** (orb is `Graphics`) | **Redesign** to 48×48 (§7.8) |
| `arrow.png` | 1505×531 | **not loaded** | **Redesign** to 48×12 (§7.8) |
| `spear.png` | 850×850 | **not loaded** | retire (weapons live in sheets) |
| `brute_idle.png` | 800×160 | **not loaded** | retire (superseded by `brute.png`) |
| `immortal_idle.png` | 1140×190 | **not loaded** | retire (superseded by `immortal.png`) |
| `HealthBarFrame.png` | 60×10 | **not loaded** | retire → new HUD kit (§7.9) |
| `HealthBarFill.png` | 54×6 | **not loaded** | retire → new HUD kit |
| `rageFrame.png` | 1800×1800 | **not loaded** | retire → new HUD kit |
| `rageFill.png` | 1200×1200 | **not loaded** | retire → new HUD kit |
| `staminaBar.png` | 1045×145 | **not loaded** | retire → new HUD kit |

---

## 7.13 Priority roadmap & totals

**P0 — fixes the look-alike issue + the hero (make first):** player redesign, swordsman,
shieldbearer sheets. **(3 sheets)**

**P1 — core visual upgrade:** shade, ally, Brasidas, archer, brute, immortal sheets; wolf +
Minotaur + Cyclops + Ares sheets; dawn parallax set (5 layers); arrow + orb; HUD kit (6); combat
& boss-critical SFX (~16). **(≈11 character/boss sheets, 5 bg layers, 8 UI/props, ~16 SFX)**

**P2 — depth & polish:** per-act backgrounds (25 layers), race-wall + particle art, story/screen
art (≈14), gameplay/boss/race music (5), remaining SFX (~14), favicon, HUD trims.

**Tally of new/redesigned art pieces:**
- **Character/boss sprite sheets:** **13** (1 player redesign, 4 enemy redesigns/expands, 4 new
  enemy splits, 4 new boss/wolf).
- **Background layers:** **5** (dawn set) P1, **+25** (per-act) P2.
- **Props/FX:** arrow, orb, race-wall, 2 particles = **5**.
- **HUD/UI:** **~8** elements.
- **Menu/screen art:** **~14** (story ×7, victory, game-over, 5 thumbnails, favicons).
- **Audio:** **~22 SFX + 5 music** tracks.

Cross-references: issues in [`../issues/`](../issues/); pipeline in
[`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md); per-enemy stats in
[`04-bestiary-enemies-and-bosses.md`](04-bestiary-enemies-and-bosses.md); placement in
[`05-level-design.md`](05-level-design.md).
