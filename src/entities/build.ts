import { PLAYER, RUN } from '../config/balance';
import { characterById, type CharacterId } from '../data/characters';
import type { BoonId } from '../data/meta';
import {
  ITEMS, MAX_COOLDOWN_REDUCTION, MAX_WEAPON_LEVEL, PASSIVES, PASSIVE_STEP, SLOTS, WEAPONS, itemById, weaponById,
  type ItemId, type PassiveId, type UpgradeId, type WeaponId, type WeaponStats,
} from '../data/upgrades';

export type Boons = Partial<Record<BoonId, number>>;

/** What the player owns in this run, and what that does. */
export class Build {
  readonly levels = new Map<ItemId, number>();
  readonly evolved = new Set<WeaponId>();
  choicesMade = 0;
  rerolls: number;

  constructor(
    readonly character: CharacterId = 'wren',
    readonly boons: Boons = {},
    /** Weapons the player has unlocked. Passives are always available. */
    readonly unlocked: ReadonlySet<WeaponId> = new Set(WEAPONS.map((w) => w.id)),
  ) {
    this.levels.set(characterById(character).weapon, 1);
    this.rerolls = 1 + (boons.reroll ?? 0);
  }

  level(id: ItemId): number {
    return this.levels.get(id) ?? 0;
  }

  private bonus(id: PassiveId): number {
    return this.level(id) * PASSIVE_STEP[id];
  }

  private boon(id: BoonId): number {
    return this.boons[id] ?? 0;
  }

  get maxHealth(): number {
    return Math.round(PLAYER.health * characterById(this.character).health + this.bonus('bread') + this.boon('vigour') * 10);
  }
  get speed(): number {
    return PLAYER.speed * characterById(this.character).speed * (1 + this.bonus('boots') + this.boon('stride') * 0.04);
  }
  get pickupRadius(): number {
    return PLAYER.pickupRadius * (1 + this.bonus('magnet') + this.boon('reach') * 0.1);
  }
  get armor(): number {
    return this.boon('plate') + (this.character === 'bram' ? 1 : 0);
  }
  get invulnerableSeconds(): number {
    return PLAYER.invulnerableSeconds * (this.character === 'tansy' ? 1.5 : 1);
  }
  get xpBonus(): number {
    return this.character === 'wren' ? 1.1 : 1;
  }
  get luck(): number {
    return 1 + this.bonus('clover');
  }
  get projectileSpeed(): number {
    return 1 + this.bonus('bellows');
  }
  get coinBonus(): number {
    return 1 + this.boon('greed') * 0.1;
  }

  stats(id: WeaponId): WeaponStats {
    const weapon = weaponById(id);
    const s = { ...weapon.base };
    const add = (up: Partial<WeaponStats>) => {
      for (const key of Object.keys(up) as Array<keyof WeaponStats>) s[key] += up[key]!;
    };
    weapon.ups.slice(0, Math.max(0, this.level(id) - 1)).forEach(add);
    if (this.evolved.has(id)) add(weapon.evolution!.boost);
    s.damage = Math.max(1, Math.round(s.damage * (1 + this.bonus('oil') + this.boon('might') * 0.05)));
    const faster = Math.min(MAX_COOLDOWN_REDUCTION, this.bonus('match') + this.boon('haste') * 0.03);
    s.cooldown = Math.max(0.12, s.cooldown * (1 - faster));
    s.area *= 1 + this.bonus('glass');
    s.duration *= (1 + this.bonus('wick')) * (this.character === 'orrin' ? 1.25 : 1);
    if (id !== 'bell' && id !== 'soot') s.amount += this.bonus('twin');
    return s;
  }

  weapons(): WeaponId[] {
    return WEAPONS.map((w) => w.id).filter((id) => this.level(id) > 0);
  }
  passives(): PassiveId[] {
    return PASSIVES.map((p) => p.id).filter((id) => this.level(id) > 0);
  }

  maxLevel(id: ItemId): number {
    const item = itemById(id);
    return item.kind === 'weapon' ? MAX_WEAPON_LEVEL : item.max;
  }

  /** Items that can still be offered. */
  available(): ItemId[] {
    const weapons = this.weapons().length;
    const passives = this.passives().length;
    return ITEMS.filter((item) => {
      const level = this.level(item.id);
      if (level >= this.maxLevel(item.id)) return false;
      if (level > 0) return true;
      if (item.kind === 'passive') return passives < SLOTS.passive;
      return weapons < SLOTS.weapon && this.unlocked.has(item.id);
    }).map((item) => item.id);
  }

  /**
   * Up to three different cards (luck can add a fourth); owned items are twice as likely.
   * A reroll passes the old cards so that the new set is not the same.
   */
  offers(random: () => number, previous: UpgradeId[] = []): UpgradeId[] {
    const pool = this.available();
    if (pool.length === 0) return ['rest'];
    const count = random() < this.luck - 1 ? 4 : 3;
    const left = [...pool];
    const picked: ItemId[] = [];
    while (picked.length < count && left.length > 0) {
      const weights = left.map((id) => (this.level(id) > 0 ? 2 : 1));
      let roll = random() * weights.reduce((a, b) => a + b, 0);
      let index = 0;
      while (roll >= weights[index]) roll -= weights[index++];
      picked.push(...left.splice(index, 1));
    }
    if (previous.length && left.length && picked.every((id) => previous.includes(id))) {
      const fresh = left.find((id) => !previous.includes(id));
      if (fresh) picked[picked.length - 1] = fresh;
    }
    return picked;
  }

  take(id: UpgradeId): void {
    if (id !== 'rest') this.levels.set(id, this.level(id) + 1);
    this.choicesMade++;
  }

  /** Weapon at top level plus its pair, after minute 7. */
  readyToEvolve(elapsed: number): WeaponId | null {
    if (elapsed < RUN.chestEvolveAfter) return null;
    return this.weapons().find((id) => {
      const evolution = weaponById(id).evolution;
      return evolution && !this.evolved.has(id) && this.level(id) >= MAX_WEAPON_LEVEL && this.level(evolution.with) > 0;
    }) ?? null;
  }
}

export const levelCost = (level: number): number => 5 + 8 * (level - 1);

export class Experience {
  level = 1;
  private current = 0;

  get progress(): number {
    return this.current / levelCost(this.level);
  }

  /** Returns true if at least one level was gained. */
  add(amount: number): boolean {
    const before = this.level;
    this.current += amount;
    while (this.current >= levelCost(this.level)) {
      this.current -= levelCost(this.level);
      this.level++;
    }
    return this.level > before;
  }
}
