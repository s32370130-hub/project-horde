import Phaser from 'phaser';
import { TEST_BOX } from '../config/game';
import { InputManager } from '../managers/inputManager';
import { pauseGame } from '../managers/pauseManager';
import { onResize } from '../ui/layout';

/** Phase 2: a box you can move. Real gameplay starts in Phase 3. */
export class GameScene extends Phaser.Scene {
  private controls!: InputManager;
  private box!: Phaser.Physics.Arcade.Image;

  constructor() { super('Game'); }

  create(): void {
    const floor = this.add.tileSprite(0, 0, 1, 1, 'test-floor').setOrigin(0);
    this.box = this.physics.add.image(this.scale.width / 2, this.scale.height / 2, 'test-box');
    this.box.setCollideWorldBounds(true);
    this.controls = new InputManager(this);

    onResize(this, (w, h) => {
      floor.setSize(w, h);
      this.physics.world.setBounds(0, 0, w, h);
      this.box.setPosition(Phaser.Math.Clamp(this.box.x, 10, w - 10), Phaser.Math.Clamp(this.box.y, 10, h - 10));
      this.controls.reset();
    });

    const pause = (): void => pauseGame(this.game);
    this.input.keyboard!.on('keydown-ESC', pause);
    const reset = (): void => this.controls.reset();
    this.events.on(Phaser.Scenes.Events.PAUSE, reset);
    this.events.on(Phaser.Scenes.Events.RESUME, reset);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard!.off('keydown-ESC', pause);
      this.events.off(Phaser.Scenes.Events.PAUSE, reset);
      this.events.off(Phaser.Scenes.Events.RESUME, reset);
    });

    this.scene.run('HUD');
    this.scene.bringToTop('HUD');
  }

  update(): void {
    const { x, y } = this.controls.direction;
    this.box.setVelocity(x * TEST_BOX.speed, y * TEST_BOX.speed);
  }
}
