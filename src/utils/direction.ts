export interface Vec {
  x: number;
  y: number;
}

/** Joystick offset to a movement vector with length 0..1. */
export function stickVector(dx: number, dy: number, radius: number, deadZone: number): Vec {
  const distance = Math.hypot(dx, dy);
  if (distance <= radius * deadZone) return { x: 0, y: 0 };
  const strength = Math.min(1, distance / radius);
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

/** Keyboard direction. Diagonals are not faster than straight lines. */
export function keyVector(left: boolean, right: boolean, up: boolean, down: boolean): Vec {
  const x = Number(right) - Number(left);
  const y = Number(down) - Number(up);
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}
