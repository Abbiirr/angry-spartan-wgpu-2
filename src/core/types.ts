import type { App } from './App';
import type { InputManager } from './InputManager';
import type { AudioManager } from './AudioManager';
import type { SceneManager } from './SceneManager';
import type { SaveSystem } from '../systems/SaveSystem';
import type { InvariantCollector } from '../systems/InvariantCollector';

/** Shared singletons passed to every scene. */
export interface GameServices {
  app: App;
  input: InputManager;
  audio: AudioManager;
  scenes: SceneManager;
  save: SaveSystem;
  invariants: InvariantCollector;
}

/** Options carried between scenes (e.g. which level to start). */
export interface StartGameOptions {
  level: number;
  fromCheckpoint?: boolean;
  score?: number;
  health?: number;
  startX?: number;
}
