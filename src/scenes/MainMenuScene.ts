import { Container, Graphics, Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import { VIEW } from '../config/GameConfig';
import { Tex } from '../core/Assets';
import { makeCoverBackground, makeScrim } from '../ui/Background';
import { MenuList } from '../ui/MenuList';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { LevelSelectScene } from './LevelSelectScene';
import { GameModeScene } from './GameModeScene';
import { GameScene } from './GameScene';

export class MainMenuScene extends Scene {
  private menu!: MenuList;
  private overlay?: Container;

  override enter(): void {
    this.view.addChild(makeCoverBackground(Tex.menubg, 0x9fb0c0));
    this.view.addChild(makeScrim(0.5));

    const title = new Text({ text: 'ANGRY SPARTAN', style: titleStyle(58) });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, 96);
    this.view.addChild(title);

    const subtitle = new Text({
      text: 'THIS · IS · BROWSERTA',
      style: bodyStyle(18, COLORS.gold),
    });
    subtitle.anchor.set(0.5);
    subtitle.position.set(VIEW.width / 2, 138);
    this.view.addChild(subtitle);

    const hasCheckpoint = this.services.save.hasCheckpoint();

    this.menu = new MenuList(
      [
        { label: 'New Game', onSelect: () => this.newGame() },
        { label: 'Continue', onSelect: () => this.continueGame(), enabled: hasCheckpoint },
        { label: 'Level Select', onSelect: () => this.levelSelect() },
        { label: 'How to Play', onSelect: () => this.showControls() },
        { label: this.muteText(), onSelect: () => this.toggleMute() },
      ],
      { fontSize: 30, gap: 14, width: 360 }
    );
    this.menu.position.set(VIEW.width / 2, 220);
    this.view.addChild(this.menu);

    const hi = this.services.save.getHighScore();
    const hiText = new Text({
      text: hi > 0 ? `High Score: ${hi}` : '',
      style: bodyStyle(18, COLORS.goldBright),
    });
    hiText.anchor.set(0.5, 1);
    hiText.position.set(VIEW.width / 2, VIEW.height - 16);
    this.view.addChild(hiText);
  }

  private muteText(): string {
    return this.services.audio.isMuted ? 'Sound: Off' : 'Sound: On';
  }

  private newGame(): void {
    this.services.save.clearCheckpoint();
    void this.services.scenes.change((s) => new GameModeScene(s));
  }

  private continueGame(): void {
    const cp = this.services.save.loadCheckpoint();
    if (!cp) return;
    void this.services.scenes.change(
      (s) =>
        new GameScene(s, {
          level: cp.level,
          fromCheckpoint: true,
          score: cp.score,
          health: cp.health,
          startX: cp.x,
        })
    );
  }

  private levelSelect(): void {
    void this.services.scenes.change((s) => new LevelSelectScene(s));
  }

  private toggleMute(): void {
    this.services.audio.toggleMute();
    // Re-enter to refresh labels + music state cleanly.
    void this.services.scenes.change((s) => new MainMenuScene(s));
  }

  private showControls(): void {
    if (this.overlay) {
      this.overlay.destroy({ children: true });
      this.overlay = undefined;
      return;
    }
    const o = new Container();
    o.addChild(makeScrim(0.8));
    const panel = new Graphics()
      .roundRect(VIEW.width / 2 - 280, 70, 560, 372, 12)
      .fill({ color: COLORS.panel, alpha: 0.96 })
      .stroke({ color: COLORS.gold, width: 2 });
    o.addChild(panel);

    const heading = new Text({ text: 'HOW TO PLAY', style: titleStyle(34) });
    heading.anchor.set(0.5);
    heading.position.set(VIEW.width / 2, 110);
    o.addChild(heading);

    const lines = [
      'Move:  A / D   (or ← / →)',
      'Jump:  Space',
      'Light Attack:  J        Heavy Attack:  K',
      'Block:  Left Ctrl       Charge:  Left Shift',
      'Rage (when full):  Q',
      'Pause:  Esc        Mute:  M',
      '',
      'Defeat every enemy to clear the level.',
      'Survive all levels to win. Beware the Immortal.',
      '',
      'Press Enter / Esc to close.',
    ];
    const body = new Text({
      text: lines.join('\n'),
      style: bodyStyle(20, COLORS.bone),
    });
    body.anchor.set(0.5, 0);
    body.position.set(VIEW.width / 2, 150);
    o.addChild(body);

    this.view.addChild(o);
    this.overlay = o;
  }

  override update(): void {
    if (this.overlay) {
      if (this.services.input.justPressed('confirm') || this.services.input.justPressed('pause')) {
        this.showControls(); // toggles off
      }
      return;
    }
    if (this.services.input.justPressed('mute')) this.toggleMute();
    this.menu.update(this.services.input);
    // Start menu music once audio is unlocked.
    this.services.audio.playMusic();
  }

  override debugState(): Record<string, unknown> {
    return { scene: 'main-menu', highScore: this.services.save.getHighScore() };
  }
}
