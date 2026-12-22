import { BOLT } from '../config/balance';
import type { EnemyType } from '../data/enemies';
import type { Enemy, Horde } from './horde';

export interface Bolt {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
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
  readonly bolts: Bolt[] = Array.from({ length: BOLT.maxAlive }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 }));
  private cooldown = 0;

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
      const target = horde.enemies.find((e) => e.active && Math.hypot(e.x - bolt.x, e.y - bolt.y) <= e.type.radius + BOLT.radius);
      if (!target) continue;
      bolt.active = false;
      const push = BOLT.knockback / BOLT.speed;
      const { x, y, type } = target;
      const killed = horde.damage(target, BOLT.damage, bolt.vx * push, bolt.vy * push);
      hits.push({ enemyX: x, enemyY: y, type, amount: BOLT.damage, killed });
    }
    return { fired, hits };
  }

  private fire(horde: Horde, px: number, py: number, halfW: number, halfH: number): boolean {
    let nearest: Enemy | null = null;
    let best = Infinity;
    for (const enemy of horde.enemies) {
      if (!enemy.active || Math.abs(enemy.x - px) > halfW || Math.abs(enemy.y - py) > halfH) continue;
      const distance = Math.hypot(enemy.x - px, enemy.y - py);
      if (distance < best) {
        best = distance;
        nearest = enemy;
      }
    }
    const bolt = this.bolts.find((b) => !b.active);
    if (!nearest || !bolt) return false;
    const angle = Math.atan2(nearest.y - py, nearest.x - px);
    Object.assign(bolt, { active: true, x: px, y: py, vx: Math.cos(angle) * BOLT.speed, vy: Math.sin(angle) * BOLT.speed, life: BOLT.lifeSeconds });
    this.cooldown = BOLT.cooldownSeconds;
    return true;
  }
}
