import { blank, melt, outline, place, toFrame, type Frame } from './pixels';

// ---- Lamplighter, 24x32 ----
const hat: Frame = [
  '.....hhhhhh.....',
  '....hHHHHHHh....',
  '....hHHHHHHh....',
  '....hggggggh....',
  'hhhhHHHHHHHHhhhh',
  '.hhhhhhhhhhhhhh.',
];
const face: Frame = [
  'SssssssS',
  'sksssksS',
  'sssssssS',
  '.SssssS.',
];
const coat: Frame = [
  '...TTllTT...',
  '..TTTulTTT..',
  '.TTTTulTTTt.',
  '.TtTTulTTtt.',
  'ttlllglllltt',
  '.ttTTuuTTtt.',
  '.tTTTuuTTTt.',
  'ttTTtuutTTtt',
  'uttttuuttttu',
];
const pole: Frame = ['l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l'];
const lantern: Frame = [
  '.lll.',
  'lgGgl',
  'gGwGg',
  'lgGgl',
  '.lll.',
];
const legs: Frame[] = [
  ['.uu....uu.', '.ll....ll.', 'kkk....kkk'],
  ['..uu..uu..', '..ll..kkk.', '.kkk......'],
  ['...uuuu...', '...llll...', '..kkkkkk..'],
  ['..uu..uu..', '.kkk..ll..', '......kkk.'],
];

export const playerFrames: Frame[] = legs.map((leg, i) => {
  const bob = i % 2 === 1 ? 1 : 0;
  return place(24, 32, [
    [pole, 19, 9 + bob],
    [lantern, 17, 5 + bob],
    [face, 6, 9 + bob],
    [hat, 2, 3 + bob],
    [coat, 4, 13 + bob],
    [['ss'], 16, 19 + bob],
    [leg, 5, 22 + bob],
  ]);
});

// ---- Swarmer: a small hopping ink blot, 16x16 ----
const blob: Frame[] = [
  [
    '....jjjj....',
    '..jjIIIIjj..',
    '.jIIIIIIIIj.',
    'jIeeIIIIeeIj',
    'jIekIIIIkeIj',
    'jIIIIiiIIIIj',
    '.jIIIIIIIIj.',
    '..ijjiijji..',
    '..i..ii..i..',
  ],
  [
    '...jjjjjj...',
    '.jjIIIIIIjj.',
    'jIIIIIIIIIIj',
    'jIeeIIIIeeIj',
    'jIekIIIIkeIj',
    'jIIIiiiiIIIj',
    'jjIIIIIIIIjj',
    '.iijj..jjii.',
  ],
];
export const swarmerFrames: Frame[] = [0, 1, 0, 1].map((shape, i) =>
  outline(place(16, 16, [[blob[shape], 2, [5, 7, 3, 7][i]]]), 'r'));

// ---- Walker: a hunched ink figure, 20x24 ----
const torso: Frame = [
  '.....jjjj.....',
  '....jIIIIj....',
  '...jIIIIIIj...',
  '...jeeIIeej...',
  '...jIIIIIIj...',
  '..jjIIiiIIjj..',
  '.jIIIIIIIIIIj.',
  'jIIjIIIIIIjIIj',
  'jIj.IIIIII.jIj',
  'jIj.IIiiII.jIj',
  'iI..jIIIIj..Ii',
  'i...jIIIIj...i',
];
const feet: Frame[] = [
  ['.II....II.', '.Ij....jI.', 'iii....iii'],
  ['..II..II..', '..Ij..iii.', '.iii......'],
  ['...IIII...', '...IjjI...', '..iiiiii..'],
  ['..II..II..', '.iii..jI..', '......iii.'],
];
export const walkerFrames: Frame[] = feet.map((foot, i) =>
  outline(place(20, 24, [[torso, 3, 6 + (i % 2)], [foot, 5, 18 + (i % 2)]]), 'r'));

export const swarmerDeath: Frame[] = [0, 1, 2, 3].map((s) => melt(swarmerFrames[0], s));
export const walkerDeath: Frame[] = [0, 1, 2, 3].map((s) => melt(walkerFrames[0], s));

