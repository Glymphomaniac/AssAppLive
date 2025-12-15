import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { GlitchText } from "@/components/ui/glitch-text";
import { PulseButton } from "@/components/ui/pulse-button";
import { DarkStarBadge } from "@/components/darkstar-badge";
import heroBg from "@assets/generated_images/dark_cinematic_nightclub_silhouette_background.png";
import { Volume2, VolumeX, ChevronRight } from "lucide-react";

// Procedural audio for slow, deep bass with tom toms
function useProceduralAudio(muted: boolean) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const playDeepBass = useCallback((ctx: AudioContext, gain: GainNode) => {
    const now = ctx.currentTime;
    const duration = 1.5;
    
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const subBass = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const subGain = ctx.createGain();
    
    osc.type = 'sine';
    osc2.type = 'sine';
    subBass.type = 'sine';
    
    osc.frequency.setValueAtTime(32, now);
    osc2.frequency.setValueAtTime(33, now);
    subBass.frequency.setValueAtTime(25, now);
    
    // Smooth envelope: attack (0.05s) -> decay
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.35, now + 0.05);
    oscGain.gain.exponentialRampToValueAtTime(0.02, now + duration);
    
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.4, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.02, now + duration + 0.3);
    
    osc.connect(oscGain);
    osc2.connect(oscGain);
    subBass.connect(subGain);
    oscGain.connect(gain);
    subGain.connect(gain);
    
    osc.start(now);
    osc2.start(now);
    subBass.start(now);
    osc.stop(now + duration);
    osc2.stop(now + duration);
    subBass.stop(now + duration + 0.3);
  }, []);

  const playLowTom = useCallback((ctx: AudioContext, gain: GainNode) => {
    const now = ctx.currentTime;
    const duration = 0.35;
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + duration);
    
    // Smooth envelope
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.25, now + 0.02);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    osc.connect(oscGain);
    oscGain.connect(gain);
    
    osc.start(now);
    osc.stop(now + duration);
  }, []);

  const playHighTom = useCallback((ctx: AudioContext, gain: GainNode) => {
    const now = ctx.currentTime;
    const duration = 0.25;
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + duration);
    
    // Smooth envelope
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    osc.connect(oscGain);
    oscGain.connect(gain);
    
    osc.start(now);
    osc.stop(now + duration);
  }, []);

  useEffect(() => {
    if (muted) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      return;
    }

    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.connect(ctx.destination);
      gainNodeRef.current = gain;

      let beat = 0;
      const bpm = 55;
      const beatInterval = (60 / bpm) * 1000;

      const playBeat = () => {
        if (!audioContextRef.current || !gainNodeRef.current) return;
        
        try {
          // Deep bass on beat 1
          if (beat % 8 === 0) {
            playDeepBass(audioContextRef.current, gainNodeRef.current);
          }
          // Low tom on beats 3 and 5
          if (beat % 8 === 2 || beat % 8 === 4) {
            playLowTom(audioContextRef.current, gainNodeRef.current);
          }
          // High tom on beat 7
          if (beat % 8 === 6) {
            playHighTom(audioContextRef.current, gainNodeRef.current);
          }
          
          beat = (beat + 1) % 8;
        } catch (e) {
          console.debug('Audio playback error:', e);
        }
      };

      playBeat();
      intervalRef.current = setInterval(playBeat, beatInterval);
    } catch (e) {
      console.debug('Audio context initialization error:', e);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [muted, playDeepBass, playLowTom, playHighTom]);
}

export default function LandingPage() {
  const [stage, setStage] = useState(0); // 0: Intro, 1: Taglines, 2: CTA
  const [muted, setMuted] = useState(true);

  // Procedural audio hook
  useProceduralAudio(muted);

  useEffect(() => {
    // Simulate the video timing sequence
    const timers = [
      setTimeout(() => setStage(1), 2000), // Intro -> Taglines
      setTimeout(() => setStage(2), 6000), // Taglines -> CTA
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-sans text-white">
      {/* Background "Video" Simulation */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2 }}
      >
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] opacity-80" />
      </motion.div>

      {/* Grid Overlay for Tech Feel */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:100px_100px] pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full w-full px-4 text-center">
        
        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.5, filter: "blur(10px)" }}
              transition={{ duration: 0.8 }}
              className="space-y-4"
            >
              <h2 className="text-xl md:text-2xl font-heading font-bold text-gray-400 tracking-[0.2em] uppercase">
                It's not Tinder.
              </h2>
              <h2 className="text-xl md:text-2xl font-heading font-bold text-gray-400 tracking-[0.2em] uppercase delay-500">
                It's not Bumble.
              </h2>
            </motion.div>
          )}

          {stage >= 1 && (
            <motion.div
              key="main"
              className="flex flex-col items-center gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            >
              <div className="relative">
                 {/* Pulsing Logo Effect */}
                 <motion.div 
                   className="absolute -inset-10 bg-primary/20 blur-3xl rounded-full"
                   animate={{ opacity: [0.2, 0.5, 0.2], scale: [0.8, 1.2, 0.8] }}
                   transition={{ duration: 4, repeat: Infinity }}
                 />
                 <GlitchText text="ASSAPP" size="xl" className="mb-2" />
              </div>

              {stage === 1 && (
                <motion.div
                    key="taglines-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-2"
                >
                    <p className="text-2xl md:text-4xl font-heading font-bold text-white tracking-wider">
                        Real People. Real Asses.
                    </p>
                    <p className="text-xl md:text-3xl font-heading font-light text-primary tracking-widest">
                        In Your Area.
                    </p>
                </motion.div>
              )}

              {stage >= 2 && (
                <motion.div
                    key="taglines-2"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-8"
                >
                    <div className="space-y-2 mb-4">
                        <p className="text-lg md:text-2xl font-mono text-accent tracking-widest uppercase glitch-effect" data-text="NO BOTS. NO FILTERS.">
                            NO BOTS. NO FILTERS.
                        </p>
                        <p className="text-2xl md:text-4xl font-display font-bold text-white">
                            JUST THE TIP.
                        </p>
                    </div>
                    
                    <div className="flex flex-col items-center gap-6 mt-8">
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <a href="/api/login" className="w-64">
                                <PulseButton data-testid="button-join">
                                    JOIN ASSAPP
                                </PulseButton>
                            </a>
                            
                            <Link href="/demo" className="w-64">
                                <button 
                                    className="w-full px-8 py-4 bg-transparent border-2 border-accent text-accent font-heading font-bold text-lg tracking-widest uppercase rounded-xl hover:bg-accent/10 transition-all duration-300"
                                    data-testid="button-demo"
                                >
                                    DEMO MODE
                                </button>
                            </Link>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-gray-400 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                            <DarkStarBadge className="w-8 h-8 -ml-2" />
                            <span className="font-heading font-bold tracking-wide">DarkStar Verified™</span>
                        </div>
                    </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Footer / Controls */}
      <div className="absolute bottom-8 left-0 right-0 px-8 flex justify-between items-end z-20">
        <div className="text-xs text-gray-500 font-mono">
            <p>V 1.0.4 BETA</p>
            <p>LAT: 34.0522 N / LONG: 118.2437 W</p>
        </div>
        
        <button 
            onClick={() => setMuted(!muted)}
            className="p-3 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 transition-colors"
        >
            {muted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-primary" />}
        </button>
      </div>
    </div>
  );
}
