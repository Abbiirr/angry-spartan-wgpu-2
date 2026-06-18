import { Assets, type Texture } from 'pixi.js';
import { assetUrl } from './util';

// Image assets. Backgrounds + menu + pickup, the CC0 ansimuz parallax layers,
// and the SPL character sprite sheets (sliced at runtime into animations).
const IMAGES: Record<string, string> = {
  morningBG: 'img/backgrounds/morningBG.jpeg',
  dusk: 'img/backgrounds/DUSK.png',
  menubg: 'img/backgrounds/menubg.png',
  orb: 'img/items/red-orb.png',
  // Parallax (pixel art → nearest filtering)
  pbg: 'img/backgrounds/parallax/parallax-mountain-bg.png',
  pfar: 'img/backgrounds/parallax/parallax-mountain-montain-far.png',
  pmount: 'img/backgrounds/parallax/parallax-mountain-mountains.png',
  ptrees: 'img/backgrounds/parallax/parallax-mountain-trees.png',
  pfg: 'img/backgrounds/parallax/parallax-mountain-foreground-trees.png',
  // Character sheets (smooth)
  spartan: 'img/characters/spartan.png',
  archer: 'img/characters/archer.png',
  brute: 'img/characters/brute.png',
  immortal: 'img/characters/immortal.png',
};

// Keys whose art is pixel-art and should use nearest-neighbour scaling.
const PIXEL_KEYS = new Set(['pbg', 'pfar', 'pmount', 'ptrees', 'pfg']);

export const Tex: Record<string, Texture> = {};

let loaded = false;

export async function loadAllAssets(onProgress?: (p: number) => void): Promise<void> {
  if (loaded) {
    onProgress?.(1);
    return;
  }
  const entries = Object.entries(IMAGES);
  let done = 0;
  for (const [key, path] of entries) {
    try {
      const tex = await Assets.load<Texture>(assetUrl(path));
      if (PIXEL_KEYS.has(key) && tex?.source) tex.source.scaleMode = 'nearest';
      Tex[key] = tex;
    } catch (err) {
      // Non-fatal: a missing asset shouldn't crash; renderers fall back gracefully.
      console.warn(`Asset failed to load: ${path}`, err);
    }
    done++;
    onProgress?.(done / entries.length);
  }
  loaded = true;
}