// ---- Bolt: a cold spark flying to the right, 14x7 ----
export const boltFrames: Frame[] = [
  ['..............', '......zyyy....', '...zzyyxxxxy..', '.z.zyyxxwwwwx.', '...zzyyxxxxy..', '......zyyy....', '..............'],
  ['..............', '.....zzyyy....', '..z.zyyxxxxy..', '....zyxxwwwwx.', '..z.zyyxxxxy..', '.....zzyyy....', '..............'],
  ['..............', '......zyyy....', '....zyyxxxxy..', 'z.zzyyxxwwwwx.', '....zyyxxxxy..', '......zyyy....', '..............'],
];
export const impactFrames: Frame[] = [2, 4, 6, 7].map((radius, step) => {
  const grid = blank(16, 16);
  const ray = ['w', 'x', 'y', 'z'][step];
  for (let a = 0; a < 8; a++) {
    for (let r = step; r <= radius; r++) {
      const x = Math.round(7.5 + Math.cos((a * Math.PI) / 4) * r);
      const y = Math.round(7.5 + Math.sin((a * Math.PI) / 4) * r);
      if (grid[y]?.[x] !== undefined) grid[y][x] = ray;
    }
  }
  return toFrame(grid);
});

// ---- XP gems, 7x9: small, medium, merged ----
const gem = (light: string, mid: string, dark: string): Frame =>
  outline([
    '.......',
    `...${light}...`,
    `..${light}${light}${mid}..`,
    `.${light}${light}${mid}${mid}${mid}.`,
    `.${mid}${mid}${mid}${mid}${dark}.`,
    `..${mid}${mid}${dark}..`,
    `...${dark}...`,
    '.......',
    '.......',
  ], 'k');
export const gemFrames: Frame[] = [gem('x', 'y', 'z'), gem('e', 'T', 'u'), gem('G', 'g', 'l')];

// ---- Damage digits 0-9, 5x7 with a dark edge ----
const DIGITS = [
  '111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111',
];
export const digitFrames: Frame[] = DIGITS.map((bits) => {
  const rows = [0, 1, 2, 3, 4].map((y) => [...bits.slice(y * 3, y * 3 + 3)].map((b) => (b === '1' ? 'w' : '.')).join(''));
  return outline(place(5, 7, [[rows, 1, 1]]), 'k');
});

// ---- Floor: wet cobblestones, 64x64, repeats without seams ----
export const floorFrame: Frame = (() => {
  const grid = blank(64, 64);
  for (let y = 0; y < 64; y++) {
    const row = Math.floor(y / 16);
    for (let x = 0; x < 64; x++) {
      const sx = (x + (row % 2) * 8) % 64;
      const stone = Math.floor(sx / 16);
      const u = sx % 16;
      const v = y % 16;
      const corner = (u <= 1 || u >= 14) && (v <= 1 || v >= 14);
      if (u === 0 || v === 0 || corner) grid[y][x] = 'a';
      else if (v === 1 && (stone + row) % 3 === 0) grid[y][x] = 'd';
      else if ((x * 13 + y * 29) % 97 === 0) grid[y][x] = 'c';
      else grid[y][x] = (stone * 3 + row) % 4 === 0 ? 'c' : 'b';
    }
  }
  return toFrame(grid);
})();

// ---- Two more floors, 64x64 ----
const tile = (colour: (x: number, y: number) => string): Frame =>
  toFrame(blank(64, 64).map((row, y) => row.map((_, x) => colour(x, y))));
export const planksFrame: Frame = tile((x, y) => {
  if (y % 12 === 0 || (x + Math.floor(y / 12) * 23) % 64 === 0) return 'k';
  if ((x * 7 + y * 31) % 331 === 0) return 'c';
  return Math.floor(y / 12) % 2 ? 'b' : 'a';
});
export const tilesFrame: Frame = tile((x, y) => {
  if (x % 32 === 0 || y % 32 === 0) return 'k';
  if (Math.abs((x % 32) - 16) + Math.abs((y % 32) - 16) === 8) return 'c';
  return (Math.floor(x / 32) + Math.floor(y / 32)) % 2 ? 'a' : 'i';
});

/** Every animation, by texture name. */
export const BASE_SHEETS: Record<string, Frame[]> = {
  swarmer: swarmerFrames,
  walker: walkerFrames,
  'swarmer-death': swarmerDeath,
  'walker-death': walkerDeath,
  bolt: boltFrames,
  impact: impactFrames,
  floor: [floorFrame],
  planks: [planksFrame],
  tiles: [tilesFrame],
  gem: gemFrames,
  digits: digitFrames,
};
