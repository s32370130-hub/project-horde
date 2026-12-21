import Phaser from 'phaser';
import { VIEW } from '../config/game';
import { computeView } from '../utils/scaling';

/** Keeps the canvas matched to the screen, including rotation. */
export function watchScreenSize(game: Phaser.Game, parent: HTMLElement): void {
  const apply = (): void => {
    const style = getComputedStyle(parent);
    const width = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = parent.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const view = computeView(width, height, window.devicePixelRatio || 1, VIEW.targetShortSide);
    game.scale.setZoom(view.cssZoom);
    game.scale.resize(view.width, view.height);
  };
  new ResizeObserver(apply).observe(parent);
  window.addEventListener('resize', apply);
  apply();
}
