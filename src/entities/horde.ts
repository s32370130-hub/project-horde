import { EFFECTS, SPAWN } from '../config/balance';
import { ENEMIES, type EnemyType } from '../data/enemies';
import { SpatialGrid } from '../utils/spatialGrid';

export interface Enemy {
  active: boolean;
  type: EnemyType;
  x: number;
  y: number;
  health: number;
  /** Seconds left of the white hit flash. */
  flash: number;
}

/** Enemy rules only: no drawing here. Slots are reused instead of created anew. */
export class Horde {
  readonly enemies: Enemy[];
  count = 0;
  private spawnTimer = 0;
  private readonly grid: SpatialGrid;

  constructor(private readonly random: () => number, capacity: number = SPAWN.cap) {
    this.enemies = Array.from({ length: capacity }, () => ({ active: false, type: ENEMIES.swarmer, x: 0, y: 0, health: 0, flash: 0 }));
    this.grid = new SpatialGrid(capacity, 24);
  }

  /** Stress test: fills every free slot, on screen or just outside it. */
  fill(px: number, py: number, halfW: number, halfH: number, onScreen: boolean): void {
    while (this.count < this.enemies.length) {
      const before = this.count;
      this.spawn(px, py, halfW, halfH);
      if (this.count === before) return;
    }
    if (!onScreen) return;
    for (const enemy of this.enemies) {
      enemy.x = px + (this.random() * 2 - 1) * halfW;
      enemy.y = py + (this.random() * 2 - 1) * halfH;
    }
  }

  /** Moves and spawns enemies. Returns the strongest contact damage this step. */
  step(seconds: number, elapsed: number, px: number, py: number, playerRadius: number, halfW: number, halfH: number): number {
    this.spawnTimer -= seconds;
    if (this.spawnTimer <= 0) {
      this.spawnTimer += SPAWN.interval;
      const wave = SPAWN.startCount + Math.floor(elapsed / SPAWN.growEverySeconds);
      for (let i = 0; i < wave; i++) this.spawn(px, py, halfW, halfH);
    }

    this.grid.clear();
    let damage = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (!enemy.active) continue;
      enemy.flash = Math.max(0, enemy.flash - seconds);
      let dx = px - enemy.x;
      let dy = py - enemy.y;
      if (Math.abs(dx) > halfW + SPAWN.leash || Math.abs(dy) > halfH + SPAWN.leash) {
        this.moveToEdge(enemy, px, py, halfW, halfH);
        dx = px - enemy.x;
        dy = py - enemy.y;
      }
      const distance = Math.hypot(dx, dy);
      const reach = enemy.type.radius + playerRadius;
      if (distance > reach - 2) {
        const move = Math.min(enemy.type.speed * seconds, distance);
        enemy.x += (dx / (distance || 1)) * move;
        enemy.y += (dy / (distance || 1)) * move;
      }
      if (distance <= reach) damage = Math.max(damage, enemy.type.damage);
      this.grid.insert(i, enemy.x, enemy.y);
    }
    this.separate();
    return damage;
  }

  /** Hurts and pushes an enemy. Returns true if it died. */
  damage(enemy: Enemy, amount: number, pushX: number, pushY: number): boolean {
    if (!enemy.active) return false;
    enemy.health -= amount;
    enemy.flash = EFFECTS.flashSeconds;
    enemy.x += pushX * enemy.type.knockback;
    enemy.y += pushY * enemy.type.knockback;
    if (enemy.health > 0) return false;
    enemy.active = false;
    this.count--;
    return true;
  }

  private spawn(px: number, py: number, halfW: number, halfH: number): void {
    const enemy = this.enemies.find((e) => !e.active);
    if (!enemy) return;
    enemy.active = true;
    enemy.type = this.random() < SPAWN.walkerShare ? ENEMIES.walker : ENEMIES.swarmer;
    enemy.health = enemy.type.health;
    enemy.flash = 0;
    this.moveToEdge(enemy, px, py, halfW, halfH);
    this.count++;
  }

  /** A random point on a rectangle just outside the screen. */
  private moveToEdge(enemy: Enemy, px: number, py: number, halfW: number, halfH: number): void {
    const w = halfW + SPAWN.margin;
    const h = halfH + SPAWN.margin;
    const along = this.random() * 2 - 1;
    const side = this.random() < 0.5 ? -1 : 1;
    const horizontalEdge = this.random() * (w + h) < w;
    enemy.x = px + (horizontalEdge ? along * w : side * w);
    enemy.y = py + (horizontalEdge ? side * h : along * h);
  }

  /** Nudges overlapping enemies apart so they do not stack into one. */
  private separate(): void {
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (!a.active) continue;
      this.grid.near(a.x, a.y, (j) => {
        if (j <= i) return;
        const b = this.enemies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minimum = a.type.radius + b.type.radius;
        const squared = dx * dx + dy * dy;
        if (squared >= minimum * minimum) return;
        const distance = Math.sqrt(squared);
        const push = (minimum - distance) * 0.25;
        const nx = distance ? dx / distance : 1;
        const ny = distance ? dy / distance : 0;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      });
    }
  }
}
