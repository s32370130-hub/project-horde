/** Enemy kinds. Speed is in game pixels per second. */
export type Behaviour = 'chase' | 'weave' | 'spit' | 'charge' | 'split' | 'leap' | 'bomb' | 'mend' | 'fade';

export interface EnemyType {
  id: string;
  behaviour: Behaviour;
  speed: number;
  damage: number;
  radius: number;
  health: number;
  xp: number;
  /** Share of knockback that gets through (heavier enemies resist). */
  knockback: number;
  /** Share of incoming damage taken. */
  armour?: number;
}

const e = (id: string, behaviour: Behaviour, speed: number, damage: number, radius: number, health: number, xp: number, knockback: number, armour = 1): EnemyType =>
  ({ id, behaviour, speed, damage, radius, health, xp, knockback, armour });

export const ENEMIES = {
  swarmer: e('swarmer', 'chase', 40, 7, 6, 8, 1, 1),
  walker: e('walker', 'chase', 28, 11, 8, 18, 2, 0.5),
  brute: e('brute', 'chase', 18, 18, 11, 70, 5, 0.15),
  spitter: e('spitter', 'spit', 24, 9, 8, 22, 3, 0.6),
  charger: e('charger', 'charge', 30, 14, 8, 30, 3, 0.4),
  splitter: e('splitter', 'split', 26, 10, 9, 34, 3, 0.5),
  mite: e('mite', 'chase', 52, 5, 4, 5, 1, 1),
  shield: e('shield', 'chase', 22, 13, 9, 45, 4, 0.2, 0.6),
  wisp: e('wisp', 'weave', 46, 8, 6, 14, 2, 1),
  leaper: e('leaper', 'leap', 26, 12, 7, 24, 3, 0.7),
  bomber: e('bomber', 'bomb', 36, 20, 8, 20, 3, 0.7),
  mender: e('mender', 'mend', 24, 8, 8, 40, 5, 0.5),
  shade: e('shade', 'fade', 34, 11, 7, 28, 3, 0.8),
  gazer: e('gazer', 'spit', 20, 11, 10, 60, 6, 0.3),
  hulk: e('hulk', 'charge', 22, 22, 12, 130, 8, 0.1, 0.8),
} satisfies Record<string, EnemyType>;

export type EnemyId = keyof typeof ENEMIES;
