import Phaser from 'phaser';
import { DIGIT_FONT } from '../art/textures';
import { BEACON, GEMS, LIMITS } from '../config/balance';
import type { Attack, AttackShape, GameEvent } from '../entities/types';
import type { World } from '../entities/world';
import { settings } from '../utils/settings';

const WARNING = 0xff3d6e;
const SPRITE_FOR: Partial<Record<AttackShape, string>> = { bolt: 'bolt', shard: 'shard', orbit: 'moth', hook: 'hook', flask: 'flask', turret: 'turret' };

/** Draws the whole run from the World, reusing a fixed set of objects. */
export class WorldView {
  private readonly enemies: Phaser.GameObjects.Sprite[];
  private readonly attacks: Phaser.GameObjects.Sprite[];
  private readonly shots: Phaser.GameObjects.Image[];
  private readonly gems: Phaser.GameObjects.Image[];
  private readonly pickups: Phaser.GameObjects.Image[];
  private readonly deaths: Phaser.GameObjects.Sprite[];
  private readonly numbers: Phaser.GameObjects.BitmapText[];
  private readonly ground: Phaser.GameObjects.Graphics;
  private readonly air: Phaser.GameObjects.Graphics;
  private readonly boss: Phaser.GameObjects.Sprite;
  private readonly beacon: Phaser.GameObjects.Image;
  private nextDeath = 0;
  private nextNumber = 0;

  constructor(private readonly scene: Phaser.Scene, world: World) {
    const images = (length: number, key: string, depth: number) =>
      Array.from({ length }, () => scene.add.image(0, 0, key, 0).setDepth(depth).setVisible(false));
    const sprites = (length: number, key: string, depth: number) =>
      Array.from({ length }, () => scene.add.sprite(0, 0, key, 0).setDepth(depth).setVisible(false));
    this.ground = scene.add.graphics().setDepth(-5e8);
    this.air = scene.add.graphics().setDepth(1.5e8);
    this.gems = images(GEMS.cap + 1, 'gem', -1e8);
    this.pickups = images(LIMITS.pickups, 'coin', -0.9e8);
    this.enemies = sprites(world.horde.enemies.length, 'swarmer', 0);
    this.attacks = sprites(LIMITS.attacks, 'bolt', 1e8);
    this.shots = images(LIMITS.enemyShots, 'enemyshot', 2e8);
    this.deaths = sprites(LIMITS.maxDeaths, 'swarmer-death', 1e7);
    for (const sprite of this.deaths) sprite.on('animationcomplete', () => sprite.setVisible(false));
    this.numbers = Array.from({ length: LIMITS.maxDamageNumbers }, () =>
      scene.add.bitmapText(0, 0, DIGIT_FONT, '0').setOrigin(0.5).setDepth(1e9).setVisible(false));
    this.boss = scene.add.sprite(0, 0, world.stage.boss, 0).setDepth(2e7).setVisible(false);
    this.beacon = scene.add.image(0, 0, 'beacon', 0).setDepth(3e7).setVisible(false);
  }

  event(event: GameEvent): void {
    if (event.kind === 'death') {
      const sprite = this.deaths[this.nextDeath++ % this.deaths.length];
      sprite.setPosition(event.x, event.y).setScale(event.scale).setVisible(true).play(`${event.type}-death`);
    } else if (event.kind === 'hit' && settings.numbers) {
      const text = this.numbers[this.nextNumber++ % this.numbers.length];
      this.scene.tweens.killTweensOf(text);
      text.setText(String(Math.round(event.amount))).setPosition(Math.round(event.x), Math.round(event.y - 10)).setVisible(true);
      this.scene.tweens.add({ targets: text, y: text.y - 12, duration: 420, onComplete: () => text.setVisible(false) });
    }
  }

