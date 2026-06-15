import { STORAGE } from '../config/GameConfig';
import { safeStorage } from '../core/util';

export interface Checkpoint {
  level: number;
  x: number;
  health: number;
  score: number;
}

/** localStorage-backed high score + checkpoint persistence (origin-scoped). */
export class SaveSystem {
  getHighScore(): number {
    const raw = safeStorage.get(STORAGE.highScore);
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) ? n : 0;
  }

  setHighScore(score: number): boolean {
    if (score > this.getHighScore()) {
      safeStorage.set(STORAGE.highScore, String(score));
      return true;
    }
    return false;
  }

  saveCheckpoint(cp: Checkpoint): void {
    safeStorage.set(STORAGE.checkpoint, JSON.stringify(cp));
  }

  loadCheckpoint(): Checkpoint | null {
    const raw = safeStorage.get(STORAGE.checkpoint);
    if (!raw) return null;
    try {
      const cp = JSON.parse(raw) as Checkpoint;
      if (typeof cp.level === 'number') return cp;
    } catch {
      /* ignore corrupt data */
    }
    return null;
  }

  hasCheckpoint(): boolean {
    return this.loadCheckpoint() !== null;
  }

  clearCheckpoint(): void {
    safeStorage.remove(STORAGE.checkpoint);
  }
}
