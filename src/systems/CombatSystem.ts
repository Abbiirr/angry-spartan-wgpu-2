import { rectsOverlap } from '../physics/AABB';
import type { AttackLanding } from '../entities/Player';
import type { Enemy } from '../entities/enemies/Enemy';
import type { AudioManager } from '../core/AudioManager';

export interface HitResult {
  enemy: Enemy;
  x: number;
  y: number;
}

export interface CombatResult {
  hits: HitResult[];
  blocked: HitResult[]; // shield clangs (no damage)
}

/** Resolves a player attack against the enemy list (light = closest, heavy = all in range). */
export class CombatSystem {
  constructor(private audio: AudioManager) {}

  resolve(landing: AttackLanding, enemies: Enemy[], playerCenterX: number): CombatResult {
    const inRange = enemies.filter((e) => !e.dead && rectsOverlap(landing.rect, e.body.rect));
    if (inRange.length === 0) {
      this.audio.sfx('light');
      return { hits: [], blocked: [] };
    }

    let targets: Enemy[];
    if (landing.type === 'light') {
      // closest enemy only
      targets = [
        inRange.reduce((a, b) =>
          Math.abs(a.body.centerX - playerCenterX) <= Math.abs(b.body.centerX - playerCenterX)
            ? a
            : b
        ),
      ];
    } else {
      targets = inRange;
    }

    const hits: HitResult[] = [];
    const blocked: HitResult[] = [];
    for (const e of targets) {
      // Shieldbearers block light attacks from the front; heavy attacks break through.
      const facingAttacker = Math.sign(playerCenterX - e.body.centerX) === e.facing;
      if (landing.type === 'light' && e.blocksLight && facingAttacker) {
        blocked.push({ enemy: e, x: e.body.centerX, y: e.body.centerY });
        continue;
      }
      // Invariant: an attack can only land on enemies within the swing's rect.
      // Catch any leak where the rect is bypassed (e.g. via a global event).
      const dx = Math.abs(e.body.centerX - playerCenterX);
      const reach = landing.type === 'light' ? 100 : 200;
      if (dx > reach * 1.2) {
        const inv = (window as unknown as {
          __GAME__?: { services?: { invariants?: { record: (r: string, d: string) => void } } };
        }).__GAME__?.services?.invariants;
        inv?.record(
          'HIT-RANGE',
          `${landing.type} hit ${e.type} at dx=${dx | 0} (reach=${reach})`
        );
      }
      e.takeDamage(landing.damage);
      hits.push({ enemy: e, x: e.body.centerX, y: e.body.centerY });
    }
    if (blocked.length) this.audio.sfx('block');
    if (hits.length) this.audio.sfx(landing.type === 'heavy' ? 'stab' : 'light');
    else if (!blocked.length) this.audio.sfx('light');
    return { hits, blocked };
  }
}
