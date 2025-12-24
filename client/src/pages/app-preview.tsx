import { motion } from "framer-motion";
import { Check, Lock, Star, Zap, Shield, Radar, Wind, Flame, Trophy, Users, Gamepad2, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { DarkStarBadge } from "@/components/darkstar-badge";
import { TrustBadge } from "@/components/trust-badge";
import { useAuth } from "@/hooks/useAuth";
import poolBg from "@assets/generated_images/abstract_pool_party_water_splash_luxury.png";
import { cn } from "@/lib/utils";

const tiers = [
  {
    name: "The Taint",
    price: "$10/mo",
    description: "VIP • Real ID Verified",
    features: ["Basic messaging + photos", "Verified humans only", "Starter access"],
    bg: "bg-gradient-to-b from-pink-900/20 to-black",
    border: "border-pink-500/50",
    buttonVariant: "default" as const,
    popular: true,
    exclusive: false,
    current: false,
  },
  {
    name: "Taint a Couple",
    price: "$20/mo",
    description: "Two profiles, one love.",
    features: ["Unlimited DMs", "Couples profile linking", "Priority matching"],
    bg: "bg-gradient-to-b from-cyan-900/20 to-black",
    border: "border-cyan-500/50",
    buttonVariant: "default" as const,
    popular: false,
    exclusive: false,
    current: false,
  },
  {
    name: "Pride",
    price: "$10/mo",
    description: "Free for 1 year — first 1000!",
    features: ["Pride Portal access", "Community features", "DarkStarVerified™ required"],
    bg: "bg-gradient-to-b from-green-900/20 to-black",
    border: "border-green-500/50",
    buttonVariant: "default" as const,
    popular: false,
    exclusive: false,
    current: false,
    isPride: true,
  },
  {
    name: "Pride Couples",
    price: "$20/mo",
    description: "All Pride + Couples benefits",
    features: ["Pride Portal for couples", "Unlimited DMs", "Linked verification"],
    bg: "bg-gradient-to-b from-yellow-900/20 to-black",
    border: "border-yellow-500/50",
    buttonVariant: "default" as const,
    popular: false,
    exclusive: false,
    current: false,
    isPride: true,
  },
  {
    name: "Just the Tip",
    price: "FREE",
    description: "DarkStarVerified™ • Invite Only",
    features: ["Unlimited video + live feeds", "VIP placement in all features", "AssRadar™ • BootyRoulette™ • MoodMatch™", "Exclusive Pool Party access"],
    bg: "bg-gradient-to-b from-purple-900/20 to-black",
    border: "border-purple-500/50",
    buttonVariant: "default" as const,
    popular: false,
    exclusive: true,
    current: false,
  },
];

export default function AppPreview() {
  const { user } = useAuth();
  const trustTier = (user?.trustTier as "basic" | "verified" | "gold") || "basic";
  const trustScore = user?.trustScore || 0;
  
  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      <div 
        className="fixed inset-0 z-0 opacity-20 bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url(${poolBg})` }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-black via-transparent to-black pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <a href="/api/logout">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-logout">
            Logout
          </Button>
        </a>
        <div className="flex items-center gap-2">
           <span className="font-display font-bold text-xl tracking-tighter">ASSAPP</span>
        </div>
        <div className="flex items-center gap-4">
            <Link href="/games">
                <Button variant="ghost" size="icon" className="text-green-400 hover:text-green-300 hover:bg-green-500/10" data-testid="button-games">
                    <Gamepad2 className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/pride">
                <Button variant="ghost" size="icon" className="text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10" data-testid="button-pride">
                    <Trophy className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/theater">
                <Button variant="ghost" size="icon" className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10" data-testid="button-theater">
                    <Users className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/vote">
                <Button variant="ghost" size="icon" className="text-orange-500 hover:text-orange-400 hover:bg-orange-500/10" data-testid="button-vote">
                    <Flame className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/drift">
                <Button variant="ghost" size="icon" className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10" data-testid="button-drift">
                    <Wind className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/radar">
                <Button variant="ghost" size="icon" className="text-accent hover:text-accent/80 hover:bg-accent/10" data-testid="button-radar">
                    <Radar className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/verification">
                <Button variant="ghost" size="icon" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10" data-testid="button-verification">
                    <ShieldCheck className="w-6 h-6" />
                </Button>
            </Link>
            <Link href="/verification">
              <TrustBadge 
                trustScore={trustScore} 
                trustTier={trustTier} 
                size="sm" 
                showScore={true}
              />
            </Link>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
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

                        <CardFooter className="pt-6">
                            <Link href={tier.exclusive ? "/elite-apply" : "/tiers"} className="w-full">
                              <Button 
                                  className={cn(
                                      "w-full font-heading font-bold tracking-wide h-12",
                                      tier.exclusive 
                                          ? "bg-accent text-black hover:bg-accent/80" 
                                          : tier.popular 
                                              ? "bg-primary text-white hover:bg-primary/80 box-glow" 
                                              : "hover:bg-white/10 text-white"
                                  )}
                                  variant={tier.buttonVariant}
                                  data-testid={`button-select-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                  {tier.exclusive ? "APPLY NOW" : "SELECT TIER"}
                              </Button>
                            </Link>
                        </CardFooter>
                        
                        {tier.exclusive && (
                            <div className="absolute -inset-1 bg-accent/20 blur-xl -z-10 pointer-events-none" />
                        )}
                    </Card>
                </motion.div>
            ))}
        </div>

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
    </div>
  );
}
