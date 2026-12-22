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
  growEverySeconds: 20,
  /** Share of walkers; the rest are swarmers. */
  walkerShare: 0.25,
  /** How far outside the screen new enemies appear. */
  margin: 24,
  /** Enemies this far beyond the screen are moved back to its edge. */
  leash: 120,
};
