import Phaser from 'phaser';
import { VIEW } from './config/game';
import { ArtScene } from './scenes/ArtScene';
import { audio } from './managers/audioManager';
import { watchAppSwitching } from './managers/pauseManager';
import { watchScreenSize } from './managers/scaleManager';
import { BootScene } from './scenes/BootScene';
import { ChestScene } from './scenes/ChestScene';
import { ListScene } from './scenes/ListScene';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';
import { LevelUpScene } from './scenes/LevelUpScene';
import { MenuScene } from './scenes/MenuScene';
import { PauseScene } from './scenes/PauseScene';
import { PreloadScene } from './scenes/PreloadScene';
import { ResultsScene } from './scenes/ResultsScene';

const parent = document.getElementById('game')!;

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent,
  backgroundColor: VIEW.background,
  pixelArt: true,
  // Sounds are synthesised by our own audio manager.
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, width: 360, height: 640 },
  scene: [BootScene, PreloadScene, MenuScene, GameScene, HudScene, PauseScene, ArtScene, ResultsScene, LevelUpScene, ChestScene, ListScene],
});

game.events.once(Phaser.Core.Events.READY, () => {
  watchScreenSize(game, parent);
  watchAppSwitching(game);
  audio.listen();
});

// Lets automated tests look inside the game. Not included in the published build.
if (import.meta.env.DEV) Object.assign(window, { game });
