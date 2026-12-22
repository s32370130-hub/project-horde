import Phaser from 'phaser';
import { UI } from '../config/game';
import type { CharacterId } from '../data/characters';
import type { StageId } from '../data/stages';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import { formatTime } from '../utils/time';

interface Result {
  won: boolean; seconds: number; level: number; kills: number; coins: number; earned: string[];
  run: { character: CharacterId; stage: StageId };
}

export class ResultsScene extends Phaser.Scene {
  constructor() { super('Results'); }

  create(data: Result): void {
    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const title = this.add.text(0, 0, data.won ? 'Dawn breaks!' : 'You fell', { ...style, fontSize: '28px', color: data.won ? '#ffe79a' : UI.text }).setOrigin(0.5);
    const stats = this.add.text(0, 0, `Survived ${formatTime(data.seconds)}\nLevel ${data.level}   Defeated ${data.kills}\nCoins earned ${data.coins}`,
      { ...style, fontSize: '14px' }).setOrigin(0.5);
    const shown = data.earned.slice(0, 6);
    const more = data.earned.length - shown.length;
    const earned = this.add.text(0, 0, shown.length ? `Unlocked:\n${shown.join('\n')}${more > 0 ? `\n+${more} more` : ''}` : '',
      { ...style, fontSize: '12px', color: '#9ff3ff' }).setOrigin(0.5, 0);
    const again = createButton(this, 'Try again', () => this.scene.start('Game', { stress: false, ...data.run }), 150);
    const menu = createButton(this, 'Menu', () => this.scene.start('Menu'), 150);
    onResize(this, (w, h) => {
      const wide = w > h;
      title.setPosition(w / 2, wide ? 34 : h * 0.16);
      stats.setPosition(wide ? w * 0.3 : w / 2, wide ? 130 : h * 0.16 + 64);
      earned.setPosition(wide ? w * 0.7 : w / 2, wide ? 70 : h * 0.16 + 112);
      again.setPosition(w / 2 - (wide ? 80 : 0), wide ? h - 40 : h - 108);
      menu.setPosition(w / 2 + (wide ? 80 : 0), wide ? h - 40 : h - 48);
    });
  }
}
