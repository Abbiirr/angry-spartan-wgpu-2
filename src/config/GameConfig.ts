// Central tunable constants. Reference values adapted from the SPL source, tuned for the web.

export const VIEW = {
  width: 910,
  height: 512,
} as const;

export const PHYSICS = {
  gravity: 981, // px/s² (Spartan.cpp:175)
  dtCap: 1 / 30, // cap delta to avoid tunneling (Main.cpp:16-17)
  terminalVelocity: 1400,
} as const;

export const PLAYER = {
  moveSpeed: 200, // px/s (Spartan.cpp:21)
  chargeMultiplier: 1.5, // per-tick ramp while charging
  chargeMaxSpeed: 600, // px/s cap
  jumpHeight: 150, // px apex
  // v = sqrt(2 * g * h)
  get jumpVelocity() {
    return Math.sqrt(2 * PHYSICS.gravity * this.jumpHeight);
  },
  width: 46,
  height: 84,

  maxHealth: 100, // normalized (resolves 5000-vs-100 inconsistency)
  healthRegen: 4, // per second when idle & not blocking/charging
  maxStamina: 20,
  staminaRegen: 6, // per second when not charging
  chargeStaminaCost: 5, // per second while charging

  maxRage: 20,
  rageGainDivisor: 5, // rage += damageTaken / 5
  rageDrain: 5, // per second while active
  rageDamageMultiplier: 5,
  rageDefenseMultiplier: 0.1,
} as const;

export const COMBAT = {
  light: { damage: 5, rangeW: 100, rangeH: 50, cooldown: 0.32 },
  heavy: { damage: 50, rangeW: 200, rangeH: 50, windup: 0.5, cooldown: 0.85 },
  chargeDamageMultiplier: 1.5,
  arrowDamage: 5,
  invulnerabilityTime: 0.4, // i-frames after taking a hit
} as const;

export const CAMERA = {
  // follow only after a horizontal threshold (Game.h:59 ≈ 457.865 ≈ width/2)
  threshold: VIEW.width / 2,
  deadzone: 40,
  lerp: 0.12,
} as const;

export const PICKUP = {
  dropChance: 0.4, // chance an enemy drops a health orb on death
  healAmount: 30,
  lifetime: 12, // seconds before despawn
} as const;

export const STORAGE = {
  highScore: 'angry_spartan_highscore',
  checkpoint: 'angry_spartan_checkpoint',
  settings: 'angry_spartan_settings',
} as const;

export const IS_DEV = import.meta.env.DEV;
