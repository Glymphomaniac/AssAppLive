import { motion } from "framer-motion";
import { Shield, ShieldCheck, Crown, Camera, Mail, Calendar, Users } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface TrustBadgeProps {
  trustScore: number;
  trustTier: "basic" | "verified" | "gold";
  size?: "sm" | "md" | "lg";
  showScore?: boolean;
  proofs?: {
    photoVerified?: boolean;
    ageVerified?: boolean;
    workEmailVerified?: boolean;
    peerAttestations?: number;
  };
}

export function TrustBadge({ 
  trustScore, 
  trustTier, 
  size = "md", 
  showScore = false,
  proofs 
}: TrustBadgeProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  const ringColors = {
    basic: "from-gray-500 to-gray-400",
    verified: "from-cyan-500 to-blue-500",
    gold: "from-yellow-400 via-amber-500 to-orange-500",
  };

  const tierLabels = {
    basic: "New Member",
    verified: "Verified",
    gold: "Gold Status",
  };

  const TierIcon = trustTier === "gold" ? Crown : trustTier === "verified" ? ShieldCheck : Shield;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div 
            className={`relative ${sizeClasses[size]} cursor-pointer`}
            whileHover={{ scale: 1.1 }}
            data-testid={`badge-trust-${trustTier}`}
          >
            <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${ringColors[trustTier]} p-0.5`}>
              <div className="w-full h-full rounded-full bg-black/80 flex items-center justify-center">
                <TierIcon 
                  className={`${
                    trustTier === "gold" ? "text-yellow-400" : 
                    trustTier === "verified" ? "text-cyan-400" : 
                    "text-gray-400"
                  } ${size === "sm" ? "w-4 h-4" : size === "md" ? "w-6 h-6" : "w-8 h-8"}`} 
                />
              </div>
            </div>
            {trustTier === "gold" && (
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, transparent, rgba(255,215,0,0.3), transparent)",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
            )}
            {showScore && (
              <div className="absolute -bottom-1 -right-1 bg-black/90 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border border-white/20">
                {trustScore}
              </div>
            )}
          </motion.div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-black/95 border-white/10">
          <div className="text-center">
            <p className="font-bold text-white">{tierLabels[trustTier]}</p>
            <p className="text-gray-400 text-xs">Trust Score: {trustScore}/100</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface VerificationBadgesProps {
  proofs: {
    photoVerified?: boolean;
    ageVerified?: boolean;
    workEmailVerified?: boolean;
    peerAttestations?: number;
  };
  size?: "sm" | "md";
}

export function VerificationBadges({ proofs, size = "sm" }: VerificationBadgesProps) {
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  const badgeSize = size === "sm" ? "w-6 h-6" : "w-8 h-8";

  const badges = [
    { 
      id: "photo",
      active: proofs.photoVerified, 
      Icon: Camera, 
      label: "Photo Verified",
      activeColor: "bg-green-500/20 text-green-400 border-green-500/50",
      inactiveColor: "bg-gray-800/50 text-gray-500 border-gray-700/50"
    },
    { 
      id: "age",
      active: proofs.ageVerified, 
      Icon: Calendar, 
      label: "Age Verified",
      activeColor: "bg-blue-500/20 text-blue-400 border-blue-500/50",
      inactiveColor: "bg-gray-800/50 text-gray-500 border-gray-700/50"
    },
    { 
      id: "email",
      active: proofs.workEmailVerified, 
      Icon: Mail, 
      label: "Work Email",
      activeColor: "bg-purple-500/20 text-purple-400 border-purple-500/50",
      inactiveColor: "bg-gray-800/50 text-gray-500 border-gray-700/50"
    },
    { 
      id: "peers",
      active: (proofs.peerAttestations || 0) > 0, 
      Icon: Users, 
      label: `${proofs.peerAttestations || 0} Vouches`,
      activeColor: "bg-amber-500/20 text-amber-400 border-amber-500/50",
      inactiveColor: "bg-gray-800/50 text-gray-500 border-gray-700/50"
    },
  ];

  return (
    <TooltipProvider>
      <div className="flex gap-1">
        {badges.map(({ id, active, Icon, label, activeColor, inactiveColor }) => (
          <Tooltip key={id}>
            <TooltipTrigger asChild>
              <div 
                className={`${badgeSize} rounded-full border flex items-center justify-center ${
                  active ? activeColor : inactiveColor
                }`}
                data-testid={`badge-${id}-${active ? "active" : "inactive"}`}
              >
                <Icon className={iconSize} />
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="bg-black/95 border-white/10">
              <span className={active ? "text-white" : "text-gray-400"}>
                {active ? label : `${label} (Not verified)`}
              </span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

interface TrustScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export function TrustScoreRing({ score, size = 120, strokeWidth = 8 }: TrustScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (score: number) => {
    if (score >= 70) return "#FFD700";
    if (score >= 40) return "#00CED1";
    return "#6B7280";
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          strokeLinecap="round"
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{score}</span>
        <span className="text-xs text-gray-400">Trust Score</span>
      </div>
    </div>
  );
}
