import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { X, ChevronLeft, Heart, Shield, User, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import driftBg from "@assets/generated_images/abstract_speed_tunnel_for_drift_mode.png";

interface DriftUser {
  id: string;
  firstName: string | null;
  age: number | null;
  bio: string | null;
  profileImageUrl: string | null;
  selfieImageUrl: string | null;
  photoVerified: boolean;
  trustScore: number;
  trustTier: string;
  tier: number;
}

export default function DarkStarDrift() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await fetch("/api/users", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json() as Promise<DriftUser[]>;
    },
  });

  const matchMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId1: user?.id, userId2: targetUserId, status: "pending" }),
      });
      if (!res.ok) throw new Error("Failed to send match request");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Connection request sent!" });
    },
  });

  const getUserImage = (user: DriftUser) => {
    return user.profileImageUrl || user.selfieImageUrl || null;
  };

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
        <Link href="/radar">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                <ChevronLeft className="w-6 h-6" />
            </Button>
        </Link>
        <div className="flex flex-col items-center">
             <h1 className="font-display font-black text-2xl italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-white">
                DARKSTAR DRIFT™
             </h1>
             <p className="text-xs font-mono text-primary tracking-widest" data-testid="text-user-count">
               {isLoading ? "LOADING..." : `${users.length} PROFILES`}
             </p>
        </div>
        <div className="w-10" />
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        {isLoading ? (
          <div className="text-center text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            Loading profiles...
          </div>
        ) : users.length === 0 ? (
          <div className="text-center space-y-6 max-w-md p-6 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl">
            <User className="w-16 h-16 mx-auto text-gray-500" />
            <h2 className="text-2xl font-display font-bold">No Profiles Yet</h2>
            <p className="text-gray-400">Be the first to complete your profile and show up here!</p>
            <Link href="/profile">
              <Button className="bg-primary hover:bg-primary/80">
                Complete Your Profile
              </Button>
            </Link>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center overflow-hidden perspective-1000">
            {/* Horizontal Scrolling Stream */}
            <motion.div 
                className="flex gap-8 px-[50vw]"
                animate={{ x: [0, -300 * users.length] }}
                transition={{ duration: users.length * 5, repeat: Infinity, ease: "linear" }}
            >
                {[...users, ...users].map((profile, index) => (
                    <div 
                        key={`${profile.id}-${index}`} 
                        className="relative w-[300px] h-[500px] shrink-0 transform transition-all duration-300 hover:scale-105 hover:z-20 group"
                        data-testid={`profile-card-${profile.id}`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90 z-10 rounded-3xl" />
                        {getUserImage(profile) ? (
                          <img 
                              src={getUserImage(profile)!} 
                              alt={profile.firstName || "User"} 
                              className="w-full h-full object-cover rounded-3xl border border-white/10 group-hover:border-primary/50 transition-colors"
                          />
                        ) : (
                          <div className="w-full h-full rounded-3xl border border-white/10 group-hover:border-primary/50 transition-colors bg-gradient-to-b from-primary/20 to-black flex items-center justify-center">
                            <User className="w-20 h-20 text-primary/50" />
                          </div>
                        )}
                        
                        {/* Card Content */}
                        <div className="absolute bottom-0 left-0 right-0 z-20 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-3xl font-display font-bold" data-testid={`text-name-${profile.id}`}>
                                  {profile.firstName || "Anonymous"}
                                </h3>
                                {profile.photoVerified && <DarkStarBadge className="w-6 h-6" />}
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="border-yellow-500/50 text-yellow-500 text-xs">
                                {profile.trustTier?.toUpperCase() || "BASIC"}
                              </Badge>
                              <span className="text-sm text-gray-400">
                                <Shield className="w-3 h-3 inline mr-1" />
                                {profile.trustScore}
                              </span>
                            </div>
                            <p className="text-gray-300 font-light mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                {profile.bio || "No bio yet"}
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
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    CONNECT
                                </Button>
                            </div>
                        </div>
                        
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
