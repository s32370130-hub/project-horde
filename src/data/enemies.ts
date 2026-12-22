/** Enemy starting values (proposals, tuned by testing). Speed is in game pixels per second. */
export interface EnemyType {
  id: 'swarmer' | 'walker';
  speed: number;
  damage: number;
  radius: number;
}

export const ENEMIES: Record<EnemyType['id'], EnemyType> = {
  swarmer: { id: 'swarmer', speed: 40, damage: 5, radius: 6 },
  walker: { id: 'walker', speed: 28, damage: 8, radius: 8 },
};
