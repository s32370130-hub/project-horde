import type { EnemyType } from '../data/enemies';
import type { Boss } from '../data/stages';
import type { WeaponId } from '../data/upgrades';

export interface Enemy {
  active: boolean;
  /** Changes every time a slot is reused. */
  uid: number;
  type: EnemyType;
  x: number;
  y: number;
  health: number;
  flash: number;
  slow: number;
  stun: number;
  /** Behaviour timer and phase. */
  timer: number;
  phase: number;
  dirX: number;
  dirY: number;
  elite: boolean;
}

export type AttackShape = 'bolt' | 'shard' | 'orbit' | 'hook' | 'zone' | 'flask' | 'turret' | 'slash' | 'ring' | 'link';

export interface Attack {
  active: boolean;
  shape: AttackShape;
  weapon: WeaponId;
  evolved: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  age: number;
  /** Enemies it may still pass through; -1 means unlimited. */
  pierce: number;
  /** Seconds before it may hit the same enemy again. */
  rehit: number;
  angle: number;
  /** End point for flasks and lightning links. */
  tx: number;
  ty: number;
  timer: number;
  hits: Map<number, number>;
}

export interface Shot { active: boolean; x: number; y: number; vx: number; vy: number; damage: number; life: number; }

export interface Telegraph { kind: 'circle' | 'line'; x: number; y: number; tx: number; ty: number; radius: number; time: number; }

export interface BossState {
  type: Boss;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  flash: number;
  timer: number;
  attack: number;
  charging: number;
  dirX: number;
  dirY: number;
  warning: Telegraph | null;
}

export type PickupKind = 'coin' | 'chest' | 'food';
export interface Pickup { active: boolean; kind: PickupKind; x: number; y: number; }
export interface Gem { active: boolean; pulled: boolean; x: number; y: number; value: number; }
export interface Beacon { x: number; y: number; charge: number; }

export type GameEvent =
  | { kind: 'hit'; x: number; y: number; amount: number }
  | { kind: 'death'; x: number; y: number; type: string; scale: number }
  | { kind: 'sound'; name: 'shoot' | 'slash' | 'pulse' | 'zap' | 'gem' | 'coin' | 'level' | 'hurt' | 'heal' | 'warn' | 'boom' | 'chest' | 'beacon' | 'boss' }
  | { kind: 'chest' }
  | { kind: 'banner'; text: string };
