import { Container, Graphics, Text } from 'pixi.js';
import { Scene } from '../core/Scene';
import type { GameServices, StartGameOptions } from '../core/types';
import { VIEW, PLAYER } from '../config/GameConfig';
import { getLevel, levelSolids, TOTAL_LEVELS, type LevelData } from '../config/Levels';
import type { Rect } from '../physics/AABB';
import { rectsOverlap } from '../physics/AABB';
import { Camera } from '../core/Camera';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/enemies/Enemy';
import { Ally } from '../entities/Ally';
import { Arrow } from '../entities/Arrow';
import { HealthPickup } from '../entities/HealthPickup';
import { CombatSystem } from '../systems/CombatSystem';
import { HUD } from '../ui/HUD';
import { LevelBackground } from '../ui/LevelBackground';
import { Particles } from '../ui/Particles';
import { MenuList } from '../ui/MenuList';
import { makeScrim } from '../ui/Background';
import { titleStyle, bodyStyle, COLORS } from '../ui/theme';
import { clamp } from '../core/util';
import { PICKUP } from '../config/GameConfig';
import { GameOverScene } from './GameOverScene';
import { VictoryScene } from './VictoryScene';
import { MainMenuScene } from './MainMenuScene';
import { StoryScene } from './StoryScene';
import { levelIntro, VICTORY_CARD } from '../config/Story';
import type { SceneFactory } from '../core/SceneManager';

export class GameScene extends Scene {
  private readonly opts: StartGameOptions;
  private level!: LevelData;
  private solids: Rect[] = [];

  private world = new Container();
  private bg!: LevelBackground;
  private particles = new Particles();
  private player!: Player;
  private enemies: Enemy[] = [];
  private allies: Ally[] = [];
  private betrayed = false;
  private brasidasDefeated = false; // set when the betrayer boss dies; gates the L2 checkpoint
  private arrows: Arrow[] = [];
  private pickups: HealthPickup[] = [];
  private camera!: Camera;
  private hud = new HUD();
  private combat: CombatSystem;

  private score = 0;
  private startScore = 0;
  private totalSpawned = 0;
  private isRace = false;
  private hazardX = 0;
  private hazardSpeed = 0;
  private hazardDelay = 0;
  private hazard?: Container;
  private hazardFlicker?: Graphics;
  private outcome: 'play' | 'won' | 'lost' = 'play';
  private outcomeTimer = 0;
  private paused = false;
  private checkpointSaved = false;

  private overlay = new Container(); // banners / toasts / pause (screen space)
  private banner?: Container;
  private bannerTimer = 0;
  private toast?: Text;
  private toastTimer = 0;
  private pauseMenu?: MenuList;
  private pauseUI?: Container;

  constructor(services: GameServices, opts: StartGameOptions) {
    super(services);
    this.opts = opts;
    this.combat = new CombatSystem(services.audio);
  }

  override enter(): void {
    this.level = getLevel(this.opts.level);
    this.solids = levelSolids(this.level);
    this.startScore = this.opts.score ?? 0;
    this.score = this.startScore;

    this.bg = new LevelBackground(this.level.background);
    this.view.addChild(this.bg);
    this.view.addChild(this.world);

    this.drawTerrain();

    const startX = this.opts.startX ?? this.level.playerStartX;
    this.player = new Player(startX, this.level.groundY);
    if (this.opts.health) {
      this.player.health = clamp(this.opts.health, 1, PLAYER.maxHealth);
    }
    this.world.addChild(this.player.view);

    for (const spawn of this.level.spawns) {
      const e = new Enemy(spawn.type, spawn.x, spawn.y ?? this.level.groundY);
      this.world.addChild(e.view);
      this.enemies.push(e);
    }
    this.totalSpawned = this.enemies.length;

    if (this.level.ally) {
      const ally = new Ally(this.level.ally.x, this.level.groundY, this.level.ally.name);
      this.world.addChild(ally.view);
      this.allies.push(ally);
    }

    this.world.addChild(this.particles);

    if (this.level.mode === 'race') {
      this.isRace = true;
      this.hazardSpeed = this.level.hazardSpeed ?? 165;
      this.hazardX = (this.opts.startX ?? this.level.playerStartX) - 700; // generous head start
      this.hazardDelay = 2.2; // grace period before the wall starts advancing
      this.buildHazard();
    }

    this.camera = new Camera(this.level.width);
    this.camera.follow(this.player.body.centerX, 0.016);
    this.camera.applyTo(this.world);

    this.view.addChild(this.hud);
    this.hud.setLevel(this.level.name, this.aliveCount());

    this.view.addChild(this.overlay);

    this.services.audio.stopMusic(); // music plays on menu, not in gameplay
    this.checkpointSaved = !!this.opts.fromCheckpoint;

    this.showBanner(`LEVEL ${this.level.id}`, this.level.name);
  }

