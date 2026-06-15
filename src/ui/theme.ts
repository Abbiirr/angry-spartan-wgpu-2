import { TextStyle } from 'pixi.js';
import { assetUrl } from '../core/util';

// Spartan palette.
export const COLORS = {
  gold: 0xc9a227,
  goldBright: 0xf0d878,
  red: 0xb3202a,
  redBright: 0xe23b46,
  bronze: 0x8a6d3b,
  dark: 0x0a0a0c,
  panel: 0x14110d,
  bone: 0xe8e0cf,
  steel: 0x9aa3ad,
  shadow: 0x000000,
  hpGreen: 0x4caf50,
  hpRed: 0xd03b2c,
  staminaBlue: 0x3fa7d6,
  rageOrange: 0xff7a18,
} as const;

export const FONT = {
  title: 'Cinzel, Georgia, serif', // Roman caps — fits the Spartan/myth theme
  body: 'EB Garamond, Georgia, serif',
} as const;

/** Load the bundled OFL fonts via the FontFace API. Falls back silently to system serif. */
export async function loadFonts(): Promise<void> {
  if (typeof FontFace === 'undefined') return;
  const fonts: Array<[string, string, string]> = [
    ['Cinzel', 'fonts/cinzel.ttf', '400 900'],
    ['EB Garamond', 'fonts/garamond.ttf', '400 800'],
  ];
  await Promise.all(
    fonts.map(async ([family, path, weight]) => {
      try {
        const face = new FontFace(family, `url(${assetUrl(path)})`, { weight });
        await face.load();
        (document.fonts as FontFaceSet).add(face);
      } catch (err) {
        console.warn(`Font failed to load: ${family}`, err);
      }
    })
  );
}

export function titleStyle(size: number, color: number = COLORS.gold): TextStyle {
  return new TextStyle({
    fontFamily: FONT.title,
    fontWeight: '700',
    fontSize: size,
    fill: color,
    stroke: { color: COLORS.dark, width: Math.max(2, size * 0.06) },
    dropShadow: {
      color: COLORS.shadow,
      blur: 6,
      distance: 4,
      angle: Math.PI / 4,
      alpha: 0.8,
    },
    letterSpacing: 2,
  });
}

export function bodyStyle(size: number, color: number = COLORS.bone): TextStyle {
  return new TextStyle({
    fontFamily: FONT.body,
    fontWeight: '500',
    fontSize: size,
    fill: color,
    stroke: { color: COLORS.dark, width: Math.max(1, size * 0.05) },
    letterSpacing: 1,
  });
}
