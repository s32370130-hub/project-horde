/** Weapons, passives and evolutions. Names are working names. */
export type WeaponId = 'spark' | 'blade' | 'moths' | 'bell' | 'flask' | 'shard' | 'arc' | 'hook' | 'soot' | 'turret';
export type PassiveId = 'oil' | 'match' | 'wick' | 'glass' | 'magnet' | 'bellows' | 'clover' | 'boots' | 'bread' | 'twin';
export type ItemId = WeaponId | PassiveId;
export type UpgradeId = ItemId | 'rest';

export interface WeaponStats {
  damage: number;
  cooldown: number;
  amount: number;
  area: number;
  duration: number;
}

export interface Weapon {
  id: WeaponId;
  kind: 'weapon';
  name: string;
  about: string;
  base: WeaponStats;
  /** Levels 2 to 8; each changes one thing. */
  ups: Array<Partial<WeaponStats>>;
  evolution?: { name: string; about: string; with: PassiveId; boost: Partial<WeaponStats> };
}

export interface Passive {
  id: PassiveId;
  kind: 'passive';
  name: string;
  about: string;
  max: number;
}

const stats = (damage: number, cooldown: number, amount: number, area: number, duration: number): WeaponStats => ({ damage, cooldown, amount, area, duration });

export const WEAPONS: Weapon[] = [
  { id: 'spark', kind: 'weapon', name: 'Cold Spark', about: 'A cold bolt at the nearest creature.', base: stats(10, 0.6, 1, 1, 1.2),
    ups: [{ damage: 4 }, { amount: 1 }, { cooldown: -0.06 }, { area: 0.25 }, { damage: 5 }, { amount: 1 }, { damage: 6 }],
    evolution: { name: 'Winter Stream', about: 'A fast stream of bolts that pierce.', with: 'match', boost: { damage: 8, cooldown: -0.22, amount: 1 } } },
  { id: 'blade', kind: 'weapon', name: 'Wick Blade', about: 'Sweeps an arc where you face.', base: stats(16, 1.2, 1, 1, 0.18),
    ups: [{ damage: 6 }, { amount: 1 }, { area: 0.2 }, { damage: 8 }, { cooldown: -0.15 }, { area: 0.2 }, { damage: 10 }],
    evolution: { name: 'Dawn Cleaver', about: 'A huge full-circle cut that burns bright.', with: 'oil', boost: { damage: 30, area: 0.4, amount: 1 } } },
  { id: 'moths', kind: 'weapon', name: 'Moth Lamps', about: 'Lamps circle and strike what they touch.', base: stats(9, 3.4, 2, 1, 2.6),
    ups: [{ damage: 4 }, { amount: 1 }, { duration: 0.5 }, { area: 0.2 }, { damage: 5 }, { amount: 1 }, { duration: 0.6 }],
    evolution: { name: 'Endless Vigil', about: 'The lamps never go out.', with: 'wick', boost: { damage: 8, amount: 1, area: 0.2 } } },
  { id: 'bell', kind: 'weapon', name: 'Bell Glow', about: 'A ring of light bursts around you.', base: stats(10, 2.4, 1, 1, 0.3),
    ups: [{ damage: 4 }, { area: 0.2 }, { cooldown: -0.25 }, { damage: 6 }, { area: 0.2 }, { cooldown: -0.25 }, { damage: 10 }],
    evolution: { name: 'Great Toll', about: 'Pulses slow creatures and heal you on kills.', with: 'glass', boost: { damage: 14, area: 0.35 } } },
  { id: 'flask', kind: 'weapon', name: 'Oil Flask', about: 'Lobbed flask that leaves a burning patch.', base: stats(6, 2.8, 1, 1, 2.2),
    ups: [{ damage: 2 }, { amount: 1 }, { area: 0.2 }, { duration: 0.6 }, { damage: 3 }, { amount: 1 }, { area: 0.25 }],
    evolution: { name: 'Lamp Flood', about: 'Burning pools that drag creatures in.', with: 'magnet', boost: { damage: 6, area: 0.35, duration: 1 } } },
  { id: 'shard', kind: 'weapon', name: 'Glass Shard', about: 'A shard that ricochets between creatures.', base: stats(11, 1.5, 1, 1, 2),
    ups: [{ damage: 4 }, { amount: 1 }, { duration: 0.5 }, { damage: 5 }, { amount: 1 }, { cooldown: -0.2 }, { damage: 7 }],
    evolution: { name: 'Mirror Storm', about: 'Shards split the night and never stop bouncing.', with: 'bellows', boost: { damage: 10, amount: 2, duration: 1.5 } } },
  { id: 'arc', kind: 'weapon', name: 'Storm Jar', about: 'Lightning that jumps from creature to creature.', base: stats(12, 1.8, 3, 1, 0.14),
    ups: [{ damage: 4 }, { amount: 1 }, { cooldown: -0.2 }, { damage: 5 }, { amount: 1 }, { area: 0.3 }, { damage: 8 }],
    evolution: { name: 'Sky Lantern', about: 'Longer chains that stun what they strike.', with: 'clover', boost: { damage: 10, amount: 5, cooldown: -0.4 } } },
  { id: 'hook', kind: 'weapon', name: 'Ferry Hook', about: 'Thrown hook that flies out and returns.', base: stats(14, 1.9, 1, 1, 1.4),
    ups: [{ damage: 5 }, { amount: 1 }, { area: 0.2 }, { damage: 6 }, { cooldown: -0.3 }, { amount: 1 }, { damage: 8 }],
    evolution: { name: 'Tide Reaper', about: 'Great hooks fly in every direction.', with: 'boots', boost: { damage: 12, amount: 3, area: 0.5 } } },
  { id: 'soot', kind: 'weapon', name: 'Ember Trail', about: 'Leaves embers behind you.', base: stats(6, 0.45, 1, 1, 1.8),
    ups: [{ damage: 2 }, { duration: 0.5 }, { area: 0.25 }, { damage: 3 }, { cooldown: -0.08 }, { duration: 0.6 }, { damage: 5 }] },
  { id: 'turret', kind: 'weapon', name: 'Post Lamp', about: 'Plants a lamp that shoots for you.', base: stats(8, 5, 1, 1, 7),
    ups: [{ damage: 3 }, { duration: 1.5 }, { amount: 1 }, { damage: 4 }, { cooldown: -1 }, { amount: 1 }, { damage: 6 }] },
];

