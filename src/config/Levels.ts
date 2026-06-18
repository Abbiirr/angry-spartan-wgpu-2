import type { Rect } from '../physics/AABB';
import type { EnemyType } from './EnemyData';
import { VIEW } from './GameConfig';

export type BackgroundKey = 'morning' | 'dusk';

export interface EnemySpawn {
  type: EnemyType;
  x: number;
  /** optional top-Y; if omitted the enemy stands on the ground */
  y?: number;
}

export type LevelMode = 'combat' | 'race';

export interface LevelData {
  id: number;
  name: string;
  background: BackgroundKey;
  width: number; // total scrollable width
  groundY: number; // top of the ground band
  platforms: Rect[]; // elevated solids (ground is added automatically)
  spawns: EnemySpawn[];
  checkpointX: number; // crossing this saves a checkpoint
  playerStartX: number;
  ally?: { x: number; name?: string }; // a friendly Spartan who fights beside you
  betrayalX?: number; // crossing this triggers the ally's betrayal
  mode?: LevelMode; // 'race' = outrun a chasing hazard to the end
  hazardSpeed?: number; // race: px/s the death-wall advances
  hazardName?: string; // race: what is chasing you
}

const GROUND_Y = 452;
const GROUND_H = VIEW.height - GROUND_Y + 4;
const WALL_T = 60;

/** Ground + left/right boundary walls common to every level. */
export function levelSolids(level: LevelData): Rect[] {
  const ground: Rect = { x: 0, y: level.groundY, w: level.width, h: GROUND_H };
  const leftWall: Rect = { x: -WALL_T, y: -200, w: WALL_T, h: VIEW.height + 400 };
  const rightWall: Rect = { x: level.width, y: -200, w: WALL_T, h: VIEW.height + 400 };
  return [ground, leftWall, rightWall, ...level.platforms];
}

