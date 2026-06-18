import { Container, Graphics } from 'pixi.js';
import { Body } from '../physics/Body';
import type { Rect } from '../physics/AABB';
import { CharacterRig, type PoseState, type PoseInput } from './CharacterRig';
import { SpriteCharacter } from './SpriteCharacter';

type AnimatedChar = Container & { pose(p: PoseInput): void };
import { PLAYER, COMBAT } from '../config/GameConfig';
import { COLORS } from '../ui/theme';
import { clamp } from '../core/util';
import type { InputManager } from '../core/InputManager';

export interface AttackLanding {
  type: 'light' | 'heavy';
  rect: Rect;
  damage: number;
}

type AttackType = 'none' | 'light' | 'heavy';

export class Player {
  readonly body: Body;
  readonly view = new Container();
  private rig: AnimatedChar;
  private chevron!: Graphics;

  health: number = PLAYER.maxHealth;
  readonly maxHealth: number = PLAYER.maxHealth;
  stamina: number = PLAYER.maxStamina;
  rage = 0;
  facing: 1 | -1 = 1;
  dead = false;

  rageActive = false;
  blocking = false;
  charging = false;

  private attackType: AttackType = 'none';
  private attackTime = 0;
  private attackDuration = 0;
  private damageTime = 0;
  private damageApplied = true;
  private cooldown = 0;
  private pendingLanding: AttackLanding | null = null;

  private invuln = 0;
  private hurtFlash = 0;
  private animTime = 0;
  private walkPhase = 0;
  private speedMult = 1;
  private deathTimer = 0;

  constructor(x: number, groundY: number) {
    this.body = new Body(x, groundY - PLAYER.height, PLAYER.width, PLAYER.height);
    this.rig = SpriteCharacter.available('player')
      ? new SpriteCharacter('player')
      : new CharacterRig({
          visualHeight: PLAYER.height * 1.16,
          skin: 0xd9a066,
          body: COLORS.red,
          trim: COLORS.gold,
          weapon: 'spear',
          shield: true,
          cape: 0x8c1c24,
          crest: COLORS.gold,
        });

    // Persistent friend/foe tell so the player stays readable in a busy melee:
    // a soft gold glow under the feet (behind the rig)…
    const glow = new Graphics().ellipse(0, -3, 24, 8).fill({ color: COLORS.goldBright, alpha: 0.3 });
    this.view.addChild(glow);
    this.view.addChild(this.rig);

    // …and a gold chevron hovering above the head.
    this.chevron = new Graphics()
      .moveTo(-8, -7)
      .lineTo(0, 3)
      .lineTo(8, -7)
      .stroke({ color: 0x1a1206, width: 5, cap: 'round', join: 'round' })
      .moveTo(-8, -7)
      .lineTo(0, 3)
      .lineTo(8, -7)
      .stroke({ color: COLORS.goldBright, width: 3, cap: 'round', join: 'round' });
    this.chevron.position.set(0, -PLAYER.height - 18);
    this.view.addChild(this.chevron);
  }

  get attacking(): boolean {
    return this.attackType !== 'none';
  }

  update(dt: number, input: InputManager, solids: Rect[]): void {
    this.animTime += dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hurtFlash > 0) this.hurtFlash -= dt;
    if (this.cooldown > 0) this.cooldown -= dt;

    if (this.dead) {
      this.deathTimer += dt;
      this.body.vx = 0;
      this.body.integrate(dt, solids);
      this.rig.rotation = clamp(this.deathTimer * 2.2, 0, Math.PI / 2) * this.facing * -1;
      this.chevron.visible = false;
      this.syncView();
      this.poseRig('dead');
      return;
    }

    // ---- Inputs ----
    const wantLeft = input.isDown('left');
    const wantRight = input.isDown('right');
    this.blocking = input.isDown('block') && this.body.grounded;
    const wantCharge = input.isDown('charge');

