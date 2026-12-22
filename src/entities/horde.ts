import { SPAWN } from '../config/balance';
import { ENEMIES, type EnemyId } from '../data/enemies';
import { SpatialGrid } from '../utils/spatialGrid';
import type { Enemy } from './types';

/** What enemies need from the world around them. */
export interface HordeContext {
  px: number;
  py: number;
  playerRadius: number;
  halfW: number;
  halfH: number;
  shoot: (x: number, y: number, vx: number, vy: number, damage: number) => void;
}

/** Enemy movement and behaviour only: no drawing. Slots are reused. */
export class Horde {
  readonly enemies: Enemy[];
  count = 0;
  private uid = 0;
  readonly grid: SpatialGrid;

  constructor(private readonly random: () => number, capacity: number = SPAWN.cap) {
    this.enemies = Array.from({ length: capacity }, () => ({
      active: false, uid: 0, type: ENEMIES.swarmer, x: 0, y: 0, health: 0, flash: 0, slow: 0, stun: 0, timer: 0, phase: 0, dirX: 0, dirY: 0, elite: false,
    }));
    this.grid = new SpatialGrid(capacity, 24);
  }

  spawn(id: EnemyId, x: number, y: number, healthScale = 1, elite = false): Enemy | null {
    let enemy = this.enemies.find((e) => !e.active);
    // An elite must always appear, even when the field is full.
    if (!enemy && elite) {
      enemy = this.enemies.find((e) => !e.elite)!;
      this.count--;
    }
    if (!enemy) return null;
    const type = ENEMIES[id];
    Object.assign(enemy, {
      active: true, uid: ++this.uid, type, x, y, elite, flash: -1, slow: 0, stun: 0,
      timer: 1 + this.random() * 2, phase: 0, dirX: 0, dirY: 0,
      health: type.health * healthScale * (elite ? 18 : 1),
    });
    this.count++;
    return enemy;
  }

  remove(enemy: Enemy): void {
    if (!enemy.active) return;
    enemy.active = false;
    this.count--;
  }

  radius(enemy: Enemy): number {
    return enemy.type.radius * (enemy.elite ? 1.8 : 1);
  }

  /** A random point on a rectangle just outside the screen. */
  edgePoint(px: number, py: number, halfW: number, halfH: number): { x: number; y: number } {
    const w = halfW + SPAWN.margin;
    const h = halfH + SPAWN.margin;
    const along = this.random() * 2 - 1;
    const side = this.random() < 0.5 ? -1 : 1;
    const horizontal = this.random() * (w + h) < w;
    return { x: px + (horizontal ? along * w : side * w), y: py + (horizontal ? side * h : along * h) };
  }

  /** Moves enemies. Returns the strongest contact damage this step. */
  step(seconds: number, c: HordeContext, damageScale = 1): number {
    this.grid.clear();
    let contact = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (!enemy.active) continue;
      enemy.flash = Math.max(-1, enemy.flash - seconds);
      enemy.slow = Math.max(0, enemy.slow - seconds);
      let dx = c.px - enemy.x;
      let dy = c.py - enemy.y;
      if (Math.abs(dx) > c.halfW + SPAWN.leash || Math.abs(dy) > c.halfH + SPAWN.leash) {
        Object.assign(enemy, this.edgePoint(c.px, c.py, c.halfW, c.halfH));
        dx = c.px - enemy.x;
        dy = c.py - enemy.y;
      }
      const distance = Math.hypot(dx, dy) || 1;
      const reach = this.radius(enemy) + c.playerRadius;
      if (enemy.stun > 0) enemy.stun -= seconds;
      else this.move(enemy, seconds, c, dx / distance, dy / distance, distance, reach);
      if (distance <= reach && this.solid(enemy)) contact = Math.max(contact, enemy.type.damage * damageScale * (enemy.elite ? 1.4 : 1));
      this.grid.insert(i, enemy.x, enemy.y);
    }
    this.separate();
    return contact;
  }

  /** Shades cannot be touched or hurt while faded. */
  solid(enemy: Enemy): boolean {
    return enemy.type.behaviour !== 'fade' || enemy.phase === 0;
  }

  private move(e: Enemy, seconds: number, c: HordeContext, ux: number, uy: number, distance: number, reach: number): void {
    let speed = e.type.speed * (e.slow > 0 ? 0.5 : 1);
    let vx = ux;
    let vy = uy;
    e.timer -= seconds;
    switch (e.type.behaviour) {
      case 'weave': {
        const sway = Math.sin(e.timer * 4 + e.uid) * 0.9;
        vx = ux - uy * sway;
        vy = uy + ux * sway;
        break;
      }
      case 'spit':
        if (distance < 110) speed *= distance < 80 ? -0.7 : 0;
        if (e.phase === 0 && e.timer <= 0 && distance < 200) {
          e.phase = 1; // Warns before firing.
          e.timer = 0.6;
        } else if (e.phase === 1) {
          speed = 0;
          if (e.timer <= 0) {
            const aim = Math.atan2(uy, ux);
            for (const spread of e.type.id === 'gazer' ? [-0.3, 0, 0.3] : [0]) {
              c.shoot(e.x, e.y, Math.cos(aim + spread) * 80, Math.sin(aim + spread) * 80, e.type.damage);
            }
            e.phase = 0;
            e.timer = 2.8;
          }
        }
        break;
      case 'charge':
      case 'leap': {
        const leap = e.type.behaviour === 'leap';
        if (e.phase === 0 && e.timer <= 0 && distance < (leap ? 100 : 140)) {
          e.phase = 1;
          e.timer = leap ? 0.35 : 0.7;
          e.dirX = ux;
          e.dirY = uy;
        } else if (e.phase === 1) {
          speed = 0;
          if (e.timer <= 0) {
            e.phase = 2;
            e.timer = leap ? 0.3 : 0.8;
          }
        } else if (e.phase === 2) {
          vx = e.dirX;
          vy = e.dirY;
          speed *= leap ? 6 : 4;
          if (e.timer <= 0) {
            e.phase = 0;
            e.timer = 2.5;
          }
        }
        break;
      }
      case 'mend':
        if (distance < 90) speed *= -0.6;
        if (e.timer <= 0) {
          e.timer = 2;
          this.grid.query(e.x, e.y, 48, (i) => {
            const other = this.enemies[i];
            if (other !== e && other.active && !other.elite) other.health = Math.min(other.health + other.type.health * 0.25, other.type.health * 4);
          });
        }
        break;
      case 'fade':
        if (e.timer <= 0) {
          e.phase = 1 - e.phase;
          e.timer = e.phase ? 1 : 2.5;
        }
        break;
      default:
        break;
    }
    if (distance <= reach - 2 && speed > 0) return;
    const step = speed * seconds;
    e.x += vx * step;
    e.y += vy * step;
  }

  /** Nudges overlapping enemies apart so they do not stack into one. */
  private separate(): void {
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (!a.active) continue;
      this.grid.query(a.x, a.y, 12, (j) => {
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
