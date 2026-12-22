import Phaser from 'phaser';
import { UI } from '../config/game';
import { itemById } from '../data/upgrades';
import { resumeGame } from '../managers/pauseManager';
import { createButton } from '../ui/button';
import { recipe } from '../ui/describe';
import { onResize } from '../ui/layout';
import { settings, toggleSetting, type SettingName } from '../utils/settings';
import type { GameScene } from './GameScene';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create(): void {
    const game = this.scene.get('Game') as GameScene;
    const build = game.world.build;
    // Interactive, so touches do not fall through to the scenes underneath.
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.82).setOrigin(0).setInteractive();
    const title = this.add.text(0, 0, 'Paused', { fontFamily: UI.font, fontSize: '22px', color: UI.text }).setOrigin(0.5);
    const lines = [
      ...build.weapons().map((id) => `${game.world.arsenal.describe(id)}  ${build.evolved.has(id) ? 'evolved' : build.level(id)}`),
      ...build.weapons().filter((id) => !build.evolved.has(id) && recipe(id)).map((id) => `  ${itemById(id).name}: ${recipe(id)}`),
      ...build.passives().map((id) => `${itemById(id).name}  ${build.level(id)}`),
    ];
    const list = this.add.text(0, 0, lines.join('\n'), { fontFamily: UI.font, fontSize: '11px', color: '#9ff3ff' }).setOrigin(0.5, 0);

    const resume = (): void => resumeGame(this.game);
    const resumeButton = createButton(this, 'Resume', resume);
    let armed = false;
    const quit = createButton(this, 'End run', () => {
      // Two taps, so a run is not thrown away by accident. Coins are kept.
      if (!armed) {
        armed = true;
        (quit.list[1] as Phaser.GameObjects.Text).setText('Tap to confirm');
        return;
      }
      game.record();
      this.scene.stop('Game');
      this.scene.stop('HUD');
      this.scene.start('Menu');
    });
    const options: Array<[SettingName, string]> = [['sound', 'Sound'], ['music', 'Music'], ['shake', 'Shake'], ['numbers', 'Numbers']];
    const toggles = options.map(([name, label]) => {
      const text = (): string => `${label} ${settings[name] ? 'on' : 'off'}`;
      const button = createButton(this, text(), () => {
        toggleSetting(name);
        (button.list[1] as Phaser.GameObjects.Text).setText(text());
      }, 150, 14);
      return button;
    });
    this.input.keyboard!.on('keydown-ESC', resume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard!.off('keydown-ESC', resume));

    onResize(this, (w, h) => {
      const wide = w > h;
      const x = wide ? w * 0.3 : w / 2;
      const top = wide ? 72 : h - 232;
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      title.setPosition(x, wide ? 26 : 90);
      list.setPosition(wide ? w * 0.75 : w / 2, wide ? 70 : 120).setWordWrapWidth(wide ? w * 0.42 : w - 24);
      resumeButton.setPosition(x, top);
      quit.setPosition(x, top + 54);
      toggles.forEach((button, i) => button.setPosition(x + (i % 2 ? 79 : -79), top + 112 + Math.floor(i / 2) * 54));
    });
  }
}
