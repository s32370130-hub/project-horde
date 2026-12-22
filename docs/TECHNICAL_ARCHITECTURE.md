# Technical Architecture (v0.2)

## Stack
TypeScript (approved 2026-12-22; JavaScript with mistake-checking), Vite (runs and packages the game), Phaser 4.3.0 (game engine), Arcade Physics, Git + GitHub.

## Phaser version: 4 (approved 2026-12-22)
Replaces the original request for Phaser 3. Pin an exact version and check its documentation while coding. Fewer tutorials exist, and the supplied starter uses Phaser 3, so it is not used as is.

## Main technical challenges
| Challenge | Plan |
|---|---|
| Hundreds of enemies on a phone | Object pools (reuse instead of create/destroy), enemy cap, texture atlas |
| Hit detection | Spatial grid; avoid every-enemy-against-every-enemy physics |
| Enemy movement | One loop over simple data; steer to player with cheap separation |
| Many projectiles and gems | Pools, caps, gem merging |
| Effects and damage numbers | Hard limits, bitmap font |
| Garbage-collection stutter | No new objects inside per-frame loops |
| Different screens | Fixed pixel scale, flexible view, safe areas |
| App switching | Auto-pause; cap time steps after a stall |
| Losing saves | Versioned save, safe load, export/import |
| Balance | Data files + automated test runs |

## As built (2026-12-23)
`src/data` content; `src/entities` all rules (`World` owns one run); `src/scenes` and `src/managers/worldView.ts` drawing and UI; `saveManager` progress.
Arcade Physics is not used: a spatial grid and distance checks do all collision. World reports sounds and effects as a list of events.

## Design (original plan)
- **Scenes:** Boot, Preload, Menu, CharacterSelect, Game, HUD, LevelUp, Pause, Results.
- **Managers**, each owning one job: player, enemy, weapon, projectile, experience, upgrade, stage, boss, audio, save.
- They talk through typed events, so changing one does not break others.
- **Data** (weapons, enemies, waves) lives apart from drawing code.
- **Seeded randomness**, so a bug can be replayed.

## Screen scaling (Phase 2)
About 360 game pixels across the short side, enlarged by a whole number of screen pixels. Safe areas are left clear.

## Performance target (proposed)
60 fps normal, never below 45 in the worst wave, on a Redmi Note 13. A stress test screen comes in Phase 3.
