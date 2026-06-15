import { Container, Graphics } from 'pixi.js';

interface P {
  g: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

/** Lightweight hit-spark particle layer (lives inside the camera-moved world). */
export class Particles extends Container {
  private parts: P[] = [];

  burst(x: number, y: number, color: number, count = 8, speed = 180): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const sp = speed * (0.5 + Math.random());
      const g = new Graphics().rect(-2, -2, 4, 4).fill({ color });
      g.position.set(x, y);
      this.addChild(g);
      this.parts.push({
        g,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        life: 0.5,
        maxLife: 0.5,
      });
    }
  }

  update(dt: number): void {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        p.g.destroy();
        this.parts.splice(i, 1);
        continue;
      }
      p.vy += 600 * dt;
      p.g.x += p.vx * dt;
      p.g.y += p.vy * dt;
      p.g.alpha = p.life / p.maxLife;
      p.g.rotation += dt * 8;
    }
  }
}
