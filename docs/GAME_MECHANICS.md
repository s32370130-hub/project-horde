# Game Mechanics (v0.2)
These are OUR rules (proposed), not claims about the reference. All numbers are starting points kept in config files and tuned by testing.

## Stats
Health 100, move speed 100%, damage, cooldown, area, projectile speed, duration, amount, pickup range, luck, armor, XP gain.

## Damage
Damage to enemies: `max(1, round(base x level bonus x damage stat))`
Damage to the player: `max(1, enemy damage - armor)`
Armor reduces only damage the player takes (approved 2026-12-22).
Critical hits: none for now (approved 2026-12-22).
After being hit: 0.5 s of invulnerability, a flash and a small shake. Contact damage is checked per enemy.
Knockback: per weapon; heavy enemies resist, bosses ignore it.

## Weapons
Fire automatically on their own timer. Max level 8. Each level changes one clear thing (damage, amount, area, cooldown).
Cooldown reduction is capped at 60%.

## Passives
Max level 5, one stat each.

## Experience (proposed curve)
Next level cost = `5 + 8 x (level - 1)`, tuned so a 15-minute run reaches about level 40. To be checked with test runs.
Gems: three values/colours. Above 250 gems on the ground, new XP merges into one large gem.

## Working names and rules approved 2026-12-22
Pairs: Cold Spark + Quick Match, Wick Blade + Bright Oil, Moth Lamps + Long Wick, Bell Glow + Wide Glass.
Chest: one free upgrade, or an evolution if ready.
Beacons: at minutes 5 and 10; stand 4 seconds; pushes enemies back, pulls in all gems, heals 30.

## Upgrade offers
Weighted random, no duplicates. Owned items weighted x2. Never offer maxed items or new items when slots are full. Nothing left: heal or currency.

## Evolution
Weapon at level 8 + its paired passive (any level) + a chest opened after minute 7. The weapon transforms in its slot. The pause menu shows known recipes.

## Stage schedule (15 minutes)
| Time | Event |
|---|---|
| 0-3 | Swarmers, walkers |
| 3 | Elite |
| 4-7 | Brutes join; first encircling swarm |
| 7 | Elite; chests can now evolve |
| 8-11 | Spitters; rush events; calm minute before 11 |
| 11 | Elite |
| 12-14 | Peak density |
| 15 | Horde clears; boss. Beat it to win |

Live enemy cap: start at 200 on phones, raise only if the frame rate holds. Off-screen enemies that fall far behind are moved to the screen edge. New spawns appear just outside the view.

## As built 2026-12-23 (first values; the files in `src/data` are the reference)
- Characters and start weapon: Wren (Cold Spark), Bram (Bell Glow), Tansy (Ferry Hook), Orrin (Post Lamp).
- Stages: Sunken Quay (Tide Mother), Drowned Market (Lamp Eater), Bell Spire (Drowned Bell). Boss at 15:00; defeating it wins, even if you fall on the same instant.
- Elites at 3:00, 7:00, 11:00 drop a chest. Enemy health grows 16% and damage 3.5% per minute.
- Ember Trail and Post Lamp have no evolution (8 evolutions for 10 weapons). Twin Flame max level is 2.
- Coins drop from enemies; food drops rarely and heals 30. "End run" keeps coins; runs under 60 s do not count towards run totals.
- Permanent upgrades cost base price times next level and can be refunded in full.
