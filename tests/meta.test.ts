import { describe, expect, it } from 'vitest';
import { RUN } from '../src/config/balance';
import { ACHIEVEMENTS } from '../src/data/meta';
import { Build } from '../src/entities/build';
import { World } from '../src/entities/world';
import {
  buyBoon, newSave, parseSave, recordRun, refundBoons, replaceSave, save, unlockedCharacters, unlockedStages, unlockedWeapons,
} from '../src/managers/saveManager';

const run = { stage: 'quay' as const, won: true, time: 900, level: 40, kills: 1500, elites: 3, beacons: 2, evolutions: 1, coins: 500 };

describe('saving and unlocking', () => {
  it('rejects damaged saves and cleans odd values', () => {
    expect(parseSave('nonsense')).toBeNull();
    expect(parseSave('{"version":9}')).toBeNull();
    const cleaned = parseSave('{"version":1,"coins":-5,"boons":{"might":999},"achieved":["fake"],"lastStage":"moon"}')!;
    expect([cleaned.coins, cleaned.boons.might, cleaned.achieved.length, cleaned.lastStage]).toEqual([0, 5, 0, 'quay']);
    expect(parseSave(JSON.stringify(newSave()))).toEqual(parseSave(JSON.stringify(parseSave(JSON.stringify(newSave())))));
  });
  it('unlocks content through achievements, once', () => {
    replaceSave(newSave());
    expect([unlockedCharacters().size, unlockedStages().size, unlockedWeapons().size]).toEqual([1, 1, 4]);
    const earned = recordRun(run);
    expect(earned.length).toBeGreaterThan(8);
    expect(unlockedStages().has('market')).toBe(true);
    expect(unlockedWeapons().size).toBe(10);
    expect(unlockedCharacters().size).toBe(4);
    expect(recordRun(run).filter((a) => earned.includes(a))).toEqual([]);
    expect(save.achieved.length).toBeLessThanOrEqual(ACHIEVEMENTS.length);
  });
  it('buys and fully refunds permanent upgrades', () => {
    replaceSave({ ...newSave(), coins: 1000 });
    expect(buyBoon('might')).toBe(true);
    expect(buyBoon('might')).toBe(true);
    expect(save.coins).toBe(1000 - 60 - 120);
    expect(new Build('wren', save.boons).stats('spark').damage).toBe(11);
    refundBoons();
    expect(save.coins).toBe(1000);
  });
});

describe('chests and beacons', () => {
  it('evolves a ready weapon only after minute 7', () => {
    const w = new World({ seed: 1 });
    w.build.levels.set('spark', 8);
    w.build.levels.set('match', 1);
    w.openChest();
    expect(w.evolutions).toBe(0);
    w.elapsed = RUN.chestEvolveAfter;
    expect(w.openChest().title).toBe('Winter Stream');
    expect(w.evolutions).toBe(1);
  });
  it('lights a beacon after standing in it', () => {
    const w = new World({ seed: 1 });
    w.beacon = { x: 0, y: 0, charge: 0 };
    w.player.health = 50;
    for (let i = 0; i < 150; i++) w.step(1 / 30, 0, 0, 360, 700);
    expect([w.beaconsLit, w.beacon]).toEqual([1, null]);
    expect(w.player.health).toBeGreaterThan(50);
  });
});
