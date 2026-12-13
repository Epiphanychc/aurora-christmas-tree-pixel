export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  beatPulse: number;
}

/**
 * Web Audio API engine supporting:
 * 1) Real local BGM file (e.g. /audio/bgm.mp3) with FFT analysis
 * 2) Graceful fallback: an ethereal procedural Christmas music-box + warm pad synthesizer
 *    routed into the same AnalyserNode so audio reactivity works out-of-the-box.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private usingSynth = false;
  private synthTimer: number | null = null;
  private synthStep = 0;

  private isStarted = false;
  private isMuted = false;

  private smoothed: AudioMetrics = {
    bass: 0,
    mid: 0,
    treble: 0,
    energy: 0,
    beatPulse: 0,
  };
  private prevBass = 0;

  constructor(private readonly bgmPath: string) {}

  public async unlockAndStart(): Promise<{ mode: 'file' | 'synth' }> {
    if (this.isStarted) {
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return { mode: this.usingSynth ? 'synth' : 'file' };
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.75, this.ctx.currentTime + 2.2);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.isStarted = true;

    const loadedFile = await this.tryLoadAudioFile();
    if (!loadedFile) {
      this.usingSynth = true;
      this.startMusicBoxSynth();
    }

    return { mode: this.usingSynth ? 'synth' : 'file' };
  }

  private async tryLoadAudioFile(): Promise<boolean> {
    if (!this.ctx || !this.masterGain) return false;
    try {
      const resp = await fetch(this.bgmPath, { method: 'HEAD' });
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || contentType.includes('text/html')) {
        return false;
      }

      const audio = new Audio(this.bgmPath);
      audio.loop = true;
      audio.crossOrigin = 'anonymous';
      this.audioEl = audio;

      this.mediaSource = this.ctx.createMediaElementSource(audio);
      this.mediaSource.connect(this.masterGain);
      await audio.play();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Ethereal celesta / music-box arrangement inspired by "Silent Night" & winter starlight.
   */
  private startMusicBoxSynth(): void {
    if (!this.ctx || !this.masterGain) return;

    // Gentle melody in F major / D minor dreamy winter mood (Hz)
    const melody: Array<{ freq: number | null; bass?: number; pad?: number[] }> = [
      { freq: 523.25, bass: 174.61, pad: [261.63, 329.63, 392.0] }, // C5
      { freq: 587.33 }, // D5
      { freq: 523.25 }, // C5
      { freq: 440.0, bass: 130.81 }, // A4
      { freq: 659.25 }, // E5
      { freq: 523.25 }, // C5
      { freq: 587.33, bass: 146.83, pad: [293.66, 349.23, 440.0] }, // D5
      { freq: 523.25 }, // C5
      { freq: 440.0 }, // A4
      { freq: 392.0, bass: 196.0 }, // G4
      { freq: 587.33 }, // D5
      { freq: 659.25 }, // E5
      { freq: 783.99, bass: 174.61, pad: [349.23, 440.0, 523.25] }, // G5
      { freq: 698.46 }, // F5
      { freq: 659.25 }, // E5
      { freq: 587.33, bass: 130.81 }, // D5
      { freq: 523.25 }, // C5
      { freq: 659.25 }, // E5
      { freq: 698.46, bass: 116.54, pad: [233.08, 293.66, 349.23] }, // F5
      { freq: 659.25 }, // E5
      { freq: 523.25 }, // C5
      { freq: 587.33, bass: 130.81 }, // D5
      { freq: 523.25 }, // C5
      { freq: 440.0 }, // A4
    ];

    const playStep = () => {
      if (!this.ctx || !this.masterGain || this.isMuted) return;
      const now = this.ctx.currentTime;
      const note = melody[this.synthStep % melody.length];
      this.synthStep++;

      if (note.freq) {
        this.triggerBellNote(note.freq, now, 0.24, 2.4);
        // Subtle octave shimmer
        this.triggerBellNote(note.freq * 2, now + 0.015, 0.045, 1.3);
      }

      if (note.bass) {
        this.triggerWarmBass(note.bass, now, 0.22, 2.2);
      }

      if (note.pad) {
        note.pad.forEach((pFreq) => {
          this.triggerWarmPad(pFreq, now, 0.055, 3.6);
        });
      }
    };

    playStep();
    this.synthTimer = window.setInterval(playStep, 620);
  }

  private triggerBellNote(freq: number, startTime: number, peakGain: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 3.0, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.linearRampToValueAtTime(peakGain * 0.16, startTime + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  private triggerWarmBass(freq: number, startTime: number, peakGain: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private triggerWarmPad(freq: number, startTime: number, peakGain: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  /** Play a crystalline chime sound effect when clicking a star, orb, or unlocking finale */
  public playChime(pitchMultiplier = 1): void {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 880.0, 1174.66];
    freqs.forEach((f, idx) => {
      this.triggerBellNote(f * pitchMultiplier, now + idx * 0.065, 0.14, 1.3);
    });
  }

  /** Play a sweet 2-note melodic summon whistle when the Boy calls Mini Santa & Reindeer! */
  public playWhistle(): void {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const playNote = (fStart: number, fEnd: number, t0: number, dur: number, vol: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur * 0.85);

      // Gentle breathy vibrato
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(6.5, t0);
      lfoGain.gain.setValueAtTime(14, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.045);
      gain.gain.setValueAtTime(vol * 0.9, t0 + dur * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + dur + 0.04);
      lfo.stop(t0 + dur + 0.04);
    };

    // Cheerful two-beat rising winter whistle!
    playNote(1318.5, 1661.2, now, 0.20, 0.14);
    playNote(1568.0, 2093.0, now + 0.24, 0.28, 0.16);
  }

  public toggleMute(): boolean {
    if (!this.ctx || !this.masterGain) return false;
    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    if (this.isMuted) {
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      if (this.audioEl) this.audioEl.pause();
    } else {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.masterGain.gain.setTargetAtTime(0.75, now, 0.2);
      if (this.audioEl) void this.audioEl.play();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getModeLabel(): string {
    return this.usingSynth ? '星夜八音盒' : '圣诞旋律';
  }

  public update(elapsedTime: number): AudioMetrics {
    if (!this.analyser || !this.freqData || !this.isStarted || this.isMuted) {
      // Gentle breathing fallback when muted or before start
      const gentle = 0.12 + 0.08 * Math.sin(elapsedTime * 1.6);
      this.smoothed.bass += (gentle - this.smoothed.bass) * 0.08;
      this.smoothed.mid += (gentle * 0.8 - this.smoothed.mid) * 0.08;
      this.smoothed.treble += (gentle * 0.6 - this.smoothed.treble) * 0.08;
      this.smoothed.energy += (gentle - this.smoothed.energy) * 0.08;
      this.smoothed.beatPulse *= 0.9;
      return this.smoothed;
    }

    this.analyser.getByteFrequencyData(this.freqData);

    const avgRange = (start: number, end: number) => {
      let sum = 0;
      const clampedEnd = Math.min(end, this.freqData!.length);
      for (let i = start; i < clampedEnd; i++) {
        sum += this.freqData![i];
      }
      return sum / Math.max(1, clampedEnd - start) / 255;
    };

    const rawBass = Math.min(1, avgRange(1, 14) * 1.45);
    const rawMid = Math.min(1, avgRange(14, 56) * 1.55);
    const rawTreble = Math.min(1, avgRange(56, 140) * 1.75);
    const rawEnergy = rawBass * 0.45 + rawMid * 0.35 + rawTreble * 0.2;

    this.smoothed.bass += (rawBass - this.smoothed.bass) * 0.16;
    this.smoothed.mid += (rawMid - this.smoothed.mid) * 0.16;
    this.smoothed.treble += (rawTreble - this.smoothed.treble) * 0.18;
    this.smoothed.energy += (rawEnergy - this.smoothed.energy) * 0.14;

    // Detect subtle bass onset for heartbeat pulse
    const delta = rawBass - this.prevBass;
    if (delta > 0.055 && rawBass > 0.2) {
      this.smoothed.beatPulse = Math.min(1, this.smoothed.beatPulse + delta * 3.0);
    } else {
      this.smoothed.beatPulse *= 0.91;
    }
    this.prevBass = rawBass;

    return this.smoothed;
  }

  public dispose(): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.ctx) {
      void this.ctx.close();
    }
  }
}
