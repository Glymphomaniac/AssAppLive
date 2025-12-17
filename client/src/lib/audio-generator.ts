import React from "react";

/**
 * Procedural audio generator for ASSAPP landing page
 * Creates drum patterns and funky bass lines using Web Audio API
 */

interface AudioContextRef {
  ctx: AudioContext | null;
  isRunning: boolean;
  oscillators: OscillatorNode[];
  gainNodes: GainNode[];
}

export class ProceduralAudioGenerator {
  private audioContext: AudioContext | null = null;
  private isRunning = false;
  private currentTime = 0;
  private tempo = 95; // BPM
  private beatDuration = (60 / this.tempo) * 1000; // ms per beat
  private oscillators: OscillatorNode[] = [];
  private gainNodes: GainNode[] = [];

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    if (!this.audioContext && typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    }
  }

  /**
   * Generate a kick drum hit using sine wave modulation
   */
  private playKickDrum(startTime: number, duration: number = 0.5) {
    if (!this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Pitch envelope: starts at 150Hz, drops to 50Hz
    osc.frequency.setValueAtTime(150, startTime);
    osc.frequency.exponentialRampToValueAtTime(50, startTime + duration);

    // Amplitude envelope
    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.start(startTime);
    osc.stop(startTime + duration);

    this.oscillators.push(osc);
    this.gainNodes.push(gain);
  }

  /**
   * Generate tom tom sounds for fills
   */
  private playTomTom(startTime: number, frequency: number, duration: number = 0.15) {
    if (!this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(frequency, startTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, startTime + duration);

    gain.gain.setValueAtTime(0.25, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.start(startTime);
    osc.stop(startTime + duration);

    this.oscillators.push(osc);
    this.gainNodes.push(gain);
  }

  /**
   * Generate cymbal crash using noise and envelope
   */
  private playCymbal(startTime: number, duration: number = 0.8) {
    if (!this.audioContext) return;

    const ctx = this.audioContext;

    // Create noise using buffer source
    const bufferSize = ctx.sampleRate * duration;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseGain = ctx.createGain();
    noiseSource.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // High-pass filter for cymbal shine
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(8000, startTime);
    noiseSource.connect(filter);
    filter.connect(noiseGain);

    noiseGain.gain.setValueAtTime(0.15, startTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    noiseSource.start(startTime);
    noiseSource.stop(startTime + duration);
  }

  /**
   * Generate funky blues bass line
   */
  private playBasNote(
    startTime: number,
    frequency: number,
    duration: number = 0.45
  ) {
    if (!this.audioContext) return;

    const ctx = this.audioContext;

    // Create bass with slight saw-like character using multiple oscillators
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const bassGain = ctx.createGain();

    osc1.type = "sine";
    osc2.type = "sine";

    osc1.frequency.setValueAtTime(frequency, startTime);
    osc2.frequency.setValueAtTime(frequency * 0.5, startTime); // Sub bass

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(bassGain);
    bassGain.connect(ctx.destination);

    // Amplitude envelope for punchy bass
    bassGain.gain.setValueAtTime(0, startTime);
    bassGain.gain.linearRampToValueAtTime(0.25, startTime + 0.05);
    bassGain.gain.exponentialRampToValueAtTime(0.05, startTime + duration);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration);
    osc2.stop(startTime + duration);

    this.oscillators.push(osc1);
    this.oscillators.push(osc2);
    this.gainNodes.push(gain);
    this.gainNodes.push(bassGain);
  }

  /**
   * Generate complete drum pattern (4 beats)
   */
  private playDrumPattern(startTime: number) {
    const beatTime = (60 / this.tempo) * 1000; // ms per beat

    // Beat 1: Kick
    this.playKickDrum(startTime, 0.4);

    // Beat 2: Kick
    this.playKickDrum(startTime + beatTime, 0.4);

    // Beat 3: Kick + Hi-Tom
    this.playKickDrum(startTime + beatTime * 2, 0.4);
    this.playTomTom(startTime + beatTime * 2.5, 200, 0.1);

    // Beat 4: Fill with tom toms and cymbal
    this.playKickDrum(startTime + beatTime * 3, 0.3);
    this.playTomTom(startTime + beatTime * 3.3, 250, 0.12);
    this.playTomTom(startTime + beatTime * 3.6, 180, 0.12);
    this.playCymbal(startTime + beatTime * 3.9, 0.6);
  }

  /**
   * Generate blues bass progression (minor pentatonic vibes)
   */
  private playBassLine(startTime: number) {
    const beatTime = (60 / this.tempo) * 1000;

    // Blues bass in E minor (funky walking pattern)
    const bassNotes = [
      { freq: 41.2, duration: 0.5 }, // E1 (root)
      { freq: 49.0, duration: 0.5 }, // G1
      { freq: 41.2, duration: 0.5 }, // E1
      { freq: 55.0, duration: 0.7 }, // A1
      { freq: 41.2, duration: 0.5 }, // E1
      { freq: 61.74, duration: 0.5 }, // B1
      { freq: 41.2, duration: 0.5 }, // E1 back to root
      { freq: 49.0, duration: 0.8 }, // G1 hold
    ];

    bassNotes.forEach((note, index) => {
      this.playBasNote(
        startTime + (beatTime / 1000) * index * 0.5,
        note.freq,
        note.duration / 1000
      );
    });
  }

  /**
   * Start the procedural audio playback
   */
  public play() {
    if (!this.audioContext) {
      this.initAudioContext();
    }

    if (!this.audioContext || this.isRunning) return;

    this.isRunning = true;
    this.audioContext.resume(); // For browser autoplay policies

    // Schedule repeating patterns (4-beat measure)
    const measureDuration = ((60 / this.tempo) * 4) / 1000; // seconds

    const scheduleLoop = () => {
      if (!this.isRunning) return;

      const now = this.audioContext!.currentTime;

      // Schedule next measure
      this.playDrumPattern(now);
      this.playBassLine(now);

      // Schedule next iteration
      setTimeout(scheduleLoop, measureDuration * 1000);
    };

    scheduleLoop();
  }

  /**
   * Stop audio playback
   */
  public stop() {
    this.isRunning = false;

    // Stop all active oscillators
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch (e) {
        // Already stopped
      }
    });

    this.oscillators = [];
    this.gainNodes = [];
  }

  /**
   * Check if audio is currently playing
   */
  public isPlaying() {
    return this.isRunning;
  }

  /**
   * Release audio context resources
   */
  public cleanup() {
    this.stop();
    if (this.audioContext && this.audioContext.state !== "closed") {
      this.audioContext.close();
    }
    this.audioContext = null;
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
