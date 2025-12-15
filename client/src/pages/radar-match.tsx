import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Navigation, X, Heart, MessageCircle, Zap, Shield, Radar, Lock } from "lucide-react";
import { Link } from "wouter";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { useAuth } from "@/hooks/useAuth";

// Import Assets
import mapBg from "@assets/generated_images/dark_mode_futuristic_city_map_ui_background.png";
import avatar1 from "@assets/generated_images/neon_portrait_1.png";
import avatar2 from "@assets/generated_images/neon_portrait_2.png";
import avatar3 from "@assets/generated_images/neon_portrait_3.png";
import avatar4 from "@assets/generated_images/neon_portrait_4.png";

// Mock Data with varied distances across the full range
const MOCK_USERS = [
  { id: 1, name: "Kiera", age: 24, dist: 0.8, img: avatar1, verified: true, status: "Online", bio: "Night owl. Techno lover. Just the tip." },
  { id: 2, name: "Jaxon", age: 27, dist: 2.1, img: avatar2, verified: false, status: "Away", bio: "Gym rat. Looking for a spotter." },
  { id: 3, name: "Vee", age: 22, dist: 3.5, img: avatar3, verified: true, status: "Online", bio: "Artist. Chaos energy. Don't be boring." },
  { id: 4, name: "Marcus", age: 29, dist: 4.8, img: avatar4, verified: true, status: "Active 5m ago", bio: "Here for a good time, not a long time." },
  { id: 5, name: "Lexi", age: 25, dist: 1.2, img: avatar1, verified: false, status: "Online", bio: "Swipe right if you have a boat." },
  { id: 6, name: "Ty", age: 26, dist: 4.2, img: avatar2, verified: true, status: "Online", bio: "DarkStar Elite member." },
  { id: 7, name: "Jade", age: 28, dist: 15, img: avatar3, verified: true, status: "Online", bio: "Road tripper. Meet me halfway." },
  { id: 8, name: "Kai", age: 31, dist: 35, img: avatar4, verified: false, status: "Active 1h ago", bio: "Worth the drive." },
  { id: 9, name: "Nina", age: 23, dist: 52, img: avatar1, verified: true, status: "Online", bio: "Long distance vibes." },
  { id: 10, name: "Dex", age: 30, dist: 78, img: avatar2, verified: true, status: "Away", bio: "Catch me if you can." },
  { id: 11, name: "Sky", age: 26, dist: 95, img: avatar3, verified: false, status: "Online", bio: "Edge of the map explorer." },
];

