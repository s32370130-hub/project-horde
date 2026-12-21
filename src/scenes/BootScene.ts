import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create(): void {
    // Allow a second finger, e.g. tapping pause while the other thumb steers.
    this.input.addPointer(2);
    this.scene.start('Preload');
  }
}
