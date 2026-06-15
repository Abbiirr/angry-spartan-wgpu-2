import { Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import type { GameServices } from '../core/types';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import { makeCoverBackground, makeScrim } from '../ui/Background';
import { MenuList } from '../ui/MenuList';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { GameScene } from './GameScene';
import { MainMenuScene } from './MainMenuScene';

export class VictoryScene extends Scene {
  private menu!: MenuList;

  constructor(
    services: GameServices,
    private score: number
  ) {
    super(services);
  }

  override enter(): void {
    this.view.addChild(makeCoverBackground(Tex.menubg, 0xffe9b0));
    this.view.addChild(makeScrim(0.45));

    const title = new Text({ text: 'VICTORY', style: titleStyle(72, COLORS.goldBright) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 130);
    this.view.addChild(title);

    const isNew = this.services.save.setHighScore(this.score);
    const stats = new Text({
      text: `You cleared every level!\nFinal Score: ${this.score}\nHigh Score: ${this.services.save.getHighScore()}${
        isNew ? '   ★ NEW!' : ''
      }`,
      style: bodyStyle(24, COLORS.bone),
    });
    stats.anchor.set(0.5);
    stats.position.set(VIEW.width / 2, 230);
    this.view.addChild(stats);

    this.menu = new MenuList(
      [
        { label: 'Play Again', onSelect: () => this.again() },
        { label: 'Main Menu', onSelect: () => this.menuScene() },
      ],
      { fontSize: 28, gap: 18, width: 320 }
    );
    this.menu.position.set(VIEW.width / 2, 330);
    this.view.addChild(this.menu);

    this.services.save.clearCheckpoint();
    this.services.audio.playMusic();
  }

  private again(): void {
    void this.services.scenes.change((s) => new GameScene(s, { level: 1, score: 0 }));
  }

  private menuScene(): void {
    void this.services.scenes.change((s) => new MainMenuScene(s));
  }

  override update(): void {
    this.menu.update(this.services.input);
  }

  override debugState(): Record<string, unknown> {
    return { scene: 'victory', score: this.score, highScore: this.services.save.getHighScore() };
  }
}
