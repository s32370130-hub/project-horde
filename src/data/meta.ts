import type { CharacterId } from './characters';
import type { StageId } from './stages';
import type { WeaponId } from './upgrades';

/** Permanent upgrades bought with coins. All refundable. */
export interface Boon {
  id: 'might' | 'vigour' | 'stride' | 'haste' | 'reach' | 'greed' | 'plate' | 'reroll';
  name: string;
  about: string;
  max: number;
  cost: number;
}

export const BOONS: Boon[] = [
  { id: 'might', name: 'Stronger Flame', about: '+5% damage', max: 5, cost: 60 },
  { id: 'vigour', name: 'Thick Coat', about: '+10 health', max: 5, cost: 50 },
  { id: 'stride', name: 'Sure Feet', about: '+4% move speed', max: 3, cost: 80 },
  { id: 'haste', name: 'Dry Matches', about: 'Attack 3% faster', max: 3, cost: 100 },
  { id: 'reach', name: 'Long Arm', about: '+10% pickup range', max: 3, cost: 50 },
  { id: 'greed', name: 'Deep Pockets', about: '+10% coins', max: 5, cost: 70 },
  { id: 'plate', name: 'Tin Lining', about: '-1 damage taken', max: 3, cost: 120 },
  { id: 'reroll', name: 'Second Thoughts', about: '+1 reroll per run', max: 3, cost: 90 },
];
export type BoonId = Boon['id'];
/** The next level costs the base price times that level. */
export const boonCost = (boon: Boon, owned: number): number => boon.cost * (owned + 1);

/** Lifetime figures that achievements look at. */
export interface Totals {
  runs: number;
  kills: number;
  elites: number;
  bosses: number;
  beacons: number;
  evolutions: number;
  coins: number;
  bestTime: number;
  bestLevel: number;
  wins: Partial<Record<StageId, number>>;
}

export interface Achievement {
  id: string;
  name: string;
  about: string;
  done: (t: Totals) => boolean;
  unlock?: { weapon?: WeaponId; character?: CharacterId; stage?: StageId };
}

const a = (id: string, name: string, about: string, done: Achievement['done'], unlock?: Achievement['unlock']): Achievement => ({ id, name, about, done, unlock });
const won = (t: Totals) => Object.values(t.wins).reduce((x, y) => x + y, 0);

export const ACHIEVEMENTS: Achievement[] = [
  a('first', 'First Night', 'Finish a run', (t) => t.runs >= 1, { weapon: 'flask' }),
  a('k100', 'Ink Spiller', 'Defeat 100 creatures', (t) => t.kills >= 100, { weapon: 'shard' }),
  a('t5', 'Still Burning', 'Survive 5 minutes', (t) => t.bestTime >= 300, { character: 'bram' }),
  a('l10', 'Learning', 'Reach level 10', (t) => t.bestLevel >= 10, { weapon: 'arc' }),
  a('elite', 'Big Game', 'Defeat an elite', (t) => t.elites >= 1, { weapon: 'hook' }),
  a('beacon', 'Relit', 'Light a beacon', (t) => t.beacons >= 1, { weapon: 'soot' }),
  a('k1000', 'Tide Breaker', 'Defeat 1,000 creatures', (t) => t.kills >= 1000, { character: 'tansy' }),
  a('t10', 'Long Watch', 'Survive 10 minutes', (t) => t.bestTime >= 600, { weapon: 'turret' }),
  a('evolve', 'Transformed', 'Evolve a weapon', (t) => t.evolutions >= 1, { character: 'orrin' }),
  a('win1', 'Quay Kept', 'Win Sunken Quay', (t) => (t.wins.quay ?? 0) >= 1, { stage: 'market' }),
  a('win2', 'Market Saved', 'Win Drowned Market', (t) => (t.wins.market ?? 0) >= 1, { stage: 'spire' }),
  a('win3', 'Dawn', 'Win Bell Spire', (t) => (t.wins.spire ?? 0) >= 1),
  a('l25', 'Seasoned', 'Reach level 25', (t) => t.bestLevel >= 25),
  a('l40', 'Master Lamplighter', 'Reach level 40', (t) => t.bestLevel >= 40),
  a('k10000', 'Flood Wall', 'Defeat 10,000 creatures', (t) => t.kills >= 10000),
  a('e10', 'Hunter', 'Defeat 10 elites', (t) => t.elites >= 10),
  a('b5', 'Street Lights', 'Light 5 beacons', (t) => t.beacons >= 5),
  a('ev5', 'Alchemist', 'Evolve 5 weapons', (t) => t.evolutions >= 5),
  a('c1000', 'Saver', 'Earn 1,000 coins', (t) => t.coins >= 1000),
  a('w5', 'Unbroken', 'Win 5 runs', (t) => won(t) >= 5),
];
