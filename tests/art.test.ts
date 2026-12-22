import { describe, expect, it } from 'vitest';
import { PALETTE } from '../src/art/palette';
import { SHEETS } from '../src/art/sprites';

describe('art rules', () => {
  it('stays within the 32-colour palette', () => {
    expect(Object.keys(PALETTE).length).toBeLessThanOrEqual(32);
  });
  it.each(Object.entries(SHEETS))('%s has equal-sized frames using known colours', (_name, frames) => {
    for (const frame of frames) {
      expect(frame.length).toBe(frames[0].length);
      for (const row of frame) {
        expect(row.length).toBe(frames[0][0].length);
        for (const pixel of row) if (pixel !== '.') expect(PALETTE[pixel]).toBeDefined();
      }
    }
  });
});
