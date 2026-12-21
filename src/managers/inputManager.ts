import Phaser from 'phaser';
import { JOYSTICK, UI } from '../config/game';
import { keyVector, stickVector, type Vec } from '../utils/direction';

/** Floating joystick (appears under the thumb) plus WASD and arrow keys. */
export class InputManager {
  private pointerId: number | null = null;
  private stick: Vec = { x: 0, y: 0 };
  private readonly base: Phaser.GameObjects.Arc;
  private readonly knob: Phaser.GameObjects.Arc;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key>;

  constructor(private readonly scene: Phaser.Scene) {
    this.base = scene.add.circle(0, 0, JOYSTICK.radius, 0xffffff, 0.08)
      .setStrokeStyle(2, 0xffffff, 0.35).setDepth(100).setVisible(false);
    this.knob = scene.add.circle(0, 0, JOYSTICK.radius * 0.45, UI.accent, 0.7)
      .setDepth(101).setVisible(false);
    this.keys = scene.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as Record<string, Phaser.Input.Keyboard.Key>;

    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  get direction(): Vec {
    const k = this.keys;
    const keys = keyVector(
      k.A.isDown || k.LEFT.isDown,
      k.D.isDown || k.RIGHT.isDown,
      k.W.isDown || k.UP.isDown,
      k.S.isDown || k.DOWN.isDown,
    );
    return keys.x !== 0 || keys.y !== 0 ? keys : this.stick;
  }

  /** Forget any held thumb or key, so nothing stays stuck after a pause. */
  reset(): void {
    this.pointerId = null;
    this.stick = { x: 0, y: 0 };
    this.base.setVisible(false);
    this.knob.setVisible(false);
    this.scene.input.keyboard?.resetKeys();
  }

  private onDown(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (this.pointerId !== null || over.length > 0) return;
    this.pointerId = pointer.id;
    this.base.setPosition(pointer.x, pointer.y).setVisible(true);
    this.knob.setPosition(pointer.x, pointer.y).setVisible(true);
  }

  private onMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.pointerId) return;
    const dx = pointer.x - this.base.x;
    const dy = pointer.y - this.base.y;
    this.stick = stickVector(dx, dy, JOYSTICK.radius, JOYSTICK.deadZone);
    const clamp = Math.min(1, JOYSTICK.radius / (Math.hypot(dx, dy) || 1));
    this.knob.setPosition(this.base.x + dx * clamp, this.base.y + dy * clamp);
  }

  private onUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.pointerId) this.reset();
  }

  private destroy(): void {
    this.scene.input.off('pointerdown', this.onDown, this);
    this.scene.input.off('pointermove', this.onMove, this);
    this.scene.input.off('pointerup', this.onUp, this);
    this.scene.input.off('pointerupoutside', this.onUp, this);
    this.pointerId = null;
    this.stick = { x: 0, y: 0 };
  }
}
