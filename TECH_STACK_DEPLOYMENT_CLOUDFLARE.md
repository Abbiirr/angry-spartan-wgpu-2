# Angry Spartan — Tech Stack & Free Cloudflare Deployment Plan

A **browser-native reimplementation** of the C++/SFML game at `/home/bs01763/projects/game/angry_spartan_spl` (used as reference for genre, controls, assets, feel, and core mechanics — **not a hard port**) — a 2D **side-scrolling combat platformer** (300/Spartan theme; see `FEATURES.md`) that runs **entirely in the player's browser**, served as **static files** from Cloudflare's free tier, where **anyone can open a URL and play**.

> **Status: forward plan, not yet verified against code.** This local directory is not yet a populated Vite/TypeScript project — treat this document as the target architecture and deployment recipe, not as a description of existing, tested code.

> **Accurate cost framing.** For a purely static, client-side game there is **zero Cloudflare usage cost under the documented static-asset model** — *assuming no Functions/Workers code is invoked and Cloudflare's Acceptable Use terms are respected.* Static-asset requests and bandwidth are documented as free/unlimited, but "free" is the documented behavior of the static model, not a contractual guarantee of infinite resources. Keep the game static and this holds for any realistic number of players.

---

## 1. The one principle that keeps it free

> A request to Cloudflare is **free** when it serves a **static asset** (a plain file: HTML, JS, CSS, image, audio). A request only consumes the metered request quota when it invokes a **Function / Worker** (server-side code running at the edge).

This game is **pure static client-side code**. The browser downloads the files once (cached by the CDN afterward) and runs everything locally — rendering, physics, input, scoring. Cloudflare does **zero** computation for us, so we **never invoke a Function**, so we **never touch the metered request quota**.

**Golden rule:** *Stay 100% static. The moment server-side code is added (Pages Functions, a `_worker.js`, SSR, a leaderboard/accounts/multiplayer API), requests begin counting against the 100k/day free cap. Keep all state in the browser (`localStorage` / `IndexedDB`).*

---

## 2. Finalized tech stack

