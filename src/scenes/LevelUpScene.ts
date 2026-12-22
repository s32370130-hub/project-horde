import Phaser from 'phaser';
import { UI } from '../config/game';
import { ITEMS, REST_HEAL, type UpgradeId } from '../data/upgrades';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import type { GameScene } from './GameScene';

/** Stops the run and offers upgrade cards. */
export class LevelUpScene extends Phaser.Scene {
  offers: UpgradeId[] = [];
  private readyAt = 0;

  constructor() { super('LevelUp'); }

  create(): void {
    const run = this.scene.get('Game') as GameScene;
    const build = run.build;
    this.offers = build.offers(run.random);
    this.readyAt = performance.now() + 450;

    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.75).setOrigin(0).setInteractive();
    const title = this.add.text(0, 0, 'Level up!', { ...style, fontSize: '24px' }).setOrigin(0.5);

    // A short delay, so a thumb that was steering cannot pick a card by accident.
    const choose = (index: number): void => {
      const id = this.offers[index];
      if (!id || performance.now() < this.readyAt) return;
      build.take(id);
      if (id === 'rest') run.player.heal(REST_HEAL);
      if (run.experience.level - 1 > build.choicesMade) {
        this.scene.restart();
        return;
      }
      this.scene.stop();
      this.scene.resume('Game');
    };

    let cards: Array<{ box: Phaser.GameObjects.Rectangle; name: Phaser.GameObjects.Text; text: Phaser.GameObjects.Text }> = [];
    let layoutCards = (): void => {};
    const drawCards = (): void => {
      cards.forEach((c) => { c.box.destroy(); c.name.destroy(); c.text.destroy(); });
      cards = this.offers.map((id, index) => {
        const item = ITEMS.find((i) => i.id === id);
        const level = item ? build.levels[item.id] : 0;
        const box = this.add.rectangle(0, 0, 10, 10, UI.panel).setStrokeStyle(2, UI.accent).setInteractive();
        let pressed = false;
        box.on('pointerdown', () => { pressed = true; })
          .on('pointerout', () => { pressed = false; })
          .on('pointerup', () => { if (pressed) choose(index); pressed = false; });
        const heading = item ? `${item.name}\n${level === 0 ? 'New' : `Level ${level + 1}`} ${item.kind}` : 'Rest';
        const name = this.add.text(0, 0, heading, { ...style, fontSize: '15px' }).setOrigin(0.5);
        const body = item ? item.levels[level] : `Restore ${REST_HEAL} health`;
        const text = this.add.text(0, 0, body, { ...style, fontSize: '13px', color: '#9ff3ff' }).setOrigin(0.5);
        return { box, name, text };
      });
    };

    const reroll = createButton(this, 'Reroll (1)', () => {
      if (build.rerolls < 1 || performance.now() < this.readyAt) return;
      build.rerolls--;
      this.offers = build.offers(run.random, this.offers);
      drawCards();
      layoutCards();
      reroll.setVisible(false);
    }, 160);
    // Shown only when a reroll is left and could change something.
    reroll.setVisible(build.rerolls > 0 && build.available().length > 3);

    drawCards();
    onResize(this, (w, h) => {
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      layoutCards = () => {
        const wide = w > h;
        const width = wide ? Math.min(220, (w - 40) / 3) : Math.min(320, w - 32);
        const height = wide ? 140 : 92;
        cards.forEach((card, i) => {
          const x = wide ? w / 2 + (i - (cards.length - 1) / 2) * (width + 10) : w / 2;
          const y = wide ? h * 0.5 : h * 0.3 + i * (height + 12);
          card.box.setPosition(x, y).setSize(width, height);
          card.box.input!.hitArea.setSize(width, height);
          card.name.setPosition(x, y - 18).setWordWrapWidth(width - 12);
          card.text.setPosition(x, y + 24).setWordWrapWidth(width - 12);
        });
        title.setPosition(w / 2, wide ? 66 : h * 0.3 - 84);
        reroll.setPosition(w / 2, wide ? h - 36 : h * 0.3 + 3 * (height + 12));
      };
      layoutCards();
    });

    const keys = ['keydown-ONE', 'keydown-TWO', 'keydown-THREE'];
    keys.forEach((key, i) => this.input.keyboard!.on(key, () => choose(i)));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => keys.forEach((key) => this.input.keyboard!.off(key)));
  }
}
