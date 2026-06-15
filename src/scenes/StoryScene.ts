import { Graphics, Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import type { GameServices } from '../core/types';
import type { SceneFactory } from '../core/SceneManager';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import { makeCoverBackground, makeScrim } from '../ui/Background';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import type { StoryCard } from '../config/Story';

/** A narrative card with a typewriter reveal. Enter/click reveals-all, then continues. */
export class StoryScene extends Scene {
  private body!: Text;
  private prompt!: Text;
  private fullText = '';
  private revealed = 0;
  private done = false;
  private readonly cps = 42; // characters per second

  constructor(
    services: GameServices,
    private card: StoryCard,
    private next: SceneFactory
  ) {
    super(services);
  }

  override enter(): void {
    this.view.addChild(makeCoverBackground(Tex.menubg, 0x4a4a55));
    this.view.addChild(makeScrim(0.72));

    // decorative top/bottom rules
    const rule = (y: number) =>
      new Graphics().rect(VIEW.width / 2 - 220, y, 440, 2).fill({ color: COLORS.bronze, alpha: 0.7 });
    this.view.addChild(rule(120), rule(VIEW.height - 96));

    const act = new Text({ text: this.card.act.toUpperCase(), style: bodyStyle(18, COLORS.gold) });
    act.anchor.set(0.5);
    act.position.set(VIEW.width / 2, 96);
    this.view.addChild(act);

    const title = new Text({ text: this.card.title, style: titleStyle(40) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 158);
    this.view.addChild(title);

    this.fullText = this.card.lines.join('\n');
    this.body = new Text({
      text: '',
      style: { ...bodyStyle(22, COLORS.bone), align: 'center', wordWrap: true, wordWrapWidth: 720 },
    });
    this.body.anchor.set(0.5, 0);
    this.body.position.set(VIEW.width / 2, 210);
    this.view.addChild(this.body);

    this.prompt = new Text({ text: 'Press Enter ▸', style: bodyStyle(18, COLORS.goldBright) });
    this.prompt.anchor.set(0.5, 1);
    this.prompt.position.set(VIEW.width / 2, VIEW.height - 56);
    this.prompt.visible = false;
    this.view.addChild(this.prompt);
  }

  override update(dt: number): void {
    const input = this.services.input;
    const pressed = input.justPressed('confirm') || input.justPressed('pause');

    if (!this.done) {
      if (pressed) {
        this.revealed = this.fullText.length; // skip to full
      } else {
        this.revealed = Math.min(this.fullText.length, this.revealed + this.cps * dt);
      }
      this.body.text = this.fullText.slice(0, Math.floor(this.revealed));
      if (this.revealed >= this.fullText.length) {
        this.done = true;
        this.prompt.visible = true;
      }
      return;
    }

    // pulse the prompt
    this.prompt.alpha = 0.5 + 0.5 * Math.abs(Math.sin(performance.now() / 400));
    if (pressed) {
      void this.services.scenes.change(this.next);
    }
  }

  override debugState(): Record<string, unknown> {
    return { scene: 'story', card: this.card.title, done: this.done };
  }
}
