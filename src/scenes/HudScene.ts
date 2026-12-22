import Phaser from 'phaser';
import { PLAYER } from '../config/balance';
import { UI } from '../config/game';
import { pauseGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import { formatTime } from '../utils/time';
import type { GameScene } from './GameScene';

export class HudScene extends Phaser.Scene {
  private stats!: Phaser.GameObjects.Text;
  private timer!: Phaser.GameObjects.Text;
  private health!: Phaser.GameObjects.Rectangle;
  private nextUpdate = 0;

  constructor() { super('HUD'); }

  create(): void {
    this.nextUpdate = 0;
    const style = { fontFamily: UI.font, color: UI.text, stroke: '#0b0d17', strokeThickness: 3 };
    const back = this.add.rectangle(8, 8, 124, 14, 0x0b0d17).setOrigin(0).setStrokeStyle(1, 0xf4ecd8);
    this.health = this.add.rectangle(back.x + 2, back.y + 2, 120, 10, 0xd9485f).setOrigin(0);
    this.stats = this.add.text(8, 28, '', { ...style, fontSize: '12px' });
    this.timer = this.add.text(0, 8, '', { ...style, fontSize: '18px' }).setOrigin(0.5, 0);
    const pause = createButton(this, 'II', () => pauseGame(this.game), 48);
    onResize(this, (w) => {
      this.timer.setX(w / 2);
      pause.setPosition(w - 32, 32);
    });
  }

  update(time: number): void {
    const game = this.scene.get('Game') as GameScene;
    if (!game.player) return;
    this.health.setScale(game.player.health / PLAYER.health, 1);
    if (time < this.nextUpdate) return;
    this.nextUpdate = time + 250;
    this.timer.setText(formatTime(game.elapsed));
    this.stats.setText(`FPS ${Math.round(this.game.loop.actualFps)}\nEnemies ${game.enemies.horde.count}`);
  }
}
