import { Container, Graphics, Text } from 'pixi.js';
import { Bar } from './Bar';
import { COLORS, bodyStyle, titleStyle } from './theme';
import { VIEW } from '../config/GameConfig';
import type { Player } from '../entities/Player';

/** Fixed screen-space HUD overlay (does NOT move with the camera). */
export class HUD extends Container {
  private healthBar: Bar;
  private staminaBar: Bar;
  private rageBar: Bar;
  private scoreText: Text;
  private levelText: Text;
  private rageReady: Text;
  private bossWrap: Container;
  private bossBar: Bar;
  private bossName: Text;

  constructor() {
    super();

    const panel = new Graphics()
      .roundRect(8, 8, 250, 92, 8)
      .fill({ color: 0x000000, alpha: 0.32 });
    this.addChild(panel);

    this.healthBar = new Bar(220, 20, COLORS.hpGreen, 'HP');
    this.healthBar.position.set(20, 16);
    this.staminaBar = new Bar(160, 12, COLORS.staminaBlue, 'STA');
    this.staminaBar.position.set(20, 44);
    this.rageBar = new Bar(160, 12, COLORS.rageOrange, 'RAGE');
    this.rageBar.position.set(20, 64);
    this.addChild(this.healthBar, this.staminaBar, this.rageBar);

    this.rageReady = new Text({ text: 'Q!', style: bodyStyle(14, COLORS.redBright) });
    this.rageReady.position.set(188, 62);
    this.rageReady.visible = false;
    this.addChild(this.rageReady);

    this.scoreText = new Text({ text: 'Score 0', style: titleStyle(22) });
    this.scoreText.anchor.set(1, 0);
    this.scoreText.position.set(VIEW.width - 16, 12);
    this.addChild(this.scoreText);

    this.levelText = new Text({ text: '', style: bodyStyle(16, COLORS.bone) });
    this.levelText.anchor.set(1, 0);
    this.levelText.position.set(VIEW.width - 16, 42);
    this.addChild(this.levelText);

    // Boss bar (top-center), hidden until a boss is active.
    this.bossWrap = new Container();
    this.bossWrap.position.set(VIEW.width / 2 - 200, VIEW.height - 40);
    this.bossName = new Text({ text: '', style: titleStyle(18, COLORS.redBright) });
    this.bossName.anchor.set(0.5, 1);
    this.bossName.position.set(200, -2);
    this.bossBar = new Bar(400, 16, COLORS.redBright, '');
    this.bossWrap.addChild(this.bossBar, this.bossName);
    this.bossWrap.visible = false;
    this.addChild(this.bossWrap);
  }

  setBoss(name: string | null, ratio = 0): void {
    if (!name) {
      this.bossWrap.visible = false;
      return;
    }
    this.bossWrap.visible = true;
    this.bossName.text = name;
    this.bossBar.set(ratio);
  }

  setLevel(name: string, enemiesLeft: number): void {
    this.levelText.text = enemiesLeft < 0 ? `${name}  ·  RUN →` : `${name}  ·  enemies: ${enemiesLeft}`;
  }

  update(player: Player, score: number): void {
    const hpRatio = player.health / player.maxHealth;
    this.healthBar.set(hpRatio, hpRatio > 0.3 ? COLORS.hpGreen : COLORS.hpRed);
    this.staminaBar.set(player.stamina / 20);
    this.rageBar.set(player.rage / 20, player.rageActive ? COLORS.redBright : COLORS.rageOrange);
    this.rageReady.visible = player.rage >= 20 && !player.rageActive;
    this.scoreText.text = `Score ${score}`;
  }
}
