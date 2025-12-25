import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Heart, Rainbow, Gem, Users, Sparkles, Gift } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface Tier {
  id: string;
  kind: string;
  priceDisplay: string;
  badge: string;
  highlight: string;
  perks: string[];
  accentColor: string;
  accentGlow: string;
  isPride: boolean;
  order: number;
}

const tiers: Tier[] = [
  {
    id: "taint",
    kind: "The Taint",
    priceDisplay: "FREE",
    badge: "🍑",
    highlight: "VIP • Real ID Verified",
    perks: [
      "Basic messaging + photos",
      "Verified humans only",
      "Starter access"
    ],
    accentColor: "#E75480",
    accentGlow: "rgba(231, 84, 128, 0.5)",
    isPride: false,
    order: 1
  },
  {
    id: "taint-couple",
    kind: "Taint a Couple",
    priceDisplay: "FREE",
    badge: "🍑🫶",
    highlight: "Two profiles, one love",
    perks: [
      "Unlimited DMs",
      "Couples profile linking",
      "Priority matching"
    ],
    accentColor: "#7DF9FF",
    accentGlow: "rgba(125, 249, 255, 0.5)",
    isPride: false,
    order: 2
  },
  {
    id: "pride",
    kind: "Pride",
    priceDisplay: "FREE",
    badge: "🌈",
    highlight: "Free for everyone!",
    perks: [
      "DarkStarVerified™ required",
      "Pride Portal access",
      "Community features"
    ],
    accentColor: "#A7F432",
    accentGlow: "rgba(167, 244, 50, 0.5)",
    isPride: true,
    order: 3
  },
  {
    id: "pride-couples",
    kind: "Pride Couples",
    priceDisplay: "FREE",
    badge: "🌈🫶",
    highlight: "All Pride + Couples benefits",
    perks: [
      "Pride Portal for couples",
      "Unlimited DMs",
      "Linked verification"
    ],
    accentColor: "#FFD300",
    accentGlow: "rgba(255, 211, 0, 0.5)",
    isPride: true,
    order: 4
  },
  {
    id: "just-the-tip",
    kind: "Just the Tip",
    priceDisplay: "FREE",
    badge: "💎",
    highlight: "DarkStarVerified™ • Invite Only",
    perks: [
      "Unlimited video + live feeds",
      "VIP placement in all features",
      "AssRadar™ • BootyRoulette™ • MoodMatch™"
    ],
    accentColor: "#9B30FF",
    accentGlow: "rgba(155, 48, 255, 0.5)",
    isPride: false,
    order: 5
  }
];

function TierCard({ 
  tier, 
  isSelected, 
  onClick 
}: { 
  tier: Tier; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  return (
    <motion.div
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative rounded-2xl p-4 cursor-pointer transition-all duration-300",
        "bg-[#111014] border",
        isSelected 
          ? "border-2" 
          : "border-white/5 hover:border-white/10"
      )}
      style={{
        borderColor: isSelected ? tier.accentColor : undefined,
        boxShadow: isSelected 
          ? `0 0 20px ${tier.accentGlow}, 0 0 40px ${tier.accentGlow}` 
          : "none"
      }}
      data-testid={`tier-card-${tier.id}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{tier.badge}</span>
            <span className="text-lg font-bold text-white">{tier.kind}</span>
          </div>
          <span 
            className="text-base font-bold"
            style={{ color: tier.accentColor }}
          >
            {tier.priceDisplay}
          </span>
        </div>

        <div 
          className={cn(
            "inline-flex self-start px-3 py-1.5 rounded-full text-xs font-bold",
            tier.isPride ? "text-black" : "text-white"
          )}
          style={{ 
            backgroundColor: tier.accentColor,
            boxShadow: `0 0 12px ${tier.accentGlow}`
          }}
        >
          {tier.highlight}
        </div>

        <div className="flex flex-col gap-2 mt-1">
          {tier.perks.map((perk, i) => (
            <div key={i} className="flex items-center gap-2">
              <div 
                className="w-1.5 h-1.5 rounded-full"
                style={{ 
                  backgroundColor: tier.accentColor,
                  boxShadow: `0 0 8px ${tier.accentGlow}`
                }}
              />
              <span className="text-sm text-white/90">{perk}</span>
            </div>
          ))}
        </div>

        {isSelected && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mt-2"
          >
            <Check 
              className="w-4 h-4" 
              style={{ color: tier.accentColor }}
            />
            <span className="text-sm font-semibold text-white/85">Selected</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function NeonButton({ 
  title, 
  enabled, 
  accentColor, 
  accentGlow,
  onClick 
}: { 
  title: string; 
  enabled: boolean; 
  accentColor: string;
  accentGlow: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={!enabled}
      whileTap={enabled ? { scale: 0.98 } : undefined}
      className={cn(
        "w-full py-4 rounded-xl font-bold text-base uppercase tracking-wider transition-all",
        enabled ? "text-black cursor-pointer" : "text-white/50 cursor-not-allowed bg-white/5"
      )}
      style={enabled ? {
        backgroundColor: accentColor,
        boxShadow: `0 0 20px ${accentGlow}, 0 0 40px ${accentGlow}`
      } : undefined}
      data-testid="button-continue-tier"
    >
      {title}
    </motion.button>
  );
}

export default function TierSelection() {
  const [selectedTier, setSelectedTier] = useState<Tier | null>(null);
  const [, navigate] = useLocation();

  const handleContinue = () => {
    if (selectedTier) {
      if (selectedTier.id === "just-the-tip") {
        navigate("/elite-apply");
      } else {
        navigate(`/subscribe/${selectedTier.id}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="flex-1 overflow-auto">
        <div className="max-w-lg mx-auto px-4 py-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-medium mb-4">
              <Gift className="w-4 h-4" />
              All tiers FREE during beta!
            </div>
            <h1 className="text-3xl font-bold mb-2">
              🍑 ASSAPP
            </h1>
            <p className="text-xl font-bold text-white/90">
              No bots. No catfish.<br/>Just cheeks.
            </p>
          </div>

          <div className="text-center mb-6">
            <p className="text-sm font-semibold text-white/75 mb-4">
              Because real asses deserve real people.
            </p>
            <h2 className="text-lg font-bold text-white mb-1">
              CHOOSE YOUR TIER
            </h2>
            <p className="text-sm text-white/65">
              Tier up. Strip down. Find your flavor.
            </p>
          </div>

          <div className="flex flex-col gap-4 mb-6">
            {tiers.map((tier) => (
              <TierCard
                key={tier.id}
                tier={tier}
                isSelected={selectedTier?.id === tier.id}
                onClick={() => setSelectedTier(tier)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-black/90 backdrop-blur-sm border-t border-white/5 p-4">
        <div className="max-w-lg mx-auto">
          <NeonButton
            title={selectedTier ? "Continue" : "Select a Tier"}
            enabled={!!selectedTier}
            accentColor={selectedTier?.accentColor || "#fff"}
            accentGlow={selectedTier?.accentGlow || "transparent"}
            onClick={handleContinue}
          />
        </div>
      </div>
    </div>
  );
}
