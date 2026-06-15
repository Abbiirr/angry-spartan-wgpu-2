# Angry Spartan — Features List

Reference inventory: the original **C++ / SFML** game at `/home/bs01763/projects/game/angry_spartan_spl` (a 2D side-scrolling combat platformer, "300/Spartan" theme), used as **inspiration/reference** for a same-or-similar browser game. This document catalogs the reference game's features to **draw from** for the browser-native reimplementation (match the feel and core mechanics — not an exact clone). It feeds [`PLAN.md`](PLAN.md) → [`TODO.md`](TODO.md) → [`TESTING.md`](TESTING.md), and builds on the approved stack in [`TECH_STACK_DEPLOYMENT_CLOUDFLARE.md`](TECH_STACK_DEPLOYMENT_CLOUDFLARE.md).

> **Scope & engine note (important):** This is a **browser-native reimplementation** that uses the SPL game as the **reference** for genre, controls, assets, feel, and core mechanics — **not a hard C++/SFML port** and not a feature-for-feature clone. The quoted constants below are **reference starting points to tune**, not exact-clone requirements. Engine: **PixiJS v8** (WebGPU renderer + automatic WebGL/Canvas fallback) with a **small hand-rolled AABB physics module** modeled on the original's `Collider::CheckCollision2` (see `PLAN.md` §1–2). It is a side-scroller with AABB collision + gravity — **not** an Angry-Birds slingshot game.

**Priority legend:** `[Core]` = required for a nice runnable game · `[Secondary]` = expected, ship soon after · `[Polish]` = nice-to-have.

---

## 1. Engine & Game Loop `[Core]`
- Fixed-step-ish loop with **delta-time** updates; original caps `dt` at `1/30 s` to avoid tunneling (`Main.cpp:16-17`) and limits to **60 FPS** (`Game.cpp:7`).
- Logical resolution **910×512** (16:9-ish) (`Game.h:56-57`). Web: scale to fit window, keep aspect.
- **Side-scrolling camera** that follows the player **only after a horizontal threshold** (`minCameraX = 457.865`, `Game.h:59`); before the threshold the camera is static (prevents showing past the left edge).

## 2. Player — Spartan / Leonidas `[Core]`
- **Movement:** left/right at **200 px/s** (`Spartan.cpp:21`).
- **Jump:** height **150 px**, velocity from `-sqrt(2*g*h)`, gravity **981 px/s²** (`Spartan.cpp:166,175`). Grounded check via platform collision.
- **Sprite-sheet animations:** idle, walk, run, jump, light attack, heavy attack, block (frames defined per state in `Spartan.cpp:133-135`).
- **Facing direction** flips horizontally based on movement.

### 2.1 Combat moves `[Core]`
- **Light attack** (J): damage **5**, range **100×50 px**, hits the closest enemy, SFX `light-Attack.wav` (`Spartan.h:69`, `Combat.cpp:261-262`).
- **Heavy attack** (K): damage **50**, range **200×50 px**, hits **all** enemies in range, ~**0.5 s** wind-up (`Spartan.h:70`, `Combat.cpp:241-242`, `Spartan.cpp:358`).
- **Block** (LControl): negates incoming melee damage while held; block animation + `sword_hit_shield.wav` (`Spartan.cpp:439-458`).
- **Charge** (LShift while moving): speed ×1.5 per tick up to **600 px/s**, costs **5 stamina/s** (`Spartan.cpp:461-482`).

### 2.2 Resource systems `[Core]`
- **Health:** original init/max is inconsistent (`MAX_HEALTH=5000` but regen clamps to 100) — **normalize to a single coherent value in the port** (see PLAN §6). Regen **+2/s** (or +1/s) when idle and not blocking/charging.
- **Stamina:** max **20**, regen **+1/s** when idle; consumed by charging (`Spartan.h:86`).
- **Rage:** max **20**, fills by **damage/5** when hit; at full, **Q** activates rage: damage ×**5**, incoming damage ×**0.1**, drains **5/s**, sprite tints **red** (`Spartan.cpp:89-100,327`).

## 3. Enemies `[Core]`
Base hierarchy `AbstractEnemy → Enemy` factory → concrete types. Each: health bar above head, **activation range** (idle/frozen until player is near), gravity + platform collision, score reward, and a death drop chance.

| Enemy | Health | Damage | Score | Activation | Combat range | Moves? | Role |
|---|---|---|---|---|---|---|---|
| **Swordsman** | 100 | 3 | 5 | 250 | 100×10 | yes | basic melee; blockable |
| **Archer** | 100 | 4 (arrow) | 10 | 500 | 500×300 | no | ranged, fires gravity arrows |
| **Brute** | 100 | 7 | 20 | 200 | 100×100 | yes | heavy melee |
| **Immortal** | 500 | 50 | 50 | 300 | 200×20 | yes | mini-boss, tanky |

- **Enemy AI** `[Core]`: freeze until player within activation range → walk toward player → attack when in combat range. Melee attacks are blockable.
- **Xerxes / Leonidas** `[Polish]`: present as decorative/boss-flavor sprites (`Xerxes idle.png`, `Leonidas walking.png`); optional boss encounter in the port.

## 4. Projectiles `[Core]`
- **Arrows** fired by Archers: gravity-affected ballistic trajectory aimed at the player, damage **5**, despawn off-screen (`Projectile.cpp`, `Combat.cpp:387-415`). Sprite `arrow.png`.

