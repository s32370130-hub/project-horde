import { PLAYER } from '../config/balance';

export class PlayerState {
  x = 0;
  y = 0;
  health = PLAYER.health;
  private invulnerable = 0;

  get dead(): boolean {
    return this.health <= 0;
  }

  tick(seconds: number): void {
    this.invulnerable = Math.max(0, this.invulnerable - seconds);
  }

  heal(amount: number): void {
    this.health = Math.min(PLAYER.health, this.health + amount);
  }

  /** Returns true if the hit counted. */
  hit(damage: number): boolean {
    if (this.dead || this.invulnerable > 0) return false;
    this.health = Math.max(0, this.health - Math.max(1, damage - PLAYER.armor));
    this.invulnerable = PLAYER.invulnerableSeconds;
    return true;
  }
}