export const LEVELS: LevelData[] = [
  {
    id: 1,
    name: 'The Hot Gates',
    background: 'morning',
    width: 3200,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1500,
    platforms: [
      { x: 520, y: 360, w: 180, h: 24 },
      { x: 760, y: 300, w: 160, h: 24 },
      { x: 1180, y: 350, w: 200, h: 24 },
      { x: 1700, y: 330, w: 180, h: 24 },
      { x: 2050, y: 300, w: 160, h: 24 },
      { x: 2480, y: 360, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'swordsman', x: 620 },
      { type: 'swordsman', x: 900 },
      { type: 'archer', x: 1300 },
      { type: 'wolf', x: 1560 },
      { type: 'wolf', x: 1620 },
      { type: 'swordsman', x: 1850 },
      { type: 'shieldbearer', x: 2100 },
      { type: 'brute', x: 2350 },
      { type: 'swordsman', x: 2600 },
      { type: 'archer', x: 2950 },
    ],
  },
  {
    id: 2,
    name: 'Dusk March',
    background: 'dusk',
    width: 3800,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1900,
    ally: { x: 200, name: 'Brasidas' },
    betrayalX: 1750,
    platforms: [
      { x: 460, y: 350, w: 170, h: 24 },
      { x: 720, y: 300, w: 150, h: 24 },
      { x: 980, y: 250, w: 150, h: 24 },
      { x: 1400, y: 330, w: 200, h: 24 },
      { x: 1820, y: 300, w: 160, h: 24 },
      { x: 2200, y: 350, w: 180, h: 24 },
      { x: 2700, y: 300, w: 160, h: 24 },
      { x: 3100, y: 340, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'swordsman', x: 520 },
      { type: 'shieldbearer', x: 780 },
      { type: 'archer', x: 1050 },
      { type: 'wolf', x: 1300 },
      { type: 'wolf', x: 1360 },
      { type: 'wolf', x: 1420 },
      { type: 'brute', x: 1700 },
      { type: 'archer', x: 1980 },
      { type: 'shieldbearer', x: 2300 },
      { type: 'swordsman', x: 2550 },
      { type: 'brute', x: 2850 },
      { type: 'archer', x: 3150 },
      { type: 'shieldbearer', x: 3450 },
    ],
  },
  {
    id: 3,
    name: 'Field of Immortals',
    background: 'morning',
    width: 4400,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 2200,
    platforms: [
      { x: 500, y: 340, w: 180, h: 24 },
      { x: 820, y: 290, w: 160, h: 24 },
      { x: 1200, y: 330, w: 180, h: 24 },
      { x: 1600, y: 280, w: 160, h: 24 },
      { x: 2000, y: 340, w: 200, h: 24 },
      { x: 2500, y: 300, w: 180, h: 24 },
      { x: 2950, y: 340, w: 180, h: 24 },
      { x: 3450, y: 300, w: 200, h: 24 },
      { x: 3900, y: 350, w: 220, h: 24 },
    ],
    spawns: [
      { type: 'shieldbearer', x: 560 },
      { type: 'archer', x: 950 },
      { type: 'wolf', x: 1200 },
      { type: 'wolf', x: 1260 },
      { type: 'brute', x: 1500 },
      { type: 'archer', x: 1850 },
      { type: 'shieldbearer', x: 2150 },
      { type: 'swordsman', x: 2400 },
      { type: 'immortal', x: 2750 },
      { type: 'shade', x: 3000 },
      { type: 'archer', x: 3200 },
      { type: 'wolf', x: 3450 },
      { type: 'wolf', x: 3510 },
      { type: 'shade', x: 3680 },
      { type: 'brute', x: 3750 },
      { type: 'minotaur', x: 4180 },
    ],
  },
  {
    id: 4,
    name: 'The Wrath Behind',
    background: 'dusk',
    width: 4600,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 99999, // no mid-race checkpoint
    mode: 'race',
    hazardSpeed: 178,
    hazardName: 'the Mountain’s Fall',
    // Obstacles to hurdle (low solid blocks on the ground) + a few ledges.
    platforms: [
      { x: 700, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 1080, y: GROUND_Y - 70, w: 36, h: 70 },
      { x: 1130, y: 320, w: 150, h: 20 },
      { x: 1500, y: GROUND_Y - 56, w: 36, h: 56 },
      { x: 1850, y: GROUND_Y - 72, w: 40, h: 72 },
      { x: 2250, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 2300, y: 330, w: 160, h: 20 },
      { x: 2700, y: GROUND_Y - 66, w: 40, h: 66 },
      { x: 3120, y: GROUND_Y - 58, w: 36, h: 58 },
      { x: 3520, y: GROUND_Y - 74, w: 42, h: 74 },
      { x: 3900, y: GROUND_Y - 60, w: 38, h: 60 },
      { x: 4200, y: GROUND_Y - 56, w: 36, h: 56 },
    ],
    spawns: [
      { type: 'wolf', x: 1300 },
      { type: 'wolf', x: 2400 },
      { type: 'wolf', x: 3400 },
    ],
  },
  {
    id: 5,
    name: 'The Gates of Olympus',
    background: 'morning',
    width: 4400,
    groundY: GROUND_Y,
    playerStartX: 80,
    checkpointX: 1880, // moved from 2100: 2100 sits inside the Cyclops arena and traps the player inside boss damage on respawn (see script §Checkpoint Warning)
    platforms: [
      { x: 520, y: 340, w: 180, h: 24 },
      { x: 900, y: 300, w: 160, h: 24 },
      { x: 1300, y: 340, w: 180, h: 24 },
      { x: 1800, y: 300, w: 180, h: 24 },
      { x: 2400, y: 330, w: 200, h: 24 },
      { x: 3000, y: 300, w: 180, h: 24 },
      { x: 3600, y: 340, w: 200, h: 24 },
    ],
    spawns: [
      { type: 'shieldbearer', x: 560 },
      { type: 'archer', x: 900 },
      { type: 'shade', x: 1200 },
      { type: 'immortal', x: 1550 },
      { type: 'cyclops', x: 2050 },
      { type: 'archer', x: 2600 },
      { type: 'shade', x: 2850 },
      { type: 'immortal', x: 3200 },
      { type: 'ares', x: 4050 },
    ],
  },
];

export const TOTAL_LEVELS = LEVELS.length;

export function getLevel(id: number): LevelData {
  const lvl = LEVELS.find((l) => l.id === id);
  if (!lvl) throw new Error(`Unknown level ${id}`);
  return lvl;
}
