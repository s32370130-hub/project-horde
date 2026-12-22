# Project Structure (planned; folders are added when first needed)
```
project/
  docs/                 the nine documents
  public/assets/        sprites, audio, fonts
  src/
    main.ts
    config/             game and balance settings
    art/                palette and code-drawn sprites
    scenes/
    managers/           player, enemy, weapon, projectile, xp,
                        upgrade, stage, boss, audio, save, assets, scale, input, pause
    entities/
    weapons/            one file per behaviour
    data/               characters, weapons, passives, enemies, waves
    ui/
    utils/              pools, spatial grid, random
  tests/
  tools/                art and sound scripts
```
Rule: one job per file; aim under about 300 lines.

## Actual layout (2026-12-23)
src/{config, data, entities, art, managers, scenes, ui, utils}; tests/ (simulation, meta, art, foundation).
