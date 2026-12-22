import { GEMS } from '../config/balance';

export interface Gem {
  active: boolean;
  pulled: boolean;
  x: number;
  y: number;
  value: number;
}

export class GemField {
  /** One extra slot holds the large merged gem. */
  readonly gems: Gem[] = Array.from({ length: GEMS.cap + 1 }, () => ({ active: false, pulled: false, x: 0, y: 0, value: 0 }));

  drop(x: number, y: number, value: number): void {
    const merged = this.gems[GEMS.cap];
    let slot = this.gems.find((g, i) => i < GEMS.cap && !g.active);
    if (!slot) {
      if (merged.active) {
        merged.value += value;
        return;
      }
      slot = merged;
    }
    Object.assign(slot, { active: true, pulled: false, x, y, value });
  }

  /** Pulls nearby gems to the player. Returns the XP collected. */
  step(seconds: number, px: number, py: number): number {
    let gained = 0;
    for (const gem of this.gems) {
      if (!gem.active) continue;
      const dx = px - gem.x;
      const dy = py - gem.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= GEMS.pickupRadius) gem.pulled = true;
      if (!gem.pulled) continue;
      const move = GEMS.pullSpeed * seconds;
      if (distance <= Math.max(GEMS.collectRadius, move)) {
        gem.active = false;
        gained += gem.value;
      } else {
        gem.x += (dx / distance) * move;
        gem.y += (dy / distance) * move;
      }
    }
    return gained;
  }
}
