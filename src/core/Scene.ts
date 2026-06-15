import { Container } from 'pixi.js';
import type { GameServices } from './types';

/** Base class for all scenes. A scene owns a root Container added to the stage. */
export abstract class Scene {
  readonly view = new Container();

  constructor(protected readonly services: GameServices) {}

  /** Called after the view is added to the stage. May be async (asset loading). */
  enter(): void | Promise<void> {}

  /** Called before the view is removed & destroyed. */
  exit(): void {}

  /** Per-frame update; dt in seconds (already capped). */
  update(_dt: number): void {}

  /** Debug-bridge snapshot for window.__GAME__ (dev only). */
  debugState(): Record<string, unknown> {
    return {};
  }
}
