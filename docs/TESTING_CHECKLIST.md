# Testing Checklist
A feature is complete only when its boxes pass.

## Phase 2 on the Redmi Note 13
- [x] Link opens and "Play test" works
- [x] Box follows the thumb, left or right hand, and stops on release
- [x] Pause button works, also while the other thumb is steering
- [x] Rotating the phone keeps everything on screen
- [x] Switching apps pauses the game
- [x] Text is readable; FPS 60

Passed on 2026-12-22 (reported by the tester).

## Every change
- [ ] Builds with no errors
- [ ] No console errors in a full run
- [ ] Earlier features still work
- [ ] Tested on a real Android phone (by you; a desktop simulation is not enough)
- [ ] Saved in Git, CHANGELOG updated

## Phase 3 step 2 on the Redmi Note 13
- [x] Lamplighter walks and faces the right way; the camera follows
- [x] Creatures come from off screen and chase
- [x] Touching one lowers health, with a flash and shake
- [x] At zero health the results screen appears; "Try again" starts clean

## Phase 3 step 3 on the Redmi Note 13
- [x] Bolt fires by itself at the nearest creature
- [x] Hits flash and show numbers; defeated creatures melt
- [x] Gems drop, fly to you when close and fill the blue bar; level goes up
- [x] Sounds are heard and not annoying; the three pause switches work

## Phase 3 step 4 on the Redmi Note 13
- [x] Stress test run for one minute: FPS near 60, never below 45
- [x] Enemy damage feels right in normal play

## Phase 4 step 1 on the Redmi Note 13
- [ ] Level up stops the game and shows readable cards
- [ ] A chosen upgrade is noticeable; reroll works once per run
- [ ] No card gets picked by accident while steering

## Full game on the Redmi Note 13 (2026-12-23 build)
- [ ] A run from character select to victory or defeat
- [ ] Level-up cards, chests, at least one evolution, beacons, boss
- [ ] Coins, a shop purchase and an unlock survive closing the browser
- [ ] Music and sounds acceptable; FPS stays at 45 or more late in a run
- [ ] Export a save, then import it

## Controls and screens
- [ ] Joystick works with either thumb, releases cleanly
- [ ] Keyboard works
- [ ] Portrait, landscape, notch: nothing cut off
- [ ] Switching apps pauses; returning is safe

## Gameplay
- [ ] Damage, invulnerability, death
- [ ] Spawns appear off screen; cap respected
- [ ] XP, level up, no invalid cards
- [ ] Evolution only when all conditions are met
- [ ] Boss, victory, defeat, restart with no leftovers

## Performance and saves
- [ ] Frame rate in the worst wave meets target
- [ ] No slowdown after 3 runs in a row
- [ ] Save survives reload; damaged save does not crash
