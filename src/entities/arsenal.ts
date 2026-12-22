import { LIMITS } from '../config/balance';
import { weaponById, type WeaponId, type WeaponStats } from '../data/upgrades';
import type { Build } from './build';
import type { Horde } from './horde';
import type { Attack, AttackShape, BossState, Enemy, GameEvent } from './types';

export interface ArsenalContext {
  px: number;
  py: number;
  faceX: number;
  faceY: number;
  halfW: number;
  halfH: number;
  horde: Horde;
  boss: BossState | null;
  random: () => number;
  emit: (event: GameEvent) => void;
  damageEnemy: (enemy: Enemy, amount: number, pushX: number, pushY: number, weapon: WeaponId) => void;
  damageBoss: (amount: number) => void;
}

interface Target { x: number; y: number; }

/** Every weapon: when it fires and what its attacks do. */
export class Arsenal {
  readonly attacks: Attack[] = Array.from({ length: LIMITS.attacks }, () => ({
    active: false, shape: 'bolt' as AttackShape, weapon: 'spark' as WeaponId, evolved: false, x: 0, y: 0, vx: 0, vy: 0, radius: 0,
    damage: 0, life: 0, age: 0, pierce: 0, rehit: 0, angle: 0, tx: 0, ty: 0, timer: 0, hits: new Map<number, number>(),
  }));
  private readonly cooldowns = new Map<WeaponId, number>();
  private time = 0;

  constructor(private readonly build: Build) {}

  step(seconds: number, c: ArsenalContext): void {
    this.time += seconds;
    for (const id of this.build.weapons()) {
      const left = (this.cooldowns.get(id) ?? 0.3) - seconds;
      if (left > 0) {
        this.cooldowns.set(id, left);
        continue;
      }
      const stats = this.build.stats(id);
      // Effects that last must end before the next volley starts counting.
      const fired = this.fire(id, stats, c);
      this.cooldowns.set(id, fired ? stats.cooldown : 0.1);
    }
    for (const attack of this.attacks) if (attack.active) this.update(attack, seconds, c);
  }

  private add(shape: AttackShape, weapon: WeaponId, values: Partial<Attack>): Attack | null {
    const attack = this.attacks.find((a) => !a.active);
    if (!attack) return null;
    Object.assign(attack, {
      active: true, shape, weapon, evolved: this.build.evolved.has(weapon), x: 0, y: 0, vx: 0, vy: 0, radius: 4, damage: 0,
      life: 1, age: 0, pierce: -1, rehit: 0.5, angle: 0, tx: 0, ty: 0, timer: 0,
    }, values);
    attack.hits.clear();
    return attack;
  }

  /** Nearest enemies (and the boss) on screen. */
  private targets(c: ArsenalContext, x = c.px, y = c.py): Target[] {
    const list: Target[] = c.horde.enemies.filter((e) =>
      e.active && c.horde.solid(e) && Math.abs(e.x - c.px) <= c.halfW && Math.abs(e.y - c.py) <= c.halfH);
    if (c.boss && Math.abs(c.boss.x - c.px) <= c.halfW && Math.abs(c.boss.y - c.py) <= c.halfH) list.push(c.boss);
    return list.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  }

  private bolts(weapon: WeaponId, stats: WeaponStats, c: ArsenalContext, x: number, y: number, amount: number, pierce: number): boolean {
    const targets = this.targets(c, x, y);
    if (!targets.length) return false;
    const speed = 220 * this.build.projectileSpeed;
    for (let i = 0; i < amount; i++) {
      const target = targets[i] ?? targets[0];
      const spread = targets[i] ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.22;
      const angle = Math.atan2(target.y - y, target.x - x) + spread;
      this.add('bolt', weapon, {
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle,
        radius: 3 * stats.area, damage: stats.damage, life: 1.2, pierce, rehit: 9,
      });
    }
    return true;
  }

