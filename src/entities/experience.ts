/** Level curve from GAME_MECHANICS: next level costs 5 + 8 x (level - 1). */
export const levelCost = (level: number): number => 5 + 8 * (level - 1);

export class Experience {
  level = 1;
  private current = 0;

  get progress(): number {
    return this.current / levelCost(this.level);
  }

  /** Returns true if at least one level was gained. */
  add(amount: number): boolean {
    const before = this.level;
    this.current += amount;
    while (this.current >= levelCost(this.level)) {
      this.current -= levelCost(this.level);
      this.level++;
    }
    return this.level > before;
  }
}
