import Phaser from 'phaser';
import { DIGIT_FONT } from '../art/textures';
import { BOLT, EFFECTS, GEMS } from '../config/balance';
import type { Gem } from '../entities/gems';
import type { Bolt, Hit } from '../entities/weapon';

/** Draws bolts, gems, impacts, deaths and damage numbers from reused objects. */
export class CombatView {
  private readonly bolts: Phaser.GameObjects.Sprite[];
  private readonly gems: Phaser.GameObjects.Image[];
  private readonly impacts: Phaser.GameObjects.Sprite[];
  private readonly deaths: Phaser.GameObjects.Sprite[];
  private readonly numbers: Phaser.GameObjects.BitmapText[];
  private nextImpact = 0;
  private nextDeath = 0;
  private nextNumber = 0;

  constructor(private readonly scene: Phaser.Scene) {
    const hidden = (key: string) => scene.add.sprite(0, 0, key, 0).setVisible(false);
    this.bolts = Array.from({ length: BOLT.maxAlive }, () => hidden('bolt').setDepth(1e8));
    this.gems = Array.from({ length: GEMS.cap + 1 }, () => scene.add.image(0, 0, 'gem', 0).setVisible(false).setDepth(-1e8));
    const once = (key: string) => {
      const sprite = hidden(key).setDepth(1e8);
      sprite.on('animationcomplete', () => sprite.setVisible(false));
      return sprite;
    };
    this.impacts = Array.from({ length: 20 }, () => once('impact'));
    this.deaths = Array.from({ length: EFFECTS.maxDeaths }, () => once('swarmer-death'));
    this.numbers = Array.from({ length: EFFECTS.maxDamageNumbers }, () =>
      scene.add.bitmapText(0, 0, DIGIT_FONT, '0').setOrigin(0.5).setDepth(1e9).setVisible(false));
  }

  hit(hit: Hit, showNumber: boolean): void {
    this.impacts[this.nextImpact++ % this.impacts.length].setPosition(hit.enemyX, hit.enemyY).setVisible(true).play('impact');
    if (hit.killed) {
      this.deaths[this.nextDeath++ % this.deaths.length]
        .setPosition(hit.enemyX, hit.enemyY).setVisible(true).play(`${hit.type.id}-death`);
    }
    if (!showNumber) return;
    const text = this.numbers[this.nextNumber++ % this.numbers.length];
    this.scene.tweens.killTweensOf(text);
    text.setText(String(hit.amount)).setPosition(Math.round(hit.enemyX), Math.round(hit.enemyY - 10)).setVisible(true);
    this.scene.tweens.add({ targets: text, y: text.y - 12, duration: 450, onComplete: () => text.setVisible(false) });
  }

  draw(bolts: Bolt[], gems: Gem[]): void {
    bolts.forEach((bolt, i) => {
      const sprite = this.bolts[i];
      if (!bolt.active) {
        sprite.setVisible(false);
        return;
      }
      if (!sprite.visible) sprite.setVisible(true).play('bolt');
      sprite.setScale(bolt.area).setPosition(bolt.x, bolt.y).setRotation(Math.atan2(bolt.vy, bolt.vx));
    });
    gems.forEach((gem, i) => {
      const image = this.gems[i];
      image.setVisible(gem.active);
      if (!gem.active) return;
      const size = i === GEMS.cap ? 2 : gem.value > 1 ? 1 : 0;
      image.setFrame(size).setPosition(Math.round(gem.x), Math.round(gem.y));
    });
  }
}
