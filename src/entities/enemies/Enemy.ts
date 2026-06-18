import { Container, Graphics } from 'pixi.js';
import { Body } from '../../physics/Body';
import { rectsOverlap, type Rect } from '../../physics/AABB';
import { CharacterRig, type PoseState, type PoseInput, type WeaponType } from '../CharacterRig';
import { SpriteCharacter, SPRITE_DEFS } from '../SpriteCharacter';
import { WolfRig } from '../WolfRig';
import { ENEMY_STATS, type EnemyType } from '../../config/EnemyData';
import { Session } from '../../config/Session';
import { clamp } from '../../core/util';
import type { Player } from '../Player';

type AnimatedChar = Container & { pose(p: PoseInput): void };

export interface ArrowRequest {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  damage: number;
}

interface RigPreset {
  weapon: WeaponType;
  shield: boolean;
  cape?: number;
  crest?: number;
  attackState: 'light' | 'heavy';
}

const PRESETS: Record<EnemyType, RigPreset> = {
  swordsman: { weapon: 'sword', shield: true, attackState: 'light' },
  archer: { weapon: 'bow', shield: false, attackState: 'light' },
  brute: { weapon: 'club', shield: false, attackState: 'heavy' },
  immortal: { weapon: 'spear', shield: true, cape: 0x1a1530, crest: 0xc9a227, attackState: 'heavy' },
  shieldbearer: { weapon: 'sword', shield: true, attackState: 'heavy' },
  wolf: { weapon: 'club', shield: false, attackState: 'light' },
  shade: { weapon: 'spear', shield: false, attackState: 'light' },
  brasidas: { weapon: 'sword', shield: true, attackState: 'heavy' },
  minotaur: { weapon: 'club', shield: false, attackState: 'heavy' },
  cyclops: { weapon: 'club', shield: false, attackState: 'heavy' },
  ares: { weapon: 'sword', shield: true, cape: 0x2a0808, crest: 0xc9a227, attackState: 'heavy' },
};

// Boss procedural-rig configs (bosses don't use sprite sheets).
const BOSS_RIGS: Partial<Record<EnemyType, { visualHeight: number; head: 'bull' | 'cyclops' | 'human'; skin: number }>> = {
  minotaur: { visualHeight: 172, head: 'bull', skin: 0x6b4a30 },
  cyclops: { visualHeight: 214, head: 'cyclops', skin: 0x8a7a60 },
  ares: { visualHeight: 184, head: 'human', skin: 0xd9a066 },
};

export class Enemy {
  readonly body: Body;
  readonly view = new Container();
  readonly type: EnemyType;

  health: number;
  readonly maxHealth: number;
  dead = false;
  removable = false;
  deathPending = false;
  activated = false;
  facing: 1 | -1 = -1;

  private rig: AnimatedChar;
  private hpBar: Container;
  private hpBarBg: Graphics;
  private hpBarFill: Graphics;
  private readonly visualHeight: number;
  private readonly preset: RigPreset;

  private attacking = false;
  private attackTime = 0;
  private attackAnimDuration: number;
  private damageApplied = false;
  private cooldownTimer = 0;
  private hurtFlash = 0;
  private deathTimer = 0;
  private animTime = 0;
  private walkPhase = 0;
  private arrowRequest: ArrowRequest | null = null;
  private barW = 34;
  private barY = -40;
  private jumpCooldown = 0;
  private wasBlocked = false;
  private mimic = false;
  private baseAlpha = 1;
  private prevPlayerAttacking = false;
  readonly blocksLight: boolean;
  readonly isBoss: boolean;
  readonly displayName: string;
  private special?: 'charge' | 'pound';
  private specialCd = 3.5;
  private specialPhase: 'none' | 'tele' | 'act' | 'recover' = 'none';
  private specialTimer = 0;
  private wasAirborne = false;
  private chargeHitDone = false;
  private shockwave: { x: number; y: number } | null = null;

