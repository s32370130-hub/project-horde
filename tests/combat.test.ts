import { describe, expect, it } from 'vitest';
import { GEMS } from '../src/config/balance';
import { Experience, levelCost } from '../src/entities/experience';
import { GemField } from '../src/entities/gems';
import { Horde } from '../src/entities/horde';
import { Weapon } from '../src/entities/weapon';
import { createRandom } from '../src/utils/random';

describe('combat', () => {
  it('bolts find, hurt and defeat enemies', () => {
    const horde = new Horde(createRandom(4));
    const weapon = new Weapon();
    let kills = 0;
    for (let i = 0; i < 1200; i++) {
      horde.step(1 / 60, 0, 0, 0, 6, 180, 360);
      kills += weapon.step(1 / 60, horde, 0, 0, 180, 360).hits.filter((h) => h.killed).length;
    }
    expect(kills).toBeGreaterThan(5);
    expect(horde.count).toBe(horde.enemies.filter((e) => e.active).length);
  });
  it('does not fire with nothing to aim at', () => {
    expect(new Weapon().step(1, new Horde(createRandom(5)), 0, 0, 180, 360).fired).toBe(false);
  });
});

describe('gems and levels', () => {
  it('follows the documented level curve', () => {
    expect([levelCost(1), levelCost(2)]).toEqual([5, 13]);
    const xp = new Experience();
    expect(xp.add(4)).toBe(false);
    expect(xp.add(14)).toBe(true);
    expect(xp.level).toBe(3);
  });
  it('merges gems above the cap without losing XP', () => {
    const field = new GemField();
    for (let i = 0; i < GEMS.cap + 50; i++) field.drop(500, 500, 1);
    const active = field.gems.filter((g) => g.active);
    expect(active).toHaveLength(GEMS.cap + 1);
    expect(active.reduce((sum, g) => sum + g.value, 0)).toBe(GEMS.cap + 50);
  });
  it('collects only gems that are close', () => {
    const field = new GemField();
    field.drop(10, 0, 3);
    field.drop(400, 0, 1);
    let gained = 0;
    for (let i = 0; i < 60; i++) gained += field.step(1 / 60, 0, 0);
    expect(gained).toBe(3);
  });
});
