import Phaser from 'phaser';
import { PLAYER, STRESS } from '../config/balance';
import { Build } from '../entities/build';
import { Experience } from '../entities/experience';
import { GemField } from '../entities/gems';
import { PlayerState } from '../entities/playerState';
import { Weapon } from '../entities/weapon';
import { audio } from '../managers/audioManager';
import { CombatView } from '../managers/combatView';
import { EnemyManager } from '../managers/enemyManager';
import { InputManager } from '../managers/inputManager';
import { pauseGame } from '../managers/pauseManager';
import { onResize } from '../ui/layout';
import { createRandom } from '../utils/random';
import { settings } from '../utils/settings';

export class GameScene extends Phaser.Scene {
  player!: PlayerState;
  enemies!: EnemyManager;
  /** Seconds survived; does not advance while paused. */
  elapsed = 0;
  experience!: Experience;
  build!: Build;
  random!: () => number;
  kills = 0;
  stress = false;
  private weapon!: Weapon;
  private gems!: GemField;
  private view!: CombatView;
  private controls!: InputManager;
  private sprite!: Phaser.GameObjects.Sprite;
  private floor!: Phaser.GameObjects.TileSprite;

  constructor() { super('Game'); }

  create(data: { stress?: boolean }): void {
    this.stress = data.stress === true;
    this.elapsed = 0;
    this.player = new PlayerState();
    this.experience = new Experience();
    this.kills = 0;
    this.build = new Build();
    this.random = createRandom(Date.now() ^ 0x5eed);
    this.weapon = new Weapon(this.build);
    this.gems = new GemField();
    // The floor stays on screen and scrolls its pattern, so the world never ends.
    this.floor = this.add.tileSprite(0, 0, 1, 1, 'floor', 0).setOrigin(0).setScrollFactor(0).setDepth(-1e9);
    this.sprite = this.add.sprite(0, 0, 'player', 0);
    this.enemies = new EnemyManager(this, createRandom(Date.now()), this.stress ? STRESS.enemies : undefined);
    if (this.stress) {
      const { width, height } = this.scale;
      this.enemies.horde.fill(0, 0, width / 2, height / 2, true);
      // A ring of gems out of reach, so they stay on screen.
      for (let i = 0; i < STRESS.gems; i++) {
        const angle = (i / STRESS.gems) * Math.PI * 2;
        const distance = 60 + (i % 5) * 22;
        this.gems.drop(Math.cos(angle) * distance, Math.sin(angle) * distance, 1);
      }
    }
    this.view = new CombatView(this);
    this.controls = new InputManager(this);
    this.cameras.main.startFollow(this.sprite, true);

    onResize(this, (w, h) => {
      this.cameras.main.setSize(w, h);
      this.floor.setSize(w, h);
      this.controls.reset();
    });

    const pause = (): void => pauseGame(this.game);
    this.input.keyboard!.on('keydown-ESC', pause);
    const reset = (): void => this.controls.reset();
    this.events.on(Phaser.Scenes.Events.PAUSE, reset);
    this.events.on(Phaser.Scenes.Events.RESUME, reset);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard!.off('keydown-ESC', pause);
      this.events.off(Phaser.Scenes.Events.PAUSE, reset);
      this.events.off(Phaser.Scenes.Events.RESUME, reset);
    });

    this.scene.run('HUD');
    this.scene.bringToTop('HUD');
  }

  update(_time: number, delta: number): void {
    // Capped, so a stutter never teleports anything.
    const seconds = Math.min(delta, 50) / 1000;
    this.elapsed += seconds;
    const { x, y } = this.controls.direction;
    const player = this.player;
    player.x += x * PLAYER.speed * seconds;
    player.y += y * PLAYER.speed * seconds;
    player.tick(seconds);

    const { width, height } = this.scale;
    const damage = this.enemies.horde.step(seconds, this.elapsed, player.x, player.y, PLAYER.radius, width / 2, height / 2);
    // The player cannot be hurt during the stress test.
    if (!this.stress && damage > 0 && player.hit(damage)) {
      audio.play('hurt');
      if (settings.shake) this.cameras.main.shake(120, 0.006);
      this.sprite.setTint(0xff6060);
      this.time.delayedCall(120, () => this.sprite.clearTint());
    }

    const horde = this.enemies.horde;
    if (this.stress) horde.fill(player.x, player.y, width / 2, height / 2, false);
    const shot = this.weapon.step(seconds, horde, player.x, player.y, width / 2, height / 2);
    if (shot.fired) audio.play('shoot');
    for (const hit of shot.hits) {
      this.view.hit(hit, settings.numbers);
      audio.play(hit.killed ? 'kill' : 'hit');
      if (hit.killed) {
        this.kills++;
        this.gems.drop(hit.enemyX, hit.enemyY, hit.type.xp);
      }
    }
    const gained = this.gems.step(seconds, player.x, player.y);
    if (gained > 0) audio.play(this.experience.add(gained) ? 'level' : 'gem');

    // Always drawn above creatures, so the player is never lost in a crowd.
    this.sprite.setPosition(Math.round(player.x), Math.round(player.y)).setDepth(5e7);
    if (x !== 0) this.sprite.setFlipX(x < 0);
    if (x !== 0 || y !== 0) {
      this.sprite.play('player', true);
    } else {
      this.sprite.stop();
      this.sprite.setFrame(0);
    }
    this.floor.setTilePosition(Math.round(player.x), Math.round(player.y));
    this.enemies.draw(player.x);
    this.view.draw(this.weapon.bolts, this.gems.gems);

    if (player.dead) {
      this.scene.stop('HUD');
      audio.play('death');
      this.scene.start('Results', { seconds: this.elapsed, level: this.experience.level, kills: this.kills });
    } else if (!this.stress && this.experience.level - 1 > this.build.choicesMade) {
      this.scene.pause();
      this.scene.run('LevelUp');
      this.scene.bringToTop('LevelUp');
    }
  }
}
