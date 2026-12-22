import { describe, expect, it } from 'vitest';
import { RUN } from '../src/config/balance';
import { CHARACTERS } from '../src/data/characters';
import { ACHIEVEMENTS } from '../src/data/meta';
import { STAGES } from '../src/data/stages';
import { ITEMS, PASSIVES, WEAPONS, type UpgradeId } from '../src/data/upgrades';
import { World, type RunOptions } from '../src/entities/world';

/** A simple player: flees the crowd, circles, grabs gems and chests, picks cards. */
export function play(options: RunOptions, seconds: number, god = false): World {
  const w = new World(options);
  const dt = 1 / 30;
  for (let t = 0; t < seconds && w.outcome === 'playing'; t += dt) {
    const p = w.player;
    let x = Math.cos(t * 0.7) * 0.6;
    let y = Math.sin(t * 0.7) * 0.6;
    for (const e of w.horde.enemies) {
      if (!e.active) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < 60) { x -= ((e.x - p.x) / d) * (60 - d) / 40; y -= ((e.y - p.y) / d) * (60 - d) / 40; }
    }
    const want = w.pickups.find((q) => q.active && q.kind === 'chest') ?? w.beacon ?? w.gems.find((g) => g.active);
    if (want) { const d = Math.hypot(want.x - p.x, want.y - p.y) || 1; x += (want.x - p.x) / d * 0.7; y += (want.y - p.y) / d * 0.7; }
    const n = Math.max(1, Math.hypot(x, y));
    if (god) p.safe = 1;
    w.step(dt, x / n, y / n, 360, 700);
    for (const event of w.events) if (event.kind === 'chest') w.openChest();
    w.events.length = 0;
    while (w.pendingChoices > 0) {
      const offers = w.build.offers(w.random);
      const score = (id: UpgradeId) => (id === 'rest' ? 0 : (w.build.level(id) > 0 ? 2 : 1) + (WEAPONS.some((q) => q.id === id) ? 0.5 : 0));
      w.choose([...offers].sort((a, b) => score(b) - score(a))[0]);
    }
  }
  return w;
}

describe('content', () => {
  it('matches the design targets', () => {
    expect([CHARACTERS.length, STAGES.length, WEAPONS.length, PASSIVES.length]).toEqual([4, 3, 10, 10]);
    expect(WEAPONS.filter((w) => w.evolution)).toHaveLength(8);
    expect(ACHIEVEMENTS).toHaveLength(20);
    expect(World.length).toBeDefined();
    for (const weapon of WEAPONS) expect(weapon.ups).toHaveLength(7);
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(20);
  });
});

describe('every weapon', () => {
  it.each(WEAPONS.map((w) => w.id))('%s defeats enemies, plain and evolved', (id) => {
    for (const evolved of [false, true]) {
      if (evolved && !WEAPONS.find((w) => w.id === id)!.evolution) continue;
      const w = new World({ seed: 3 });
      w.build.levels.clear();
      w.build.levels.set(id, 8);
      if (evolved) w.build.evolved.add(id);
      w.player.safe = 1e9;
      for (let i = 0; i < 1800; i++) {
        w.step(1 / 30, Math.cos(i / 40), Math.sin(i / 40), 360, 700);
        w.events.length = 0;
      }
      expect(w.kills, `${id} ${evolved}`).toBeGreaterThan(5);
    }
  });
});

describe('full runs', () => {
  it('an unhurt player reaches and beats every boss', () => {
    for (const stage of STAGES) {
      const w = play({ stage: stage.id, seed: 11 }, RUN.length + 600, true);
      console.log(stage.id, w.outcome, Math.round(w.elapsed), 'level', w.experience.level, 'kills', w.kills, 'elites', w.elites, 'beacons', w.beaconsLit, 'evo', w.evolutions);
      expect(w.outcome).toBe('won');
    }
  }, 120000);
  it('reports how long a simple bot survives', () => {
    for (const character of CHARACTERS) {
      const times = [1, 2, 3].map((seed) => play({ character: character.id, seed }, RUN.length + 300));
      console.log(character.id, times.map((w) => `${w.outcome} ${Math.round(w.elapsed)}s L${w.experience.level}`).join(' | '));
    }
  }, 120000);
});
