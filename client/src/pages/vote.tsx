import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Flame, Snowflake, Trophy, Loader2 } from "lucide-react";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import voteBg from "@assets/generated_images/stage_spotlight_background_for_voting_mode.png";
import fireIcon from "@assets/generated_images/flame_icon_for_voting.png";
import iceIcon from "@assets/generated_images/ice_icon_for_voting.png";

interface LeaderboardUser {
  id: string;
  username: string;
  age: number;
  photoUrl: string | null;
  score: number;
  verified: boolean;
}

export default function BootyVote() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [vote, setVote] = useState<"fire" | "ice" | null>(null);

  const { data: leaderboard = [], isLoading } = useQuery<LeaderboardUser[]>({
    queryKey: ["/api/votes/leaderboard"],
    queryFn: async () => {
      const res = await fetch("/api/votes/leaderboard?limit=20", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const voteMutation = useMutation({
    mutationFn: async ({ targetId, voteType }: { targetId: string; voteType: "fire" | "ice" }) => {
      return apiRequest("POST", "/api/votes", { 
        targetId,
        value: voteType === "fire" ? 1 : -1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/votes/leaderboard"] });
    },
  });

  const handleVote = (type: "fire" | "ice") => {
    if (!currentProfile) return;
    
    setVote(type);
    voteMutation.mutate({ targetId: currentProfile.id, voteType: type });
    
    setTimeout(() => {
      setVote(null);
      setCurrentIndex((prev) => (prev + 1) % Math.max(leaderboard.length, 1));
    }, 800);
  };

  const currentProfile = leaderboard[currentIndex];
  const topUser = leaderboard[0];

  const getInitials = (name: string) => name?.charAt(0)?.toUpperCase() || "?";

  if (isLoading) {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(${voteBg})` }}
        />
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
            <Link href="/app">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
            </Link>
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-heading font-bold text-sm">BOOTYVOTE™</span>
            </div>
            <div className="w-10" />
        </div>
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500/50" />
            <p className="text-xl mb-2">No contestants yet</p>
            <p className="text-sm">Be the first to get votes!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(${voteBg})` }}
        />
        
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
            <Link href="/app">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
            </Link>
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-heading font-bold text-sm">
                  TOP CHEEK: {topUser?.username?.toUpperCase() || "N/A"} ({topUser?.score?.toFixed(1) || 0})
                </span>
            </div>
            <div className="w-10" />
        </div>

        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-md aspect-[3/4] md:aspect-[4/5]">
                <AnimatePresence mode="wait">
                    {currentProfile && (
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
                          {currentProfile.photoUrl ? (
                            <img 
                                src={currentProfile.photoUrl} 
                                alt={currentProfile.username} 
                                className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
                              <span className="text-white font-bold text-8xl">{getInitials(currentProfile.username)}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                          
                          <div className="absolute bottom-0 left-0 right-0 p-8 space-y-2">
                               <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <h2 className="text-4xl font-display font-bold">{currentProfile.username}</h2>
                                    {currentProfile.verified && <DarkStarBadge className="w-6 h-6" />}
                                  </div>
                                  <div className="bg-black/50 backdrop-blur px-3 py-1 rounded-lg border border-white/10 text-xl font-bold font-mono">
                                      {currentProfile.score?.toFixed(1) || "0.0"}
                                  </div>
                               </div>
                               <p className="text-gray-300 font-light">Daily Contender</p>
                          </div>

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
                    )}
                </AnimatePresence>
            </div>

            <div className="mt-8 flex gap-8 items-center">
                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleVote('ice')}
                    className="w-20 h-20 rounded-full bg-black/50 border border-cyan-500/50 flex items-center justify-center hover:bg-cyan-900/20 transition-colors"
                    data-testid="button-vote-ice"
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
                    data-testid="button-vote-fire"
                >
                    <Flame className="w-8 h-8 text-orange-500" />
                </motion.button>
            </div>
        </div>
    </div>
  );
}
