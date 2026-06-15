import { Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import { makeCoverBackground, makeScrim } from '../ui/Background';
import { MenuList } from '../ui/MenuList';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { Session } from '../config/Session';
import { GameScene } from './GameScene';
import { StoryScene } from './StoryScene';
import { INTRO, levelIntro } from '../config/Story';
import type { SceneFactory } from '../core/SceneManager';
import { MainMenuScene } from './MainMenuScene';

export class GameModeScene extends Scene {
  private menu!: MenuList;

  override enter(): void {
    this.view.addChild(makeCoverBackground(Tex.menubg, 0x96a2b0));
    this.view.addChild(makeScrim(0.55));

    const title = new Text({ text: 'CHOOSE YOUR FATE', style: titleStyle(44) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 110);
    this.view.addChild(title);

    this.menu = new MenuList(
      [
        { label: 'Normal — a worthy battle', onSelect: () => this.start('Normal') },
        { label: 'Hard — for Spartans only', onSelect: () => this.start('Hard') },
        { label: '← Back', onSelect: () => this.back() },
      ],
      { fontSize: 28, gap: 18, width: 460 }
    );
    this.menu.position.set(VIEW.width / 2, 210);
    this.view.addChild(this.menu);

    const hint = new Text({
      text: 'Hard: enemies hit harder and endure more.',
      style: bodyStyle(16, COLORS.steel),
    });
    hint.anchor.set(0.5, 1);
    hint.position.set(VIEW.width / 2, VIEW.height - 14);
    this.view.addChild(hint);
  }

  private start(diff: 'Normal' | 'Hard'): void {
    Session.difficulty = diff;
    const toGame: SceneFactory = (s) => new GameScene(s, { level: 1 });
    const card1 = levelIntro(1);
    const act: SceneFactory = card1 ? (s) => new StoryScene(s, card1, toGame) : toGame;
    void this.services.scenes.change((s) => new StoryScene(s, INTRO, act));
  }

  private back(): void {
    void this.services.scenes.change((s) => new MainMenuScene(s));
  }

  override update(): void {
    this.menu.update(this.services.input);
    if (this.services.input.justPressed('pause')) this.back();
    this.services.audio.playMusic();
  }

  override debugState(): Record<string, unknown> {
    return { scene: 'game-mode' };
  }
}