  private fire(id: WeaponId, s: WeaponStats, c: ArsenalContext): boolean {
    const evolved = this.build.evolved.has(id);
    const speed = this.build.projectileSpeed;
    const sound = (name: 'shoot' | 'slash' | 'pulse' | 'zap') => c.emit({ kind: 'sound', name });
    switch (id) {
      case 'spark':
        if (!this.bolts(id, s, c, c.px, c.py, s.amount, evolved ? 3 : 0)) return false;
        sound('shoot');
        return true;
      case 'blade': {
        const facing = Math.atan2(c.faceY, c.faceX);
        for (let i = 0; i < s.amount; i++) {
          // Extra swings go behind, then to the sides.
          const angle = facing + [0, Math.PI, Math.PI / 2, -Math.PI / 2][i % 4];
          this.add('slash', id, { x: c.px, y: c.py, angle, radius: 46 * s.area, damage: s.damage, life: s.duration, rehit: 9 });
        }
        sound('slash');
        return true;
      }
      case 'moths':
        // Evolved lamps are permanent: only replace them when their number changes.
        if (evolved) {
          const current = this.attacks.filter((a) => a.active && a.weapon === id);
          if (current.length === s.amount && current[0].evolved) return true;
          current.forEach((a) => (a.active = false));
        }
        for (let i = 0; i < s.amount; i++) {
          this.add('orbit', id, {
            x: c.px, y: c.py, angle: (i / s.amount) * Math.PI * 2, radius: 7 * s.area, damage: s.damage,
            life: evolved ? Infinity : s.duration, rehit: 0.5,
          });
        }
        return true;
      case 'bell':
        this.add('ring', id, { x: c.px, y: c.py, radius: 52 * s.area, damage: s.damage, life: s.duration, rehit: 9 });
        sound('pulse');
        return true;
      case 'flask': {
        const targets = this.targets(c);
        for (let i = 0; i < s.amount; i++) {
          const pick = targets[Math.floor(c.random() * targets.length)];
          const tx = pick ? pick.x : c.px + (c.random() - 0.5) * 120;
          const ty = pick ? pick.y : c.py + (c.random() - 0.5) * 120;
          this.add('flask', id, { x: c.px, y: c.py, tx, ty, vx: c.px, vy: c.py, radius: 26 * s.area, damage: s.damage, life: s.duration, pierce: -1 });
        }
        sound('shoot');
        return true;
      }
      case 'shard': {
        const targets = this.targets(c);
        if (!targets.length) return false;
        for (let i = 0; i < s.amount; i++) {
          const target = targets[i % targets.length];
          const angle = Math.atan2(target.y - c.py, target.x - c.px) + i * 0.15;
          this.add('shard', id, {
            x: c.px, y: c.py, vx: Math.cos(angle) * 170 * speed, vy: Math.sin(angle) * 170 * speed,
            radius: 4 * s.area, damage: s.damage, life: s.duration, rehit: 0.4,
          });
        }
        sound('shoot');
        return true;
      }
      case 'arc': {
        let from: Target = { x: c.px, y: c.py };
        const left = this.targets(c);
        if (!left.length) return false;
        for (let i = 0; i < s.amount && left.length; i++) {
          left.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
          const to = left.shift()!;
          if (i > 0 && Math.hypot(to.x - from.x, to.y - from.y) > 80 * s.area) break;
          this.add('link', id, { x: from.x, y: from.y, tx: to.x, ty: to.y, damage: s.damage, life: s.duration });
          if (to === c.boss) c.damageBoss(s.damage);
          else {
            const enemy = to as Enemy;
            if (evolved) enemy.stun = 0.6;
            c.damageEnemy(enemy, s.damage, 0, 0, id);
          }
          from = { x: to.x, y: to.y };
        }
        sound('zap');
        return true;
      }
      case 'hook': {
        const first = this.targets(c)[0];
        const aim = first ? Math.atan2(first.y - c.py, first.x - c.px) : Math.atan2(c.faceY, c.faceX);
        for (let i = 0; i < s.amount; i++) {
          const angle = aim + (i / s.amount) * Math.PI * 2;
          this.add('hook', id, {
            x: c.px, y: c.py, vx: Math.cos(angle) * 190 * speed, vy: Math.sin(angle) * 190 * speed, angle,
            radius: 8 * s.area, damage: s.damage, life: s.duration, rehit: 0.45,
          });
        }
        sound('slash');
        return true;
      }
      case 'soot':
        this.add('zone', id, { x: c.px, y: c.py + 8, radius: 11 * s.area, damage: s.damage, life: s.duration, rehit: 0.5 });
        return true;
      case 'turret':
        for (let i = 0; i < s.amount; i++) {
          const angle = c.random() * Math.PI * 2;
          this.add('turret', id, { x: c.px + Math.cos(angle) * 30 * i, y: c.py + Math.sin(angle) * 30 * i, damage: s.damage, life: s.duration, radius: s.area });
        }
        return true;
    }
  }

