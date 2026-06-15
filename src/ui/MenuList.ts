import { Container, Graphics, Text } from 'pixi.js';
import { COLORS, bodyStyle } from './theme';
import type { InputManager } from '../core/InputManager';

export interface MenuItem {
  label: string;
  onSelect: () => void;
  enabled?: boolean;
}

/** Keyboard- and mouse-navigable vertical menu. Highlights the current selection. */
export class MenuList extends Container {
  private items: MenuItem[];
  private rows: { text: Text; marker: Graphics; bg: Graphics; item: MenuItem }[] = [];
  private index = 0;
  private readonly rowH: number;

  constructor(items: MenuItem[], opts: { fontSize?: number; gap?: number; width?: number } = {}) {
    super();
    this.items = items;
    const fontSize = opts.fontSize ?? 30;
    const gap = opts.gap ?? 16;
    const width = opts.width ?? 360;
    this.rowH = fontSize + gap;

    items.forEach((item, i) => {
      const row = new Container();
      row.y = i * this.rowH;

      const bg = new Graphics()
        .roundRect(-width / 2, -fontSize * 0.6, width, fontSize * 1.5, 8)
        .fill({ color: COLORS.gold, alpha: 0 });
      row.addChild(bg);

      const marker = new Graphics()
        .moveTo(-width / 2 + 14, 0)
        .lineTo(-width / 2 + 30, fontSize * 0.35)
        .lineTo(-width / 2 + 14, fontSize * 0.7)
        .fill({ color: COLORS.gold });
      marker.y = -fontSize * 0.35;
      marker.visible = false;
      row.addChild(marker);

      const text = new Text({ text: item.label, style: bodyStyle(fontSize) });
      text.anchor.set(0.5, 0.5);
      text.y = fontSize * 0.35;
      row.addChild(text);

      row.eventMode = 'static';
      row.cursor = 'pointer';
      row.on('pointerover', () => this.setIndex(i));
      row.on('pointertap', () => {
        this.setIndex(i);
        this.confirm();
      });

      this.addChild(row);
      this.rows.push({ text, marker, bg, item });
    });

    this.setIndex(0);
  }

  private setIndex(i: number): void {
    if (this.items.length === 0) return;
    this.index = (i + this.items.length) % this.items.length;
    this.rows.forEach((row, idx) => {
      const active = idx === this.index;
      const enabled = row.item.enabled !== false;
      row.marker.visible = active && enabled;
      row.text.style = bodyStyle(
        (row.text.style.fontSize as number) || 30,
        enabled ? (active ? COLORS.goldBright : COLORS.bone) : COLORS.steel
      );
      row.bg.alpha = active && enabled ? 0.14 : 0;
      row.text.scale.set(active && enabled ? 1.08 : 1);
    });
  }

  private move(delta: number): void {
    let next = this.index;
    for (let n = 0; n < this.items.length; n++) {
      next = (next + delta + this.items.length) % this.items.length;
      if (this.items[next].enabled !== false) break;
    }
    this.setIndex(next);
  }

  private confirm(): void {
    const item = this.items[this.index];
    if (item && item.enabled !== false) item.onSelect();
  }

  /** Drive with input each frame. */
  update(input: InputManager): void {
    if (input.justPressed('up')) this.move(-1);
    if (input.justPressed('down')) this.move(1);
    if (input.justPressed('confirm')) this.confirm();
  }
}
