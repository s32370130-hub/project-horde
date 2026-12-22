import Phaser from 'phaser';
import { UI } from '../config/game';

/** A touch-friendly button. It reacts when the finger lifts while still on it. */
export function createButton(
  scene: Phaser.Scene,
  label: string,
  onPress: () => void,
  width: number = UI.buttonWidth,
  fontSize = 18,
): Phaser.GameObjects.Container {
  const box = scene.add.rectangle(0, 0, width, UI.buttonHeight, UI.panel).setStrokeStyle(2, UI.accent);
  const text = scene.add.text(0, 0, label, { fontFamily: UI.font, fontSize: `${fontSize}px`, color: UI.text }).setOrigin(0.5);
  let pressed = false;
  box.setInteractive({ useHandCursor: true })
    .on('pointerdown', () => { pressed = true; box.setFillStyle(0x333b66); })
    .on('pointerout', () => { pressed = false; box.setFillStyle(UI.panel); })
    .on('pointerup', () => {
      box.setFillStyle(UI.panel);
      if (!pressed) return;
      pressed = false;
      onPress();
    });
  return scene.add.container(0, 0, [box, text]);
}
