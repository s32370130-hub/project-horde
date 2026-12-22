import { describe, expect, it } from 'vitest';
import { PLAYER, SPAWN } from '../src/config/balance';
import { Horde } from '../src/entities/horde';
import { PlayerState } from '../src/entities/playerState';
import { createRandom } from '../src/utils/random';

const run = (horde: Horde, seconds: number, elapsed = 0) => {
  let damage = 0;
  for (let t = 0; t < seconds * 60; t++) damage = Math.max(damage, horde.step(1 / 60, elapsed, 0, 0, 6, 180, 360));
  return damage;
};

describe('horde', () => {
  it('spawns outside the screen', () => {
    const horde = new Horde(createRandom(1));
    horde.step(0, 0, 0, 0, 6, 180, 360);
    const spawned = horde.enemies.filter((e) => e.active);
    expect(spawned).toHaveLength(SPAWN.startCount);
    for (const e of spawned) expect(Math.abs(e.x) >= 180 || Math.abs(e.y) >= 360).toBe(true);
  });
  it('never exceeds the cap', () => {
    const horde = new Horde(createRandom(2));
    run(horde, 30, 10000);
    expect(horde.count).toBe(SPAWN.cap);
    expect(horde.enemies.filter((e) => e.active)).toHaveLength(SPAWN.cap);
  });
  it('reaches a standing player and reports damage', () => {
    expect(run(new Horde(createRandom(3)), 20)).toBeGreaterThan(0);
  });
});

describe('player', () => {
  it('is briefly safe after a hit, then dies at zero', () => {
    const player = new PlayerState();
    expect(player.hit(10)).toBe(true);
    expect(player.hit(10)).toBe(false);
    player.tick(PLAYER.invulnerableSeconds);
    expect(player.hit(500)).toBe(true);
    expect(player.dead).toBe(true);
    expect(player.health).toBe(0);
  });
});

describe('stress fill', () => {
  it('fills a larger horde without changing the normal cap', () => {
    const horde = new Horde(createRandom(6), 300);
    horde.fill(0, 0, 180, 360, true);
    expect(horde.count).toBe(300);
    expect(new Horde(createRandom(6)).enemies).toHaveLength(SPAWN.cap);
  });
});
