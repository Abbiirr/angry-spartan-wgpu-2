# 6 · UI, Art, Audio & Controls

The presentation layer of **Angry Spartan**: controls, the HUD, the menus and their flow, the
visual style (palette, fonts, parallax, particles, characters), the audio, and the save system.
Sources: `src/ui/`, `src/core/`, `src/scenes/`, `src/config/`.

---

## 6.1 Controls

Keyboard-only. Bindings from `src/config/Controls.ts` (multiple keys can map to one action):

| Action | Keys |
|--------|------|
| Move left | **A** / **←** |
| Move right | **D** / **→** |
| Jump | **Space** / **W** |
| Light attack | **J** |
| Heavy attack | **K** |
| Block | **Left Ctrl** / **Right Ctrl** |
| Charge (sprint) | **Left Shift** / **Right Shift** |
| Rage (when full) | **Q** |
| Pause | **Esc** / **P** |
| Mute | **M** |
| Menu up / down | **↑ / ↓** |
| Confirm | **Enter** / **Numpad Enter** |
| Back | **Backspace** |

The input layer tracks both **held** state (for movement/charge/block) and **edge presses**
(for jump/attack/menu), and clears edges each frame. Game-relevant keys `preventDefault` so the
page never scrolls mid-fight. Losing window focus clears all held keys (no stuck inputs).

The **How to Play** overlay restates the essentials and the objective in-game:
*"Defeat every enemy to clear the level. Survive all levels to win. Beware the Immortal."*

![How to Play](images/02-how-to-play.png)

---

## 6.2 HUD

A fixed **screen-space overlay** that does **not** scroll with the camera (`src/ui/HUD.ts`):

- **Top-left panel** — three stacked bars:
  - **HP** (green; flips to red below 30%)
  - **STA** stamina (blue)
  - **RAGE** (orange; turns bright red while rage is active). A **"Q!"** prompt appears beside
    it the instant rage is full and ready to spend.
- **Top-right** — **Score** (large gold) and, beneath it, the **level name** with a live
  **"· enemies: N"** counter. On the race stage that readout becomes **"· RUN →"**.
- **Bottom-centre** — the **boss bar**: hidden until a boss activates, then a wide red bar with
  the boss's name (THE MINOTAUR / THE CYCLOPS / ARES, GOD OF WAR).
- **World-space** — each enemy carries a small floating **health bar** above its head (green →
  amber → red), visible once it's activated.

![HUD during a boss fight](images/13-minotaur-boss.png)

In-stage **banners** (centre screen, fade out) and **toasts** (gold, top) deliver moments:
`LEVEL n`, `BETRAYAL`, `Checkpoint reached`, `LEVEL CLEARED`, `VICTORY`, `ESCAPED`. (Full list
in [`01-storyline-and-script.md`](01-storyline-and-script.md).)

---

## 6.3 Menus & screens

All menus use a shared `MenuList` (↑/↓ to move, Enter to select, a gold ▸ caret on the current
item, disabled items dimmed). The flow diagram is in
[`02-game-design-overview.md` §2.4](02-game-design-overview.md).

- **Main Menu** — title **ANGRY SPARTAN** over the subtitle **"THIS · IS · BROWSERTA"** on a red
  Spartan-phalanx background; items New Game / Continue *(only if a checkpoint exists)* / Level
  Select / How to Play / Sound; high score along the bottom.
- **Choose Your Fate** — Normal / Hard / Back, with a one-line warning that Hard enemies hit
  harder and endure more.
- **Story** — narrative cards with a typewriter reveal (Enter to reveal-all, Enter to continue).
- **Level Select** — jump into any of the five stages by name.
- **Pause** — a scrim + PAUSED + Resume / Restart Level / Quit to Menu (toggled with Esc).
- **Game Over** — "YOU DIED", score + high score (with a ★ NEW! if beaten), Retry Level / Quit.
- **Victory** — "VICTORY", final score + high score, Play Again / Main Menu.

![Main menu](images/01-main-menu.png)
![Pause](images/17-pause.png)
![Game over](images/20-game-over.png)
![Victory](images/19-victory.png)

---

## 6.4 Visual style

