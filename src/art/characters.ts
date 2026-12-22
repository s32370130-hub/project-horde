import { playerFrames } from './sprites';
import type { Frame } from './pixels';

/** The other lamplighters share the drawing, with their own colours. */
const recolour = (map: Record<string, string>): Frame[] =>
  playerFrames.map((frame) => frame.map((row) => [...row].map((p) => map[p] ?? p).join('')));

export const characterSheets: Record<string, Frame[]> = {
  'hero-wren': playerFrames,
  'hero-bram': recolour({ T: 'S', t: 'l', u: 'h', H: 'd', h: 'c', g: 'e' }),
  'hero-tansy': recolour({ T: 'n', t: 'N', u: 'k', H: 'g', h: 'l', g: 'w' }),
  'hero-orrin': recolour({ T: 'r', t: 'j', u: 'i', H: 'l', h: 'h', g: 'x' }),
};
