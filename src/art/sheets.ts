import { characterSheets } from './characters';
import { bossSheets, creatureSheets } from './creatures';
import { iconSheets } from './icons';
import { itemSheets } from './items';
import { melt, type Frame } from './pixels';
import { BASE_SHEETS } from './sprites';

const living: Record<string, Frame[]> = { ...creatureSheets, ...bossSheets };
const deaths = Object.fromEntries(Object.entries(creatureSheets).map(([name, frames]) =>
  [`${name}-death`, [0, 1, 2, 3].map((step) => melt(frames[0], step))]));

/** Every drawing in the game, by texture name. */
export const SHEETS: Record<string, Frame[]> = { ...BASE_SHEETS, ...living, ...deaths, ...itemSheets, ...iconSheets, ...characterSheets };