## 5. Physics & Collision `[Core]`
- **AABB collision with push-resolution** (`Collider::CheckCollision2`): resolves overlap and reports collision side (`Collider.cpp:105-142`).
- **Platforms & walls:** player and enemies collide with ground/platforms (land on top, blocked horizontally by walls). **Boundary walls** at level start/end keep actors in bounds (`Platforms.cpp`, `Wall.*`).
- **Gravity** applied to player, enemies, and arrows (981 px/s²).

## 6. Levels & World `[Core]`
- **3 playable levels** (1, 2, 3). Level **auto-advances when all enemies are defeated** (`enemyList.size()==0`, `Game.cpp:191-198`); finishing level 3 ends the game (victory).
- **Per-level layouts**: ground + elevated platforms + walls; long scrolling stages (~several thousand px wide).
- **Backgrounds:** morning (`morningBG.jpeg`) for levels 1 & 3, dusk (`DUSK.png`) for level 2; parallax/repeating background.
- **Enemy placements** per level are data-driven (positions in `Enemies.cpp:57-88`).

## 7. Pickups & Progression `[Secondary]`
- **Health pickups** (`red-orb.png`): enemies have a **random chance to drop** a health orb on death; collecting restores player health (`AbstractEnemy.cpp:111-119`, `HealthPickup.*`).
- **Score system** `[Core]`: points per kill (5/10/20/50); on-screen score text; **high score persisted** (`textfiles/Highscore.txt` → web: `localStorage`).
- **Checkpoints + Save/Load** `[Secondary]`: checkpoint stores `{level, x, health}`; "Load Game" resumes from it (`Checkpoint.*`, `SaveFile.*`, `Test.txt` → web: `localStorage`).

## 8. UI / HUD `[Core]`
- **Health bar** (frame + fill), **Rage bar** (frame + fill), **Stamina bar**, **Score text** (top-left), rendered as a **fixed screen-space overlay** that does **not** move with the camera (a `HUDScene`/overlay container). *(The original repositions HUD text with the camera as a hack; the web version uses a proper fixed overlay instead.)*
- Enemy **health bars** float in **world space** above each enemy.
- **Text channel** for transient messages `[Polish]`.

## 9. Menus & Game States `[Core]`
- **Main Menu**, **Level Select**, **Game Mode**, **Pause** (toggle mid-game), **Game Over**. Keyboard navigation (Up/Down/Enter). Shared menu background (`menubg.png`).
- State model mirrors original: `Menu → (Level Select / Game Mode / Load) → Playing → Pause/GameOver → Menu`.

## 10. Audio `[Secondary]`
- **Menu music:** *Grant Newman — Last March Of Heroes* (`.ogg`), plays on menu, stops on gameplay.
- **SFX:** light attack (`light-Attack.wav`), block/hit (`sword_hit_shield.wav`), enemy stab (`knife stab.wav`).
- Web note: start/unlock audio on first user input (autoplay policy).

## 11. Controls (reference) `[Core]`
| Action | Key |
|---|---|
| Move left / right | A / D |
| Jump | Space |
| Light attack | J |
| Heavy attack | K |
| Block | Left Ctrl |
| Charge | Left Shift (while moving) |
| Rage | Q (when rage full) |
| Pause | Esc |
| Menu nav | ↑ / ↓ / Enter |

## 12. Asset Inventory `[Core]`
- **Sprites:** `allspriteofspartan.png` (player), `archersprite.png`, `Brute attack resized.png`, `Immortal attack.png`, `AttackingSpartanAnimation.png` (swordsman), `arrow.png`, `red-orb.png`, `Xerxes idle.png`, `Leonidas walking resized.png`.
- **Backgrounds:** `morningBG.jpeg`, `DUSK.png`, `menubg.png`, `background.png`, `platform.png`/`platform1.jpg`, `mainBlock.png`.
- **HUD:** `HealthBarFrame.png`, `HealthBarFill.png`, `rageFrame.png`, `rageFill.png`, `stamina bar.png`, `spear.png`.
- **Fonts:** `TYPEWR__.TTF`, `Chicago Police Font.otf`.
- **Audio:** menu track `.ogg`, `light-Attack.wav`, `sword_hit_shield.wav`, `knife stab.wav`.
- All reusable directly from the clone's `Code/Attacking/images|sounds|Fonts` (verify exact sprite-sheet frame sizes during slicing — see PLAN §5).

## 13. Known quirks to fix in the reimplementation `[Core]`
- Health max/regen inconsistency (5000 vs 100) → pick one coherent value & rebalance enemy damage.
- Camera near-border jump glitch acknowledged in the original README → fix with proper camera bounds/deadzone in the `core/Camera.ts` module.
- Game-over detection in original keyed on two death-type bools → replace with a single `health <= 0` check.

---

### Definition of "nice runnable game" (acceptance scope)
Loads in a browser with no console errors; main menu → start level 1 → move/jump/attack works; at least Swordsman + Archer + one heavy enemy function with AI; health/stamina/rage + HUD work; killing all enemies advances the level; death shows Game Over; score shows and high score persists; menus and pause work; audio plays after first input; builds to static `dist/` and runs from a static host. Everything `[Core]` above must work; `[Secondary]` should work; `[Polish]` optional.
