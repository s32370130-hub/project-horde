import { CHARACTERS, type CharacterId } from '../data/characters';
import { ACHIEVEMENTS, BOONS, boonCost, type Achievement, type BoonId, type Totals } from '../data/meta';
import { STAGES, type StageId } from '../data/stages';
import { WEAPONS, type WeaponId } from '../data/upgrades';

export type SettingName = 'sound' | 'music' | 'shake' | 'numbers';

export interface SaveData {
  version: 1;
  coins: number;
  boons: Partial<Record<BoonId, number>>;
  achieved: string[];
  totals: Totals;
  settings: Record<SettingName, boolean>;
  lastCharacter: CharacterId;
  lastStage: StageId;
}

export const SAVE_KEY = 'project-horde-save';

export const newSave = (): SaveData => ({
  version: 1,
  coins: 0,
  boons: {},
  achieved: [],
  totals: { runs: 0, kills: 0, elites: 0, bosses: 0, beacons: 0, evolutions: 0, coins: 0, bestTime: 0, bestLevel: 1, wins: {} },
  settings: { sound: true, music: true, shake: true, numbers: true },
  lastCharacter: 'wren',
  lastStage: 'quay',
});

const count = (value: unknown, max = 1e9): number => (typeof value === 'number' && value > 0 ? Math.min(max, Math.floor(value)) : 0);

/** Reads any text into a valid save. Unknown or damaged fields fall back to defaults. */
export function parseSave(text: string | null): SaveData | null {
  let raw: Partial<SaveData>;
  try {
    raw = JSON.parse(text ?? '') as Partial<SaveData>;
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object' || raw.version !== 1) return null;
  const data = newSave();
  data.coins = count(raw.coins);
  for (const boon of BOONS) data.boons[boon.id] = count(raw.boons?.[boon.id], boon.max);
  data.achieved = ACHIEVEMENTS.map((a) => a.id).filter((id) => Array.isArray(raw.achieved) && raw.achieved.includes(id));
  const totals = raw.totals;
  for (const key of ['runs', 'kills', 'elites', 'bosses', 'beacons', 'evolutions', 'coins', 'bestTime', 'bestLevel'] as const) {
    data.totals[key] = count(totals?.[key]);
  }
  for (const stage of STAGES) data.totals.wins[stage.id] = count(totals?.wins?.[stage.id]);
  for (const name of Object.keys(data.settings) as SettingName[]) {
    if (typeof raw.settings?.[name] === 'boolean') data.settings[name] = raw.settings[name];
  }
  if (CHARACTERS.some((c) => c.id === raw.lastCharacter)) data.lastCharacter = raw.lastCharacter!;
  if (STAGES.some((s) => s.id === raw.lastStage)) data.lastStage = raw.lastStage!;
  return data;
}

function read(): SaveData {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    const loaded = parseSave(text);
    if (loaded) return loaded;
    // Keep an unreadable save aside instead of silently destroying it.
    if (text) localStorage.setItem(`${SAVE_KEY}-damaged`, text);
  } catch {
    // Storage blocked: progress lasts until the page closes.
  }
  return newSave();
}

export let save: SaveData = read();

export function persist(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Still kept in memory.
  }
}

export function replaceSave(data: SaveData): void {
  save = data;
  persist();
}

const rewards = <T>(pick: (u: NonNullable<Achievement['unlock']>) => T | undefined): T[] =>
  ACHIEVEMENTS.filter((a) => save.achieved.includes(a.id) && a.unlock).map((a) => pick(a.unlock!)).filter((v): v is T => v !== undefined);

export const unlockedWeapons = (): Set<WeaponId> => {
  const locked = new Set(ACHIEVEMENTS.map((a) => a.unlock?.weapon));
  return new Set([...WEAPONS.map((w) => w.id).filter((id) => !locked.has(id)), ...rewards((u) => u.weapon)]);
};
export const unlockedCharacters = (): Set<CharacterId> => new Set<CharacterId>(['wren', ...rewards((u) => u.character)]);
export const unlockedStages = (): Set<StageId> => new Set<StageId>(['quay', ...rewards((u) => u.stage)]);

export interface RunSummary {
  stage: StageId;
  won: boolean;
  time: number;
  level: number;
  kills: number;
  elites: number;
  beacons: number;
  evolutions: number;
  coins: number;
}

/** Adds a finished run to the save. Returns newly earned achievements. */
export function recordRun(run: RunSummary): Achievement[] {
  const t = save.totals;
  // Ending a run at once does not count as having played one.
  if (run.time >= 60) t.runs++;
  t.kills += run.kills;
  t.elites += run.elites;
  t.beacons += run.beacons;
  t.evolutions += run.evolutions;
  t.coins += run.coins;
  t.bestTime = Math.max(t.bestTime, Math.floor(run.time));
  t.bestLevel = Math.max(t.bestLevel, run.level);
  if (run.won) {
    t.bosses++;
    t.wins[run.stage] = (t.wins[run.stage] ?? 0) + 1;
  }
  save.coins += run.coins;
  const earned = ACHIEVEMENTS.filter((a) => !save.achieved.includes(a.id) && a.done(t));
  save.achieved.push(...earned.map((a) => a.id));
  persist();
  return earned;
}

export function buyBoon(id: BoonId): boolean {
  const boon = BOONS.find((b) => b.id === id)!;
  const owned = save.boons[id] ?? 0;
  const cost = boonCost(boon, owned);
  if (owned >= boon.max || save.coins < cost) return false;
  save.coins -= cost;
  save.boons[id] = owned + 1;
  persist();
  return true;
}

export function refundBoons(): void {
  for (const boon of BOONS) {
    for (let level = save.boons[boon.id] ?? 0; level > 0; level--) save.coins += boonCost(boon, level - 1);
  }
  save.boons = {};
  persist();
}
