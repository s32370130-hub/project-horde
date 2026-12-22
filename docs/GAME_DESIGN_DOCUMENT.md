# Game Design Document (v0.2, main decisions approved 2026-12-22)
Codename: **Project Horde** (placeholder, not a title). Decisions in section 10 are approved. The title and detailed lore are NOT decided. Content lists and numbers remain proposals, tuned by testing.

## 1. Pitch
A portrait-or-landscape, one-thumb survival roguelike: hold out against a growing horde, build a weapon set, evolve it, beat the stage boss, unlock more.

## 2. Pillars
1. Readable even with a crowded screen.
2. Every hit feels good.
3. Builds differ run to run.
4. Smooth on an Android phone.
5. Its own world, not a re-skin.

## 3. Theme: A, Lanternfall (approved theme; not a final title)
- **Lanternfall:** lamplighters in a sinking city where ink creatures rise after dark. Strong light/dark contrast reads well on small screens.

## 4. Our own twist (new mechanic, approved)
**Beacons.** Two or three times per run an unlit beacon appears. Stand inside its circle for a few seconds to light it: it pushes enemies back, pulls in all gems and offers a one-off boon. Risk for reward, and a reason to travel. In Lanternfall they are dead street beacons.

## 5. Run
- First stage: **15 minutes**, then the final boss. Beating it wins the run. (Shorter than the reference's 30, to suit phone play.)
- Defeat: health reaches zero.
- Level up pauses the game: 3 cards. 1 free reroll per run; more via permanent upgrades. No banish at first.
- Slots: **5 weapons + 5 passives**, fewer than the reference's 6+6 to keep phone screens readable.

## 6. First playable content (the "vertical slice")
1 character, 1 stage, 4 weapons, 4 passives, 2 evolutions, 4 enemy types, 1 elite, 1 boss.

## 7. Version 1.0 content target
4 characters, 3 stages, 10 weapons, 10 passives, 8 evolutions, about 15 enemy types, 3 bosses, 20 achievements.

### Weapons (behaviours; names follow the theme)
| ID | Behaviour | Pairs with | Slice? |
|---|---|---|---|
| W01 | Arc swing in facing direction | P01 damage | yes |
| W02 | Bolt at nearest enemy | P02 cooldown | yes |
| W03 | Orbiting guards | P03 duration | yes |
| W04 | Pulse around player | P04 area | yes |
| W05 | Lobbed flask, burning patch | P05 pickup range | |
| W06 | Ricochet shard | P06 projectile speed | |
| W07 | Chain lightning | P07 luck | |
| W08 | Boomerang | P08 move speed | |
| W09 | Trail left behind you | P09 health | |
| W10 | Turret dropped on the ground | P10 extra projectile | |

Slice evolutions: W02+P02 (stream of piercing bolts) and W04+P04 (pulse that slows and heals on kills).

### Characters
Each has a starting weapon, one stat lean and one passive rule. Slice: an all-rounder starting with W02. Later: a tank (W04), a fast fragile one (W08), a builder (W10).

### Enemies
Swarmer (weak, many), Walker (basic), Brute (slow, heavy), Spitter (ranged, warns before firing), later Charger, Splitter, Shield-bearer. Elites drop chests. Bosses have 2-3 telegraphed attacks.

## 8. Meta progression
Currency from runs buys small refundable permanent upgrades. Characters, weapons and stages unlock through achievements. Saved on the device, with export/import backup.

## 9. Controls
Touch: floating joystick wherever your thumb lands. Keyboard: WASD or arrows, Esc to pause.

## 10. Approved decisions (2026-12-22)
1. Theme: Lanternfall.
2. Beacons: yes.
3. First stage: 15 minutes.
4. Slots: 5 weapons + 5 passives.
5. Engine: Phaser 4.
6. Art: simple pixel art made with code; artist or asset packs may be considered later.
7. Screen: both orientations, portrait tuned first.

## 10b. Choices made during the 2026-12-23 build (owner may change any)
- Names of characters, weapons, passives, evolutions, stages, enemies and bosses are working names, not checked against other games.
- Unlock conditions, prices and all numbers are first values.
- Twin Flame (extra projectile) has 2 levels, not 5.
- Luck gives more coin drops and a chance of a fourth card.
- Small additions not in the earlier design: rare food drop that heals 30.
- Music is a short original loop written in code. Art Direction asks for approval of music: please give or refuse it.
- New art was not shown for approval first, at the owner's request to build without stopping.

## 11. Still open
Game title, detailed lore, character and weapon names, critical hits. Test phone: Redmi Note 13.
