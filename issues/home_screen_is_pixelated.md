# Home / menu screens look pixelated and blurry

**Screenshot:** `home_screen_is_pixelated.png`
**Severity:** Medium (first impression — it's the title screen)
**Where:** All vector/text UI screens — Main Menu, Game Mode, Level Select, Victory.
Most visible on the title subtitle (`THIS · IS · BROWSERTA`, illegible) and the
soldier silhouette artwork behind the menu.

## What you see
The title text edges are soft, the small subtitle is a blurry smear, and the
background art has a fuzzy, low-resolution look — as if the whole frame was
rendered small and then stretched up to fill the window.

## Root cause
That is exactly what happens. The renderer uses a **fixed logical resolution of
910×512**, multiplied only by a capped device-pixel-ratio, then the canvas is
**CSS-scaled up** to fill the window.

- `src/core/App.ts:24` — `const dpr = Math.min(window.devicePixelRatio || 1, 2);`
  The backing buffer is `910×512 × dpr`. On a normal (non-retina) 1080p display
  `dpr = 1`, so the buffer is only **910×512 px**.
- `src/core/App.ts:39-48` — `fit()` sets the canvas CSS size to
  `min(winW/910, winH/512)` scale. Fullscreen on 1080p that's a **~2.1× upscale**
  of a 910×512 buffer; even in a 1280×720 window it's a **1.4× upscale**.
- `index.html` — `#game canvas { image-rendering: auto; }` → the upscale is
  bilinear, so everything gets soft.

Measured live (1280×720 window, `dpr=1`): backing store `910×512`, displayed at
`1280×720` — a 1.4× bilinear stretch. The pixel-art *gameplay* backgrounds are
authored low-res and look fine stretched, but the **vector title/menu text and
the smooth menu artwork** show the blur badly.

## Suggested fix
Render the UI at true device resolution instead of a fixed 910×512 buffer:
- Raise/remove the `dpr` cap for UI scenes, or
- Size the Pixi renderer to the actual displayed CSS pixel size (re-render on
  resize) rather than a fixed logical size scaled by CSS, or
- At minimum, render menu text at the final on-screen size (the upscale is what
  destroys the small subtitle).
