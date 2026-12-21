import Phaser from 'phaser';

/** Run a layout function now and after every screen change, until the scene closes. */
export function onResize(scene: Phaser.Scene, layout: (width: number, height: number) => void): void {
  const run = (): void => layout(scene.scale.width, scene.scale.height);
  scene.scale.on(Phaser.Scale.Events.RESIZE, run);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, run));
  run();
}
