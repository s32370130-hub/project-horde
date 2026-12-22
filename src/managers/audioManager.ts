import { settings } from '../utils/settings';

/** [wave, start pitch, end pitch, seconds, volume, minimum gap between repeats] */
type Sound = [OscillatorType, number, number, number, number, number];

const SOUNDS = {
  shoot: ['triangle', 880, 440, 0.07, 0.04, 0.09],
  slash: ['sawtooth', 500, 160, 0.08, 0.035, 0.12],
  pulse: ['sine', 220, 520, 0.22, 0.08, 0.2],
  zap: ['square', 1400, 200, 0.09, 0.035, 0.12],
  hit: ['square', 220, 140, 0.05, 0.03, 0.06],
  kill: ['sawtooth', 180, 50, 0.14, 0.04, 0.07],
  gem: ['sine', 900, 1500, 0.07, 0.06, 0.06],
  coin: ['square', 1200, 1800, 0.09, 0.05, 0.08],
  heal: ['sine', 520, 1040, 0.25, 0.1, 0.2],
  level: ['triangle', 440, 1320, 0.35, 0.12, 0.2],
  hurt: ['sawtooth', 160, 70, 0.2, 0.14, 0.2],
  death: ['sawtooth', 300, 40, 0.8, 0.16, 0.5],
  warn: ['square', 300, 620, 0.3, 0.07, 0.3],
  boom: ['sawtooth', 110, 30, 0.4, 0.16, 0.2],
  chest: ['triangle', 520, 1560, 0.5, 0.12, 0.3],
  beacon: ['sine', 260, 1040, 0.9, 0.16, 0.5],
  boss: ['sawtooth', 90, 55, 1.2, 0.18, 1],
  win: ['triangle', 520, 1040, 1, 0.14, 1],
  click: ['sine', 700, 500, 0.04, 0.05, 0.03],
} satisfies Record<string, Sound>;

/** Small original sound effects, generated in code (no audio files). */
class AudioManager {
  private context: AudioContext | null = null;
  private readonly last: Record<string, number> = {};
  private nextBeat = 0;
  private beat = 0;

  /** Browsers only allow sound after a touch or key press. */
  listen(): void {
    const unlock = (): void => {
      this.context ??= new AudioContext();
      if (this.context.state !== 'running') void this.context.resume();
    };
    window.setInterval(() => this.music(), 200);
    for (const event of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(event, unlock);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.context?.suspend();
    });
  }

  /**
   * A short original tune, written here as notes: a slow bass line under a
   * sparse bell melody in D minor. Scheduled a little ahead of time.
   */
  private music(): void {
    const context = this.context;
    if (!context || context.state !== 'running' || !settings.music) {
      this.nextBeat = 0;
      return;
    }
    if (this.nextBeat < context.currentTime) this.nextBeat = context.currentTime + 0.1;
    while (this.nextBeat < context.currentTime + 0.5) {
      const bass = [73.4, 73.4, 58.3, 65.4][Math.floor(this.beat / 8) % 4];
      if (this.beat % 4 === 0) this.note('triangle', bass, this.nextBeat, 1.4, 0.07);
      const melody = [294, 0, 349, 0, 440, 0, 392, 349, 294, 0, 0, 262, 294, 0, 0, 0, 233, 0, 294, 0, 349, 0, 330, 0, 262, 0, 330, 294, 0, 0, 0, 0];
      const pitch = melody[this.beat % melody.length];
      if (pitch) this.note('sine', pitch, this.nextBeat, 0.6, 0.035);
      this.beat++;
      this.nextBeat += 0.36;
    }
  }

  private note(wave: OscillatorType, pitch: number, at: number, length: number, volume: number): void {
    const context = this.context!;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(pitch, at);
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + length);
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
