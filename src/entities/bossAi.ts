import type { Boss } from '../data/stages';
import type { Horde } from './horde';
import type { BossState, GameEvent, Telegraph } from './types';

export interface BossContext {
  px: number;
  py: number;
  playerRadius: number;
  horde: Horde;
  healthScale: number;
  random: () => number;
  emit: (event: GameEvent) => void;
  shoot: (x: number, y: number, vx: number, vy: number, damage: number) => void;
  hurtPlayer: (damage: number) => void;
}

export function createBoss(type: Boss, x: number, y: number, healthScale: number): BossState {
  const health = type.health * healthScale;
  return { type, x, y, health, maxHealth: health, flash: 0, timer: 3, attack: 0, charging: 0, dirX: 0, dirY: 0, warning: null };
}

/** Every attack shows a warning first, then happens. */
export function stepBoss(b: BossState, seconds: number, c: BossContext): void {
  b.flash = Math.max(-1, b.flash - seconds);
  const dx = c.px - b.x;
  const dy = c.py - b.y;
  const distance = Math.hypot(dx, dy) || 1;
  if (distance <= b.type.radius + c.playerRadius) c.hurtPlayer(b.type.damage);

  if (b.charging > 0) {
    b.charging -= seconds;
    b.x += b.dirX * 210 * seconds;
    b.y += b.dirY * 210 * seconds;
    return;
  }

  const warning = b.warning;
  if (warning) {
    warning.time -= seconds;
    if (warning.time > 0) return;
    b.warning = null;
    resolve(b, warning, c);
    return;
  }

  // Far away it hurries, so it cannot simply be outrun.
  const speed = b.type.speed * (distance > 220 ? 3 : 1) * (b.health < b.maxHealth / 2 ? 1.3 : 1);
  if (distance > b.type.radius) {
    b.x += (dx / distance) * speed * seconds;
    b.y += (dy / distance) * speed * seconds;
  }
  b.timer -= seconds;
  if (b.timer > 0 || distance > 260) return;

  const attack = b.type.attacks[b.attack++ % b.type.attacks.length];
  b.timer = b.health < b.maxHealth / 2 ? 2 : 3;
  c.emit({ kind: 'sound', name: 'warn' });
  if (attack === 'slam') b.warning = { kind: 'circle', x: c.px, y: c.py, tx: 0, ty: 0, radius: 52, time: 1.1 };
  else if (attack === 'charge') {
    b.dirX = dx / distance;
    b.dirY = dy / distance;
    b.warning = { kind: 'line', x: b.x, y: b.y, tx: b.x + b.dirX * 190, ty: b.y + b.dirY * 190, radius: b.type.radius, time: 0.9 };
  } else if (attack === 'volley') {
    b.warning = { kind: 'circle', x: b.x, y: b.y, tx: 1, ty: 0, radius: b.type.radius + 8, time: 0.8 };
  } else {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      c.horde.spawn(b.type.minion, b.x + Math.cos(angle) * 36, b.y + Math.sin(angle) * 36, c.healthScale);
    }
  }
}

function resolve(b: BossState, warning: Telegraph, c: BossContext): void {
  if (warning.kind === 'line') {
    b.charging = 0.9;
    return;
  }
  if (warning.tx === 1) {
    // Volley: a ring of shots with gaps to slip through.
    const count = b.health < b.maxHealth / 2 ? 18 : 12;
    const turn = c.random() * Math.PI;
    for (let i = 0; i < count; i++) {
      const angle = turn + (i / count) * Math.PI * 2;
      c.shoot(b.x, b.y, Math.cos(angle) * 75, Math.sin(angle) * 75, b.type.damage * 0.6);
    }
    return;
  }
  c.emit({ kind: 'sound', name: 'boom' });
  if (Math.hypot(c.px - warning.x, c.py - warning.y) <= warning.radius) c.hurtPlayer(b.type.damage);
}
