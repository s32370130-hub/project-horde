import { BOLT } from '../config/balance';
import type { EnemyType } from '../data/enemies';
import { Build } from './build';
import type { Enemy, Horde } from './horde';

export interface Bolt {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  damage: number;
  area: number;
}

export interface Hit {
  enemyX: number;
  enemyY: number;
  type: EnemyType;
  amount: number;
  killed: boolean;
}

/** W02: fires a bolt at the nearest enemy on screen, on its own timer. */
export class Weapon {
  readonly bolts: Bolt[] = Array.from({ length: BOLT.maxAlive }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, damage: 0, area: 1 }));
  private cooldown = 0;

  constructor(private readonly build: Build = new Build()) {}

  step(seconds: number, horde: Horde, px: number, py: number, halfW: number, halfH: number): { fired: boolean; hits: Hit[] } {
    this.cooldown = Math.max(0, this.cooldown - seconds);
    const fired = this.cooldown === 0 && this.fire(horde, px, py, halfW, halfH);
    const hits: Hit[] = [];
    for (const bolt of this.bolts) {
      if (!bolt.active) continue;
      bolt.x += bolt.vx * seconds;
      bolt.y += bolt.vy * seconds;
      bolt.life -= seconds;
      if (bolt.life <= 0) {
        bolt.active = false;
        continue;
      }
      const target = horde.enemies.find((e) => e.active && Math.hypot(e.x - bolt.x, e.y - bolt.y) <= e.type.radius + BOLT.radius * bolt.area);
      if (!target) continue;
      bolt.active = false;
      const push = BOLT.knockback / BOLT.speed;
      const { x, y, type } = target;
      const killed = horde.damage(target, bolt.damage, bolt.vx * push, bolt.vy * push);
      hits.push({ enemyX: x, enemyY: y, type, amount: bolt.damage, killed });
    }
    return { fired, hits };
  }

  /** One bolt each at the nearest creatures; spare bolts fan out around the nearest. */
  private fire(horde: Horde, px: number, py: number, halfW: number, halfH: number): boolean {
    const distance = (e: Enemy) => Math.hypot(e.x - px, e.y - py);
    const targets = horde.enemies
      .filter((e) => e.active && Math.abs(e.x - px) <= halfW && Math.abs(e.y - py) <= halfH)
      .sort((a, b) => distance(a) - distance(b));
    if (targets.length === 0) return false;
    const stats = this.build.boltStats();
    let fired = 0;
    for (let i = 0; i < stats.amount; i++) {
      const bolt = this.bolts.find((b) => !b.active);
      if (!bolt) break;
      const target = targets[i] ?? targets[0];
      const spread = targets[i] ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.22;
      const angle = Math.atan2(target.y - py, target.x - px) + spread;
      Object.assign(bolt, {
        active: true, x: px, y: py,
        vx: Math.cos(angle) * BOLT.speed, vy: Math.sin(angle) * BOLT.speed,
        life: BOLT.lifeSeconds, damage: stats.damage, area: stats.area,
      });
      fired++;
    }
    if (fired > 0) this.cooldown = stats.cooldown;
    return fired > 0;
  }
}
