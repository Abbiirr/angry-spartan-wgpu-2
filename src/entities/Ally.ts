import { Container, Text } from 'pixi.js';
import { Body } from '../physics/Body';
import { rectsOverlap, type Rect } from '../physics/AABB';
import { SpriteCharacter } from './SpriteCharacter';
import { CharacterRig, type PoseInput } from './CharacterRig';
import { bodyStyle, COLORS } from '../ui/theme';
import { clamp, sign } from '../core/util';
import type { Player } from './Player';
import type { Enemy } from './enemies/Enemy';

type AnimatedChar = Container & { pose(p: PoseInput): void };

/** A friendly Spartan who fights beside the player — until the betrayal. */
export class Ally {
  readonly body: Body;
  readonly view = new Container();
  private rig: AnimatedChar;
  facing: 1 | -1 = 1;

  private animTime = 0;
  private walkPhase = 0;
  private attacking = false;
  private attackTime = 0;
  private cooldown = 0;
  private damageApplied = false;
  private readonly atkDur = 0.5;
  private readonly windup = 0.24;
  private readonly reach = 92;
  private readonly damage = 16;
  private readonly speed = 200;

  constructor(
    x: number,
    groundY: number,
    readonly name = 'Brasidas'
  ) {
    this.body = new Body(x, groundY - 84, 44, 84);
    this.rig = SpriteCharacter.available('ally')
      ? new SpriteCharacter('ally')
      : new CharacterRig({
          visualHeight: 98,
          skin: 0xd9a066,
          body: 0x9fc2e8,
          trim: COLORS.steel,
          weapon: 'sword',
          shield: true,
        });
    this.view.addChild(this.rig);

    const tag = new Text({ text: name, style: bodyStyle(13, 0xbfe0ff) });
    tag.anchor.set(0.5, 1);
    // Sit just above the head (collision body is 84 tall), not high in open sky.
    tag.position.set(0, -98);
    this.view.addChild(tag);
  }

  update(dt: number, player: Player, enemies: Enemy[], solids: Rect[]): void {
    this.animTime += dt;
    if (this.cooldown > 0) this.cooldown -= dt;

    // Nearest living hostile enemy.
    let target: Enemy | null = null;
    let best = Infinity;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.abs(e.body.centerX - this.body.centerX);
      if (d < best) {
        best = d;
        target = e;
      }
    }

    let moving = false;
    if (this.attacking) {
      this.body.vx = 0;
    } else if (target && best <= this.reach && this.cooldown <= 0) {
      this.facing = (sign(target.body.centerX - this.body.centerX) || this.facing) as 1 | -1;
      this.startAttack();
      this.body.vx = 0;
    } else if (target && best < 320) {
      this.facing = (sign(target.body.centerX - this.body.centerX) || this.facing) as 1 | -1;
      this.body.vx = this.facing * this.speed;
      moving = true;
    } else {
      // follow the player, hanging slightly behind
      const followX = player.body.centerX - player.facing * 70;
      const dx = followX - this.body.centerX;
      if (Math.abs(dx) > 24) {
        this.facing = (sign(dx) || this.facing) as 1 | -1;
        this.body.vx = this.facing * this.speed;
        moving = true;
      } else {
        this.body.vx = 0;
      }
    }

    if (this.attacking) {
      this.attackTime += dt;
      if (!this.damageApplied && this.attackTime >= this.windup) {
        this.damageApplied = true;
        const w = this.reach;
        const rect: Rect = {
          x: this.facing > 0 ? this.body.centerX : this.body.centerX - w,
          y: this.body.centerY - 45,
          w,
          h: 90,
        };
        for (const e of enemies) {
          if (!e.dead && rectsOverlap(rect, e.body.rect)) {
            // Invariant: the rect check is the source of truth, but log if
            // the enemy is outside the ally's nominal reach (catches a future
            // refactor that might widen the rect without updating reach).
            const dx = Math.abs(e.body.centerX - this.body.centerX);
            if (dx > this.reach * 1.2) {
              const inv = (window as unknown as {
                __GAME__?: { services?: { invariants?: { record: (r: string, d: string) => void } } };
              }).__GAME__?.services?.invariants;
              inv?.record(
                'ALLY-HIT-RANGE',
                `Ally hit ${e.type} at dx=${dx | 0} (reach=${this.reach})`
              );
            }
            e.takeDamage(this.damage);
          }
        }
      }
      if (this.attackTime >= this.atkDur) {
        this.attacking = false;
        this.cooldown = 0.55;
      }
    }

    this.body.integrate(dt, solids);
    this.view.position.set(Math.round(this.body.centerX), Math.round(this.body.bottom));
    this.pose(moving);
    this.checkInvariants();
  }

  /**
   * Runtime invariant: the ally sprite's visible bottom should be on the
   * ground line (we tolerate a 6-px overlap so the feet "tuck into" the
   * grass top). Records a violation if the sprite is floating or sunk.
   *
   * We reach the InvariantCollector through the `window.__GAME__` debug
   * bridge (set up in main.ts) so we don't have to thread `services`
   * into every entity constructor. This runs only in dev.
   */
  private checkInvariants(): void {
    const w = window as unknown as {
      __GAME__?: { services?: { invariants?: { record: (r: string, d: string) => void } } };
    };
    const invCol = w.__GAME__?.services?.invariants;
    if (!invCol) return;
    // The rig is a child of view at (0,0) but its internal pivot is the
    // character rig's *visual* center. Approximate the rig's bottom
    // as view.y + body height (84, matching the constructor).
    const rigBottom = this.view.y + 84;
    const groundY = this.body.bottom;
    const delta = rigBottom - groundY;
    if (Math.abs(delta) > 6) {
      invCol.record(
        'ALLY-GROUND-ANCHOR',
        `${this.name} viewY=${this.view.y | 0} rigBottom=${rigBottom | 0} groundY=${groundY | 0} delta=${delta | 0}`
      );
    }
  }

  private startAttack(): void {
    this.attacking = true;
    this.attackTime = 0;
    this.damageApplied = false;
  }

  private pose(moving: boolean): void {
    const state = this.attacking ? 'light' : moving ? 'walk' : 'idle';
    if (state === 'walk') this.walkPhase = (this.walkPhase + 0.03) % 1;
    this.rig.pose({
      state,
      phase: this.walkPhase,
      t: this.animTime,
      attack01: clamp(this.attackTime / this.atkDur, 0, 1),
      facing: this.facing,
    });
  }
}
