import Phaser from 'phaser';
import { PALETTE } from './palette';
import { SHEETS } from './sprites';

/** Turns the text sprites into game textures, with one animation per sheet. */
export function createArtTextures(scene: Phaser.Scene): void {
  for (const [name, frames] of Object.entries(SHEETS)) {
    if (scene.textures.exists(name)) continue;
    const width = frames[0][0].length;
    const height = frames[0].length;
    const texture = scene.textures.createCanvas(name, width * frames.length, height)!;
    const context = texture.getContext();
    frames.forEach((frame, index) => {
      frame.forEach((row, y) => {
        [...row].forEach((pixel, x) => {
          if (pixel === '.') return;
          context.fillStyle = PALETTE[pixel];
          context.fillRect(index * width + x, y, 1, 1);
        });
      });
      texture.add(index, 0, index * width, 0, width, height);
    });
    texture.refresh();

    const death = name.endsWith('-death') || name === 'impact';
    scene.anims.create({
      key: name,
      frames: frames.map((_, frame) => ({ key: name, frame })),
      frameRate: death ? 10 : 8,
      repeat: death ? 0 : -1,
    });
  }
}