  private drawTerrain(): void {
    const g = new Graphics();
    const gy = this.level.groundY;
    const dusk = this.level.background === 'dusk';
    g.rect(0, gy, this.level.width, VIEW.height - gy + 60).fill({ color: 0x342a1f });
    g.rect(0, gy, this.level.width, 10).fill({ color: 0x6b5638 });
    g.rect(0, gy, this.level.width, 4).fill({ color: dusk ? 0x5a4a6a : 0x6f8f3f });
    for (let x = 0; x < this.level.width; x += 70) {
      g.rect(x, gy + 22, 2, 34).fill({ color: 0x231a12, alpha: 0.4 });
    }
    for (const p of this.level.platforms) {
      g.roundRect(p.x, p.y, p.w, p.h, 4).fill({ color: 0x5a4632 });
      g.rect(p.x, p.y, p.w, 4).fill({ color: dusk ? 0x6a5a7a : 0x7a8f4f });
      g.roundRect(p.x, p.y, p.w, p.h, 4).stroke({ color: 0x231a12, width: 2 });
    }
    this.world.addChild(g);
  }

  private aliveCount(): number {
    return this.enemies.filter((e) => !e.dead).length;
  }

  private buildHazard(): void {
    const c = new Container();
    const h = VIEW.height + 240;
    const zone = new Graphics()
      .rect(-2400, -120, 2400, h)
      .fill({ color: 0x2a0808, alpha: 0.92 })
      .rect(-120, -120, 120, h)
      .fill({ color: 0x6a1810, alpha: 0.8 });
    const edge = new Graphics()
      .rect(-10, -120, 10, h)
      .fill({ color: 0xff6a24 })
      .rect(-34, -120, 24, h)
      .fill({ color: 0xc0331a, alpha: 0.55 });
    this.hazardFlicker = new Graphics();
    c.addChild(zone, this.hazardFlicker, edge);
    c.x = this.hazardX;
    this.world.addChild(c);
    this.hazard = c;
  }

  private updateHazard(dt: number): void {
    if (this.hazardDelay > 0) {
      this.hazardDelay -= dt;
      if (this.hazard) this.hazard.x = this.hazardX;
      return; // grace period: wall holds, no catching
    }
    this.hazardX += this.hazardSpeed * dt;
    if (this.hazard) this.hazard.x = this.hazardX;
    if (this.hazardFlicker) {
      this.hazardFlicker.clear();
      for (let i = 0; i < 7; i++) {
        const y = Math.random() * VIEW.height;
        const len = 16 + Math.random() * 40;
        this.hazardFlicker
          .moveTo(0, y)
          .lineTo(len, y + (Math.random() - 0.5) * 20)
          .stroke({ color: 0xffb24a, width: 3, alpha: 0.7 });
      }
    }
    // Caught by the wall → death.
    if (!this.player.dead && this.player.body.x < this.hazardX) {
      this.player.takeDamage(99999, false);
      this.camera.shake(16, 0.5);
    }
  }

  override update(dt: number): void {
    this.tickBanner(dt);
    this.tickToast(dt);

    if (this.paused) {
      this.pauseMenu?.update(this.services.input);
      if (this.services.input.justPressed('pause')) this.togglePause();
      return;
    }

    if (this.outcome === 'play' && this.services.input.justPressed('pause')) {
      this.togglePause();
      return;
    }
    if (this.services.input.justPressed('mute')) this.services.audio.toggleMute();

    this.simulate(dt);

    if (this.outcome !== 'play') {
      this.outcomeTimer += dt;
      const delay = this.outcome === 'won' ? 1.5 : 1.9;
      if (this.outcomeTimer >= delay) this.advance();
    }
  }

