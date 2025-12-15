import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Check, Lock, Star, Zap, Shield, Radar, Wind, Flame, Tv, Heart, Waves, Clock, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { DarkStarVerificationPanel } from "@/components/darkstar-verification-panel";
import { TourGuide } from "@/components/tour-guide";
import poolBg from "@assets/generated_images/abstract_pool_party_water_splash_luxury.png";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useVerificationStatus } from "@/hooks/useVerificationStatus";

const tiers = [
  {
    name: "Just the Taint",
    price: "$10.99/mo",
    priceId: "price_1SeMVw9LxCAROUlEJi0tvZlr",
    description: "Dip your toes in.",
    features: [
      "Browse public profiles",
      "5 Matches per day",
      "Basic chat features",
      "Standard visibility",
    ],
    bg: "bg-card/50",
    border: "border-white/10",
    buttonVariant: "outline" as const,
  },
  {
    name: "Just the Tip",
    price: "$18.99/mo",
    priceId: "price_1SeMVv9LxCAROUlEAxGghe6f",
    description: "Go deeper.",
    features: [
      "Unlimited Matches",
      "See who likes you",
      "Priority placement",
      "No ads",
    ],
    bg: "bg-gradient-to-b from-purple-900/20 to-black",
    border: "border-primary/50",
    buttonVariant: "default" as const,
    popular: true,
  },
  {
    name: "DarkStar Verified",
    price: "Invite Only",
    priceId: "price_1SeMVx9LxCAROUlEx5wO0NqW",
    description: "Elites only. Verified status.",
    features: [
      "DarkStar Verified Badge",
      "Private events access",
      "Concierge matching",
      "Incognito mode",
      "Drift access",
    ],
    bg: "bg-black",
    border: "border-accent",
    buttonVariant: "ghost" as const,
    exclusive: true,
  },
];

