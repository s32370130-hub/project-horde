import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/data/upgrades';
import { Build } from '../src/entities/build';
import { createRandom } from '../src/utils/random';

describe('upgrades', () => {
  it('offers three different cards and rerolls to a different set', () => {
    const random = createRandom(7);
    const build = new Build();
    for (let i = 0; i < 100; i++) {
      const first = build.offers(random);
      expect(new Set(first).size).toBe(3);
      const second = build.offers(random, first);
      expect(second.some((id) => !first.includes(id))).toBe(true);
    }
  });
  it('never offers maxed items, then offers rest', () => {
    const build = new Build();
    for (const item of ITEMS) while (build.levels[item.id] < item.levels.length) build.take(item.id);
    expect(build.available()).toEqual([]);
    expect(build.offers(createRandom(8))).toEqual(['rest']);
  });
  it('makes upgrades change the bolt', () => {
    const build = new Build();
    const before = build.boltStats();
    build.take('brightOil');
    build.take('quickMatch');
    build.take('coldSpark');
    build.take('coldSpark');
    const after = build.boltStats();
    expect(after.damage).toBeGreaterThan(before.damage);
    expect(after.cooldown).toBeLessThan(before.cooldown);
    expect(after.amount).toBe(2);
  });
});
