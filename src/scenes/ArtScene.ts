import Phaser from 'phaser';
import { UI } from '../config/game';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';

/** Art approval screen: the first sprites at real size and enlarged. */
export class ArtScene extends Phaser.Scene {
  constructor() { super('Art'); }

  create(): void {
    const floor = this.add.tileSprite(0, 0, 1, 1, 'floor', 0).setOrigin(0);
    const style = { fontFamily: UI.font, fontSize: '12px', color: UI.text, backgroundColor: '#0b0d17', padding: { x: 4, y: 2 } };
    const label = (text: string) => this.add.text(0, 0, text, style).setOrigin(0.5);
    const actor = (key: string, scale = 1) => this.add.sprite(0, 0, key, 0).setScale(scale).play(key);

    const bigLabel = label('Close up (3x)');
    const big = [actor('hero-wren', 3), actor('swarmer', 3), actor('walker', 3)];
    const realLabel = label('Real size, in action');
    const player = actor('hero-wren');
    const walker = actor('walker');
    const crowd = Array.from({ length: 8 }, () => actor('swarmer'));
    const bolt = actor('bolt').setVisible(false);
    const impact = this.add.sprite(0, 0, 'impact', 0).setVisible(false);
    impact.on('animationcomplete', () => impact.setVisible(false));
    const back = createButton(this, 'Back', () => this.scene.start('Menu'), 120);

    let stage = { x: 0, y: 0, w: 0 };
    let shotTween: Phaser.Tweens.Tween | undefined;
    let shots = 0;

    // Loop: fire a bolt, flash the walker white, and on the third hit let it melt.
    const shoot = (): void => {
      if (walker.anims.currentAnim?.key === 'walker-death') return;
      bolt.setVisible(true).setPosition(player.x + 14, player.y);
      shotTween = this.tweens.add({
        targets: bolt, x: walker.x - 8, duration: 280,
        onComplete: () => {
          bolt.setVisible(false);
          impact.setVisible(true).setPosition(walker.x - 4, walker.y).play('impact');
          walker.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
          this.time.delayedCall(80, () => walker.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
          if (++shots % 3 === 0) {
            walker.play('walker-death');
            this.time.delayedCall(900, () => walker.play('walker'));
          }
        },
      });
    };
    this.time.addEvent({ delay: 800, loop: true, callback: shoot });

    onResize(this, (w, h) => {
      shotTween?.stop();
      bolt.setVisible(false);
      floor.setSize(w, h);
      const wide = w > h;
      const top = { x: wide ? w * 0.27 : w / 2, y: wide ? h * 0.4 : h * 0.24 };
      stage = { x: wide ? w * 0.73 : w / 2, y: wide ? h * 0.45 : h * 0.6, w: Math.min(280, wide ? w * 0.45 : w - 60) };
      bigLabel.setPosition(top.x, top.y - 70);
      big.forEach((sprite, i) => sprite.setPosition(top.x + (i - 1) * 90, top.y));
      realLabel.setPosition(stage.x, stage.y - 70);
      player.setPosition(stage.x - stage.w / 2, stage.y);
      walker.setPosition(stage.x + stage.w / 2, stage.y);
      crowd.forEach((s, i) => s.setPosition(stage.x - 66 + (i % 4) * 44, stage.y + 46 + Math.floor(i / 4) * 24 + (i % 2) * 6));
      back.setPosition(w / 2, h - 36);
    });
  }
}