    // Start attacks (edge-triggered, respect cooldown & not blocking).
    if (this.cooldown <= 0 && !this.blocking && !this.attacking) {
      if (input.justPressed('light')) this.startAttack('light');
      else if (input.justPressed('heavy')) this.startAttack('heavy');
    }

    // Rage toggle.
    if (input.justPressed('rage') && !this.rageActive && this.rage >= PLAYER.maxRage) {
      this.rageActive = true;
    }

    // ---- Horizontal movement ----
    const rooted = this.attackType === 'heavy' || this.blocking;
    let dir = 0;
    if (!rooted) {
      if (wantLeft && !wantRight) dir = -1;
      else if (wantRight && !wantLeft) dir = 1;
    }
    if (dir !== 0 && !this.attacking) this.facing = dir as 1 | -1;

    // Charging ramps speed while moving; drains stamina.
    this.charging = false;
    if (wantCharge && dir !== 0 && this.stamina > 0 && !rooted) {
      this.charging = true;
      this.speedMult = clamp(this.speedMult + dt * 4, 1, PLAYER.chargeMaxSpeed / PLAYER.moveSpeed);
      this.stamina = clamp(this.stamina - PLAYER.chargeStaminaCost * dt, 0, PLAYER.maxStamina);
    } else {
      this.speedMult = clamp(this.speedMult - dt * 6, 1, PLAYER.chargeMaxSpeed / PLAYER.moveSpeed);
    }

    let speed = PLAYER.moveSpeed * this.speedMult;
    if (this.attackType === 'light') speed *= 0.4;
    this.body.vx = dir * speed;

    // Jump.
    if (input.justPressed('jump') && this.body.grounded && !rooted) {
      this.body.vy = -PLAYER.jumpVelocity;
    }

    // ---- Advance attack timeline ----
    if (this.attacking) {
      this.attackTime += dt;
      if (!this.damageApplied && this.attackTime >= this.damageTime) {
        this.damageApplied = true;
        this.pendingLanding = {
          type: this.attackType as 'light' | 'heavy',
          rect: this.getAttackRect(this.attackType as 'light' | 'heavy'),
          damage: this.attackDamage(this.attackType as 'light' | 'heavy'),
        };
      }
      if (this.attackTime >= this.attackDuration) {
        this.cooldown =
          this.attackType === 'light' ? COMBAT.light.cooldown : COMBAT.heavy.cooldown;
        this.attackType = 'none';
      }
    }

    // ---- Physics ----
    this.body.integrate(dt, solids);

    // ---- Resource regen ----
    const calm = this.body.grounded && !this.attacking && !this.blocking && !this.charging;
    if (calm && this.invuln <= 0) {
      this.health = clamp(this.health + PLAYER.healthRegen * dt, 0, this.maxHealth);
    }
    if (!this.charging) {
      this.stamina = clamp(this.stamina + PLAYER.staminaRegen * dt, 0, PLAYER.maxStamina);
    }
    if (this.rageActive) {
      this.rage = clamp(this.rage - PLAYER.rageDrain * dt, 0, PLAYER.maxRage);
      if (this.rage <= 0) this.rageActive = false;
    }

