// Data-driven enemy stats (FEATURES §3). Constants are reference starting points, tuned for the web.

export type EnemyType =
  | 'swordsman'
  | 'archer'
  | 'brute'
  | 'immortal'
  | 'wolf'
  | 'shieldbearer'
  | 'shade'
  | 'brasidas'
  | 'minotaur'
  | 'cyclops'
  | 'ares';

export interface EnemyStats {
  type: EnemyType;
  name: string;
  health: number;
  damage: number;
  score: number;
  activationRange: number; // freeze until player within this distance
  combatRangeW: number; // attack hitbox width
  combatRangeH: number;
  canMove: boolean;
  speed: number; // px/s
  width: number; // body AABB
  height: number;
  attackCooldown: number; // seconds between attacks
  attackWindup: number; // seconds before damage lands
  bodyColor: number;
  trimColor: number;
  canJump?: boolean; // can hop onto platforms / over walls to chase
  jumpStrength?: number; // px/s upward
  blocksLight?: boolean; // shield negates the player's light attacks from the front
  mimic?: boolean; // doppelganger: copies the player's jumps and strikes
  boss?: boolean; // shows a boss health bar; finale encounter
  special?: 'charge' | 'pound'; // boss signature move
}

export const ENEMY_STATS: Record<EnemyType, EnemyStats> = {
  swordsman: {
    type: 'swordsman',
    name: 'Swordsman',
    health: 100,
    damage: 3,
    score: 5,
    activationRange: 250,
    combatRangeW: 70,
    combatRangeH: 70,
    canMove: true,
    speed: 115,
    width: 40,
    height: 80,
    attackCooldown: 1.0,
    attackWindup: 0.28,
    bodyColor: 0x6b7280,
    trimColor: 0x9aa3ad,
  },
  archer: {
    type: 'archer',
    name: 'Archer',
    health: 100,
    damage: 4,
    score: 10,
    activationRange: 520,
    combatRangeW: 520,
    combatRangeH: 320,
    canMove: false,
    speed: 0,
    width: 40,
    height: 82,
    attackCooldown: 1.9,
    attackWindup: 0.45,
    bodyColor: 0x5b7d3a,
    trimColor: 0x86b34a,
  },
  brute: {
    type: 'brute',
    name: 'Brute',
    health: 130,
    damage: 7,
    score: 20,
    activationRange: 230,
    combatRangeW: 90,
    combatRangeH: 100,
    canMove: true,
    speed: 78,
    width: 58,
    height: 92,
    attackCooldown: 1.5,
    attackWindup: 0.4,
    bodyColor: 0x6e3b2a,
    trimColor: 0xa6552f,
  },
  immortal: {
    type: 'immortal',
    name: 'Immortal',
    health: 500,
    damage: 50,
    score: 50,
    activationRange: 340,
    combatRangeW: 120,
    combatRangeH: 60,
    canMove: true,
    speed: 95,
    width: 64,
    height: 104,
    attackCooldown: 1.7,
    attackWindup: 0.5,
    bodyColor: 0x2a2440,
    trimColor: 0xc9a227,
    canJump: true,
    jumpStrength: 520,
  },
  wolf: {
    type: 'wolf',
    name: 'Taygetos Wolf',
    health: 55,
    damage: 8,
    score: 12,
    activationRange: 460,
    combatRangeW: 76,
    combatRangeH: 70,
    canMove: true,
    speed: 235, // faster than the player — must be fought, not outrun
    width: 56,
    height: 38,
    attackCooldown: 0.9,
    attackWindup: 0.22,
    bodyColor: 0x6f6f78,
    trimColor: 0x3a3a42,
    canJump: true,
    jumpStrength: 540,
  },
  shieldbearer: {
    type: 'shieldbearer',
    name: 'Shieldbearer',
    health: 120,
    damage: 6,
    score: 14,
    activationRange: 280,
    combatRangeW: 78,
    combatRangeH: 80,
    canMove: true,
    speed: 92,
    width: 44,
    height: 84,
    attackCooldown: 1.3,
    attackWindup: 0.42,
    bodyColor: 0x8a5a2a,
    trimColor: 0xd0b070,
    canJump: true,
    jumpStrength: 500,
    blocksLight: true,
  },
  brasidas: {
    type: 'brasidas',
    name: 'Brasidas, the Betrayer',
    health: 300,
    damage: 12,
    score: 90,
    activationRange: 900,
    combatRangeW: 100,
    combatRangeH: 90,
    canMove: true,
    speed: 175,
    width: 46,
    height: 88,
    attackCooldown: 0.85,
    attackWindup: 0.3,
    bodyColor: 0x7a1f1f,
    trimColor: 0xc9a227,
    canJump: true,
    jumpStrength: 540,
  },
  minotaur: {
    type: 'minotaur',
    name: 'The Minotaur',
    health: 600,
    damage: 18,
    score: 150,
    activationRange: 760,
    combatRangeW: 120,
    combatRangeH: 110,
    canMove: true,
    speed: 105,
    width: 72,
    height: 150,
    attackCooldown: 1.6,
    attackWindup: 0.42,
    bodyColor: 0x5a3a26,
    trimColor: 0x8a5a30,
    canJump: true,
    jumpStrength: 540,
    boss: true,
    special: 'charge',
  },
  cyclops: {
    type: 'cyclops',
    name: 'The Cyclops',
    health: 820,
    damage: 22,
    score: 200,
    activationRange: 760,
    combatRangeW: 140,
    combatRangeH: 120,
    canMove: true,
    speed: 66,
    width: 92,
    height: 196,
    attackCooldown: 2.0,
    attackWindup: 0.55,
    bodyColor: 0x6b6552,
    trimColor: 0x8a8270,
    boss: true,
    special: 'pound',
  },
  ares: {
    type: 'ares',
    name: 'Ares, God of War',
    health: 1200,
    damage: 26,
    score: 400,
    activationRange: 900,
    combatRangeW: 120,
    combatRangeH: 110,
    canMove: true,
    speed: 150,
    width: 60,
    height: 168,
    attackCooldown: 1.2,
    attackWindup: 0.35,
    bodyColor: 0x4a0d0d,
    trimColor: 0xc9a227,
    canJump: true,
    jumpStrength: 560,
    boss: true,
    special: 'charge',
  },
  shade: {
    type: 'shade',
    name: 'Shade of the Slain',
    health: 90,
    damage: 8,
    score: 22,
    activationRange: 720, // always hunts
    combatRangeW: 96,
    combatRangeH: 90,
    canMove: true,
    speed: 205, // matches the player
    width: 46,
    height: 84,
    attackCooldown: 0.7,
    attackWindup: 0.18,
    bodyColor: 0x3a2c5a,
    trimColor: 0x9a7bd0,
    canJump: true,
    jumpStrength: 542,
    mimic: true,
  },
};
