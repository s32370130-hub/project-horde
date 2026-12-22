import Phaser from 'phaser';
import { createArtTextures } from '../art/textures';

/** Prepares all images before play. Art is drawn by code. */
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  create(): void {
    const g = this.make.graphics({}, false);

    // Test stand-ins for Phase 2 only; replaced by real art after the art approval gate.
    g.fillStyle(0xf2b84b).fillRect(0, 0, 20, 20);
    g.lineStyle(2, 0xfff4d0).strokeRect(1, 1, 18, 18);
    g.generateTexture('test-box', 20, 20);

    g.clear();
    g.fillStyle(0x12162a).fillRect(0, 0, 32, 32);
    g.fillStyle(0x1d2340).fillRect(0, 0, 32, 1).fillRect(0, 0, 1, 32);
    g.generateTexture('test-floor', 32, 32);

    g.destroy();
    createArtTextures(this);
    this.scene.start('Menu');
  }
}
