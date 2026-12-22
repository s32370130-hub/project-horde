/** Finds nearby things without comparing every pair. Allocates nothing while running. */
export class SpatialGrid {
  private static readonly BUCKETS = 1024;
  private readonly head = new Int32Array(SpatialGrid.BUCKETS);
  private readonly next: Int32Array;

  constructor(capacity: number, private readonly cellSize: number) {
    this.next = new Int32Array(capacity);
    this.clear();
  }

  clear(): void {
    this.head.fill(-1);
  }

  insert(index: number, x: number, y: number): void {
    const bucket = this.bucket(Math.floor(x / this.cellSize), Math.floor(y / this.cellSize));
    this.next[index] = this.head[bucket];
    this.head[bucket] = index;
  }

  /** Calls back for items in the 3x3 cells around a point. */
  near(x: number, y: number, visit: (index: number) => void): void {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let i = this.head[this.bucket(cx + dx, cy + dy)]; i !== -1; i = this.next[i]) visit(i);
      }
    }
  }

  private bucket(cx: number, cy: number): number {
    return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & (SpatialGrid.BUCKETS - 1);
  }
}
