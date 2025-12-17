/**
 * Slow low bass generator for ASSAPP landing page
 * Simple, deep bass line with minimal instrumentation
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 60; // BPM - slow
  private timerId: number | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  private playBassNote(time: number, freq: number, duration: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    osc.connect(gain);
    gain.connect(this.masterGain);

    // Smooth envelope for deep, resonant bass
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.35, time + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.02, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  public play() {
    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume();

    const beatDur = 60 / this.tempo;
    let nextBeat = this.audioContext.currentTime;

    const schedule = () => {
      if (!this.isRunning || !this.audioContext) return;

      const now = this.audioContext.currentTime;
      while (nextBeat < now + 2) {
        const beatNum = Math.floor(nextBeat / beatDur) % 8;

        // Simple 8-beat bass pattern - all low frequencies
        const bassFreqs = [
          41.2,  // E1 - deep
          41.2,  // E1
          36.7,  // C#1 - deeper
          41.2,  // E1
          36.7,  // C#1
          41.2,  // E1
          30.9,  // B0 - very deep
          41.2,  // E1
        ];

        this.playBassNote(nextBeat, bassFreqs[beatNum], beatDur * 0.9);

        nextBeat += beatDur;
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
