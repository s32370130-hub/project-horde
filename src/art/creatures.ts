import { blank, outline, place, toFrame, type Frame } from './pixels';

/** Two-step walk made from one drawing: standing, then squashed by a pixel. */
function walk(body: Frame, width: number, height: number, rim = 'r'): Frame[] {
  const left = Math.floor((width - body[0].length) / 2);
  const top = height - body.length - 1;
  const squash = body.filter((_, i) => i !== Math.floor(body.length * 0.6));
  const sway = body.map((row, i) => (i >= body.length - 2 ? `.${row.slice(0, -1)}` : row));
  return [body, squash, sway, squash].map((rows) => outline(place(width, height, [[rows, left, top + body.length - rows.length]]), rim));
}

// Every creature is ink: dark body, violet rim, pale eyes. Shape tells them apart.
const brute: Frame = [
  '......jjjjjj......',
  '....jjIIIIIIjj....',
  '...jIIeeIIeeIIj...',
  '.jjjIIIIIIIIIIjjj.',
  'jIIIIIIiiiiIIIIIIj',
  'jIIIIIIIIIIIIIIIIj',
  'jIIjIIIIIIIIIIjIIj',
  'jIIjIIIIIIIIIIjIIj',
  'jIIjIIIIIIIIIIjIIj',
  'iiii.IIIIIIII.iiii',
  '.....IIIjjIII.....',
  '....IIII..IIII....',
  '....iiii..iiii....',
];
const spitter: Frame = [
  '....jjjj....',
  '...jIIIIj...',
  '..jIeIIeIj..',
  '..jIIIIIIj..',
  '..jImmmmIj..',
  '..jImMMmIj..',
  '...jIIIIj...',
  '..jIIIIIIj..',
  '.jIIIIIIIIj.',
  'jIIIIIIIIIIj',
  'iiiiiiiiiiii',
];
const charger: Frame = [
  'r............r',
  'rr..........rr',
  '.rr.jjjjjj.rr.',
  '..rjIIIIIIjr..',
  '..jIemIImeIj..',
  '.jIIIIIIIIIIj.',
  '.jIIIiiiiIIIj.',
  '..jIIIIIIIIj..',
  '..II.II.II.I..',
  '..i..i..i..i..',
];
const splitter: Frame = [
  '..jjj..jjj..',
  '.jIeIjjIeIj.',
  '.jIIIjjIIIj.',
  '..jIIIIIIj..',
  '.jIIIIIIIIj.',
  'jIIIIijIIIIj',
  'jIIIIijIIIIj',
  'jIIIIijIIIIj',
  '.jIIIijIIIj.',
  '..iii..iii..',
];
const mite: Frame = ['.j....j.', '..jjjj..', '.jeIIej.', 'jIIIIIIj', '.i.ii.i.'];
const shield: Frame = [
  '....jjjj......',
  '...jIIIIj.....',
  '...jeIIej.ddd.',
  '..jIIIIIjdcccd',
  '.jIIIIIIjdcwcd',
  '.jIIIIIIjdcwcd',
  '.jIIIIIIjdcwcd',
  '..jIIIIIjdcccd',
  '..jIIIIj..ddd.',
  '..II..II......',
  '..ii..ii......',
];
const wisp: Frame = [
  '.....jj.....',
  '....jIIj....',
  '...jIIIIj...',
  '..jIeIIeIj..',
  '..jIIIIIIj..',
  '...jIIIIj...',
  '....jIIj....',
  '...jI.j.....',
  '..j...j.....',
];
const leaper: Frame = [
  '.jj......jj.',
  'jeej....jeej',
  'jIIjjjjjjIIj',
  '.jIIIIIIIIj.',
  'j.jIImmIIj.j',
  'IjjIIIIIIjjI',
  'I.jIIIIIIj.I',
  'II.j....j.II',
  'iii......iii',
];
const bomber: Frame = [
  '......gG....',
  '.....l......',
  '...jjjjjj...',
  '..jIIIIIIj..',
  '.jImmIImmIj.',
  '.jIIIIIIIIj.',
  '.jIgIgIgIgj.',
  '..jIIIIIIj..',
  '...jjjjjj...',
  '...ii..ii...',
];
const mender: Frame = [
  '....jjjj....',
  '...jIIIIj...',
  '...jeIIej...',
  '...jIIIIj...',
  '..jIInnIIj..',
  '..jInnnnIj..',
  '.jIIInnIIIj.',
  '.jIIIIIIIIj.',
  'jIIIIIIIIIIj',
  'jiiiiiiiiiij',
];
const shade: Frame = [
  '....rrrr....',
  '...rjjjjr...',
  '..rjeeeejr..',
  '..rjjIIjjr..',
  '.rjIIIIIIjr.',
  'rj.jIIIIj.jr',
  'r..jIIIIj..r',
  '...jIjjIj...',
  '...j.j.j.j..',
  '.....j...j..',
];
const gazer: Frame = [
  '.....jjjjjj.....',
  '...jjIIIIIIjj...',
  '..jIIeeeeeeIIj..',
  '.jIIeeemmeeeIIj.',
  '.jIIeemmmmeeIIj.',
  '.jIIeeemmeeeIIj.',
  '..jIIeeeeeeIIj..',
  '...jjIIIIIIjj...',
  '..j..jjjjjj..j..',
  '.j...j....j...j.',
  '.j..j......j..j.',
];
const hulk: Frame = [
  '.......jjjj.......',
  '......jIeeIj......',
  '...jjjjIIIIjjjj...',
  '..jIIIIIIIIIIIIj..',
  '.jIIIIImIImIIIIIj.',
  'jIIIIIIImmIIIIIIIj',
  'jIIjIIIIIIIIIIjIIj',
  'jIIjIIIIIIIIIIjIIj',
  'jIIjIIIIIIIIIIjIIj',
  'jIIj.IIIIIIII.jIIj',
  'jjj..IIIjjIII..jjj',
  '....jIII..IIIj....',
  '....iiii..iiii....',
];

