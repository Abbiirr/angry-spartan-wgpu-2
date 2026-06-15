// Narrative lore — a Greek-myth / God-of-War-toned arc.
// The Spartan champion Lykos, sworn to the gods, is betrayed and walks from the
// mortal war into the Underworld and up to Olympus to take his vengeance.

export interface StoryCard {
  act: string;
  title: string;
  lines: string[];
}

export const INTRO: StoryCard = {
  act: 'Prologue',
  title: 'The Oath of Blood',
  lines: [
    'They called me Lykos — the Wolf of Sparta.',
    'When the gods demanded a champion to hold the world against the dark,',
    'I gave my oath upon my own blood, and took up spear and shield.',
    'But oaths sworn to gods are chains, and the gods are not kind.',
    'This is the tale of how a Spartan became the bane of Olympus.',
  ],
};

// Shown before each level (keyed by level id). Extend as levels are added.
export const LEVEL_INTRO: Record<number, StoryCard> = {
  1: {
    act: 'Act I — The Hot Gates',
    title: 'A Narrow Place',
    lines: [
      'At the Hot Gates the mountains lean close, and the sea bars the way.',
      'Here a handful may hold against a host — if their hearts are iron.',
      'The enemy comes in bronze and dust. Hold the pass. Let none through.',
    ],
  },
  2: {
    act: 'Act II — Dusk March',
    title: 'Wolves at the Treeline',
    lines: [
      'The pass is won, but the price is whispered among the ranks.',
      'My shield-brother Brasidas marches at my side — yet his eyes are cold,',
      'and the wolves of Taygetos circle, drawn by a scent of coming blood.',
      'Trust the man beside you, the elders say. They never met Brasidas.',
    ],
  },
  3: {
    act: 'Act III — Field of Immortals',
    title: 'The God Behind the Curtain',
    lines: [
      'I see it now: the war was a stage, and I its puppet.',
      'A god has spent my brothers like coin — and Brasidas was his blade.',
      'The Immortals bar the road to the one who pulls the strings.',
      'Through them, then. Through all of them. For Sparta. For myself.',
    ],
  },
  4: {
    act: 'Act IV — The Wrath Behind',
    title: 'Run',
    lines: [
      'I struck the god in his pride, and the mountain answered for him.',
      'Stone and fire roll down behind me, swallowing the field of the dead.',
      'There is no shield for this — only my legs, and the will to live.',
      'Run, Wolf. Do not look back. RUN.',
    ],
  },
  5: {
    act: 'Act V — The Gates of Olympus',
    title: 'A Reckoning Among Gods',
    lines: [
      'I have climbed past the ash and the wreckage of the world below.',
      'The Cyclops keeps the gate; beyond it waits Ares, who wore my war like a crown.',
      'Gods do not fear men. They have never met a Spartan with nothing left to lose.',
      'One last march. Then let Olympus answer for what it spent.',
    ],
  },
};

export const VICTORY_CARD: StoryCard = {
  act: 'Epilogue',
  title: 'The Wolf Unbound',
  lines: [
    'Ares kneels in his own blood, and the God of War learns at last to fear.',
    'The gods wagered a Spartan would break. They wagered poorly.',
    'Olympus trembles — the oath is paid, every coin returned in kind.',
    'They made me a wolf. Now the whole pantheon is my hunting ground.',
  ],
};

export function levelIntro(level: number): StoryCard | null {
  return LEVEL_INTRO[level] ?? null;
}
