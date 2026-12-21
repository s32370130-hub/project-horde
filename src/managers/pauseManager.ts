import Phaser from 'phaser';

export function pauseGame(game: Phaser.Game): void {
  const scenes = game.scene;
  if (!scenes.isActive('Game')) return;
  scenes.pause('Game');
  scenes.run('Pause');
  scenes.bringToTop('Pause');
}

export function resumeGame(game: Phaser.Game): void {
  game.scene.stop('Pause');
  game.scene.resume('Game');
}

/** Pause by itself when the player switches apps or tabs. */
export function watchAppSwitching(game: Phaser.Game): void {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame(game);
  });
  window.addEventListener('blur', () => pauseGame(game));
}
