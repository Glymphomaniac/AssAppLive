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

  private createSaturationCurve(amount: number): Float32Array {
    const samples = 44100;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
    }
    return curve;
  }

  private play808Kick(time: number, deep: boolean = true) {
    if (!this.audioContext || !this.masterGain) return;

    // Create kick bus with saturation
    const kickBus = this.audioContext.createGain();
    const waveshaper = this.audioContext.createWaveShaper();
    const lowShelf = this.audioContext.createBiquadFilter();
    const compressor = this.audioContext.createDynamicsCompressor();

    // Warm saturation for harmonics
    waveshaper.curve = this.createSaturationCurve(2.5);
    waveshaper.oversample = "2x";

    // Low shelf boost at 60Hz for that sub weight
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 60;
    lowShelf.gain.value = 4;

    // Light compression to glue layers
    compressor.threshold.value = -12;
    compressor.knee.value = 6;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.12;

    kickBus.connect(waveshaper);
    waveshaper.connect(lowShelf);
    lowShelf.connect(compressor);
    compressor.connect(this.masterGain);

    // === MAIN 808 TONE ===
    // Two-stage pitch decay: fast drop then slow tail
    const mainOsc = this.audioContext.createOscillator();
    const mainGain = this.audioContext.createGain();

    mainOsc.type = "sine";
    const startPitch = deep ? 180 : 150;
    const midPitch = deep ? 55 : 60;
    const endPitch = deep ? 32 : 38;

    // Fast initial drop (beater attack), then slow decay (808 tail)
    mainOsc.frequency.setValueAtTime(startPitch, time);
    mainOsc.frequency.exponentialRampToValueAtTime(midPitch, time + 0.018);
    mainOsc.frequency.exponentialRampToValueAtTime(endPitch, time + 0.6);

    mainOsc.connect(mainGain);
    mainGain.connect(kickBus);

    // Extended envelope with sustained low end
    const mainVol = deep ? 0.85 : 0.65;
    mainGain.gain.setValueAtTime(0, time);
    mainGain.gain.linearRampToValueAtTime(mainVol, time + 0.006);
    mainGain.gain.setValueAtTime(mainVol * 0.85, time + 0.05);
    mainGain.gain.exponentialRampToValueAtTime(mainVol * 0.4, time + 0.3);
    mainGain.gain.exponentialRampToValueAtTime(0.01, time + 0.9);

    mainOsc.start(time);
    mainOsc.stop(time + 0.95);

    // === NOISE TRANSIENT (beater snap) ===
    const noiseLen = Math.floor(this.audioContext.sampleRate * 0.008);
    const noiseBuffer = this.audioContext.createBuffer(1, noiseLen, this.audioContext.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.3));
    }

    const noiseSource = this.audioContext.createBufferSource();
    const noiseFilter = this.audioContext.createBiquadFilter();
    const noiseGain = this.audioContext.createGain();

    noiseSource.buffer = noiseBuffer;
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 800;
    noiseFilter.Q.value = 1.2;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(kickBus);

    noiseGain.gain.setValueAtTime(0.35, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.012);

    noiseSource.start(time);

    // === CLICK TRANSIENT (square wave punch) ===
    const clickOsc = this.audioContext.createOscillator();
    const clickFilter = this.audioContext.createBiquadFilter();
    const clickGain = this.audioContext.createGain();

    clickOsc.type = "square";
    clickOsc.frequency.setValueAtTime(160, time);
    clickOsc.frequency.exponentialRampToValueAtTime(60, time + 0.003);

    clickFilter.type = "highpass";
    clickFilter.frequency.value = 100;

    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(kickBus);

    clickGain.gain.setValueAtTime(0.25, time);
    clickGain.gain.exponentialRampToValueAtTime(0.01, time + 0.004);

    clickOsc.start(time);
    clickOsc.stop(time + 0.005);

    // === SUB HARMONIC (octave below for chest thump) ===
    const subOsc = this.audioContext.createOscillator();
    const subGain = this.audioContext.createGain();

    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(endPitch / 2, time + 0.02);

    subOsc.connect(subGain);
    subGain.connect(kickBus);

    const subVol = deep ? 0.5 : 0.35;
    subGain.gain.setValueAtTime(0, time);
    subGain.gain.linearRampToValueAtTime(subVol, time + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.01, time + 0.7);

    subOsc.start(time);
    subOsc.stop(time + 0.75);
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
          const noteTime = Math.max(0.001, patternStart + note.time + humanize);
          this.playSmoothBass(noteTime, note.freq, note.dur, note.slide);
        });

        // Play 808 kicks
        kickPattern.forEach(beat => {
          const kickTime = Math.max(0.001, patternStart + beat * beatDur);
          this.play808Kick(kickTime, beat === 0 || beat === 4);
        });

        // Tambourine on every 8th note with accents on 2 and 4
        for (let i = 0; i < 16; i++) {
          const tambTime = Math.max(0.001, patternStart + i * half);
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
