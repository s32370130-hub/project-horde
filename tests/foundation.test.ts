import { describe, expect, it } from 'vitest';
import { keyVector, stickVector } from '../src/utils/direction';
import { computeView } from '../src/utils/scaling';

describe('screen scaling', () => {
  it('gives 3 screen pixels per game pixel on a 1080px-wide phone', () => {
    const view = computeView(1080 / 2.75, 2000 / 2.75, 2.75, 360);
    expect(view.width).toBeGreaterThanOrEqual(359);
    expect(view.width).toBeLessThanOrEqual(360);
    expect(view.cssZoom * 2.75).toBeCloseTo(3);
  });
  it('never goes below 1x on a tiny screen', () => {
    expect(computeView(100, 100, 1, 360).cssZoom).toBe(1);
  });
});

describe('movement input', () => {
  it('ignores tiny thumb movements', () => {
    expect(stickVector(2, 2, 40, 0.15)).toEqual({ x: 0, y: 0 });
  });
  it('never exceeds full speed', () => {
    const far = stickVector(300, 400, 40, 0.15);
    expect(Math.hypot(far.x, far.y)).toBeCloseTo(1);
    const diagonal = keyVector(false, true, false, true);
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
  });
  it('cancels opposite keys', () => {
    expect(keyVector(true, true, false, false)).toEqual({ x: 0, y: 0 });
  });
});
