import { Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import type { GameServices } from '../core/types';
import { VIEW } from '../config/GameConfig';
import { makeScrim } from '../ui/Background';
import { MenuList } from '../ui/MenuList';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { Graphics } from 'pixi.js';
import { GameScene } from './GameScene';
import { MainMenuScene } from './MainMenuScene';

export class GameOverScene extends Scene {
  private menu!: MenuList;

  constructor(
    services: GameServices,
    private score: number,
    private level: number,
    private startScore: number
  ) {
    super(services);
  }

  override enter(): void {
    this.view.addChild(new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: 0x140607 }));
    this.view.addChild(makeScrim(0.3));

    const title = new Text({ text: 'YOU DIED', style: titleStyle(64, COLORS.redBright) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 120);
    this.view.addChild(title);

    const isNew = this.services.save.setHighScore(this.score);
    const stats = new Text({
      text: `Score: ${this.score}\nHigh Score: ${this.services.save.getHighScore()}${
        isNew ? '   ★ NEW!' : ''
      }`,
      style: bodyStyle(24, COLORS.bone),
    });
    stats.anchor.set(0.5);
    stats.position.set(VIEW.width / 2, 210);
    this.view.addChild(stats);

    this.menu = new MenuList(
      [
        { label: 'Retry Level', onSelect: () => this.retry() },
        { label: 'Quit to Menu', onSelect: () => this.menuScene() },
      ],
      { fontSize: 28, gap: 18, width: 320 }
    );
    this.menu.position.set(VIEW.width / 2, 300);
    this.view.addChild(this.menu);
  }

  private retry(): void {
    void this.services.scenes.change(
      (s) => new GameScene(s, { level: this.level, score: this.startScore })
    );
  }

  private menuScene(): void {
    void this.services.scenes.change((s) => new MainMenuScene(s));
  }

  override update(): void {
    this.menu.update(this.services.input);
  }

  override debugState(): Record<string, unknown> {
    return { scene: 'game-over', score: this.score, highScore: this.services.save.getHighScore() };
  }
}