  draw(world: World): void {
    const { player } = world;
    this.ground.clear();
    this.air.clear();

    world.horde.enemies.forEach((enemy, i) => {
      const sprite = this.enemies[i];
      if (!enemy.active) {
        sprite.setVisible(false);
        return;
      }
      const key = enemy.type.id;
      if (!sprite.visible || sprite.anims.currentAnim?.key !== key) sprite.setVisible(true).play({ key, startFrame: enemy.uid % 4 });
      const scale = enemy.elite ? 1.8 : 1;
      sprite.setPosition(Math.round(enemy.x), Math.round(enemy.y)).setScale(scale).setFlipX(player.x < enemy.x).setDepth(enemy.y)
        .setAlpha(world.horde.solid(enemy) ? 1 : 0.3);
      // White when hit; red while winding up an attack.
      if (enemy.flash > 0) sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else {
        const warning = enemy.phase === 1 && enemy.type.behaviour !== 'fade';
        sprite.setTint(warning ? WARNING : 0xffffff).setTintMode(Phaser.TintModes.MULTIPLY);
      }
      if (enemy.elite) this.ground.lineStyle(1, 0xf2b84b, 0.8).strokeEllipse(enemy.x, enemy.y + enemy.type.radius * scale, enemy.type.radius * 3, enemy.type.radius);
    });

    world.arsenal.attacks.forEach((attack, i) => this.attack(attack, this.attacks[i]));

    world.shots.forEach((shot, i) => this.shots[i].setVisible(shot.active).setPosition(shot.x, shot.y));
    world.gems.forEach((gem, i) => {
      const image = this.gems[i];
      image.setVisible(gem.active);
      if (gem.active) image.setFrame(gem.value >= 8 ? 2 : gem.value > 1 ? 1 : 0).setPosition(Math.round(gem.x), Math.round(gem.y));
    });
    world.pickups.forEach((item, i) => {
      const image = this.pickups[i];
      image.setVisible(item.active);
      if (item.active) image.setTexture(item.kind, 0).setPosition(Math.round(item.x), Math.round(item.y));
    });

    const boss = world.boss;
    this.boss.setVisible(!!boss);
    if (boss) {
      this.boss.play(boss.type.id, true).setPosition(Math.round(boss.x), Math.round(boss.y)).setFlipX(player.x < boss.x);
      if (boss.flash > 0) this.boss.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else this.boss.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      const warning = boss.warning;
      if (warning?.kind === 'circle') {
        this.ground.fillStyle(WARNING, 0.25).fillCircle(warning.x, warning.y, warning.radius);
        this.ground.lineStyle(2, WARNING, 1).strokeCircle(warning.x, warning.y, warning.radius);
      } else if (warning) {
        this.ground.lineStyle(warning.radius * 2, WARNING, 0.3).lineBetween(warning.x, warning.y, warning.tx, warning.ty);
      }
    }

    const beacon = world.beacon;
    this.beacon.setVisible(!!beacon);
    if (beacon) {
      this.beacon.setPosition(beacon.x, beacon.y).setFrame(beacon.charge > 0 ? 1 : 0);
      this.ground.lineStyle(1, 0xffe79a, 0.6).strokeCircle(beacon.x, beacon.y, BEACON.radius);
      this.ground.fillStyle(0xffe79a, 0.18).fillCircle(beacon.x, beacon.y, BEACON.radius * Math.min(1, beacon.charge / BEACON.seconds));
    }
  }

  /** Each weapon has its own shape and colour. */
  private attack(a: Attack, sprite: Phaser.GameObjects.Sprite): void {
    if (!a.active) {
      sprite.setVisible(false);
      return;
    }
    const key = a.shape === 'zone' ? (a.weapon === 'soot' ? 'ember' : null) : SPRITE_FOR[a.shape];
    if (a.shape === 'zone' && a.weapon === 'flask') {
      this.ground.fillStyle(0xf2b84b, a.evolved ? 0.28 : 0.18).fillCircle(a.x, a.y, a.radius);
      this.ground.lineStyle(1, 0xffe79a, 0.7).strokeCircle(a.x, a.y, a.radius * (0.6 + 0.4 * ((a.age * 2) % 1)));
    } else if (a.shape === 'ring') {
      const grow = Math.min(1, a.age / 0.15);
      this.air.lineStyle(3, a.evolved ? 0xfff4d0 : 0xffe79a, Math.max(0, a.life / 0.3)).strokeCircle(a.x, a.y, a.radius * grow);
    } else if (a.shape === 'slash') {
      const sweep = a.evolved ? Math.PI : Math.PI / 2;
      this.air.lineStyle(5, a.evolved ? 0xffe79a : 0xf4ecd8, 0.85).beginPath();
      this.air.arc(a.x, a.y, a.radius * 0.8, a.angle - sweep, a.angle + sweep).strokePath();
    } else if (a.shape === 'link') {
      const midX = (a.x + a.tx) / 2 + (Math.random() - 0.5) * 14;
      const midY = (a.y + a.ty) / 2 + (Math.random() - 0.5) * 14;
      this.air.lineStyle(2, a.evolved ? 0xffe79a : 0x9ff3ff, 1).lineBetween(a.x, a.y, midX, midY).lineBetween(midX, midY, a.tx, a.ty);
    }
    if (!key) {
      sprite.setVisible(false);
      return;
    }
    if (sprite.texture.key !== key) sprite.setTexture(key, 0);
    const animated = key === 'bolt' || key === 'ember';
    if (animated) sprite.play(key, true);
    else sprite.stop().setFrame(0);
    // Scale follows the hit radius, so what you see is what hits.
    const scale = a.shape === 'bolt' ? a.radius / 3 : a.shape === 'turret' || a.shape === 'flask' ? 1
      : a.shape === 'zone' ? a.radius / 11 : a.shape === 'orbit' ? a.radius / 7 : a.shape === 'hook' ? a.radius / 6 : a.radius / 4;
    sprite.setVisible(true).setScale(scale).setPosition(a.x, a.y)
      .setRotation(a.shape === 'bolt' || a.shape === 'shard' || a.shape === 'hook' ? a.angle : 0)
      .setDepth(a.shape === 'zone' ? -2e8 : 1e8);
  }
}