export default function AppPreview() {
  const { isAuthenticated } = useAuth();
  const { status: verificationStatus, isLoading: verificationLoading, startVerification, isStarting, error: verificationError } = useVerificationStatus();
  const [showTour, setShowTour] = useState(false);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const isVerified = verificationStatus === "verified";

  useEffect(() => {
    const tourCompleted = localStorage.getItem("assapp_tour_completed");
    if (!tourCompleted) {
      const timer = setTimeout(() => setShowTour(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleTourComplete = () => {
    localStorage.setItem("assapp_tour_completed", "true");
    setShowTour(false);
  };

  const handleSubscribe = async (priceId: string, tierName: string) => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    setSubscribing(tierName);
    try {
      const response = await apiRequest("POST", "/api/stripe/checkout", { priceId });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Checkout error:", error);
    } finally {
      setSubscribing(null);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      {/* Background Texture */}
      <div 
        className="fixed inset-0 z-0 opacity-20 bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url(${poolBg})` }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-black via-transparent to-black pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <a href="/api/logout">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
            Logout
          </Button>
        </a>
        <div className="flex items-center gap-2">
           <span className="font-display font-bold text-xl tracking-tighter">ASSAPP</span>
        </div>
        <div className="flex items-center gap-4">
            <Link href="/pride">
                <Button variant="ghost" size="icon" className="hover:bg-pink-500/10" data-tour="pride" data-testid="link-pride">
                    <span className="text-xl">🏳️‍🌈</span>
                </Button>
            </Link>
            <Link href="/pool">
                <Button variant="ghost" size="icon" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10" data-tour="pool" data-testid="link-pool">
                    <Waves className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/theater">
                <Button variant="ghost" size="icon" className="text-pink-400 hover:text-pink-300 hover:bg-pink-500/10" data-tour="theater" data-testid="link-theater">
                    <Tv className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/vote">
                <Button variant="ghost" size="icon" className="text-orange-500 hover:text-orange-400 hover:bg-orange-500/10" data-tour="vote">
                    <Flame className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/drift">
                <Button variant="ghost" size="icon" className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10" data-tour="drift">
                    <Wind className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/radar">
                <Button variant="ghost" size="icon" className="text-accent hover:text-accent/80 hover:bg-accent/10" data-tour="radar">
                    <Radar className="w-6 h-6" />
                </Button>
            </Link>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px]">
               <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <span className="font-heading font-bold text-xs">YOU</span>
               </div>
            </div>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12 space-y-4"
        >
            <h1 className="text-4xl md:text-6xl font-display font-black uppercase italic tracking-tighter">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Tier Up. </span>
                <span className="text-primary block md:inline">Strip Down.</span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl font-heading max-w-2xl mx-auto">
                Unlock the full experience. Tax on that ass is just the beginning.
            </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8" data-tour="tiers">
            {tiers.map((tier, index) => (
                <motion.div
                    key={tier.name}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -10 }}
                >
                    <Card className={cn(
                        "relative h-full border backdrop-blur-sm overflow-hidden flex flex-col",
                        tier.border,
                        tier.bg
                    )}>
                        {tier.popular && (
                            <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg font-heading">
                                MOST POPULAR
                            </div>
                        )}
                        {tier.exclusive && (
                            <div className="absolute top-0 right-0 bg-accent text-black text-xs font-bold px-3 py-1 rounded-bl-lg font-heading flex items-center gap-1">
                                <Star className="w-3 h-3 fill-black" /> EXCLUSIVE
                            </div>
                        )}

                        <CardHeader className="pb-2">
                            <h3 className={cn("text-2xl font-display font-bold", tier.exclusive ? "text-accent" : "text-white")}>
                                {tier.name}
                            </h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-bold">{tier.price}</span>
                            </div>
                            <p className="text-sm text-gray-400 italic">{tier.description}</p>
                        </CardHeader>

                        <CardContent className="space-y-4 pt-6 flex-grow">
                            <ul className="space-y-3">
                                {tier.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm text-gray-300">
                                        <Check className={cn("w-5 h-5 shrink-0", tier.exclusive ? "text-accent" : "text-primary")} />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>

                        <CardFooter className="pt-6 flex flex-col gap-3">
                            {tier.exclusive && !isVerified && isAuthenticated ? (
                              <>
                                <Button 
                                    className="w-full font-heading font-bold tracking-wide h-12 bg-accent text-black hover:bg-accent/80"
                                    onClick={startVerification}
                                    disabled={isStarting || verificationLoading || verificationStatus === "pending"}
                                    data-testid="button-verify-id"
                                >
                                    {isStarting ? "Starting..." : verificationStatus === "pending" ? "VERIFICATION PENDING" : "VERIFY ID FIRST"}
                                </Button>
                                {verificationError && (
                                  <p className="text-xs text-red-400 text-center">{verificationError}</p>
                                )}
                                <p className="text-xs text-gray-500 text-center">
                                  {verificationStatus === "pending" ? "Your ID is being reviewed..." : "ID verification required for DarkStar access"}
                                </p>
                              </>
                            ) : (
                              <Button 
                                  className={cn(
                                      "w-full font-heading font-bold tracking-wide h-12",
                                      tier.exclusive 
                                          ? "bg-accent text-black hover:bg-accent/80" 
                                          : tier.popular 
                                              ? "bg-primary text-white hover:bg-primary/80 box-glow" 
                                              : "hover:bg-white/10 text-white"
                                  )}
                                  variant={tier.buttonVariant === 'ghost' ? 'default' : tier.buttonVariant}
                                  onClick={() => handleSubscribe(tier.priceId, tier.name)}
                                  disabled={subscribing === tier.name}
                                  data-testid={`button-subscribe-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                  {subscribing === tier.name ? "Processing..." : tier.exclusive ? "APPLY NOW" : "SELECT PLAN"}
                              </Button>
                            )}
                        </CardFooter>
                        
                        {/* Decorative glow for exclusive card */}
                        {tier.exclusive && (
                            <div className="absolute -inset-1 bg-accent/20 blur-xl -z-10 pointer-events-none" />
                        )}
                    </Card>
                </motion.div>
            ))}
        </div>

        {/* 24hr All Access Pass Promo */}
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 bg-gradient-to-r from-primary/20 via-purple-900/30 to-primary/20 border border-primary/40 rounded-2xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden"
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-primary/20 border border-primary/30">
                        <Clock className="w-8 h-8 text-primary" />
                    </div>
                    <div className="text-center md:text-left">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-primary" />
                            <span className="text-xs font-mono text-primary uppercase tracking-wider">Limited Time</span>
                        </div>
                        <h3 className="text-xl md:text-2xl font-display font-bold text-white">
                            24hr All Access Pass
                        </h3>
                        <p className="text-gray-400 text-sm">
                            Peek at <span className="text-primary font-semibold">Just the Tip</span> perks for a full day
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <span className="text-3xl font-bold text-white">$5.99</span>
                        <span className="text-gray-500 text-sm block">one-time</span>
                    </div>
                    <Button 
                        className="bg-primary hover:bg-primary/90 text-white font-heading font-bold h-12 px-6 box-glow"
                        onClick={() => handleSubscribe("price_24hr_pass", "24hr Pass")}
                        disabled={subscribing === "24hr Pass"}
                        data-testid="button-24hr-pass"
                    >
                        {subscribing === "24hr Pass" ? "Processing..." : "GET ACCESS"}
                    </Button>
                </div>
            </div>
        </motion.div>

        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-16 bg-card/40 border border-white/5 rounded-2xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-4 opacity-20">
                <Shield className="w-24 h-24 text-gray-500" />
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                <div className="shrink-0">
                    <DarkStarBadge className="w-32 h-32" />
                </div>
                <div className="space-y-4 text-center md:text-left">
                    <h3 className="text-2xl font-display font-bold text-white">
                        What is <span className="text-accent glitch-effect" data-text="DarkStar Verified™">DarkStar Verified™</span>?
                    </h3>
                    <p className="text-gray-400 max-w-2xl">
                        Our proprietary verification system uses AI-driven biometric analysis to ensure that every profile is 100% authentic. 
                        No catfishes. No bots. Just real people, ready to connect.
                    </p>
                    <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2">
                        <div className="flex items-center gap-2 text-xs font-mono text-primary border border-primary/30 px-3 py-1 rounded-full bg-primary/5">
                            <Zap className="w-3 h-3" />
                            AI BIOMETRICS
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono text-primary border border-primary/30 px-3 py-1 rounded-full bg-primary/5">
                            <Lock className="w-3 h-3" />
                            ENCRYPTED DATA
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono text-primary border border-primary/30 px-3 py-1 rounded-full bg-primary/5">
                            <Star className="w-3 h-3" />
                            ELITE STATUS
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>

      </main>

      {showTour && <TourGuide onComplete={handleTourComplete} />}
    </div>
  );
}
