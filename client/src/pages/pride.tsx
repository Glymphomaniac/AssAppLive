import { motion } from "framer-motion";
import { Trophy, TrendingUp, Award } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Pride() {
  const achievements = [
    {
      title: "Profile Verified",
      description: "Complete your DarkStar verification",
      icon: Award,
      progress: 85,
    },
    {
      title: "Hottest Profile",
      description: "Top 100 most liked this week",
      icon: Trophy,
      progress: 62,
    },
    {
      title: "Rising Star",
      description: "Gain 50 matches in 30 days",
      icon: TrendingUp,
      progress: 78,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/app">
            <Button variant="ghost" size="sm" className="text-gray-400">
              ← Back
            </Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">PRIDE</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-display font-black uppercase mb-4">
            Your <span className="text-primary">Reputation</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Track your achievements and standing in the community
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="bg-gradient-to-b from-primary/20 to-black border-primary/50">
              <CardHeader>
                <div className="text-sm font-mono text-primary">Total Matches</div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-white">284</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-b from-accent/20 to-black border-accent/50">
              <CardHeader>
                <div className="text-sm font-mono text-accent">Verification Status</div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-accent">95%</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-b from-white/10 to-black border-white/10">
              <CardHeader>
                <div className="text-sm font-mono text-gray-400">Community Rank</div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-white">#247</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="space-y-6">
          <h3 className="text-2xl font-bold">Achievements</h3>
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <motion.div
                key={achievement.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-card/50 border-white/10">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Icon className="w-8 h-8 text-primary shrink-0 mt-1" />
                      <div className="flex-1">
                        <h4 className="font-bold text-white mb-1">{achievement.title}</h4>
                        <p className="text-sm text-gray-400 mb-3">{achievement.description}</p>
                        <div className="w-full bg-white/10 rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${achievement.progress}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">{achievement.progress}%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
