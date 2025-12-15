import { useState, useEffect } from "react";
import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { X, ChevronLeft, Heart, Zap, Star } from "lucide-react";
import driftBg from "@assets/generated_images/abstract_speed_tunnel_for_drift_mode.png";
import avatar1 from "@assets/generated_images/neon_portrait_1.png";
import avatar2 from "@assets/generated_images/neon_portrait_2.png";
import avatar3 from "@assets/generated_images/neon_portrait_3.png";
import avatar4 from "@assets/generated_images/neon_portrait_4.png";

const DRIFT_PROFILES = [
  { id: 1, name: "Kiera", age: 24, img: avatar1, bio: "Catch me if you can.", tier: 3 },
  { id: 2, name: "Jaxon", age: 27, img: avatar2, bio: "Night drives & neon lights.", tier: 3 },
  { id: 3, name: "Vee", age: 22, img: avatar3, bio: "Chaos coordinator.", tier: 3 },
  { id: 4, name: "Marcus", age: 29, img: avatar4, bio: "Strictly business.", tier: 3 },
  { id: 5, name: "Kiera", age: 24, img: avatar1, bio: "Catch me if you can.", tier: 3 }, // Repeat for infinite scroll illusion
  { id: 6, name: "Jaxon", age: 27, img: avatar2, bio: "Night drives & neon lights.", tier: 3 },
];

export default function DarkStarDrift() {
  const [isLocked, setIsLocked] = useState(false); // Toggle to simulate locked state for non-Tier III

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <motion.div 
            className="w-full h-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
            <img 
                src={driftBg} 
                alt="Drift Tunnel" 
                className="w-full h-full object-cover opacity-60"
            />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
      </div>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center bg-gradient-to-b from-black to-transparent">
        <Link href="/app">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <ChevronLeft className="w-6 h-6" />
            </Button>
        </Link>
        <div className="flex flex-col items-center">
             <h1 className="font-display font-black text-2xl italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-white">
                DARKSTAR DRIFT™
             </h1>
             <p className="text-xs font-mono text-primary tracking-widest">TIER III EXCLUSIVE</p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        {isLocked ? (
             <div className="text-center space-y-6 max-w-md p-6 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl">
                <DarkStarBadge className="w-24 h-24 mx-auto" />
                <h2 className="text-3xl font-display font-bold">ACCESS DENIED</h2>
                <p className="text-gray-400">Drift™ is reserved for Tier III DarkStar Verified members only.</p>
                <Button className="w-full bg-accent text-black font-bold hover:bg-accent/80">
                    UPGRADE TO DARKSTAR
                </Button>
                <button onClick={() => setIsLocked(false)} className="text-xs text-gray-600 underline">
                    (Dev: Simulate Unlock)
                </button>
             </div>
        ) : (
            <div className="relative w-full h-full flex items-center overflow-hidden perspective-1000">
                {/* Horizontal Scrolling Stream */}
                <motion.div 
                    className="flex gap-8 px-[50vw]"
                    animate={{ x: [0, -1000] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                >
                    {DRIFT_PROFILES.map((profile, index) => (
                        <div 
                            key={`${profile.id}-${index}`} 
                            className="relative w-[300px] h-[500px] shrink-0 transform transition-all duration-300 hover:scale-105 hover:z-20 group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90 z-10 rounded-3xl" />
                            <img 
                                src={profile.img} 
                                alt={profile.name} 
                                className="w-full h-full object-cover rounded-3xl border border-white/10 group-hover:border-primary/50 transition-colors"
                            />
                            
                            {/* Card Content */}
                            <div className="absolute bottom-0 left-0 right-0 z-20 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-3xl font-display font-bold">{profile.name}</h3>
                                    <DarkStarBadge className="w-6 h-6" />
                                </div>
                                <p className="text-gray-300 font-light mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    {profile.bio}
                                </p>
                                <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                                    <Button size="icon" className="rounded-full bg-white/10 hover:bg-white/20 backdrop-blur">
                                        <X className="w-5 h-5" />
                                    </Button>
                                    <Button className="flex-1 rounded-full bg-primary hover:bg-primary/80 font-bold box-glow">
                                        CONNECT
                                    </Button>
                                </div>
                            </div>
                            
                            {/* Speed lines effect on card */}
                            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 w-full h-full pointer-events-none animate-shimmer" />
                        </div>
                    ))}
                </motion.div>
                
                {/* Overlay Vignette to hide edges */}
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10" />
                <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10" />
            </div>
        )}
      </div>

      {/* Controls / Legend */}
      <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center gap-6 text-xs font-mono text-gray-500 uppercase tracking-widest">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Live Stream
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent" />
            Verified Only
         </div>
      </div>
    </div>
  );
}
