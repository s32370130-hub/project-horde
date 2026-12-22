import { BOLT } from '../config/balance';
import {
  ITEMS, MAX_COOLDOWN_REDUCTION, PASSIVE_STEP, SLOTS, SPARK_LEVELS,
  type ItemId, type UpgradeId,
} from '../data/upgrades';

/** What the player owns in this run, and what that does. */
export class Build {
  /** The lamplighter starts with Cold Spark. */
  readonly levels: Record<ItemId, number> = { coldSpark: 1, brightOil: 0, quickMatch: 0, wideGlass: 0 };
  choicesMade = 0;
  rerolls = 1;

  boltStats(): { damage: number; cooldown: number; amount: number; area: number } {
    let damage = BOLT.damage;
    let amount = 1;
    let faster = this.levels.quickMatch * PASSIVE_STEP.cooldown;
    let area = 1 + this.levels.wideGlass * PASSIVE_STEP.area;
    for (const level of SPARK_LEVELS.slice(0, this.levels.coldSpark)) {
      damage += level.damage ?? 0;
      amount += level.amount ?? 0;
      faster += level.cooldown ?? 0;
      area += level.area ?? 0;
    }
    return {
      damage: Math.max(1, Math.round(damage * (1 + this.levels.brightOil * PASSIVE_STEP.damage))),
      cooldown: BOLT.cooldownSeconds * (1 - Math.min(MAX_COOLDOWN_REDUCTION, faster)),
      amount,
      area,
    };
  }

  /** Items that can still be offered. */
  available(): ItemId[] {
    const used = (kind: string) => ITEMS.filter((i) => i.kind === kind && this.levels[i.id] > 0).length;
    return ITEMS.filter((item) => {
      const level = this.levels[item.id];
      if (level >= item.levels.length) return false;
      return level > 0 || used(item.kind) < SLOTS[item.kind];
    }).map((item) => item.id);
  }

  /**
   * Up to three different cards; owned items are twice as likely.
   * A reroll passes the old cards so that the new set is not the same.
   */
  offers(random: () => number, previous: UpgradeId[] = []): UpgradeId[] {
    const pool = this.available();
    if (pool.length === 0) return ['rest'];
    const draw = (): ItemId[] => {
      const left = [...pool];
      const picked: ItemId[] = [];
      while (picked.length < 3 && left.length > 0) {
        const weights = left.map((id) => (this.levels[id] > 0 ? 2 : 1));
        let roll = random() * weights.reduce((a, b) => a + b, 0);
        let index = 0;
        while (roll >= weights[index]) roll -= weights[index++];
        picked.push(...left.splice(index, 1));
      }
      return picked;
    };
    const result = draw();
    if (pool.length <= 3 || previous.length === 0 || result.some((id) => !previous.includes(id))) return result;
    // Same three as before: swap one for a card that was not shown.
    result[2] = pool.find((id) => !previous.includes(id))!;
    return result;
  }

  take(id: UpgradeId): void {
    if (id !== 'rest') this.levels[id]++;
    this.choicesMade++;
  }
}
