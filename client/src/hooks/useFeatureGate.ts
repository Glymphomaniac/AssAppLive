import { useAuth } from "./useAuth";

type TrustTier = "basic" | "verified" | "gold";

interface FeatureAccess {
  hasAccess: boolean;
  requiredTier: TrustTier;
  currentTier: TrustTier;
  trustScore: number;
}

type Feature = 
  | "radar_boost"
  | "photo_unblur"
  | "unlimited_messages"
  | "priority_placement"
  | "see_who_liked"
  | "advanced_filters"
  | "super_like"
  | "incognito_mode";

const FEATURE_REQUIREMENTS: Record<Feature, { minTier: TrustTier; minScore: number }> = {
  radar_boost: { minTier: "verified", minScore: 40 },
  photo_unblur: { minTier: "verified", minScore: 35 },
  unlimited_messages: { minTier: "verified", minScore: 45 },
  priority_placement: { minTier: "gold", minScore: 70 },
  see_who_liked: { minTier: "gold", minScore: 65 },
  advanced_filters: { minTier: "verified", minScore: 50 },
  super_like: { minTier: "verified", minScore: 40 },
  incognito_mode: { minTier: "gold", minScore: 75 },
};

const TIER_ORDER: TrustTier[] = ["basic", "verified", "gold"];

function compareTiers(a: TrustTier, b: TrustTier): number {
  return TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b);
}

export function useFeatureGate(feature: Feature): FeatureAccess {
  const { user } = useAuth();
  
  const currentTier = (user?.trustTier as TrustTier) || "basic";
  const trustScore = user?.trustScore || 0;
  const requirement = FEATURE_REQUIREMENTS[feature];
  
  const meetsScoreRequirement = trustScore >= requirement.minScore;
  const meetsTierRequirement = compareTiers(currentTier, requirement.minTier) >= 0;
  const hasAccess = meetsScoreRequirement && meetsTierRequirement;
  
  return {
    hasAccess,
    requiredTier: requirement.minTier,
    currentTier,
    trustScore,
  };
}

export function useAllFeatureAccess(): Record<Feature, FeatureAccess> {
  const { user } = useAuth();
  
  const currentTier = (user?.trustTier as TrustTier) || "basic";
  const trustScore = user?.trustScore || 0;
  
  const result: Partial<Record<Feature, FeatureAccess>> = {};
  
  for (const feature of Object.keys(FEATURE_REQUIREMENTS) as Feature[]) {
    const requirement = FEATURE_REQUIREMENTS[feature];
    const meetsScoreRequirement = trustScore >= requirement.minScore;
    const meetsTierRequirement = compareTiers(currentTier, requirement.minTier) >= 0;
    
    result[feature] = {
      hasAccess: meetsScoreRequirement && meetsTierRequirement,
      requiredTier: requirement.minTier,
      currentTier,
      trustScore,
    };
  }
  
  return result as Record<Feature, FeatureAccess>;
}

export function getMessagingLimit(trustTier: TrustTier, trustScore: number): number {
  if (trustTier === "gold" || trustScore >= 70) return Infinity;
  if (trustTier === "verified" || trustScore >= 40) return 50;
  return 10;
}

export function getRadarBoostMultiplier(trustTier: TrustTier): number {
  if (trustTier === "gold") return 3;
  if (trustTier === "verified") return 1.5;
  return 1;
}
