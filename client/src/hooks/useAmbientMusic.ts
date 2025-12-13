import { useEffect, useRef, useCallback } from "react";

interface UseAmbientMusicOptions {
  muted: boolean;
  bpm?: number;
}

export function useAmbientMusic({ muted, bpm = 70 }: UseAmbientMusicOptions) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const isPlayingRef = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const createKick = useCallback((time: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    const ctx = audioContextRef.current;
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
    
    oscGain.gain.setValueAtTime(0.8, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
    
    osc.connect(oscGain);
    oscGain.connect(gainNodeRef.current);
    
    osc.start(time);
    osc.stop(time + 0.4);
  }, []);

  const createSnare = useCallback((time: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    const ctx = audioContextRef.current;
    
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "highpass";
    noiseFilter.frequency.value = 1000;
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(gainNodeRef.current);
    
    noise.start(time);
    noise.stop(time + 0.2);
  }, []);

  const createHiHat = useCallback((time: number, accent = false) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    const ctx = audioContextRef.current;
    
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 7000;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.15 : 0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(gainNodeRef.current);
    
    noise.start(time);
    noise.stop(time + 0.05);
  }, []);

  const createBass = useCallback((time: number, note: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    const ctx = audioContextRef.current;
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    osc.type = "sawtooth";
    osc.frequency.value = note;
    
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(400, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + 0.3);
    filter.Q.value = 5;
    
    oscGain.gain.setValueAtTime(0.35, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
    
    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(gainNodeRef.current);
    
    osc.start(time);
    osc.stop(time + 0.5);
  }, []);

  const createTom = useCallback((time: number, pitch: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    const ctx = audioContextRef.current;
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch, time);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, time + 0.2);
    
    oscGain.gain.setValueAtTime(0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.25);
    
    osc.connect(oscGain);
    oscGain.connect(gainNodeRef.current);
    
    osc.start(time);
    osc.stop(time + 0.25);
  }, []);

  const playBeat = useCallback(() => {
    if (!audioContextRef.current || !gainNodeRef.current) return;
    
    const ctx = audioContextRef.current;
    const now = ctx.currentTime;
    const beatDuration = 60 / bpm;
    const barDuration = beatDuration * 4;
    
    const bassNotes = [41.2, 41.2, 36.7, 43.65];
    
    for (let bar = 0; bar < 2; bar++) {
      const barStart = now + bar * barDuration;
      
      createKick(barStart);
      createKick(barStart + beatDuration * 2);
      
      createSnare(barStart + beatDuration);
      createSnare(barStart + beatDuration * 3);
      
      for (let i = 0; i < 8; i++) {
        createHiHat(barStart + (beatDuration / 2) * i, i % 2 === 0);
      }
      
      createBass(barStart, bassNotes[bar % 4]);
      createBass(barStart + beatDuration * 2.5, bassNotes[(bar + 1) % 4]);
      
      if (bar === 1) {
        createTom(barStart + beatDuration * 3.5, 120);
        createTom(barStart + beatDuration * 3.75, 90);
      }
    }
  }, [bpm, createKick, createSnare, createHiHat, createBass, createTom]);

  const startMusic = useCallback(() => {
    if (isPlayingRef.current) return;
    
    audioContextRef.current = new AudioContext();
    gainNodeRef.current = audioContextRef.current.createGain();
    gainNodeRef.current.gain.value = 0.6;
    gainNodeRef.current.connect(audioContextRef.current.destination);
    
    isPlayingRef.current = true;
    
    playBeat();
    const barDuration = (60 / bpm) * 4 * 2;
    intervalRef.current = setInterval(playBeat, barDuration * 1000);
  }, [bpm, playBeat]);

  const stopMusic = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    gainNodeRef.current = null;
    isPlayingRef.current = false;
  }, []);

  useEffect(() => {
    if (muted) {
      stopMusic();
    } else {
      startMusic();
    }
    
    return () => {
      stopMusic();
    };
  }, [muted, startMusic, stopMusic]);

  return { isPlaying: !muted && isPlayingRef.current };
}
