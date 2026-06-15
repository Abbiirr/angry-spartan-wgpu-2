import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { Tex } from '../core/Assets';
import type { PoseInput, PoseState } from './CharacterRig';
import { clamp } from '../core/util';

type AnimKey = PoseState | 'attack';

export interface SpriteCharDef {
  texKey: string;
  fw: number;
  fh: number;
  visualHeight: number;
  baseTint?: number;
  /** fraction of frame height that is empty below the feet (0..1) trimmed by raising the sprite */
  footTrim?: number;
  anims: Partial<Record<AnimKey, number[]>>;
}

/** Frame definitions for the SPL sheets (verified against the C++ source frame ranges). */
export const SPRITE_DEFS: Record<string, SpriteCharDef> = {
  player: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 116,
    anims: {
      idle: [0],
      walk: [1, 2, 3, 4, 5],
      jump: [7, 8, 9, 10],
      heavy: [12, 13],
      light: [15, 16],
      block: [18, 19],
    },
  },
  swordsman: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 110,
    baseTint: 0x8893a6, // steel-blue Persian soldier
    anims: {
      idle: [0],
      walk: [1, 2, 3, 4, 5],
      attack: [15, 16],
    },
  },
  shieldbearer: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 112,
    baseTint: 0xb5793f, // bronze
    anims: {
      idle: [18], // shield raised
      walk: [1, 2, 3, 4, 5],
      block: [18, 19],
      attack: [12, 13], // overhead chop
    },
  },
  shade: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 116,
    baseTint: 0x6a4fb0, // spectral violet
    anims: {
      idle: [0],
      walk: [1, 2, 3, 4, 5],
      jump: [7, 8, 9, 10],
      attack: [15, 16],
    },
  },
  ally: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 116,
    baseTint: 0x9fc2e8, // pale steel-blue — a friendly Spartan
    anims: {
      idle: [0],
      walk: [1, 2, 3, 4, 5],
      attack: [15, 16],
    },
  },
  brasidas: {
    texKey: 'spartan',
    fw: 97,
    fh: 134,
    visualHeight: 124, // a touch larger — a champion
    baseTint: 0x7a1f1f, // blood-crimson, corrupted
    anims: {
      idle: [0],
      walk: [1, 2, 3, 4, 5],
      jump: [7, 8, 9, 10],
      heavy: [12, 13],
      attack: [15, 16],
    },
  },
  archer: {
    texKey: 'archer',
    fw: 97,
    fh: 134,
    visualHeight: 112,
    anims: {
      idle: [0],
      walk: [0, 1, 2],
      attack: [0, 1, 2, 3, 4],
    },
  },
  brute: {
    texKey: 'brute',
    fw: 160,
    fh: 139,
    visualHeight: 128,
    anims: {
      idle: [0],
      walk: [0, 1, 2, 3, 4, 5],
      attack: [0, 1, 2, 3, 4, 5],
    },
  },
  immortal: {
    texKey: 'immortal',
    fw: 190,
    fh: 136,
    visualHeight: 150,
    anims: {
      idle: [0],
      walk: [0, 1, 2, 3],
      attack: [0, 1, 2, 3],
    },
  },
};

/** Renders an SPL sprite sheet as an animated character. Same public surface as CharacterRig. */
export class SpriteCharacter extends Container {
  private sprite: Sprite;
  private frames = new Map<AnimKey, Texture[]>();
  private readonly def: SpriteCharDef;
  private readonly visualScale: number;

  static available(defKey: string): boolean {
    const def = SPRITE_DEFS[defKey];
    return !!def && !!Tex[def.texKey];
  }

  constructor(defKey: string) {
    super();
    const def = SPRITE_DEFS[defKey];
    if (!def) throw new Error(`Unknown sprite def ${defKey}`);
    this.def = def;
    const base = Tex[def.texKey];

    for (const [anim, indices] of Object.entries(def.anims) as [AnimKey, number[]][]) {
      this.frames.set(
        anim,
        indices.map(
          (i) => new Texture({ source: base.source, frame: new Rectangle(i * def.fw, 0, def.fw, def.fh) })
        )
      );
    }

    this.visualScale = def.visualHeight / def.fh;
    this.sprite = new Sprite(this.first('idle'));
    this.sprite.anchor.set(0.5, 1);
    if (def.baseTint !== undefined) this.sprite.tint = def.baseTint;
    this.addChild(this.sprite);
  }

  private first(anim: AnimKey): Texture {
    return (this.frames.get(anim) ?? this.frames.get('idle'))![0];
  }

  private resolve(state: PoseState): AnimKey {
    const a = this.def.anims;
    switch (state) {
      case 'run':
        return a.walk ? 'walk' : 'idle';
      case 'fall':
        return a.jump ? 'jump' : 'idle';
      case 'light':
        return a.light ? 'light' : a.attack ? 'attack' : 'idle';
      case 'heavy':
        return a.heavy ? 'heavy' : a.attack ? 'attack' : 'idle';
      case 'block':
        return a.block ? 'block' : 'idle';
      case 'hurt':
      case 'dead':
        return 'idle';
      default:
        return a[state] ? (state as AnimKey) : 'idle';
    }
  }

  pose(p: PoseInput): void {
    this.sprite.scale.set(this.visualScale * p.facing, this.visualScale);

    const animKey = this.resolve(p.state);
    const list = this.frames.get(animKey) ?? this.frames.get('idle')!;
    let idx = 0;
    const n = list.length;
    if (n > 1) {
      if (p.state === 'light' || p.state === 'heavy') {
        idx = clamp(Math.floor(p.attack01 * n), 0, n - 1);
      } else if (p.state === 'walk' || p.state === 'run') {
        idx = Math.floor(p.phase * n) % n;
      } else if (p.state === 'jump' || p.state === 'fall') {
        idx = Math.floor(p.t * 8) % n;
      } else if (animKey === 'attack') {
        // enemy generic attack synced to attack progress
        idx = clamp(Math.floor(p.attack01 * n), 0, n - 1);
      } else {
        idx = Math.floor(p.t * 4) % n;
      }
    }
    this.sprite.texture = list[idx];
  }
}
