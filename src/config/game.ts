/** Central settings. Change numbers here, not inside the scenes. */
export const VIEW = {
  /** Target length of the screen's short side, in game pixels. */
  targetShortSide: 360,
  background: '#0b0d17',
};

export const JOYSTICK = {
  radius: 40,
  /** Thumb movement below this fraction of the radius is ignored. */
  deadZone: 0.15,
};

export const TEST_BOX = {
  /** Game pixels per second. A Phase 2 test value, not game balance. */
  speed: 120,
};

export const UI = {
  buttonWidth: 200,
  buttonHeight: 48,
  font: 'monospace',
  text: '#f4ecd8',
  accent: 0xf2b84b,
  panel: 0x1b2038,
};