export const creatureSheets: Record<string, Frame[]> = {
  brute: walk(brute, 22, 16),
  spitter: walk(spitter, 16, 14),
  charger: walk(charger, 18, 14),
  splitter: walk(splitter, 16, 14),
  mite: walk(mite, 10, 8),
  shield: walk(shield, 18, 14),
  wisp: walk(wisp, 16, 12),
  leaper: walk(leaper, 16, 12),
  bomber: walk(bomber, 16, 14),
  mender: walk(mender, 16, 14),
  shade: walk(shade, 16, 14),
  gazer: walk(gazer, 20, 14),
  hulk: walk(hulk, 22, 16),
};

// ---- Bosses, 48x48, built from shapes ----
function disc(grid: string[][], cx: number, cy: number, rx: number, ry: number, colour: string): void {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[0].length; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) grid[y][x] = colour;
    }
  }
}

function boss(draw: (grid: string[][], step: number) => void): Frame[] {
  return [0, 1, 2, 3].map((step) => {
    const grid = blank(48, 48);
    draw(grid, step % 2);
    return outline(toFrame(grid), 'r');
  });
}

export const bossSheets: Record<string, Frame[]> = {
  tidemother: boss((g, s) => {
    for (let i = 0; i < 6; i++) disc(g, 6 + i * 7, 39 + ((i + s) % 2) * 3, 3, 7, 'I');
    disc(g, 23.5, 25, 19, 16 - s, 'I');
    disc(g, 23.5, 17, 11, 9, 'j');
    disc(g, 17, 24, 4, 3, 'e');
    disc(g, 30, 24, 4, 3, 'e');
    disc(g, 17, 24, 1, 2, 'm');
    disc(g, 30, 24, 1, 2, 'm');
    disc(g, 23.5, 33, 9, 3 + s, 'i');
  }),
  lampeater: boss((g, s) => {
    disc(g, 23.5, 28, 20, 17, 'I');
    for (const side of [-1, 1]) {
      disc(g, 23.5 + side * 16, 12 + s, 4, 10, 'j');
      disc(g, 23.5 + side * 9, 20, 3, 3, 'm');
    }
    disc(g, 23.5, 33, 14, 7 + s, 'i');
    for (let x = 12; x < 36; x += 4) disc(g, x, 28 - s, 1.2, 2.5, 'w');
    disc(g, 23.5, 34, 4, 3 + s, 'g');
    disc(g, 23.5, 34, 2, 1.5, 'G');
  }),
  drownedbell: boss((g, s) => {
    disc(g, 23.5, 8, 5, 5, 'd');
    disc(g, 23.5, 24, 14, 16, 'd');
    for (let y = 24; y < 40; y++) for (let x = 23 - (y - 8) / 2; x <= 24 + (y - 8) / 2; x++) g[y][Math.round(x)] = 'd';
    disc(g, 23.5, 39, 21, 4, 'c');
    disc(g, 18, 24, 3, 4, 'e');
    disc(g, 30, 24, 3, 4, 'e');
    disc(g, 18, 25, 1, 2, 'm');
    disc(g, 30, 25, 1, 2, 'm');
    disc(g, 23.5 + (s ? 5 : -5), 44, 4, 3, 'I');
    for (let i = 0; i < 4; i++) disc(g, 8 + i * 10, 40 + ((i + s) % 2) * 3, 2, 5, 'I');
  }),
};
