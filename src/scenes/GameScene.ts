import Phaser from 'phaser';
import type { CharacterId } from '../data/characters';
import type { StageId } from '../data/stages';
import { World } from '../entities/world';
import { audio } from '../managers/audioManager';
import { InputManager } from '../managers/inputManager';
import { pauseGame } from '../managers/pauseManager';
import { recordRun, save, unlockedWeapons } from '../managers/saveManager';
import { WorldView } from '../managers/worldView';
import { onResize } from '../ui/layout';
import { settings } from '../utils/settings';

export interface GameData { stress?: boolean; character?: CharacterId; stage?: StageId; }

/** Shows one run. All rules live in World. */
export class GameScene extends Phaser.Scene {
  world!: World;
  banner = { text: '', until: 0 };
  private view!: WorldView;
  private controls!: InputManager;
  private sprite!: Phaser.GameObjects.Sprite;
  private floor!: Phaser.GameObjects.TileSprite;
  private chests = 0;
  private hurtUntil = 0;
  private recorded = false;

  constructor() { super('Game'); }

  create(data: GameData): void {
    const stress = data.stress === true;
    this.world = new World({
      stress,
      character: data.character ?? save.lastCharacter,
      stage: data.stage ?? save.lastStage,
      boons: stress ? {} : save.boons,
      unlocked: unlockedWeapons(),
      seed: Date.now(),
    });
    if (stress) {
      for (let i = 0; i < 250; i++) {
        const angle = (i / 250) * Math.PI * 2;
        this.world.dropGem(Math.cos(angle) * (60 + (i % 5) * 22), Math.sin(angle) * (60 + (i % 5) * 22), 1);
      }
      for (const id of ['bell', 'moths', 'arc', 'flask'] as const) this.world.build.levels.set(id, 4);
    }
    this.chests = 0;
    this.hurtUntil = 0;
    this.recorded = false;
    this.banner = { text: '', until: 0 };

    // The floor stays on screen and scrolls its pattern, so the world never ends.
    this.floor = this.add.tileSprite(0, 0, 1, 1, this.world.stage.floor, 0).setOrigin(0).setScrollFactor(0).setDepth(-1e9).setTint(this.world.stage.floorTint);
    this.sprite = this.add.sprite(0, 0, `hero-${this.world.build.character}`, 0).setDepth(5e7);
    this.view = new WorldView(this, this.world);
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

  update(time: number, delta: number): void {
    const world = this.world;
    // Capped, so a stutter never teleports anything.
    const { x, y } = this.controls.direction;
    world.step(Math.min(delta, 50) / 1000, x, y, this.scale.width, this.scale.height);

    let hits = false;
    let kills = false;
    for (const event of world.events) {
      this.view.event(event);
      if (event.kind === 'hit') hits = true;
      else if (event.kind === 'death') kills = true;
      else if (event.kind === 'chest') this.chests++;
      else if (event.kind === 'banner') this.banner = { text: event.text, until: world.elapsed + 3 };
      else if (event.kind === 'sound') {
        audio.play(event.name);
        if (event.name === 'hurt') {
          this.hurtUntil = time + 120;
          if (settings.shake) this.cameras.main.shake(120, 0.006);
        }
      }
    }
    world.events.length = 0;
    if (kills) audio.play('kill');
    else if (hits) audio.play('hit');

    const p = world.player;
    this.sprite.setPosition(Math.round(p.x), Math.round(p.y));
    if (x !== 0) this.sprite.setFlipX(x < 0);
    if (x !== 0 || y !== 0) this.sprite.play(`hero-${world.build.character}`, true);
    else this.sprite.stop().setFrame(0);
    if (time < this.hurtUntil) this.sprite.setTint(0xff6060);
    else this.sprite.clearTint();
    this.floor.setTilePosition(Math.round(p.x), Math.round(p.y));
    this.view.draw(world);

    if (world.outcome !== 'playing') {
      this.finish();
    } else if (this.chests > 0) {
      this.chests--;
      this.overlay('Chest');
    } else if (world.pendingChoices > 0) {
      this.overlay('LevelUp');
    }
  }

  private overlay(key: string): void {
    this.scene.pause();
    this.scene.run(key);
    this.scene.bringToTop(key);
  }

  /** Banks the run (once). Used when it ends and when the player quits. */
  record(): ReturnType<typeof recordRun> {
    const w = this.world;
    if (this.recorded || w.stress) return [];
    this.recorded = true;
    return recordRun({
      stage: w.stage.id, won: w.outcome === 'won', time: w.elapsed, level: w.experience.level,
      kills: w.kills, elites: w.elites, beacons: w.beaconsLit, evolutions: w.evolutions, coins: w.reward,
    });
  }

  private finish(): void {
    const w = this.world;
    const earned = this.record();
    audio.play(w.outcome === 'won' ? 'win' : 'death');
    this.scene.stop('HUD');
    this.scene.start('Results', {
      won: w.outcome === 'won', seconds: w.elapsed, level: w.experience.level, kills: w.kills,
      coins: w.stress ? 0 : w.reward, earned: earned.map((a) => a.name),
      run: { character: w.build.character, stage: w.stage.id },
    });
  }
}
