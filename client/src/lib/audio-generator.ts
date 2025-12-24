/**
 * 808 kick + old blues bass generator for ASSAPP landing page
 * Deep 808 kicks with warm, organic blues bass tone
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 65; // BPM - slow, soulful blues
  private timerId: number | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  private play808Kick(time: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.1);
    osc.frequency.exponentialRampToValueAtTime(28, time + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.6, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.3, time + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.55);

    osc.start(time);
    osc.stop(time + 0.55);
  }

  private playOldBluesBass(time: number, freq: number, duration: number) {
    if (!this.audioContext || !this.masterGain) return;

    // Main tone - warm and round like an old upright or P-bass
    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const filter = this.audioContext.createBiquadFilter();
    const gain = this.audioContext.createGain();

    // Use sine for fundamental warmth
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);
    
    // Add slight vibrato for organic feel
    const vibrato = this.audioContext.createOscillator();
    const vibratoGain = this.audioContext.createGain();
    vibrato.type = "sine";
    vibrato.frequency.value = 4.5; // Slow, subtle vibrato
    vibratoGain.gain.value = freq * 0.008; // Very subtle pitch wobble
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc1.frequency);
    vibrato.start(time + 0.15); // Delayed vibrato like a real player
    vibrato.stop(time + duration);

    // Second harmonic for body
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, time);

    // Warm low-pass filter - cuts highs like old gear
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(400, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + duration * 0.5);
    filter.Q.value = 0.7;

    const osc1Gain = this.audioContext.createGain();
    const osc2Gain = this.audioContext.createGain();
    osc1Gain.gain.value = 0.4;
    osc2Gain.gain.value = 0.12;

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    osc1Gain.connect(filter);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    // Natural pluck envelope - soft attack, sustained decay
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.32, time + 0.04);
    gain.gain.setValueAtTime(0.28, time + 0.08);
    gain.gain.linearRampToValueAtTime(0.22, time + duration * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration);
    osc2.stop(time + duration);

    // Add string thump/noise for attack
    this.addStringNoise(time, duration * 0.1);
  }

  private addStringNoise(time: number, duration: number) {
    if (!this.audioContext || !this.masterGain) return;

    const bufferSize = this.audioContext.sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.audioContext.createBufferSource();
    const noiseFilter = this.audioContext.createBiquadFilter();
    const noiseGain = this.audioContext.createGain();

    noise.buffer = buffer;
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 150;
    noiseFilter.Q.value = 1;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseGain.gain.value = 0.04;

    noise.start(time);
  }

  public play() {
    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume();

    const beatDur = 60 / this.tempo;
    let nextBeat = this.audioContext.currentTime;
    let beatCount = 0;

    // Simple blues in E - E1=41.2, A1=55, B1=61.7
    const schedule = () => {
      if (!this.isRunning || !this.audioContext) return;

      const now = this.audioContext.currentTime;
      while (nextBeat < now + 2) {
        const bar = Math.floor(beatCount / 4) % 12;
        const beatInBar = beatCount % 4;

        // Root note based on 12-bar blues
        let root = 41.2; // E1
        if (bar >= 4 && bar < 6) root = 55; // A1
        if (bar === 8) root = 61.7; // B1
        if (bar === 9) root = 55; // A1

        // 808 on 1 and 3
        if (beatInBar === 0 || beatInBar === 2) {
          this.play808Kick(nextBeat);
        }

        // Simple walking bass - quarter notes with subtle timing variations
        const humanize = (Math.random() - 0.5) * 0.02; // Slight timing drift
        
        // Walking pattern: root, 3rd, 5th, 6th (or chromatic approach)
        const intervals = [1, 1.25, 1.5, 1.68];
        const interval = intervals[beatInBar];
        
        this.playOldBluesBass(
          nextBeat + humanize,
          root * interval,
          beatDur * 0.85
        );

        nextBeat += beatDur;
        beatCount++;
      }

      this.timerId = window.setTimeout(schedule, 100);
    };

    schedule();
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId) clearTimeout(this.timerId);
  }

  public cleanup() {
    this.stop();
    if (this.audioContext?.state !== "closed") {
      this.audioContext?.close();
    }
  }
}
