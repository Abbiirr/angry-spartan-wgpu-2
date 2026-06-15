import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { VIEW } from '../config/GameConfig';
import { COLORS } from './theme';

/** A full-view background that covers VIEW, with an optional dark vignette. */
export function makeCoverBackground(tex: Texture | undefined, tint = 0xffffff): Container {
  const c = new Container();
  if (tex) {
    const sprite = new Sprite(tex);
    const scale = Math.max(VIEW.width / tex.width, VIEW.height / tex.height);
    sprite.scale.set(scale);
    sprite.anchor.set(0.5);
    sprite.position.set(VIEW.width / 2, VIEW.height / 2);
    sprite.tint = tint;
    c.addChild(sprite);
  } else {
    const g = new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: COLORS.panel });
    c.addChild(g);
  }
  return c;
}

/** Dark gradient overlay to make foreground text legible over busy art. */
export function makeScrim(alpha = 0.45): Graphics {
  return new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: 0x000000, alpha });
}