export default function RadarMatch() {
  const { user, isLoading, isAuthenticated } = useAuth();
  
  // Tier restrictions only apply to authenticated tier 1 users (Just the Taint members)
  // Unauthenticated visitors and higher tier users get full access
  const isTier1Member = isAuthenticated && user?.tier === 1;
  
  // Tier 1 (Just the Taint) is limited to 1-5 mile radius
  const maxRadius = isTier1Member ? 5 : 100;
  const isTierRestricted = !isLoading && isTier1Member;
  
  const [radius, setRadius] = useState([5]);
  const [selectedUser, setSelectedUser] = useState<typeof MOCK_USERS[0] | null>(null);
  
  // Clamp radius if user tier changes and current radius exceeds max
  useEffect(() => {
    if (radius[0] > maxRadius) {
      setRadius([maxRadius]);
    }
  }, [maxRadius, radius]);

  // Filter users based on radius
  const visibleUsers = useMemo(() => {
    return MOCK_USERS.filter((u) => u.dist <= radius[0]);
  }, [radius]);

  // Generate deterministic "random" positions based on ID
  const getPosition = (id: number) => {
    const angle = (id * 137.5) * (Math.PI / 180); // Golden angle for distribution
    const r = (id / MOCK_USERS.length) * 40; // Spread out from center
    // Add some noise based on ID
    const x = 50 + (r * Math.cos(angle)) + (id % 2 === 0 ? 5 : -5);
    const y = 50 + (r * Math.sin(angle)) + (id % 3 === 0 ? 5 : -5);
    return { left: `${x}%`, top: `${y}%` };
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
      
      {/* MAP LAYER */}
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
            {/* Dark overlay gradient */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]" />
        </motion.div>
      </div>

      {/* RADAR SCANNER EFFECT */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-[80vw] h-[80vw] md:w-[600px] md:h-[600px] rounded-full border border-primary/20 opacity-50">
            {/* Concentric circles */}
            <div className="absolute inset-0 m-auto w-[75%] h-[75%] rounded-full border border-primary/10" />
            <div className="absolute inset-0 m-auto w-[50%] h-[50%] rounded-full border border-primary/10" />
            <div className="absolute inset-0 m-auto w-[25%] h-[25%] rounded-full border border-primary/10" />
            
            {/* Scanning Line */}
            <motion.div 
                className="absolute top-1/2 left-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent to-primary/50 origin-left"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                style={{ marginTop: "-2px" }}
            >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full blur-md" />
            </motion.div>
            
            {/* Radar Sweep Gradient */}
            <motion.div 
                className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(168,85,247,0.2)_360deg)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
        </div>
      </div>

      {/* HEADER UI */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 pt-12 md:p-6 bg-gradient-to-b from-black/90 to-transparent pointer-events-none">
         <div className="flex justify-between items-start pointer-events-auto">
             <Link href="/app">
                <Button variant="outline" size="icon" className="rounded-full bg-black/50 backdrop-blur border-white/10 hover:bg-white/10">
                    <X className="w-5 h-5" />
                </Button>
             </Link>
             
             <div className="flex flex-col items-center gap-1">
                 <div className="flex items-center gap-2 text-accent font-display font-bold text-lg tracking-widest">
                    <Radar className="w-5 h-5 animate-pulse" />
                    ASS-RADAR
                 </div>
                 <div className="text-xs text-gray-400 font-mono">
                    {visibleUsers.length} MEMBERS NEARBY
                 </div>
             </div>

             <Button variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary/10">
                <Navigation className="w-5 h-5" />
             </Button>
         </div>
      </div>

      {/* RADIUS SLIDER */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-8 z-20">
         <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
            {isTierRestricted && (
              <div className="flex items-center gap-2 text-xs text-amber-400 mb-3 bg-amber-500/10 px-3 py-2 rounded-lg">
                <Lock className="w-3 h-3" />
                <span>Just the Taint: Limited to 5 mile radius</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-gray-400 font-mono mb-3">
                <span>1 MI</span>
                <span className="text-primary font-bold">{radius[0]} {radius[0] === 1 ? 'MILE' : 'MILES'}</span>
                <span>{maxRadius} MI</span>
            </div>
            <Slider 
                defaultValue={[5]} 
                max={maxRadius} 
                min={1} 
                step={1} 
                value={radius}
                onValueChange={setRadius}
                className="cursor-pointer"
                data-testid="slider-radar-distance"
            />
            {!isTierRestricted && (
              <div className="flex justify-center mt-2">
                <span className="text-xs text-gray-500 font-mono">50 MI CENTER</span>
              </div>
            )}
            {isTierRestricted && (
              <Link href="/app" className="flex justify-center mt-2">
                <span className="text-xs text-primary hover:underline cursor-pointer">Upgrade for 100 mile range</span>
              </Link>
            )}
         </div>
      </div>

      {/* USERS BUBBLES */}
      <div className="absolute inset-0 z-10 overflow-hidden">
        <AnimatePresence>
            {visibleUsers.map((user) => {
                const pos = getPosition(user.id);
                return (
                    <motion.div
                        key={user.id}
                        className="absolute w-12 h-12 md:w-16 md:h-16 rounded-full cursor-pointer group"
                        style={{ left: pos.left, top: pos.top }}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.2, zIndex: 50 }}
                        onClick={() => setSelectedUser(user)}
                    >
                        {/* Ripple Effect */}
                        <div className="absolute inset-0 rounded-full border border-primary/50 animate-ping opacity-20" />
                        
                        {/* Avatar */}
                        <div className={`relative w-full h-full rounded-full border-2 overflow-hidden bg-black ${user.verified ? 'border-accent shadow-[0_0_10px_rgba(236,72,153,0.5)]' : 'border-white/20'}`}>
                            <img src={user.img} alt={user.name} className="w-full h-full object-cover" />
                        </div>

                        {/* Status Dot */}
                        <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full border-2 border-black" />
                        
                        {/* Name Label (Hover) */}
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur px-2 py-1 rounded text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            {user.name}
                        </div>
                    </motion.div>
                );
            })}
        </AnimatePresence>
      </div>

      {/* SELECTED USER DRAWER/OVERLAY */}
      <AnimatePresence>
        {selectedUser && (
            <>
                {/* Backdrop */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedUser(null)}
                    className="absolute inset-0 bg-black/60 z-30 backdrop-blur-sm"
                />
                
                {/* Card */}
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
                                <img src={selectedUser.img} alt={selectedUser.name} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur"
                                    onClick={() => setSelectedUser(null)}
                                >
                                    <X className="w-5 h-5" />
                                </Button>

                                <div className="absolute bottom-4 left-4">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-3xl font-display font-bold text-white">{selectedUser.name}, {selectedUser.age}</h2>
                                        {selectedUser.verified && (
                                            <DarkStarBadge className="w-6 h-6" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-300">
                                        <MapPin className="w-3 h-3 text-primary" />
                                        <span>{selectedUser.dist} miles away</span>
                                    </div>
                                </div>
                            </div>
                            
                            <CardContent className="p-6 space-y-6">
                                <div className="flex items-center gap-4">
                                    <Badge variant="outline" className="border-primary/50 text-primary bg-primary/5">
                                        {selectedUser.status}
                                    </Badge>
                                    {selectedUser.verified && (
                                        <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 flex items-center gap-1">
                                            <Shield className="w-3 h-3" /> VERIFIED
                                        </Badge>
                                    )}
                                </div>
                                
                                <p className="text-gray-300 leading-relaxed font-light">
                                    "{selectedUser.bio}"
                                </p>
                                
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <Button className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/5 h-12 rounded-xl text-lg">
                                        <X className="w-5 h-5 mr-2" /> PASS
                                    </Button>
                                    <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl text-lg box-glow">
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
