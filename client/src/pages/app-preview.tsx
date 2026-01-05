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
    price: "FREE",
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
    price: "FREE",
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
    price: "FREE",
    description: "Free for everyone!",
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
    price: "FREE",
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
            className="text-center space-y-6"
        >
            <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <span className="text-primary text-xs font-mono font-bold tracking-[0.2em] uppercase">System Online • Beta 1.0.4</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-display font-black uppercase italic tracking-tighter leading-none">
                Welcome <span className="text-primary drop-shadow-[0_0_20px_rgba(var(--primary),0.4)]">Back</span>
            </h1>
            <p className="text-gray-400 text-lg md:text-2xl font-heading max-w-2xl mx-auto font-light leading-relaxed">
                The city is alive. <span className="text-white font-medium">Explore the network</span> or upgrade your access in <Link href="/tiers" className="text-primary hover:text-primary/80 transition-colors border-b border-primary/30">Tier Selection</Link>.
            </p>
        </motion.div>
      </main>
    </div>
  );
}