> **Finalized & research-validated (June 2026).** Committed: **TypeScript + PixiJS v8 (WebGPU renderer, `preference:'webgpu'`, with automatic WebGL→Canvas fallback) + hand-rolled AABB physics + Vite → Cloudflare Workers Static Assets**; 100% static; `localStorage` saves; WebP assets lazy-loaded per level. **Why Pixi v8 and not Phaser 4:** the goal requires **WebGPU**, and **Phaser 4 has no WebGPU renderer yet** (WebGL-only as of v4.1.0, per Phaser's own roadmap). **PixiJS v8 ships a production WebGPU renderer** with automatic fallback, so WebGPU is used where supported and *every* browser still plays — and it matches the original `angry-spartan-wgpu` GitHub repo (built on PixiJS v8 + WebGPU). **Tradeoff:** Pixi is renderer-only, so scene/state, input, audio, camera, animation, and physics are built on top (see PLAN.md §1–2).

| Layer | Choice | Why |
|---|---|---|
| **Language** | TypeScript | Type safety; intended language for the project. |
| **Engine / renderer** | **PixiJS v8** (`pixi.js@^8`) | Fast 2D renderer with a **real WebGPU renderer + automatic WebGL→Canvas fallback** (`preference:'webgpu'`). Chosen because the goal needs WebGPU and **Phaser 4 has no WebGPU renderer yet**. Renderer-only — structure is added (below). |
| **Physics / collision** | **Hand-rolled AABB + gravity** | Modeled on the original's `Collider::CheckCollision2` (AABB overlap + push-resolution + side detection) and gravity `981 px/s²`. A small self-contained module — no heavy rigid-body engine needed for a platformer. (Optional: swap in a tiny AABB lib later.) |
| **Structure (on Pixi)** | `Assets` loader · `@pixi/sound` · hand-built **SceneManager + InputManager + game loop** (`Ticker`) | Pixi gives rendering, asset loading (`Assets`, `Spritesheet`), and a ticker; audio via the `@pixi/sound` plugin (or Howler.js); scene/state, input, camera, and animation are small hand-built modules. |
| **Build tool** | **Vite** (stable release) | Produces a static `dist/` folder. (Avoid the experimental `rolldown-vite`.) |
| **State / saves** | `localStorage` | 100% client-side persistence — no server, so the free model holds. Saves are **per-origin**. |
| **Primary host** | **Cloudflare Workers Static Assets** (current recommendation) — *Cloudflare Pages is a valid, simpler alternative* | Both serve static assets for free; see §5 for the tradeoff. |
| **Optional mirror** | **itch.io** | Free discovery/distribution for HTML5 games. |
| **Asset pipeline** | PixiJS `Spritesheet`/`Assets` + WebP + audio compression | Atlas sprite sheets, compress to WebP, keep files well under the 25 MiB per-file limit, lazy-load per level. |

### Engine reality check (important — why Pixi, not Phaser)
The goal requires **WebGPU**. **Phaser 4 has not implemented WebGPU** — per Phaser's roadmap it is WebGL-only as of v4.1.0 — so it cannot satisfy the goal today. **PixiJS v8** ships a production WebGPU renderer and, with `preference:'webgpu'`, uses WebGPU where available and **automatically falls back to WebGL then Canvas** — WebGPU *and* universal playability. The cost: Pixi renders but does not structure a game, so we add a small **SceneManager**, **InputManager**, game loop (Pixi `Ticker`), **audio** (`@pixi/sound`), sprite-sheet **animation** (Pixi `Spritesheet`/`AnimatedSprite`), a **camera** (translate a world `Container`), and **hand-rolled AABB physics**. See `PLAN.md`.

### WebGPU reality check (important)
WebGPU needs a **secure context**: it works on `https://` and on `http://localhost` (localhost *is* a secure context, so dev needs **no certificates**). Cloudflare serves **HTTPS by default**, so production is covered for free. WebGPU support in 2026 is roughly ~87% desktop / ~71% mobile (planning context — rely on runtime renderer detection + browser-matrix testing, not the exact figure), so the **WebGL/Canvas fallback is mandatory** for "anyone can play" — which Pixi v8 does automatically. (Pixi v8.1.0 even made WebGL the *default* due to cross-browser WebGPU inconsistencies; we explicitly set `preference:'webgpu'` to opt back into WebGPU-first with the fallback chain intact.) Verify **both** paths before launch (see TESTING.md).

---

## 3. Why it stays inside the free tier (the cost model)

| Free-plan limit | Value | Scales with players? |
|---|---|---|
| Static asset requests | **Free / unlimited** | ❌ No |
| Bandwidth (static) | **Unmetered** (no documented hard cap / no overage billing) | ❌ No |
| Functions / Workers requests | 100,000 / day | ❌ No — **we invoke zero** |
| Builds per month (Pages) | 500 (~16/day) | ❌ No — deploy-time only |
| Concurrent builds (Pages) | 1 | ❌ No |
| Build timeout (Pages) | 20 min | ❌ No |
| **Max single file size** | **25 MiB** | ⚠️ Build-time constraint |
| Files per deploy (Workers & Pages Free) | 20,000 | ⚠️ Build-time constraint |
| Custom domains | 100 | ❌ No |

Everything that scales with player count (requests + bandwidth) is **free** for static delivery. The only real constraints are **build-time** asset limits, not traffic. **WebGPU changes none of this** — it is client-side rendering; the host just serves files.

**Acceptable-use note:** Cloudflare's self-serve terms still prohibit creating an *undue burden* and reserve discretion over free services. For a normal 2D web game this is a non-issue — just keep assets lean and cache aggressively.

---

## 4. Project & build configuration

```jsonc
// package.json (scripts)
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",   // outputs ./dist (static)
    "preview": "vite preview",
    "check:static": "node scripts/check-static.mjs"
  }
}
```

- **Build command:** `npm run build` · **Output directory:** `dist`
- **Node version:** Cloudflare's build image defaults to **Node 22.x**. Pin it (`.nvmrc` / `NODE_VERSION`) so local and CI match; use current LTS (22) unless a dependency requires otherwise.
- **Relative asset paths:** set Vite `base: './'` — required for the itch.io iframe and harmless on Cloudflare.
- **Renderer:** initialize Pixi with `await app.init({ preference: 'webgpu', ... })` — WebGPU-first with automatic WebGL→Canvas fallback. **No certs needed in dev** (localhost is a secure context); Cloudflare provides HTTPS in prod.

---

## 5. Deployment

Both Cloudflare options serve static assets for **free**. Pick based on future intent:

- **Workers Static Assets — recommended for new projects.** As of 2026 Cloudflare focuses new features/optimizations on Workers, and Workers Static Assets reached feature parity with Pages (static assets, SSR, custom domains) in March 2026. Choose this if you might *ever* want edge logic later (redirects, headers, auth, an API) without migrating.
- **Cloudflare Pages — valid and simpler.** Still fully supported and the easiest click-path (Git-connected dashboard build). Choose this if you want the simplest setup and no Workers tooling. It is no longer Cloudflare's *most future-facing* recommendation, but it is perfectly fine for a pure static game.

### Method A — Workers Static Assets (recommended)
```jsonc
// wrangler.jsonc
{
  "name": "angry-spartan",
  "compatibility_date": "2026-06-01",  // placeholder — set to the actual deploy date when work starts
  "assets": { "directory": "./dist" }
}
```
```bash
npm run build
npx wrangler deploy
```
No `src/index.ts` Worker is needed for a pure static site — the `assets` block alone serves the files. (Adding a Worker script is what would start consuming the request quota; don't, unless you intend to.) **Pin a recent Wrangler** in `devDependencies` (latest stable) — current static-asset behavior and limits require a recent Wrangler version.

### Method B — Cloudflare Pages, Git integration (simplest)
1. Push the repo to GitHub/GitLab.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Set: **Build command** `npm run build` · **Output directory** `dist` · **Env var** `NODE_VERSION = 22`.
4. **Save and Deploy.** Every push to the production branch rebuilds (counts against 500 builds/month — irrelevant to players).

### Method C — Cloudflare Pages, direct upload (no Git)
```bash
npm run build
npx wrangler pages deploy dist --project-name=angry-spartan
```

### After deploy
- Free HTTPS URL (`*.workers.dev` or `*.pages.dev`) — share it; anyone can play instantly. HTTPS is automatic (also satisfies WebGPU's secure-context requirement for free).
- Optional custom domain (free, up to 100).

### Caching (free performance win)
Vite fingerprints asset filenames (`app.4f3a.js`), so they're safe to cache forever and Cloudflare serves them as immutable from its global edge. Optional long-cache header for hashed assets:
```
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

---

## 6. Asset budget (the real constraint to manage)

- **Hard limit:** no single file > **25 MiB**; ≤ **20,000 files** total (Workers & Pages Free).
- Combine sprites into a **texture atlas** (Pixi `Spritesheet`); compress images to **WebP**; compress audio (Ogg/AAC).
- **Lazy-load** per-level assets via Pixi `Assets` bundles instead of loading everything up front; keep the **initial bundle small** for fast mobile starts.
- Anything that would exceed 25 MiB belongs in external object storage. **Note:** Cloudflare **R2** has its own free allowance, pricing, and limits — moving assets there is no longer the "pure static site only" model and should be a deliberate choice.

---

## 7. Optional: itch.io mirror

- Build, then zip the **contents** of `dist/` (with `index.html` at the zip root) and upload as an HTML5 project; set "play in browser".
- Limits: ≤ 1,000 files, ≤ 500 MB total, ≤ 200 MB per file.
- Gotchas: use **relative paths**, watch **case-sensitive filenames**, all external resources must be **HTTPS**, handle **audio autoplay** (start audio on first user interaction). WebGPU also works in the itch iframe over HTTPS, with the same WebGL fallback.
- Saves (`localStorage`) are **per-origin**, so itch.io saves are separate from the Cloudflare-hosted build's saves.

---

## 8. Pre-launch checklist

**Cost-model guards (automate in CI — protect the free model):**
- [ ] Build fails if `functions/`, `_worker.js`, SSR adapters, server routes, or runtime calls to Cloudflare products appear.
- [ ] `dist/` contains only static assets.
- [ ] Every asset < 25 MiB and total file count < 20,000.
- [ ] All persistence via `localStorage` only — no server calls.

**Engine / rendering:**
- [ ] PixiJS `preference:'webgpu'` set; **WebGPU active on a supporting browser AND graceful WebGL/Canvas fallback verified** (force-disable WebGPU to test the fallback).
- [ ] PixiJS pinned to an exact version; `@pixi/sound` (or chosen audio lib) pinned.
- [ ] Relative asset paths (`base: './'`) verified.

**Browser validation:**
- [ ] Chrome, Firefox, Safari desktop.
- [ ] iOS Safari or Android Chrome.
- [ ] First user input unlocks audio.
- [ ] `localStorage` save/load survives reload and is origin-specific.
- [ ] `npm run build` → clean static `dist/`; verified locally with `npm run preview`.

---

## 9. Summary

A purely static **PixiJS v8 + TypeScript + Vite** game — rendered with **WebGPU** (`preference:'webgpu'`, automatic WebGL→Canvas fallback) and persisted in the **browser** — deployed via **Cloudflare Workers Static Assets** (recommended) or **Cloudflare Pages** (simpler). It runs entirely on the client and incurs **zero Cloudflare usage cost under the documented static-asset model** for any realistic number of players, because static delivery is free and we never invoke a billable Function/Worker. **WebGPU changes nothing about hosting** (it's client-side; HTTPS is free on Cloudflare and satisfies its secure-context need; localhost covers dev), and the automatic fallback keeps every browser playable. Things to actively manage: **asset sizes** (25 MiB/file cap — compress to WebP, lazy-load per level), the **renderer-only tradeoff** (we build scene/input/audio/physics on top of Pixi), and **verifying the WebGPU↔WebGL fallback** on real browsers. Keep it static, keep assets lean, and the free model holds at scale.
