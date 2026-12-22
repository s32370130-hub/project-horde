import { BEACON, GEMS, LIMITS, RUN, SPAWN, STRESS } from '../config/balance';
import type { EnemyId } from '../data/enemies';
import { BOSSES, stageById, type Stage, type StageId, type Wave } from '../data/stages';
import { REST_HEAL, itemById, weaponById, type UpgradeId, type WeaponId } from '../data/upgrades';
import type { CharacterId } from '../data/characters';
import { createRandom } from '../utils/random';
import { Arsenal } from './arsenal';
import { createBoss, stepBoss } from './bossAi';
import { Build, Experience, type Boons } from './build';
import { Horde } from './horde';
import type { Beacon, BossState, Enemy, GameEvent, Gem, Pickup, PickupKind, Shot } from './types';

export interface RunOptions {
  character?: CharacterId;
  stage?: StageId;
  boons?: Boons;
  unlocked?: ReadonlySet<WeaponId>;
  seed?: number;
  stress?: boolean;
}

export interface ChestReward { title: string; text: string; }

/** One whole run: every rule, no drawing. The game screen only shows it. */
export class World {
  readonly stage: Stage;
  readonly build: Build;
  readonly experience = new Experience();
  readonly horde: Horde;
  readonly arsenal: Arsenal;
  readonly random: () => number;
  readonly player = { x: 0, y: 0, health: 100, faceX: 1, faceY: 0, safe: 0 };
  readonly gems: Gem[] = Array.from({ length: GEMS.cap + 1 }, () => ({ active: false, pulled: false, x: 0, y: 0, value: 0 }));
  readonly pickups: Pickup[] = Array.from({ length: LIMITS.pickups }, () => ({ active: false, kind: 'coin' as PickupKind, x: 0, y: 0 }));
  readonly shots: Shot[] = Array.from({ length: LIMITS.enemyShots }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, damage: 0, life: 0 }));
  boss: BossState | null = null;
  beacon: Beacon | null = null;
  events: GameEvent[] = [];
  elapsed = 0;
  kills = 0;
  elites = 0;
  beaconsLit = 0;
  evolutions = 0;
  coins = 0;
  outcome: 'playing' | 'won' | 'lost' = 'playing';
  readonly stress: boolean;
  private halfW = 180;
  private halfH = 320;
  private spawnBudget = 0;
  private waveIndex = -1;
  private elitesSpawned = 0;
  private beaconsSpawned = 0;
  private bossSpawned = false;

  constructor(options: RunOptions = {}) {
    this.stage = stageById(options.stage ?? 'quay');
    this.stress = options.stress ?? false;
    this.random = createRandom(options.seed ?? 1);
    this.build = new Build(options.character ?? 'wren', options.boons, options.unlocked);
    this.horde = new Horde(this.random, this.stress ? STRESS.enemies : SPAWN.cap);
    this.arsenal = new Arsenal(this.build);
    this.player.health = this.build.maxHealth;
  }

  /** Level-up cards still owed to the player. */
  get pendingChoices(): number {
    return this.stress ? 0 : Math.max(0, this.experience.level - 1 - this.build.choicesMade);
  }

  choose(id: UpgradeId): void {
    const before = this.build.maxHealth;
    this.build.take(id);
    this.player.health += this.build.maxHealth - before;
    if (id === 'rest') this.heal(REST_HEAL);
  }

  heal(amount: number): void {
    this.player.health = Math.min(this.build.maxHealth, this.player.health + amount);
  }

  /** moveX and moveY form a vector of length 0 to 1. */
  step(seconds: number, moveX: number, moveY: number, viewW: number, viewH: number): void {
    if (this.outcome !== 'playing') return;
    this.halfW = viewW / 2;
    this.halfH = viewH / 2;
    this.elapsed += seconds;
    const p = this.player;
    p.x += moveX * this.build.speed * seconds;
    p.y += moveY * this.build.speed * seconds;
    if (moveX || moveY) {
      const length = Math.hypot(moveX, moveY);
      p.faceX = moveX / length;
      p.faceY = moveY / length;
    }
    p.safe = Math.max(0, p.safe - seconds);

    this.stepStage(seconds);
    const minutes = this.elapsed / 60;
    const damageScale = 1 + minutes * RUN.damagePerMinute;
    const contact = this.horde.step(seconds, {
      px: p.x, py: p.y, playerRadius: 6, halfW: this.halfW, halfH: this.halfH, shoot: this.shoot,
    }, damageScale);
    if (contact > 0) this.hurt(contact);

    this.arsenal.step(seconds, {
      px: p.x, py: p.y, faceX: p.faceX, faceY: p.faceY, halfW: this.halfW, halfH: this.halfH,
      horde: this.horde, boss: this.boss, random: this.random, emit: this.emit,
      damageEnemy: this.damageEnemy, damageBoss: this.damageBoss,
    });
    if (this.boss) {
      stepBoss(this.boss, seconds, {
        px: p.x, py: p.y, playerRadius: 6, horde: this.horde, healthScale: this.healthScale(), random: this.random,
        emit: this.emit, shoot: this.shoot, hurtPlayer: (d) => this.hurt(d),
      });
    }
    this.stepShots(seconds);
    this.stepGems(seconds);
    this.stepPickups();
    this.stepBeacon(seconds);
    // A boss beaten in the same instant still counts as a win.
    if (p.health <= 0 && this.outcome === 'playing') this.outcome = 'lost';
  }

  private readonly emit = (event: GameEvent): void => {
    this.events.push(event);
  };

  private healthScale(): number {
    return this.stage.healthScale * (1 + (this.elapsed / 60) * RUN.healthPerMinute);
  }

  private hurt(damage: number): void {
    const p = this.player;
    if (this.stress || p.safe > 0 || p.health <= 0) return;
    p.health = Math.max(0, p.health - Math.max(1, Math.round(damage) - this.build.armor));
    p.safe = this.build.invulnerableSeconds;
    this.emit({ kind: 'sound', name: 'hurt' });
  }

  private readonly shoot = (x: number, y: number, vx: number, vy: number, damage: number): void => {
    const shot = this.shots.find((s) => !s.active);
    if (shot) Object.assign(shot, { active: true, x, y, vx, vy, damage, life: 5 });
  };

  private readonly damageEnemy = (enemy: Enemy, amount: number, pushX: number, pushY: number, weapon: WeaponId): void => {
    if (!enemy.active) return;
    const dealt = Math.max(1, Math.round(amount * (enemy.type.armour ?? 1)));
    enemy.health -= dealt;
    if (enemy.flash <= -0.12) enemy.flash = 0.08;
    const resist = enemy.type.knockback * (enemy.elite ? 0.2 : 1);
    enemy.x += pushX * resist;
    enemy.y += pushY * resist;
    this.emit({ kind: 'hit', x: enemy.x, y: enemy.y, amount: dealt });
    if (enemy.health <= 0) this.kill(enemy, weapon);
  };

  private kill(enemy: Enemy, weapon: WeaponId): void {
    const { x, y, type, elite } = enemy;
    this.horde.remove(enemy);
    this.kills++;
    this.emit({ kind: 'death', x, y, type: type.id, scale: elite ? 1.8 : 1 });
    if (elite) {
      this.elites++;
      this.dropPickup('chest', x, y);
      this.dropGem(x + 10, y, type.xp * 8);
    } else {
      this.dropGem(x, y, type.xp);
      const roll = this.random();
      if (roll < 0.05 * this.build.luck) this.dropPickup('coin', x, y);
      else if (roll > 0.997) this.dropPickup('food', x, y);
    }
    if (type.behaviour === 'split') {
      for (const side of [-1, 1]) this.horde.spawn('mite', x + side * 7, y, this.healthScale());
    }
    if (type.behaviour === 'bomb') {
      // A dead bomber leaves three slow sparks: step aside.
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 + this.random();
        this.shoot(x, y, Math.cos(angle) * 45, Math.sin(angle) * 45, type.damage * 0.5);
      }
    }
    if (weapon === 'bell' && this.build.evolved.has('bell') && this.random() < 0.15) this.heal(1);
  }

  private readonly damageBoss = (amount: number): void => {
    const boss = this.boss;
    if (!boss || boss.health <= 0) return;
    boss.health -= amount;
    if (boss.flash <= -0.3) boss.flash = 0.06;
    this.emit({ kind: 'hit', x: boss.x, y: boss.y - 12, amount });
    if (boss.health > 0) return;
    this.emit({ kind: 'death', x: boss.x, y: boss.y, type: 'walker', scale: 4 });
    this.boss = null;
    this.coins += Math.round(200 * this.build.coinBonus);
    this.outcome = 'won';
  };

  private currentWave(): [Wave, number] {
    let index = 0;
    this.stage.waves.forEach((wave, i) => {
      if (this.elapsed >= wave.from * 60) index = i;
    });
    return [this.stage.waves[index], index];
  }

  private spawnAtEdge(id: EnemyId, elite = false): void {
    const at = this.horde.edgePoint(this.player.x, this.player.y, this.halfW, this.halfH);
    this.horde.spawn(id, at.x, at.y, this.healthScale(), elite);
  }

  private pickFrom(mix: Wave['mix']): EnemyId {
    const entries = Object.entries(mix) as Array<[EnemyId, number]>;
    let roll = this.random() * entries.reduce((sum, [, w]) => sum + w, 0);
    for (const [id, weight] of entries) {
      roll -= weight;
      if (roll < 0) return id;
    }
    return entries[0][0];
  }

  private stepStage(seconds: number): void {
    if (this.stress) {
      while (this.horde.count < this.horde.enemies.length) this.spawnAtEdge(this.pickFrom(this.stage.waves[8].mix));
      return;
    }
    if (this.elapsed >= RUN.length) {
      if (!this.bossSpawned) this.startBoss();
      return;
    }
    const [wave, index] = this.currentWave();
    if (index !== this.waveIndex) {
      this.waveIndex = index;
      if (wave.ring) {
        this.emit({ kind: 'banner', text: 'They are closing in!' });
        const radius = Math.min(this.halfW, this.halfH) + 40;
        for (let i = 0; i < 28; i++) {
          const angle = (i / 28) * Math.PI * 2;
          this.horde.spawn(wave.ring, this.player.x + Math.cos(angle) * radius, this.player.y + Math.sin(angle) * radius, this.healthScale());
        }
      }
    }
    this.spawnBudget += wave.rate * seconds;
    while (this.spawnBudget >= 1) {
      this.spawnBudget--;
      this.spawnAtEdge(this.pickFrom(wave.mix));
    }
    if (this.elitesSpawned < RUN.eliteTimes.length && this.elapsed >= RUN.eliteTimes[this.elitesSpawned]) {
      this.spawnAtEdge(this.stage.elites[this.elitesSpawned++], true);
      this.emit({ kind: 'banner', text: 'An elite approaches' });
    }
    if (this.beaconsSpawned < BEACON.minutes.length && this.elapsed >= BEACON.minutes[this.beaconsSpawned] * 60) {
      this.beaconsSpawned++;
      const angle = this.random() * Math.PI * 2;
      this.beacon = { x: this.player.x + Math.cos(angle) * BEACON.distance, y: this.player.y + Math.sin(angle) * BEACON.distance, charge: 0 };
      this.emit({ kind: 'banner', text: 'A dark beacon: go and light it' });
    }
  }

  private startBoss(): void {
    this.bossSpawned = true;
    // The horde clears for the final fight.
    this.horde.enemies.forEach((e) => this.horde.remove(e));
    this.beacon = null;
    const type = BOSSES[this.stage.boss];
    this.boss = createBoss(type, this.player.x, this.player.y - this.halfH * 0.7, this.stage.healthScale);
    this.emit({ kind: 'banner', text: type.name });
    this.emit({ kind: 'sound', name: 'boss' });
  }

  private stepShots(seconds: number): void {
    for (const shot of this.shots) {
      if (!shot.active) continue;
      shot.x += shot.vx * seconds;
      shot.y += shot.vy * seconds;
      shot.life -= seconds;
      if (Math.hypot(shot.x - this.player.x, shot.y - this.player.y) < 9) {
        this.hurt(shot.damage);
        shot.active = false;
      } else if (shot.life <= 0) shot.active = false;
    }
  }

  dropGem(x: number, y: number, value: number): void {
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

  private stepGems(seconds: number): void {
    const p = this.player;
    const radius = this.build.pickupRadius;
    let gained = 0;
    for (const gem of this.gems) {
      if (!gem.active) continue;
      const dx = p.x - gem.x;
      const dy = p.y - gem.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= radius) gem.pulled = true;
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
    if (gained > 0) this.emit({ kind: 'sound', name: this.experience.add(gained * this.build.xpBonus) ? 'level' : 'gem' });
  }

  private dropPickup(kind: PickupKind, x: number, y: number): void {
    // Chests must never be lost, so they may replace a coin.
    const slot = this.pickups.find((q) => !q.active) ?? (kind === 'chest' ? this.pickups.find((q) => q.kind === 'coin') : undefined);
    if (slot) Object.assign(slot, { active: true, kind, x, y });
  }

  private stepPickups(): void {
    for (const item of this.pickups) {
      if (!item.active) continue;
      if (Math.hypot(item.x - this.player.x, item.y - this.player.y) > (item.kind === 'chest' ? 16 : 14)) continue;
      item.active = false;
      if (item.kind === 'coin') {
        this.coins += Math.round(5 * this.build.coinBonus);
        this.emit({ kind: 'sound', name: 'coin' });
      } else if (item.kind === 'food') {
        this.heal(REST_HEAL);
        this.emit({ kind: 'sound', name: 'heal' });
      } else {
        this.emit({ kind: 'chest' });
        this.emit({ kind: 'sound', name: 'chest' });
      }
    }
  }

  /** An evolution if one is ready, otherwise one free upgrade of something owned. */
  openChest(): ChestReward {
    const coins = Math.round(25 * this.build.coinBonus);
    this.coins += coins;
    const ready = this.build.readyToEvolve(this.elapsed);
    if (ready) {
      this.build.evolved.add(ready);
      this.evolutions++;
      const evolution = weaponById(ready).evolution!;
      return { title: evolution.name, text: `${weaponById(ready).name} has evolved!\n${evolution.about}\n+${coins} coins` };
    }
    const owned = this.build.available().filter((id) => this.build.level(id) > 0);
    if (owned.length) {
      const id = owned[Math.floor(this.random() * owned.length)];
      const before = this.build.maxHealth;
      this.build.levels.set(id, this.build.level(id) + 1);
      this.player.health += this.build.maxHealth - before;
      const item = itemById(id);
      const name = item.kind === 'weapon' ? this.arsenal.describe(item.id) : item.name;
      return { title: 'Chest', text: `${name} is now level ${this.build.level(id)}\n+${coins} coins` };
    }
    this.heal(REST_HEAL);
    return { title: 'Chest', text: `Health restored\n+${coins} coins` };
  }

  private stepBeacon(seconds: number): void {
    const beacon = this.beacon;
    if (!beacon) return;
    const near = Math.hypot(beacon.x - this.player.x, beacon.y - this.player.y) <= BEACON.radius;
    beacon.charge = near ? beacon.charge + seconds : Math.max(0, beacon.charge - seconds);
    if (beacon.charge < BEACON.seconds) return;
    this.beacon = null;
    this.beaconsLit++;
    for (const enemy of this.horde.enemies) {
      if (!enemy.active) continue;
      const dx = enemy.x - beacon.x;
      const dy = enemy.y - beacon.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance > 220) continue;
      enemy.x += (dx / distance) * BEACON.push;
      enemy.y += (dy / distance) * BEACON.push;
      enemy.stun = 1.5;
    }
    for (const gem of this.gems) if (gem.active) gem.pulled = true;
    this.heal(BEACON.heal);
    this.emit({ kind: 'sound', name: 'beacon' });
    this.emit({ kind: 'banner', text: 'Beacon lit!' });
  }

  /** Coins paid at the end: time survived plus what was picked up. */
  get reward(): number {
    return this.coins + Math.floor((this.elapsed / 60) * 10 * this.build.coinBonus);
  }
}
