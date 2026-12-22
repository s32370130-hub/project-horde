import Phaser from 'phaser';
import { Horde } from '../entities/horde';

/** Draws the horde, reusing one sprite per enemy slot. */
export class EnemyManager {
  readonly horde: Horde;
  private readonly sprites: Phaser.GameObjects.Sprite[];

  constructor(scene: Phaser.Scene, random: () => number, capacity?: number) {
    this.horde = new Horde(random, capacity);
    this.sprites = this.horde.enemies.map(() => scene.add.sprite(0, 0, 'swarmer', 0).setVisible(false));
  }

  draw(playerX: number): void {
    this.horde.enemies.forEach((enemy, i) => {
      const sprite = this.sprites[i];
      if (!enemy.active) {
        sprite.setVisible(false);
        return;
      }
      if (!sprite.visible || sprite.anims.currentAnim?.key !== enemy.type.id) {
        sprite.setVisible(true).play({ key: enemy.type.id, startFrame: i % 4 });
      }
      if (enemy.flash > 0) sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      sprite.setPosition(Math.round(enemy.x), Math.round(enemy.y)).setFlipX(playerX < enemy.x).setDepth(enemy.y);
    });
  }
}
