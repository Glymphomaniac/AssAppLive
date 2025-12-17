import React from "react";

/**
 * Procedural audio generator for ASSAPP landing page
 * Creates drum patterns and funky bass lines using Web Audio API
 */

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private masterGain: GainNode | null = null;
  private tempo = 95; // BPM
  private scheduleTimeoutId: number | null = null;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    if (!this.audioContext && typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      // Create master volume control
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.3; // Lower volume to prevent clipping
      this.masterGain.connect(this.audioContext.destination);
    }
  }

  /**
   * Generate a kick drum hit
   */
  private playKick(time: number, duration: number = 0.4) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    // Pitch envelope: 150Hz -> 50Hz
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(50, time + duration);

    // Volume envelope
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Generate tom sound for fills
   */
  private playTom(time: number, freq: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.4, time + 0.12);

    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);

    osc.start(time);
    osc.stop(time + 0.12);
  }

  /**
   * Generate cymbal crash using noise
   */
  private playCymbal(time: number) {
    if (!this.audioContext || !this.masterGain) return;

    const bufferSize = this.audioContext.sampleRate * 0.8;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;

    const gain = this.audioContext.createGain();
    source.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.8);

    source.start(time);
    source.stop(time + 0.8);
  }

  /**
   * Generate bass note
   */
  private playBass(time: number, freq: number, duration: number) {
    if (!this.audioContext || !this.masterGain) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = "sine";
    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.frequency.setValueAtTime(freq, time);

    // Quick attack, slow release
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.2, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.02, time + duration);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Schedule one measure (4 beats) of drums and bass
   */
  private scheduleMeasure(time: number) {
    if (!this.audioContext) return;

    const beatDur = 60 / this.tempo; // seconds per beat

    // Drum pattern: kick on 1, 2, 3 with varying lengths, then fill on 4
    this.playKick(time);
    this.playKick(time + beatDur);
    this.playKick(time + beatDur * 2);

    // Beat 4 fill: kick + tom fills + cymbal
    this.playKick(time + beatDur * 3, 0.3);
    this.playTom(time + beatDur * 3.25, 250);
    this.playTom(time + beatDur * 3.5, 180);
    this.playCymbal(time + beatDur * 3.75);

    // Bass line: simple walking pattern
    const bassFreqs = [41.2, 49.0, 41.2, 55.0, 41.2, 61.74, 41.2, 49.0];
    bassFreqs.forEach((freq, i) => {
      this.playBass(time + beatDur * i * 0.5, freq, beatDur * 0.45);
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
