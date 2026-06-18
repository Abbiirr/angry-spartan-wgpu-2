# Angry Spartan (WebGPU)

A browser-native 2D side-scrolling combat platformer (a "300/Spartan" theme), reimagined from the
C++/SFML reference game in `../angry_spartan_spl`. Built with **TypeScript + PixiJS v8**
(WebGPU-first renderer with automatic WebGL/Canvas fallback), a hand-rolled AABB physics module,
and Vite. 100% static — deployable free to Cloudflare Workers Static Assets. All state is local
(`localStorage`).

## Play

```bash
npm install
npm run dev        # http://localhost:5173
```

Controls: **A/D** move · **Space** jump · **J** light attack · **K** heavy attack ·
**Left Ctrl** block · **Left Shift** charge · **Q** rage (when full) · **Esc** pause · **M** mute ·
**↑/↓/Enter** menus.

Clear every enemy to advance. Survive all 5 levels — The Hot Gates, Dusk March, the Field of
Immortals, The Wrath Behind, and the Gates of Olympus — to win.

## Build & verify

```bash
npm run build         # tsc --noEmit && vite build → ./dist (static)
npm run check:static  # guards the free static model: no server runtime, <25 MiB/file, <20k files
npm run preview       # serve the production build locally
```

## Deploy (Cloudflare Workers Static Assets)

```bash
npm run build
npx wrangler deploy   # serves ./dist; no Worker script, so zero metered requests
```

## Architecture

- `src/core/` — App (Pixi wrapper, resize/scale, renderer detection), SceneManager, Scene,
  InputManager, AudioManager (`@pixi/sound`), Assets loader, Camera (threshold + bounds + shake).
- `src/physics/` — AABB overlap/push-resolution + a dynamic `Body` (gravity, grounded).
- `src/entities/` — `CharacterRig` (procedural animated humanoid), Player, enemies/Enemy
  (data-driven Swordsman/Archer/Brute/Immortal), Arrow, HealthPickup.
- `src/systems/` — CombatSystem (player attack resolution), SaveSystem (high score + checkpoints).
- `src/scenes/` — Boot, Preload, MainMenu, GameMode, LevelSelect, Game, GameOver, Victory.
- `src/config/` — GameConfig, Controls, EnemyData, Levels, Session.
- `src/ui/` — theme, MenuList, Bar, HUD, Background, LevelBackground, Particles.

In dev a `window.__GAME__` debug bridge exposes `renderer`, `fps`, and a `state` snapshot for
automated playtesting; it is stripped from production builds.

See `PLAN.md`, `FEATURES.md`, `TODO.md`, and `TESTING.md` for the full design and verification plan.
