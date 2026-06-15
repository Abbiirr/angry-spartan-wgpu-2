// Mutable per-session settings (difficulty, unlocked level), not persisted unless noted.

export type Difficulty = 'Normal' | 'Hard';

export const Session = {
  difficulty: 'Normal' as Difficulty,

  enemyDamageMult(): number {
    return this.difficulty === 'Hard' ? 1.6 : 1;
  },
  enemyHealthMult(): number {
    return this.difficulty === 'Hard' ? 1.25 : 1;
  },
};
