import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Radar, Wind, Flame, Star, ArrowLeft } from "lucide-react";

export default function DemoHub() {
  const features = [
    {
      name: "ASS-RADAR",
      description: "Find matches near you with our location-based radar",
      icon: <Radar className="w-8 h-8" />,
      href: "/demo/radar",
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
    },
    {
      name: "DarkStar Drift",
      description: "Roulette-style profile streaming",
      icon: <Wind className="w-8 h-8" />,
      href: "/demo/drift",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/30",
    },
    {
      name: "BootyVote",
      description: "Daily voting game - rate and rank",
      icon: <Flame className="w-8 h-8" />,
      href: "/demo/vote",
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      border: "border-orange-500/30",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold">
              <span className="text-primary">DEMO</span> MODE
            </h1>
            <p className="text-gray-400 text-sm">Explore all features without signing up</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={feature.href}>
                <Card 
                  className={`${feature.bg} ${feature.border} border hover:scale-105 transition-transform cursor-pointer h-full`}
                  data-testid={`card-demo-${feature.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                    <div className={`${feature.color} p-4 rounded-full bg-black/50`}>
                      {feature.icon}
                    </div>
                    <h2 className={`text-xl font-display font-bold ${feature.color}`}>
                      {feature.name}
                    </h2>
                    <p className="text-gray-400 text-sm">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-gray-500 mb-4">Ready to join for real?</p>
          <a href="/api/login">
            <Button className="bg-primary hover:bg-primary/80 font-heading font-bold px-8 py-6 text-lg" data-testid="button-join-real">
              <Star className="w-5 h-5 mr-2" />
              JOIN ASSAPP
            </Button>
          </a>
        </motion.div>
      </div>
    </div>
  );
}
