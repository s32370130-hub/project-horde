import Phaser from 'phaser';
import { STRESS } from '../config/balance';
import { UI } from '../config/game';
import { pauseGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import { formatTime } from '../utils/time';
import type { GameScene } from './GameScene';

export class HudScene extends Phaser.Scene {
  private stats!: Phaser.GameObjects.Text;
  private timer!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private bossName!: Phaser.GameObjects.Text;
  private bars!: Phaser.GameObjects.Graphics;
  private nextUpdate = 0;
  private lowest = Infinity;

  constructor() { super('HUD'); }

  create(): void {
    this.nextUpdate = 0;
    this.lowest = Infinity;
    const style = { fontFamily: UI.font, color: UI.text, stroke: '#0b0d17', strokeThickness: 3, align: 'center' };
    this.bars = this.add.graphics();
    this.stats = this.add.text(8, 38, '', { ...style, fontSize: '12px', align: 'left' });
    this.timer = this.add.text(0, 8, '', { ...style, fontSize: '18px' }).setOrigin(0.5, 0);
    this.banner = this.add.text(0, 0, '', { ...style, fontSize: '16px', color: '#ffe79a' }).setOrigin(0.5);
    this.bossName = this.add.text(0, 0, '', { ...style, fontSize: '12px' }).setOrigin(0.5);
    const pause = createButton(this, 'II', () => pauseGame(this.game), 48);
    onResize(this, (w, h) => {
      this.timer.setX(w / 2);
      pause.setPosition(w - 32, 32);
      this.banner.setPosition(w / 2, h * 0.22).setWordWrapWidth(w - 24);
      this.bossName.setPosition(w / 2, h - 30);
    });
  }

  update(time: number): void {
    const game = this.scene.get('Game') as GameScene;
    const world = game.world;
    if (!world) return;
    const { width, height } = this.scale;
    const bar = (x: number, y: number, w: number, h: number, share: number, colour: number): void => {
      this.bars.fillStyle(0x0b0d17, 1).fillRect(x, y, w, h).lineStyle(1, 0xf4ecd8).strokeRect(x, y, w, h);
      this.bars.fillStyle(colour, 1).fillRect(x + 2, y + 2, (w - 4) * Phaser.Math.Clamp(share, 0, 1), h - 4);
    };
    this.bars.clear();
    bar(8, 8, 124, 14, world.player.health / world.build.maxHealth, 0xd9485f);
    bar(8, 25, 124, 8, world.experience.progress, 0x3fb8e8);
    if (world.boss) bar(20, height - 20, width - 40, 12, world.boss.health / world.boss.maxHealth, 0x8a67c9);
    this.bossName.setText(world.boss ? world.boss.type.name : '');
    this.banner.setText(world.elapsed < game.banner.until ? game.banner.text : '');

    // Arrows at the screen edge point to things worth walking to.
    const arrow = (x: number, y: number, colour: number): void => {
      const dx = x - world.player.x;
      const dy = y - world.player.y;
      if (Math.abs(dx) < width / 2 && Math.abs(dy) < height / 2) return;
      const scale = Math.min((width / 2 - 16) / Math.abs(dx || 1), (height / 2 - 16) / Math.abs(dy || 1));
      const ax = width / 2 + dx * scale;
      const ay = height / 2 + dy * scale;
      const a = Math.atan2(dy, dx);
      this.bars.fillStyle(colour, 1).fillTriangle(
        ax + Math.cos(a) * 9, ay + Math.sin(a) * 9,
        ax + Math.cos(a + 2.5) * 8, ay + Math.sin(a + 2.5) * 8,
        ax + Math.cos(a - 2.5) * 8, ay + Math.sin(a - 2.5) * 8);
    };
    if (world.beacon) arrow(world.beacon.x, world.beacon.y, 0xffe79a);
    for (const item of world.pickups) if (item.active && item.kind === 'chest') arrow(item.x, item.y, 0xf2b84b);

    if (time < this.nextUpdate) return;
    this.nextUpdate = time + 250;
    this.timer.setText(formatTime(world.elapsed));
    const fps = Math.round(this.game.loop.actualFps);
    const lines = [`Level ${world.experience.level}`, `Defeated ${world.kills}`, `Coins ${world.coins}`, `FPS ${fps}`];
    if (world.stress) {
      lines.push(`Enemies ${world.horde.count}`);
      if (world.elapsed > STRESS.warmupSeconds) {
        this.lowest = Math.min(this.lowest, fps);
        lines.push(`Lowest FPS ${this.lowest}`);
      }
    }
    this.stats.setText(lines.join('\n'));
  }
}
