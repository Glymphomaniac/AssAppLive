import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Navigation, X, MessageCircle, Shield, Radar, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

import mapBg from "@assets/generated_images/dark_mode_futuristic_city_map_ui_background.png";

interface NearbyUser {
  id: string;
  username: string;
  age: number;
  bio: string | null;
  photoUrl: string | null;
  verified: boolean;
  tier: number;
  status: string;
  distance: number;
}

export default function RadarMatch() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [radius, setRadius] = useState([50]);
  const [selectedUser, setSelectedUser] = useState<NearbyUser | null>(null);

  const { data: nearbyUsers = [], isLoading } = useQuery<NearbyUser[]>({
    queryKey: ["/api/users/nearby", radius[0]],
    queryFn: async () => {
      const res = await fetch(`/api/users/nearby?radius=${radius[0]}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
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

  const getPosition = (index: number, total: number) => {
    const angle = (index * 137.5 + 45) * (Math.PI / 180);
    const r = 15 + (index / Math.max(total, 1)) * 30;
    const x = 50 + (r * Math.cos(angle));
    const y = 50 + (r * Math.sin(angle));
    return { left: `${Math.max(10, Math.min(90, x))}%`, top: `${Math.max(15, Math.min(85, y))}%` };
  };

  const getInitials = (name: string) => {
    return name?.charAt(0)?.toUpperCase() || "?";
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
      
      <div className="absolute inset-0 z-0">
        <motion.div 
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="w-full h-full"
        >
            <img 
                src={mapBg} 
                alt="Map" 
                className="w-full h-full object-cover opacity-60 grayscale-[50%] contrast-125"
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]" />
        </motion.div>
      </div>

      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-[80vw] h-[80vw] md:w-[600px] md:h-[600px] rounded-full border border-primary/20 opacity-50">
            <div className="absolute inset-0 m-auto w-[75%] h-[75%] rounded-full border border-primary/10" />
            <div className="absolute inset-0 m-auto w-[50%] h-[50%] rounded-full border border-primary/10" />
            <div className="absolute inset-0 m-auto w-[25%] h-[25%] rounded-full border border-primary/10" />
            
            <motion.div 
                className="absolute top-1/2 left-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent to-primary/50 origin-left"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                style={{ marginTop: "-2px" }}
            >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full blur-md" />
            </motion.div>
            
            <motion.div 
                className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(168,85,247,0.2)_360deg)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
        </div>
      </div>

      <div className="absolute top-0 left-0 right-0 z-20 p-4 pt-12 md:p-6 bg-gradient-to-b from-black/90 to-transparent pointer-events-none">
         <div className="flex justify-between items-start pointer-events-auto">
             <Link href="/app">
                <Button variant="outline" size="icon" className="rounded-full bg-black/50 backdrop-blur border-white/10 hover:bg-white/10" data-testid="button-back">
                    <X className="w-5 h-5" />
                </Button>
             </Link>
             
             <div className="flex flex-col items-center gap-1">
                 <div className="flex items-center gap-2 text-accent font-display font-bold text-lg tracking-widest">
                    <Radar className="w-5 h-5 animate-pulse" />
                    ASS-RADAR
                 </div>
                 <div className="text-xs text-gray-400 font-mono">
                    {isLoading ? "SCANNING..." : `${nearbyUsers.length} MEMBERS NEARBY`}
                 </div>
             </div>

             <Button variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary/10">
                <Navigation className="w-5 h-5" />
             </Button>
         </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-8 z-20">
         <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
            <div className="flex justify-between text-xs text-gray-400 font-mono mb-3">
                <span>1 MI</span>
                <span className="text-accent font-bold">{radius[0]}</span>
                <span>100 MI</span>
            </div>
            <div className="text-center text-primary font-bold text-lg mb-2">{radius[0]} MILES</div>
            <Slider 
                defaultValue={[50]} 
                max={100} 
                min={1} 
                step={1} 
                value={radius}
                onValueChange={setRadius}
                className="cursor-pointer"
                data-testid="slider-radius"
            />
         </div>
      </div>

      <div className="absolute inset-0 z-10 overflow-hidden">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : nearbyUsers.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <p className="text-lg">No members nearby</p>
              <p className="text-sm">Try expanding your radius</p>
            </div>
          </div>
        ) : (
          <AnimatePresence>
              {nearbyUsers.map((nearbyUser, index) => {
                  const pos = getPosition(index, nearbyUsers.length);
                  return (
                      <motion.div
                          key={nearbyUser.id}
                          className="absolute w-12 h-12 md:w-16 md:h-16 rounded-full cursor-pointer group"
                          style={{ left: pos.left, top: pos.top }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          whileHover={{ scale: 1.2, zIndex: 50 }}
                          onClick={() => setSelectedUser(nearbyUser)}
                          data-testid={`user-bubble-${nearbyUser.id}`}
                      >
                          <div className="absolute inset-0 rounded-full border border-primary/50 animate-ping opacity-20" />
                          
                          <div className={`relative w-full h-full rounded-full border-2 overflow-hidden bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center ${nearbyUser.verified ? 'border-accent shadow-[0_0_10px_rgba(236,72,153,0.5)]' : 'border-white/20'}`}>
                              {nearbyUser.photoUrl ? (
                                <img src={nearbyUser.photoUrl} alt={nearbyUser.username} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-white font-bold text-lg">{getInitials(nearbyUser.username)}</span>
                              )}
                          </div>

                          <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full border-2 border-black" />
                          
                          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur px-2 py-1 rounded text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              {nearbyUser.username}
                          </div>
                      </motion.div>
                  );
              })}
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {selectedUser && (
            <>
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedUser(null)}
                    className="absolute inset-0 bg-black/60 z-30 backdrop-blur-sm"
                />
                
                <motion.div 
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="absolute bottom-0 left-0 right-0 z-40 p-4 md:p-6"
                >
                    <div className="max-w-md mx-auto">
                        <Card className="bg-black/80 backdrop-blur-xl border-white/10 overflow-hidden shadow-2xl rounded-3xl">
                            <div className="relative h-48 md:h-64">
                                {selectedUser.photoUrl ? (
                                  <img src={selectedUser.photoUrl} alt={selectedUser.username} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                                    <span className="text-white font-bold text-6xl">{getInitials(selectedUser.username)}</span>
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur"
                                    onClick={() => setSelectedUser(null)}
                                    data-testid="button-close-profile"
                                >
                                    <X className="w-5 h-5" />
                                </Button>

                                <div className="absolute bottom-4 left-4">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-3xl font-display font-bold text-white">{selectedUser.username}, {selectedUser.age}</h2>
                                        {selectedUser.verified && (
                                            <DarkStarBadge className="w-6 h-6" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-300">
                                        <MapPin className="w-3 h-3 text-primary" />
                                        <span>{selectedUser.distance?.toFixed(1) || "?"} miles away</span>
                                    </div>
                                </div>
                            </div>
                            
                            <CardContent className="p-6 space-y-6">
                                <div className="flex items-center gap-4">
                                    <Badge variant="outline" className="border-primary/50 text-primary bg-primary/5">
                                        {selectedUser.status || "Online"}
                                    </Badge>
                                    {selectedUser.verified && (
                                        <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 flex items-center gap-1">
                                            <Shield className="w-3 h-3" /> VERIFIED
                                        </Badge>
                                    )}
                                </div>
                                
                                <p className="text-gray-300 leading-relaxed font-light">
                                    "{selectedUser.bio || "No bio yet"}"
                                </p>
                                
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <Button 
                                      className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/5 h-12 rounded-xl text-lg"
                                      onClick={() => setSelectedUser(null)}
                                      data-testid="button-pass"
                                    >
                                        <X className="w-5 h-5 mr-2" /> PASS
                                    </Button>
                                    <Button 
                                      className="w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl text-lg box-glow"
                                      onClick={() => {
                                        matchMutation.mutate(selectedUser.id);
                                        setSelectedUser(null);
                                      }}
                                      disabled={matchMutation.isPending}
                                      data-testid="button-chat"
                                    >
                                        <MessageCircle className="w-5 h-5 mr-2" /> CHAT
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </motion.div>
            </>
        )}
      </AnimatePresence>

    </div>
  );
}
