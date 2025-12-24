/**
 * Slow West Coast style 808 + melodic bass for ASSAPP landing page
 * Deep 808 kicks with smooth, laid-back bass guitar
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 68; // BPM - slow and smooth
  private timerId: number | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.38;
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  private playTambourine(time: number, accent: boolean = false) {
    if (!this.audioContext || !this.masterGain) return;

    const bufferSize = this.audioContext.sampleRate * 0.12;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.audioContext.createBufferSource();
    const hiFilter = this.audioContext.createBiquadFilter();
    const loFilter = this.audioContext.createBiquadFilter();
    const gain = this.audioContext.createGain();

    noise.buffer = buffer;
    
    hiFilter.type = "highpass";
    hiFilter.frequency.value = 7000;
    
    loFilter.type = "lowpass";
    loFilter.frequency.value = 12000;

    noise.connect(hiFilter);
    hiFilter.connect(loFilter);
    loFilter.connect(gain);
    gain.connect(this.masterGain);

    const vol = accent ? 0.18 : 0.12;
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

    noise.start(time);
  }

  private play808Kick(time: number, deep: boolean = true) {
    if (!this.audioContext || !this.masterGain) return;

    // Main 808 tone
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    const startFreq = deep ? 150 : 120;
    const endFreq = deep ? 28 : 35;
    
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(55, time + 0.04);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    const vol = deep ? 1.0 : 0.75;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.setValueAtTime(vol * 0.9, time + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.7);

    osc.start(time);
    osc.stop(time + 0.7);

    // Sub bass layer for that deep thump
    const subOsc = this.audioContext.createOscillator();
    const subGain = this.audioContext.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(55, time);
    subOsc.frequency.exponentialRampToValueAtTime(30, time + 0.3);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    
    const subVol = deep ? 0.6 : 0.4;
    subGain.gain.setValueAtTime(0, time);
    subGain.gain.linearRampToValueAtTime(subVol, time + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
    subOsc.start(time);
    subOsc.stop(time + 0.5);

    // Click/attack transient
    const clickOsc = this.audioContext.createOscillator();
    const clickGain = this.audioContext.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(300, time);
    clickOsc.frequency.exponentialRampToValueAtTime(80, time + 0.02);
    clickOsc.connect(clickGain);
    clickGain.connect(this.masterGain);
    clickGain.gain.setValueAtTime(0.4, time);
    clickGain.gain.exponentialRampToValueAtTime(0.01, time + 0.03);
    clickOsc.start(time);
    clickOsc.stop(time + 0.03);
  }

  private playSmoothBass(time: number, freq: number, duration: number, slide: number = 0) {
    if (!this.audioContext || !this.masterGain) return;

    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const filter = this.audioContext.createBiquadFilter();
    const gain = this.audioContext.createGain();

    // Warm, round bass tone
    osc1.type = "sine";
    osc2.type = "triangle";

    if (slide !== 0) {
      osc1.frequency.setValueAtTime(freq * (1 - slide * 0.1), time);
      osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.12);
      osc2.frequency.setValueAtTime(freq * 2 * (1 - slide * 0.1), time);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, time + 0.12);
    } else {
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2, time);
    }

    // Mellow filter
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(500, time);
    filter.frequency.exponentialRampToValueAtTime(200, time + duration * 0.7);
    filter.Q.value = 0.5;

    const osc1Gain = this.audioContext.createGain();
    const osc2Gain = this.audioContext.createGain();
    osc1Gain.gain.value = 0.35;
    osc2Gain.gain.value = 0.08;

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    osc1Gain.connect(filter);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    // Smooth, sustained envelope
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.025);
    gain.gain.setValueAtTime(0.28, time + duration * 0.3);
    gain.gain.linearRampToValueAtTime(0.2, time + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration);
    osc2.stop(time + duration);
  }

  public play() {
    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume();

    const beatDur = 60 / this.tempo;
    const half = beatDur / 2;
    let nextBeat = this.audioContext.currentTime;
    let patternStep = 0;

    // G minor feel: G2=98, Bb2=116.5, C3=130.8, D3=146.8, F3=174.6
    // Smooth, melodic bass pattern
    const bassPattern = [
      // Bar 1
      { time: 0, freq: 98, dur: beatDur * 0.9, slide: 0 },
      { time: beatDur, freq: 116.5, dur: half * 0.9, slide: 0 },
      { time: beatDur + half, freq: 98, dur: half * 0.8, slide: 1 },
      { time: beatDur * 2, freq: 130.8, dur: beatDur * 0.85, slide: 0 },
      { time: beatDur * 3, freq: 116.5, dur: beatDur * 0.9, slide: 0 },
      // Bar 2
      { time: beatDur * 4, freq: 98, dur: beatDur * 1.8, slide: 0 },
      { time: beatDur * 6, freq: 146.8, dur: half * 0.85, slide: -1 },
      { time: beatDur * 6 + half, freq: 130.8, dur: half * 0.8, slide: 0 },
      { time: beatDur * 7, freq: 116.5, dur: beatDur * 0.9, slide: 1 },
    ];

    const kickPattern = [0, 2, 4, 6]; // Kicks on 1 and 3 of each bar

    const schedule = () => {
      if (!this.isRunning || !this.audioContext) return;

      const now = this.audioContext.currentTime;
      
      while (nextBeat < now + 2) {
        const patternDur = beatDur * 8; // 2 bars
        const patternStart = nextBeat;

        // Play bass pattern
        bassPattern.forEach(note => {
          const humanize = (Math.random() - 0.5) * 0.015;
          this.playSmoothBass(
            patternStart + note.time + humanize,
            note.freq,
            note.dur,
            note.slide
          );
        });

        // Play 808 kicks
        kickPattern.forEach(beat => {
          this.play808Kick(patternStart + beat * beatDur, beat === 0 || beat === 4);
        });

        // Tambourine on every 8th note with accents on 2 and 4
        for (let i = 0; i < 16; i++) {
          const tambTime = patternStart + i * half;
          const isAccent = (i % 4 === 2); // Accent on backbeat
          this.playTambourine(tambTime, isAccent);
        }

        nextBeat += patternDur;
        patternStep++;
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