const p = (id: PassiveId, name: string, about: string, max = 5): Passive => ({ id, kind: 'passive', name, about, max });

export const PASSIVES: Passive[] = [
  p('oil', 'Bright Oil', '+10% damage'),
  p('match', 'Quick Match', 'Attack 8% faster'),
  p('wick', 'Long Wick', 'Effects last 10% longer'),
  p('glass', 'Wide Glass', 'Attacks 10% larger'),
  p('magnet', 'Lodestone', 'Pick up from 25% farther'),
  p('bellows', 'Bellows', 'Projectiles fly 10% faster'),
  p('clover', 'Marsh Clover', 'Better luck: coins and extra cards'),
  p('boots', 'Wading Boots', 'Move 8% faster'),
  p('bread', 'Hearth Bread', '+20 maximum health'),
  p('twin', 'Twin Flame', '+1 projectile', 2),
];

export const PASSIVE_STEP = { oil: 0.1, match: 0.08, wick: 0.1, glass: 0.1, magnet: 0.25, bellows: 0.1, clover: 0.2, boots: 0.08, bread: 20, twin: 1 };
export const MAX_WEAPON_LEVEL = 8;
export const MAX_COOLDOWN_REDUCTION = 0.6;
export const REST_HEAL = 30;
export const SLOTS = { weapon: 5, passive: 5 };

export const ITEMS: Array<Weapon | Passive> = [...WEAPONS, ...PASSIVES];
export const itemById = (id: ItemId): Weapon | Passive => ITEMS.find((i) => i.id === id)!;
export const weaponById = (id: WeaponId): Weapon => WEAPONS.find((w) => w.id === id)!;
