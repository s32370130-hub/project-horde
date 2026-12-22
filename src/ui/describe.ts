import { itemById, weaponById, type ItemId, type WeaponStats } from '../data/upgrades';

/** One plain sentence for what a weapon level adds. */
export function describeUp(up: Partial<WeaponStats>): string {
  if (up.damage) return `+${up.damage} damage`;
  if (up.amount) return `+${up.amount} more at once`;
  if (up.area) return `${Math.round(up.area * 100)}% larger`;
  if (up.duration) return `Lasts ${up.duration}s longer`;
  return 'Attacks more often';
}

export function cardText(id: ItemId, level: number): string {
  const item = itemById(id);
  if (item.kind === 'passive') return item.about;
  return level === 0 ? item.about : describeUp(item.ups[level - 1]);
}

export function recipe(id: ItemId): string {
  if (itemById(id).kind !== 'weapon') return '';
  const evolution = weaponById(id as Parameters<typeof weaponById>[0]).evolution;
  return evolution ? `Evolves with ${itemById(evolution.with).name}` : '';
}