    // ---- Visuals ----
    this.syncView();
    this.poseRig(this.currentState(dir !== 0));
    this.applyTint();
    this.chevron.position.y = -PLAYER.height - 18 + Math.sin(this.animTime * 3) * 2;
  }

  private currentState(moving: boolean): PoseState {
    if (this.attackType === 'heavy') return 'heavy';
    if (this.attackType === 'light') return 'light';
    if (this.blocking) return 'block';
    if (!this.body.grounded) return this.body.vy < 0 ? 'jump' : 'fall';
    if (moving) return this.charging || this.speedMult > 1.4 ? 'run' : 'walk';
    return 'idle';
  }

  private poseRig(state: PoseState): void {
    if (state === 'walk' || state === 'run') {
      this.walkPhase = (this.walkPhase + (state === 'run' ? 0.04 : 0.028)) % 1;
    }
    this.rig.pose({
      state,
      phase: this.walkPhase,
      t: this.animTime,
      attack01: this.attackDuration > 0 ? clamp(this.attackTime / this.attackDuration, 0, 1) : 0,
      facing: this.facing,
    });
  }

  private applyTint(): void {
    if (this.rageActive) this.rig.tint = 0xff5a5a;
    else if (this.hurtFlash > 0) this.rig.tint = 0xffb0b0;
    else this.rig.tint = 0xffffff;
  }

  private syncView(): void {
    this.view.position.set(Math.round(this.body.centerX), Math.round(this.body.bottom));
    this.checkInvariants();
  }

  /**
   * Runtime invariant: the player sprite's visible bottom should be on the
   * ground line. Records a violation if the sprite is floating or sunk.
   * Reaches the InvariantCollector through the `window.__GAME__` debug bridge.
   */
  private checkInvariants(): void {
    const w = window as unknown as {
      __GAME__?: { services?: { invariants?: { record: (r: string, d: string) => void } } };
    };
    const invCol = w.__GAME__?.services?.invariants;
    if (!invCol) return;
    // Use the body height as the rig bottom reference; this is the
    // authoritative collision height the player was constructed with.
    const rigBottom = this.view.y + this.body.h;
    const groundY = this.body.bottom;
    const delta = rigBottom - groundY;
    if (Math.abs(delta) > 6) {
      invCol.record(
        'PLAYER-GROUND-ANCHOR',
        `viewY=${this.view.y | 0} rigBottom=${rigBottom | 0} groundY=${groundY | 0} delta=${delta | 0}`
      );
    }
  }

  private startAttack(type: 'light' | 'heavy'): void {
    this.attackType = type;
    this.attackTime = 0;
    this.damageApplied = false;
    if (type === 'light') {
      this.attackDuration = 0.32;
      this.damageTime = 0.12;
    } else {
      this.attackDuration = 0.85;
      this.damageTime = COMBAT.heavy.windup;
    }
  }

  private attackDamage(type: 'light' | 'heavy'): number {
    const base = type === 'light' ? COMBAT.light.damage : COMBAT.heavy.damage;
    return base * (this.rageActive ? PLAYER.rageDamageMultiplier : 1);
  }

  getAttackRect(type: 'light' | 'heavy'): Rect {
    const w = type === 'light' ? COMBAT.light.rangeW : COMBAT.heavy.rangeW;
    const h = type === 'light' ? COMBAT.light.rangeH : COMBAT.heavy.rangeH;
    const x = this.facing > 0 ? this.body.x + this.body.w : this.body.x - w;
    const y = this.body.centerY - h / 2;
    return { x, y, w, h };
  }

  /** Returns the active attack once (the frame damage lands), else null. */
  consumeAttackLanding(): AttackLanding | null {
    const l = this.pendingLanding;
    this.pendingLanding = null;
    return l;
  }

  takeDamage(amount: number, isMelee: boolean): boolean {
    if (this.dead || this.invuln > 0) return false;
    if (this.blocking && isMelee) {
      this.invuln = 0.12;
      return false; // blocked
    }
    const dmg = amount * (this.rageActive ? PLAYER.rageDefenseMultiplier : 1);
    this.health = clamp(this.health - dmg, 0, this.maxHealth);
    this.rage = clamp(this.rage + amount / PLAYER.rageGainDivisor, 0, PLAYER.maxRage);
    this.invuln = COMBAT.invulnerabilityTime;
    this.hurtFlash = 0.18;
    if (this.health <= 0) this.dead = true;
    return true;
  }

  heal(amount: number): void {
    this.health = clamp(this.health + amount, 0, this.maxHealth);
  }

  debug(): Record<string, unknown> {
    return {
      health: Math.round(this.health),
      stamina: Math.round(this.stamina),
      rage: Math.round(this.rage),
      x: Math.round(this.body.x),
      y: Math.round(this.body.y),
      facing: this.facing,
      grounded: this.body.grounded,
      rageActive: this.rageActive,
    };
  }
}
