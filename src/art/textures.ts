import Phaser from 'phaser';
import { PALETTE } from './palette';
import { SHEETS } from './sheets';

export const DIGIT_FONT = 'digit-font';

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
    // Gems and digits are picked frame by frame, not animated.
    if (name === 'gem' || name === 'digits' || name === 'beacon' || name.startsWith('icon-')) continue;

    const death = name.endsWith('-death') || name === 'impact';
    scene.anims.create({
      key: name,
      frames: frames.map((_, frame) => ({ key: name, frame })),
      frameRate: death ? 10 : 8,
      repeat: death ? 0 : -1,
    });
  }
  if (!scene.cache.bitmapFont.exists(DIGIT_FONT)) {
    const config = { image: 'digits', width: 5, height: 7, chars: '0123456789', charsPerRow: 10 };
    scene.cache.bitmapFont.add(DIGIT_FONT, Phaser.GameObjects.RetroFont.Parse(scene, config as Phaser.Types.GameObjects.BitmapText.RetroFontConfig));
  }
}
