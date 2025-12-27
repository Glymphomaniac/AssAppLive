import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Trophy, Flame, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface LeaderboardUser {
  user: {
    id: string;
    firstName: string | null;
    profileImageUrl: string | null;
    selfieImageUrl: string | null;
    trustScore: number;
    trustTier: string;
  };
  score: {
    fireCount: number;
    iceCount: number;
    rating: number;
  };
}

const tierColors: Record<string, { bg: string; text: string; border: string }> = {
  gold: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/50" },
  silver: { bg: "bg-gray-400/20", text: "text-gray-300", border: "border-gray-400/50" },
  bronze: { bg: "bg-orange-600/20", text: "text-orange-400", border: "border-orange-600/50" },
  verified: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/50" },
  basic: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/50" },
};

export default function Pride() {
  const { user } = useAuth();

  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ["/api/votes/leaderboard"],
    queryFn: async () => {
      const res = await fetch("/api/votes/leaderboard?limit=10", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return res.json() as Promise<LeaderboardUser[]>;
    },
  });

  const getTierInfo = (tier: string) => {
    return tierColors[tier.toLowerCase()] || tierColors.basic;
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/radar">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">PRIDE LEADERBOARD</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-display font-black uppercase mb-2">
            Community <span className="text-primary">Rankings</span>
          </h2>
          <p className="text-gray-400">
            Top rated members based on BootyVote™ scores
          </p>
        </motion.div>

        {/* Your Stats */}
        {user && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12"
          >
            <Card className={`${getTierInfo(user.trustTier || "basic").bg} border ${getTierInfo(user.trustTier || "basic").border}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-gray-400">YOUR RANK</span>
                  <Badge className={getTierInfo(user.trustTier || "basic").text}>
                    {(user.trustTier || "basic").toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16 border-2 border-primary">
                    <AvatarImage src={user.profileImageUrl || user.selfieImageUrl || undefined} />
                    <AvatarFallback>{user.firstName?.[0] || "?"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold" data-testid="text-user-name">
                      {user.firstName}, {user.age}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        Trust Score: {user.trustScore}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Leaderboard */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold mb-4">Top Members</h3>
          
          {isLoading ? (
            <div className="text-center text-gray-400 py-8">Loading leaderboard...</div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center text-gray-400 py-8">No rankings yet. Be the first!</div>
          ) : (
            leaderboard.map((entry, index) => {
              const tierInfo = getTierInfo(entry.user.trustTier || "basic");
              const userImage = entry.user.profileImageUrl || entry.user.selfieImageUrl;
              return (
                <motion.div
                  key={entry.user.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  data-testid={`leaderboard-entry-${index}`}
                >
                  <Card className={`${tierInfo.bg} border ${tierInfo.border} hover:border-primary/50 transition-colors`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="text-3xl font-display font-black text-primary w-12 text-center">
                          #{index + 1}
                        </div>
                        
                        <Avatar className="w-12 h-12 border-2 border-primary/30">
                          {userImage ? (
                            <AvatarImage src={userImage} />
                          ) : null}
                          <AvatarFallback>{entry.user.firstName?.[0] || "?"}</AvatarFallback>
                        </Avatar>

                        <div className="flex-1">
                          <h4 className="font-bold text-white" data-testid={`rank-name-${index}`}>
                            {entry.user.firstName || "Anonymous"}
                          </h4>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500" />
                              Trust: {entry.user.trustScore}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="flex items-center gap-3 justify-end">
                            <div className="text-center">
                              <div className="text-lg font-bold text-orange-500 flex items-center gap-1" data-testid={`rank-fire-${index}`}>
                                <Flame className="w-4 h-4" />
                                {entry.score.fireCount || 0}
                              </div>
                              <div className="text-xs text-gray-500">Fire</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-cyan-400 flex items-center gap-1" data-testid={`rank-ice-${index}`}>
                                ❄️ {entry.score.iceCount || 0}
                              </div>
                              <div className="text-xs text-gray-500">Ice</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-primary" data-testid={`rank-score-${index}`}>
                                {entry.score.rating?.toFixed(1) || "0.0"}
                              </div>
                              <div className="text-xs text-gray-500">Score</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Tier Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-12 pt-8 border-t border-white/10"
        >
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Tier System</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(tierColors).map(([tier, colors]) => (
              <div key={tier} className={`${colors.bg} border ${colors.border} rounded-lg p-3`}>
                <div className={`text-sm font-bold ${colors.text}`}>{tier.toUpperCase()}</div>
                <div className="text-xs text-gray-400 mt-1">Reputation tier</div>
              </div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
