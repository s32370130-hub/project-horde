import Phaser from 'phaser';
import { UI } from '../config/game';
import { save } from '../managers/saveManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const sky = this.add.tileSprite(0, 0, 1, 1, 'floor', 0).setOrigin(0).setAlpha(0.6);
    const title = this.add.text(0, 0, 'PROJECT HORDE', { ...style, fontSize: '28px', stroke: '#0b0d17', strokeThickness: 5 }).setOrigin(0.5);
    const note = this.add.text(0, 0, `Lanternfall (working title)\nCoins ${save.coins}`, { ...style, fontSize: '13px', color: '#ffe79a' }).setOrigin(0.5);
    const hero = this.add.sprite(0, 0, `hero-${save.lastCharacter}`, 0).setScale(3).play(`hero-${save.lastCharacter}`);
    const go = (page: string) => () => this.scene.start('List', { page });
    const play = createButton(this, 'Play', go('characters'));
    const small = [
      createButton(this, 'Upgrades', go('shop'), 150, 15),
      createButton(this, 'Awards', go('achievements'), 150, 15),
      createButton(this, 'Settings', go('settings'), 150, 15),
      createButton(this, 'How to play', go('help'), 150, 15),
    ];
    onResize(this, (w, h) => {
      const wide = w > h;
      const x = wide ? w * 0.68 : w / 2;
      const left = wide ? w * 0.27 : w / 2;
      sky.setSize(w, h);
      title.setPosition(left, wide ? 60 : h * 0.14);
      note.setPosition(left, wide ? 108 : h * 0.14 + 46);
      hero.setPosition(left, wide ? 220 : h * 0.4);
      const top = wide ? h * 0.3 : h * 0.62;
      play.setPosition(x, top);
      small.forEach((b, i) => b.setPosition(x + (i % 2 ? 79 : -79), top + 62 + Math.floor(i / 2) * 56));
    });
  }
}
