/** Names are working names (approved 2026-12-22). Numbers are tuned by testing. */
export type ItemId = 'coldSpark' | 'brightOil' | 'quickMatch' | 'wideGlass';
export type UpgradeId = ItemId | 'rest';

export interface Item {
  id: ItemId;
  kind: 'weapon' | 'passive';
  name: string;
  /** Text for each level; index 0 is the card that unlocks it. */
  levels: string[];
}

const passive = (id: ItemId, name: string, text: string): Item => ({ id, kind: 'passive', name, levels: Array<string>(5).fill(text) });

export const PASSIVE_STEP = { damage: 0.1, cooldown: 0.08, area: 0.1 };
export const MAX_COOLDOWN_REDUCTION = 0.6;
export const REST_HEAL = 30;
export const SLOTS = { weapon: 5, passive: 5 };

/** Cold Spark: what each level (2 to 8) adds. Every level changes one thing. */
export const SPARK_LEVELS: Array<{ damage?: number; amount?: number; cooldown?: number; area?: number; text: string }> = [
  { text: 'A cold bolt at the nearest creature.' },
  { damage: 4, text: '+4 damage' },
  { amount: 1, text: '+1 bolt' },
  { cooldown: 0.1, text: 'Fires 10% faster' },
  { area: 0.25, text: 'Bolts 25% larger' },
  { damage: 5, text: '+5 damage' },
  { amount: 1, text: '+1 bolt' },
  { damage: 6, text: '+6 damage' },
];

export const ITEMS: Item[] = [
  { id: 'coldSpark', kind: 'weapon', name: 'Cold Spark', levels: SPARK_LEVELS.map((l) => l.text) },
  passive('brightOil', 'Bright Oil', '+10% damage'),
  passive('quickMatch', 'Quick Match', 'Attack 8% faster'),
  passive('wideGlass', 'Wide Glass', 'Attacks 10% larger'),
];
