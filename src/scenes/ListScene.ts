import Phaser from 'phaser';
import { UI } from '../config/game';
import { CHARACTERS } from '../data/characters';
import { ACHIEVEMENTS, BOONS, boonCost } from '../data/meta';
import { STAGES } from '../data/stages';
import { itemById } from '../data/upgrades';
import {
  SAVE_KEY, buyBoon, newSave, parseSave, persist, refundBoons, replaceSave, save, unlockedCharacters, unlockedStages,
} from '../managers/saveManager';
import { createButton } from '../ui/button';
import { onResize } from '../ui/layout';
import { settings, toggleSetting, type SettingName } from '../utils/settings';

type Page = 'characters' | 'stages' | 'shop' | 'achievements' | 'settings' | 'help';
interface Row { title: string; sub: string; button?: string; press?: () => void; }

/** One screen layout for every list: it pages to fit any screen height. */
export class ListScene extends Phaser.Scene {
  constructor() { super('List'); }

  create(data: { page: Page; index?: number; message?: string }): void {
    const page = data.page;
    const go = (next: Page, index = 0, message = '') => this.scene.restart({ page: next, index, message });
    let start = data.index ?? 0;
    const redraw = (message = '') => go(page, start, message);
    const { title, rows, back } = this.content(page, go, redraw);

    const style = { fontFamily: UI.font, color: UI.text };
    const heading = this.add.text(0, 0, data.message || title, { ...style, fontSize: data.message ? '13px' : '20px', align: 'center' }).setOrigin(0.5);
    const backButton = createButton(this, 'Back', back, 100, 15);
    let parts: Phaser.GameObjects.GameObject[] = [];

    onResize(this, (w, h) => {
      parts.forEach((p) => p.destroy());
      parts = [];
      heading.setPosition(w / 2, 26).setWordWrapWidth(w - 16);
      const height = 62;
      const perPage = Math.max(1, Math.floor((h - 112) / height));
      start = Math.min(start, Math.max(0, rows.length - 1));
      start -= start % perPage;
      const width = Math.min(440, w - 12);
      rows.slice(start, start + perPage).forEach((row, i) => {
        const y = 52 + i * height + height / 2 - 2;
        const left = (w - width) / 2;
        const textWidth = width - (row.button ? 100 : 16);
        parts.push(this.add.rectangle(w / 2, y, width, height - 4, UI.panel));
        parts.push(this.add.text(left + 8, y - 25, row.title, { ...style, fontSize: '14px' }));
        parts.push(this.add.text(left + 8, y - 7, row.sub, { ...style, fontSize: '11px', color: '#9ff3ff', wordWrap: { width: textWidth } }));
        if (row.button) {
          const button = createButton(this, row.button, () => row.press?.(), 82, 13).setPosition(left + width - 46, y);
          if (!row.press) button.setAlpha(0.45);
          parts.push(button);
        }
      });
      const pages = Math.ceil(rows.length / perPage);
      backButton.setPosition(w / 2, h - 30);
      if (pages > 1) {
        const turn = (by: number) => () => go(page, ((Math.floor(start / perPage) + by + pages) % pages) * perPage);
        parts.push(createButton(this, '<', turn(-1), 56).setPosition(w / 2 - 96, h - 30));
        parts.push(createButton(this, '>', turn(1), 56).setPosition(w / 2 + 96, h - 30));
      }
    });
  }

