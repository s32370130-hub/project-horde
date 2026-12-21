import Phaser from 'phaser';
import { UI } from '../config/game';
import { pauseGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';

export class HudScene extends Phaser.Scene {
  private stats!: Phaser.GameObjects.Text;
  private nextUpdate = 0;

  constructor() { super('HUD'); }

  create(): void {
    this.nextUpdate = 0;
    this.stats = this.add.text(8, 8, '', { fontFamily: UI.font, fontSize: '12px', color: UI.text });
    const pause = createButton(this, 'II', () => pauseGame(this.game), 48);
    onResize(this, (w) => pause.setPosition(w - 32, 32));
  }

  update(time: number): void {
    if (time < this.nextUpdate) return;
    this.nextUpdate = time + 500;
    this.stats.setText(`FPS ${Math.round(this.game.loop.actualFps)}\n${this.scale.width}x${this.scale.height}`);
  }
}
