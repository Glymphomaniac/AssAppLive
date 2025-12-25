import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useRoute } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ArrowLeft, Loader2, Sparkles, Shield, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface TierInfo {
  id: string;
  kind: string;
  priceDisplay: string;
  badge: string;
  highlight: string;
  perks: string[];
  accentColor: string;
  accentGlow: string;
  tierNumber: number;
}

const tierData: Record<string, TierInfo> = {
  "taint": {
    id: "taint",
    kind: "The Taint",
    priceDisplay: "FREE",
    badge: "🍑",
    highlight: "VIP • Real ID Verified",
    perks: ["Basic messaging + photos", "Verified humans only", "Starter access"],
    accentColor: "#E75480",
    accentGlow: "rgba(231, 84, 128, 0.5)",
    tierNumber: 1,
  },
  "taint-couple": {
    id: "taint-couple",
    kind: "Taint a Couple",
    priceDisplay: "FREE",
    badge: "🍑🫶",
    highlight: "Two profiles, one love",
    perks: ["Unlimited DMs", "Couples profile linking", "Priority matching"],
    accentColor: "#7DF9FF",
    accentGlow: "rgba(125, 249, 255, 0.5)",
    tierNumber: 2,
  },
  "pride": {
    id: "pride",
    kind: "Pride",
    priceDisplay: "FREE",
    badge: "🌈",
    highlight: "Free for everyone!",
    perks: ["DarkStarVerified™ required", "Pride Portal access", "Community features"],
    accentColor: "#A7F432",
    accentGlow: "rgba(167, 244, 50, 0.5)",
    tierNumber: 3,
  },
  "pride-couples": {
    id: "pride-couples",
    kind: "Pride Couples",
    priceDisplay: "FREE",
    badge: "🌈🫶",
    highlight: "All Pride + Couples benefits",
    perks: ["Pride Portal for couples", "Unlimited DMs", "Linked verification"],
    accentColor: "#FFD300",
    accentGlow: "rgba(255, 211, 0, 0.5)",
    tierNumber: 4,
  },
};

export default function Subscribe() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/subscribe/:tierId");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [agreed, setAgreed] = useState(false);

  const tierId = params?.tierId || "";
  const tier = tierData[tierId];

  const subscribeMutation = useMutation({
    mutationFn: async (tierNumber: number) => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ tier: tierNumber }),
      });
      if (!response.ok) throw new Error("Failed to activate");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Membership Activated!",
        description: `Welcome to ${tier?.kind}! Enjoy your free membership.`,
      });
      navigate("/app");
    },
    onError: () => {
      toast({
        title: "Activation Failed",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!tier) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <p className="text-xl mb-4">Invalid tier selected</p>
        <Button onClick={() => navigate("/tiers")} data-testid="button-back-tiers">
          Choose a Tier
        </Button>
      </div>
    );
  }

  const handleSubscribe = () => {
    if (!agreed) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms to continue.",
        variant: "destructive",
      });
      return;
    }
    subscribeMutation.mutate(tier.tierNumber);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-lg border-b border-white/5 p-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate("/tiers")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-display font-bold">Activate Membership</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-medium">
              <Gift className="w-4 h-4" />
              FREE during beta testing!
            </div>
          </div>

          <div 
            className="rounded-2xl p-6 border-2"
            style={{
              borderColor: tier.accentColor,
              boxShadow: `0 0 30px ${tier.accentGlow}`,
              background: `linear-gradient(135deg, ${tier.accentColor}10 0%, black 100%)`
            }}
          >
            <div className="text-center mb-6">
              <span className="text-5xl mb-4 block">{tier.badge}</span>
              <h2 className="text-2xl font-display font-bold text-white">{tier.kind}</h2>
              <p 
                className="text-sm font-semibold mt-2"
                style={{ color: tier.accentColor }}
              >
                {tier.highlight}
              </p>
            </div>

            <div 
              className="text-center py-4 px-6 rounded-xl mb-6"
              style={{ backgroundColor: `${tier.accentColor}20` }}
            >
              <p 
                className="text-4xl font-bold"
                style={{ color: tier.accentColor }}
              >
                {tier.priceDisplay}
              </p>
              <p className="text-sm text-gray-400 mt-1">No credit card required</p>
            </div>

            <div className="space-y-3 mb-6">
              {tier.perks.map((perk, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Check 
                    className="w-5 h-5 flex-shrink-0"
                    style={{ color: tier.accentColor }}
                  />
                  <span className="text-white/90">{perk}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-white/20 bg-white/5 text-primary focus:ring-primary"
                data-testid="checkbox-terms"
              />
              <span className="text-sm text-gray-400">
                I agree to the Terms of Service and Privacy Policy. I'm 21+ and ready to join ASSAPP.
              </span>
            </label>

            <motion.button
              onClick={handleSubscribe}
              disabled={subscribeMutation.isPending}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "w-full py-4 rounded-xl font-bold text-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                agreed ? "text-black cursor-pointer" : "text-white/50 cursor-not-allowed bg-white/5"
              )}
              style={agreed ? {
                backgroundColor: tier.accentColor,
                boxShadow: `0 0 20px ${tier.accentGlow}, 0 0 40px ${tier.accentGlow}`
              } : undefined}
              data-testid="button-subscribe"
            >
              {subscribeMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Activating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Activate Free Membership
                </>
              )}
            </motion.button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
              <Shield className="w-4 h-4" />
              <span>Instant activation • No payment needed</span>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
