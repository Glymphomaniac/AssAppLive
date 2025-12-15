import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Flame, Snowflake, Trophy } from "lucide-react";
import { DarkStarBadge } from "@/components/darkstar-badge";
import voteBg from "@assets/generated_images/stage_spotlight_background_for_voting_mode.png";
import fireIcon from "@assets/generated_images/flame_icon_for_voting.png";
import iceIcon from "@assets/generated_images/ice_icon_for_voting.png";
import avatar3 from "@assets/generated_images/neon_portrait_3.png";
import avatar2 from "@assets/generated_images/neon_portrait_2.png";

const CONTESTANTS = [
  { id: 1, name: "Vee", age: 22, img: avatar3, score: 9.8 },
  { id: 2, name: "Jax", age: 27, img: avatar2, score: 9.5 },
];

export default function BootyVote() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [vote, setVote] = useState<"fire" | "ice" | null>(null);

  const handleVote = (type: "fire" | "ice") => {
    setVote(type);
    setTimeout(() => {
        setVote(null);
        setCurrentIndex((prev) => (prev + 1) % CONTESTANTS.length);
    }, 800);
  };

  const currentProfile = CONTESTANTS[currentIndex];

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
        {/* BG */}
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(${voteBg})` }}
        />
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
            <Link href="/app">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
            </Link>
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-heading font-bold text-sm">TOP CHEEK: VEE (9.8)</span>
            </div>
            <div className="w-10" />
        </div>

        {/* Main Card Stack */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-md aspect-[3/4] md:aspect-[4/5]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentProfile.id}
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ 
                            scale: 1.1, 
                            opacity: 0, 
                            x: vote === 'fire' ? 100 : vote === 'ice' ? -100 : 0,
                            rotate: vote === 'fire' ? 10 : vote === 'ice' ? -10 : 0
                        }}
                        transition={{ duration: 0.4 }}
                        className="relative w-full h-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
                    >
                        <img 
                            src={currentProfile.img} 
                            alt={currentProfile.name} 
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                        
                        <div className="absolute bottom-0 left-0 right-0 p-8 space-y-2">
                             <div className="flex items-center justify-between">
                                <h2 className="text-4xl font-display font-bold">{currentProfile.name}</h2>
                                <div className="bg-black/50 backdrop-blur px-3 py-1 rounded-lg border border-white/10 text-xl font-bold font-mono">
                                    {currentProfile.score}
                                </div>
                             </div>
                             <p className="text-gray-300 font-light">Daily Contender</p>
                        </div>

                        {/* Vote Feedback Overlay */}
                        {vote === 'fire' && (
                            <div className="absolute inset-0 flex items-center justify-center bg-orange-500/20 backdrop-blur-[2px]">
                                <motion.img 
                                    src={fireIcon} 
                                    initial={{ scale: 0 }} 
                                    animate={{ scale: 1.5, rotate: [0, 10, -10, 0] }}
                                    className="w-32 h-32 drop-shadow-[0_0_20px_rgba(249,115,22,0.8)]"
                                />
                            </div>
                        )}
                        {vote === 'ice' && (
                            <div className="absolute inset-0 flex items-center justify-center bg-cyan-500/20 backdrop-blur-[2px]">
                                <motion.img 
                                    src={iceIcon} 
                                    initial={{ scale: 0 }} 
                                    animate={{ scale: 1.5 }}
                                    className="w-32 h-32 drop-shadow-[0_0_20px_rgba(6,182,212,0.8)]"
                                />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="mt-8 flex gap-8 items-center">
                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleVote('ice')}
                    className="w-20 h-20 rounded-full bg-black/50 border border-cyan-500/50 flex items-center justify-center hover:bg-cyan-900/20 transition-colors"
                >
                    <Snowflake className="w-8 h-8 text-cyan-400" />
                </motion.button>

                <div className="text-xs font-mono text-gray-500 uppercase tracking-widest text-center">
                    <p>BootyVote™</p>
                    <p>Daily Poll</p>
                </div>

                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleVote('fire')}
                    className="w-20 h-20 rounded-full bg-black/50 border border-orange-500/50 flex items-center justify-center hover:bg-orange-900/20 transition-colors"
                >
                    <Flame className="w-8 h-8 text-orange-500" />
                </motion.button>
            </div>
        </div>
    </div>
  );
}
