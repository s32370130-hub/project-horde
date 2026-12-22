import Phaser from 'phaser';
import { UI } from '../config/game';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import type { GameScene } from './GameScene';

/** Opens a chest and says what was in it. */
export class ChestScene extends Phaser.Scene {
  constructor() { super('Chest'); }

  create(): void {
    const reward = (this.scene.get('Game') as GameScene).world.openChest();
    const readyAt = performance.now() + 500;
    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.78).setOrigin(0).setInteractive();
    const chest = this.add.image(0, 0, 'chest', 0).setScale(5);
    this.tweens.add({ targets: chest, scale: 6, duration: 250, yoyo: true });
    const title = this.add.text(0, 0, reward.title, { ...style, fontSize: '24px', color: '#ffe79a' }).setOrigin(0.5);
    const text = this.add.text(0, 0, reward.text, { ...style, fontSize: '14px' }).setOrigin(0.5);
    const done = (): void => {
      if (performance.now() < readyAt) return;
      this.scene.stop();
      this.scene.resume('Game');
    };
    const button = createButton(this, 'Continue', done);
    this.input.keyboard!.on('keydown-ENTER', done);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard!.off('keydown-ENTER', done));
    onResize(this, (w, h) => {
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      chest.setPosition(w / 2, h * 0.22);
      title.setPosition(w / 2, h * 0.42);
      text.setPosition(w / 2, h * 0.57).setWordWrapWidth(w - 24);
      button.setPosition(w / 2, h - 44);
    });
  }
}
