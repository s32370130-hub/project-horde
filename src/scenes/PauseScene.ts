import Phaser from 'phaser';
import { UI } from '../config/game';
import { resumeGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create(): void {
    // Interactive, so touches do not fall through to the scenes underneath.
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.7).setOrigin(0).setInteractive();
    const title = this.add.text(0, 0, 'Paused', { fontFamily: UI.font, fontSize: '28px', color: UI.text }).setOrigin(0.5);
    const resume = (): void => resumeGame(this.game);
    const resumeButton = createButton(this, 'Resume', resume);
    const quit = createButton(this, 'Quit to menu', () => {
      this.scene.stop('Game');
      this.scene.stop('HUD');
      this.scene.start('Menu');
    });
    this.input.keyboard!.on('keydown-ESC', resume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard!.off('keydown-ESC', resume));

    onResize(this, (w, h) => {
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      title.setPosition(w / 2, h * 0.3);
      resumeButton.setPosition(w / 2, h * 0.5);
      quit.setPosition(w / 2, h * 0.5 + 64);
    });
  }
}
