import type { App } from './App';
import type { Scene } from './Scene';
import type { GameServices } from './types';

export type SceneFactory = (services: GameServices) => Scene;

/** Owns the active scene; swaps root Containers on change. */
export class SceneManager {
  private current?: Scene;
  private services!: GameServices;
  private transitioning = false;
  private pending?: SceneFactory;

  constructor(private readonly app: App) {}

  bind(services: GameServices): void {
    this.services = services;
  }

  get active(): Scene | undefined {
    return this.current;
  }

  /**
   * Swap the active scene. If called while a transition is in flight (e.g. a scene's
   * enter() immediately requests another change), the latest request is queued and
   * processed once the current transition completes — never silently dropped.
   */
  async change(factory: SceneFactory): Promise<void> {
    this.pending = factory;
    if (this.transitioning) return;
    this.transitioning = true;

    while (this.pending) {
      const f = this.pending;
      this.pending = undefined;

      if (this.current) {
        this.current.exit();
        this.app.pixi.stage.removeChild(this.current.view);
        this.current.view.destroy({ children: true });
        this.current = undefined;
      }

      const next = f(this.services);
      this.app.pixi.stage.addChild(next.view);
      this.current = next;
      await next.enter();
    }

    this.transitioning = false;
  }

  update(dt: number): void {
    this.current?.update(dt);
  }
}
