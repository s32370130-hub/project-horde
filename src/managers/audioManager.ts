import { settings } from '../utils/settings';

/** [wave, start pitch, end pitch, seconds, volume, minimum gap between repeats] */
type Sound = [OscillatorType, number, number, number, number, number];

const SOUNDS = {
  shoot: ['triangle', 880, 440, 0.07, 0.05, 0.08],
  hit: ['square', 220, 140, 0.05, 0.04, 0.05],
  kill: ['sawtooth', 180, 50, 0.14, 0.05, 0.06],
  gem: ['sine', 900, 1500, 0.07, 0.07, 0.05],
  level: ['triangle', 440, 1320, 0.35, 0.12, 0.2],
  hurt: ['sawtooth', 160, 70, 0.2, 0.14, 0.2],
  death: ['sawtooth', 300, 40, 0.8, 0.16, 0.5],
} satisfies Record<string, Sound>;

/** Small original sound effects, generated in code (no audio files). */
class AudioManager {
  private context: AudioContext | null = null;
  private readonly last: Record<string, number> = {};

  /** Browsers only allow sound after a touch or key press. */
  listen(): void {
    const unlock = (): void => {
      this.context ??= new AudioContext();
      if (this.context.state !== 'running') void this.context.resume();
    };
    for (const event of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(event, unlock);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.context?.suspend();
    });
  }

  play(name: keyof typeof SOUNDS): void {
    const context = this.context;
    if (!settings.sound || !context || context.state !== 'running') return;
    const [wave, from, to, length, volume, gap] = SOUNDS[name] as Sound;
    const now = context.currentTime;
    if (now - (this.last[name] ?? -1) < gap) return;
    this.last[name] = now;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + length);
  }
}

export const audio = new AudioManager();
