import Phaser from 'phaser';
import { UI } from '../config/game';
import { resumeGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { settings, toggleSetting, type SettingName } from '../utils/settings';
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
    const options: Array<[SettingName, string]> = [['sound', 'Sound'], ['shake', 'Shake'], ['numbers', 'Numbers']];
    const toggles = options.map(([name, label]) => {
      const text = (): string => `${label} ${settings[name] ? 'on' : 'off'}`;
      const button = createButton(this, text(), () => {
        toggleSetting(name);
        (button.list[1] as Phaser.GameObjects.Text).setText(text());
      }, 108, 13);
      return button;
    });
    this.input.keyboard!.on('keydown-ESC', resume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard!.off('keydown-ESC', resume));

    onResize(this, (w, h) => {
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      title.setPosition(w / 2, h * 0.3);
      resumeButton.setPosition(w / 2, h * 0.5);
      quit.setPosition(w / 2, h * 0.5 + 64);
      toggles.forEach((button, i) => button.setPosition(w / 2 + (i - 1) * 114, h * 0.5 + 128));
    });
  }
}