  constructor(type: EnemyType, x: number, groundY: number) {
    this.type = type;
    const s = ENEMY_STATS[type];
    this.preset = PRESETS[type];
    this.maxHealth = Math.round(s.health * Session.enemyHealthMult());
    this.health = this.maxHealth;
    this.attackAnimDuration = s.attackWindup + 0.32;
    this.blocksLight = !!s.blocksLight;
    this.mimic = !!s.mimic;
    this.baseAlpha = type === 'shade' ? 0.8 : 1;
    this.isBoss = !!s.boss;
    this.displayName = s.name;
    this.special = s.special;

    this.body = new Body(x, groundY - s.height, s.width, s.height);

    if (type === 'wolf') {
      this.visualHeight = 58;
      this.rig = new WolfRig({ visualHeight: 58, fur: 0x70707a, belly: 0xb7b7c0, dark: 0x36363d });
    } else if (s.boss) {
      const cfg = BOSS_RIGS[type]!;
      this.visualHeight = cfg.visualHeight;
      this.rig = new CharacterRig({
        visualHeight: cfg.visualHeight,
        skin: cfg.skin,
        body: s.bodyColor,
        trim: s.trimColor,
        weapon: this.preset.weapon,
        shield: this.preset.shield,
        headType: cfg.head,
        ...(this.preset.cape !== undefined ? { cape: this.preset.cape } : {}),
        ...(this.preset.crest !== undefined ? { crest: this.preset.crest } : {}),
      });
    } else if (SpriteCharacter.available(type)) {
      this.visualHeight = SPRITE_DEFS[type].visualHeight;
      this.rig = new SpriteCharacter(type);
    } else {
      this.visualHeight = s.height * 1.12;
      this.rig = new CharacterRig({
        visualHeight: this.visualHeight,
        skin: 0xc89b6a,
        body: s.bodyColor,
        trim: s.trimColor,
        weapon: this.preset.weapon,
        shield: this.preset.shield,
        ...(this.preset.cape !== undefined ? { cape: this.preset.cape } : {}),
        ...(this.preset.crest !== undefined ? { crest: this.preset.crest } : {}),
      });
    }
    this.view.addChild(this.rig);

    // Floating health bar — anchored just above the collision body (≈ the head),
    // not the full rig visualHeight (whose transparent sprite padding made it float).
    const barW = Math.max(34, s.width);
    const barY = -s.height - 12;
    this.barW = barW;
    this.barY = barY;
    this.hpBar = new Container();
    this.hpBarBg = new Graphics()
      .roundRect(-barW / 2 - 1, barY - 1, barW + 2, 6, 2)
      .fill({ color: 0x000000, alpha: 0.6 });
    this.hpBarFill = new Graphics();
    this.hpBar.addChild(this.hpBarBg, this.hpBarFill);
    this.view.addChild(this.hpBar);
    this.hpBar.visible = false;

    this.syncView();
    this.redrawHpBar();
  }

  get scoreValue(): number {
    return ENEMY_STATS[this.type].score;
  }

