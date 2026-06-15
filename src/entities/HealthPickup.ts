import { Container, Graphics } from 'pixi.js';
import type { Rect } from '../physics/AABB';
import { PICKUP } from '../config/GameConfig';

/** A red health orb dropped on enemy death; bobs, glows, despawns after a timeout. */
export class HealthPickup {
  readonly view = new Container();
  dead = false;
  private life = PICKUP.lifetime;
  private t = 0;
  private glow: Graphics;
  private readonly baseY: number;

  constructor(
    public x: number,
    public y: number
  ) {
    this.baseY = y;
    this.glow = new Graphics();
    this.glow.circle(0, 0, 16).fill({ color: 0xff3b3b, alpha: 0.25 });
    const orb = new Graphics();
    orb.circle(0, 0, 9).fill({ color: 0xd0241f });
    orb.circle(-3, -3, 3).fill({ color: 0xff9b96, alpha: 0.9 });
    orb.circle(0, 0, 9).stroke({ color: 0x7a0f0c, width: 1.5 });
    this.view.addChild(this.glow, orb);
    this.view.position.set(x, y);
  }

  get rect(): Rect {
    return { x: this.x - 12, y: this.y - 12, w: 24, h: 24 };
  }

  update(dt: number): void {
    this.t += dt;
    this.life -= dt;
    this.y = this.baseY + Math.sin(this.t * 3) * 5;
    this.view.position.set(this.x, this.y);
    const s = 1 + Math.sin(this.t * 4) * 0.15;
    this.glow.scale.set(s);
    if (this.life <= 0) this.dead = true;
    // fade out in the last second
    if (this.life < 1) this.view.alpha = Math.max(0, this.life);
  }
}
