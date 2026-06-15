import { Scene } from '../core/Scene';
import { PreloadScene } from './PreloadScene';

/** Minimal first scene; immediately hands off to the preloader. */
export class BootScene extends Scene {
  override enter(): void {
    void this.services.scenes.change((s) => new PreloadScene(s));
  }
}