  update(dt: number, player: Player, solids: Rect[]): void {
    this.animTime += dt;
    if (this.hurtFlash > 0) this.hurtFlash -= dt;
    if (this.cooldownTimer > 0) this.cooldownTimer -= dt;
    if (this.jumpCooldown > 0) this.jumpCooldown -= dt;

    const s = ENEMY_STATS[this.type];

    if (this.dead) {
      this.deathTimer += dt;
      this.body.vx = 0;
      this.body.integrate(dt, solids);
      this.rig.rotation = clamp(this.deathTimer * 2, 0, Math.PI / 2) * -this.facing;
      this.rig.alpha = clamp(1 - (this.deathTimer - 0.6) / 0.6, 0, 1);
      this.hpBar.visible = false;
      this.poseRig('dead');
      this.syncView();
      if (this.deathTimer > 1.1) this.removable = true;
      return;
    }

    const dx = player.body.centerX - this.body.centerX;
    const dist = Math.abs(dx);
    const dy = Math.abs(player.body.centerY - this.body.centerY);

    if (!this.activated && dist <= s.activationRange) this.activated = true;

    let moving = false;
    if (this.activated && !player.dead) {
      this.facing = (dx >= 0 ? 1 : -1) as 1 | -1;

      const inCombat = dist <= s.combatRangeW && dy <= s.combatRangeH;

      if (this.special) this.specialCd -= dt;

      if (this.special && this.specialPhase !== 'none') {
        moving = this.updateSpecial(dt, player);
      } else if (
        this.special &&
        this.specialCd <= 0 &&
        !this.attacking &&
        this.body.grounded &&
        dist < 560
      ) {
        this.beginSpecial(dx);
      } else {
        if (this.attacking) {
          this.body.vx = 0;
        } else if (s.canMove && dist > s.combatRangeW * 0.82) {
          this.body.vx = this.facing * s.speed;
          moving = true;
        } else {
          this.body.vx = 0;
          if (inCombat && this.cooldownTimer <= 0) this.startAttack();
        }

        // archers fire even while "stationary in combat"
        if (!s.canMove && inCombat && this.cooldownTimer <= 0 && !this.attacking) this.startAttack();

        // Jumping AI: hop to reach a higher platform, or when blocked by a wall/ledge.
        if (s.canJump && this.body.grounded && this.jumpCooldown <= 0 && !this.attacking && moving) {
          const playerAbove = player.body.bottom < this.body.y - 24 && dist < 240;
          if (playerAbove || this.wasBlocked) {
            this.body.vy = -(s.jumpStrength ?? 520);
            this.jumpCooldown = 0.9;
          }
        }

        // Mimic (Shade): copy the player's jumps and strikes a beat behind.
        if (this.mimic) {
          if (
            this.body.grounded &&
            this.jumpCooldown <= 0 &&
            !player.body.grounded &&
            player.body.vy < -40
          ) {
            this.body.vy = -(s.jumpStrength ?? 542);
            this.jumpCooldown = 0.5;
          }
          if (
            player.attacking &&
            !this.prevPlayerAttacking &&
            !this.attacking &&
            this.cooldownTimer <= 0
          ) {
            this.startAttack();
          }
        }
      }
    } else {
      this.body.vx = 0;
    }
    this.prevPlayerAttacking = player.attacking;

    // advance attack
    if (this.attacking) {
      this.attackTime += dt;
      if (!this.damageApplied && this.attackTime >= s.attackWindup) {
        this.damageApplied = true;
        this.landAttack(player);
      }
      if (this.attackTime >= this.attackAnimDuration) {
        this.attacking = false;
        this.cooldownTimer = s.attackCooldown;
      }
    }

    const beforeX = this.body.x;
    this.body.integrate(dt, solids);
    // Detect "tried to move but blocked" for the jump AI (used next frame).
    this.wasBlocked = moving && Math.abs(this.body.x - beforeX) < 0.6;

    // visuals — bosses use the dedicated bottom-screen boss bar, not a floating one.
    this.hpBar.visible = this.activated && !this.isBoss;
    this.redrawHpBar();
    this.syncView();
    this.poseRig(this.currentState(moving));
    this.rig.alpha = this.hurtFlash > 0 ? 0.45 : this.baseAlpha;
  }

  private startAttack(): void {
    this.attacking = true;
    this.attackTime = 0;
    this.damageApplied = false;
  }

  private beginSpecial(dx: number): void {
    this.facing = (dx >= 0 ? 1 : -1) as 1 | -1;
    this.specialPhase = 'tele';
    this.specialTimer = 0;
    this.chargeHitDone = false;
    this.wasAirborne = false;
    this.body.vx = 0;
  }

