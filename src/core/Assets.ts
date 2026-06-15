import { Assets, type Texture } from 'pixi.js';
import { assetUrl } from './util';

// Image assets. Backgrounds + menu + pickup, the CC0 ansimuz parallax layers,
// and the SPL character sprite sheets (sliced at runtime into animations).
const IMAGES: Record<string, string> = {
  morningBG: 'img/morningBG.jpeg',
  dusk: 'img/DUSK.png',
  menubg: 'img/menubg.png',
  orb: 'img/red-orb.png',
  // Parallax (pixel art → nearest filtering)
  pbg: 'img/parallax/parallax-mountain-bg.png',
  pfar: 'img/parallax/parallax-mountain-montain-far.png',
  pmount: 'img/parallax/parallax-mountain-mountains.png',
  ptrees: 'img/parallax/parallax-mountain-trees.png',
  pfg: 'img/parallax/parallax-mountain-foreground-trees.png',
  // Character sheets (smooth)
  spartan: 'img/spartan.png',
  archer: 'img/archer.png',
  brute: 'img/brute.png',
  immortal: 'img/immortal.png',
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
