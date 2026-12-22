import Phaser from 'phaser';
import { createArtTextures } from '../art/textures';

/** Prepares all images before play. Art is drawn by code. */
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  create(): void {
    createArtTextures(this);
    this.scene.start('Menu');
  }
}
