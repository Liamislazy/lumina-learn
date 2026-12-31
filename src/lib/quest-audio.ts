export type AmbientMode = "off" | "rain" | "space" | "lofi";

export class QuestAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxMuted = false;
  private ambientMode: AmbientMode = "off";
  private ambientVolume = 0.25;
  private ambientGain: GainNode | null = null;
  private ambientStoppers: Array<() => void> = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    delay = 0
  ) {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playHit() {
    this.tone(240, 110, 0.14, "triangle", 0.12);
    this.tone(420, 180, 0.1, "sine", 0.06, 0.02);
  }

  playCrit() {
    this.tone(523, 880, 0.12, "triangle", 0.14, 0);
    this.tone(784, 1320, 0.18, "sine", 0.12, 0.06);
    this.tone(180, 70, 0.2, "sawtooth", 0.07, 0);
  }

  playSpell() {
    this.tone(330, 660, 0.22, "sine", 0.1, 0);
    this.tone(495, 990, 0.26, "triangle", 0.08, 0.05);
    this.tone(660, 1320, 0.3, "sine", 0.06, 0.1);
  }

  playDamage() {
    this.tone(160, 58, 0.25, "sawtooth", 0.11, 0);
    this.tone(120, 48, 0.2, "square", 0.05, 0.04);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.01, 0.32, "triangle", 0.12, idx * 0.11);
    });
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, n, 0.36, "sine", 0.11, idx * 0.085);
    });
  }

  private stopAmbient() {
    for (const stop of this.ambientStoppers) {
      try {
        stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.ambientStoppers = [];
    if (this.ambientGain) {
      try {
        this.ambientGain.disconnect();
      } catch {
        // Ignore
      }
      this.ambientGain = null;
    }
  }

  setAmbient(mode: AmbientMode, volume = 0.25) {
    this.ambientVolume = Math.max(0, Math.min(1, volume));
    if (this.ambientMode === mode && this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.ambientVolume * 0.35,
        this.ctx.currentTime,
        0.1
      );
      return;
    }
    this.stopAmbient();
    this.ambientMode = mode;
    if (mode === "off") return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(this.ambientVolume * 0.35, ctx.currentTime);
    master.connect(ctx.destination);
    this.ambientGain = master;

    if (mode === "rain") {
      // Gentle filtered pink/brown noise loop
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 2.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, ctx.currentTime);

      source.connect(filter);
      filter.connect(master);
      source.start();
      this.ambientStoppers.push(() => {
        source.stop();
        source.disconnect();
        filter.disconnect();
      });
    } else if (mode === "space") {
      const freqs = [110, 164.81, 220];
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(340, ctx.currentTime);
      filter.connect(master);

      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f + idx * 0.3, ctx.currentTime);
        g.gain.setValueAtTime(0.14 / freqs.length, ctx.currentTime);
        osc.connect(g);
        g.connect(filter);
        osc.start();
        return { osc, g };
      });

      this.ambientStoppers.push(() => {
        for (const { osc, g } of oscs) {
          osc.stop();
          osc.disconnect();
          g.disconnect();
        }
        filter.disconnect();
      });
    } else if (mode === "lofi") {
      // Soft pulsing warm Rhodes-like fifth chord every 2.8s
      const chords = [
        [220, 261.63, 329.63], // Am
        [174.61, 220, 261.63], // F
        [196, 246.94, 293.66], // G
        [164.81, 196, 246.94], // Em
      ];
      let step = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, ctx.currentTime);
      filter.connect(master);

      const playChord = () => {
        if (!this.ctx || !this.ambientGain) return;
        const chord = chords[step % chords.length];
        step += 1;
        const now = this.ctx.currentTime;
        for (const f of chord) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.055, now + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
          osc.connect(g);
          g.connect(filter);
          osc.start(now);
          osc.stop(now + 2.6);
        }
      };

      playChord();
      const timer = window.setInterval(playChord, 2800);
      this.ambientStoppers.push(() => {
        window.clearInterval(timer);
        filter.disconnect();
      });
    }
  }

  dispose() {
    this.stopAmbient();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
