import Phaser from 'phaser';
import { UI } from '../config/game';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const title = this.add.text(0, 0, 'PROJECT HORDE', { ...style, fontSize: '28px' }).setOrigin(0.5);
    const note = this.add.text(0, 0, 'Core gameplay test\n(working codename)', { ...style, fontSize: '14px' }).setOrigin(0.5);
    const play = createButton(this, 'Play', () => {
      // Stated explicitly: Phaser would otherwise reuse the last run's settings.
      this.scene.start('Game', { stress: false });
    });

    const art = createButton(this, 'Art sample', () => {
      this.scene.start('Art');
    }, 150, 15);
    const stress = createButton(this, 'Stress test', () => {
      this.scene.start('Game', { stress: true });
    }, 150, 15);

    onResize(this, (w, h) => {
      title.setPosition(w / 2, h * 0.3);
      note.setPosition(w / 2, h * 0.3 + 44);
      play.setPosition(w / 2, h * 0.6);
      art.setPosition(w / 2 - 79, h * 0.6 + 64);
      stress.setPosition(w / 2 + 79, h * 0.6 + 64);
    });
  }
}
