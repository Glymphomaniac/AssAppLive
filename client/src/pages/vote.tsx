import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Flame, Snowflake, Trophy, User, Shield } from "lucide-react";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { useToast } from "@/hooks/use-toast";
import voteBg from "@assets/generated_images/stage_spotlight_background_for_voting_mode.png";
import fireIcon from "@assets/generated_images/flame_icon_for_voting.png";
import iceIcon from "@assets/generated_images/ice_icon_for_voting.png";

interface VoteUser {
  id: string;
  firstName: string | null;
  age: number | null;
  profileImageUrl: string | null;
  selfieImageUrl: string | null;
  photoVerified: boolean;
  trustScore: number;
}

interface LeaderboardUser {
  id: string;
  firstName: string | null;
  profileImageUrl: string | null;
  selfieImageUrl: string | null;
  score: number;
}

export default function BootyVote() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [voteAnimation, setVoteAnimation] = useState<"fire" | "ice" | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["/api/votes/next"],
    queryFn: async () => {
      const res = await fetch("/api/votes/next?limit=20", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json() as Promise<VoteUser[]>;
    },
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/votes/leaderboard"],
    queryFn: async () => {
      const res = await fetch("/api/votes/leaderboard?limit=3", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return res.json() as Promise<LeaderboardUser[]>;
    },
  });

  const voteMutation = useMutation({
    mutationFn: async ({ targetId, voteType }: { targetId: string; voteType: "fire" | "ice" }) => {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ targetId, voteType }),
      });
      if (!res.ok) throw new Error("Failed to vote");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/votes/leaderboard"] });
    },
  });

  const handleVote = (type: "fire" | "ice") => {
    if (!users[currentIndex]) return;
    
    setVoteAnimation(type);
    voteMutation.mutate({ targetId: users[currentIndex].id, voteType: type });
    
    setTimeout(() => {
      setVoteAnimation(null);
      setCurrentIndex((prev) => (prev + 1) % Math.max(users.length, 1));
    }, 800);
  };

  const currentProfile = users[currentIndex];
  const topUser = leaderboard[0];

  const getUserImage = (user: VoteUser | LeaderboardUser | null) => {
    if (!user) return null;
    return (user as any).profileImageUrl || (user as any).selfieImageUrl || null;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
        {/* BG */}
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(${voteBg})` }}
        />
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
            <Link href="/radar">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
            </Link>
            {topUser && (
              <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span className="font-heading font-bold text-sm" data-testid="text-top-user">
                    TOP: {topUser.firstName || "Anonymous"} ({topUser.score?.toFixed(1) || "0"})
                  </span>
              </div>
            )}
            <div className="w-10" />
        </div>

        {/* Main Card Stack */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4">
            {isLoading ? (
              <div className="text-center text-gray-400">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                Loading contestants...
              </div>
            ) : users.length === 0 ? (
              <div className="text-center space-y-4 p-8 bg-black/50 backdrop-blur rounded-3xl border border-white/10">
                <User className="w-16 h-16 mx-auto text-gray-500" />
                <h2 className="text-xl font-display font-bold">No More Votes</h2>
                <p className="text-gray-400">You've voted on everyone! Check back later for new profiles.</p>
                <Link href="/radar">
                  <Button className="bg-primary">Back to Radar</Button>
                </Link>
              </div>
            ) : currentProfile ? (
              <>
                <div className="relative w-full max-w-md aspect-[3/4] md:aspect-[4/5]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentProfile.id}
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ 
                                scale: 1.1, 
                                opacity: 0, 
                                x: voteAnimation === 'fire' ? 100 : voteAnimation === 'ice' ? -100 : 0,
                                rotate: voteAnimation === 'fire' ? 10 : voteAnimation === 'ice' ? -10 : 0
                            }}
                            transition={{ duration: 0.4 }}
                            className="relative w-full h-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
                            data-testid={`vote-card-${currentProfile.id}`}
                        >
                            {getUserImage(currentProfile) ? (
                              <img 
                                  src={getUserImage(currentProfile)!} 
                                  alt={currentProfile.firstName || "User"} 
                                  className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-primary/20 to-black">
                                <User className="w-24 h-24 text-primary/50" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                            
                            <div className="absolute bottom-0 left-0 right-0 p-8 pt-20 bg-gradient-to-t from-black via-black/80 to-transparent">
                                 <div className="flex items-end justify-between">
                                    <div className="space-y-1">
                                      <p className="text-primary text-xs font-mono font-bold tracking-[0.2em] uppercase opacity-70">Daily Contender</p>
                                      <div className="flex items-center gap-3">
                                        <h2 className="text-5xl font-display font-black italic tracking-tighter" data-testid="text-current-name">
                                          {currentProfile.firstName || "Anonymous"}
                                        </h2>
                                        {currentProfile.photoVerified && <DarkStarBadge className="w-7 h-7" />}
                                      </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                      <Badge variant="outline" className="bg-yellow-500/10 border-yellow-500/50 text-yellow-500 font-mono font-bold px-3 py-1">
                                        <Shield className="w-3.5 h-3.5 mr-1.5" />
                                        {currentProfile.trustScore}
                                      </Badge>
                                    </div>
                                 </div>
                            </div>

                            {/* Vote Feedback Overlay */}
                            {voteAnimation === 'fire' && (
                                <div className="absolute inset-0 flex items-center justify-center bg-orange-500/20 backdrop-blur-[2px]">
                                    <motion.img 
                                        src={fireIcon} 
                                        initial={{ scale: 0 }} 
                                        animate={{ scale: 1.5, rotate: [0, 10, -10, 0] }}
                                        className="w-32 h-32 drop-shadow-[0_0_20px_rgba(249,115,22,0.8)]"
                                    />
                                </div>
                            )}
                            {voteAnimation === 'ice' && (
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
                        disabled={voteMutation.isPending}
                        className="w-20 h-20 rounded-full bg-black/50 border border-cyan-500/50 flex items-center justify-center hover:bg-cyan-900/20 transition-colors disabled:opacity-50"
                        data-testid="button-ice"
                    >
                        <Snowflake className="w-8 h-8 text-cyan-400" />
                    </motion.button>

                    <div className="text-xs font-mono text-gray-500 uppercase tracking-widest text-center">
                        <p>BootyVote™</p>
                        <p>Daily Poll</p>
                        <p className="text-primary mt-1">{currentIndex + 1} / {users.length}</p>
                    </div>

                    <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleVote('fire')}
                        disabled={voteMutation.isPending}
                        className="w-20 h-20 rounded-full bg-black/50 border border-orange-500/50 flex items-center justify-center hover:bg-orange-900/20 transition-colors disabled:opacity-50"
                        data-testid="button-fire"
                    >
                        <Flame className="w-8 h-8 text-orange-500" />
                    </motion.button>
                </div>
              </>
            ) : null}
        </div>
    </div>
  );
}
