import { App } from './core/App';
import { InputManager } from './core/InputManager';
import { AudioManager } from './core/AudioManager';
import { SceneManager } from './core/SceneManager';
import { SaveSystem } from './systems/SaveSystem';
import { InvariantCollector } from './systems/InvariantCollector';
import type { GameServices } from './core/types';
import { PHYSICS, IS_DEV } from './config/GameConfig';
import { BootScene } from './scenes/BootScene';

async function main(): Promise<void> {
  const app = new App();
  await app.init('#game');

  const input = new InputManager();
  input.install();

  const audio = new AudioManager();
  const scenes = new SceneManager(app);
  const save = new SaveSystem();
  const invariants = new InvariantCollector();

  const services: GameServices = { app, input, audio, scenes, save, invariants };
  scenes.bind(services);

  // Unlock + register audio on first user gesture (autoplay policy).
  input.onFirstInput(() => {
    void audio.register();
    audio.unlock();
  });

  // Main loop: capped delta, update active scene, then clear per-frame input edges.
  app.pixi.ticker.add((ticker) => {
    const dt = Math.min(ticker.deltaMS / 1000, PHYSICS.dtCap);
    scenes.update(dt);
    input.endFrame();
  });

  // Dev-only debug bridge for automated testing (stripped from prod by tree-shaking the guard).
  if (IS_DEV) {
    (window as unknown as { __GAME__: unknown }).__GAME__ = {
      get renderer() {
        return app.rendererName;
      },
      get fps() {
        return app.fps;
      },
      get state() {
        return scenes.active?.debugState() ?? {};
      },
      get invariants() {
        // Drain on read — each violation is delivered once.
        return invariants.snapshot();
      },
      get invariantCounts() {
        // Cumulative counts since boot (so the harness can also see totals).
        return invariants.counts_();
      },
      services,
    };
  }

  // Hide the HTML loading splash once Pixi is up.
  document.getElementById('loading')?.remove();

  await scenes.change((s) => new BootScene(s));
}

main().catch((err) => {
  console.error('Fatal init error:', err);
  const el = document.getElementById('loading');
  if (el) el.textContent = 'Failed to start. See console.';
});
