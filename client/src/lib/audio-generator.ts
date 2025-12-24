/**
 * 808 kick + blues bass guitar generator for ASSAPP landing page
 * Deep 808 double bass kicks with blues walking bass lines
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 70; // BPM - slow blues shuffle
  private timerId: number | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.4;
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  private play808Kick(time: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.08);
    osc.frequency.exponentialRampToValueAtTime(30, time + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.7, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.35, time + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

    osc.start(time);
    osc.stop(time + 0.5);

    const subOsc = this.audioContext.createOscillator();
    const subGain = this.audioContext.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(50, time);
    subOsc.frequency.exponentialRampToValueAtTime(35, time + 0.2);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subGain.gain.setValueAtTime(0, time);
    subGain.gain.linearRampToValueAtTime(0.45, time + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
    subOsc.start(time);
    subOsc.stop(time + 0.4);
  }

  private playBluesBass(time: number, freq: number, duration: number, slide: boolean = false) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const filter = this.audioContext.createBiquadFilter();
    const gain = this.audioContext.createGain();

    // Warm, round tone for blues bass
    osc.type = "triangle";
    
    if (slide) {
      // Slide up to the note
      osc.frequency.setValueAtTime(freq * 0.9, time);
      osc.frequency.exponentialRampToValueAtTime(freq, time + 0.08);
    } else {
      osc.frequency.setValueAtTime(freq, time);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, time);
    filter.frequency.exponentialRampToValueAtTime(250, time + duration * 0.6);
    filter.Q.value = 1;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    // Smooth, sustained envelope like an upright bass
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.03);
    gain.gain.setValueAtTime(0.28, time + duration * 0.4);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  public play() {
    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume();

    const beatDur = 60 / this.tempo;
    let nextBeat = this.audioContext.currentTime;
    let beatCount = 0;

    // 12-bar blues in E: E(4) - A(2) - E(2) - B(1) - A(1) - E(2)
    // E1=41.2, A1=55, B1=61.7, E2=82.4, A2=110, B2=123.5
    
    const schedule = () => {
      if (!this.isRunning || !this.audioContext) return;

      const now = this.audioContext.currentTime;
      while (nextBeat < now + 2) {
        const barPosition = beatCount % 48; // 12 bars * 4 beats
        const beatInBar = beatCount % 4;
        
        // Determine root note based on bar position (12-bar blues)
        let rootFreq = 41.2; // E1
        if (barPosition >= 16 && barPosition < 24) rootFreq = 55; // A1 (bars 5-6)
        else if (barPosition >= 32 && barPosition < 36) rootFreq = 61.7; // B1 (bar 9)
        else if (barPosition >= 36 && barPosition < 40) rootFreq = 55; // A1 (bar 10)

        // 808 kick on 1 and 3
        if (beatInBar === 0 || beatInBar === 2) {
          this.play808Kick(nextBeat);
        }

        // Blues walking bass pattern
        // Beat 1: root, Beat 2: 3rd, Beat 3: 5th, Beat 4: walk to next
        const walkingPattern = [
          { offset: 0, interval: 1, slide: false },      // Root
          { offset: 0.5, interval: 1.26, slide: false }, // Major 3rd (shuffle feel)
          { offset: 1, interval: 1.5, slide: false },    // 5th
          { offset: 1.5, interval: 1.26, slide: true },  // 3rd with slide
          { offset: 2, interval: 1, slide: false },      // Root
          { offset: 2.5, interval: 0.84, slide: false }, // b7 (blues note)
          { offset: 3, interval: 1.5, slide: false },    // 5th
          { offset: 3.5, interval: 1.68, slide: true },  // 6th walking up
        ];

        if (beatInBar === 0) {
          walkingPattern.forEach(note => {
            this.playBluesBass(
              nextBeat + note.offset * beatDur,
              rootFreq * note.interval,
              beatDur * 0.45,
              note.slide
            );
          });
        }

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
