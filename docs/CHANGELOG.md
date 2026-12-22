# Changelog
## 2026-12-23: Version 1.0 content built in one pass (awaiting phone test)
Approach changed by the owner: build continuously, no step-by-step approvals.
- Rules moved into `World` (no drawing), so whole 15-minute runs can be simulated in tests.
- 4 characters, 3 stages, 10 weapons, 10 passives, 8 evolutions, 15 enemy types, elites, chests, 3 bosses, beacons, victory.
- Coins, 8 refundable permanent upgrades, 20 achievements with unlocks, versioned save with export/import.
- Character and stage select, shop, awards, settings, help, pause build list, upgrade icons, code-written sound effects and music.
- Stress test and art sample moved to Settings.
- Phase 4 step 1 was never tested on the phone; the full-game test now covers it.

## 2026-12-22: Phase 4 step 1, level-up cards (awaiting phone test)
- Approved: Phase 4 plan, item names, chest and beacon rules (see Game Mechanics).
- Three cards on level up, one reroll per run, Cold Spark to level 8, Bright Oil, Quick Match, Wide Glass (levels 1-5). Owned items twice as likely; "Rest" heals when nothing is left.
- Long Wick (duration) arrives with Moth Lamps in step 2; it would have no effect yet.

## 2026-12-22: Phase 3 complete
- Stress test and new enemy damage passed on the Redmi Note 13 (tester: "all good"; lowest FPS figure not reported).

## 2026-12-22: Phase 3 step 4, stress test (awaiting phone test)
- Step 3 passed the phone test; feedback: too easy.
- Enemy damage raised: swarmer 5 to 7, walker 8 to 11.
- "Stress test" on the menu: 300 enemies and 250 gems, player cannot be hurt, shows current and lowest FPS. The normal cap stays 200.
- The lamplighter is now drawn above creatures (art direction: player is most readable).

## 2026-12-22: Phase 3 step 3, combat (awaiting phone test)
- Step 2 passed the phone test.
- W02 bolt at the nearest enemy, enemy health, knockback, hit flash, death animation, damage numbers (max 30), synthesised sounds, XP gems (merge above 250), XP bar and level counter, kills on results.
- Sound, shake and damage-number switches in the pause menu, saved on the device.
- Level-up cards are Phase 4: levelling currently changes only the counter.
- Tuning: enemy waves now grow every 40 s instead of 20 s.

## 2026-12-22: Phase 3 step 2, movement and enemies (awaiting phone test)
- Art approved, without the light outline on the player.
- Following camera, endless floor, swarmers and walkers that spawn off screen and chase, separation, cap of 200, health, 0.5 s invulnerability, death and results screen.
- The test box is gone. No weapons yet (step 3).

## 2026-12-22: Phase 3 step 1, art sample (awaiting approval)
- Approved: Phase 3 plan; armor protects the player only; no critical hits for now; beacons in Phase 4.
- Code-made samples: lamplighter, swarmer, walker, floor, bolt, hit flash and death; "Art sample" screen.

## 2026-12-22: Phase 2 complete
- Passed on the Redmi Note 13: all checks good, 60 FPS with the test box (not a stress test).
- Published with GitHub Pages.

## 2026-12-22: Phase 2 foundation (awaiting phone test)
- Approved: Phase 2 start, Phaser 4, TypeScript. Test phone: Redmi Note 13.
- Phaser 4.3.0, Vite 8.4.5, TypeScript 7.1.2, Vitest 5.1.2.
- Screen scaling, Boot/Preload/Menu/Game/HUD/Pause scenes, floating joystick, WASD/arrows, Esc, auto-pause, FPS readout.
- The box and grid are test stand-ins, not artwork.
- GitHub Pages workflow added.
- Checked: 5 automated tests, build, and a simulated phone in desktop Chrome. NOT yet checked on a real phone.
- Known: the game download is about 415 KB compressed, almost all Phaser.

## 2026-12-22: Decisions approved
- Lanternfall theme, beacons, 15-minute stage, 5+5 slots, Phaser 4 (replaces Phaser 3), code-made pixel art, portrait first.
- Title and lore still open.

## 2026-12-22: Planning v0.1
- Added the nine planning documents (drafts awaiting approval).
- No game code.

## Notes on the two skill packs supplied
Read in part; nothing installed or run.
- Useful: the quality bar, roguelite and action-combat guides, art standard (first pack); top-down arena and performance checklists (Phaser pack).
- Not needed: the Three.js (3D) skills.
- Asset generators in the Phaser pack expect paid API keys (OpenAI, Gemini, ElevenLabs, Tripo); not used unless you choose to.
