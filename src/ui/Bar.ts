import { Container, Graphics, Text } from 'pixi.js';
import { COLORS, bodyStyle } from './theme';

/** A labeled frame + fill resource bar (fixed screen-space HUD element). */
export class Bar extends Container {
  private fill: Graphics;
  private readonly w: number;
  private readonly h: number;
  private color: number;
  private ratio = 1;

  constructor(w: number, h: number, color: number, label: string) {
    super();
    this.w = w;
    this.h = h;
    this.color = color;

    const back = new Graphics()
      .roundRect(0, 0, w, h, 4)
      .fill({ color: 0x000000, alpha: 0.55 })
      .stroke({ color: COLORS.bronze, width: 2 });
    this.fill = new Graphics();
    this.addChild(back, this.fill);

    const lbl = new Text({ text: label, style: bodyStyle(13, COLORS.bone) });
    lbl.position.set(6, h / 2 - 8);
    this.addChild(lbl);

    this.redraw();
  }

  set(ratio: number, color?: number): void {
    this.ratio = Math.max(0, Math.min(1, ratio));
    if (color !== undefined) this.color = color;
    this.redraw();
  }

  private redraw(): void {
    this.fill
      .clear()
      .roundRect(2, 2, Math.max(0, (this.w - 4) * this.ratio), this.h - 4, 3)
      .fill({ color: this.color });
  }
}
