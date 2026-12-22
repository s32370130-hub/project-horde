/** Balance starting values. All are tuned by testing. */
export const PLAYER = {
  health: 100,
  speed: 72,
  armor: 0,
  radius: 6,
  invulnerableSeconds: 0.5,
};

export const SPAWN = {
  /** Most enemies alive at once on a phone. */
  cap: 200,
  /** Seconds between waves. */
  interval: 1,
  /** Enemies per wave at the start, plus one more every this many seconds. */
  startCount: 1,
  growEverySeconds: 40,
  /** Share of walkers; the rest are swarmers. */
  walkerShare: 0.25,
  /** How far outside the screen new enemies appear. */
  margin: 24,
  /** Enemies this far beyond the screen are moved back to its edge. */
  leash: 120,
};

/** W02: bolt at the nearest enemy. */
export const BOLT = {
  damage: 10,
  cooldownSeconds: 0.6,
  speed: 220,
  radius: 3,
  knockback: 6,
  lifeSeconds: 1.2,
  maxAlive: 40,
};

export const GEMS = {
  /** Above this many gems on the ground, new XP joins one large gem. */
  cap: 250,
  pickupRadius: 30,
  collectRadius: 7,
  pullSpeed: 200,
};

export const EFFECTS = {
  maxDamageNumbers: 30,
  maxDeaths: 40,
  flashSeconds: 0.08,
};

/** Performance test screen only; the real game keeps SPAWN.cap. */
export const STRESS = {
  enemies: 300,
  gems: 250,
  /** Ignore the first seconds (loading hiccups) when recording the lowest FPS. */
  warmupSeconds: 3,
};
