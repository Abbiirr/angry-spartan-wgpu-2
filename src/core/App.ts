import { Application, RendererType } from 'pixi.js';
import { VIEW } from '../config/GameConfig';

export type RendererName = 'webgpu' | 'webgl' | 'canvas';

/**
 * Wraps the Pixi Application: WebGPU-first init with automatic fallback,
 * fixed logical resolution (910×512) scaled to fit the window preserving aspect.
 */
export class App {
  readonly pixi: Application;

  constructor() {
    this.pixi = new Application();
  }

  async init(mountSelector = '#game'): Promise<void> {
    await this.pixi.init({
      preference: 'webgpu', // WebGPU-first; Pixi falls back to WebGL automatically
      width: VIEW.width,
      height: VIEW.height,
      backgroundColor: 0x0a0a0c,
      antialias: true,
      resolution: this.targetResolution(),
      autoDensity: true,
      powerPreference: 'high-performance',
    });

    const mount = document.querySelector<HTMLElement>(mountSelector);
    if (!mount) throw new Error(`Mount element ${mountSelector} not found`);
    mount.appendChild(this.pixi.canvas);

    window.addEventListener('resize', () => this.fit());
    this.fit();
  }

  /**
   * Backing-buffer resolution that matches the *displayed* pixel density, so vector
   * UI and text render crisp instead of being bilinear-upscaled from a fixed 910×512
   * buffer (fixes the blurry/pixelated menu). Capped to bound GPU cost on huge screens.
   */
  private targetResolution(): number {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    return Math.min(Math.max(scale, 1) * dpr, 3);
  }

  /** Scale the canvas (CSS) to fit the viewport while keeping the 910×512 aspect. */
  private fit(): void {
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const scale = Math.min(winW / VIEW.width, winH / VIEW.height);
    const cssW = Math.round(VIEW.width * scale);
    const cssH = Math.round(VIEW.height * scale);

    // Keep the render buffer at the on-screen density (re-render text crisp on resize).
    const res = this.targetResolution();
    if (Math.abs(this.pixi.renderer.resolution - res) > 0.01) {
      this.pixi.renderer.resolution = res;
      this.pixi.renderer.resize(VIEW.width, VIEW.height);
    }

    const canvas = this.pixi.canvas;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }

  get rendererName(): RendererName {
    const t = this.pixi.renderer.type;
    if (t === RendererType.WEBGPU) return 'webgpu';
    if (t === RendererType.WEBGL) return 'webgl';
    return 'canvas';
  }

  get fps(): number {
    return Math.round(this.pixi.ticker.FPS);
  }
}
