import { Container, Graphics, Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import { VIEW } from '../config/GameConfig';
import { loadAllAssets } from '../core/Assets';
import { loadFonts, titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { MainMenuScene } from './MainMenuScene';
import { GameScene } from './GameScene';
import { IS_DEV } from '../config/GameConfig';

/** Loads fonts + textures with a progress bar, then enters the main menu. */
export class PreloadScene extends Scene {
  private barFill!: Graphics;
  private readonly barW = 420;

  override async enter(): Promise<void> {
    const bg = new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill({ color: COLORS.dark });
    this.view.addChild(bg);

    const title = new Text({ text: 'ANGRY SPARTAN', style: titleStyle(46) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, VIEW.height / 2 - 60);
    this.view.addChild(title);

    const wrap = new Container();
    wrap.position.set(VIEW.width / 2 - this.barW / 2, VIEW.height / 2 + 20);
    const frame = new Graphics()
      .roundRect(-3, -3, this.barW + 6, 22, 6)
      .stroke({ color: COLORS.gold, width: 2 });
    this.barFill = new Graphics();
    wrap.addChild(frame, this.barFill);
    this.view.addChild(wrap);

    const hint = new Text({ text: 'Loading…', style: bodyStyle(16, COLORS.steel) });
    hint.anchor.set(0.5);
    hint.position.set(VIEW.width / 2, VIEW.height / 2 + 70);
    this.view.addChild(hint);

    this.setProgress(0.05);

    // Fonts first (so menu text renders styled), then images.
    await loadFonts();
    this.setProgress(0.25);
    await loadAllAssets((p) => this.setProgress(0.25 + p * 0.7));
    this.setProgress(1);

    // Dev shortcut: ?level=N boots straight into a level.
    const devLevel = IS_DEV ? new URLSearchParams(location.search).get('level') : null;
    setTimeout(() => {
      if (devLevel) {
        void this.services.scenes.change((s) => new GameScene(s, { level: parseInt(devLevel, 10) }));
      } else {
        void this.services.scenes.change((s) => new MainMenuScene(s));
      }
    }, 150);
  }

  private setProgress(p: number): void {
    this.barFill.clear().roundRect(0, 0, this.barW * Math.min(1, Math.max(0, p)), 16, 4).fill({
      color: COLORS.gold,
    });
  }
}
