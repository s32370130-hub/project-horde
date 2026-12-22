import Phaser from 'phaser';
import { UI } from '../config/game';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import { formatTime } from '../utils/time';

export class ResultsScene extends Phaser.Scene {
  constructor() { super('Results'); }

  create(data: { seconds: number; level: number; kills: number }): void {
    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const title = this.add.text(0, 0, 'You fell', { ...style, fontSize: '28px' }).setOrigin(0.5);
    const time = this.add.text(0, 0, `Survived ${formatTime(data.seconds)}\nLevel ${data.level}   Defeated ${data.kills}`, { ...style, fontSize: '16px' }).setOrigin(0.5);
    const again = createButton(this, 'Try again', () => this.scene.start('Game', { stress: false }));
    const menu = createButton(this, 'Menu', () => this.scene.start('Menu'));
    onResize(this, (w, h) => {
      title.setPosition(w / 2, h * 0.25);
      time.setPosition(w / 2, h * 0.25 + 44);
      again.setPosition(w / 2, h * 0.55);
      menu.setPosition(w / 2, h * 0.55 + 64);
    });
  }
}
