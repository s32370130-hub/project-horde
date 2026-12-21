# Testing Checklist
A feature is complete only when its boxes pass.

## Phase 2 on the Redmi Note 13
- [ ] Link opens and "Play test" works
- [ ] Box follows the thumb, left or right hand, and stops on release
- [ ] Pause button works, also while the other thumb is steering
- [ ] Rotating the phone keeps everything on screen
- [ ] Switching apps pauses the game
- [ ] Text is readable; note the FPS number

## Every change
- [ ] Builds with no errors
- [ ] No console errors in a full run
- [ ] Earlier features still work
- [ ] Tested on a real Android phone (by you; a desktop simulation is not enough)
- [ ] Saved in Git, CHANGELOG updated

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
