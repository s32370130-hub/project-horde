import type { EnemyId } from './enemies';

export interface Wave {
  /** From this minute on. */
  from: number;
  /** Enemies per second. */
  rate: number;
  mix: Partial<Record<EnemyId, number>>;
  /** One-off ring of enemies around the player when the wave starts. */
  ring?: EnemyId;
}

export interface Stage {
  id: 'quay' | 'market' | 'spire';
  name: string;
  about: string;
  floorTint: number;
  floor: 'floor' | 'planks' | 'tiles';
  healthScale: number;
  elites: [EnemyId, EnemyId, EnemyId];
  boss: BossId;
  waves: Wave[];
}

export type BossId = 'tidemother' | 'lampeater' | 'drownedbell';
export interface Boss {
  id: BossId;
  name: string;
  health: number;
  speed: number;
  damage: number;
  radius: number;
  attacks: Array<'slam' | 'volley' | 'charge' | 'summon'>;
  minion: EnemyId;
}

export const BOSSES: Record<BossId, Boss> = {
  tidemother: { id: 'tidemother', name: 'The Tide Mother', health: 9000, speed: 24, damage: 20, radius: 18, attacks: ['slam', 'summon', 'volley'], minion: 'swarmer' },
  lampeater: { id: 'lampeater', name: 'The Lamp Eater', health: 12000, speed: 28, damage: 24, radius: 18, attacks: ['charge', 'volley', 'slam'], minion: 'wisp' },
  drownedbell: { id: 'drownedbell', name: 'The Drowned Bell', health: 16000, speed: 20, damage: 28, radius: 20, attacks: ['volley', 'slam', 'summon', 'charge'], minion: 'bomber' },
};

export const STAGES: Stage[] = [
  { id: 'quay', name: 'Sunken Quay', about: 'Wet cobbles by the black water.', floor: 'floor', floorTint: 0xffffff, healthScale: 1,
    elites: ['walker', 'brute', 'charger'], boss: 'tidemother', waves: [
      { from: 0, rate: 0.9, mix: { swarmer: 3, walker: 1 } },
      { from: 1.5, rate: 1.6, mix: { swarmer: 3, walker: 2 } },
      { from: 4, rate: 2, mix: { swarmer: 4, walker: 3, brute: 1 }, ring: 'swarmer' },
      { from: 6, rate: 2.6, mix: { swarmer: 4, walker: 3, brute: 1, charger: 1 } },
      { from: 8, rate: 3, mix: { walker: 4, spitter: 1, swarmer: 3, splitter: 1 } },
      { from: 9.5, rate: 4.5, mix: { swarmer: 5, mite: 2 }, ring: 'walker' },
      { from: 10, rate: 1.2, mix: { walker: 1 } },
      { from: 11, rate: 3.4, mix: { walker: 3, brute: 2, spitter: 1, charger: 1 } },
      { from: 12, rate: 5.5, mix: { swarmer: 4, walker: 4, brute: 2, shield: 1, splitter: 1 }, ring: 'walker' },
    ] },
  { id: 'market', name: 'Drowned Market', about: 'Rotting boards and restless lights.', floor: 'planks', floorTint: 0xd8b8c8, healthScale: 1.25,
    elites: ['leaper', 'shield', 'bomber'], boss: 'lampeater', waves: [
      { from: 0, rate: 1, mix: { swarmer: 2, wisp: 2 } },
      { from: 1.5, rate: 1.8, mix: { wisp: 2, walker: 2, leaper: 1 } },
      { from: 4, rate: 2.2, mix: { wisp: 3, walker: 2, shield: 1, leaper: 1 }, ring: 'wisp' },
      { from: 6, rate: 2.8, mix: { swarmer: 3, bomber: 1, shield: 2, leaper: 2 } },
      { from: 8, rate: 3.2, mix: { walker: 3, spitter: 2, mender: 1, wisp: 3 } },
      { from: 9.5, rate: 4.6, mix: { mite: 4, wisp: 2 }, ring: 'bomber' },
      { from: 10, rate: 1.3, mix: { wisp: 1 } },
      { from: 11, rate: 3.6, mix: { shield: 3, mender: 1, bomber: 2, charger: 2 } },
      { from: 12, rate: 5.5, mix: { wisp: 4, walker: 3, shield: 2, leaper: 2, spitter: 1 }, ring: 'leaper' },
    ] },
  { id: 'spire', name: 'Bell Spire', about: 'The dead tower where the ink began.', floor: 'tiles', floorTint: 0xffffff, healthScale: 1.55,
    elites: ['shade', 'gazer', 'hulk'], boss: 'drownedbell', waves: [
      { from: 0, rate: 1.1, mix: { swarmer: 2, shade: 2 } },
      { from: 1.5, rate: 2, mix: { shade: 2, walker: 2, charger: 1 } },
      { from: 4, rate: 2.4, mix: { shade: 3, splitter: 2, brute: 1 }, ring: 'shade' },
      { from: 6, rate: 3, mix: { walker: 3, gazer: 1, leaper: 2, mender: 1 } },
      { from: 8, rate: 3.4, mix: { shade: 3, hulk: 1, bomber: 2, spitter: 1 } },
      { from: 9.5, rate: 4.8, mix: { mite: 3, wisp: 3 }, ring: 'shield' },
      { from: 10, rate: 1.4, mix: { shade: 1 } },
      { from: 11, rate: 3.8, mix: { hulk: 2, gazer: 1, shade: 3, mender: 1 } },
      { from: 12, rate: 6, mix: { shade: 4, brute: 2, hulk: 1, gazer: 1, splitter: 2, bomber: 2 }, ring: 'shade' },
    ] },
];
export type StageId = Stage['id'];
export const stageById = (id: StageId): Stage => STAGES.find((s) => s.id === id)!;