  private simulate(dt: number): void {
    // Player.
    this.player.update(dt, this.services.input, this.solids);

    // Player attack landing → enemies.
    const landing = this.player.consumeAttackLanding();
    if (landing) {
      const result = this.combat.resolve(landing, this.enemies, this.player.body.centerX);
      for (const h of result.hits) {
        this.particles.burst(h.x, h.y, 0xffe08a, landing.type === 'heavy' ? 14 : 7);
      }
      for (const b of result.blocked) {
        this.particles.burst(b.x + b.enemy.facing * -14, b.y - 6, 0xcfe0ff, 6, 120);
      }
      if (landing.type === 'heavy' && result.hits.length > 0) this.camera.shake(8, 0.25);
    }

    // Enemies.
    for (const e of this.enemies) {
      e.update(dt, this.player, this.solids);
      const ar = e.consumeArrowRequest();
      if (ar) {
        const arrow = new Arrow(ar.sx, ar.sy, ar.tx, ar.ty, ar.damage);
        this.world.addChild(arrow.view);
        this.arrows.push(arrow);
      }
      const sw = e.consumeShockwave();
      if (sw) {
        this.camera.shake(12, 0.4);
        this.particles.burst(sw.x - 60, sw.y - 6, 0xb8a37a, 12, 220);
        this.particles.burst(sw.x + 60, sw.y - 6, 0xb8a37a, 12, 220);
      }
      if (e.deathPending) {
        e.deathPending = false;
        this.score += e.scoreValue;
        this.particles.burst(e.body.centerX, e.body.centerY, 0xc0392b, 16);
        this.camera.shake(5, 0.2);
        if (e.type === 'brasidas') this.brasidasDefeated = true;
        if (Math.random() < PICKUP.dropChance) {
          const orb = new HealthPickup(e.body.centerX, this.level.groundY - 24);
          this.world.addChild(orb.view);
          this.pickups.push(orb);
        }
      }
    }
    // Remove finished corpses.
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].removable) {
        this.enemies[i].view.destroy({ children: true });
        this.enemies.splice(i, 1);
      }
    }

    // Allies (fight beside you until the betrayal).
    for (const a of this.allies) a.update(dt, this.player, this.enemies, this.solids);

    // Betrayal: cross the threshold → the fellow Spartan turns on you.
    if (
      !this.betrayed &&
      this.level.betrayalX !== undefined &&
      this.allies.length > 0 &&
      this.player.body.centerX >= this.level.betrayalX &&
      this.outcome === 'play'
    ) {
      this.betray();
    }

    // Arrows.
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.update(dt, this.level.groundY, this.level.width);
      if (!a.dead && !this.player.dead && rectsOverlap(a.body.rect, this.player.body.rect)) {
        const applied = this.player.takeDamage(a.damage, true);
        this.particles.burst(a.body.centerX, a.body.centerY, applied ? 0xff6b6b : 0xcfd8e0, 6);
        a.dead = true;
      }
      if (a.dead) {
        a.view.destroy({ children: true });
        this.arrows.splice(i, 1);
      }
    }

    // Pickups.
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.update(dt);
      if (!this.player.dead && rectsOverlap(p.rect, this.player.body.rect)) {
        this.player.heal(PICKUP.healAmount);
        this.particles.burst(p.x, p.y, 0x4caf50, 10);
        p.dead = true;
      }
      if (p.dead) {
        p.view.destroy({ children: true });
        this.pickups.splice(i, 1);
      }
    }

    this.particles.update(dt);

    if (this.isRace && this.outcome === 'play') this.updateHazard(dt);

    // Camera + parallax.
    this.camera.follow(this.player.body.centerX, dt);
    this.camera.applyTo(this.world);
    this.bg.update(this.camera.x);

    // HUD.
    this.hud.update(this.player, this.score);
    this.hud.setLevel(this.level.name, this.isRace ? -1 : this.aliveCount());
    const boss = this.enemies.find((e) => e.isBoss && e.activated && !e.dead);
    this.hud.setBoss(boss ? boss.displayName : null, boss ? boss.health / boss.maxHealth : 0);

    // Checkpoint.
    // Level 2 (Dusk March) must not save until Brasidas is defeated; otherwise the
    // player can respawn inside / past the betrayal sequence. See script §Special
    // Rule: Brasidas Ally.
    const l2BrasidasGate = this.level.id !== 2 || this.brasidasDefeated;
    if (
      !this.checkpointSaved &&
      l2BrasidasGate &&
      this.player.body.centerX >= this.level.checkpointX &&
      this.outcome === 'play'
    ) {
      this.checkpointSaved = true;
      this.services.save.saveCheckpoint({
        level: this.level.id,
        x: this.player.body.centerX,
        health: this.player.health,
        score: this.score,
      });
      this.showToast('Checkpoint reached');
    }

    // Outcome detection.
    if (this.outcome === 'play') {
      if (this.player.dead) {
        this.outcome = 'lost';
        this.outcomeTimer = 0;
        this.camera.shake(12, 0.5);
      } else if (this.isRace) {
        if (this.player.body.centerX >= this.level.width - 70) {
          this.outcome = 'won';
          this.outcomeTimer = 0;
          this.showBanner('ESCAPED', 'You outran the mountain’s wrath.');
        }
      } else if (this.totalSpawned > 0 && this.aliveCount() === 0) {
        this.outcome = 'won';
        this.outcomeTimer = 0;
        this.showBanner(
          this.level.id < TOTAL_LEVELS ? 'LEVEL CLEARED' : 'VICTORY',
          this.level.id < TOTAL_LEVELS ? 'Advancing…' : 'Sparta endures!'
        );
      }
    }
  }

  private betray(): void {
    this.betrayed = true;
    for (const a of this.allies) {
      const bx = a.body.centerX;
      a.view.destroy({ children: true });
      const brasidas = new Enemy('brasidas', bx, this.level.groundY);
      brasidas.activated = true;
      this.world.addChildAt(brasidas.view, Math.max(0, this.world.children.length - 1));
      this.enemies.push(brasidas);
    }
    this.allies = [];
    this.camera.shake(14, 0.6);
    this.particles.burst(this.player.body.centerX, this.player.body.centerY - 40, 0x7a1f1f, 18);
    this.showBanner('BETRAYAL', '“The god promised me your glory, Lykos.”');
  }

  private advance(): void {
    if (this.outcome === 'won') {
      if (this.level.id < TOTAL_LEVELS) {
        const next = this.level.id + 1;
        // Save a fresh checkpoint at the next level start so "Continue" resumes here.
        this.services.save.saveCheckpoint({
          level: next,
          x: getLevel(next).playerStartX,
          health: PLAYER.maxHealth,
          score: this.score,
        });
        const score = this.score;
        const toNext: SceneFactory = (s) => new GameScene(s, { level: next, score });
        const card = levelIntro(next);
        void this.services.scenes.change(
          card ? (s) => new StoryScene(s, card, toNext) : toNext
        );
      } else {
        this.services.save.setHighScore(this.score);
        this.services.save.clearCheckpoint();
        const score = this.score;
        void this.services.scenes.change(
          (s) => new StoryScene(s, VICTORY_CARD, (s2) => new VictoryScene(s2, score))
        );
      }
    } else {
      this.services.save.setHighScore(this.score);
      void this.services.scenes.change(
        (s) => new GameOverScene(s, this.score, this.level.id, this.startScore)
      );
    }
  }

  // ---- Pause ----
  private togglePause(): void {
    this.paused = !this.paused;
    if (this.paused) {
      const ui = new Container();
      ui.addChild(makeScrim(0.65));
      const t = new Text({ text: 'PAUSED', style: titleStyle(52) });
      t.anchor.set(0.5);
      t.position.set(VIEW.width / 2, 120);
      ui.addChild(t);
      this.pauseMenu = new MenuList(
        [
          { label: 'Resume', onSelect: () => this.togglePause() },
          { label: 'Restart Level', onSelect: () => this.restart() },
          { label: 'Quit to Menu', onSelect: () => this.quit() },
        ],
        { fontSize: 28, gap: 16, width: 340 }
      );
      this.pauseMenu.position.set(VIEW.width / 2, 220);
      ui.addChild(this.pauseMenu);
      this.overlay.addChild(ui);
      this.pauseUI = ui;
    } else {
      this.pauseUI?.destroy({ children: true });
      this.pauseUI = undefined;
      this.pauseMenu = undefined;
    }
  }

  private restart(): void {
    void this.services.scenes.change(
      (s) => new GameScene(s, { level: this.level.id, score: this.startScore })
    );
  }

  private quit(): void {
    void this.services.scenes.change((s) => new MainMenuScene(s));
  }

  // ---- Banner / toast ----
  private showBanner(line1: string, line2: string): void {
    this.banner?.destroy({ children: true });
    const c = new Container();
    const t1 = new Text({ text: line1, style: titleStyle(46) });
    t1.anchor.set(0.5);
    const t2 = new Text({ text: line2, style: bodyStyle(22, COLORS.bone) });
    t2.anchor.set(0.5);
    t2.y = 44;
    c.addChild(t1, t2);
    c.position.set(VIEW.width / 2, VIEW.height / 2 - 40);
    this.overlay.addChild(c);
    this.banner = c;
    this.bannerTimer = 2;
  }

  private tickBanner(dt: number): void {
    if (!this.banner) return;
    this.bannerTimer -= dt;
    if (this.bannerTimer < 0.6) this.banner.alpha = Math.max(0, this.bannerTimer / 0.6);
    if (this.bannerTimer <= 0) {
      this.banner.destroy({ children: true });
      this.banner = undefined;
    }
  }

  private showToast(msg: string): void {
    this.toast?.destroy();
    const t = new Text({ text: msg, style: bodyStyle(20, COLORS.goldBright) });
    t.anchor.set(0.5);
    t.position.set(VIEW.width / 2, 90);
    this.overlay.addChild(t);
    this.toast = t;
    this.toastTimer = 2;
  }

  private tickToast(dt: number): void {
    if (!this.toast) return;
    this.toastTimer -= dt;
    if (this.toastTimer < 0.8) this.toast.alpha = Math.max(0, this.toastTimer / 0.8);
    if (this.toastTimer <= 0) {
      this.toast.destroy();
      this.toast = undefined;
    }
  }

  /** Dev-only: kill all living enemies so the real win/advance pipeline runs. */
  devKillAll(): void {
    for (const e of this.enemies) if (!e.dead) e.takeDamage(999999);
  }

  /** Dev-only: teleport the player (skip across the level for testing). */
  devTeleport(x: number): void {
    if (!Number.isFinite(x)) return;
    this.player.body.x = x;
    this.player.body.y = this.level.groundY - this.player.body.h; // land on the ground band
    this.player.body.vx = 0;
    this.player.body.vy = 0;
  }

  /** Dev-only test hooks. */
  devKillPlayer(): void {
    this.player.takeDamage(999999, false);
  }
  devFillRage(): void {
    this.player.rage = PLAYER.maxRage;
  }
  devHurt(n: number): void {
    this.player.health = Math.max(1, this.player.health - n);
  }
  devSpawnOrb(): void {
    const o = new HealthPickup(this.player.body.centerX, this.player.body.bottom - 24);
    this.world.addChild(o.view);
    this.pickups.push(o);
  }

  override debugState(): Record<string, unknown> {
    return {
      scene: 'game',
      level: this.level?.id,
      levelName: this.level?.name,
      paused: this.paused,
      gameOver: this.outcome === 'lost',
      won: this.outcome === 'won',
      score: this.score,
      highScore: this.services.save.getHighScore(),
      cameraX: Math.round(this.camera?.x ?? 0),
      levelWidth: this.level?.width,
      enemies: this.aliveCount(),
      enemiesTotal: this.totalSpawned,
      allies: this.allies.length,
      betrayed: this.betrayed,
      race: this.isRace,
      hazardX: Math.round(this.hazardX),
      arrows: this.arrows.length,
      pickups: this.pickups.length,
      player: this.player?.debug(),
      enemyDetail: this.enemies.map((e) => ({
        type: e.type,
        hp: Math.round(e.health),
        dead: e.dead,
        activated: e.activated,
        x: Math.round(e.body.centerX),
      })),
    };
  }
}
