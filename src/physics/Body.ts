// A dynamic AABB body: position (top-left), size, velocity, gravity, grounded flag.
import { PHYSICS } from '../config/GameConfig';
import { type Rect, resolve } from './AABB';

export class Body {
  x: number;
  y: number;
  w: number;
  h: number;
  vx = 0;
  vy = 0;
  grounded = false;
  gravityScale = 1;
  /** when true, integrate() skips gravity (e.g. dead/frozen actors handled elsewhere) */
  applyGravity = true;

  constructor(x: number, y: number, w: number, h: number) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  get rect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  get centerX(): number {
    return this.x + this.w / 2;
  }
  get centerY(): number {
    return this.y + this.h / 2;
  }
  get bottom(): number {
    return this.y + this.h;
  }

  /**
   * Integrate velocity & gravity, then resolve against static solids.
   * Solids are immovable rects (platforms, walls). Sub-steps when fast so a body
   * can never tunnel through a thin platform in a single frame.
   */
  integrate(dt: number, solids: Rect[]): void {
    if (this.applyGravity) {
      this.vy += PHYSICS.gravity * this.gravityScale * dt;
      if (this.vy > PHYSICS.terminalVelocity) this.vy = PHYSICS.terminalVelocity;
    }

    this.grounded = false;

    // Sub-step so the per-step move never exceeds MAX_STEP px (anti-tunneling).
    const MAX_STEP = 12;
    const dist = Math.max(Math.abs(this.vx * dt), Math.abs(this.vy * dt));
    const steps = Math.max(1, Math.ceil(dist / MAX_STEP));
    const sdt = dt / steps;

    for (let i = 0; i < steps; i++) {
      // Move on X, resolve horizontally.
      this.x += this.vx * sdt;
      for (const s of solids) {
        const r = resolve(this.rect, s);
        if (r.side === 'left' || r.side === 'right') {
          this.x += r.dx;
          this.vx = 0;
        }
      }

      // Move on Y, resolve vertically.
      this.y += this.vy * sdt;
      for (const s of solids) {
        const r = resolve(this.rect, s);
        if (r.side === 'bottom') {
          this.y += r.dy; // landed on top of a solid
          this.vy = 0;
          this.grounded = true;
        } else if (r.side === 'top') {
          this.y += r.dy; // bonked head
          if (this.vy < 0) this.vy = 0;
        }
      }
    }
  }
}
