import { Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import { makeCoverBackground, makeScrim } from '../ui/Background';
import { MenuList, type MenuItem } from '../ui/MenuList';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { LEVELS } from '../config/Levels';
import { GameScene } from './GameScene';
import { StoryScene } from './StoryScene';
import { levelIntro } from '../config/Story';
import type { SceneFactory } from '../core/SceneManager';
import { MainMenuScene } from './MainMenuScene';

export class LevelSelectScene extends Scene {
  private menu!: MenuList;

  override enter(): void {
    this.view.addChild(makeCoverBackground(Tex.menubg, 0x8a96a4));
    this.view.addChild(makeScrim(0.55));

    const title = new Text({ text: 'SELECT LEVEL', style: titleStyle(46) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 90);
    this.view.addChild(title);

    const items: MenuItem[] = LEVELS.map((lvl) => ({
      label: `${lvl.id}.  ${lvl.name}`,
      onSelect: () => {
        this.services.save.clearCheckpoint();
        const toGame: SceneFactory = (s) => new GameScene(s, { level: lvl.id });
        const card = levelIntro(lvl.id);
        void this.services.scenes.change(card ? (s) => new StoryScene(s, card, toGame) : toGame);
      },
    }));
    items.push({ label: '← Back', onSelect: () => this.back() });

    this.menu = new MenuList(items, { fontSize: 28, gap: 16, width: 420 });
    this.menu.position.set(VIEW.width / 2, 180);
    this.view.addChild(this.menu);

    const hint = new Text({
      text: '↑ / ↓ to choose · Enter to start · Esc to go back',
      style: bodyStyle(16, COLORS.steel),
    });
    hint.anchor.set(0.5, 1);
    hint.position.set(VIEW.width / 2, VIEW.height - 14);
    this.view.addChild(hint);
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
    return { scene: 'level-select' };
  }
}
