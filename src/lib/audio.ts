// Lättviktig ljudmotor (Web Audio API) + haptik för mobilspel
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public vibrate(pattern: number | number[]) {
    if (this.muted) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignorera om enheten blockerar vibration
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    slideTo?: number,
    delay = 0
  ) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignorera ljudfel i strikta webbläsare
    }
  }

  public tap() {
    this.playTone(520, 0.06, 'sine', 0.07, 680);
    this.vibrate(10);
  }

  public collect(points: number) {
    if (points >= 25) {
      this.playTone(660, 0.12, 'triangle', 0.14, 990);
      this.playTone(990, 0.16, 'sine', 0.12, 1320, 0.06);
      this.vibrate([15, 25, 20]);
    } else if (points >= 10) {
      this.playTone(587, 0.1, 'triangle', 0.12, 880);
      this.vibrate(14);
    } else {
      this.playTone(480, 0.08, 'sine', 0.09, 640);
      this.vibrate(8);
    }
  }

  public paintRose(fever = false) {
    const base = fever ? 740 : 540;
    this.playTone(base, 0.09, 'triangle', 0.13, base * 1.45);
    this.vibrate(fever ? [12, 18, 12] : 12);
  }

  public powerUp(kind: 'shrink' | 'giant' | 'reverse' | 'time') {
    if (kind === 'shrink') {
      this.playTone(440, 0.14, 'sine', 0.13, 1040);
      this.playTone(880, 0.18, 'sine', 0.1, 1320, 0.08);
    } else if (kind === 'giant') {
      this.playTone(180, 0.22, 'sawtooth', 0.1, 320);
      this.playTone(260, 0.2, 'triangle', 0.12, 440, 0.08);
    } else if (kind === 'reverse') {
      this.playTone(620, 0.12, 'square', 0.08, 310);
      this.playTone(310, 0.14, 'square', 0.08, 520, 0.09);
    } else {
      this.playTone(659, 0.12, 'sine', 0.13);
      this.playTone(784, 0.12, 'sine', 0.13, undefined, 0.08);
      this.playTone(1046, 0.2, 'triangle', 0.14, undefined, 0.16);
    }
    this.vibrate([20, 30, 25]);
  }

  public feverStart() {
    this.playTone(523, 0.1, 'triangle', 0.14);
    this.playTone(659, 0.1, 'triangle', 0.14, undefined, 0.07);
    this.playTone(784, 0.1, 'triangle', 0.14, undefined, 0.14);
    this.playTone(1046, 0.25, 'sine', 0.16, undefined, 0.21);
    this.vibrate([25, 30, 25, 30, 40]);
  }

  public smash() {
    this.playTone(160, 0.14, 'sawtooth', 0.14, 70);
    this.vibrate(35);
  }

  public hitBad() {
    this.playTone(220, 0.18, 'sawtooth', 0.14, 95);
    this.playTone(150, 0.22, 'square', 0.1, 75, 0.08);
    this.vibrate([50, 40, 60]);
  }

  public gameOver() {
    this.playTone(392, 0.16, 'triangle', 0.14, 294);
    this.playTone(294, 0.2, 'triangle', 0.14, 196, 0.14);
    this.playTone(196, 0.34, 'sine', 0.15, 110, 0.3);
    this.vibrate([70, 50, 100]);
  }
}

export const sound = new SoundEngine();
