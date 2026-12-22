/** Finds nearby things without comparing every pair. Allocates nothing while running. */
export class SpatialGrid {
  private static readonly BUCKETS = 1024;
  private readonly head = new Int32Array(SpatialGrid.BUCKETS);
  private readonly next: Int32Array;
  private readonly seen: Int32Array;
  private stamp = 0;

  constructor(capacity: number, private readonly cellSize: number) {
    this.next = new Int32Array(capacity);
    this.seen = new Int32Array(capacity);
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

  /** Calls back once for every item in the cells touched by a circle. */
  query(x: number, y: number, radius: number, visit: (index: number) => void): void {
    const stamp = ++this.stamp;
    const size = this.cellSize;
    for (let cx = Math.floor((x - radius) / size); cx <= Math.floor((x + radius) / size); cx++) {
      for (let cy = Math.floor((y - radius) / size); cy <= Math.floor((y + radius) / size); cy++) {
        for (let i = this.head[this.bucket(cx, cy)]; i !== -1; i = this.next[i]) {
          if (this.seen[i] === stamp) continue;
          this.seen[i] = stamp;
          visit(i);
        }
      }
    }
  }

  private bucket(cx: number, cy: number): number {
    return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & (SpatialGrid.BUCKETS - 1);
  }
}