### Palette (`src/ui/theme.ts`)
A Spartan/bronze-age palette: **gold `#c9a227`** (and bright gold `#f0d878`), **red `#b3202a`**
(bright `#e23b46`), **bronze `#8a6d3b`**, **bone `#e8e0cf`**, **steel `#9aa3ad`**, with bar
colours HP-green `#4caf50`, HP-red `#d03b2c`, stamina-blue `#3fa7d6`, rage-orange `#ff7a18`.

### Typography
- **Cinzel** (Roman caps, serif) for titles — the "carved in stone" myth tone.
- **EB Garamond** (serif) for body and story text.
Both are bundled OFL fonts loaded via the FontFace API, falling back silently to system serif.

### Backgrounds & parallax (`src/ui/LevelBackground.ts`)
A **5-layer parallax** mountain set (CC0 art by ansimuz / Luis Zuno) scrolled by camera X at
increasing speeds for depth:

| Layer | Scroll factor |
|-------|--------------:|
| Far sky/background | 0.10 |
| Far peaks | 0.20 |
| Mountains | 0.35 |
| Trees | 0.60 |
| Foreground | 0.85 |

The same art serves two moods via tinting: **morning** (cool blue tint `#b9cdf0`, bright sky) for
Levels 1/3/5, and **dusk** (untinted native purple, dark sky) for Levels 2/4. If the parallax
art ever fails to load, the level falls back to a flat coloured sky.

### Characters
Three rendering paths feed one animation interface (`pose()`):
- **`SpriteCharacter`** — sprite-sheet animation from `spartan.png` (97 × 134 frames) for the
  player and several humanoids, with per-type tints (e.g. swordsman = steel-blue Persian,
  shieldbearer = bronze) and frame ranges per state.
- **`CharacterRig`** — a fully **procedural articulated humanoid** (skin/body/trim/weapon/shield/
  cape/crest, swappable bull / cyclops / human heads) used for the bosses and as a fallback.
- **`WolfRig`** — a bespoke quadruped rig for the Taygetos Wolves.

Player look: red body, gold trim, **spear + shield**, dark-red cape, gold crest. Weapons by
type include sword, spear, bow, and club.

### Particles & feel (`src/ui/Particles.ts`, `Camera`)
Gold sparks on a hit (more on a heavy), blue sparks on a shield clang, red bursts on death,
brown dust on a Cyclops shockwave, plus **screen shake** layered onto heavies, deaths, boss
specials, and the race-wall catch. Enemy corpses rotate and fade over ~1.1 s before despawning.
The race hazard is its own animated set-piece: a dark-red zone with a glowing orange leading
edge and flickering embers.

![Parallax in the morning palette](images/12-level3-morning.png)

---

## 6.5 Audio (`src/core/AudioManager.ts`)

- **Music:** a looping menu track (*"Last March of Heroes"*, .ogg, volume 0.45) plays on the
  menus and **stops during gameplay** to keep fights tense.
- **SFX:** light-attack, shield-block clang, and a heavy "stab" hit.
- **Autoplay-safe:** the audio library and its AudioContext are imported **lazily on the first
  user gesture**, so the browser never logs an autoplay warning. **Mute** (M) toggles all audio
  and is **persisted** to `localStorage`.

---

## 6.6 Save system (`src/systems/SaveSystem.ts`)

All state is local (`localStorage`); there is no server. Keys (from `GameConfig.ts`):

| Key | Contents | Written when |
|-----|----------|--------------|
| `angry_spartan_highscore` | best score | on Game Over / Victory if beaten |
| `angry_spartan_checkpoint` | `{ level, x, health, score }` | crossing `checkpointX`, and at each new level on advance |
| `angry_spartan_settings` | `{ muted }` | on mute toggle |

"Continue" on the main menu resumes from the checkpoint; "New Game" and "Level Select" clear it;
"Victory" clears it and commits the high score. See
[`02-game-design-overview.md` §2.5](02-game-design-overview.md).

---

## 6.7 Performance & rendering

- **PixiJS v8**, WebGPU-first with automatic WebGL/Canvas fallback; verified running at a steady
  **60 fps** (WebGL path) during the playtest behind these docs.
- Fixed logical canvas **910 × 512** scaled to fit any window, aspect preserved.
- Delta time capped at **1/30 s** so a hitch can never let a fast body (player, wolf, arrow, or a
  charging boss) tunnel through a wall.

Back to the index: [`README.md`](README.md).
