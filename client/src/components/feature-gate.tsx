import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Lock, Shield, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useFeatureGate } from "@/hooks/useFeatureGate";

type Feature = 
  | "radar_boost"
  | "photo_unblur"
  | "unlimited_messages"
  | "priority_placement"
  | "see_who_liked"
  | "advanced_filters"
  | "super_like"
  | "incognito_mode";

interface FeatureGateProps {
  feature: Feature;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgrade?: boolean;
}

const FEATURE_NAMES: Record<Feature, string> = {
  radar_boost: "Radar Boost",
  photo_unblur: "Photo Unblur",
  unlimited_messages: "Unlimited Messages",
  priority_placement: "Priority Placement",
  see_who_liked: "See Who Liked You",
  advanced_filters: "Advanced Filters",
  super_like: "Super Like",
  incognito_mode: "Incognito Mode",
};

export function FeatureGate({ 
  feature, 
  children, 
  fallback,
  showUpgrade = true 
}: FeatureGateProps) {
  const { hasAccess, requiredTier, currentTier, trustScore } = useFeatureGate(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgrade) {
    return null;
  }

  const TierIcon = requiredTier === "gold" ? Crown : Shield;
  const tierColor = requiredTier === "gold" ? "text-yellow-400" : "text-cyan-400";

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative rounded-xl border border-white/10 bg-black/50 p-6 text-center"
    >
      <div className="flex flex-col items-center gap-3">
        <div className={`w-12 h-12 rounded-full bg-white/5 flex items-center justify-center ${tierColor}`}>
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-white">{FEATURE_NAMES[feature]}</h3>
        <p className="text-sm text-gray-400">
          Requires <span className={tierColor}>{requiredTier === "gold" ? "Gold" : "Verified"}</span> status
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <TierIcon className="w-4 h-4" />
          <span>Current: {currentTier} ({trustScore} pts)</span>
        </div>
        <Link href="/verification">
          <Button variant="outline" className="mt-2" data-testid={`button-upgrade-${feature}`}>
            Get Verified
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

interface LockedOverlayProps {
  feature: Feature;
  children: ReactNode;
}

export function LockedOverlay({ feature, children }: LockedOverlayProps) {
  const { hasAccess, requiredTier } = useFeatureGate(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  const TierIcon = requiredTier === "gold" ? Crown : Shield;
  const tierColor = requiredTier === "gold" ? "text-yellow-400" : "text-cyan-400";

  return (
    <div className="relative">
      <div className="blur-sm pointer-events-none select-none">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl">
        <div className="flex flex-col items-center gap-2 text-center p-4">
          <div className={`w-10 h-10 rounded-full bg-white/10 flex items-center justify-center ${tierColor}`}>
            <Lock className="w-5 h-5" />
          </div>
          <p className="text-sm text-white font-medium">
            {requiredTier === "gold" ? "Gold" : "Verified"} Only
          </p>
          <Link href="/verification">
            <Button size="sm" variant="outline" className="text-xs" data-testid={`button-unlock-${feature}`}>
              Unlock
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

interface TrustRequirementBadgeProps {
  feature: Feature;
  compact?: boolean;
}

export function TrustRequirementBadge({ feature, compact = false }: TrustRequirementBadgeProps) {
  const { hasAccess, requiredTier } = useFeatureGate(feature);

  if (hasAccess) {
    return null;
  }

  const TierIcon = requiredTier === "gold" ? Crown : Shield;
  const tierColor = requiredTier === "gold" 
    ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/50" 
    : "bg-cyan-500/20 text-cyan-400 border-cyan-500/50";

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs ${tierColor}`}>
        <TierIcon className="w-3 h-3" />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${tierColor}`}>
      <TierIcon className="w-3 h-3" />
      <span>{requiredTier === "gold" ? "Gold" : "Verified"}</span>
    </div>
  );
}
