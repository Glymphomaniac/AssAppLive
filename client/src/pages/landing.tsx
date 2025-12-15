import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { GlitchText } from "@/components/ui/glitch-text";
import { PulseButton } from "@/components/ui/pulse-button";
import { DarkStarBadge } from "@/components/darkstar-badge";
import heroBg from "@assets/generated_images/dark_cinematic_nightclub_silhouette_background.png";
import { Volume2, VolumeX, ChevronRight } from "lucide-react";

// Procedural audio for slow bass beats with tom tom and cow bell
function useProceduralAudio(muted: boolean) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const playBass = useCallback((ctx: AudioContext, gain: GainNode) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(55, ctx.currentTime); // Low bass note
    oscGain.gain.setValueAtTime(0.3, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
    osc.connect(oscGain).connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  }, []);

  const playTomTom = useCallback((ctx: AudioContext, gain: GainNode) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
    oscGain.gain.setValueAtTime(0.2, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(oscGain).connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  }, []);

  const playCowbell = useCallback((ctx: AudioContext, gain: GainNode) => {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'square';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc2.frequency.setValueAtTime(540, ctx.currentTime);
    oscGain.gain.setValueAtTime(0.1, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(oscGain);
    osc2.connect(oscGain);
    oscGain.connect(gain);
    osc.start(ctx.currentTime);
    osc2.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
    osc2.stop(ctx.currentTime + 0.1);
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

    // Start audio
    const ctx = new AudioContext();
    audioContextRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.connect(ctx.destination);
    gainNodeRef.current = gain;

    let beat = 0;
    const bpm = 70; // Slow tempo
    const beatInterval = (60 / bpm) * 1000;

    const playBeat = () => {
      if (!audioContextRef.current || !gainNodeRef.current) return;
      
      // Bass on beats 1 and 3
      if (beat % 4 === 0 || beat % 4 === 2) {
        playBass(audioContextRef.current, gainNodeRef.current);
      }
      // Tom tom on beat 2
      if (beat % 4 === 1) {
        playTomTom(audioContextRef.current, gainNodeRef.current);
      }
      // Cowbell on beat 4
      if (beat % 4 === 3) {
        playCowbell(audioContextRef.current, gainNodeRef.current);
      }
      
      beat = (beat + 1) % 16;
    };

    playBeat(); // Play immediately
    intervalRef.current = setInterval(playBeat, beatInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [muted, playBass, playTomTom, playCowbell]);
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
