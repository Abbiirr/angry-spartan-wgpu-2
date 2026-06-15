import { Container, Graphics } from 'pixi.js';
import { Body } from '../physics/Body';
import { PHYSICS } from '../config/GameConfig';

/** A gravity-affected ballistic arrow fired by Archers. */
export class Arrow {
  readonly body: Body;
  readonly view = new Container();
  dead = false;
  private life = 6;

  constructor(sx: number, sy: number, tx: number, ty: number, damage: number) {
    this.body = new Body(sx - 4, sy - 2, 8, 4);
    this.body.gravityScale = 0.5;
    this.damage = damage;

    const dist = Math.hypot(tx - sx, ty - sy);
    const T = Math.max(0.45, Math.min(1.4, dist / 360));
    this.body.vx = (tx - sx) / T;
    this.body.vy = (ty - sy) / T - 0.5 * PHYSICS.gravity * this.body.gravityScale * T;

    const g = new Graphics();
    g.roundRect(-14, -1.5, 28, 3, 1).fill({ color: 0x6b4a2a });
    g.moveTo(14, 0).lineTo(7, -5).lineTo(7, 5).fill({ color: 0xd7dde3 });
    g.moveTo(-14, 0).lineTo(-19, -4).moveTo(-14, 0).lineTo(-19, 4).stroke({
      color: 0xeeeeee,
      width: 1.5,
    });
    this.view.addChild(g);
  }

  readonly damage: number;

  update(dt: number, groundY: number, levelWidth: number): void {
    this.body.vy += PHYSICS.gravity * this.body.gravityScale * dt;
    this.body.x += this.body.vx * dt;
    this.body.y += this.body.vy * dt;
    this.life -= dt;

    this.view.position.set(this.body.centerX, this.body.centerY);
    this.view.rotation = Math.atan2(this.body.vy, this.body.vx);

    if (
      this.life <= 0 ||
      this.body.y > groundY ||
      this.body.x < -60 ||
      this.body.x > levelWidth + 60
    ) {
      this.dead = true;
    }
  }
}