  /** Drives a boss signature move. Returns true while "running" (for the pose). */
  private updateSpecial(dt: number, player: Player): boolean {
    const s = ENEMY_STATS[this.type];
    const dmg = s.damage * Session.enemyDamageMult();
    this.specialTimer += dt;

    if (this.specialPhase === 'tele') {
      this.body.vx = 0;
      const teleDur = this.special === 'charge' ? 0.6 : 0.55;
      if (this.specialTimer >= teleDur) {
        this.specialPhase = 'act';
        this.specialTimer = 0;
        if (this.special === 'pound') this.body.vy = -380;
      }
      return false;
    }

    if (this.specialPhase === 'act') {
      if (this.special === 'charge') {
        this.body.vx = this.facing * 560;
        if (!this.chargeHitDone && rectsOverlap(this.body.rect, player.body.rect)) {
          if (player.takeDamage(dmg * 1.4, true)) {
            this.chargeHitDone = true;
            player.body.vx = this.facing * 340;
            player.body.vy = -190;
          }
        }
        if (this.wasBlocked || this.specialTimer >= 1.0) {
          this.specialPhase = 'recover';
          this.specialTimer = 0;
          this.body.vx = 0;
        }
        return true;
      }
      // pound
      this.body.vx = 0;
      if (!this.body.grounded) this.wasAirborne = true;
      if (this.wasAirborne && this.body.grounded) {
        if (player.body.grounded && Math.abs(player.body.centerX - this.body.centerX) < 175) {
          player.takeDamage(dmg, false);
        }
        this.shockwave = { x: this.body.centerX, y: this.body.bottom };
        this.specialPhase = 'recover';
        this.specialTimer = 0;
      } else if (this.specialTimer >= 2.5) {
        this.specialPhase = 'recover';
        this.specialTimer = 0;
      }
      return false;
    }

    // recover (vulnerable)
    this.body.vx = 0;
    if (this.specialTimer >= 1.0) {
      this.specialPhase = 'none';
      this.specialCd = this.special === 'charge' ? 4.0 : 4.5;
    }
    return false;
  }

  consumeShockwave(): { x: number; y: number } | null {
    const s = this.shockwave;
    this.shockwave = null;
    return s;
  }

  private landAttack(player: Player): void {
    const s = ENEMY_STATS[this.type];
    const damage = s.damage * Session.enemyDamageMult();
    if (this.type === 'archer') {
      // Anticipation: lead the shot toward where the player is heading.
      const lead = 0.38;
      this.arrowRequest = {
        sx: this.body.centerX + this.facing * 10,
        sy: this.body.y + 22,
        tx: player.body.centerX + player.body.vx * lead,
        ty: player.body.centerY + player.body.vy * lead * 0.4,
        damage,
      };
      return;
    }
    // melee: hitbox in front
    const w = s.combatRangeW;
    const h = s.combatRangeH + 20;
    const rect: Rect = {
      x: this.facing > 0 ? this.body.centerX : this.body.centerX - w,
      y: this.body.centerY - h / 2,
      w,
      h,
    };
    if (rectsOverlap(rect, player.body.rect)) {
      player.takeDamage(damage, true);
    }
  }

  consumeArrowRequest(): ArrowRequest | null {
    const r = this.arrowRequest;
    this.arrowRequest = null;
    return r;
  }

  takeDamage(amount: number): void {
    if (this.dead) return;
    this.health = clamp(this.health - amount, 0, this.maxHealth);
    this.hurtFlash = 0.1;
    if (this.health <= 0) {
      this.dead = true;
      this.deathPending = true;
      this.attacking = false;
    }
  }

  private currentState(moving: boolean): PoseState {
    if (this.special && this.specialPhase !== 'none') {
      if (this.specialPhase === 'tele') return 'heavy';
      if (this.specialPhase === 'recover') return 'idle';
      return this.special === 'charge' ? 'run' : this.body.grounded ? 'heavy' : 'jump';
    }
    if (this.attacking) return this.preset.attackState;
    if (!this.body.grounded) return this.body.vy < 0 ? 'jump' : 'fall';
    if (moving) return 'walk';
    return 'idle';
  }

  private poseRig(state: PoseState): void {
    if (state === 'walk') this.walkPhase = (this.walkPhase + 0.03) % 1;
    this.rig.pose({
      state,
      phase: this.walkPhase,
      t: this.animTime + this.body.x * 0.01, // desync idle bob between enemies
      attack01:
        this.attackAnimDuration > 0 ? clamp(this.attackTime / this.attackAnimDuration, 0, 1) : 0,
      facing: this.facing,
    });
  }

  private redrawHpBar(): void {
    const ratio = clamp(this.health / this.maxHealth, 0, 1);
    const color = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xe0a72c : 0xd03b2c;
    this.hpBarFill
      .clear()
      .roundRect(-this.barW / 2, this.barY, this.barW * ratio, 4, 1.5)
      .fill({ color });
  }

  private syncView(): void {
    this.view.position.set(Math.round(this.body.centerX), Math.round(this.body.bottom));
  }

  debug(): Record<string, unknown> {
    return { type: this.type, hp: Math.round(this.health), x: Math.round(this.body.x) };
  }
}
