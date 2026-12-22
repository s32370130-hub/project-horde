/** The shared palette (art direction: at most 32 colours). One letter per colour. */
export const PALETTE: Record<string, string> = {
  k: '#0b0d17', // near black
  // floor
  a: '#111527', b: '#171c31', c: '#1e2440', d: '#262d4c',
  // lamplighter
  h: '#3a2a3f', H: '#5b3f55', // hat
  s: '#e8b48a', S: '#b9775f', // skin
  t: '#1f6f6a', T: '#2f9c8d', // coat
  u: '#144a50', // coat shade
  l: '#6b4a32', // leather and pole
  g: '#f2b84b', G: '#ffe79a', // lantern light
  // ink creatures
  i: '#1a1030', I: '#2e1d52', j: '#46307a',
  r: '#8a67c9', // rim
  e: '#d9fff2', // eyes
  // warning (enemy attacks only) and nature
  m: '#ff3d6e', M: '#a8234a', n: '#7fd37f', N: '#3c7a4a',
  // bolt
  w: '#ffffff', x: '#9ff3ff', y: '#3fb8e8', z: '#2463b0',
};
