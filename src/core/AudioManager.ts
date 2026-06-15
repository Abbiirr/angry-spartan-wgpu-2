import type { Sound } from '@pixi/sound';
import { assetUrl, safeStorage } from './util';
import { STORAGE } from '../config/GameConfig';

const SFX = {
  light: 'audio/light-attack.wav',
  block: 'audio/block-hit.wav',
  stab: 'audio/stab.wav',
} as const;

const MUSIC_ALIAS = 'menu-music';
const MUSIC_URL = 'audio/menu-music.ogg';

type SfxName = keyof typeof SFX;
type SoundLib = (typeof import('@pixi/sound'))['sound'];

/**
 * Thin wrapper over @pixi/sound. The library (and its AudioContext) is imported
 * lazily on the first user gesture so the browser never logs an autoplay warning.
 */
export class AudioManager {
  private muted = false;
  private unlocked = false;
  private lib?: SoundLib;
  private musicSound?: Sound;
  private musicPlaying = false;
  private registered = false;

  constructor() {
    const saved = safeStorage.get(STORAGE.settings);
    if (saved) {
      try {
        this.muted = !!JSON.parse(saved).muted;
      } catch {
        /* ignore */
      }
    }
  }

  /** Lazily import @pixi/sound and register clips. Call on the first user gesture. */
  async register(): Promise<void> {
    if (this.registered) return;
    this.registered = true;
    try {
      const mod = await import('@pixi/sound');
      this.lib = mod.sound;
      for (const key of Object.keys(SFX) as SfxName[]) {
        this.lib.add(key, { url: assetUrl(SFX[key]), preload: false, volume: 0.7 });
      }
      this.musicSound = this.lib.add(MUSIC_ALIAS, {
        url: assetUrl(MUSIC_URL),
        preload: false,
        loop: true,
        volume: 0.45,
      });
    } catch (err) {
      console.warn('Audio unavailable', err);
    }
  }

  unlock(): void {
    this.unlocked = true;
  }

  playMusic(): void {
    if (this.muted || this.musicPlaying || !this.unlocked || !this.musicSound) return;
    this.musicPlaying = true;
    void this.musicSound.play();
  }

  stopMusic(): void {
    this.musicPlaying = false;
    if (this.lib?.exists(MUSIC_ALIAS)) this.lib.stop(MUSIC_ALIAS);
  }

  sfx(name: SfxName): void {
    if (this.muted || !this.unlocked || !this.lib) return;
    if (this.lib.exists(name)) void this.lib.play(name);
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.lib) {
      this.lib.muteAll();
      if (!this.muted) this.lib.unmuteAll();
    }
    if (this.muted) this.stopMusic();
    safeStorage.set(STORAGE.settings, JSON.stringify({ muted: this.muted }));
    return this.muted;
  }

  get isMuted(): boolean {
    return this.muted;
  }
}
