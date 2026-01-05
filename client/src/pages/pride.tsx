import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Star, Shield, Award, CheckCircle, Lock, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const tiers = [
  {
    name: "Taint",
    level: 1,
    color: "from-gray-600 to-gray-800",
    borderColor: "border-gray-500",
    textColor: "text-gray-300",
    icon: Shield,
    description: "Entry level member - FREE for first 6 months!",
    requirements: [
      { text: "Create account", done: true },
      { text: "Complete basic profile", done: true },
    ],
    benefits: [
      "Access to Radar",
      "Basic matching",
      "Limited messages per day",
      "Alumni status eligibility",
      "Immune to future price changes",
    ],
  },
  {
    name: "Taint a Couple",
    level: 1,
    color: "from-blue-600 to-blue-800",
    borderColor: "border-blue-500",
    textColor: "text-blue-300",
    icon: Shield,
    description: "Entry level couples - FREE for first 6 months!",
    requirements: [
      { text: "Link partner profile", done: false },
      { text: "Complete joint bio", done: false },
    ],
    benefits: [
      "Access to Radar",
      "Couple matching",
      "Verified couple badge",
      "Alumni status eligibility",
      "Immune to future price changes",
    ],
  },
  {
    name: "Tip",
    level: 2,
    color: "from-purple-600 to-purple-800",
    borderColor: "border-purple-500",
    textColor: "text-purple-300",
    icon: Award,
    description: "Verified member - FREE for first 6 months!",
    requirements: [
      { text: "Photo verification", done: false },
      { text: "Age verification", done: false },
      { text: "10+ days active", done: false },
    ],
    benefits: [
      "Unlimited messages",
      "See who viewed you",
      "Priority in Radar",
      "Access to Drift",
      "Alumni status eligibility",
      "Immune to future price changes",
    ],
  },
  {
    name: "Tip for Couples",
    level: 2,
    color: "from-pink-600 to-pink-800",
    borderColor: "border-pink-500",
    textColor: "text-pink-300",
    icon: Award,
    description: "Verified couples - FREE for first 6 months!",
    requirements: [
      { text: "Both partners verified", done: false },
      { text: "Joint photo verification", done: false },
    ],
    benefits: [
      "Unlimited DMs",
      "Priority matching",
      "Drift for couples",
      "Alumni status eligibility",
      "Immune to future price changes",
    ],
  },
  {
    name: "DarkStar",
    level: 3,
    color: "from-yellow-500 to-orange-600",
    borderColor: "border-yellow-400",
    textColor: "text-yellow-300",
    icon: Sparkles,
    description: "Elite verified member - Full access",
    requirements: [
      { text: "All Tip requirements", done: false },
      { text: "Trust score 70+", done: false },
      { text: "3+ peer attestations", done: false },
      { text: "Community approved", done: false },
    ],
    benefits: [
      "VIP Theater access",
      "Go live anytime",
      "Featured in Drift",
      "Exclusive events",
      "DarkStar badge",
    ],
  },
];

export default function Pride() {
  const { user } = useAuth();
  
  const getUserTierLevel = () => {
    if (!user) return 1;
    const score = user.trustScore || 0;
    if (score >= 70 && user.photoVerified) return 3;
    if (score >= 40 || user.photoVerified) return 2;
    return 1;
  };

  const currentTierLevel = getUserTierLevel();
  const currentTier = tiers[currentTierLevel - 1];
  const progress = ((user?.trustScore || 0) / 100) * 100;

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/radar">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">PRIDE</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Alumni Banner */}
        {user?.isAlumni && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/50">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-2 bg-yellow-500 rounded-full">
                  <Star className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h4 className="font-bold text-yellow-500">ALUMNI STATUS GRANTED</h4>
                  <p className="text-sm text-gray-300">
                    You're immune to future price changes. Permanent "Just the Tip" access unlocked.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {!user?.isAlumni && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="bg-blue-500/10 border-blue-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  <h4 className="font-bold text-blue-400 uppercase tracking-wider">Early Access Promo</h4>
                </div>
                <p className="text-sm text-gray-300">
                  Join now and get 6 months of <strong>Taint & Tip FREE</strong>. 
                  Early members will be grandfathered as <strong>Alumni</strong> with 
                  permanent "Just the Tip" status!
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Current Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl font-display font-black uppercase mb-2">
            Your <span className="text-primary">Status</span>
          </h2>
          <p className="text-gray-400">
            Level up your reputation to unlock more features
          </p>
        </motion.div>

        {/* Current Tier Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8"
        >
          <Card className={`bg-gradient-to-br ${currentTier.color} border-2 ${currentTier.borderColor}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <currentTier.icon className={`w-8 h-8 ${currentTier.textColor}`} />
                  <div>
                    <h3 className="text-2xl font-display font-black" data-testid="text-current-tier">
                      {currentTier.name}
                    </h3>
                    <p className="text-sm text-white/70">{currentTier.description}</p>
                  </div>
                </div>
                <Badge className={`${currentTier.textColor} bg-black/30 text-lg px-4 py-1`}>
                  Level {currentTier.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-white/70">Trust Score</span>
                    <span className="font-bold" data-testid="text-trust-score">{user?.trustScore || 0}/100</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                
                <div className="pt-4 border-t border-white/20">
                  <h4 className="font-bold mb-2">Your Benefits</h4>
                  <ul className="space-y-1">
                    {currentTier.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-white/80">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* All Tiers */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">All Tiers</h3>
          
          {tiers.map((tier, index) => {
            const isUnlocked = currentTierLevel >= tier.level;
            const isCurrent = currentTierLevel === tier.level;
            const Icon = tier.icon;
            
            return (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                data-testid={`tier-card-${tier.name.toLowerCase()}`}
              >
                <Card className={`${isUnlocked ? `bg-gradient-to-r ${tier.color}` : 'bg-white/5'} border ${isCurrent ? tier.borderColor : 'border-white/10'} ${isCurrent ? 'ring-2 ring-primary' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-full ${isUnlocked ? 'bg-white/20' : 'bg-white/5'}`}>
                        {isUnlocked ? (
                          <Icon className={`w-6 h-6 ${tier.textColor}`} />
                        ) : (
                          <Lock className="w-6 h-6 text-gray-500" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-bold text-lg ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                            {tier.name}
                          </h4>
                          {isCurrent && (
                            <Badge className="bg-primary text-xs">CURRENT</Badge>
                          )}
                          {isUnlocked && !isCurrent && (
                            <Badge variant="outline" className="text-green-400 border-green-400/50 text-xs">UNLOCKED</Badge>
                          )}
                        </div>
                        
                        <p className={`text-sm ${isUnlocked ? 'text-white/70' : 'text-gray-600'}`}>
                          {tier.description}
                        </p>
                        
                        {!isUnlocked && (
                          <div className="mt-3">
                            <p className="text-xs text-gray-500 mb-2">Requirements:</p>
                            <ul className="space-y-1">
                              {tier.requirements.map((req, i) => (
                                <li key={i} className="flex items-center gap-2 text-xs text-gray-500">
                                  {req.done ? (
                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                  ) : (
                                    <div className="w-3 h-3 rounded-full border border-gray-600" />
                                  )}
                                  {req.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Level Up CTA */}
        {currentTierLevel < 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center"
          >
            <Link href="/verification">
              <Button className="bg-primary hover:bg-primary/80 text-lg px-8 py-6" data-testid="button-level-up">
                <Star className="w-5 h-5 mr-2" />
                Level Up Now
              </Button>
            </Link>
            <p className="text-sm text-gray-500 mt-2">
              Complete verification to unlock the next tier
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