  private content(page: Page, go: (p: Page, i?: number, m?: string) => void, redraw: (m?: string) => void): { title: string; rows: Row[]; back: () => void } {
    const back = () => this.scene.start('Menu');
    switch (page) {
      case 'characters': {
        const open = unlockedCharacters();
        return { title: 'Choose a lamplighter', back, rows: CHARACTERS.map((c) => {
          const need = ACHIEVEMENTS.find((a) => a.unlock?.character === c.id);
          return open.has(c.id)
            ? { title: c.name, sub: `${c.lean}. ${c.rule}. Starts: ${itemById(c.weapon).name}`, button: 'Choose',
              press: () => { save.lastCharacter = c.id; persist(); go('stages'); } }
            : { title: c.name, sub: `Locked: ${need!.about}`, button: 'Locked' };
        }) };
      }
      case 'stages': {
        const open = unlockedStages();
        return { title: 'Choose a place', back: () => go('characters'), rows: STAGES.map((s) => {
          const need = ACHIEVEMENTS.find((a) => a.unlock?.stage === s.id);
          return open.has(s.id)
            ? { title: s.name, sub: `${s.about} Wins: ${save.totals.wins[s.id] ?? 0}`, button: 'Start',
              press: () => { save.lastStage = s.id; persist(); this.scene.start('Game', { stress: false, stage: s.id, character: save.lastCharacter }); } }
            : { title: s.name, sub: `Locked: ${need!.about}`, button: 'Locked' };
        }) };
      }
      case 'shop':
        return { title: `Upgrades   Coins ${save.coins}`, back, rows: [
          ...BOONS.map((boon) => {
            const owned = save.boons[boon.id] ?? 0;
            const cost = boonCost(boon, owned);
            const full = owned >= boon.max;
            return { title: `${boon.name} ${owned}/${boon.max}`, sub: full ? `${boon.about}. Complete.` : `${boon.about}. Cost ${cost}`,
              button: full ? 'Max' : 'Buy', press: !full && save.coins >= cost ? () => { buyBoon(boon.id); redraw(); } : undefined };
          }),
          { title: 'Refund all', sub: 'Get every spent coin back.', button: 'Refund', press: () => { refundBoons(); redraw(); } },
        ] };
      case 'achievements':
        return { title: `Awards ${save.achieved.length}/${ACHIEVEMENTS.length}`, back, rows: ACHIEVEMENTS.map((a) => {
          const u = a.unlock;
          const gives = u?.weapon ? itemById(u.weapon).name : u?.character ? CHARACTERS.find((c) => c.id === u.character)!.name
            : u?.stage ? STAGES.find((s) => s.id === u.stage)!.name : '';
          return { title: `${save.achieved.includes(a.id) ? '[x]' : '[ ]'} ${a.name}`, sub: gives ? `${a.about}. Unlocks ${gives}.` : `${a.about}.` };
        }) };
      case 'settings': {
        const names: Array<[SettingName, string]> = [['sound', 'Sound effects'], ['music', 'Music'], ['shake', 'Screen shake'], ['numbers', 'Damage numbers']];
        return { title: 'Settings', back, rows: [
          ...names.map(([name, label]) => ({ title: label, sub: settings[name] ? 'On' : 'Off', button: 'Change', press: () => { toggleSetting(name); redraw(); } })),
          { title: 'Copy my save', sub: 'Keep this text somewhere safe.', button: 'Export', press: () => {
            const text = JSON.stringify(save);
            void navigator.clipboard?.writeText(text).catch(() => {});
            window.prompt('Your save. Copy all of this text:', text);
          } },
          { title: 'Restore a save', sub: 'Paste text made by Export.', button: 'Import', press: () => {
            const text = window.prompt('Paste your save text:');
            if (text === null) return;
            const loaded = parseSave(text);
            if (loaded) replaceSave(loaded);
            redraw(loaded ? 'Save restored.' : 'That text is not a valid save.');
          } },
          { title: 'Erase progress', sub: `Deletes coins and unlocks (${SAVE_KEY}).`, button: 'Erase', press: () => {
            if (!window.confirm('Erase all progress? This cannot be undone.')) return;
            replaceSave(newSave());
            redraw('Progress erased.');
          } },
          { title: 'Stress test', sub: 'Performance check: 300 creatures.', button: 'Run', press: () => this.scene.start('Game', { stress: true }) },
          { title: 'Art sample', sub: 'The first drawings, up close.', button: 'View', press: () => this.scene.start('Art') },
        ] };
      }
      case 'help':
        return { title: 'How to play', back, rows: [
          { title: 'Move', sub: 'Drag anywhere with your thumb, or use WASD / arrows.' },
          { title: 'Fight', sub: 'Your weapons attack by themselves.' },
          { title: 'Grow', sub: 'Collect gems, then pick an upgrade card.' },
          { title: 'Elites and chests', sub: 'Elites have a gold ring. Take the chest they drop.' },
          { title: 'Evolve', sub: 'Weapon at level 8 + its pair + a chest after 7:00.' },
          { title: 'Beacons', sub: 'At 5:00 and 10:00, stand in the circle for 4 seconds.' },
          { title: 'Win', sub: 'Last 15 minutes, then defeat the boss. Red means danger.' },
        ] };
    }
  }
}
