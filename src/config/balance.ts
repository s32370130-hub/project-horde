/** Balance values. All are tuned by testing (see tests/simulation.test.ts). */
export const PLAYER = {
  health: 100,
  speed: 72,
  radius: 6,
  invulnerableSeconds: 0.5,
  pickupRadius: 30,
};

export const SPAWN = {
  cap: 200,
  margin: 24,
  leash: 120,
};

export const GEMS = { cap: 250, collectRadius: 7, pullSpeed: 220 };

export const LIMITS = { attacks: 160, enemyShots: 80, pickups: 40, maxDamageNumbers: 30, maxDeaths: 40 };

export const STRESS = { enemies: 300, gems: 250, warmupSeconds: 3 };

export const BEACON = { minutes: [5, 10], seconds: 4, radius: 40, distance: 190, push: 90, heal: 30 };

export const RUN = {
  /** Stage length in seconds; the boss arrives at this time. */
  length: 15 * 60,
  chestEvolveAfter: 7 * 60,
  eliteTimes: [3 * 60, 7 * 60, 11 * 60],
  /** Enemy health grows by this share per minute. */
  healthPerMinute: 0.16,
  damagePerMinute: 0.035,
};
