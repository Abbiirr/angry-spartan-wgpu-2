import { Container, Graphics, TilingSprite } from 'pixi.js';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import type { BackgroundKey } from '../config/Levels';

// CC0 parallax layers (Luis Zuno / ansimuz). [textureKey, scrollFactor]
const LAYERS: Array<[string, number]> = [
  ['pbg', 0.1],
  ['pfar', 0.2],
  ['pmount', 0.35],
  ['ptrees', 0.6],
  ['pfg', 0.85],
];

/** Multi-layer parallax background (screen-space; scrolled by camera X). */
export class LevelBackground extends Container {
  private layers: Array<{ sprite: TilingSprite; factor: number }> = [];

  constructor(key: BackgroundKey) {
    super();

    // Per-level mood: native art is dusk/purple; cool-tint + brighter sky for "morning".
    const morning = key === 'morning';
    const tint = morning ? 0xb9cdf0 : 0xffffff;
    const skyColor = morning ? 0x8fb4d8 : 0x3a2b4d;

    this.addChild(new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: skyColor }));

    for (const [keyName, factor] of LAYERS) {
      const tex = Tex[keyName];
      if (!tex) continue;
      const scale = VIEW.height / tex.height;
      const sprite = new TilingSprite({ texture: tex, width: VIEW.width, height: VIEW.height });
      sprite.tileScale.set(scale);
      sprite.tint = tint;
      this.addChild(sprite);
      this.layers.push({ sprite, factor });
    }

    // If parallax art failed to load, fall back to a flat colored sky (already added).
  }

  update(cameraX: number): void {
    for (const l of this.layers) {
      l.sprite.tilePosition.x = -cameraX * l.factor;
    }
  }
}
