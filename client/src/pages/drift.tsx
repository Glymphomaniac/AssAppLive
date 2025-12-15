import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, Loader2 } from "lucide-react";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import driftBg from "@assets/generated_images/abstract_speed_tunnel_for_drift_mode.png";

interface DriftUser {
  id: string;
  username: string;
  age: number;
  photoUrl: string | null;
  bio: string | null;
  verified: boolean;
  tier: number;
}

export default function DarkStarDrift() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Check if user has tier 3+ access
  const hasAccess = !!(user && user.tier >= 3);

  const { data: driftUsers = [], isLoading } = useQuery<DriftUser[]>({
    queryKey: ["/api/users/verified"],
    queryFn: async () => {
      // Fetch verified users for drift
      const res = await fetch("/api/votes/leaderboard?limit=20", { credentials: "include" });
      if (!res.ok) return [];
      const users = await res.json();
      // Filter to only verified users
      return users.filter((u: DriftUser) => u.verified || u.tier >= 3);
    },
    enabled: hasAccess,
  });

  const matchMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      return apiRequest("POST", "/api/matches", { 
        user1Id: user?.id,
        user2Id: targetUserId,
        status: "pending"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
    },
  });

  const getInitials = (name: string) => name?.charAt(0)?.toUpperCase() || "?";

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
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

      <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center bg-gradient-to-b from-black to-transparent">
        <Link href="/app">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                <ChevronLeft className="w-6 h-6" />
            </Button>
        </Link>
        <div className="flex flex-col items-center">
             <h1 className="font-display font-black text-2xl italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-white">
                DARKSTAR DRIFT™
             </h1>
             <p className="text-xs font-mono text-primary tracking-widest">TIER III EXCLUSIVE</p>
        </div>
        <div className="w-10" />
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center">
        {!hasAccess ? (
             <div className="text-center space-y-6 max-w-md p-6 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl">
                <DarkStarBadge className="w-24 h-24 mx-auto" />
                <h2 className="text-3xl font-display font-bold">ACCESS DENIED</h2>
                <p className="text-gray-400">Drift™ is reserved for Tier III Just The Tip members and above.</p>
                <Link href="/subscription">
                  <Button className="w-full bg-accent text-black font-bold hover:bg-accent/80" data-testid="button-upgrade">
                      UPGRADE TO JUST THE TIP
                  </Button>
                </Link>
             </div>
        ) : isLoading ? (
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        ) : driftUsers.length === 0 ? (
          <div className="text-center text-gray-400">
            <DarkStarBadge className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-xl mb-2">No verified members streaming</p>
            <p className="text-sm">Check back later</p>
          </div>
        ) : (
            <div className="relative w-full h-full flex items-center overflow-hidden perspective-1000">
                <motion.div 
                    className="flex gap-8 px-[50vw]"
                    animate={{ x: [0, -1000] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                >
                    {[...driftUsers, ...driftUsers].map((profile, index) => (
                        <div 
                            key={`${profile.id}-${index}`} 
                            className="relative w-[300px] h-[500px] shrink-0 transform transition-all duration-300 hover:scale-105 hover:z-20 group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90 z-10 rounded-3xl" />
                            {profile.photoUrl ? (
                              <img 
                                  src={profile.photoUrl} 
                                  alt={profile.username} 
                                  className="w-full h-full object-cover rounded-3xl border border-white/10 group-hover:border-primary/50 transition-colors"
                              />
                            ) : (
                              <div className="w-full h-full rounded-3xl border border-white/10 group-hover:border-primary/50 transition-colors bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                                <span className="text-white font-bold text-6xl">{getInitials(profile.username)}</span>
                              </div>
                            )}
                            
                            <div className="absolute bottom-0 left-0 right-0 z-20 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-3xl font-display font-bold">{profile.username}</h3>
                                    {profile.verified && <DarkStarBadge className="w-6 h-6" />}
                                </div>
                                <p className="text-gray-300 font-light mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    {profile.bio || "No bio"}
                                </p>
                                <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                                    <Button size="icon" className="rounded-full bg-white/10 hover:bg-white/20 backdrop-blur">
                                        <X className="w-5 h-5" />
                                    </Button>
                                    <Button 
                                      className="flex-1 rounded-full bg-primary hover:bg-primary/80 font-bold box-glow"
                                      onClick={() => matchMutation.mutate(profile.id)}
                                      disabled={matchMutation.isPending}
                                      data-testid={`button-connect-${profile.id}`}
                                    >
                                        CONNECT
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 w-full h-full pointer-events-none animate-shimmer" />
                        </div>
                    ))}
                </motion.div>
                
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10" />
                <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10" />
            </div>
        )}
      </div>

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
