import type { Container } from 'pixi.js';
import { CAMERA, VIEW } from '../config/GameConfig';
import { clamp, lerp } from './util';

/**
 * Side-scrolling camera: keeps the player centered after a horizontal threshold,
 * clamped to level bounds (fixes the original border glitch). Supports screen shake.
 */
export class Camera {
  x = 0;
  private shakeTime = 0;
  private shakeDur = 0;
  private shakeMag = 0;
  private offX = 0;
  private offY = 0;

  constructor(private levelWidth: number) {}

  follow(targetCenterX: number, dt: number): void {
    const maxX = Math.max(0, this.levelWidth - VIEW.width);
    const desired = clamp(targetCenterX - VIEW.width / 2, 0, maxX);
    const t = clamp(CAMERA.lerp * dt * 60, 0, 1);
    this.x = lerp(this.x, desired, t);
    if (Math.abs(this.x - desired) < 0.5) this.x = desired;

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const k = this.shakeTime / this.shakeDur;
      const m = this.shakeMag * k;
      this.offX = (Math.sin(this.shakeTime * 91) + Math.sin(this.shakeTime * 53)) * 0.5 * m;
      this.offY = (Math.sin(this.shakeTime * 67) + Math.sin(this.shakeTime * 39)) * 0.5 * m;
    } else {
      this.offX = 0;
      this.offY = 0;
    }
  }

  shake(mag: number, dur = 0.3): void {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeDur = dur;
    this.shakeTime = dur;
  }

  applyTo(world: Container): void {
    world.position.set(Math.round(-this.x + this.offX), Math.round(this.offY));
  }
}
