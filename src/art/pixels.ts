/** A sprite is a list of text rows; each letter is a palette colour, "." is empty. */
export type Frame = string[];

export function blank(width: number, height: number): string[][] {
  return Array.from({ length: height }, () => Array<string>(width).fill('.'));
}

export const toFrame = (grid: string[][]): Frame => grid.map((row) => row.join(''));

/** Places rows onto a larger empty frame. */
export function place(width: number, height: number, parts: Array<[Frame, number, number]>): Frame {
  const grid = blank(width, height);
  for (const [rows, left, top] of parts) {
    rows.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel !== '.' && grid[top + y]?.[left + x] !== undefined) grid[top + y][left + x] = pixel;
      });
    });
  }
  return toFrame(grid);
}

/** Draws a one-pixel outline around the shape. */
export function outline(frame: Frame, colour: string): Frame {
  return frame.map((row, y) =>
    [...row].map((pixel, x) => {
      if (pixel !== '.') return pixel;
      const touches = [frame[y - 1]?.[x], frame[y + 1]?.[x], row[x - 1], row[x + 1]]
        .some((n) => n !== undefined && n !== '.' && n !== colour);
      return touches ? colour : '.';
    }).join(''));
}

/** Death animation: the creature collapses into a spreading, thinning puddle. */
export function melt(frame: Frame, step: number): Frame {
  const height = frame.length;
  const width = frame[0].length;
  const grid = blank(width, height);
  const squash = [0.7, 0.45, 0.22, 0.12][step];
  const spread = [1.1, 1.25, 1.35, 1.4][step];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sy = Math.round(height - 1 - (height - 1 - y) / squash);
      const sx = Math.round((x - (width - 1) / 2) / spread + (width - 1) / 2);
      const pixel = frame[sy]?.[sx] ?? '.';
      const gone = step >= 2 && (x * 7 + y * 3) % (6 - step) === 0;
      if (pixel !== '.' && !gone) grid[y][x] = pixel;
    }
  }
  return toFrame(grid);
}
