import React from "react";

/**
 * Procedural audio generator for ASSAPP landing page
 * Creates proper hip-hop beat with 808 kick, hi-hat, and funky bass
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 70; // BPM - slow beat
  private scheduleTimeoutId: number | null = null;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    if (!this.audioContext && typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.25; // Lower volume to prevent clipping
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  /**
   * Generate 808-style kick drum - the heart of the beat
   */
  private playKick(time: number, duration: number = 0.5) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    // 808 signature: starts high, drops deep, with long sustain
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(55, time + 0.15);
    osc.frequency.linearRampToValueAtTime(50, time + duration);

    // Attack, sustain, decay
    gain.gain.setValueAtTime(0.5, time);
    gain.gain.linearRampToValueAtTime(0.45, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Hi-hat for groove and pocket
   */
  private playHiHat(time: number, isClosed: boolean = true) {
    if (!this.audioContext || !this.masterGain) return;

    const duration = isClosed ? 0.08 : 0.15;
    const bufferSize = Math.floor(this.audioContext.sampleRate * duration);
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize); // Fade out
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;

    // High-pass filter for hat brightness
    const filter = this.audioContext.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(8000, time);

    const gain = this.audioContext.createGain();
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(isClosed ? 0.15 : 0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    source.start(time);
    source.stop(time + duration);
  }

  /**
   * Snare hit for backbeat
   */
  private playSnare(time: number) {
    if (!this.audioContext || !this.masterGain) return;

    const duration = 0.2;
    const bufferSize = Math.floor(this.audioContext.sampleRate * duration);
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Snare: high-freq noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(4000, time);

    const gain = this.audioContext.createGain();
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    source.start(time);
    source.stop(time + duration);
  }

  /**
   * Funky bass note with punch
   */
  private playBass(time: number, freq: number, duration: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.frequency.setValueAtTime(freq, time);

    // Funky bass envelope: quick punch, then sustain
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.25, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.08, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Schedule one bar (4 beats) - proper hip-hop groove
   */
  private scheduleMeasure(time: number) {
    if (!this.audioContext) return;

    const beatDur = 60 / this.tempo; // seconds per beat
    const half = beatDur / 2;
    const quarter = beatDur / 4;

    // Kick pattern: syncopated, groovy
    // Beat 1: kick
    this.playKick(time, 0.45);
    // Beat 1.75: kick (syncopation)
    this.playKick(time + beatDur * 0.75, 0.35);
    // Beat 2: kick
    this.playKick(time + beatDur * 2, 0.4);
    // Beat 3.5: kick (syncopation)
    this.playKick(time + beatDur * 3.5, 0.35);

    // Snare on 2 and 4 (backbeat)
    this.playSnare(time + beatDur * 1.95);
    this.playSnare(time + beatDur * 3.95);

    // Hi-hats for pocket and groove
    // Closed hats on 8ths
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((beat) => {
      this.playHiHat(time + beatDur * beat, true);
    });

    // Open hat on the "and"
    [0.5, 2.5].forEach((beat) => {
      this.playHiHat(time + beatDur * beat, false);
    });

    // Bass line: locked to the kick, funky walking pattern
    const bassPattern = [
      { beat: 0, freq: 41.2, dur: 0.4 }, // E1
      { beat: 0.5, freq: 49.0, dur: 0.3 }, // G1
      { beat: 1, freq: 41.2, dur: 0.4 }, // E1
      { beat: 2, freq: 49.0, dur: 0.35 }, // G1
      { beat: 2.5, freq: 55.0, dur: 0.35 }, // A1
      { beat: 3, freq: 41.2, dur: 0.4 }, // E1
      { beat: 3.5, freq: 61.74, dur: 0.3 }, // B1 - higher for the fill
    ];

    bassPattern.forEach((note) => {
      this.playBass(time + beatDur * note.beat, note.freq, note.dur / 1000 + beatDur * 0.35);
    });
  }

  /**
   * Start playback
   */
  public play() {
    if (!this.audioContext) {
      this.initAudioContext();
    }

    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume();

    const measureDur = (60 / this.tempo) * 4; // seconds for 4 beats
    let nextTime = this.audioContext.currentTime;

    const scheduleNext = () => {
      if (!this.isRunning) return;

      // Schedule up to 1 second in advance
      while (nextTime < this.audioContext!.currentTime + 1) {
        this.scheduleMeasure(nextTime);
        nextTime += measureDur;
      }

      this.scheduleTimeoutId = window.setTimeout(scheduleNext, 200);
    };

    scheduleNext();
  }

  /**
   * Stop playback
   */
  public stop() {
    this.isRunning = false;
    if (this.scheduleTimeoutId !== null) {
      clearTimeout(this.scheduleTimeoutId);
      this.scheduleTimeoutId = null;
    }
  }

  /**
   * Check if playing
   */
  public isPlaying() {
    return this.isRunning;
  }

  /**
   * Cleanup
   */
  public cleanup() {
    this.stop();
    if (this.audioContext && this.audioContext.state !== "closed") {
      this.audioContext.close();
    }
    this.audioContext = null;
    this.masterGain = null;
  }
}

/**
 * Hook to use procedural audio in React components
 */
export function useProceduralAudio() {
  const generatorRef = React.useRef<ProceduralAudioGenerator | null>(null);

  const play = React.useCallback(() => {
    if (!generatorRef.current) {
      generatorRef.current = new ProceduralAudioGenerator();
    }
    generatorRef.current.play();
  }, []);

  const stop = React.useCallback(() => {
    generatorRef.current?.stop();
  }, []);

  const isPlaying = React.useCallback(() => {
    return generatorRef.current?.isPlaying() ?? false;
  }, []);

  React.useEffect(() => {
    return () => {
      generatorRef.current?.cleanup();
    };
  }, []);

  return { play, stop, isPlaying };
}
