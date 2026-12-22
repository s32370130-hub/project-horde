import type { WeaponId } from './upgrades';

/** A starting weapon, one stat lean and one passive rule each. Working names. */
export interface Character {
  id: 'wren' | 'bram' | 'tansy' | 'orrin';
  name: string;
  weapon: WeaponId;
  lean: string;
  rule: string;
  health: number;
  speed: number;
}

export const CHARACTERS: Character[] = [
  { id: 'wren', name: 'Wren', weapon: 'spark', lean: 'All-rounder', rule: '+10% XP from gems', health: 1, speed: 1 },
  { id: 'bram', name: 'Bram', weapon: 'bell', lean: '+40% health, slower', rule: 'Takes 1 less damage per hit', health: 1.4, speed: 0.88 },
  { id: 'tansy', name: 'Tansy', weapon: 'hook', lean: 'Fast, frail', rule: 'Safe for longer after a hit', health: 0.75, speed: 1.22 },
  { id: 'orrin', name: 'Orrin', weapon: 'turret', lean: 'Builder', rule: 'Effects last 25% longer', health: 1, speed: 0.95 },
];
export type CharacterId = Character['id'];
export const characterById = (id: CharacterId): Character => CHARACTERS.find((c) => c.id === id)!;
