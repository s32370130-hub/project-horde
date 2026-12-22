/** Enemy starting values (proposals, tuned by testing). Speed is in game pixels per second. */
export interface EnemyType {
  id: 'swarmer' | 'walker';
  speed: number;
  damage: number;
  radius: number;
  health: number;
  xp: number;
  /** Share of knockback that gets through (heavier enemies resist). */
  knockback: number;
}

export const ENEMIES: Record<EnemyType['id'], EnemyType> = {
  swarmer: { id: 'swarmer', speed: 40, damage: 7, radius: 6, health: 8, xp: 1, knockback: 1 },
  walker: { id: 'walker', speed: 28, damage: 11, radius: 8, health: 18, xp: 3, knockback: 0.5 },
};