  private update(a: Attack, seconds: number, c: ArsenalContext): void {
    a.age += seconds;
    a.life -= seconds;
    if (a.life <= 0) {
      a.active = false;
      return;
    }
    switch (a.shape) {
      case 'link':
        return;
      case 'bolt':
        a.x += a.vx * seconds;
        a.y += a.vy * seconds;
        break;
      case 'shard': {
        a.x += a.vx * seconds;
        a.y += a.vy * seconds;
        a.angle += 12 * seconds;
        // Bounce off the edges of the screen.
        if (Math.abs(a.x - c.px) > c.halfW) a.vx = Math.abs(a.vx) * Math.sign(c.px - a.x);
        if (Math.abs(a.y - c.py) > c.halfH) a.vy = Math.abs(a.vy) * Math.sign(c.py - a.y);
        break;
      }
      case 'hook': {
        // Slows, turns round and comes back to the thrower.
        const back = Math.hypot(c.px - a.x, c.py - a.y) || 1;
        const pull = 330 * this.build.projectileSpeed * seconds;
        a.vx += ((c.px - a.x) / back) * pull;
        a.vy += ((c.py - a.y) / back) * pull;
        a.x += a.vx * seconds;
        a.y += a.vy * seconds;
        a.angle += 14 * seconds;
        break;
      }
      case 'orbit': {
        a.angle += 3.2 * this.build.projectileSpeed * seconds;
        // Permanent lamps must follow later upgrades.
        const current = this.build.stats(a.weapon);
        a.damage = current.damage;
        a.radius = 7 * current.area;
        const reach = 34 * current.area;
        a.x = c.px + Math.cos(a.angle) * reach;
        a.y = c.py + Math.sin(a.angle) * reach;
        break;
      }
      case 'flask': {
        const flight = 0.45;
        if (a.age < flight) {
          a.life += seconds; // The burning time starts on landing.
          const t = a.age / flight;
          a.x = a.vx + (a.tx - a.vx) * t;
          a.y = a.vy + (a.ty - a.vy) * t - Math.sin(t * Math.PI) * 30;
          return;
        }
        a.shape = 'zone';
        a.x = a.tx;
        a.y = a.ty;
        a.rehit = 0.45;
        break;
      }
      case 'turret':
        a.timer -= seconds;
        if (a.timer <= 0 && this.bolts(a.weapon, { damage: a.damage, cooldown: 0, amount: 1, area: a.radius, duration: 0 }, c, a.x, a.y, 1, 0)) a.timer = 0.7;
        return;
      default:
        break;
    }
    this.collide(a, c);
  }

  private collide(a: Attack, c: ArsenalContext): void {
    const flood = a.evolved && a.weapon === 'flask' && a.shape === 'zone';
    const touches = (x: number, y: number, radius: number): boolean => {
      const dx = x - a.x;
      const dy = y - a.y;
      if (Math.hypot(dx, dy) > a.radius + radius) return false;
      // A slash covers the half in front; the evolved one cuts all round.
      return a.shape !== 'slash' || a.evolved || dx * Math.cos(a.angle) + dy * Math.sin(a.angle) >= -radius;
    };
    // Long-lived attacks forget old hits, so memory does not grow all run.
    if (a.hits.size > 250) for (const [uid, until] of a.hits) if (until <= this.time) a.hits.delete(uid);
    const ready = (uid: number): boolean => (a.hits.get(uid) ?? 0) <= this.time;

    c.horde.grid.query(a.x, a.y, a.radius + 22, (index) => {
      if (!a.active) return;
      const enemy = c.horde.enemies[index];
      if (!enemy.active || !c.horde.solid(enemy) || !touches(enemy.x, enemy.y, c.horde.radius(enemy))) return;
      if (flood) {
        const pull = 0.6 * enemy.type.knockback;
        enemy.x += Math.sign(a.x - enemy.x) * pull;
        enemy.y += Math.sign(a.y - enemy.y) * pull;
      }
      if (!ready(enemy.uid)) return;
      a.hits.set(enemy.uid, this.time + a.rehit);
      if (a.evolved && a.weapon === 'bell') enemy.slow = 2;
      const away = a.shape === 'bolt' || a.shape === 'shard'
        ? { x: a.vx, y: a.vy }
        : { x: enemy.x - c.px, y: enemy.y - c.py };
      const length = Math.hypot(away.x, away.y) || 1;
      const push = a.shape === 'zone' ? 0 : 6;
      c.damageEnemy(enemy, a.damage, (away.x / length) * push, (away.y / length) * push, a.weapon);
      if (a.shape === 'shard') this.bounce(a, c, enemy);
      else if (a.pierce >= 0 && a.pierce-- === 0) a.active = false;
    });

    // The boss uses negative id so it never clashes with an enemy.
    if (a.active && c.boss && touches(c.boss.x, c.boss.y, c.boss.type.radius) && ready(-1)) {
      a.hits.set(-1, this.time + a.rehit);
      c.damageBoss(a.damage);
      if (a.shape === 'bolt') a.active = false;
    }
  }

  private bounce(a: Attack, c: ArsenalContext, from: Enemy): void {
    const next = this.targets(c, a.x, a.y).find((t) => t !== from && Math.hypot(t.x - a.x, t.y - a.y) < 100);
    const speed = Math.hypot(a.vx, a.vy);
    const angle = next ? Math.atan2(next.y - a.y, next.x - a.x) : c.random() * Math.PI * 2;
    a.vx = Math.cos(angle) * speed;
    a.vy = Math.sin(angle) * speed;
  }

  describe(id: WeaponId): string {
    return this.build.evolved.has(id) ? weaponById(id).evolution!.name : weaponById(id).name;
  }
}
