import Phaser from 'phaser';
import { UI } from '../config/game';
import { REST_HEAL, itemById, type UpgradeId } from '../data/upgrades';
import { createButton } from '../ui/button';
import { cardText, recipe } from '../ui/describe';
import { onResize } from '../ui/layout';
import type { GameScene } from './GameScene';

/** Stops the run and offers upgrade cards. */
export class LevelUpScene extends Phaser.Scene {
  offers: UpgradeId[] = [];
  private readyAt = 0;

  constructor() { super('LevelUp'); }

  create(): void {
    const world = (this.scene.get('Game') as GameScene).world;
    const build = world.build;
    this.offers = build.offers(world.random);
    this.readyAt = performance.now() + 450;

    const style = { fontFamily: UI.font, color: UI.text, align: 'center' };
    const shade = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.78).setOrigin(0).setInteractive();
    const title = this.add.text(0, 0, 'Level up!', { ...style, fontSize: '24px' }).setOrigin(0.5);

    // A short delay, so a thumb that was steering cannot pick a card by accident.
    const choose = (index: number): void => {
      const id = this.offers[index];
      if (!id || performance.now() < this.readyAt) return;
      world.choose(id);
      if (world.pendingChoices > 0) {
        this.scene.restart();
        return;
      }
      this.scene.stop();
      this.scene.resume('Game');
    };

    let cards: Array<{ box: Phaser.GameObjects.Rectangle; name: Phaser.GameObjects.Text; text: Phaser.GameObjects.Text; icon: Phaser.GameObjects.Image }> = [];
    let place = (): void => {};
    const drawCards = (): void => {
      cards.forEach((c) => { c.box.destroy(); c.name.destroy(); c.text.destroy(); c.icon.destroy(); });
      cards = this.offers.map((id, index) => {
        const box = this.add.rectangle(0, 0, 10, 10, UI.panel).setStrokeStyle(2, UI.accent).setInteractive();
        let pressed = false;
        box.on('pointerdown', () => { pressed = true; })
          .on('pointerout', () => { pressed = false; })
          .on('pointerup', () => { if (pressed) choose(index); pressed = false; });
        let heading = 'Rest';
        let body = `Restore ${REST_HEAL} health`;
        if (id !== 'rest') {
          const item = itemById(id);
          const level = build.level(id);
          heading = `${item.name}\n${level === 0 ? 'New' : `Level ${level + 1}`} ${item.kind}`;
          body = [cardText(id, level), recipe(id)].filter(Boolean).join('\n');
        }
        const name = this.add.text(0, 0, heading, { ...style, fontSize: '14px' }).setOrigin(0.5, 0);
        const text = this.add.text(0, 0, body, { ...style, fontSize: '12px', color: '#9ff3ff' }).setOrigin(0.5, 0);
        const icon = this.add.image(0, 0, id === 'rest' ? 'food' : `icon-${id}`, 0).setScale(2);
        return { box, name, text, icon };
      });
    };

    const reroll = createButton(this, `Reroll (${build.rerolls})`, () => {
      if (build.rerolls < 1 || performance.now() < this.readyAt) return;
      build.rerolls--;
      this.offers = build.offers(world.random, this.offers);
      drawCards();
      place();
      (reroll.list[1] as Phaser.GameObjects.Text).setText(`Reroll (${build.rerolls})`);
      reroll.setVisible(build.rerolls > 0);
    }, 160);
    // Shown only when a reroll is left and could change something.
    reroll.setVisible(build.rerolls > 0 && build.available().length > 3);

    drawCards();
    onResize(this, (w, h) => {
      shade.setSize(w, h);
      shade.input!.hitArea.setSize(w, h);
      place = () => {
        const wide = w > h;
        const n = cards.length;
        const width = wide ? Math.min(210, (w - 16) / n - 8) : Math.min(320, w - 32);
        const height = wide ? 182 : 104;
        const top = wide ? 72 : Math.max(120, h * 0.5 - (n * (height + 8)) / 2 - 24);
        cards.forEach((card, i) => {
          const x = wide ? w / 2 + (i - (n - 1) / 2) * (width + 8) : w / 2;
          const y = wide ? top : top + i * (height + 8);
          card.box.setPosition(x, y + height / 2).setSize(width, height);
          card.box.input!.hitArea.setSize(width, height);
          // Portrait cards put the icon on the left; landscape ones on top.
          const side = wide ? 0 : 40;
          card.icon.setPosition(wide ? x : x - width / 2 + 24, wide ? y + 20 : y + height / 2);
          card.name.setWordWrapWidth(width - 12 - side).setPosition(x + side / 2, y + (wide ? 38 : 8));
          card.text.setWordWrapWidth(width - 12 - side).setPosition(x + side / 2, card.name.y + card.name.height + 6);
        });
        title.setPosition(w / 2, wide ? 50 : top - 28);
        reroll.setPosition(w / 2, wide ? h - 36 : top + n * (height + 8) + 32);
      };
      place();
    });

    const keys = ['keydown-ONE', 'keydown-TWO', 'keydown-THREE', 'keydown-FOUR'];
    keys.forEach((key, i) => this.input.keyboard!.on(key, () => choose(i)));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => keys.forEach((key) => this.input.keyboard!.off(key)));
  }
}
