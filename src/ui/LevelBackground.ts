import { Container, Graphics, TilingSprite } from 'pixi.js';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import type { BackgroundKey } from '../config/Levels';

// CC0 parallax layers (Luis Zuno / ansimuz). [textureKey, scrollFactor].
// `pbg` is the native twilight sky-with-moon plate — used only for dusk; morning
// synthesizes its own dawn sky instead so the two moods read very differently.
const LAYERS: Array<[string, number]> = [
  ['pbg', 0.1],
  ['pfar', 0.2],
  ['pmount', 0.35],
  ['ptrees', 0.6],
  ['pfg', 0.85],
];

// Per-layer treatment for the morning mood (tint multiplies, so far layers also
// drop alpha to let the bright sky bleed through → distance haze; tree layers go green).
const MORNING_LAYER: Record<string, { tint: number; alpha: number }> = {
  pfar: { tint: 0xa9c6ec, alpha: 0.5 },
  pmount: { tint: 0x9fb8da, alpha: 0.78 },
  ptrees: { tint: 0x6f8a55, alpha: 0.92 },
  pfg: { tint: 0x55703f, alpha: 1 },
};

/** Multi-layer parallax background (screen-space; scrolled by camera X). */
export class LevelBackground extends Container {
  private layers: Array<{ sprite: TilingSprite; factor: number }> = [];

  constructor(key: BackgroundKey) {
    super();
    const morning = key === 'morning';

    if (morning) {
      this.addChild(this.buildDawnSky());
    } else {
      // Dusk: dark base behind the native purple sky-with-moon plate.
      this.addChild(new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: 0x3a2b4d }));
    }

    for (const [keyName, factor] of LAYERS) {
      if (morning && keyName === 'pbg') continue; // skip the night sky + moon for morning
      const tex = Tex[keyName];
      if (!tex) continue;
      const scale = VIEW.height / tex.height;
      const sprite = new TilingSprite({ texture: tex, width: VIEW.width, height: VIEW.height });
      sprite.tileScale.set(scale);
      if (morning) {
        const m = MORNING_LAYER[keyName];
        if (m) {
          sprite.tint = m.tint;
          sprite.alpha = m.alpha;
        }
      }
      this.addChild(sprite);
      this.layers.push({ sprite, factor });
    }

    // If parallax art failed to load, the flat sky added above is the fallback.
  }

  /** A dawn gradient sky with a soft rising sun (static; the mountains parallax over it). */
  private buildDawnSky(): Container {
    const c = new Container();

    // Vertical gradient via interpolated horizontal bands: cool sky → warm horizon.
    const stops: Array<[number, number]> = [
      [0.0, 0x76b3ec],
      [0.45, 0xb6d6ef],
      [0.72, 0xe7dcc4],
      [1.0, 0xf7d39a],
    ];
    const bands = 40;
    const g = new Graphics();
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      g.rect(0, (t * VIEW.height) | 0, VIEW.width, Math.ceil(VIEW.height / bands) + 1).fill({
        color: gradientAt(stops, t),
      });
    }
    c.addChild(g);

    // Soft sun (layered discs for a glow).
    const sun = new Graphics();
    const cx = 210;
    const cy = 132;
    sun.circle(cx, cy, 66).fill({ color: 0xfff3c8, alpha: 0.16 });
    sun.circle(cx, cy, 46).fill({ color: 0xfff6d8, alpha: 0.32 });
    sun.circle(cx, cy, 30).fill({ color: 0xfffcef, alpha: 0.95 });
    c.addChild(sun);

    return c;
  }

  update(cameraX: number): void {
    for (const l of this.layers) {
      l.sprite.tilePosition.x = -cameraX * l.factor;
    }
  }
}

/** Linear-interpolated colour between sorted [offset, color] stops at t∈[0,1]. */
function gradientAt(stops: Array<[number, number]>, t: number): number {
  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i][0] && t <= stops[i + 1][0]) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const span = b[0] - a[0] || 1;
  const k = (t - a[0]) / span;
  return lerpColor(a[1], b[1], k);
}

function lerpColor(c1: number, c2: number, t: number): number {
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = (r1 + (r2 - r1) * t) | 0;
  const g = (g1 + (g2 - g1) * t) | 0;
  const b = (b1 + (b2 - b1) * t) | 0;
  return (r << 16) | (g << 8) | b;
}
